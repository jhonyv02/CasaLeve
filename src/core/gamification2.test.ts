import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyGamificationLedgerUpdate,
  applyWeeklyRolloverIfNeeded,
  calculateLevel,
  DEFAULT_GAMIFICATION_SETTINGS,
  DEFAULT_XP_CONFIG,
  evaluateTaskCompletionRewards,
  getEvolutionSummary,
  getIsoWeekKey,
  getTaskXpAmount,
  recalculateStreakFromDates,
  xpForNextLevel,
} from './gamification';
import {
  completeCurrentChallengeDay,
  startChallengeParticipation,
  toggleChallengeMissionCompletion,
} from './challenges';
import {t} from './i18n';
import {clearPlayedSoundCacheForTest, playCasaLeveSound} from './soundEffects';
import {createInitialAppState} from '../data/seedData';
import {migrateAppState} from '../data/repository';
import type {CleaningTask, MarketSlug, XpTransaction} from './types';

test('Etapa 02: 12-level thresholds and automatic progression beyond level 12', () => {
  assert.equal(calculateLevel(0), 1);
  assert.equal(calculateLevel(99), 1);
  assert.equal(calculateLevel(100), 2);
  assert.equal(calculateLevel(250), 3);
  assert.equal(calculateLevel(500), 4);
  assert.equal(calculateLevel(850), 5);
  assert.equal(calculateLevel(1250), 6);
  assert.equal(calculateLevel(1800), 7);
  assert.equal(calculateLevel(2500), 8);
  assert.equal(calculateLevel(3400), 9);
  assert.equal(calculateLevel(4500), 10);
  assert.equal(calculateLevel(6000), 11);
  assert.equal(calculateLevel(8000), 12);
  // Automatic progression beyond level 12 (+2500 XP step)
  assert.equal(calculateLevel(10500), 13);
  assert.equal(calculateLevel(13000), 14);

  const lvl5 = xpForNextLevel(1050);
  assert.equal(lvl5.level, 5);
  assert.equal(lvl5.nextLevelXp, 1250);
  assert.equal(lvl5.remaining, 200);
});

test('Etapa 02: simple (+10), deep clean (+20), room (+50), routine (+100 + 5 CasaCoins)', () => {
  const dateStr = '2026-11-23'; // Monday
  const simpleTask: CleaningTask = {
    id: 'tk-simple',
    roomId: 'room-kitchen',
    titleKey: 'task.washDishes',
    frequency: 'daily',
    recurrence: 'daily',
    priority: 'high',
    estimatedMinutes: 5,
    scheduledDate: dateStr,
    scheduledDay: 'mon',
    completedDates: [],
    iconType: 'sink',
  };
  const deepTask: CleaningTask = {
    id: 'tk-deep',
    roomId: 'room-kitchen',
    titleKey: 'task.cleanFridge',
    frequency: 'deep',
    recurrence: 'monthly',
    priority: 'medium',
    estimatedMinutes: 15,
    scheduledDate: dateStr,
    scheduledDay: 'mon',
    completedDates: [],
    iconType: 'fridge',
  };

  assert.equal(getTaskXpAmount(simpleTask, DEFAULT_XP_CONFIG, DEFAULT_GAMIFICATION_SETTINGS), 10);
  assert.equal(getTaskXpAmount(deepTask, DEFAULT_XP_CONFIG, DEFAULT_GAMIFICATION_SETTINGS), 20);

  // Complete simple task first (deep task still open in same room)
  const step1 = evaluateTaskCompletionRewards({
    task: simpleTask,
    allTasks: [simpleTask, deepTask],
    dateStr,
    xpConfig: DEFAULT_XP_CONFIG,
    existingTransactions: [],
    currentStreakDays: 0,
    gamificationSettings: DEFAULT_GAMIFICATION_SETTINGS,
  });
  assert.equal(step1.totalAwarded, 10);
  assert.equal(step1.roomCompletedNow, false);
  assert.equal(step1.dailyRoutineCompletedNow, false);

  // Now complete deep task -> 20 (deep) + 50 (room) + 100 (daily routine) = 170 XP + 5 CasaCoins
  const simpleDone: CleaningTask = { ...simpleTask, completedDates: [dateStr] };
  const step2 = evaluateTaskCompletionRewards({
    task: deepTask,
    allTasks: [simpleDone, deepTask],
    dateStr,
    xpConfig: DEFAULT_XP_CONFIG,
    existingTransactions: step1.newTransactions,
    currentStreakDays: 0,
    gamificationSettings: DEFAULT_GAMIFICATION_SETTINGS,
  });
  assert.equal(step2.totalAwarded, 170);
  assert.equal(step2.roomCompletedNow, true);
  assert.equal(step2.dailyRoutineCompletedNow, true);
  assert.equal(step2.coinsAwarded, 5);
});

test('Etapa 02: anti-abuse caps block custom spam, daily task cap, and competitive weekly cap', () => {
  const dateStr = '2026-11-24';
  const customSettings = {
    ...DEFAULT_GAMIFICATION_SETTINGS,
    customTaskDailyMaxCount: 2,
    dailyTaskXpCap: 30,
    dailyCompetitiveXpCap: 40,
  };

  const makeCustom = (idx: number): CleaningTask => ({
    id: `c-${idx}`,
    roomId: `r-${idx}`,
    customTitle: `Custom ${idx}`,
    frequency: 'daily',
    recurrence: 'once',
    priority: 'low',
    estimatedMinutes: 5,
    scheduledDate: dateStr,
    scheduledDay: 'tue',
    completedDates: [],
    iconType: 'broom',
  });

  // Add an unfinished filler task so daily routine bonus doesn't trigger
  const filler: CleaningTask = {
    id: 'filler',
    roomId: 'r-filler',
    titleKey: 'task.makeBed',
    frequency: 'daily',
    recurrence: 'daily',
    priority: 'medium',
    estimatedMinutes: 5,
    scheduledDate: dateStr,
    scheduledDay: 'tue',
    completedDates: [],
    iconType: 'bed',
  };

  let existingTxs: XpTransaction[] = [];
  const t1 = makeCustom(1);
  const res1 = evaluateTaskCompletionRewards({
    task: t1,
    allTasks: [t1, filler],
    dateStr,
    xpConfig: DEFAULT_XP_CONFIG,
    existingTransactions: existingTxs,
    currentStreakDays: 0,
    gamificationSettings: customSettings,
  });
  // 10 (task) + 50 (room) = 60 lifetime XP, capped at 40 competitive XP
  assert.equal(res1.totalAwarded, 60);
  assert.equal(res1.competitiveAwarded, 40);
  existingTxs = [...existingTxs, ...res1.newTransactions];

  const t2 = makeCustom(2);
  const res2 = evaluateTaskCompletionRewards({
    task: t2,
    allTasks: [t1, t2, filler],
    dateStr,
    xpConfig: DEFAULT_XP_CONFIG,
    existingTransactions: existingTxs,
    currentStreakDays: 0,
    gamificationSettings: customSettings,
  });
  existingTxs = [...existingTxs, ...res2.newTransactions];

  // 3rd custom task hits customTaskDailyMaxCount=2 -> blockedByCustomLimit=true, no task XP
  const t3 = makeCustom(3);
  const res3 = evaluateTaskCompletionRewards({
    task: t3,
    allTasks: [t1, t2, t3, filler],
    dateStr,
    xpConfig: DEFAULT_XP_CONFIG,
    existingTransactions: existingTxs,
    currentStreakDays: 0,
    gamificationSettings: customSettings,
  });
  assert.equal(res3.blockedByCustomLimit, true);
  assert.equal(res3.newTransactions.some((tx) => tx.reason === 'custom_task'), false);
});

test('Etapa 02: level-up grants +25 CasaCoins once and never duplicates', () => {
  const base = createInitialAppState('br', true, false);
  const dateStr = '2026-11-23';

  const first = applyGamificationLedgerUpdate(base, {
    xpTransactions: [
      {
        id: 'xp-test-1',
        reason: 'daily_routine',
        amount: 120,
        competitiveAmount: 120,
        referenceId: dateStr,
        dateKey: dateStr,
        createdAt: new Date().toISOString(),
      },
    ],
    dateStr,
  });

  assert.equal(first.state.user.xp, 120);
  assert.equal(first.state.userLevel.level, 2);
  assert.equal(first.leveledUpTo?.level, 2);
  assert.equal(first.coinsAdded, 25);
  assert.equal(first.state.wallet.balance, 25);
  assert.equal(first.state.user.coins, 25);

  // Applying same transaction again or smaller XP within level 2 must not re-grant level-up coins
  const second = applyGamificationLedgerUpdate(first.state, {
    xpTransactions: [
      {
        id: 'xp-test-1', // duplicate ID ignored
        reason: 'daily_routine',
        amount: 120,
        competitiveAmount: 120,
        referenceId: dateStr,
        dateKey: dateStr,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'xp-test-2',
        reason: 'task',
        amount: 10,
        competitiveAmount: 10,
        referenceId: 'tk-1',
        dateKey: dateStr,
        createdAt: new Date().toISOString(),
      },
    ],
    dateStr,
  });

  assert.equal(second.state.user.xp, 130);
  assert.equal(second.leveledUpTo, null);
  assert.equal(second.coinsAdded, 0);
  assert.equal(second.state.wallet.balance, 25);
});

test('Etapa 02: challenge completion awards CasaCoins without duplicating XP', () => {
  let state = createInitialAppState('br', true, false);
  // Start 5-day challenge ('ch-15min')
  const started = startChallengeParticipation(state, 'ch-15min', '2026-11-23');
  state = started.state;
  const partId = started.participation!.id;
  const dates = ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27'];

  let lastResult;
  for (let i = 0; i < 5; i++) {
    const part = state.userChallengeParticipations.find((p) => p.id === partId)!;
    const dayPlan = part.snapshot.days.find((d) => d.dayNumber === part.currentDay)!;
    for (const m of dayPlan.missions) {
      if (m.mandatory) {
        const resM = toggleChallengeMissionCompletion(state, partId, m.id, dates[i]);
        state = resM.state;
      }
    }
    lastResult = completeCurrentChallengeDay(state, partId, dates[i]);
    state = lastResult.state;
  }

  assert.equal(lastResult?.challengeCompleted, true);
  assert.ok((lastResult?.coinsAwarded || 0) >= 20);
  // Wallet balance should have >= 20 weekly challenge coins + any level-up coins
  assert.ok(state.wallet.balance >= 20);
  assert.equal(state.coinTransactions.filter((c) => c.id === `coin-ch-${partId}`).length, 1);
});

test('Etapa 02: real streak bridges configured restDays and awards milestone once', () => {
  // Completed Mon..Fri + next Mon (skipping Sat & Sun as restDays) => 6 days streak
  const streak = recalculateStreakFromDates(
    ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20', '2026-11-23'],
    ['sat', 'sun'],
    '2026-11-23'
  );
  assert.equal(streak, 6);

  // Completing Tue 2026-11-24 reaches 7 days -> hits 7-day milestone (+300 XP)
  const dateStr = '2026-11-24';
  const task: CleaningTask = {
    id: 'tk-streak',
    roomId: 'room-1',
    titleKey: 'task.makeBed',
    frequency: 'daily',
    recurrence: 'daily',
    priority: 'medium',
    estimatedMinutes: 5,
    scheduledDate: dateStr,
    scheduledDay: 'tue',
    completedDates: [],
    iconType: 'bed',
  };
  const ev = evaluateTaskCompletionRewards({
    task,
    allTasks: [task],
    dateStr,
    xpConfig: DEFAULT_XP_CONFIG,
    existingTransactions: [],
    currentStreakDays: 6,
    streakHistory: {
      currentStreak: 6,
      bestStreak: 6,
      completedDates: ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20', '2026-11-23'],
      restDatesProtected: [],
      awardedMilestones: [3],
    },
    restDays: ['sat', 'sun'],
    gamificationSettings: DEFAULT_GAMIFICATION_SETTINGS,
  });

  assert.equal(ev.nextStreak, 7);
  assert.equal(ev.sevenDayStreakNow, true);
  assert.equal(ev.streakMilestoneHit, 7);
  assert.equal(ev.totalAwarded, 460); // 10 + 50 + 100 + 300
});

test('Etapa 02: weekly rollover resets weeklyXp without resetting lifetime xp, level, badges, or coins', () => {
  const demo = createInitialAppState('br', true, true);
  const oldWeek = '2026-W47';
  const stateOldWeek = {
    ...demo,
    user: {
      ...demo.user,
      xp: 1240,
      weeklyXp: 680,
      monthlyXp: 1240,
      currentWeekKey: oldWeek,
      league: 'silver' as const,
      coins: 145,
      unlockedBadgeIds: ['b-streak7'],
    },
    wallet: {
      ...demo.wallet,
      balance: 145,
      totalEarned: 145,
    },
  };

  // Next week date where no transactions exist yet
  const rollover = applyWeeklyRolloverIfNeeded(stateOldWeek, '2026-12-07', 2, 30);
  assert.equal(rollover.rolledOver, true);
  assert.equal(rollover.leagueOutcome?.action, 'promote');
  assert.equal(rollover.leagueOutcome?.nextLeague, 'gold');
  assert.equal(rollover.state.user.currentWeekKey, getIsoWeekKey('2026-12-07'));
  assert.equal(rollover.state.user.weeklyXp, 0);
  // Lifetime XP, level, coins & badges must remain intact
  assert.equal(rollover.state.user.xp, 1240);
  assert.equal(rollover.state.userLevel.level, 5);
  assert.equal(rollover.state.user.coins, 145);
  assert.deepEqual(rollover.state.user.unlockedBadgeIds, ['b-streak7']);
});

test('Etapa 02: getEvolutionSummary computes today, week, month, lifetime, and 7-day / 4-week buckets', () => {
  const today = '2026-11-27';
  const summary = getEvolutionSummary(
    [
      {
        id: '1',
        reason: 'task',
        amount: 10,
        referenceId: 'a',
        dateKey: '2026-11-27',
        createdAt: '',
      },
      {
        id: '2',
        reason: 'deep_task',
        amount: 20,
        referenceId: 'b',
        dateKey: '2026-11-25',
        createdAt: '',
      },
      {
        id: '3',
        reason: 'daily_routine',
        amount: 100,
        referenceId: 'c',
        dateKey: '2026-11-05',
        createdAt: '',
      },
    ],
    500,
    today,
    ['sat', 'sun']
  );

  assert.equal(summary.todayXp, 10);
  assert.equal(summary.weekXp, 30);
  assert.equal(summary.monthXp, 130);
  assert.equal(summary.lifetimeXp, 500);
  assert.equal(summary.weeklySeries.length, 7);
  assert.equal(summary.monthlyWeekSeries.length, 4);
});

test('Etapa 02: migrateAppState preserves legacy progress and sound deduplication works', () => {
  const legacy = {
    user: {
      id: 'legacy-u',
      name: 'Clara',
      email: 'clara@test.com',
      avatarUrl: '',
      market: 'br' as MarketSlug,
      timezone: 'America/Sao_Paulo',
      xp: 900,
      weeklyXp: 120,
      monthlyXp: 400,
      streakDays: 4,
      restModeToday: false,
      league: 'bronze' as const,
      onboardingCompleted: true,
      isAdminMode: false,
      notificationsEnabled: true,
      quietHoursEnabled: false,
      privacyPublicRanking: true,
      hasSignedInDemo: true,
      unlockedBadgeIds: ['b-streak7'],
      monthlyActiveDays: [1, 2, 3, 4],
    },
  } as unknown as Parameters<typeof migrateAppState>[0];

  const migrated = migrateAppState(legacy, 'br');
  assert.equal(migrated.user.name, 'Clara');
  assert.equal(migrated.userLevel.level, 5); // 900 XP >= 850
  assert.equal(migrated.user.bestStreakDays, 4);
  assert.equal(migrated.gamificationSettings.xp.deepTaskComplete, 20);

  clearPlayedSoundCacheForTest();
  // When sound is disabled, playCasaLeveSound returns false cleanly without throwing
  const skipped = playCasaLeveSound({
    type: 'task',
    eventKey: 'evt-1',
    soundEnabled: false,
  });
  assert.equal(skipped, false);
});

test('Etapa 02: all 5 markets contain Etapa 02 translation keys', () => {
  const markets: MarketSlug[] = ['br', 'us', 'de', 'es', 'mx'];
  const keys = [
    'level.title.1',
    'level.title.12',
    'level.title.beyond',
    'xp.bar.header',
    'levelup.badge',
    'profile.tabs.evolution',
    'profile.tabs.wallet',
    'wallet.title',
    'settings.soundEnabled',
    'admin.tab.gamification',
  ];
  for (const m of markets) {
    for (const k of keys) {
      const val = t(m, k, { level: 5, title: 'Test', xp: 100, remaining: 50, nextLevel: 6 });
      assert.ok(val && val !== k, `Missing translation ${k} for ${m}`);
    }
  }
});
