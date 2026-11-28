import {challengeBadgeId} from './achievementCatalog';
import {
  applyGamificationLedgerUpdate,
  calculateLevel,
  computeCompetitiveXpIncrement,
  DEFAULT_GAMIFICATION_SETTINGS,
  isProtectedRestDay,
} from './gamification';
import {getDateOffset, getDayOfWeekFromDate} from './routineEngine';
import type {
  AppState,
  Challenge,
  ChallengeCompletionRecord,
  ChallengeDayPlan,
  ChallengeMissionAlternative,
  ChallengeMissionOption,
  ChallengeTemplate,
  CleaningTask,
  CoinTransaction,
  DayOfWeek,
  LevelDefinition,
  MarketSlug,
  ResidenceConfig,
  Room,
  UserChallengeParticipation,
  XpTransaction,
} from './types';

export const CHALLENGE_MISSION_XP = 25;

export interface ResolvedChallengeMission {
  originalId: string;
  activeId: string;
  title: Record<MarketSlug, string>;
  estimatedMinutes: number;
  mandatory: boolean;
  equivalentTaskKey?: string;
  autoAdapted: boolean;
  isSwapped: boolean;
  alternatives: ChallengeMissionAlternative[];
}

/**
 * Returns local calendar date (YYYY-MM-DD) in the user's configured timezone.
 */
export function getUserLocalDate(timezone?: string, now: Date = new Date()): string {
  const tz = timezone || 'UTC';
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now);
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback if runtime rejects custom timezone string
  }
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Computes real consecutive streak from recorded completion dates (YYYY-MM-DD),
 * bridging over scheduled rest days without counting rest days as completed stages.
 */
export function computeChallengeStreakFromDates(
  completedDayDates: Record<number, string>,
  restDays: DayOfWeek[]
): number {
  const uniqueDates = Array.from(new Set(Object.values(completedDayDates))).sort();
  if (uniqueDates.length === 0) return 0;

  const dateSet = new Set(uniqueDates);
  const latestDate = uniqueDates[uniqueDates.length - 1];
  let streak = 1;
  let cursor = getDateOffset(latestDate, -1);

  for (let i = 0; i < 90; i++) {
    if (dateSet.has(cursor)) {
      streak += 1;
      cursor = getDateOffset(cursor, -1);
      continue;
    }
    const dow = getDayOfWeekFromDate(cursor);
    if (restDays.includes(dow)) {
      cursor = getDateOffset(cursor, -1);
      continue;
    }
    break;
  }

  return streak;
}

export function isMissionCompatibleWithHome(
  mission: ChallengeMissionOption,
  residence: ResidenceConfig,
  rooms: Room[]
): boolean {
  if (mission.requiresPets && !residence.hasPets) return false;
  if (mission.requiresChildren && !residence.hasChildren) return false;
  if (mission.requiredRoomType) {
    const hasRoom = rooms.some((r) => r.type === mission.requiredRoomType);
    if (!hasRoom) return false;
  }
  return true;
}

/**
 * Adapts a challenge day's missions to the user's residence, rooms, daily time budget,
 * and manual mission substitutions.
 */
export function resolveDayMissions(
  dayPlan: ChallengeDayPlan | undefined,
  residence: ResidenceConfig,
  rooms: Room[],
  swappedMap: Record<string, string> = {}
): ResolvedChallengeMission[] {
  if (!dayPlan) return [];

  const resolved: ResolvedChallengeMission[] = [];

  for (const mission of dayPlan.missions) {
    const alts = mission.alternatives || [];
    const manualAltId = swappedMap[mission.id];
    const manualAlt = manualAltId ? alts.find((a) => a.id === manualAltId) : undefined;

    if (manualAlt) {
      resolved.push({
        originalId: mission.id,
        activeId: manualAlt.id,
        title: manualAlt.title,
        estimatedMinutes: manualAlt.estimatedMinutes,
        mandatory: mission.mandatory,
        equivalentTaskKey: manualAlt.equivalentTaskKey,
        autoAdapted: false,
        isSwapped: true,
        alternatives: alts,
      });
      continue;
    }

    const compatible = isMissionCompatibleWithHome(mission, residence, rooms);
    if (!compatible && alts.length > 0) {
      const autoAlt = alts[0];
      resolved.push({
        originalId: mission.id,
        activeId: autoAlt.id,
        title: autoAlt.title,
        estimatedMinutes: autoAlt.estimatedMinutes,
        mandatory: mission.mandatory,
        equivalentTaskKey: autoAlt.equivalentTaskKey,
        autoAdapted: true,
        isSwapped: false,
        alternatives: alts,
      });
      continue;
    }

    resolved.push({
      originalId: mission.id,
      activeId: mission.id,
      title: mission.title,
      estimatedMinutes: mission.estimatedMinutes,
      mandatory: mission.mandatory,
      equivalentTaskKey: mission.equivalentTaskKey,
      autoAdapted: false,
      isSwapped: false,
      alternatives: alts,
    });
  }

  // Preserve mandatory missions and adapt their scope rather than silently dropping them.
  const budget = Math.max(1, residence.dailyMinutes);
  const mandatory = resolved.filter(m => m.mandatory);
  const optional = resolved.filter(m => !m.mandatory);
  const each = Math.max(1, Math.floor(budget / Math.max(1, mandatory.length)));
  const fitted = mandatory.map(m => {
    if (m.estimatedMinutes <= each) return m;
    const alt = [...m.alternatives].sort((a, b) => a.estimatedMinutes - b.estimatedMinutes).find(a => a.estimatedMinutes <= each);
    if (alt && !m.isSwapped) return { ...m, activeId: alt.id, title: alt.title, estimatedMinutes: alt.estimatedMinutes, equivalentTaskKey: alt.equivalentTaskKey, autoAdapted: true };
    const title = { br: `Dedique ${each} min a: ${m.title.br}`, us: `Spend ${each} min on: ${m.title.us}`, de: `${each} Min. dafür einplanen: ${m.title.de}`, es: `Dedica ${each} min a: ${m.title.es}`, mx: `Dedica ${each} min a: ${m.title.mx}` };
    return { ...m, title, estimatedMinutes: each, equivalentTaskKey: undefined, autoAdapted: true };
  });
  let remaining = budget - fitted.reduce((n, m) => n + m.estimatedMinutes, 0);
  for (const m of optional) if (m.estimatedMinutes <= remaining) { fitted.push(m); remaining -= m.estimatedMinutes; }
  return fitted;
}

export type DayEligibilityReason =
  | 'ok'
  | 'paused'
  | 'completed_challenge'
  | 'future_day'
  | 'already_completed_day'
  | 'daily_limit_reached'
  | 'rest_day';

export function checkChallengeDayEligibility(
  participation: UserChallengeParticipation,
  dayNumber: number,
  todayLocal: string,
  residence: ResidenceConfig,
  restModeToday: boolean
): { allowed: boolean; reason: DayEligibilityReason } {
  if (participation.status === 'paused') {
    return { allowed: false, reason: 'paused' };
  }
  if (participation.status === 'completed') {
    return { allowed: false, reason: 'completed_challenge' };
  }
  if (participation.completedDays.includes(dayNumber)) {
    return { allowed: false, reason: 'already_completed_day' };
  }
  if (dayNumber > participation.currentDay) {
    return { allowed: false, reason: 'future_day' };
  }
  if (todayLocal < participation.startedDate || (participation.lastCompletedDate && participation.lastCompletedDate >= todayLocal)) {
    return { allowed: false, reason: 'daily_limit_reached' };
  }
  if (isProtectedRestDay(todayLocal, residence.restDays, restModeToday)) {
    return { allowed: false, reason: 'rest_day' };
  }
  return { allowed: true, reason: 'ok' };
}

export function startChallengeParticipation(
  state: AppState,
  templateId: string,
  todayLocal: string
): { state: AppState; participation?: UserChallengeParticipation } {
  const existing = state.userChallengeParticipations.find((p) => p.templateId === templateId);
  if (existing && (existing.snapshot.isCollective || existing.snapshot.isDemoOnly) && !state.demoMode) return { state };
  if (existing) {
    if (existing.status === 'paused') {
      const resumed = resumeChallengeParticipation(state, existing.id);
      const updated = resumed.userChallengeParticipations.find((p) => p.id === existing.id);
      return { state: resumed, participation: updated };
    }
    return { state, participation: existing };
  }

  const template = state.challengeTemplates.find((tpl) => tpl.id === templateId && tpl.isActive);
  if (!template || ((template.isCollective || template.isDemoOnly) && !state.demoMode)) return { state };

  const participation: UserChallengeParticipation = {
    id: `part-${template.id}-${todayLocal}-${state.userChallengeParticipations.length + 1}`,
    templateId: template.id,
    templateVersion: template.version,
    status: 'active',
    startedDate: todayLocal,
    currentDay: 1,
    completedDays: [],
    completedDayDates: {},
    completedMissionIdsByDay: {},
    swappedMissionsByDay: {},
    finalRewardClaimed: false,
    snapshot: {
      title: { ...template.title },
      description: { ...template.description },
      durationDays: template.durationDays,
      difficulty: template.difficulty,
      estimatedDailyMinutes: template.estimatedDailyMinutes,
      xpReward: template.xpReward,
      badgeId: challengeBadgeId(template.id,template.badgeId),
      illustrationId: template.illustrationId,
      accent: template.accent,
      isCollective: template.isCollective,
      isDemoOnly: template.isDemoOnly,
      days: template.days.map((d) => ({
        ...d,
        focusTitle: { ...d.focusTitle },
        missions: d.missions.map((m) => ({
          ...m,
          title: { ...m.title },
          alternatives: m.alternatives?.map((a) => ({ ...a, title: { ...a.title } })),
        })),
      })),
    },
  };

  const nextParticipations = [...state.userChallengeParticipations, participation];
  return {
    participation,
    state: {
      ...state,
      userChallengeParticipations: nextParticipations,
      challenges: buildLegacyChallengesView(state.challengeTemplates, nextParticipations, state.user.market),
    },
  };
}

export function pauseChallengeParticipation(state: AppState, participationId: string): AppState {
  const nextParticipations = state.userChallengeParticipations.map((p) =>
    p.id === participationId && p.status === 'active'
      ? { ...p, status: 'paused' as const }
      : p
  );
  return {
    ...state,
    userChallengeParticipations: nextParticipations,
    challenges: buildLegacyChallengesView(state.challengeTemplates, nextParticipations, state.user.market),
  };
}

export function resumeChallengeParticipation(state: AppState, participationId: string): AppState {
  const nextParticipations = state.userChallengeParticipations.map((p) =>
    p.id === participationId && p.status === 'paused'
      ? { ...p, status: 'active' as const }
      : p
  );
  return {
    ...state,
    userChallengeParticipations: nextParticipations,
    challenges: buildLegacyChallengesView(state.challengeTemplates, nextParticipations, state.user.market),
  };
}

export function swapChallengeMission(
  state: AppState,
  participationId: string,
  dayNumber: number,
  originalMissionId: string,
  alternativeId: string
): AppState {
  const nextParticipations = state.userChallengeParticipations.map((p) => {
    if (p.id !== participationId || p.status !== 'active' || p.currentDay !== dayNumber || p.completedDays.includes(dayNumber)) {
      return p;
    }
    const mission = p.snapshot.days.find(d => d.dayNumber === dayNumber)?.missions.find(m => m.id === originalMissionId);
    if (!mission?.alternatives?.some(a => a.id === alternativeId)) return p;
    const existingSwaps = p.swappedMissionsByDay[dayNumber] || {};
    return {
      ...p,
      completedMissionIdsByDay: { ...p.completedMissionIdsByDay, [dayNumber]: (p.completedMissionIdsByDay[dayNumber] || []).filter(id => id !== originalMissionId) },
      swappedMissionsByDay: {
        ...p.swappedMissionsByDay,
        [dayNumber]: {
          ...existingSwaps,
          [originalMissionId]: alternativeId,
        },
      },
    };
  });

  return {
    ...state,
    userChallengeParticipations: nextParticipations,
  };
}

export function toggleChallengeMissionCompletion(
  state: AppState,
  participationId: string,
  missionOriginalId: string,
  todayLocal: string
): {
  state: AppState;
  xpAwarded: number;
  coinsAwarded: number;
  leveledUpTo: LevelDefinition | null;
  blockedReason?: DayEligibilityReason;
} {
  const participation = state.userChallengeParticipations.find((p) => p.id === participationId);
  if (!participation || ((participation.snapshot.isCollective || participation.snapshot.isDemoOnly) && !state.demoMode)) {
    return { state, xpAwarded: 0, coinsAwarded: 0, leveledUpTo: null };
  }

  const dayNumber = participation.currentDay;
  const eligibility = checkChallengeDayEligibility(
    participation,
    dayNumber,
    todayLocal,
    state.residence,
    state.user.restModeToday
  );

  if (!eligibility.allowed) {
    return {
      state,
      xpAwarded: 0,
      coinsAwarded: 0,
      leveledUpTo: null,
      blockedReason: eligibility.reason,
    };
  }

  const dayPlan = participation.snapshot.days.find((d) => d.dayNumber === dayNumber);
  const resolvedMissions = resolveDayMissions(
    dayPlan,
    state.residence,
    state.rooms,
    participation.swappedMissionsByDay[dayNumber]
  );
  const targetMission = resolvedMissions.find(
    (m) => m.originalId === missionOriginalId || m.activeId === missionOriginalId
  );
  if (!targetMission) {
    return { state, xpAwarded: 0, coinsAwarded: 0, leveledUpTo: null };
  }

  const currentCompleted = participation.completedMissionIdsByDay[dayNumber] || [];
  const isAlreadyChecked = currentCompleted.includes(targetMission.originalId);

  const nextCompletedForDay = isAlreadyChecked
    ? currentCompleted.filter((id) => id !== targetMission.originalId)
    : [...currentCompleted, targetMission.originalId];

  const nextParticipations = state.userChallengeParticipations.map((p) =>
    p.id === participationId
      ? {
          ...p,
          completedMissionIdsByDay: {
            ...p.completedMissionIdsByDay,
            [dayNumber]: nextCompletedForDay,
          },
        }
      : p
  );

  // A checkmark is provisional; do not grant XP or complete routine tasks until finalizing the day.
  return { state: { ...state, userChallengeParticipations: nextParticipations }, xpAwarded: 0, coinsAwarded: 0, leveledUpTo: null };
}

export function completeCurrentChallengeDay(
  state: AppState,
  participationId: string,
  todayLocal: string
): {
  state: AppState;
  completedDay: boolean;
  challengeCompleted: boolean;
  finalXpAwarded: number;
  coinsAwarded: number;
  leveledUpTo: LevelDefinition | null;
  completionRecord?: ChallengeCompletionRecord;
  error?: DayEligibilityReason | 'mandatory_missions_incomplete';
} {
  const participation = state.userChallengeParticipations.find((p) => p.id === participationId);
  if (!participation || ((participation.snapshot.isCollective || participation.snapshot.isDemoOnly) && !state.demoMode)) {
    return {
      state,
      completedDay: false,
      challengeCompleted: false,
      finalXpAwarded: 0,
      coinsAwarded: 0,
      leveledUpTo: null,
    };
  }

  const dayNumber = participation.currentDay;
  const eligibility = checkChallengeDayEligibility(
    participation,
    dayNumber,
    todayLocal,
    state.residence,
    state.user.restModeToday
  );

  if (!eligibility.allowed) {
    return {
      state,
      completedDay: false,
      challengeCompleted: false,
      finalXpAwarded: 0,
      coinsAwarded: 0,
      leveledUpTo: null,
      error: eligibility.reason,
    };
  }

  const dayPlan = participation.snapshot.days.find((d) => d.dayNumber === dayNumber);
  const resolvedMissions = resolveDayMissions(
    dayPlan,
    state.residence,
    state.rooms,
    participation.swappedMissionsByDay[dayNumber]
  );
  const checkedIds = new Set(participation.completedMissionIdsByDay[dayNumber] || []);
  for (const mission of resolvedMissions) {
    if (mission.equivalentTaskKey && state.tasks.some(tk => tk.titleKey === mission.equivalentTaskKey && tk.scheduledDate === todayLocal && tk.completedDates.includes(todayLocal))) checkedIds.add(mission.originalId);
  }
  const mandatoryDone = resolvedMissions.length > 0 && resolvedMissions
    .filter((m) => m.mandatory)
    .every((m) => checkedIds.has(m.originalId));

  if (!mandatoryDone) {
    return {
      state,
      completedDay: false,
      challengeCompleted: false,
      finalXpAwarded: 0,
      coinsAwarded: 0,
      leveledUpTo: null,
      error: 'mandatory_missions_incomplete',
    };
  }

  const nextCompletedDays = [...participation.completedDays, dayNumber];
  const nextCompletedDayDates = {
    ...participation.completedDayDates,
    [dayNumber]: todayLocal,
  };
  const isFinalDay = dayNumber >= participation.snapshot.durationDays;

  const settings = state.gamificationSettings || DEFAULT_GAMIFICATION_SETTINGS;
  const finalTxId = `xp-ch-final-${participation.id}`;
  const alreadyAwardedFinal =
    participation.finalRewardClaimed || state.xpHistory.some((tx) => tx.id === finalTxId);

  let finalXpAwarded = 0;
  const newXpTxs: XpTransaction[] = [];
  const newCoinTxs: CoinTransaction[] = [];
  const nowIso = new Date().toISOString();

  // Legacy per-mission XP is credited against the new daily award, preserving earned XP.
  const legacyPrefix = `xp-ch-mission-${participation.id}-d${dayNumber}-`;
  const previouslyAwarded = state.xpHistory.filter(tx => tx.id.startsWith(legacyPrefix)).reduce((n, tx) => n + tx.amount, 0);
  const dailyXp = Math.max(0, (settings.xp.challengeMissionComplete ?? CHALLENGE_MISSION_XP) - previouslyAwarded);
  if (dailyXp > 0) newXpTxs.push({ id: `xp-ch-day-${participation.id}-d${dayNumber}`, reason: 'challenge', amount: dailyXp, referenceId: participation.templateId, dateKey: todayLocal, createdAt: nowIso });
  if (isFinalDay && !alreadyAwardedFinal) {
    // Respect template reward configured for the challenge without duplicating bonuses
    finalXpAwarded = participation.snapshot.xpReward;
    const compAmt = computeCompetitiveXpIncrement(
      finalXpAwarded,
      todayLocal,
      state.xpHistory,
      settings.dailyCompetitiveXpCap
    );
    newXpTxs.push({
      id: finalTxId,
      reason: participation.snapshot.durationDays === 30 ? 'challenge_30' : 'challenge',
      amount: finalXpAwarded,
      competitiveAmount: compAmt,
      referenceId: participation.templateId,
      dateKey: todayLocal,
      createdAt: nowIso,
    });

    // Grant CasaCoins on challenge completion (+20 weekly / +100 monthly 30-day)
    const coinTxId = `coin-ch-${participation.id}`;
    if (!state.coinTransactions.some((c) => c.id === coinTxId)) {
      const isMonthly = participation.snapshot.durationDays >= 30;
      const coinAmount = isMonthly
        ? settings.coins.monthlyChallenge
        : settings.coins.weeklyChallenge;
      if (coinAmount > 0) {
        newCoinTxs.push({
          id: coinTxId,
          reason: isMonthly ? 'monthly_challenge' : 'weekly_challenge',
          amount: coinAmount,
          referenceId: participation.templateId,
          dateKey: todayLocal,
          createdAt: nowIso,
        });
      }
    }
  }

  const updatedParticipation: UserChallengeParticipation = {
    ...participation,
    completedDays: nextCompletedDays,
    completedDayDates: nextCompletedDayDates,
    completedMissionIdsByDay: { ...participation.completedMissionIdsByDay, [dayNumber]: [...checkedIds] },
    lastCompletedDate: todayLocal,
    currentDay: isFinalDay ? participation.snapshot.durationDays : dayNumber + 1,
    status: isFinalDay ? 'completed' : 'active',
    finalRewardClaimed: isFinalDay ? true : participation.finalRewardClaimed,
    completedAt: isFinalDay ? nowIso : participation.completedAt,
  };

  const nextParticipations = state.userChallengeParticipations.map((p) =>
    p.id === participationId ? updatedParticipation : p
  );

  let completionRecord: ChallengeCompletionRecord | undefined;
  let nextCompletions = state.challengeCompletions;
  if (isFinalDay) {
    const missionsCompletedCount = Object.values(updatedParticipation.completedMissionIdsByDay).reduce(
      (sum, list) => sum + list.length,
      0
    );
    const missionXpEarned = [...state.xpHistory, ...newXpTxs]
      .filter((tx) => (tx.id.startsWith(`xp-ch-mission-${participation.id}-`) || tx.id.startsWith(`xp-ch-day-${participation.id}-`)))
      .reduce((sum, tx) => sum + tx.amount, 0);
    const challengeCoins = newCoinTxs.reduce((sum, c) => sum + c.amount, 0);

    completionRecord = {
      id: `comp-${participation.id}`,
      participationId: participation.id,
      templateId: participation.templateId,
      title: participation.snapshot.title,
      badgeId: challengeBadgeId(participation.templateId,participation.snapshot.badgeId),
      durationDays: participation.snapshot.durationDays,
      missionsCompletedCount,
      totalXpEarned: missionXpEarned + (alreadyAwardedFinal ? 0 : finalXpAwarded),
      coinsEarned: challengeCoins,
      completedDate: todayLocal,
      completedAt: nowIso,
    };
    if (!nextCompletions.some((c) => c.id === completionRecord!.id)) {
      nextCompletions = [completionRecord, ...nextCompletions];
    }
  }

  const baseUpdated: AppState = {
    ...state,
    tasks: state.tasks.map(tk => resolvedMissions.some(m => checkedIds.has(m.originalId) && m.equivalentTaskKey && m.equivalentTaskKey === tk.titleKey) && tk.scheduledDate === todayLocal && !tk.completedDates.includes(todayLocal) ? { ...tk, completedDates: [...tk.completedDates, todayLocal] } : tk),
    userChallengeParticipations: nextParticipations,
    challengeCompletions: nextCompletions,
    challenges: buildLegacyChallengesView(
      state.challengeTemplates,
      nextParticipations,
      state.user.market
    ),
  };

  const ledger = applyGamificationLedgerUpdate(baseUpdated, {
    xpTransactions: newXpTxs,
    coinTransactions: newCoinTxs,
    dateStr: todayLocal,
  });

  if (completionRecord && ledger.coinsAdded > 0) {
    completionRecord = { ...completionRecord, coinsEarned: ledger.coinsAdded };
    ledger.state.challengeCompletions = ledger.state.challengeCompletions.map((c) =>
      c.id === completionRecord!.id ? completionRecord! : c
    );
  }

  return {
    completedDay: true,
    challengeCompleted: isFinalDay,
    finalXpAwarded,
    coinsAwarded: ledger.coinsAdded,
    leveledUpTo: ledger.leveledUpTo,
    completionRecord,
    state: ledger.state,
  };
}

/**
 * Automatically completes any matching active challenge mission when an equivalent
 * routine task is completed today, avoiding duplicate user work.
 */
export function syncEquivalentRoutineTaskToChallenges(
  state: AppState,
  completedTask: CleaningTask,
  todayLocal: string
): {
  state: AppState;
  syncedChallengeXp: number;
  syncedCoins: number;
  leveledUpTo: LevelDefinition | null;
} {
  if (!completedTask.titleKey) {
    return { state, syncedChallengeXp: 0, syncedCoins: 0, leveledUpTo: null };
  }

  let nextState = state;
  let syncedChallengeXp = 0;
  let syncedCoins = 0;
  let leveledUpTo: LevelDefinition | null = null;

  for (const p of state.userChallengeParticipations) {
    const eligibility = checkChallengeDayEligibility(
      p,
      p.currentDay,
      todayLocal,
      nextState.residence,
      nextState.user.restModeToday
    );
    if (!eligibility.allowed) continue;

    const dayPlan = p.snapshot.days.find((d) => d.dayNumber === p.currentDay);
    const resolved = resolveDayMissions(
      dayPlan,
      nextState.residence,
      nextState.rooms,
      p.swappedMissionsByDay[p.currentDay]
    );
    const checked = new Set(p.completedMissionIdsByDay[p.currentDay] || []);

    for (const m of resolved) {
      if (m.equivalentTaskKey === completedTask.titleKey && !checked.has(m.originalId)) {
        const res = toggleChallengeMissionCompletion(nextState, p.id, m.originalId, todayLocal);
        nextState = res.state;
        syncedChallengeXp += res.xpAwarded;
        syncedCoins += res.coinsAwarded;
        if (res.leveledUpTo) leveledUpTo = res.leveledUpTo;
      }
    }
  }

  return { state: nextState, syncedChallengeXp, syncedCoins, leveledUpTo };
}

export interface RoutineIntegratedChallengeMission {
  participationId: string;
  templateId: string;
  challengeTitle: Record<MarketSlug, string>;
  dayNumber: number;
  mission: ResolvedChallengeMission;
  completed: boolean;
  reusedFromRoutine: boolean;
  blockedReason?: DayEligibilityReason;
}

export function getTodayChallengeMissionsForRoutine(
  state: AppState,
  todayLocal: string
): {
  items: RoutineIntegratedChallengeMission[];
  extraNonEquivalentMinutes: number;
  routineMinutesToday: number;
  withinDailyBudget: boolean;
} {
  const activeRuns = state.userChallengeParticipations.filter((p) => p.status === 'active' && (state.demoMode || (!p.snapshot.isCollective && !p.snapshot.isDemoOnly)));
  const todayRoutineTasks = state.tasks.filter((tk) => tk.scheduledDate === todayLocal);
  const routineMinutesToday = todayRoutineTasks.reduce((sum, tk) => sum + tk.estimatedMinutes, 0);

  const items: RoutineIntegratedChallengeMission[] = [];
  let extraNonEquivalentMinutes = 0;

  for (const p of activeRuns) {
    const eligibility = checkChallengeDayEligibility(
      p,
      p.currentDay,
      todayLocal,
      state.residence,
      state.user.restModeToday
    );
    const dayPlan = p.snapshot.days.find((d) => d.dayNumber === p.currentDay);
    const resolved = resolveDayMissions(
      dayPlan,
      state.residence,
      state.rooms,
      p.swappedMissionsByDay[p.currentDay]
    );
    const checked = new Set(p.completedMissionIdsByDay[p.currentDay] || []);

    for (const m of resolved) {
      const matchingRoutineTask = m.equivalentTaskKey
        ? todayRoutineTasks.find((tk) => tk.titleKey === m.equivalentTaskKey)
        : undefined;
      const reusedDone =
        !!matchingRoutineTask && matchingRoutineTask.completedDates.includes(todayLocal);
      const isDone = checked.has(m.originalId) || reusedDone;

      if (!matchingRoutineTask && eligibility.allowed) {
        extraNonEquivalentMinutes += m.estimatedMinutes;
      }

      items.push({
        participationId: p.id,
        templateId: p.templateId,
        challengeTitle: p.snapshot.title,
        dayNumber: p.currentDay,
        mission: m,
        completed: isDone,
        reusedFromRoutine: reusedDone,
        blockedReason: eligibility.allowed ? undefined : eligibility.reason,
      });
    }
  }

  return {
    items,
    extraNonEquivalentMinutes,
    routineMinutesToday,
    withinDailyBudget: routineMinutesToday + extraNonEquivalentMinutes <= state.residence.dailyMinutes,
  };
}

export function rebalanceRoutineWithChallenges(state: AppState, today: string): AppState {
  const summary = getTodayChallengeMissionsForRoutine(state, today);
  if (summary.withinDailyBudget) return state;
  const eligible = summary.items.filter(i => !i.blockedReason);
  const equivalentKeys = new Set(eligible.map(i => i.mission.equivalentTaskKey).filter(Boolean));
  const tasks = state.tasks.map(t => ({ ...t }));
  const todayTasks = tasks.filter(t => t.scheduledDate === today);
  let load = summary.routineMinutesToday + summary.extraNonEquivalentMinutes;
  const priority = { low: 0, medium: 1, high: 2 };
  const candidates = todayTasks.filter(t => !t.completedDates.includes(today) && !equivalentKeys.has(t.titleKey)).sort((a,b) => priority[a.priority] - priority[b.priority]);
  for (const task of candidates) {
    if (load <= state.residence.dailyMinutes) break;
    if (task.estimatedMinutes > state.residence.dailyMinutes) continue;
    for (let offset = 1; offset <= 90; offset++) {
      const target = getDateOffset(today, offset);
      if (state.residence.restDays.includes(getDayOfWeekFromDate(target))) continue;
      const targetLoad = tasks.filter(t => t.scheduledDate === target).reduce((n,t) => n + t.estimatedMinutes, 0);
      if (targetLoad + task.estimatedMinutes > state.residence.dailyMinutes) continue;
      task.scheduledDate = target;
      task.scheduledDay = getDayOfWeekFromDate(target);
      load -= task.estimatedMinutes;
      break;
    }
  }
  return { ...state, tasks };
}

export function buildLegacyChallengesView(
  templates: ChallengeTemplate[],
  participations: UserChallengeParticipation[],
  market: MarketSlug = 'br'
): Challenge[] {
  return templates.map((tpl) => {
    const part = participations.find((p) => p.templateId === tpl.id);
    const firstDay = tpl.days[0];
    return {
      id: tpl.id,
      customTitle: tpl.title[market] || tpl.title.br,
      customDescription: tpl.description[market] || tpl.description.br,
      durationDays: tpl.durationDays,
      currentDay: part ? part.currentDay : 1,
      completedDays: part ? part.completedDays : [],
      xpReward: tpl.xpReward,
      badgeId: tpl.badgeId,
      icon: tpl.illustrationId,
      accent: tpl.accent,
      isActive: tpl.isActive,
      isCollective: tpl.isCollective,
      tasks: firstDay ? firstDay.missions.map((m) => m.title[market] || m.title.br) : [],
    };
  });
}

export function getSuggestedNextChallenge(
  templates: ChallengeTemplate[],
  participations: UserChallengeParticipation[],
  excludeTemplateId?: string
): ChallengeTemplate | undefined {
  const joinedIds = new Set(participations.map((p) => p.templateId));
  return (
    templates.find(
      (tpl) =>
        tpl.isActive &&
        tpl.id !== excludeTemplateId &&
        !joinedIds.has(tpl.id) &&
        !tpl.isDemoOnly
    ) ||
    templates.find(
      (tpl) => tpl.isActive && tpl.id !== excludeTemplateId && !joinedIds.has(tpl.id)
    )
  );
}

export function buildSafeChallengeShareText(
  completion: ChallengeCompletionRecord,
  market: MarketSlug
): string {
  const title = completion.title[market] || completion.title.br;
  if (market === 'us') {
    return `I completed "${title}" on CasaLeve (${completion.durationDays} days, ${completion.missionsCompletedCount} missions, +${completion.totalXpEarned} XP)!`;
  }
  if (market === 'de') {
    return `Ich habe die Challenge "${title}" bei CasaLeve abgeschlossen (${completion.durationDays} Tage, ${completion.missionsCompletedCount} Missionen, +${completion.totalXpEarned} XP)!`;
  }
  if (market === 'es' || market === 'mx') {
    return `¡Completé "${title}" en CasaLeve (${completion.durationDays} días, ${completion.missionsCompletedCount} misiones, +${completion.totalXpEarned} XP)!`;
  }
  return `Concluí o desafio "${title}" no CasaLeve (${completion.durationDays} dias, ${completion.missionsCompletedCount} missões, +${completion.totalXpEarned} XP)!`;
}

export function getUserLevelFromXp(xp: number): number {
  return calculateLevel(xp);
}
