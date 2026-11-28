import test from 'node:test';
import assert from 'node:assert/strict';
import {createInitialAppState} from '../data/seedData';
import {appRepository} from '../data/repository';
import {applyGamificationLedgerUpdate, refreshDailyGamification} from './gamification';
import {startChallengeParticipation, resolveDayMissions, toggleChallengeMissionCompletion, completeCurrentChallengeDay, checkChallengeDayEligibility, rebalanceRoutineWithChallenges, getTodayChallengeMissionsForRoutine} from './challenges';
import type {XpTransaction, CoinTransaction} from './types';
const day = '2026-11-23';
test('daily reward waits for confirmation, even after toggling', () => {
 let {state, participation} = startChallengeParticipation(createInitialAppState('br', true, false),'ch-15min',day);
 const p=participation!; const m=p.snapshot.days[0].missions[0];
 for(let i=0;i<3;i++) state=toggleChallengeMissionCompletion(state,p.id,m.id,day).state;
 assert.equal(state.user.xp,0);
 const done=completeCurrentChallengeDay(state,p.id,day);
 assert.equal(done.completedDay,true); assert.equal(done.state.user.xp,25);
 assert.equal(completeCurrentChallengeDay(done.state,p.id,day).state.user.xp,25);
 assert.equal(checkChallengeDayEligibility(done.state.userChallengeParticipations[0],2,'2026-11-22',state.residence,false).allowed,false);
});
test('all individual catalog days fit 10 minutes without dropping mandatory missions',()=>{
 const s=createInitialAppState('br',true,false); let count=0;
 for(const tpl of s.challengeTemplates.filter(t=>!t.isCollective)) for(const d of tpl.days){
  const r=resolveDayMissions(d,{...s.residence,dailyMinutes:10},s.rooms);
  assert.ok(r.reduce((n,m)=>n+m.estimatedMinutes,0)<=10,`${tpl.id} day ${d.dayNumber}`);
  assert.equal(r.filter(m=>m.mandatory).length,d.missions.filter(m=>m.mandatory).length); count++;
 }
 assert.ok(count>=80);
});
test('collective challenges restricted to demo state',()=>{
 const s=createInitialAppState('br',true,false); const tpl=s.challengeTemplates.find(t=>t.isCollective)!;
 assert.equal(startChallengeParticipation(s,tpl.id,day).participation,undefined);
 assert.ok(startChallengeParticipation(createInitialAppState('br',true,true),tpl.id,day).participation);
});
test('ledger rejects duplicate XP and coin IDs in a single batch and caps competition',()=>{
 const s=createInitialAppState('br',true,false); s.gamificationSettings={...s.gamificationSettings,dailyCompetitiveXpCap:20};
 const tx:XpTransaction={id:'x',amount:25,reason:'challenge',referenceId:'x',dateKey:day,createdAt:day};
 const coin:CoinTransaction={id:'c',amount:5,reason:'daily_routine',referenceId:'c',dateKey:day,createdAt:day};
 const r=applyGamificationLedgerUpdate(s,{dateStr:day,xpTransactions:[tx,tx,{...tx,id:'y'}],coinTransactions:[coin,coin]});
 assert.equal(r.xpAdded,50); assert.equal(r.competitiveXpAdded,20); assert.equal(r.coinsAdded,5);
 assert.equal(r.state.xpHistory.length,2); assert.equal(r.state.coinTransactions.length,1);
});
test('daily refresh clears expired rest mode and streak and resets monthly XP',()=>{
 const s=createInitialAppState('br',true,false); s.user={...s.user,restModeToday:true,restModeDate:day,currentMonthKey:'2026-11',monthlyXp:100,streakDays:7,xp:100}; s.streakHistory={...s.streakHistory,completedDates:[day],currentStreak:7};
 const r=refreshDailyGamification(s,'2026-12-03'); assert.equal(r.user.restModeToday,false); assert.equal(r.user.streakDays,0); assert.equal(r.user.monthlyXp,0); assert.equal(r.user.xp,100);
});
test('local demo storage never overwrites normal user',()=>{
 const map=new Map<string,string>(); const previous=Object.getOwnPropertyDescriptor(globalThis,'window');
 Object.defineProperty(globalThis,'window',{configurable:true,value:{localStorage:{getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>map.set(k,v)}}});
 try {const s=appRepository.load('br',true,false); s.user.name='Normal'; appRepository.save(s); const demo=appRepository.load('br',true,true); appRepository.save(demo); assert.equal(appRepository.load('br',true,false).user.name,'Normal'); assert.equal(appRepository.load('br',true,true).demoMode,true);} finally {if(previous)Object.defineProperty(globalThis,'window',previous);else Reflect.deleteProperty(globalThis,'window');}
});
test('combined schedule rebalances when a routine task can be moved',()=>{
 let s=createInitialAppState('br',true,false); s.residence={...s.residence,dailyMinutes:10};
 s.tasks=[{...s.tasks[0],titleKey:undefined,customTitle:'Other',estimatedMinutes:9,scheduledDate:day,completedDates:[]}];
 s=startChallengeParticipation(s,'ch-15min',day).state;
 assert.equal(getTodayChallengeMissionsForRoutine(s,day).withinDailyBudget,false);
 const r=rebalanceRoutineWithChallenges(s,day); assert.equal(getTodayChallengeMissionsForRoutine(r,day).withinDailyBudget,true); assert.equal(r.tasks.length,s.tasks.length);
});
