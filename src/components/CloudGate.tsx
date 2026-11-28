import {useCallback,useEffect,useRef,useState,useSyncExternalStore} from 'react';
import type {Session} from '@supabase/supabase-js';
import App from '../App';
import {supabase} from '../data/supabaseClient';
import {privateWorkspace,restoreWorkspace} from '../core/cloudWorkspace';
import type {AppState,MarketSlug} from '../core/types';
import {detectMarketFromEnvironment,DEFAULT_MARKET_PRICING} from '../core/i18n';
import {getPwaSnapshot,getPwaServerSnapshot,subscribePwa,applyPwaUpdate} from '../core/pwaRuntime';
import {CasaLeveMark,AccentDashes} from './CasaLeveLogo';
import {Globe,ChevronDown,Mail,LockKeyhole,Eye,EyeOff,UserRoundPlus,KeyRound} from 'lucide-react';
const language={br:['Entrar','Criar conta','E-mail','Senha (mín. 8 caracteres)','Confira seu e-mail para confirmar a conta.','Não foi possível continuar. Confira os dados e tente novamente.','Carregando…','Salvar agora','Salvo na nuvem','Alterações pendentes','Salvando…','Falha ao salvar. Tente novamente.','Outra sessão alterou seus dados. Recarregue para evitar sobrescrever.','Sair','Descartar alterações não salvas?','Recarregar','Modo de treino: pontos e moedas não são competitivos.'],us:['Sign in','Create account','Email','Password (min. 8 characters)','Check your email to confirm your account.','Could not continue. Check your details and try again.','Loading…','Save now','Saved to cloud','Unsaved changes','Saving…','Could not save. Try again.','Another session changed your data. Reload to avoid overwriting.','Sign out','Discard unsaved changes?','Reload','Practice mode: points and coins are not competitive.'],de:['Anmelden','Konto erstellen','E-Mail','Passwort (mind. 8 Zeichen)','Bestätige dein Konto per E-Mail.','Bitte überprüfe deine Daten und versuche es erneut.','Laden…','Jetzt speichern','In der Cloud gespeichert','Ungespeicherte Änderungen','Speichern…','Speichern fehlgeschlagen. Erneut versuchen.','Eine andere Sitzung hat deine Daten geändert. Bitte neu laden.','Abmelden','Ungespeicherte Änderungen verwerfen?','Neu laden','Trainingsmodus: Punkte und Münzen zählen nicht im Wettbewerb.'],es:['Entrar','Crear cuenta','Correo','Contraseña (mín. 8 caracteres)','Confirma tu cuenta por correo.','Revisa tus datos e inténtalo de nuevo.','Cargando…','Guardar ahora','Guardado en la nube','Cambios pendientes','Guardando…','No se pudo guardar. Inténtalo de nuevo.','Otra sesión modificó tus datos. Recarga para evitar sobrescribir.','Salir','¿Descartar cambios sin guardar?','Recargar','Modo de práctica: puntos y monedas no competitivos.']} as const;
const words=(m:MarketSlug)=>language[m==='mx'?'es':m];
const marketNow=()=>detectMarketFromEnvironment(window.location.pathname,navigator.language);
const authCopy={
 br:{welcome:'Acesse o CasaLeve e organize sua casa com mais leveza.',join:'Comece uma rotina mais leve, no seu ritmo.',email:'Digite seu e-mail',password:'Digite sua senha',newPassword:'Nova senha (mín. 8 caracteres)',show:'Mostrar senha',hide:'Ocultar senha',forgot:'Esqueci minha senha',reset:'Recuperar senha',resetHint:'Informe seu e-mail para receber o link de recuperação.',send:'Enviar link',sent:'Se houver uma conta com esse e-mail, você receberá um link de recuperação.',update:'Salvar nova senha',updateHint:'Escolha uma nova senha para a sua conta.',back:'Voltar para entrar',success:'Senha atualizada.',language:'Idioma',noAccount:'Ainda não tem conta?',hasAccount:'Já tem conta?'},
 us:{welcome:'Sign in to CasaLeve and make home life a little easier.',join:'Start a calmer routine, at your own pace.',email:'Enter your email',password:'Enter your password',newPassword:'New password (min. 8 characters)',show:'Show password',hide:'Hide password',forgot:'Forgot password?',reset:'Reset password',resetHint:'Enter your email to receive a recovery link.',send:'Send link',sent:'If an account exists for this email, you will receive a recovery link.',update:'Save new password',updateHint:'Choose a new password for your account.',back:'Back to sign in',success:'Password updated.',language:'Language',noAccount:'New here?',hasAccount:'Already have an account?'},
 de:{welcome:'Melde dich an und bring mehr Leichtigkeit in dein Zuhause.',join:'Starte eine entspannte Routine in deinem Tempo.',email:'E-Mail eingeben',password:'Passwort eingeben',newPassword:'Neues Passwort (mind. 8 Zeichen)',show:'Passwort anzeigen',hide:'Passwort verbergen',forgot:'Passwort vergessen?',reset:'Passwort zurücksetzen',resetHint:'Gib deine E-Mail ein, um einen Link zu erhalten.',send:'Link senden',sent:'Falls ein Konto existiert, erhältst du einen Link per E-Mail.',update:'Neues Passwort speichern',updateHint:'Wähle ein neues Passwort für dein Konto.',back:'Zurück zur Anmeldung',success:'Passwort aktualisiert.',language:'Sprache',noAccount:'Noch kein Konto?',hasAccount:'Schon ein Konto?'},
 es:{welcome:'Entra en CasaLeve y organiza tu hogar con más tranquilidad.',join:'Empieza una rutina más ligera, a tu ritmo.',email:'Introduce tu correo',password:'Introduce tu contraseña',newPassword:'Nueva contraseña (mín. 8 caracteres)',show:'Mostrar contraseña',hide:'Ocultar contraseña',forgot:'¿Olvidaste tu contraseña?',reset:'Recuperar contraseña',resetHint:'Introduce tu correo para recibir un enlace de recuperación.',send:'Enviar enlace',sent:'Si existe una cuenta con ese correo, recibirás un enlace de recuperación.',update:'Guardar nueva contraseña',updateHint:'Elige una nueva contraseña para tu cuenta.',back:'Volver a entrar',success:'Contraseña actualizada.',language:'Idioma',noAccount:'¿No tienes cuenta?',hasAccount:'¿Ya tienes cuenta?'}
} as const;
const authErrors={
 br:{credentials:'E-mail ou senha inválidos. Se você entrou com Google ou ainda não tem uma senha, use Esqueci minha senha.',signup:'Não foi possível criar a conta. Se você já possui cadastro, entre ou use Esqueci minha senha.',unconfirmed:'Confirme seu e-mail antes de entrar.',rate:'Muitas tentativas. Aguarde alguns minutos e tente novamente.',email:'Não foi possível enviar o e-mail. Tente novamente mais tarde.',weak:'Escolha uma senha mais forte.'},
 us:{credentials:'Invalid email or password. If you used Google or have no password, use Forgot password.',signup:'Could not create an account. If you already have one, sign in or use Forgot password.',unconfirmed:'Confirm your email before signing in.',rate:'Too many attempts. Wait a few minutes and try again.',email:'Could not send the email. Try again later.',weak:'Choose a stronger password.'},
 de:{credentials:'E-Mail oder Passwort ungültig. Falls du Google genutzt hast oder kein Passwort hast, wähle Passwort vergessen.',signup:'Konto konnte nicht erstellt werden. Falls du bereits ein Konto hast, melde dich an oder setze dein Passwort zurück.',unconfirmed:'Bestätige deine E-Mail vor der Anmeldung.',rate:'Zu viele Versuche. Warte einige Minuten und versuche es erneut.',email:'E-Mail konnte nicht gesendet werden. Versuche es später erneut.',weak:'Wähle ein stärkeres Passwort.'},
 es:{credentials:'Correo o contraseña incorrectos. Si usaste Google o no tienes contraseña, usa ¿Olvidaste tu contraseña?',signup:'No se pudo crear la cuenta. Si ya tienes una, inicia sesión o recupera tu contraseña.',unconfirmed:'Confirma tu correo antes de entrar.',rate:'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',email:'No se pudo enviar el correo. Inténtalo más tarde.',weak:'Elige una contraseña más segura.'}
} as const;
function authRedirect(market:MarketSlug,recovery=false){
 const origin=['localhost','127.0.0.1','[::1]'].includes(window.location.hostname)?'https://appvexa.online':window.location.origin;
 return origin+'/'+market+(recovery?'?recovery=1':'');
}
const updateCopy={br:'Nova versão disponível. Atualizar agora',us:'New version available. Update now',de:'Neue Version verfügbar. Jetzt aktualisieren',es:'Nueva versión disponible. Actualizar ahora'} as const;
const markets:MarketSlug[]=['br','us','es','mx','de'];
function AuthForm({recovery=false,onRecoveryDone}:{recovery?:boolean;onRecoveryDone?:()=>void}){
 const [market,setMarket]=useState(marketNow),[mode,setMode]=useState<'login'|'signup'|'reset'>('login'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[failed,setFailed]=useState(false),[visible,setVisible]=useState(false);
 const t=words(market),c=authCopy[market==='mx'?'es':market];
 const pwa=useSyncExternalStore(subscribePwa,getPwaSnapshot,getPwaServerSnapshot);
 const signup=mode==='signup',reset=mode==='reset'&&!recovery;
 const title=recovery?c.update:reset?c.reset:t[signup?1:0];
 const switchMode=(next:'login'|'signup'|'reset')=>{setMode(next);setMessage('');setFailed(false);setPassword('');setVisible(false);};
 async function submit(e:React.FormEvent){
  e.preventDefault();if(busy)return;setBusy(true);setMessage('');setFailed(false);
  try{
   if(recovery){const {error}=await supabase.auth.updateUser({password});if(error)throw error;onRecoveryDone?.();}
   else if(reset){const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:authRedirect(market,true)});if(error)throw error;setMessage(c.sent);}
   else{const {data,error}=signup?await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:authRedirect(market)}}):await supabase.auth.signInWithPassword({email:email.trim(),password});if(error)throw error;if(signup&&!data.session)setMessage(t[4]);}
  }catch(error){
   const e=error as {code?:string;status?:number};
   const a=authErrors[market==='mx'?'es':market];
   setFailed(true);
   if(e.code==='invalid_credentials')setMessage(a.credentials);
   else if(e.code==='user_already_exists'||e.code==='email_exists')setMessage(a.signup);
   else if(e.code==='email_not_confirmed')setMessage(a.unconfirmed);
   else if(e.status===429||e.code==='over_email_send_rate_limit'||e.code==='over_request_rate_limit')setMessage(a.rate);
   else if(e.code==='email_address_not_authorized'||(reset&&e.status===500))setMessage(a.email);
   else if(e.code==='weak_password')setMessage(a.weak);
   else setMessage(t[5]);
  }finally{setPassword('');setBusy(false);}
 }
 const field='w-full min-h-[54px] sm:min-h-[57px] rounded-2xl border border-[#C8D0BD] bg-white/80 px-4 py-3 text-[16px] sm:text-[19px] text-[#243924] placeholder:text-[#7B8577] outline-none transition focus:border-[#4E6E35] focus:ring-4 focus:ring-[#4E6E35]/15 disabled:opacity-60';
 return <main className="relative isolate min-h-dvh flex items-center justify-center overflow-hidden bg-[#F6EDE1] px-4 py-6 sm:px-8 sm:py-10">
  <div aria-hidden="true" className="absolute inset-0 -z-20 bg-cover bg-center" style={{backgroundImage:"url('/login-background.svg')"}}/>
  <div aria-hidden="true" className="absolute inset-0 -z-10" style={{background:'linear-gradient(180deg, rgba(250,245,237,.02), rgba(250,245,237,.03))'}}/>
  <section aria-labelledby="auth-title" className="relative w-full max-w-[640px] rounded-[32px] sm:rounded-[44px] border-2 border-white/90 bg-[#FFFCF7]/97 shadow-[0_18px_50px_-10px_rgba(139,91,46,0.35)] px-6 py-7 sm:px-[64px] sm:py-10">
   <div className="flex justify-end mb-2 sm:absolute sm:right-6 sm:top-6">
    <div className="relative inline-flex items-center rounded-full bg-[#EFF1E7] text-[#2F4B37]">
     <Globe aria-hidden="true" className="absolute left-3 size-4 pointer-events-none"/>
     <select aria-label={c.language} disabled={busy||recovery} value={market} onChange={e=>{const m=e.target.value as MarketSlug;setMarket(m);setMessage('');window.history.replaceState(null,'','/'+m);}} className="appearance-none rounded-full bg-transparent py-2 pl-9 pr-8 text-xs font-bold outline-none focus:ring-2 focus:ring-[#4E6E35]">
      {markets.map(m=><option value={m} key={m}>{DEFAULT_MARKET_PRICING[m].languageLabel}</option>)}
     </select><ChevronDown aria-hidden="true" className="absolute right-2.5 size-4 pointer-events-none"/>
    </div>
   </div>
   {pwa.updateReady&&pwa.online&&!recovery&&<button type="button" role="status" disabled={busy||!!password} onClick={()=>applyPwaUpdate()} className="mb-4 mt-8 w-full rounded-xl bg-[#E7EFE0] px-4 py-3 text-sm font-bold text-[#315532] disabled:opacity-60">{updateCopy[market==='mx'?'es':market]}</button>}
   <header className="mb-7 sm:mb-8 text-center">
    <div className="inline-flex flex-col items-center mb-6 sm:mb-9"><CasaLeveMark className="w-[80px] h-[80px] sm:w-[102px] sm:h-[102px]"/><div className="font-display text-[38px] sm:text-[52px] leading-none font-black tracking-tight text-[#254B36]">Casa<span className="text-[#668D45]">Leve</span></div><span aria-hidden="true" className="mt-2 h-1 w-16 rounded-full bg-[#D98A4E]"/></div>
    <h1 id="auth-title" className="flex justify-center items-center gap-1 font-display text-3xl sm:text-[48px] font-black text-[#243924] leading-tight">{title}<AccentDashes className="size-6 self-start"/></h1>
    <p className="mt-2 max-w-[400px] mx-auto text-sm sm:text-[19px] leading-snug text-[#556352]">{recovery?c.updateHint:reset?c.resetHint:signup?c.join:c.welcome}</p>
   </header>
   <form onSubmit={submit} className="space-y-5 sm:space-y-7" aria-busy={busy}>
    {!recovery&&<label className="block"><span className="mb-2 flex items-center gap-2 text-base sm:text-[20px] font-bold text-[#2F4B37]"><Mail aria-hidden="true" className="size-5"/>{t[2]}</span><input className={field} type="email" autoComplete="email" placeholder={c.email} required disabled={busy} value={email} onChange={e=>setEmail(e.target.value)}/></label>}
    {!reset&&<label className="block"><span className="mb-2 flex items-center gap-2 text-base sm:text-[20px] font-bold text-[#2F4B37]"><LockKeyhole aria-hidden="true" className="size-5"/>{recovery?c.newPassword:signup?t[3]:t[3].split(' (')[0]}</span><span className="relative block"><input className={field+' pr-14'} type={visible?'text':'password'} required minLength={signup||recovery?8:1} autoComplete={signup||recovery?'new-password':'current-password'} placeholder={c.password} disabled={busy} value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" aria-label={visible?c.hide:c.show} aria-pressed={visible} onClick={()=>setVisible(v=>!v)} className="absolute right-2 top-1/2 -translate-y-1/2 grid size-10 place-items-center rounded-xl text-[#52644F] hover:bg-[#E7EFE0] focus-visible:outline-2 focus-visible:outline-[#4E6E35]">{visible?<EyeOff className="size-5"/>:<Eye className="size-5"/>}</button></span></label>}
    {message&&<p role={failed?'alert':'status'} className={'rounded-xl px-4 py-3 text-sm leading-relaxed '+(failed?'bg-[#FCE9E4] text-[#8D352D]':'bg-[#E7EFE0] text-[#2F4B37]')}>{message}</p>}
    <button type="submit" disabled={busy} className="w-full min-h-[54px] sm:min-h-[60px] rounded-2xl bg-[#4E6E35] text-white font-extrabold text-base sm:text-[22px] shadow-[0_8px_18px_-8px_rgba(78,110,53,.6)] transition hover:bg-[#3D5929] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4E6E35] disabled:opacity-60">{busy?t[6]:reset?c.send:title}</button>
   </form>
   {!recovery&&<footer className="mt-7 sm:mt-8 text-center text-sm sm:text-base">
    {reset?<button type="button" disabled={busy} onClick={()=>switchMode('login')} className="font-bold underline underline-offset-4 text-[#315532]">{c.back}</button>:<>{signup&&<p className="text-[#556352] mb-3">{c.hasAccount}</p>}<div className="flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-8 gap-y-3">
     <button type="button" disabled={busy} onClick={()=>switchMode(signup?'login':'signup')} className="inline-flex items-center gap-1.5 font-bold text-[#315532] underline underline-offset-4"><UserRoundPlus className="size-4" aria-hidden="true"/>{t[signup?0:1]}</button>
     {!signup&&<button type="button" disabled={busy} onClick={()=>switchMode('reset')} className="inline-flex items-center gap-1.5 font-bold text-[#315532] underline underline-offset-4"><KeyRound className="size-4" aria-hidden="true"/>{c.forgot}</button>}
    </div></>}
   </footer>}
  </section>
 </main>;
}
function Workspace({session}:{session:Session}){
 const [initial,setInitial]=useState<AppState|null>(null),[loadError,setLoadError]=useState(false),[status,setStatus]=useState<'saved'|'dirty'|'saving'|'error'|'conflict'>('saved');
 const id=session.user.id, email=session.user.email||'';
 const revision=useRef<number|null>(null),latest=useRef<AppState|null>(null),saved=useRef(''),inFlight=useRef(false),conflict=useRef(false),alive=useRef(true),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const [market,setMarket]=useState(marketNow);const t=words(market);
 useEffect(()=>{alive.current=true;let cancelled=false;(async()=>{try{const {data:auth,error:authError}=await supabase.auth.getUser();if(authError||auth.user?.id!==id)throw new Error('Invalid session');const {data,error}=await supabase.from('casaleve_personal_workspace').select('revision,state').eq('user_id',id).maybeSingle();if(error)throw error;if(cancelled)return;const state=restoreWorkspace(data?.state??null,{id,email},marketNow());revision.current=data?.revision??null;saved.current=JSON.stringify(privateWorkspace(state));latest.current=state;setMarket(state.user.market);setInitial(state);}catch{if(!cancelled)setLoadError(true);}})();return()=>{cancelled=true;alive.current=false;if(timer.current)clearTimeout(timer.current);};},[id,email]);
 const save=useCallback(async()=>{if(!alive.current||inFlight.current||conflict.current||!latest.current)return;const current=latest.current;const payload=privateWorkspace(current);const serialized=JSON.stringify(payload);if(serialized===saved.current){setStatus('saved');return;}if(!navigator.onLine){setStatus('error');return;}inFlight.current=true;setStatus('saving');try{const old=revision.current;const next=(old??0)+1;const values={revision:next,state:payload,updated_at:new Date().toISOString()};const query=old===null?supabase.from('casaleve_personal_workspace').insert({user_id:id,...values}).select('revision').single():supabase.from('casaleve_personal_workspace').update(values).eq('user_id',id).eq('revision',old).select('revision').maybeSingle();const {data,error}=await query;if(error?.code==='23505'||(!error&&!data)){conflict.current=true;if(alive.current)setStatus('conflict');return;}if(error||!data)throw error||new Error('No acknowledgement');revision.current=data.revision;saved.current=serialized;if(alive.current){const pending=latest.current&&JSON.stringify(privateWorkspace(latest.current))!==serialized;setStatus(pending?'dirty':'saved');if(pending)timer.current=setTimeout(()=>void save(),900);}}catch{if(alive.current)setStatus('error');}finally{inFlight.current=false;}},[id]);
 const onState=useCallback((state:AppState)=>{latest.current=state;setMarket(state.user.market);if(conflict.current)return;if(JSON.stringify(privateWorkspace(state))===saved.current)return;if(!inFlight.current)setStatus('dirty');if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(()=>void save(),1500);},[save]);
 useEffect(()=>{const online=()=>void save();const leave=(e:BeforeUnloadEvent)=>{if(latest.current&&JSON.stringify(privateWorkspace(latest.current))!==saved.current){e.preventDefault();e.returnValue='';}};window.addEventListener('online',online);window.addEventListener('beforeunload',leave);return()=>{window.removeEventListener('online',online);window.removeEventListener('beforeunload',leave);};},[save]);
 async function signOut(){if(inFlight.current)return;if(latest.current&&JSON.stringify(privateWorkspace(latest.current))!==saved.current&&!window.confirm(t[14]))return;if(timer.current)clearTimeout(timer.current);const {error}=await supabase.auth.signOut({scope:'local'});if(error)setStatus('error');}
 if(!initial)return <main className="p-8"><p>{loadError?t[5]:t[6]}</p>{loadError&&<button onClick={()=>window.location.reload()}>{t[15]}</button>}<button onClick={()=>void signOut()} className="ml-4 underline">{t[13]}</button></main>;
 return <><div className="sticky top-0 z-50 bg-[#E7EFE0] text-[#243924] p-2 text-xs flex flex-wrap items-center justify-center gap-2" role="status"><span>{t[status==='saved'?8:status==='dirty'?9:status==='saving'?10:status==='error'?11:12]}</span><button className="underline" disabled={status==='saving'||status==='conflict'} onClick={()=>void save()}>{t[7]}</button>{status==='conflict'&&<button className="underline" onClick={()=>{if(window.confirm(t[14]))window.location.reload();}}>{t[15]}</button>}<button disabled={status==='saving'} className="underline" onClick={()=>void signOut()}>{t[13]}</button><span>{t[16]}</span></div><App initialCloudState={initial} onCloudState={onState}/></>;
}
function PaidGate({session}:{session:Session}){
 const [status,setStatus]=useState<'loading'|'allowed'|'denied'|'error'>('loading');
 const [attempt,setAttempt]=useState(0);
 const market=marketNow();
 const wordsByMarket={br:['Verificando acesso…','Seu acesso ainda não está liberado. Use o mesmo e-mail da compra.','Não foi possível verificar seu acesso.','Verificar novamente','Sair','Ver oferta'],de:['Zugang wird geprüft…','Dein Zugang ist noch nicht freigeschaltet. Verwende die E-Mail-Adresse deiner Bestellung.','Dein Zugang konnte nicht geprüft werden.','Erneut prüfen','Abmelden','Angebot ansehen'],es:['Verificando acceso…','Tu acceso aún no está habilitado. Usa el correo de tu compra.','No se pudo verificar tu acceso.','Verificar de nuevo','Cerrar sesión','Ver oferta'],us:['Checking access…','Your access is not active yet. Use the email address from your purchase.','Unable to verify your access.','Check again','Sign out','View offer']};
 const w=wordsByMarket[market==='mx'?'es':market];
 useEffect(()=>{let cancelled=false;async function check(){try{const {data,error}=await supabase.functions.invoke('casaleve-access',{body:{}});if(!cancelled)setStatus(error?'error':data?.active===true?'allowed':'denied');}catch{if(!cancelled)setStatus('error');}}void check();const timer=window.setInterval(check,60000);window.addEventListener('focus',check);return()=>{cancelled=true;window.clearInterval(timer);window.removeEventListener('focus',check);};},[session.user.id,attempt]);
 if(status==='allowed')return <Workspace key={session.user.id} session={session}/>;
 return <main className="grid min-h-dvh place-items-center bg-[#FAF5ED] p-6"><section className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm"><CasaLeveMark className="mx-auto mb-4 w-20 h-20"/><p className="mb-6 font-bold text-[#243924]">{w[status==='loading'?0:status==='denied'?1:2]}</p>{status!=='loading'&&<><button className="mb-4 block w-full rounded-xl bg-[#4E6E35] p-3 font-bold text-white" onClick={()=>{setStatus('loading');setAttempt(a=>a+1);}}>{w[3]}</button><a className="block mb-4 underline" href={'/vendas/?market='+market}>{w[5]}</a></>}<button className="underline" onClick={()=>void supabase.auth.signOut({scope:'local'})}>{w[4]}</button></section></main>;
}
export function CloudGate(){
 const [session,setSession]=useState<Session|null|undefined>(undefined);
 const [recovery,setRecovery]=useState(()=>new URLSearchParams(window.location.search).get('recovery')==='1'||new URLSearchParams(window.location.hash.slice(1)).get('type')==='recovery');
 useEffect(()=>{const {data:{subscription}}=supabase.auth.onAuthStateChange((event,next)=>{if(event==='PASSWORD_RECOVERY')setRecovery(true);setSession(next);});return()=>subscription.unsubscribe();},[]);
 const done=()=>{const url=new URL(window.location.href);url.searchParams.delete('recovery');url.hash='';window.history.replaceState(null,'',url.pathname+url.search);setRecovery(false);};
 if(session===undefined)return <main className="grid min-h-dvh place-items-center bg-[#FAF5ED]"><div className="text-center"><CasaLeveMark className="w-20 h-20 mx-auto"/><p className="font-display text-2xl font-black text-[#243924]">CasaLeve…</p></div></main>;
 if(recovery&&session)return <AuthForm recovery onRecoveryDone={done}/>;
 return session?<PaidGate key={session.user.id} session={session}/>:<AuthForm/>;
}
