import type {AppState, MarketSlug, UserProfile} from './types';
import {createInitialAppState} from '../data/seedData';
import {migrateAppState} from '../data/repository';

// Private practice state only. This is NOT a source of authorization, purchases,
// real rankings, or server-awarded rewards. Do not import guest/demo data.
const fields = ['residence','rooms','tasks','family','supplies','userChallengeParticipations','challengeCompletions','xpHistory','userLevel','streakHistory','wallet','coinTransactions','badges','offlineQueue'] as const;
const profileFields = ['name','market','timezone','onboardingCompleted','notificationsEnabled','quietHoursEnabled','soundEnabled','soundVolume','vibrationEnabled','animationsEnabled','xp','weeklyXp','monthlyXp','streakDays','bestStreakDays','coins','currentWeekKey','currentMonthKey','restModeDate','restModeToday','league','unlockedBadgeIds','monthlyActiveDays','playedSoundEventKeys'] as const;
export type AccountIdentity = {id:string;email:string};
export function privateWorkspace(state:AppState) {
 if(state.demoMode) throw new Error('Demo state cannot be synchronized');
 return {version:1, user:Object.fromEntries(profileFields.map(k=>[k,state.user[k]])), ...Object.fromEntries(fields.map(k=>[k,state[k]]))};
}
export function restoreWorkspace(raw:unknown, identity:AccountIdentity, market:MarketSlug):AppState {
 const fresh=createInitialAppState(market,false,false);
 fresh.user.name=identity.email.split('@')[0].slice(0,100)||'CasaLeve';
 fresh.user.avatarUrl='';
 let result=fresh;
 if(raw!==null && raw!==undefined){
   if(typeof raw!=='object'||Array.isArray(raw))throw new Error('Unsupported workspace');
   const doc=raw as Record<string,unknown>;
   if(doc.version!==1||!doc.user||typeof doc.user!=='object'||Array.isArray(doc.user))throw new Error('Unsupported workspace version');
   const user=doc.user as Record<string,unknown>;
   const partial:Partial<AppState>={...Object.fromEntries(fields.filter(k=>doc[k]!==undefined).map(k=>[k,doc[k]])),user:{...fresh.user,...Object.fromEntries(profileFields.filter(k=>user[k]!==undefined).map(k=>[k,user[k]]))} as UserProfile};
   result=migrateAppState(partial,market);
 }
 return {...result,demoMode:false,realUsersCount:0,payments:[],user:{...result.user,id:identity.id,email:identity.email,isAdminMode:false,hasSignedInDemo:false,privacyPublicRanking:false}};
}
