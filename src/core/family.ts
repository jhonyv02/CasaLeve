import type {AppState, FamilyGroup, FamilyMember, CleaningTask} from './types';
import {getIsoWeekKey} from './gamification';

export const FAMILY_OWNER_ID = 'family-owner';
export type FamilyMemberInput = Pick<FamilyMember, 'name' | 'role'>;
export const MAX_FAMILY_MEMBERS = 20;
export function createFamilyOwner(name: string): FamilyMember {
  return {id:FAMILY_OWNER_ID,name,role:'admin',avatarInitials:name.slice(0,2).toUpperCase(),avatarBg:'#DCE8CE',isPrivateChild:false,assignedTasksCount:0,completedTasksCount:0,statusTagKey:''};
}
// Existing seeded sample profiles must not become household members in normal mode.
export function normalizeFamily(state: AppState): AppState {
  const f = state.family;
  const oldSeed = new Set(['m-ana','m-joao','m-carlos']);
  let members = (f.members || []).filter(m => state.demoMode || !oldSeed.has(m.id));
  if (!members.some(m=>m.id===FAMILY_OWNER_ID) && (!state.demoMode || !members.some(m=>m.role==='admin'))) members = [createFamilyOwner(state.user.name),...members];
  members = members.map(m=>({...m, name:m.id===FAMILY_OWNER_ID?state.user.name:m.name, avatarInitials:m.id===FAMILY_OWNER_ID?state.user.name.slice(0,2).toUpperCase():m.avatarInitials, isPrivateChild:m.role==='child', avatarUrl:m.role==='child'?undefined:m.avatarUrl, assignedTasksCount:0,completedTasksCount:0,statusTagKey:''}));
  const ids = new Set(members.map(m=>m.id));
  return {...state, family:{...f,inviteCode:'', members, weeklyGoalTasks:Math.min(200,Math.max(1,Math.floor(Number(f.weeklyGoalTasks)||12))),weeklyCompletedTasks:0, collectiveReward:f.collectiveReward==='Noite de pizza e filme em família'?'':f.collectiveReward, completions:(f.completions||[]).filter(c=>c.memberId && c.taskId && /^\d{4}-\d{2}-\d{2}$/.test(c.dateKey))}, tasks:state.tasks.map(t=>t.assignedMemberId && !ids.has(t.assignedMemberId)?{...t,assignedMemberId:undefined}:t)};
}
export function addFamilyMember(state:AppState,input:FamilyMemberInput,id:string):AppState {
  const name=input.name.trim().slice(0,50);
  if(!name||!id||state.family.members.length>=MAX_FAMILY_MEMBERS||state.family.members.some(m=>m.id===id)||!['member','child'].includes(input.role))return state;
  const m:FamilyMember={...createFamilyOwner(name),id,role:input.role,isPrivateChild:input.role==='child',avatarBg:state.family.members.length%2?'#FBEAD6':'#DCE8CE'};
  return {...state,family:{...state.family,members:[...state.family.members,m]}};
}
export function removeFamilyMember(state:AppState,id:string):AppState {
  if(!state.family.members.some(m=>m.id===id&&m.role!=='admin'))return state;
  return {...state,family:{...state.family,members:state.family.members.filter(m=>m.id!==id)},tasks:state.tasks.map(t=>t.assignedMemberId===id?{...t,assignedMemberId:undefined}:t)};
}
export function renameFamilyMember(state:AppState,id:string,name:string):AppState {
  const trimmed=name.trim().slice(0,50);
  if(!trimmed||!state.family.members.some(m=>m.id===id&&m.role!=='admin'))return state;
  return {...state,family:{...state.family,members:state.family.members.map(m=>m.id===id?{...m,name:trimmed,avatarInitials:trimmed.slice(0,2).toUpperCase()}:m)}};
}
export function assignFamilyTask(state:AppState,taskId:string,memberId:string):AppState {
  if(memberId&&!state.family.members.some(m=>m.id===memberId))return state;
  return {...state,tasks:state.tasks.map(t=>t.id===taskId&&!t.completedDates.includes(t.scheduledDate)?{...t,assignedMemberId:memberId||undefined}:t)};
}
// Record attribution at completion, not by current assignment. Undo removes the record.
export function recordFamilyCompletion(family:FamilyGroup,task:CleaningTask,dateKey:string,completed:boolean):FamilyGroup {
  const existing=family.completions||[];
  const filtered=existing.filter(c=>!(c.taskId===task.id&&c.dateKey===dateKey));
  if(!completed)return filtered.length===existing.length?family:{...family,completions:filtered};
  if(existing.length!==filtered.length||!task.assignedMemberId||!family.members.some(m=>m.id===task.assignedMemberId))return family;
  return {...family,completions:[...existing,{taskId:task.id,dateKey,memberId:task.assignedMemberId}]};
}
export function updateFamilyGoal(state:AppState,goal:number,reward:string):AppState {
  if(!Number.isInteger(goal)||goal<1||goal>200)return state;
  return {...state,family:{...state.family,weeklyGoalTasks:goal,collectiveReward:reward.trim().slice(0,120)}};
}
export function getFamilyProgress(family:FamilyGroup,tasks:CleaningTask[],today:string) {
  const unique=new Map((family.completions||[]).map(c=>[`${c.taskId}:${c.dateKey}`,c]));
  const records=[...unique.values()].filter(c=>c.dateKey<=today&&getIsoWeekKey(c.dateKey)===getIsoWeekKey(today));
  const daily=tasks.filter(t=>t.scheduledDate===today&&family.members.some(m=>m.id===t.assignedMemberId));
  const members=family.members.map(m=>{const assigned=daily.filter(t=>t.assignedMemberId===m.id);return {...m,assignedTasksCount:assigned.length,completedTasksCount:assigned.filter(t=>t.completedDates.includes(today)).length,weeklyDone:records.filter(c=>c.memberId===m.id).length};});
  return {members, totalAssigned:daily.length,totalDone:daily.filter(t=>t.completedDates.includes(today)).length,weeklyDone:records.length,goalReached:records.length>=family.weeklyGoalTasks};
}
