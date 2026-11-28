import type {OfflineSyncItem} from './types';
/** Local journal only. A future server must acknowledge entries before removal. */
export function recordOfflineTask(queue:OfflineSyncItem[],taskId:string,date:string,completed:boolean,offline:boolean,now=new Date()):OfflineSyncItem[]{
  const key=`task:${taskId}:${date}`;
  const prior=queue.find(item=>item.id===key&&!item.synced);
  if(!offline&&!prior)return queue;
  return [...queue.filter(item=>item.id!==key),{id:key,action:`${completed?'complete':'uncomplete'}:${taskId}`,timestamp:now.toISOString(),synced:false,dateKey:date}];
}
