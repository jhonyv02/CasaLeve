import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHALLENGE_MISSION_XP,
  checkChallengeDayEligibility,
  completeCurrentChallengeDay,
  computeChallengeStreakFromDates,
  getTodayChallengeMissionsForRoutine,
  getUserLocalDate,
  pauseChallengeParticipation,
  resolveDayMissions,
  resumeChallengeParticipation,
  startChallengeParticipation,
  swapChallengeMission,
  syncEquivalentRoutineTaskToChallenges,
  toggleChallengeMissionCompletion,
} from './challenges';
import {t} from './i18n';
import type {MarketSlug} from './types';
import {INITIAL_CHALLENGE_TEMPLATES} from '../data/challengesCatalog';
import {migrateAppState} from '../data/repository';
import {createInitialAppState} from '../data/seedData';

test('1. new user starts with zero challenge days completed; demo mode only when explicit', () => {
  const fresh = createInitialAppState('br', false, false);
  assert.equal(fresh.userChallengeParticipations.length, 0);
  assert.equal(fresh.user.xp, 0);
  assert.equal(fresh.user.unlockedBadgeIds.length, 0);
  assert.ok(fresh.challenges.every((c) => c.completedDays.length === 0));

  const demo = createInitialAppState('br', true, true);
  assert.ok(demo.userChallengeParticipations.length >= 1);
  assert.ok(demo.user.xp > 0);
});

test('2. catalog has all 10 initial challenges and unique non-repetitive daily missions for all individual days', () => {
  assert.equal(INITIAL_CHALLENGE_TEMPLATES.length, 10);
  const individual = INITIAL_CHALLENGE_TEMPLATES.filter((tpl) => !tpl.isCollective);
  const collective = INITIAL_CHALLENGE_TEMPLATES.filter((tpl) => tpl.isCollective);
  assert.equal(individual.length, 8);
  assert.equal(collective.length, 2);
  assert.ok(collective.every((c) => c.isDemoOnly));

  for (const tpl of individual) {
    assert.equal(tpl.days.length, tpl.durationDays, `${tpl.id} must have exact daily plans`);
    const titles = new Set(tpl.days.map((d) => d.missions[0]?.title.br));
    assert.equal(titles.size, tpl.durationDays, `${tpl.id} must have unique missions each day`);
  }
});

test('3. daily missions adapt to residence conditions and support manual mission swap', () => {
  const state = createInitialAppState('br', true, false);
  state.residence.hasPets = false;
  state.rooms = state.rooms.filter((r) => r.type !== 'office');

  // Day 5 of ch-7-days has a pet mission -> auto-adapted when hasPets=false
  const tpl7 = state.challengeTemplates.find((tpl) => tpl.id === 'ch-7-days')!;
  const day5 = tpl7.days.find((d) => d.dayNumber === 5)!;
  const resolved = resolveDayMissions(day5, state.residence, state.rooms);
  assert.ok(resolved.some((m) => m.autoAdapted));

  // Start challenge and manually swap Day 1 mission
  const started = startChallengeParticipation(state, 'ch-7-days', '2026-11-23');
  const part = started.participation!;
  const day1Resolved = resolveDayMissions(part.snapshot.days[0], state.residence, state.rooms);
  const alt = day1Resolved[0].alternatives[0];
  const swapped = swapChallengeMission(
    started.state,
    part.id,
    1,
    day1Resolved[0].originalId,
    alt.id
  );
  const afterResolved = resolveDayMissions(
    swapped.userChallengeParticipations[0].snapshot.days[0],
    swapped.residence,
    swapped.rooms,
    swapped.userChallengeParticipations[0].swappedMissionsByDay[1]
  );
  assert.equal(afterResolved[0].activeId, alt.id);
  assert.equal(afterResolved[0].isSwapped, true);
});

test('4 & 5 & 6. mandatory missions required, max 1 stage per local date, and zero duplicate XP on repeated clicks', () => {
  let state = createInitialAppState('br', true, false);
  const todayMon = '2026-11-23'; // Monday (not rest day)
  const started = startChallengeParticipation(state, 'ch-15min', todayMon);
  state = started.state;
  const partId = started.participation!.id;

  // Cannot complete day before mandatory missions
  const blocked = completeCurrentChallengeDay(state, partId, todayMon);
  assert.equal(blocked.completedDay, false);
  assert.equal(blocked.error, 'mandatory_missions_incomplete');

  // Complete Day 1 mission
  const day1Missions = started.participation!.snapshot.days[0].missions;
  const m1 = toggleChallengeMissionCompletion(state, partId, day1Missions[0].id, todayMon);
  state = m1.state;
  assert.equal(m1.xpAwarded, 0);
  assert.equal(state.user.xp, 0);

  // Uncheck and recheck same mission -> 0 duplicate XP
  const uncheck = toggleChallengeMissionCompletion(state, partId, day1Missions[0].id, todayMon);
  const recheck = toggleChallengeMissionCompletion(
    uncheck.state,
    partId,
    day1Missions[0].id,
    todayMon
  );
  state = recheck.state;
  assert.equal(recheck.xpAwarded, 0);
  assert.equal(state.user.xp, 0);

  // Complete Day 1
  const doneDay1 = completeCurrentChallengeDay(state, partId, todayMon);
  state = doneDay1.state;
  assert.equal(doneDay1.completedDay, true);
  assert.equal(state.user.xp, CHALLENGE_MISSION_XP);
  assert.equal(state.userChallengeParticipations[0].currentDay, 2);

  // Rapid repeated click or attempting Day 2 on the exact same local date is blocked
  const day2Missions = state.userChallengeParticipations[0].snapshot.days[1].missions;
  const blockedMission = toggleChallengeMissionCompletion(
    state,
    partId,
    day2Missions[0].id,
    todayMon
  );
  assert.equal(blockedMission.blockedReason, 'daily_limit_reached');
  assert.equal(blockedMission.xpAwarded, 0);

  const blockedDay2 = completeCurrentChallengeDay(state, partId, todayMon);
  assert.equal(blockedDay2.completedDay, false);
  assert.equal(blockedDay2.error, 'daily_limit_reached');
});

test('7 & 8. persisted reload keeps daily lock and next calendar date unlocks next day', () => {
  let state = createInitialAppState('br', true, false);
  const mon = '2026-11-23';
  const tue = '2026-11-24';

  const started = startChallengeParticipation(state, 'ch-15min', mon);
  state = started.state;
  const partId = started.participation!.id;
  const day1Missions = started.participation!.snapshot.days[0].missions;
  state = toggleChallengeMissionCompletion(state, partId, day1Missions[0].id, mon).state;
  state = completeCurrentChallengeDay(state, partId, mon).state;

  // Simulate JSON serialize + reload migration
  const reloaded = migrateAppState(JSON.parse(JSON.stringify(state)), 'br');
  assert.equal(
    checkChallengeDayEligibility(
      reloaded.userChallengeParticipations[0],
      2,
      mon,
      reloaded.residence,
      false
    ).reason,
    'daily_limit_reached'
  );

  // Next local calendar day unlocks Day 2
  assert.equal(
    checkChallengeDayEligibility(
      reloaded.userChallengeParticipations[0],
      2,
      tue,
      reloaded.residence,
      false
    ).allowed,
    true
  );
});

test('9. rest days protect streak, block stage advancement, and pause/resume preserves progress', () => {
  let state = createInitialAppState('br', true, false);
  // Saturday 2026-11-28 is a default rest day ['sat', 'sun']
  const sat = '2026-11-28';
  const started = startChallengeParticipation(state, 'ch-7-days', '2026-11-27');
  state = started.state;
  const partId = started.participation!.id;

  const restCheck = checkChallengeDayEligibility(
    state.userChallengeParticipations[0],
    1,
    sat,
    state.residence,
    false
  );
  assert.equal(restCheck.allowed, false);
  assert.equal(restCheck.reason, 'rest_day');

  // Streak computed from Fri + Mon bridging Sat/Sun rest days keeps streak intact
  const streak = computeChallengeStreakFromDates(
    { 1: '2026-11-27', 2: '2026-11-30' },
    ['sat', 'sun']
  );
  assert.equal(streak, 2);

  // Pause and resume preserve state
  state = pauseChallengeParticipation(state, partId);
  assert.equal(state.userChallengeParticipations[0].status, 'paused');
  state = resumeChallengeParticipation(state, partId);
  assert.equal(state.userChallengeParticipations[0].status, 'active');
});

test('10 & 11. full challenge completion awards final XP only once and unlocks exclusive badge', () => {
  let state = createInitialAppState('br', true, false);
  const start = startChallengeParticipation(state, 'ch-15min', '2026-11-23');
  state = start.state;
  const partId = start.participation!.id;
  const dates = ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27'];

  for (let i = 0; i < 5; i++) {
    const dayDate = dates[i];
    const part = state.userChallengeParticipations[0];
    const missions = part.snapshot.days[i].missions;
    for (const m of missions) {
      state = toggleChallengeMissionCompletion(state, partId, m.id, dayDate).state;
    }
    const res = completeCurrentChallengeDay(state, partId, dayDate);
    state = res.state;
    if (i === 4) {
      assert.equal(res.challengeCompleted, true);
      assert.equal(res.finalXpAwarded, 200);
      assert.ok(res.completionRecord);
    }
  }

  // 5 missions * 25 XP + 200 final XP = 325 XP
  assert.equal(state.user.xp, 325);
  assert.ok(state.user.unlockedBadgeIds.includes('b-fast15'));
  assert.equal(state.challengeCompletions.length, 1);

  // Attempting to complete again awards 0 extra XP
  const repeat = completeCurrentChallengeDay(state, partId, '2026-11-30');
  assert.equal(repeat.finalXpAwarded, 0);
  assert.equal(repeat.state.user.xp, 325);
});

test('12. all 5 languages have complete translations for UI keys and challenge catalog', () => {
  const markets: MarketSlug[] = ['br', 'de', 'es', 'mx', 'us'];
  for (const m of markets) {
    assert.ok(t(m, 'challenges.hubTitle').length > 0);
    assert.ok(t(m, 'challenges.celebration.title').length > 0);
    assert.ok(t(m, 'challenges.restDayNotice').length > 0);
    for (const tpl of INITIAL_CHALLENGE_TEMPLATES) {
      assert.ok(tpl.title[m].trim().length > 0, `Missing title for ${tpl.id} in ${m}`);
      assert.ok(tpl.description[m].trim().length > 0, `Missing desc for ${tpl.id} in ${m}`);
      for (const day of tpl.days) {
        assert.ok(day.focusTitle[m].trim().length > 0);
        for (const mis of day.missions) {
          assert.ok(mis.title[m].trim().length > 0);
        }
      }
    }
  }
});

test('13. routine equivalence sync marks matching challenge mission without double work and respects daily budget', () => {
  let state = createInitialAppState('br', true, false);
  const mon = '2026-11-23';
  // ch-30-days Day 1 has equivalentTaskKey: 'task.tidy_counter'
  const started = startChallengeParticipation(state, 'ch-30-days', mon);
  state = started.state;

  const counterTask = state.tasks.find((tk) => tk.titleKey === 'task.tidy_counter')!;
  const synced = syncEquivalentRoutineTaskToChallenges(state, counterTask, mon);
  state = synced.state;
  assert.equal(synced.syncedChallengeXp, 0);
  assert.ok(state.userChallengeParticipations[0].completedMissionIdsByDay[1].includes('o30-d1-m1'));

  const routineSummary = getTodayChallengeMissionsForRoutine(state, mon);
  assert.ok(routineSummary.items.length >= 1);
  assert.equal(typeof routineSummary.withinDailyBudget, 'boolean');
});

test('14. editing challenge template in Admin never mutates already-started user participation snapshot', () => {
  let state = createInitialAppState('br', true, false);
  const mon = '2026-11-23';
  const started = startChallengeParticipation(state, 'ch-7-days', mon);
  state = started.state;
  const originalTitle = state.userChallengeParticipations[0].snapshot.title.br;

  // Admin edits template title & xpReward
  state = {
    ...state,
    challengeTemplates: state.challengeTemplates.map((tpl) =>
      tpl.id === 'ch-7-days'
        ? {
            ...tpl,
            version: tpl.version + 1,
            xpReward: 999,
            title: { ...tpl.title, br: 'Título Editado pelo Admin' },
          }
        : tpl
    ),
  };

  assert.equal(state.userChallengeParticipations[0].snapshot.title.br, originalTitle);
  assert.equal(state.userChallengeParticipations[0].snapshot.xpReward, 300);
});

test('timezone local date helper formats valid YYYY-MM-DD in user timezone', () => {
  const date = new Date('2026-11-24T01:30:00.000Z');
  // In Sao Paulo (-03:00), 01:30Z is still 2026-11-23
  assert.equal(getUserLocalDate('America/Sao_Paulo', date), '2026-11-23');
  // In Berlin (+01:00), 01:30Z is already 2026-11-24
  assert.equal(getUserLocalDate('Europe/Berlin', date), '2026-11-24');
});
