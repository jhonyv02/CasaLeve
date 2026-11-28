import {ACHIEVEMENTS, challengeBadgeId} from './achievementCatalog';
import type {AppState, Badge} from './types';
export interface AchievementProgress {current:number; target:number; category:string; unavailable:boolean;}
export function getAchievementProgress(state:AppState):Record<string,AchievementProgress> {
 const unique=(items:string[])=>new Set(items).size;
 const allowed = state.challengeCompletions.filter(c => state.demoMode || (!['ch-family','ch-community'].includes(c.templateId) && !state.userChallengeParticipations.some(p=>p.id===c.participationId&&(p.snapshot.isCollective||p.snapshot.isDemoOnly))));
 const xp=state.xpHistory.filter(tx=>tx.amount>0);
 const count=(reasons:string[])=>unique(xp.filter(tx=>reasons.includes(tx.reason)).map(tx=>`${tx.referenceId}:${tx.dateKey}`));
 const values={tasks:count(['task','deep_task','custom_task']),deep:count(['deep_task']),rooms:count(['room']),routine:unique(state.streakHistory.completedDates),streak:Math.max(state.streakHistory.bestStreak,state.user.bestStreakDays,state.user.streakDays),level:state.userLevel.level,challenges:unique(allowed.filter(c=>!['ch-family','ch-community'].includes(c.templateId)).map(c=>c.templateId))};
 const result:Record<string,AchievementProgress>={};
 for(const d of ACHIEVEMENTS){
  const unavailable=!state.demoMode&&['ch-family','ch-community'].includes(d.templateId||'');
  const n=d.metric==='challenge'?Number(allowed.some(c=>c.templateId===d.templateId&&challengeBadgeId(c.templateId,c.badgeId)===d.id)):values[d.metric];
  result[d.id]={current:Math.min(d.target,n),target:d.target,category:d.category,unavailable};
 }
 for(const b of state.badges){if(!result[b.id])result[b.id]={current:Number(allowed.some(c=>challengeBadgeId(c.templateId,c.badgeId)===b.id)),target:1,category:'challenges',unavailable:!state.demoMode&&state.challengeTemplates.some(t=>challengeBadgeId(t.id,t.badgeId)===b.id&&(t.isCollective||t.isDemoOnly))};}
 return result;
}
export function reconcileAchievements(state:AppState,date:string,notify=true):AppState {
 const old=new Map(state.badges.map(b=>[b.id,b]));
 const defs:Badge[]=ACHIEVEMENTS.map(({id,titleKey,descriptionKey,icon,accent})=>({id,titleKey,descriptionKey,icon,accent,unlockedAt:old.get(id)?.unlockedAt}));
 for(const b of state.badges)if(!defs.some(d=>d.id===b.id))defs.push(b);
 for(const c of [...state.challengeTemplates.map(t=>({templateId:t.id,badgeId:t.badgeId,title:t.title})),...state.challengeCompletions]){const id=challengeBadgeId(c.templateId,c.badgeId);if(!defs.some(b=>b.id===id))defs.push({id,titleKey:'ach.custom',descriptionKey:'ach.customDesc',icon:'trophy',accent:'peach',localizedTitle:c.title});}
 const progress=getAchievementProgress({...state,badges:defs});
 const ids=new Set(state.user.unlockedBadgeIds);
 const newly:Badge[]=[];
 const badges=defs.map(b=>{
  const p=progress[b.id];
  if(!ids.has(b.id)&&p&&!p.unavailable&&p.current>=p.target){ids.add(b.id);const unlocked={...b,unlockedAt:notify?date:b.unlockedAt}; newly.push(unlocked);return unlocked;}
  return b;
 });
 const existing=new Set(state.notifications.map(n=>n.id));
 const notifications=notify?newly.filter(b=>!existing.has(`achievement:${b.id}`)).map(b=>({id:`achievement:${b.id}`,titleKey:b.titleKey,bodyKey:'ach.notice',createdAt:new Date().toISOString(),read:false,type:'badge' as const})):[];
 return {...state,badges,user:{...state.user,unlockedBadgeIds:[...ids]},notifications:[...notifications,...state.notifications]};
}
