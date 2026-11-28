import {useState,useSyncExternalStore} from 'react';
import {Download,RefreshCw,WifiOff,CheckCircle2,X} from 'lucide-react';
import {getPwaSnapshot,getPwaServerSnapshot,subscribePwa,requestPwaInstall,applyPwaUpdate} from '../core/pwaRuntime';
import {t} from '../core/i18n';
import type {MarketSlug} from '../core/types';
export function PwaPanel({market,storageOk=true,beforeUpdate}:{market:MarketSlug;storageOk?:boolean;beforeUpdate?:()=>boolean}){
  const pwa=useSyncExternalStore(subscribePwa,getPwaSnapshot,getPwaServerSnapshot);
  const [guide,setGuide]=useState(false);
  const [updating,setUpdating]=useState(false);
  const [updateError,setUpdateError]=useState(false);
  const install=async()=>{if(pwa.installable){if(!await requestPwaInstall())setGuide(true);}else setGuide(true);};
  return <section className="no-print mx-auto w-full max-w-5xl px-4 pt-2 space-y-2" aria-label={t(market,'pwa.install')}>
    {!storageOk&&<p role="alert" className="rounded-xl bg-[#FBEAD6] p-3 text-sm font-bold text-[#9B5422]">{t(market,'pwa.storageError')}</p>}
    {!pwa.online&&<p role="status" className="flex items-center gap-2 rounded-xl bg-[#FBEAD6] px-3 py-2 text-xs font-semibold text-[#9B5422]"><WifiOff className="w-4 h-4 shrink-0"/>{t(market,storageOk?'pwa.offlineLocal':'pwa.offlineUnsaved')}</p>}
    {pwa.online&&pwa.updateReady&&<div role="status" className="flex flex-wrap items-center justify-between gap-2 bg-[#E7EFE0] rounded-xl p-3 text-xs font-semibold"><span>{t(market,'pwa.updateReady')}</span><button disabled={updating||!storageOk} onClick={()=>{setUpdateError(false);if(beforeUpdate&&!beforeUpdate()){setUpdateError(true);return;}if(applyPwaUpdate()){setUpdating(true);window.setTimeout(()=>{setUpdating(false);setUpdateError(true);},15000);}else setUpdateError(true);}} className="rounded-xl bg-[#4E6E35] text-white px-3 py-2 disabled:opacity-50 flex gap-2 items-center"><RefreshCw className="w-4 h-4"/>{t(market,updating?'pwa.updating':'pwa.update')}</button></div>}
    {updateError&&<p role="alert" className="text-xs text-[#9B5422]">{t(market,'pwa.updateError')}</p>}
    {pwa.error&&<p role="status" className="text-xs text-[#9B5422]">{t(market,'pwa.cacheError')}</p>}
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#556352]">
      {pwa.offlineReady&&pwa.online&&<span className="inline-flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-[#4E6E35]"/>{t(market,'pwa.ready')}</span>}
      {!pwa.installed&&<button onClick={install} className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[#E7EFE0] text-[#243924] font-bold px-3 py-2"><Download className="w-4 h-4"/>{t(market,'pwa.install')}</button>}
    </div>
    {guide&&<div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4" onClick={()=>setGuide(false)}><div role="dialog" aria-modal="true" aria-labelledby="pwa-guide-title" className="w-full max-w-sm rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-6 shadow-xl" onClick={e=>e.stopPropagation()}><div className="flex items-center justify-between mb-3"><h2 id="pwa-guide-title" className="font-display text-lg font-extrabold">{t(market,pwa.appleMobile?'pwa.iosTitle':'pwa.install')}</h2><button aria-label={t(market,'common.close')} onClick={()=>setGuide(false)}><X className="w-5 h-5"/></button></div><p className="text-sm leading-relaxed">{t(market,pwa.appleMobile?'pwa.iosSteps':'pwa.manual')}</p><p className="mt-2 text-xs text-[#556352]">{t(market,'pwa.requiresOnline')}</p><button autoFocus onClick={()=>setGuide(false)} onKeyDown={e=>{if(e.key==='Escape')setGuide(false);}} className="mt-5 w-full rounded-xl py-2 bg-[#4E6E35] text-white text-sm font-bold">{t(market,'pwa.ok')}</button></div></div>}
  </section>;
}
