import {isAppleMobile} from './pwaConfig';
interface InstallEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{outcome:'accepted'|'dismissed'}>; }
export interface PwaSnapshot { online:boolean; installed:boolean; installable:boolean; appleMobile:boolean; offlineReady:boolean; updateReady:boolean; error:boolean; }
const initial: PwaSnapshot = {online:true,installed:false,installable:false,appleMobile:false,offlineReady:false,updateReady:false,error:false};
let snapshot = initial;
let deferred: InstallEvent | null = null;
let registration: ServiceWorkerRegistration | undefined;
let initialized = false;
let applying = false;
const subscribers = new Set<()=>void>();
function publish(patch:Partial<PwaSnapshot>) {snapshot={...snapshot,...patch};subscribers.forEach(fn=>fn());}
export const getPwaSnapshot = () => snapshot;
export const getPwaServerSnapshot = () => initial;
export function subscribePwa(fn:()=>void){subscribers.add(fn);return ()=>{subscribers.delete(fn);};}
export function initializePwa(production:boolean) {
  if (initialized || typeof window==='undefined') return;
  initialized=true;
  const mode=window.matchMedia('(display-mode: standalone)');
  const installed=()=>mode.matches || (navigator as Navigator & {standalone?:boolean}).standalone===true;
  publish({online:navigator.onLine, installed:installed(), appleMobile:isAppleMobile(navigator.userAgent,navigator.platform,navigator.maxTouchPoints)});
  const refreshMode=()=>publish({installed:installed()});
  mode.addEventListener?.('change',refreshMode);
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e as InstallEvent;publish({installable:true});});
  window.addEventListener('appinstalled',()=>{deferred=null;publish({installed:true,installable:false});});
  window.addEventListener('online',()=>{publish({online:true});checkUpdate();});
  window.addEventListener('offline',()=>publish({online:false}));
  if (!production || !window.isSecureContext || !('serviceWorker' in navigator)) return;
  const sw=navigator.serviceWorker;
  sw.addEventListener('controllerchange',()=>{
    publish({offlineReady:!!sw.controller, updateReady:false});
    if(applying){applying=false;window.location.reload();}
  });
  sw.register('/sw.js',{scope:'/'}).then(reg=>{
    registration=reg;
    const inspect=()=>{publish({offlineReady:!!sw.controller,updateReady:!!reg.waiting && !!sw.controller});};
    const watch=(worker:ServiceWorker|null)=>worker?.addEventListener('statechange',inspect);
    reg.addEventListener('updatefound',()=>watch(reg.installing));
    watch(reg.installing);inspect();
    // First installation is only offline-ready after the page is controlled.
    void sw.ready.then(inspect);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkUpdate();});
    window.setInterval(checkUpdate,60*60*1000);
  }).catch(()=>publish({error:true}));
}
function checkUpdate(){if(navigator.onLine && registration)void registration.update().catch(()=>{});}
export async function requestPwaInstall():Promise<boolean>{
  const prompt=deferred;if(!prompt)return false;
  deferred=null;publish({installable:false});
  try{await prompt.prompt();const choice=await prompt.userChoice;return choice.outcome==='accepted';}catch{return false;}
}
export function applyPwaUpdate():boolean{
  const waiting=registration?.waiting;if(!waiting || !navigator.onLine)return false;
  applying=true;
  try{waiting.postMessage({type:'SKIP_WAITING'});return true;}catch{applying=false;publish({error:true});return false;}
}
