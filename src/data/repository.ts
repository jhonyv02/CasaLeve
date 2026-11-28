import {selectMarket, isValidTimezone} from '../core/i18n';
import {normalizeFamily} from '../core/family';
import {reconcileAchievements} from '../core/achievements';
import {challengeBadgeId} from '../core/achievementCatalog';
import {buildLegacyChallengesView} from '../core/challenges';
import {createUserLevelState, DEFAULT_GAMIFICATION_SETTINGS, getIsoWeekKey} from '../core/gamification';
import type {AppState, MarketSlug} from '../core/types';
import {INITIAL_CHALLENGE_TEMPLATES} from './challengesCatalog';
import {createInitialAppState, getTodayIso} from './seedData';

const STORAGE_KEY = 'casaleve_app_state_v1';
const DEMO_STORAGE_KEY = 'casaleve_demo_state_v2';

/**
 * Migrates older persisted states into the separated challenge + Etapa 02 XP/Wallet/Streak model
 * without discarding existing user profile, residence, rooms, tasks, or supplies.
 */
export function migrateAppState(parsed: Partial<AppState>, initialMarket: MarketSlug): AppState {
  const baseline = createInitialAppState(parsed.user?.market || initialMarket, false, false);
  const today = getTodayIso();

  const challengeTemplates =
    Array.isArray(parsed.challengeTemplates) && parsed.challengeTemplates.length > 0
      ? parsed.challengeTemplates
      : INITIAL_CHALLENGE_TEMPLATES;

  const userChallengeParticipations = Array.isArray(parsed.userChallengeParticipations)
    ? parsed.userChallengeParticipations
    : [];

  const challengeCompletions = Array.isArray(parsed.challengeCompletions)
    ? parsed.challengeCompletions
    : [];

  const mergedXpConfig = {
    ...baseline.xpConfig,
    ...(parsed.xpConfig || {}),
  };

  const parsedSettings = parsed.gamificationSettings;
  const mergedSettings = {
    ...DEFAULT_GAMIFICATION_SETTINGS,
    ...(parsedSettings || {}),
    xp: {
      ...DEFAULT_GAMIFICATION_SETTINGS.xp,
      taskComplete: mergedXpConfig.taskComplete,
      deepTaskComplete: mergedXpConfig.deepTaskComplete ?? DEFAULT_GAMIFICATION_SETTINGS.xp.deepTaskComplete,
      roomComplete: mergedXpConfig.roomComplete,
      dailyRoutineComplete: mergedXpConfig.dailyRoutineComplete,
      challengeMissionComplete:
        mergedXpConfig.challengeMissionComplete ??
        DEFAULT_GAMIFICATION_SETTINGS.xp.challengeMissionComplete,
      sevenDayStreak: mergedXpConfig.sevenDayStreak,
      thirtyDayChallenge: mergedXpConfig.thirtyDayChallenge,
      ...(parsedSettings?.xp || {}),
    },
    streakMilestones: {
      ...DEFAULT_GAMIFICATION_SETTINGS.streakMilestones,
      ...(parsedSettings?.streakMilestones || {}),
    },
    coins: {
      ...DEFAULT_GAMIFICATION_SETTINGS.coins,
      ...(parsedSettings?.coins || {}),
    },
    levelDefinitions:
      Array.isArray(parsedSettings?.levelDefinitions) && parsedSettings.levelDefinitions.length > 0
        ? parsedSettings.levelDefinitions
        : DEFAULT_GAMIFICATION_SETTINGS.levelDefinitions.map((d) => ({ ...d })),
  };

  const mergedUser = {
    ...baseline.user,
    ...(parsed.user || {}),
  };

  mergedUser.isAdminMode = false; // local flags never authorize administrative access
  mergedUser.market = selectMarket(undefined, mergedUser.market);
  if (!isValidTimezone(mergedUser.timezone)) mergedUser.timezone = baseline.user.timezone;
  if (!mergedUser.currentWeekKey) {
    mergedUser.currentWeekKey = getIsoWeekKey(today);
  }
  mergedUser.bestStreakDays = Math.max(mergedUser.bestStreakDays || 0, mergedUser.streakDays || 0);

  const syncedLevel = createUserLevelState(
    mergedUser.xp,
    mergedSettings,
    parsed.userLevel
  ).userLevel;

  const coinTransactions = Array.isArray(parsed.coinTransactions) ? parsed.coinTransactions : [];
  const mergedWallet = parsed.wallet
    ? {
        ...baseline.wallet,
        ...parsed.wallet,
        unlockablesReady:
          Array.isArray(parsed.wallet.unlockablesReady) && parsed.wallet.unlockablesReady.length > 0
            ? parsed.wallet.unlockablesReady
            : baseline.wallet.unlockablesReady,
      }
    : {
        ...baseline.wallet,
        balance: mergedUser.coins || 0,
        totalEarned: mergedUser.coins || 0,
      };
  mergedUser.coins = mergedWallet.balance;

  const mergedStreakHistory = parsed.streakHistory
    ? {
        ...baseline.streakHistory,
        ...parsed.streakHistory,
        currentStreak: mergedUser.streakDays,
        bestStreak: Math.max(parsed.streakHistory.bestStreak || 0, mergedUser.bestStreakDays),
      }
    : {
        ...baseline.streakHistory,
        currentStreak: mergedUser.streakDays,
        bestStreak: mergedUser.bestStreakDays,
      };

  const merged: AppState = {
    ...baseline,
    ...parsed,
    user: mergedUser,
    residence: {
      ...baseline.residence,
      ...(parsed.residence || {}),
    },
    xpConfig: mergedXpConfig,
    gamificationSettings: mergedSettings,
    userLevel: syncedLevel,
    streakHistory: mergedStreakHistory,
    wallet: mergedWallet,
    coinTransactions,
    challengeTemplates,
    userChallengeParticipations,
    challengeCompletions,
    challenges: buildLegacyChallengesView(
      challengeTemplates,
      userChallengeParticipations,
      mergedUser.market || initialMarket
    ),
  };

  return reconcileAchievements({...normalizeFamily(merged),challengeTemplates: merged.challengeTemplates.map(t=>({...t,badgeId:challengeBadgeId(t.id,t.badgeId)}))},today,false);
}

/**
 * Local persistence repository with offline action queue and clean Supabase boundary.
 * Note: State is persisted locally in browser localStorage per device until Supabase sync is enabled.
 */
export const appRepository = {
  load(initialMarket: MarketSlug, skipOnboarding = false, demoMode = false, explicitMarket?: MarketSlug): AppState {
    if (typeof window === 'undefined') {
      return createInitialAppState(initialMarket, skipOnboarding, demoMode);
    }
    if (demoMode) {
      try {
        const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
        if (raw) { const saved = migrateAppState(JSON.parse(raw), initialMarket); return { ...saved, user: {...saved.user, market: explicitMarket ?? saved.user.market}, demoMode: true }; }
      } catch { /* start fresh */ }
      return createInitialAppState(initialMarket, true, true);
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = createInitialAppState(initialMarket, skipOnboarding, false);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw) as Partial<AppState>;
      // Legacy demo saves had a seeded demo participation; never import them into normal accounts.
      if (parsed.demoMode || parsed.userChallengeParticipations?.some(p => p.id.startsWith('demo-part-')) || parsed.xpHistory?.some(tx => (tx.id.startsWith('xp-demo-') || tx.id.startsWith('xp-seed-')))) {
        window.localStorage.setItem(DEMO_STORAGE_KEY, raw);
        return createInitialAppState(initialMarket, skipOnboarding, false);
      }
      const migrated = { ...migrateAppState(parsed, initialMarket), demoMode: false };
      if (explicitMarket) migrated.user.market = explicitMarket;
      if (skipOnboarding && !migrated.user.onboardingCompleted) {
        migrated.user.onboardingCompleted = true;
      }
      return migrated;
    } catch {
      return createInitialAppState(initialMarket, skipOnboarding, false);
    }
  },

  save(state: AppState): boolean {
    if (typeof window === 'undefined') return false;
    try {
      window.localStorage.setItem(state.demoMode ? DEMO_STORAGE_KEY : STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false; // Surface quota / blocked-storage errors in the UI.
    }
  },

  reset(market: MarketSlug, demoMode = false): AppState {
    const fresh = createInitialAppState(market, demoMode, demoMode);
    this.save(fresh);
    return fresh;
  },
};
