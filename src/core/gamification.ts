import {reconcileAchievements} from './achievements';
import type {
  AppState,
  CleaningTask,
  CoinTransaction,
  DayOfWeek,
  GamificationSettings,
  LeaderboardEntry,
  LeagueTier,
  LevelDefinition,
  MarketSlug,
  StreakHistoryState,
  UserLevelState,
  UserWalletState,
  XpConfig,
  XpTransaction,
} from './types';
import {getDateOffset, getDayOfWeekFromDate} from './routineEngine';

export const DEFAULT_LEVEL_DEFINITIONS: LevelDefinition[] = [
  { level: 1, minXp: 0, titleKey: 'level.title.1' },
  { level: 2, minXp: 100, titleKey: 'level.title.2' },
  { level: 3, minXp: 250, titleKey: 'level.title.3' },
  { level: 4, minXp: 500, titleKey: 'level.title.4' },
  { level: 5, minXp: 850, titleKey: 'level.title.5' },
  { level: 6, minXp: 1250, titleKey: 'level.title.6' },
  { level: 7, minXp: 1800, titleKey: 'level.title.7' },
  { level: 8, minXp: 2500, titleKey: 'level.title.8' },
  { level: 9, minXp: 3400, titleKey: 'level.title.9' },
  { level: 10, minXp: 4500, titleKey: 'level.title.10' },
  { level: 11, minXp: 6000, titleKey: 'level.title.11' },
  { level: 12, minXp: 8000, titleKey: 'level.title.12' },
];

export const DEFAULT_STREAK_MILESTONES: Record<number, number> = {
  3: 50,
  7: 300,
  15: 450,
  30: 800,
  60: 1200,
  90: 1800,
  180: 3000,
  365: 5000,
};

export const STREAK_MILESTONE_DAYS = [3, 7, 15, 30, 60, 90, 180, 365] as const;

export const DEFAULT_XP_CONFIG: XpConfig = {
  taskComplete: 10,
  deepTaskComplete: 20,
  roomComplete: 50,
  dailyRoutineComplete: 100,
  challengeMissionComplete: 25,
  sevenDayStreak: 300,
  thirtyDayChallenge: 1500,
};

export const DEFAULT_GAMIFICATION_SETTINGS: GamificationSettings = {
  xp: {
    taskComplete: 10,
    deepTaskComplete: 20,
    roomComplete: 50,
    dailyRoutineComplete: 100,
    challengeMissionComplete: 25,
    sevenDayStreak: 300,
    thirtyDayChallenge: 1500,
    customTaskXp: 10,
  },
  dailyTaskXpCap: 120,
  customTaskDailyMaxCount: 5,
  dailyCompetitiveXpCap: 500,
  streakMilestones: { ...DEFAULT_STREAK_MILESTONES },
  coins: {
    dailyRoutine: 5,
    weeklyChallenge: 20,
    monthlyChallenge: 100,
    levelUp: 25,
  },
  levelDefinitions: DEFAULT_LEVEL_DEFINITIONS.map((d) => ({ ...d })),
  levelBeyond12Step: 2500,
  animationsEnabled: true,
};

export const DEFAULT_WALLET_STATE: UserWalletState = {
  balance: 0,
  totalEarned: 0,
  totalSpent: 0,
  unlockablesReady: [
    { category: 'furniture', unlockedIds: [] },
    { category: 'plants', unlockedIds: [] },
    { category: 'decor', unlockedIds: [] },
    { category: 'accessories', unlockedIds: [] },
  ],
};

export const DEFAULT_STREAK_HISTORY: StreakHistoryState = {
  currentStreak: 0,
  bestStreak: 0,
  completedDates: [],
  restDatesProtected: [],
  awardedMilestones: [],
};

export const LEAGUE_ORDER: LeagueTier[] = [
  'bronze',
  'silver',
  'gold',
  'platinum',
  'diamond',
  'master',
];

function getSortedLevelDefs(settings?: GamificationSettings): LevelDefinition[] {
  const defs =
    settings?.levelDefinitions && settings.levelDefinitions.length > 0
      ? settings.levelDefinitions
      : DEFAULT_LEVEL_DEFINITIONS;
  return [...defs].sort((a, b) => a.level - b.level);
}

export function getLevelDefinitionForLevel(
  level: number,
  settings?: GamificationSettings
): LevelDefinition {
  const defs = getSortedLevelDefs(settings);
  const found = defs.find((d) => d.level === level);
  if (found) return found;

  const last = defs[defs.length - 1] || DEFAULT_LEVEL_DEFINITIONS[11];
  const step = Math.max(500, settings?.levelBeyond12Step || 2500);
  const extraLevels = Math.max(1, level - last.level);
  return {
    level,
    minXp: last.minXp + extraLevels * step,
    titleKey: 'level.title.beyond',
  };
}

export function calculateLevel(totalXp: number, settings?: GamificationSettings): number {
  const safeXp = Math.max(0, totalXp);
  const defs = getSortedLevelDefs(settings);
  let reached = defs[0]?.level || 1;
  for (const def of defs) {
    if (safeXp >= def.minXp) {
      reached = def.level;
    }
  }
  const last = defs[defs.length - 1];
  if (last && safeXp >= last.minXp) {
    const step = Math.max(500, settings?.levelBeyond12Step || 2500);
    const extra = Math.floor((safeXp - last.minXp) / step);
    return last.level + extra;
  }
  return Math.max(1, reached);
}

export function xpForNextLevel(
  totalXp: number,
  settings?: GamificationSettings
): {
  level: number;
  titleKey: string;
  customTitle?: string;
  current: number;
  needed: number;
  remaining: number;
  floorXp: number;
  nextLevelXp: number;
  totalXp: number;
  pct: number;
} {
  const safeXp = Math.max(0, totalXp);
  const level = calculateLevel(safeXp, settings);
  const curDef = getLevelDefinitionForLevel(level, settings);
  const nextDef = getLevelDefinitionForLevel(level + 1, settings);
  const floorXp = curDef.minXp;
  const nextLevelXp = Math.max(floorXp + 1, nextDef.minXp);
  const current = Math.max(0, safeXp - floorXp);
  const needed = nextLevelXp - floorXp;
  const remaining = Math.max(0, nextLevelXp - safeXp);

  return {
    level,
    titleKey: curDef.titleKey,
    customTitle: curDef.customTitle,
    current,
    needed,
    remaining,
    floorXp,
    nextLevelXp,
    totalXp: safeXp,
    pct: Math.min(100, Math.round((current / needed) * 100)),
  };
}

export function createUserLevelState(
  totalXp: number,
  settings?: GamificationSettings,
  existing?: UserLevelState,
  reachedAtIso: string = new Date().toISOString()
): {
  userLevel: UserLevelState;
  newlyReachedLevels: LevelDefinition[];
} {
  const info = xpForNextLevel(totalXp, settings);
  const existingLevels = existing?.levelsReached || [{ level: 1, titleKey: 'level.title.1', reachedAt: reachedAtIso }];
  const reachedSet = new Set(existingLevels.map((l) => l.level));
  const nextReached = [...existingLevels];
  const newlyReachedLevels: LevelDefinition[] = [];

  for (let lvl = 1; lvl <= info.level; lvl++) {
    if (!reachedSet.has(lvl)) {
      const def = getLevelDefinitionForLevel(lvl, settings);
      nextReached.push({
        level: lvl,
        titleKey: def.titleKey,
        reachedAt: reachedAtIso,
      });
      if (lvl > 1) {
        newlyReachedLevels.push(def);
      }
    }
  }

  return {
    newlyReachedLevels,
    userLevel: {
      level: info.level,
      titleKey: info.titleKey,
      currentXp: info.totalXp,
      levelFloorXp: info.floorXp,
      nextLevelXp: info.nextLevelXp,
      levelsReached: nextReached.sort((a, b) => a.level - b.level),
    },
  };
}

export function computeCompetitiveXpIncrement(
  desiredXp: number,
  dateKey: string,
  existingTransactions: XpTransaction[],
  dailyCompetitiveXpCap: number
): number {
  if (desiredXp <= 0) return 0;
  const cap = Math.max(0, dailyCompetitiveXpCap);
  const usedToday = existingTransactions
    .filter((tx) => tx.dateKey === dateKey)
    .reduce((sum, tx) => sum + (tx.competitiveAmount ?? tx.amount), 0);
  const remaining = Math.max(0, cap - usedToday);
  return Math.min(desiredXp, remaining);
}

/**
 * Computes real consecutive streak up to `todayLocal` from sorted completed dates,
 * bridging over configured restDays (never counting rest days as broken days).
 */
export function recalculateStreakFromDates(
  completedDates: string[],
  restDays: DayOfWeek[],
  todayLocal: string,
  manualRestMode: boolean = false
): number {
  const uniqueDates = Array.from(new Set(completedDates)).sort();
  if (uniqueDates.length === 0) return 0;

  const dateSet = new Set(uniqueDates);
  let cursor = todayLocal;

  // Allow today to still be open (or protected by rest day), starting streak check from today or yesterday
  if (!dateSet.has(cursor)) {
    // Walk back through today if rest day, or yesterday if today isn't completed yet
    if (manualRestMode || restDays.includes(getDayOfWeekFromDate(cursor))) {
      cursor = getDateOffset(cursor, -1);
    } else {
      cursor = getDateOffset(cursor, -1);
      // Skip rest days immediately preceding today
      let guard = 0;
      while (!dateSet.has(cursor) && restDays.includes(getDayOfWeekFromDate(cursor)) && guard < 14) {
        cursor = getDateOffset(cursor, -1);
        guard++;
      }
      if (!dateSet.has(cursor)) return 0;
    }
  }

  let streak = 0;
  for (let i = 0; i < 400; i++) {
    if (dateSet.has(cursor)) {
      streak += 1;
      cursor = getDateOffset(cursor, -1);
      continue;
    }
    if (restDays.includes(getDayOfWeekFromDate(cursor))) {
      cursor = getDateOffset(cursor, -1);
      continue;
    }
    break;
  }
  return streak;
}

export function getTaskXpAmount(
  task: CleaningTask,
  xpConfig: XpConfig,
  settings?: GamificationSettings
): number {
  if (task.frequency === 'deep') {
    return settings?.xp.deepTaskComplete ?? xpConfig.deepTaskComplete ?? 20;
  }
  if (!task.titleKey) {
    return settings?.xp.customTaskXp ?? xpConfig.taskComplete;
  }
  return settings?.xp.taskComplete ?? xpConfig.taskComplete;
}

/**
 * Anti-abuse XP, Streak Milestone, and CasaCoins calculator:
 * - Prevents duplicate XP for the same task/room/day/streak reference.
 * - Awards +10 for standard tasks and +20 for deep cleaning tasks.
 * - Caps custom user-created tasks per day and daily task-click XP so large homes or spam never gain unfair advantage.
 * - Caps daily competitive XP added to weekly/monthly rankings via `dailyCompetitiveXpCap`.
 */
export function evaluateTaskCompletionRewards(params: {
  task: CleaningTask;
  allTasks: CleaningTask[];
  dateStr: string;
  xpConfig: XpConfig;
  existingTransactions: XpTransaction[];
  currentStreakDays: number;
  bestStreakDays?: number;
  streakHistory?: StreakHistoryState;
  restDays?: DayOfWeek[];
  gamificationSettings?: GamificationSettings;
  existingCoinTransactions?: CoinTransaction[];
}): {
  newTransactions: XpTransaction[];
  newCoinTransactions: CoinTransaction[];
  totalAwarded: number;
  competitiveAwarded: number;
  coinsAwarded: number;
  roomCompletedNow: boolean;
  dailyRoutineCompletedNow: boolean;
  sevenDayStreakNow: boolean;
  streakMilestoneHit?: number;
  nextStreak: number;
  nextBestStreak: number;
  blockedByCustomLimit: boolean;
  blockedByDailyTaskCap: boolean;
} {
  const {
    task,
    allTasks,
    dateStr,
    xpConfig,
    existingTransactions,
    currentStreakDays,
    bestStreakDays = currentStreakDays,
    streakHistory,
    restDays = [],
    gamificationSettings,
    existingCoinTransactions = [],
  } = params;

  const settings = gamificationSettings || DEFAULT_GAMIFICATION_SETTINGS;
  const effectiveTaskCap = gamificationSettings
    ? gamificationSettings.dailyTaskXpCap
    : 80;
  const competitiveCap = gamificationSettings
    ? gamificationSettings.dailyCompetitiveXpCap
    : 1000;
  const customMaxCount = gamificationSettings
    ? gamificationSettings.customTaskDailyMaxCount
    : 5;

  const alreadyAwarded = (reasons: XpTransaction['reason'][], refId: string) =>
    existingTransactions.some(
      (tx) => reasons.includes(tx.reason) && tx.referenceId === refId && tx.dateKey === dateStr
    );

  const dailyTaskXpEarned = existingTransactions
    .filter(
      (tx) =>
        (tx.reason === 'task' || tx.reason === 'deep_task' || tx.reason === 'custom_task') &&
        tx.dateKey === dateStr
    )
    .reduce((sum, tx) => sum + tx.amount, 0);

  const customTasksTodayCount = existingTransactions.filter(
    (tx) => tx.reason === 'custom_task' && tx.dateKey === dateStr
  ).length;

  const newTransactions: XpTransaction[] = [];
  const newCoinTransactions: CoinTransaction[] = [];
  const nowIso = new Date().toISOString();

  const isCustomTask = !task.titleKey;
  const isDeepTask = task.frequency === 'deep';
  const taskReason: XpTransaction['reason'] = isDeepTask
    ? 'deep_task'
    : isCustomTask
    ? 'custom_task'
    : 'task';
  const taskAmount = getTaskXpAmount(task, xpConfig, gamificationSettings);

  let blockedByCustomLimit = false;
  let blockedByDailyTaskCap = false;

  if (!alreadyAwarded(['task', 'deep_task', 'custom_task'], task.id)) {
    if (isCustomTask && customTasksTodayCount >= customMaxCount) {
      blockedByCustomLimit = true;
    } else if (dailyTaskXpEarned >= effectiveTaskCap) {
      blockedByDailyTaskCap = true;
    } else {
      const comp = computeCompetitiveXpIncrement(
        taskAmount,
        dateStr,
        [...existingTransactions, ...newTransactions],
        competitiveCap
      );
      newTransactions.push({
        id: `xp-${dateStr}-task-${task.id}`,
        reason: taskReason,
        amount: taskAmount,
        competitiveAmount: comp,
        referenceId: task.id,
        dateKey: dateStr,
        createdAt: nowIso,
      });
    }
  }

  // Check if all scheduled tasks for this room today are now completed
  const roomTasksToday = allTasks.filter(
    (t) => t.roomId === task.roomId && (t.scheduledDate === dateStr || t.completedDates.includes(dateStr))
  );
  const roomCompletedNow =
    roomTasksToday.length > 0 &&
    roomTasksToday.every((t) => t.id === task.id || t.completedDates.includes(dateStr));

  if (roomCompletedNow && !alreadyAwarded(['room'], task.roomId)) {
    const roomAmt = gamificationSettings?.xp.roomComplete ?? xpConfig.roomComplete;
    const comp = computeCompetitiveXpIncrement(
      roomAmt,
      dateStr,
      [...existingTransactions, ...newTransactions],
      competitiveCap
    );
    newTransactions.push({
      id: `xp-${dateStr}-room-${task.roomId}`,
      reason: 'room',
      amount: roomAmt,
      competitiveAmount: comp,
      referenceId: task.roomId,
      dateKey: dateStr,
      createdAt: nowIso,
    });
  }

  // Check if entire daily routine for today is completed
  const todaysTasks = allTasks.filter((t) => t.scheduledDate === dateStr);
  const dailyRoutineCompletedNow =
    todaysTasks.length > 0 &&
    todaysTasks.every((t) => t.id === task.id || t.completedDates.includes(dateStr));

  if (dailyRoutineCompletedNow && !alreadyAwarded(['daily_routine'], dateStr)) {
    const dailyAmt = gamificationSettings?.xp.dailyRoutineComplete ?? xpConfig.dailyRoutineComplete;
    const comp = computeCompetitiveXpIncrement(
      dailyAmt,
      dateStr,
      [...existingTransactions, ...newTransactions],
      competitiveCap
    );
    newTransactions.push({
      id: `xp-${dateStr}-daily`,
      reason: 'daily_routine',
      amount: dailyAmt,
      competitiveAmount: comp,
      referenceId: dateStr,
      dateKey: dateStr,
      createdAt: nowIso,
    });

    // Grant +5 CasaCoins for completing full daily routine (once per day)
    const coinTxId = `coin-${dateStr}-daily`;
    if (!existingCoinTransactions.some((c) => c.id === coinTxId)) {
      newCoinTransactions.push({
        id: coinTxId,
        reason: 'daily_routine',
        amount: settings.coins.dailyRoutine,
        referenceId: dateStr,
        dateKey: dateStr,
        createdAt: nowIso,
      });
    }
  }

  // Compute updated real habit streak
  let nextStreak = currentStreakDays;
  if (dailyRoutineCompletedNow) {
    if (streakHistory && streakHistory.completedDates.length > 0) {
      const updatedDates = streakHistory.completedDates.includes(dateStr)
        ? streakHistory.completedDates
        : [...streakHistory.completedDates, dateStr];
      nextStreak = recalculateStreakFromDates(updatedDates, restDays, dateStr, false);
    } else if (!streakHistory?.completedDates.includes(dateStr)) {
      nextStreak = currentStreakDays + 1;
    }
  }
  const nextBestStreak = Math.max(bestStreakDays, nextStreak, streakHistory?.bestStreak || 0);

  // Check streak milestones [3, 7, 15, 30, 60, 90, 180, 365]
  let sevenDayStreakNow = false;
  let streakMilestoneHit: number | undefined;
  const awardedSet = new Set(streakHistory?.awardedMilestones || []);

  if (dailyRoutineCompletedNow && nextStreak > 0) {
    for (const milestone of STREAK_MILESTONE_DAYS) {
      const matchesMilestone =
        nextStreak === milestone || (milestone === 7 && nextStreak % 7 === 0 && !gamificationSettings);
      if (!matchesMilestone) continue;

      const refId = `streak-${nextStreak}`;
      const txReason: XpTransaction['reason'] = milestone === 7 ? 'streak_7' : 'streak_milestone';
      const alreadyDone =
        awardedSet.has(nextStreak) ||
        existingTransactions.some(
          (tx) =>
            (tx.reason === 'streak_7' || tx.reason === 'streak_milestone') &&
            tx.referenceId === refId
        );
      if (alreadyDone) continue;

      const bonusAmt =
        milestone === 7
          ? gamificationSettings?.xp.sevenDayStreak ?? xpConfig.sevenDayStreak
          : settings.streakMilestones[milestone] ?? 0;

      if (bonusAmt > 0) {
        const comp = computeCompetitiveXpIncrement(
          bonusAmt,
          dateStr,
          [...existingTransactions, ...newTransactions],
          competitiveCap
        );
        newTransactions.push({
          id: `xp-${dateStr}-streak-${nextStreak}`,
          reason: txReason,
          amount: bonusAmt,
          competitiveAmount: comp,
          referenceId: refId,
          dateKey: dateStr,
          createdAt: nowIso,
        });
        streakMilestoneHit = nextStreak;
        if (milestone === 7) {
          sevenDayStreakNow = true;
        }
      }
    }
  }

  const totalAwarded = newTransactions.reduce((sum, tx) => sum + tx.amount, 0);
  const competitiveAwarded = newTransactions.reduce(
    (sum, tx) => sum + (tx.competitiveAmount ?? tx.amount),
    0
  );
  const coinsAwarded = newCoinTransactions.reduce((sum, c) => sum + c.amount, 0);

  return {
    newTransactions,
    newCoinTransactions,
    totalAwarded,
    competitiveAwarded,
    coinsAwarded,
    roomCompletedNow,
    dailyRoutineCompletedNow,
    sevenDayStreakNow,
    streakMilestoneHit,
    nextStreak,
    nextBestStreak,
    blockedByCustomLimit,
    blockedByDailyTaskCap,
  };
}

/**
 * Applies XP transactions + coin transactions + updates UserLevelState & level-up CasaCoins.
 * Guarantees lifetime XP is never lost and each level-up coin bonus is awarded only once.
 */
export function applyGamificationLedgerUpdate(
  state: AppState,
  params: {
    xpTransactions?: XpTransaction[];
    coinTransactions?: CoinTransaction[];
    dateStr: string;
    nextStreak?: number;
    nextBestStreak?: number;
    markDateCompleted?: boolean;
    awardedMilestoneDay?: number;
  }
): {
  state: AppState;
  xpAdded: number;
  competitiveXpAdded: number;
  coinsAdded: number;
  leveledUpTo: LevelDefinition | null;
} {
  const {
    xpTransactions = [],
    coinTransactions = [],
    dateStr,
    nextStreak,
    nextBestStreak,
    markDateCompleted = false,
    awardedMilestoneDay,
  } = params;

  const existingXpIds = new Set(state.xpHistory.map((t) => t.id));
  const uniqueNewXp: XpTransaction[] = [];
  for (const tx of xpTransactions) {
    if (existingXpIds.has(tx.id) || !Number.isFinite(tx.amount) || tx.amount <= 0) continue;
    existingXpIds.add(tx.id);
    const competitiveAmount = computeCompetitiveXpIncrement(
      Math.max(0, Math.min(tx.amount, tx.competitiveAmount ?? tx.amount)), tx.dateKey,
      [...state.xpHistory, ...uniqueNewXp], state.gamificationSettings.dailyCompetitiveXpCap
    );
    uniqueNewXp.push({ ...tx, competitiveAmount });
  }
  const xpAdded = uniqueNewXp.reduce((sum, t) => sum + t.amount, 0);
  const competitiveXpAdded = uniqueNewXp.reduce(
    (sum, t) => sum + (t.competitiveAmount ?? t.amount),
    0
  );

  const nextLifetimeXp = state.user.xp + xpAdded;
  const nowIso = new Date().toISOString();
  const levelResult = createUserLevelState(
    nextLifetimeXp,
    state.gamificationSettings,
    state.userLevel,
    nowIso
  );

  const existingCoinIds = new Set(state.coinTransactions.map((c) => c.id));
  const newCoins: CoinTransaction[] = [];
  for (const tx of coinTransactions) {
    if (existingCoinIds.has(tx.id) || !Number.isFinite(tx.amount) || tx.amount <= 0) continue;
    existingCoinIds.add(tx.id);
    newCoins.push(tx);
  }

  // Level-up CasaCoins bonus (+25 per level gained, deduplicated per level)
  for (const lvlDef of levelResult.newlyReachedLevels) {
    const coinId = `coin-level-${lvlDef.level}`;
    if (!existingCoinIds.has(coinId) && !newCoins.some((c) => c.id === coinId)) {
      const bonusCoins = state.gamificationSettings.coins.levelUp;
      if (bonusCoins > 0) {
        newCoins.push({
          id: coinId,
          reason: 'level_up',
          amount: bonusCoins,
          referenceId: `level-${lvlDef.level}`,
          dateKey: dateStr,
          createdAt: nowIso,
        });
      }
    }
  }

  const coinsAdded = newCoins.reduce((sum, c) => sum + c.amount, 0);

  // Streak history update
  const prevCompletedDates = state.streakHistory.completedDates;
  const nextCompletedDates =
    markDateCompleted && !prevCompletedDates.includes(dateStr)
      ? [...prevCompletedDates, dateStr].sort()
      : prevCompletedDates;

  const nextAwardedMilestones =
    awardedMilestoneDay && !state.streakHistory.awardedMilestones.includes(awardedMilestoneDay)
      ? [...state.streakHistory.awardedMilestones, awardedMilestoneDay]
      : state.streakHistory.awardedMilestones;

  const finalStreak = nextStreak ?? state.user.streakDays;
  const finalBestStreak = Math.max(
    nextBestStreak ?? state.user.bestStreakDays,
    finalStreak,
    state.streakHistory.bestStreak
  );

  const dayOfMonth = Number(dateStr.split('-')[2] || 1);
  const nextMonthlyActiveDays =
    markDateCompleted && !state.user.monthlyActiveDays.includes(dayOfMonth)
      ? [...state.user.monthlyActiveDays, dayOfMonth]
      : state.user.monthlyActiveDays;

  const leveledUpTo =
    levelResult.newlyReachedLevels.length > 0
      ? levelResult.newlyReachedLevels[levelResult.newlyReachedLevels.length - 1]
      : null;

  return {
    xpAdded,
    competitiveXpAdded,
    coinsAdded,
    leveledUpTo,
    state: reconcileAchievements({
      ...state,
      xpHistory: [...state.xpHistory, ...uniqueNewXp],
      coinTransactions: [...state.coinTransactions, ...newCoins],
      userLevel: levelResult.userLevel,
      streakHistory: {
        ...state.streakHistory,
        currentStreak: finalStreak,
        bestStreak: finalBestStreak,
        completedDates: nextCompletedDates,
        awardedMilestones: nextAwardedMilestones,
      },
      wallet: {
        ...state.wallet,
        balance: state.wallet.balance + coinsAdded,
        totalEarned: state.wallet.totalEarned + coinsAdded,
      },
      user: {
        ...state.user,
        xp: nextLifetimeXp,
        weeklyXp: state.user.weeklyXp + uniqueNewXp.filter(tx => getIsoWeekKey(tx.dateKey) === state.user.currentWeekKey).reduce((n, tx) => n + (tx.competitiveAmount ?? tx.amount), 0),
        monthlyXp: state.user.monthlyXp + uniqueNewXp.filter(tx => tx.dateKey.slice(0, 7) === (state.user.currentMonthKey || dateStr.slice(0, 7))).reduce((n, tx) => n + (tx.competitiveAmount ?? tx.amount), 0),
        streakDays: finalStreak,
        bestStreakDays: finalBestStreak,
        coins: state.wallet.balance + coinsAdded,
        monthlyActiveDays: nextMonthlyActiveDays,
      },
    }, dateStr),
  };
}

export function isProtectedRestDay(
  dateStr: string,
  restDays: DayOfWeek[],
  manualRestMode: boolean
): boolean {
  if (manualRestMode) return true;
  return restDays.includes(getDayOfWeekFromDate(dateStr));
}

export function getIsoWeekKey(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
  const dayNum = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1, 12, 0, 0));
  const weekNo = Math.ceil(((dt.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${dt.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

/**
 * Resets weekly ranking XP when entering a new ISO week, while strictly
 * preserving lifetime XP, user level, streak history, badges, and CasaCoins.
 */
export function applyWeeklyRolloverIfNeeded(
  state: AppState,
  todayLocal: string,
  rankPosition?: number,
  totalParticipants: number = 30
): {
  state: AppState;
  rolledOver: boolean;
  leagueOutcome?: { action: 'promote' | 'stay' | 'relegate'; nextLeague: LeagueTier };
} {
  const targetWeekKey = getIsoWeekKey(todayLocal);
  if (state.user.currentWeekKey === targetWeekKey) {
    return { state, rolledOver: false };
  }

  let nextLeague = state.user.league;
  let leagueOutcome: { action: 'promote' | 'stay' | 'relegate'; nextLeague: LeagueTier } | undefined;

  if (state.user.weeklyXp > 0 && rankPosition && rankPosition > 0) {
    leagueOutcome = evaluateWeeklyLeagueOutcome(rankPosition, totalParticipants, state.user.league);
    nextLeague = leagueOutcome.nextLeague;
  }

  const xpAlreadyInNewWeek = state.xpHistory
    .filter((tx) => getIsoWeekKey(tx.dateKey) === targetWeekKey)
    .reduce((sum, tx) => sum + (tx.competitiveAmount ?? tx.amount), 0);

  return {
    rolledOver: true,
    leagueOutcome,
    state: {
      ...state,
      user: {
        ...state.user,
        currentWeekKey: targetWeekKey,
        weeklyXp: xpAlreadyInNewWeek,
        league: nextLeague,
      },
    },
  };
}

export function refreshDailyGamification(state: AppState, today: string): AppState {
  const month = today.slice(0, 7);
  const user = state.user;
  const restModeToday = user.restModeToday && user.restModeDate === today;
  const streak = recalculateStreakFromDates(state.streakHistory.completedDates, state.residence.restDays, today, restModeToday);
  const monthChanged = user.currentMonthKey !== month;
  const monthlyXp = monthChanged ? state.xpHistory.filter(tx => tx.dateKey.slice(0, 7) === month).reduce((n, tx) => n + (tx.competitiveAmount ?? tx.amount), 0) : user.monthlyXp;
  const monthlyActiveDays = monthChanged ? [...new Set(state.streakHistory.completedDates.filter(d => d.slice(0, 7) === month).map(d => Number(d.slice(8))))] : user.monthlyActiveDays;
  return { ...state, user: { ...user, currentMonthKey: month, monthlyXp, monthlyActiveDays, restModeToday, streakDays: streak }, streakHistory: { ...state.streakHistory, currentStreak: streak } };
}

export interface EvolutionDayBucket {
  dateKey: string;
  label: string;
  xp: number;
  isRestDay: boolean;
  hasActivity: boolean;
}

export interface EvolutionSummary {
  todayXp: number;
  weekXp: number;
  monthXp: number;
  lifetimeXp: number;
  weeklySeries: EvolutionDayBucket[];
  monthlyWeekSeries: Array<{ label: string; xp: number }>;
  recentTransactions: XpTransaction[];
}

export function getEvolutionSummary(
  xpHistory: XpTransaction[],
  lifetimeXp: number,
  todayLocal: string,
  restDays: DayOfWeek[]
): EvolutionSummary {
  const currentWeekKey = getIsoWeekKey(todayLocal);
  const currentMonthPrefix = todayLocal.slice(0, 7); // YYYY-MM

  let todayXp = 0;
  let weekXp = 0;
  let monthXp = 0;
  const xpByDate: Record<string, number> = {};

  for (const tx of xpHistory) {
    xpByDate[tx.dateKey] = (xpByDate[tx.dateKey] || 0) + tx.amount;
    if (tx.dateKey === todayLocal) todayXp += tx.amount;
    if (getIsoWeekKey(tx.dateKey) === currentWeekKey) weekXp += tx.amount;
    if (tx.dateKey.startsWith(currentMonthPrefix)) monthXp += tx.amount;
  }

  const weeklySeries: EvolutionDayBucket[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const dt = getDateOffset(todayLocal, offset);
    const dow = getDayOfWeekFromDate(dt);
    const xp = xpByDate[dt] || 0;
    weeklySeries.push({
      dateKey: dt,
      label: dow,
      xp,
      isRestDay: restDays.includes(dow),
      hasActivity: xp > 0,
    });
  }

  // Last 4 7-day rolling blocks ending today
  const monthlyWeekSeries: Array<{ label: string; xp: number }> = [];
  for (let w = 3; w >= 0; w--) {
    let bucketXp = 0;
    for (let d = 0; d < 7; d++) {
      const dt = getDateOffset(todayLocal, -(w * 7 + d));
      bucketXp += xpByDate[dt] || 0;
    }
    monthlyWeekSeries.push({
      label: `S${4 - w}`,
      xp: bucketXp,
    });
  }

  const recentTransactions = [...xpHistory].reverse().slice(0, 20);

  return {
    todayXp,
    weekXp,
    monthXp,
    lifetimeXp,
    weeklySeries,
    monthlyWeekSeries,
    recentTransactions,
  };
}

export function evaluateWeeklyLeagueOutcome(
  rankPosition: number,
  totalParticipants: number,
  currentLeague: LeagueTier
): { action: 'promote' | 'stay' | 'relegate'; nextLeague: LeagueTier } {
  const idx = LEAGUE_ORDER.indexOf(currentLeague);
  // Do not promote or relegate an empty, solo or invalid competition.
  if (!Number.isInteger(rankPosition) || rankPosition < 1 || rankPosition > totalParticipants || totalParticipants < 4 || idx < 0) {
    return { action: 'stay', nextLeague: currentLeague };
  }
  const promoteCutoff = Math.max(1, Math.floor(totalParticipants * 0.25));
  const relegationCount = Math.max(1, Math.floor(totalParticipants * 0.20));
  if (rankPosition <= promoteCutoff && idx < LEAGUE_ORDER.length - 1) {
    return { action: 'promote', nextLeague: LEAGUE_ORDER[idx + 1] };
  }
  if (rankPosition > totalParticipants - relegationCount && idx > 0) {
    return { action: 'relegate', nextLeague: LEAGUE_ORDER[idx - 1] };
  }
  return { action: 'stay', nextLeague: currentLeague };
}

const VIRTUAL_BOT_NAMES: Record<MarketSlug, string[]> = {
  br: [
    'Mariana Souza',
    'Rafael Lima',
    'Carla Mendes',
    'CasaLeve Bot',
    'Lucas Ferreira',
    'Juliana Costa',
    'Bruno Oliveira',
    'Camila Santos',
    'Pedro Almeida',
    'Beatriz Rocha',
    'Gustavo Ribeiro',
    'Larissa Dias',
    'Thiago Martins',
    'Fernanda Gomes',
    'Rodrigo Cardoso',
    'Patrícia Nunes',
    'Eduardo Barros',
    'Renata Teixeira',
    'Felipe Araújo',
    'Vanessa Correia',
    'Marcelo Pinto',
    'Aline Duarte',
    'Vinícius Monteiro',
    'Bianca Freitas',
    'André Moreira',
    'Tatiana Lopes',
    'Daniel Cunha',
    'Priscila Vieira',
    'Henrique Batista',
  ],
  de: [
    'Hannah Weber',
    'Lukas Meyer',
    'Sofia Wagner',
    'CasaLeve Bot',
    'Jonas Becker',
    'Emma Hoffmann',
    'Leon Schäfer',
    'Mia Koch',
    'Felix Bauer',
    'Lea Richter',
  ],
  es: [
    'Lucía García',
    'Mateo López',
    'Sofía Martínez',
    'CasaLeve Bot',
    'Hugo Sánchez',
    'Paula Pérez',
    'Martín Gómez',
    'Valeria Ruiz',
    'Daniel Díaz',
    'Elena Moreno',
  ],
  mx: [
    'Sofía Hernández',
    'Santiago García',
    'Valentina López',
    'CasaLeve Bot',
    'Mateo Martínez',
    'Camila González',
    'Sebastián Pérez',
    'Regina Sánchez',
    'Diego Ramírez',
    'Ximena Flores',
  ],
  us: [
    'Emma Carter',
    'Liam Brooks',
    'Olivia Bennett',
    'CasaLeve Bot',
    'Noah Foster',
    'Ava Coleman',
    'Mason Hayes',
    'Sophia Reed',
    'Ethan Powell',
    'Mia Jenkins',
  ],
};

const AVATAR_COLORS = ['#DCE8CE', '#FBEAD6', '#E5EEDC', '#F5DFC6', '#D5E2C8'];

/** Public roster contract. A future authenticated backend supplies only opted-in
 * participants, already assigned to a stable league group for the weekly scope.
 * Local clients must never invent real accounts or trust this data for prizes. */
export type RankingRosterEntry = Omit<LeaderboardEntry, 'isVirtual' | 'isCurrentUser' | 'virtualLabel' | 'isFamilyMember'> & { publicRanking: boolean };
export type RankingScope = 'weekly' | 'monthly' | 'national' | 'global' | 'family';
const RANKING_MARKETS: MarketSlug[] = ['br','de','es','mx','us'];
function stableHash(value: string): number {
  let h = 2166136261;
  for (const c of value) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
function virtualDailyXp(id: string, date: string, cap: number): number {
  return Math.floor((stableHash(`${id}:${date}`) % 101) * Math.min(230, cap) / 100);
}
function virtualPeriodXp(id: string, date: string, cap: number, month: boolean): number {
  const day = new Date(`${date}T12:00:00Z`);
  const count = month ? day.getUTCDate() : (day.getUTCDay() || 7);
  let total = 0;
  for (let i = 0; i < count; i++) total += virtualDailyXp(id, getDateOffset(date, -i), cap);
  return total;
}
export function buildLeagueStandings(params: {
  league: LeagueTier;
  market: MarketSlug;
  currentUser: { id: string; name: string; avatarUrl?: string; weeklyXp: number; monthlyXp: number; level: number; league: LeagueTier };
  /** Only for the admin simulator, never a real user count. */
  realUsersCount?: number;
  demoMode?: boolean;
  publicRanking?: boolean;
  roster?: readonly RankingRosterEntry[];
  virtualParticipantsEnabled: boolean;
  familyMembers?: LeaderboardEntry[];
  scope: RankingScope;
  dateKey?: string;
  dailyCompetitiveCap?: number;
}): LeaderboardEntry[] {
  const {league, market, currentUser, virtualParticipantsEnabled, scope, demoMode = false, publicRanking = true, roster = [], familyMembers = []} = params;
  const date = params.dateKey ?? new Date().toISOString().slice(0,10);
  const cap = Math.max(0, Math.floor(params.dailyCompetitiveCap ?? 500));
  const own: LeaderboardEntry = {...currentUser, country: market, avatarColor: '#DCE8CE', isVirtual: false, isCurrentUser: true};
  const sort = (a: LeaderboardEntry,b: LeaderboardEntry) => (scope === 'monthly' ? b.monthlyXp-a.monthlyXp : b.weeklyXp-a.weeklyXp) || (a.isVirtual === b.isVirtual ? a.id.localeCompare(b.id) : a.isVirtual ? 1 : -1);
  if (scope === 'family') {
    // Until family sync exists, only the local user's XP is known. Demo family rows remain virtual.
    return [own, ...(demoMode ? familyMembers.filter(m => m.id !== own.id).map(m => ({...m, isVirtual: true, isCurrentUser: false, virtualLabel: 'demo' as const})) : [])].sort(sort);
  }
  const leagueScoped = scope === 'weekly';
  const localScoped = scope === 'national';
  const ownEligible = publicRanking && (!leagueScoped || league === own.league);
  const seen = new Set([own.id]);
  const verified: LeaderboardEntry[] = [];
  for (const entry of roster) {
    if (!entry.publicRanking || seen.has(entry.id) || (leagueScoped && entry.league !== league) || (localScoped && entry.country !== market)) continue;
    seen.add(entry.id);
    const {publicRanking: _privacy, ...fields} = entry;
    verified.push({...fields, weeklyXp: Number.isFinite(fields.weeklyXp) ? Math.max(0,fields.weeklyXp) : 0, monthlyXp: Number.isFinite(fields.monthlyXp) ? Math.max(0,fields.monthlyXp) : 0, isVirtual:false, isCurrentUser:false});
  }
  // The weekly roster must already be scoped to a group. Never discard the local
  // user from their own group, even if the backend supplies too many entries.
  const entries: LeaderboardEntry[] = [...(ownEligible ? [own] : []), ...verified.sort(sort).slice(0, leagueScoped ? 30 - Number(ownEligible) : verified.length)];
  const simulatedSeats = demoMode ? Math.max(0, Math.min(30, Math.floor(params.realUsersCount ?? 1)) - entries.length) : 0;
  const virtualSlots = virtualParticipantsEnabled ? Math.max(0, 30 - entries.length) : 0;
  // Simulated seats used to test replacement remain explicitly virtual. Turning bots off removes all simulated rows.
  const count = virtualParticipantsEnabled ? Math.max(simulatedSeats, virtualSlots) : 0;
  for (let v=0; v<count; v++) {
    const country = scope === 'global' || scope === 'monthly' ? RANKING_MARKETS[v % RANKING_MARKETS.length] : market;
    const names = VIRTUAL_BOT_NAMES[country];
    const id = `virtual-${leagueScoped ? league : scope}-${country}-${v}`;
    const simulated = v < simulatedSeats;
    entries.push({id, name: `${names[v % names.length]}${v >= names.length ? ` ${Math.floor(v/names.length)+1}` : ''}`, avatarColor: AVATAR_COLORS[v%AVATAR_COLORS.length], country, weeklyXp:virtualPeriodXp(id,date,cap,false), monthlyXp:virtualPeriodXp(id,date,cap,true), level: Math.max(1,8-Math.floor(v/5)), isVirtual:true, virtualLabel: simulated ? 'demo' : 'bot', league});
  }
  return entries.sort(sort);
}
