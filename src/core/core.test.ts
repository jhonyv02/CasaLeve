import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generatePersonalizedRoutine,
  redistributeOverdueTasks,
  calculateEstimatedRemainingMinutes,
} from './routineEngine';
import {
  DEFAULT_XP_CONFIG,
  evaluateTaskCompletionRewards,
  buildLeagueStandings,
  evaluateWeeklyLeagueOutcome,
} from './gamification';
import {
  DEFAULT_MARKET_PRICING,
  detectMarketFromEnvironment,
  getMarketRoute,
} from './i18n';
import type {ResidenceConfig} from './types';

test('rule-based routine respects rest days and daily minute target', () => {
  const config: ResidenceConfig = {
    residenceType: 'apartment',
    bedrooms: 2,
    bathrooms: 1,
    extraRooms: ['office'],
    householdSize: 2,
    hasChildren: false,
    hasPets: true,
    dailyMinutes: 20,
    restDays: ['fri', 'sat'],
    hardRooms: ['kitchen'],
    mainGoal: 'habit',
  };

  const { rooms, tasks } = generatePersonalizedRoutine(config, '2026-11-23'); // Monday
  assert.ok(rooms.some((r) => r.type === 'kitchen'));
  assert.ok(rooms.some((r) => r.type === 'office'));
  assert.ok(tasks.length >= 10);
  // No task scheduled on fri or sat
  for (const task of tasks) {
    assert.notEqual(task.scheduledDay, 'fri');
    assert.notEqual(task.scheduledDay, 'sat');
  }
});

test('overdue redistribution spreads tasks without dumping all onto today', () => {
  const config: ResidenceConfig = {
    residenceType: 'house',
    bedrooms: 3,
    bathrooms: 2,
    extraRooms: [],
    householdSize: 4,
    hasChildren: true,
    hasPets: false,
    dailyMinutes: 15,
    restDays: ['sun'],
    hardRooms: ['living_room'],
    mainGoal: 'family_harmony',
  };

  const { tasks } = generatePersonalizedRoutine(config, '2026-11-16');
  // Pretend 5 tasks were scheduled in the past and missed
  const overdueTasks = tasks.map((t, i) =>
    i < 5 ? { ...t, scheduledDate: '2026-11-18', estimatedMinutes: 10 } : t
  );

  const rebalanced = redistributeOverdueTasks(overdueTasks, '2026-11-23', 15, ['sun']);
  const todayCount = rebalanced.filter((t) => t.scheduledDate === '2026-11-23').length;
  // Since daily budget is 15 min and each overdue task is 10 min, today cannot hold all 5 overdue tasks
  assert.ok(todayCount < 5);
  assert.ok(rebalanced.every((t) => t.scheduledDate >= '2026-11-23'));
  assert.ok(calculateEstimatedRemainingMinutes(rebalanced, '2026-11-23') >= 0);
});

test('anti-abuse XP awards task, room bonus, daily bonus, and blocks duplicates', () => {
  const tasks = [
    {
      id: 't1',
      roomId: 'room-kitchen',
      frequency: 'daily' as const,
      recurrence: 'daily' as const,
      priority: 'high' as const,
      estimatedMinutes: 5,
      scheduledDate: '2026-11-23',
      scheduledDay: 'mon' as const,
      completedDates: [],
      iconType: 'sink' as const,
    },
  ];

  const first = evaluateTaskCompletionRewards({
    task: tasks[0],
    allTasks: tasks,
    dateStr: '2026-11-23',
    xpConfig: DEFAULT_XP_CONFIG,
    existingTransactions: [],
    currentStreakDays: 6,
  });

  // 10 (task) + 50 (room) + 100 (daily) + 300 (7-day streak) = 460 XP
  assert.equal(first.totalAwarded, 460);
  assert.equal(first.sevenDayStreakNow, true);

  // Repeating the exact same task on the same day yields 0 XP
  const duplicate = evaluateTaskCompletionRewards({
    task: tasks[0],
    allTasks: tasks,
    dateStr: '2026-11-23',
    xpConfig: DEFAULT_XP_CONFIG,
    existingTransactions: first.newTransactions,
    currentStreakDays: 7,
  });
  assert.equal(duplicate.totalAwarded, 0);
});

test('virtual participants automatically scale down as real users join up to 30', () => {
  const baseUser = {
    id: 'u-1',
    name: 'Ana',
    weeklyXp: 1480,
    monthlyXp: 4000,
    level: 6,
    league: 'silver' as const,
  };

  const with1Real = buildLeagueStandings({
    league: 'silver',
    market: 'br',
    currentUser: baseUser,
    realUsersCount: 1,
    virtualParticipantsEnabled: true,
    scope: 'weekly',
  });
  assert.equal(with1Real.length, 30);
  assert.equal(with1Real.filter((e) => e.isVirtual).length, 29);

  const with10Real = buildLeagueStandings({
    league: 'silver',
    market: 'br',
    currentUser: baseUser,
    roster: Array.from({length: 9}, (_,i) => ({...baseUser,id:`r${i}`, country:'br' as const,avatarColor:'#fff',publicRanking:true})),
    virtualParticipantsEnabled: true,
    scope: 'weekly',
  });
  assert.equal(with10Real.length, 30);
  assert.equal(with10Real.filter((e) => e.isVirtual).length, 20);

  const with30Real = buildLeagueStandings({
    league: 'silver',
    market: 'br',
    currentUser: baseUser,
    roster: Array.from({length: 29}, (_,i) => ({...baseUser,id:`r${i}`, country:'br' as const,avatarColor:'#fff',publicRanking:true})),
    virtualParticipantsEnabled: true,
    scope: 'weekly',
  });
  assert.equal(with30Real.length, 30);
  assert.equal(with30Real.filter((e) => e.isVirtual).length, 0);

  const botsDisabled = buildLeagueStandings({
    league: 'silver',
    market: 'br',
    currentUser: baseUser,
    realUsersCount: 1,
    virtualParticipantsEnabled: false,
    scope: 'weekly',
  });
  assert.equal(botsDisabled.length, 1);
});

test('league promotion/relegation and localized market pricing rules', () => {
  assert.equal(evaluateWeeklyLeagueOutcome(2, 30, 'silver').nextLeague, 'gold');
  assert.equal(evaluateWeeklyLeagueOutcome(28, 30, 'silver').nextLeague, 'bronze');
  assert.equal(evaluateWeeklyLeagueOutcome(12, 30, 'silver').action, 'stay');

  assert.equal(detectMarketFromEnvironment('/de', 'pt-BR'), 'de');
  assert.equal(detectMarketFromEnvironment('/', 'es-MX'), 'mx');
  assert.equal(getMarketRoute('es'), '/es');
  assert.equal(DEFAULT_MARKET_PRICING.br.formattedPrice, 'R$ 29,90');
  assert.equal(DEFAULT_MARKET_PRICING.de.formattedPrice, 'US$ 14,90');
  assert.equal(DEFAULT_MARKET_PRICING.es.formattedPrice, 'US$ 14,90');
  assert.equal(DEFAULT_MARKET_PRICING.mx.formattedPrice, 'US$ 14.90');
  assert.equal(DEFAULT_MARKET_PRICING.us.formattedPrice, 'US$ 14.90');
});
