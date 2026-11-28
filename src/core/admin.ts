import type {AppState, GamificationSettings, MarketSlug} from './types';
export type AdminAction = 'bots'|'simulation'|'price'|'gamification'|'xp'|'challenge-save'|'challenge-status'|'library';
export interface AdminAuditEntry { action: AdminAction; at: string; }
export const ADMIN_MARKETS: MarketSlug[] = ['br','de','es','mx','us'];
// This is a sandbox permission only. Never use it as authorization for a backend.
export function canUseDemoAdmin(state: Pick<AppState,'demoMode'>): boolean {return state.demoMode === true;}
export function validMarketPrice(value:number):boolean {return Number.isFinite(value)&&value>=0.01&&value<=100000&&Math.abs(value*100-Math.round(value*100))<1e-6;}
const integer=(v:number,min=0,max=10000000)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export function validGamification(s:GamificationSettings):boolean {
 return Object.values(s.xp).every(v=>integer(v))&&Object.values(s.coins).every(v=>integer(v))&&Object.values(s.streakMilestones).every(v=>integer(v))&&integer(s.dailyTaskXpCap,0)&&integer(s.customTaskDailyMaxCount,0)&&integer(s.dailyCompetitiveXpCap,100)&&integer(s.levelBeyond12Step,500)&&s.levelDefinitions.length===12&&s.levelDefinitions.every((d,i,a)=>d.level===i+1&&integer(d.minXp)&& (i===0?d.minXp===0:d.minXp>a[i-1].minXp));
}
export function applyDemoAdminChange(state:AppState, action:AdminAction, change:(s:AppState)=>AppState, now=new Date().toISOString()):AppState {
 if(!canUseDemoAdmin(state))return state;
 const next=change(state); if(next===state)return state;
 return {...next, demoMode:true, adminAudit:[...(state.adminAudit||[]),{action,at:now}].slice(-100)};
}
// Unknown server data must not be reported as zero, and local pending intents are not orders.
export function adminOverview(state:AppState){return {
 source:'local-demo' as const, realUsers:null, activeDaily:null, activeMonthly:null, signups:null, sales:null, retention:null, pendingPayments:null, refunds:null,
 markets:ADMIN_MARKETS.map(market=>({market,users:null,sales:null,revenue:null,currency:state.marketPrices[market].currency})),
 local: {completedTasks:new Set(state.tasks.flatMap(task=>task.completedDates.map(date=>`${task.id}:${date}`))).size, localPaymentIntents:state.payments.filter(p=>p.status!=='refunded').length, challenges:state.challengeTemplates.length, activeChallenges:state.challengeTemplates.filter(t=>t.isActive).length, unlockedBadges:state.badges.filter(b=>b.unlockedAt).length, pendingOffline:state.offlineQueue.filter(q=>!q.synced).length},
 };}
export function toggleDemoGuide(state:AppState,id:string,knownIds:string[]):AppState {
 if(!knownIds.includes(id))return state;
 const hidden=state.hiddenLibraryGuideIds||[];
 return applyDemoAdminChange(state,'library',s=>({...s,hiddenLibraryGuideIds:hidden.includes(id)?hidden.filter(x=>x!==id):[...hidden,id]}));
}
