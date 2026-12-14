import {effectMarkup,effectDescription,paintProfileEffect} from './pass-effects.js?v=5';
import {insigniaArt,illustratedIconLevels,atlasIconLevels} from './pass-insignia.js?v=4';
import {CHAPTERS,REWARDS,COSMETIC_REWARDS,BONUS_REWARDS,THRESHOLDS,DAILY_XP_CAP,readSiteXP,startSiteActivity,stopSiteActivity,OBJECTIVE_MEDALS,claimExtraRewards} from './site-progression.js?v=9';
import {readEquipped,writeEquipped} from './pass-cosmetics.js?v=1';
import {browserUserId,readAvatar,rememberAvatar,paintAvatar,paintNav} from './avatar-preview.js?v=4';
import {verificationMessage} from './verification-message.js?v=1';
import {startProgressSync,stopProgressSync,progressSyncAction,refreshProgressSync,downloadSyncRecovery,clearSyncRecovery} from './progress-sync.js?v=1';
import {startProgressNotices,stopProgressNotices} from './progress-notices.js?v=6';
import {readArenaStats,arenaSummary,arenaStatsKey} from '../gioca/profile-progress.js?v=1';
import {bonusHref} from '../gioca/rewards.js?v=2';
import {startSocial,stopSocial} from './social.js?v=4';
import {renderCommunityMissions,resetCommunityMissions} from './community-missions.js?v=2';
const $=id=>document.getElementById(id);
let client=null,mode='login',busy=false,session=null,recovering=false,googleEnabled=false,authReady=false,authInitializing=false;
let entryMode=new URLSearchParams(location.search).get('mode')==='signup'?'signup':'login';
const officialOrigin='https://marvelitaliafans.it';
const redirect=officialOrigin+'/account/';
let recoveryToken=null,verifyingRecovery=false;
const initialHash=new URLSearchParams(location.hash.slice(1));
if(initialHash.has('recovery_token')){recoveryToken=initialHash.get('recovery_token')||'';history.replaceState(null,'',location.pathname+location.search);}
const recoveryLink=initialHash.has('recovery_token');
function message(s){$('message').textContent=s}
function resetPasswordVisibility(){$('password').type='password';$('toggle-password').textContent='Mostra';$('toggle-password').setAttribute('aria-pressed','false')}
$('toggle-password').onclick=()=>{const show=$('password').type==='password';$('password').type=show?'text':'password';$('toggle-password').textContent=show?'Nascondi':'Mostra';$('toggle-password').setAttribute('aria-pressed',String(show))};
const avatarThemes={"tva":{"label":"TVA","mark":"⌛","color":"#e5b86b"},"arc":{"label":"Tecnologia","mark":"◉","color":"#72d9ff"},"web":{"label":"Ragnatela","mark":"✳","color":"#ff637c"},"cosmic":{"label":"Cosmico","mark":"✦","color":"#bba4ff"},"gamma":{"label":"Gamma","mark":"ϟ","color":"#80e7b6"},"mystic":{"label":"Mistico","mark":"◇","color":"#ffae7a"}};
function renderAccountNav(signed,theme=null){const id=userId();paintNav(document.querySelector('[data-account-entry]'),signed,signed?(theme||readAvatar(id)):null);}
const tiktokActiveKey='mif_tiktok_avatar_active_v1';let tiktokClaimed=false,tiktokBusy=false,profileReady=false,baseTheme='tva',tiktokRequest=null;
avatarThemes.tiktok={label:'Ambasciatore TikTok',mark:'✦',color:'#54f3ed'};
const avatarPath=theme=>'/account/avatars/'+(theme==='tiktok'?'tiktok-community.webp':theme+'.webp');
function tiktokState(request){tiktokRequest=request||null;tiktokClaimed=request?.status==='approved';const choice=document.querySelector('input[name="avatar-theme"][value="tiktok"]');choice.disabled=!tiktokClaimed;$('tiktok-unlocked-choice').hidden=!tiktokClaimed;$('tiktok-locked-choice').hidden=tiktokClaimed;$('tiktok-tile-status').textContent=request?.status==='pending'?'Verifica in corso':request?.status==='rejected'?'Verifica non approvata':'Segui su TikTok · verifica staff · +100 XP';if(tiktokClaimed){$('tiktok-reward-panel').hidden=true;$('tiktok-locked-choice').setAttribute('aria-expanded','false');}else if(choice.checked){setTheme(baseTheme);profileDisplay(savedName,baseTheme);if(profileReady&&readAvatar(userId())==='tiktok')confirmAvatar(baseTheme);}renderPassAvatars();$('tiktok-reward-state').textContent=tiktokClaimed?'Follow verificato! Seleziona l’avatar nella griglia.':request?.status==='pending'?'Verifica in attesa dello staff.':request?.status==='rejected'?'Verifica non approvata. Contatta lo staff per assistenza.':'Segui @marvelitaliafans su TikTok per ottenere questo avatar.';$('tiktok-request-fields').hidden=!!request;$('tiktok-proof').hidden=request?.status!=='pending';$('tiktok-code').textContent=request?.status==='pending'?verificationMessage(request.verification_code):'';$('tiktok-copy').disabled=request?.status!=='pending'||!verificationMessage(request.verification_code);$('tiktok-claim').disabled=!profileReady||tiktokBusy||!!request;$('tiktok-refresh').disabled=tiktokBusy;}
$('tiktok-locked-choice').onclick=()=>{const p=$('tiktok-reward-panel'),open=p.hidden;p.hidden=!open;$('tiktok-locked-choice').setAttribute('aria-expanded',String(open));if(open)p.scrollIntoView({block:'nearest',behavior:'smooth'});};
$('tiktok-copy').onclick=async()=>{const message=verificationMessage(tiktokRequest?.verification_code);if(!message||tiktokRequest?.status!=='pending')return;try{await navigator.clipboard.writeText(message);$('tiktok-message').textContent='Messaggio copiato.';}catch{$('tiktok-message').textContent='Seleziona e copia il messaggio qui sopra.';}};
async function readTikTok(id){const {data,error}=await client.from('mif_tiktok_verifications').select('status,tiktok_username,verification_code').eq('user_id',id).maybeSingle();if(error)throw error;return data;}
$('tiktok-claim').onclick=async()=>{if(!userId()||!profileReady||tiktokBusy||tiktokRequest)return;const id=userId(),epoch=profileEpoch,handle=$('tiktok-handle').value.trim().replace(/^@/,'').toLowerCase();if(!/^[a-z0-9._]{2,24}$/.test(handle)){$('tiktok-message').textContent='Inserisci un nome utente TikTok valido.';return;}tiktokBusy=true;tiktokState(null);try{const {error}=await client.from('mif_tiktok_verifications').insert({tiktok_username:handle});if(error&&error.code!=='23505')throw error;const request=await readTikTok(id);if(epoch!==profileEpoch||id!==userId())return;if(!request)throw Error('Request missing');tiktokState(request);$('tiktok-message').textContent='Richiesta salvata. Segui le istruzioni per la verifica.';}catch{if(epoch===profileEpoch)$('tiktok-message').textContent='Richiesta non riuscita. Riprova.';}finally{tiktokBusy=false;if(epoch===profileEpoch)tiktokState(tiktokRequest)}};
$('tiktok-refresh').onclick=async()=>{if(!userId()||tiktokBusy)return;const id=userId(),epoch=profileEpoch;tiktokBusy=true;tiktokState(tiktokRequest);try{const request=await readTikTok(id);if(epoch!==profileEpoch||id!==userId())return;tiktokState(request);$('tiktok-message').textContent=request?.status==='approved'?'Avatar sbloccato dallo staff.':request?.status==='rejected'?'Richiesta non approvata.':'Verifica ancora in attesa.';void checkUnlockNotices();}catch{if(epoch===profileEpoch)$('tiktok-message').textContent='Stato non disponibile. Riprova.';}finally{tiktokBusy=false;if(epoch===profileEpoch)tiktokState(tiktokRequest)}};
function selectedTheme(){return document.querySelector('input[name="avatar-theme"]:checked')?.value||'tva'}
function setTheme(theme){const key=Object.hasOwn(avatarThemes,theme)&&(theme!=='tiktok'||tiktokClaimed)?theme:'tva';document.querySelectorAll('input[name="avatar-theme"]').forEach(r=>r.checked=r.value===key);return key}
function profileDisplay(name,theme=equippedReward('avatar')?'pass-'+equipped.avatar:selectedTheme()){const safe=validName(name)?name:'Il tuo profilo',actual=profileReady?theme:readAvatar(userId()),style=avatarThemes[actual]||avatarThemes.tva;$('profile-display').textContent=safe;paintAvatar($('avatar-image'),actual);$('avatar-initial').style.setProperty('--avatar-color',style.color);}
function confirmAvatar(theme){const id=userId();if(!id)return;confirmedBase=setTheme(theme);const actual=equippedReward('avatar')?'pass-'+equipped.avatar:confirmedBase;rememberAvatar(id,actual);renderAccountNav(true,actual);profileDisplay(savedName,actual);}
document.querySelectorAll('input[name="avatar-theme"]').forEach(r=>r.addEventListener('click',()=>{if(!r.checked||r.disabled)return;void $('profile-save').onclick();}));
function showMode(next){$('recovery-verify').hidden=true;$('auth-form').hidden=false;mode=next;const signup=next==='signup',reset=next==='reset',recovery=next==='recovery';$('auth-view').hidden=false;$('signed-view').hidden=true;$('guest-benefits').hidden=false;if(browserUserId()&&!recovering&&!verifyingRecovery&&!recoveryLink){const id=browserUserId();paintNav(document.querySelector('[data-account-entry]'),true,readAvatar(id));}else renderAccountNav(false);$('heading').textContent=signup?'Crea il tuo account':reset?'Recupera password':recovery?'Nuova password':'Il tuo account';$('tabs').hidden=reset||recovery;$('login-tab').setAttribute('aria-pressed',String(!signup));$('signup-tab').setAttribute('aria-pressed',String(signup));$('name-row').hidden=!signup;$('username').required=signup;$('username').disabled=!signup;$('email-row').hidden=recovery;$('email').required=!recovery;$('email').disabled=recovery;$('password-row').hidden=reset;$('password').required=!reset;$('password').disabled=reset;$('password').minLength=signup||recovery?12:0;$('password').autocomplete=signup||recovery?'new-password':'current-password';$('password').value='';resetPasswordVisibility();$('password-hint').hidden=!(signup||recovery);$('resend-row').hidden=reset||recovery;$('submit').textContent=signup?'Registrati':reset?'Invia link di recupero':recovery?'Aggiorna password':'Accedi';$('forgot').hidden=next!=='login';$('back-login').hidden=!reset;$('google').hidden=!googleEnabled||reset||recovery;message('')}
function showSession(s){const previous=userId();session=s;if(recovering)return;if(s?.user){$('auth-view').hidden=true;$('signed-view').hidden=false;$('guest-benefits').hidden=true;renderAccountNav(true);refreshLocalStats();updateLegacyImport();$('signed-user').textContent=s.user.email||'Account collegato';$('verified-status').textContent=s.user.email_confirmed_at?'✓ Email verificata':'';$('password').value='';if(previous!==userId()||$('profile-editor').hidden)startAccountData();}else{hideAccountData();showMode(entryMode);entryMode='login'}}
function setBusy(value){busy=value;$('fields').disabled=value||!client||!authReady;$('login-tab').disabled=value||!authReady;$('signup-tab').disabled=value||!authReady;$('logout').disabled=value;$('auth-form').setAttribute('aria-busy',String(value||authInitializing));}
$('login-tab').onclick=()=>{if(authReady&&!busy&&!recovering)showMode('login')};$('signup-tab').onclick=()=>{if(authReady&&!busy&&!recovering)showMode('signup')};$('forgot').onclick=()=>showMode('reset');$('back-login').onclick=()=>showMode('login');
$('resend').onclick=async()=>{if(!client||busy||recovering)return;const field=$('email');if(!field.value.trim()||!field.checkValidity()){field.reportValidity();field.focus();message('Inserisci prima il tuo indirizzo email.');return}setBusy(true);try{const {error}=await client.auth.resend({type:'signup',email:field.value.trim(),options:{emailRedirectTo:redirect}});if(error)throw error;message('Se l’indirizzo è in attesa di conferma, riceverai una nuova email. Controlla anche lo spam.')}catch{message('Non è stato possibile richiedere una nuova email. Riprova tra qualche minuto.')}finally{setBusy(false)}};
$('auth-form').addEventListener('submit',async e=>{e.preventDefault();if(!client||!authReady||busy)return;const email=$('email').value.trim(),password=$('password').value,username=$('username').value.trim();const action=mode;setBusy(true);try{
 let r;if(action==='signup'){const check=await usernameCheck(username);if(check!=='OK'){message(usernameMessage(check));return;}r=await client.auth.signUp({email,password,options:{emailRedirectTo:redirect,data:{username}}});if(r.error){const retryCheck=await usernameCheck(username).catch(()=>null);if(retryCheck&&retryCheck!=='OK'){message(usernameMessage(retryCheck));return;}throw r.error;}if(!r.data.session)message('Se la registrazione è possibile, riceverai un messaggio per confermare l’email. Apri il link nello stesso browser usato per registrarti.');else{showSession(r.data.session);message('Attenzione: accesso senza conferma email. Verificare le impostazioni Auth.');}}
 else if(action==='reset'){r=await client.auth.resetPasswordForEmail(email,{redirectTo:redirect});if(r.error)throw r.error;message('Se l’indirizzo è registrato, riceverai il link di recupero. Apri l’email più recente e segui le istruzioni.');}
 else if(action==='recovery'){if(!recovering||!session)throw Error('Recovery unavailable');r=await client.auth.updateUser({password});if(r.error)throw r.error;recovering=false;showSession(session);message('Password aggiornata.');}
 else {r=await client.auth.signInWithPassword({email,password});if(r.error)throw r.error;showSession(r.data.session);}
 }catch(error){const code=error?.code;const specific={email_address_not_authorized:'Il servizio email di test non è autorizzato a inviare a questo indirizzo. Contatta lo staff.',over_email_send_rate_limit:'Limite di invio email raggiunto. Riprova più tardi.',over_request_rate_limit:'Troppe richieste. Riprova più tardi.',signup_disabled:'Le nuove registrazioni sono temporaneamente disabilitate.',weak_password:'La password non rispetta i requisiti di sicurezza.',email_address_invalid:'Inserisci un indirizzo email valido.',captcha_failed:'Verifica di sicurezza non riuscita. Riprova.',unexpected_failure:'Il servizio non ha completato la richiesta. Contatta lo staff se il problema persiste.'};message(action==='login'?'Accesso non riuscito. Controlla email, password e conferma dell’indirizzo.':Object.hasOwn(specific,code)?specific[code]:'Operazione non riuscita. Riprova o verifica i requisiti.');}finally{$('password').value='';resetPasswordVisibility();setBusy(false)}
});
$('logout').onclick=async()=>{if(!client||busy)return;setBusy(true);try{const {error}=await client.auth.signOut();if(error)throw error;recovering=false;showSession(null);message('Disconnessione effettuata. Le spunte locali non sono state modificate.')}catch{message('Disconnessione non riuscita. Riprova.')}finally{setBusy(false)}};
$('google').onclick=async()=>{if(!client||busy||!googleEnabled)return;setBusy(true);try{const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:redirect}});if(error)throw error}catch{message('Accesso Google non disponibile. Riprova.');setBusy(false)}};
function accountAvailable(c){return c.enabled===true||c.testEnabled===true;}
function authNotice(text,retry=false){$('availability').hidden=false;$('availability').textContent=text;$('auth-retry').hidden=!retry;}
async function loadAuthSDK(){
 try{return await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm');}
 catch{return await import('https://esm.sh/@supabase/supabase-js@2.120.0?bundle');}
}
async function init(){
 if(authInitializing||authReady)return;
 authInitializing=true;setBusy(true);authNotice('Connessione al servizio account…');message('');
 let timeout;
 try{
  if(location.origin!==officialOrigin){authNotice('Per accedere usa il dominio ufficiale marvelitaliafans.it.');return;}
  const controller=new AbortController();timeout=setTimeout(()=>controller.abort(),12000);
  const response=await fetch('/account/config.json',{cache:'no-store',signal:controller.signal});
  clearTimeout(timeout);if(!response.ok)throw Error('Config unavailable');
  const c=await response.json();if(!accountAvailable(c)){authNotice('Gli account non sono ancora disponibili. Puoi usare il sito come ospite.');return;}
  const test=c.enabled!==true&&c.testEnabled===true;
  const q=new URLSearchParams(location.search),callbackError=q.has('error')||q.has('error_code')||initialHash.has('error')||initialHash.has('error_code');
  if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(c.url)||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(c.publishableKey))throw Error('Invalid public config');
  const {createClient}=await loadAuthSDK();
  client=createClient(c.url,c.publishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  googleEnabled=c.googleEnabled===true;backupEnabled=c.backupEnabled===true;showMode(entryMode);
  if(recoveryLink){verifyingRecovery=true;showRecoveryPrompt();}
  // Process auth events outside the SDK lock; keep the callback synchronous.
  const owner=client;let eventChain=Promise.resolve();
  client.auth.onAuthStateChange((event,s)=>{
   setTimeout(()=>{eventChain=eventChain.then(()=>{if(client!==owner)return;
    if(verifyingRecovery){if(event==='TOKEN_REFRESHED'||event==='USER_UPDATED')session=s;return;}
    if(event==='PASSWORD_RECOVERY'){session=s;recovering=true;hideAccountData();showMode('recovery');}
    else if(event==='SIGNED_OUT'){recovering=false;showSession(null);}
    else if(event==='TOKEN_REFRESHED'||event==='USER_UPDATED'){session=s;}
    else if(event==='INITIAL_SESSION'||event==='SIGNED_IN'){if(!recovering)showSession(s);}
   }).catch(()=>{message('Non è stato possibile aggiornare la sessione. Ricarica la pagina e riprova.');});},0);
  });
  authReady=true;$('auth-retry').hidden=true;$('availability').hidden=!test;
  if(test)authNotice('Account in beta: puoi accedere o registrarti con un indirizzo email a cui hai accesso.');
  if(recoveryLink)$('verify-recovery').disabled=!recoveryToken;
  else if(callbackError)setTimeout(()=>{if(!recovering&&!session){showMode('reset');message('Il collegamento non è valido o è scaduto. Richiedi una nuova email di recupero.');}},0);
 }catch{client=null;authReady=false;authNotice('Connessione al servizio account non riuscita. Controlla la rete e riprova.',true);}
 finally{clearTimeout(timeout);authInitializing=false;setBusy(false);}
}
$('auth-retry').onclick=()=>{void init();};

function showRecoveryPrompt(){$('auth-view').hidden=false;$('signed-view').hidden=true;$('heading').textContent='Recupero password';$('tabs').hidden=true;$('auth-form').hidden=true;$('recovery-verify').hidden=false;$('verify-recovery').disabled=!client||!recoveryToken;message(recoveryToken?'':'Collegamento incompleto. Richiedi una nuova email.')}
$('verify-recovery').onclick=async()=>{if(!client||!recoveryToken||busy||!verifyingRecovery)return;const token=recoveryToken;recoveryToken=null;setBusy(true);$('verify-recovery').disabled=true;$('cancel-recovery').disabled=true;try{const {data,error}=await client.auth.verifyOtp({token_hash:token,type:'recovery'});if(error||!data?.session||!data?.user)throw Error('Recovery verification failed');session=data.session;recovering=true;verifyingRecovery=false;hideAccountData();showMode('recovery');message('Collegamento verificato. Inserisci una nuova password.');}catch{verifyingRecovery=false;recovering=false;session=null;showMode('reset');message('Il collegamento non è valido o è scaduto. Richiedi una nuova email di recupero.');}finally{setBusy(false);$('cancel-recovery').disabled=false}};
$('cancel-recovery').onclick=()=>{if(busy)return;recoveryToken=null;verifyingRecovery=false;recovering=false;showMode('reset');message('Richiedi una nuova email per continuare.')};
const userId=()=>session?.user?.id||null;
let profileEpoch=0,backupEnabled=false,backupBusy=false;
const validName=s=>typeof s==='string'&&/^[A-Za-z0-9_]{5,24}$/.test(s);
function usernameMessage(code){return ({INVALID_USERNAME:'Usa da 5 a 24 caratteri: lettere, numeri o underscore.',USERNAME_TAKEN:'Questo nome utente è già utilizzato. Scegline un altro.',USERNAME_MODERATION:'Nome non consentito: evita parolacce, bestemmie e termini discriminatori.'})[code]||'';}
async function usernameCheck(name){if(!validName(name))return 'INVALID_USERNAME';const {data,error}=await client.rpc('mif_username_status',{p_name:name});if(error||!['OK','INVALID_USERNAME','USERNAME_TAKEN','USERNAME_MODERATION'].includes(data))throw Error('Username verification unavailable');return data;}
function profileStatus(s){$('profile-message').textContent=s}
function backupStatus(s){$('backup-message').textContent=s}
function hideAccountData(){resetCommunityMissions();stopSocial();stopSiteActivity();stopProgressNotices();$('arena-profile').hidden=true;resetSitePass();resetUnlockNotice();tiktokBusy=false;resetNameEditor();stopProgressSync();resetSyncUI();$('cloud-state').textContent='Controllo copia online…';profileEpoch++;profileReady=false;baseTheme='tva';tiktokState(null);$('tiktok-reward-panel').hidden=true;$('tiktok-locked-choice').setAttribute('aria-expanded','false');$('tiktok-handle').value='';$('tiktok-message').textContent='';$('profile-editor').hidden=true;$('profile-editor').open=false;$('backup-panel').open=false;$('profile-name').value='';setTheme('tva');$('avatar-picker').disabled=true;profileDisplay('');$('verified-status').textContent=session?.user?.email_confirmed_at?'✓ Email verificata':'';$('profile-save').disabled=true;profileStatus('');$('backup-panel').hidden=true;$('backup-save').disabled=true;$('backup-download').disabled=true;$('backup-merge').disabled=true;backupStatus('')}
async function loadAccountData(id,epoch){try{
 const {data:auth,error:authError}=await client.auth.getUser();if(authError||auth?.user?.id!==id||epoch!==profileEpoch||userId()!==id)return;
 startProgressSync(client,auth.user);startSiteActivity(client,auth.user);startProgressNotices(client,auth.user);
 let {data,error}=await client.from('mif_profiles').select('username,avatar_theme,username_change_history').eq('user_id',id).maybeSingle();
 if(!data&&!error&&epoch===profileEpoch&&userId()===id&&validName(auth.user.user_metadata?.username)){
  const initial=await client.from('mif_profiles').insert({user_id:id,username:auth.user.user_metadata.username,avatar_theme:'tva'}).select('username,avatar_theme,username_change_history').single();
  if(epoch!==profileEpoch||userId()!==id)return;
  if(!initial.error)data=initial.data;
  else if(initial.error.code==='23505'){const fresh=await client.from('mif_profiles').select('username,avatar_theme,username_change_history').eq('user_id',id).maybeSingle();data=fresh.data;error=fresh.error;}
  else error=initial.error;
 }
 if(epoch!==profileEpoch||userId()!==id)return;
 if(error){profileStatus('Profilo non disponibile. Riprova dopo aver aggiornato la pagina.');return}
 if(data)startSocial(client,auth.user);
 savedName=data?.username||'';profileExists=!!data;nameHistory=data?.username_change_history??[];$('profile-name').value=savedName;profileReady=true;refreshNameEditor();baseTheme=Object.hasOwn(avatarThemes,data?.avatar_theme)&&data.avatar_theme!=='tiktok'?data.avatar_theme:'tva';let request=null;try{request=await readTikTok(id)}catch{$('tiktok-message').textContent='Verifica TikTok momentaneamente non disponibile.';}if(epoch!==profileEpoch||id!==userId())return;tiktokState(request);const theme=tiktokClaimed&&auth.user.user_metadata?.[tiktokActiveKey]===true?'tiktok':baseTheme;setTheme(theme);try{equipped=await readEquipped(client,id)}catch{equipped={};}if(epoch!==profileEpoch||id!==userId())return;confirmAvatar(theme);$('avatar-picker').disabled=false;$('profile-save').disabled=false;void checkUnlockNotices();void refreshSitePass();
 if(backupEnabled){$('backup-panel').hidden=false;refreshLocalStats();$('backup-save').disabled=backupBusy;$('backup-download').disabled=backupBusy;$('backup-merge').disabled=backupBusy;await refreshCloudStatus(id,epoch);}
 }catch{if(epoch===profileEpoch)profileStatus('Impossibile caricare il profilo.')}
}
function startAccountData(){hideAccountData();const id=userId(),epoch=profileEpoch;if(!id)return;$('profile-editor').hidden=false;$('profile-editor').open=false;renderWardrobe();profileStatus('Caricamento…');setTimeout(()=>{if(epoch!==profileEpoch||id!==userId())return;profileStatus('');loadAccountData(id,epoch)},0)}
let savedName='',profileExists=false,nameHistory=[],nameBusy=false,avatarBusy=false;
const cooldownMs=30*24*60*60*1000;
const recentNameChanges=()=>Array.isArray(nameHistory)?nameHistory.map(Date.parse).filter(t=>Number.isFinite(t)&&t>Date.now()-cooldownMs).sort((a,b)=>a-b):[];
const remainingNameChanges=()=>Math.max(0,5-recentNameChanges().length);
const nextNameDate=()=>remainingNameChanges()===0?recentNameChanges()[0]+cooldownMs:0;
const nextNameText=()=>new Date(nextNameDate()).toLocaleString('it-IT',{dateStyle:'long',timeStyle:'short'});
function resetNameEditor(){savedName='';profileExists=false;nameHistory=[];nameBusy=false;avatarBusy=false;$('name-editor').hidden=true;$('edit-name').disabled=true;$('edit-name').setAttribute('aria-expanded','false');$('name-status').textContent='';}
function refreshNameEditor(){const locked=nextNameDate()>Date.now();$('edit-name').disabled=!profileReady||nameBusy||avatarBusy;$('edit-name').title=locked?'Prossima modifica: '+nextNameText():'Modifica nome utente · '+remainingNameChanges()+'/5 disponibili';$('name-limit').textContent=locked?'0/5 modifiche disponibili. Prossima modifica dal '+nextNameText()+'.':remainingNameChanges()+'/5 modifiche disponibili negli ultimi 30 giorni.';$('profile-name').disabled=locked||nameBusy||avatarBusy;$('save-name').disabled=locked||nameBusy||avatarBusy;$('cancel-name').disabled=nameBusy;}
function closeNameEditor(){$('name-editor').hidden=true;$('edit-name').setAttribute('aria-expanded','false');$('profile-name').value=savedName;}
$('edit-name').onclick=()=>{if(!profileReady||nameBusy||avatarBusy)return;if(!$('name-editor').hidden){closeNameEditor();return;}$('profile-name').value=savedName;$('name-status').textContent='';$('name-editor').hidden=false;$('edit-name').setAttribute('aria-expanded','true');refreshNameEditor();if(!$('profile-name').disabled)$('profile-name').focus();};
$('cancel-name').onclick=closeNameEditor;
$('profile-name').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(!$('save-name').disabled)$('save-name').click();}if(e.key==='Escape'&&!nameBusy)closeNameEditor();});
async function latestName(id,epoch){const {data,error}=await client.from('mif_profiles').select('username,username_change_history').eq('user_id',id).maybeSingle();if(epoch!==profileEpoch||id!==userId()||error||!data)return false;profileExists=true;savedName=data.username;nameHistory=data.username_change_history;profileDisplay(savedName);return true;}
$('save-name').onclick=async()=>{const id=userId(),epoch=profileEpoch,name=$('profile-name').value.trim();if(!id||!profileReady||nameBusy||avatarBusy)return;if(!validName(name)){$('name-status').textContent=usernameMessage('INVALID_USERNAME');return;}if(name===savedName&&profileExists){closeNameEditor();return;}if(nextNameDate()>Date.now()){refreshNameEditor();return;}nameBusy=true;refreshNameEditor();$('profile-save').disabled=true;try{
 const query=profileExists?client.from('mif_profiles').update({username:name,updated_at:new Date().toISOString()}).eq('user_id',id):client.from('mif_profiles').insert({user_id:id,username:name,avatar_theme:baseTheme});
 const {data,error}=await query.select('username,username_change_history').single();
 if(epoch!==profileEpoch||id!==userId())return;
 if(error){if(error.message?.includes('USERNAME_MODERATION')){$('name-status').textContent=usernameMessage('USERNAME_MODERATION');return;}if(error.message?.includes('INVALID_USERNAME')){$('name-status').textContent=usernameMessage('INVALID_USERNAME');return;}if(error.message?.includes('MIF_USERNAME_COOLDOWN')){await latestName(id,epoch);if(epoch!==profileEpoch||id!==userId())return;$('name-status').textContent='Limite di modifica raggiunto.';}else if(error.code==='23505'){$('name-status').textContent='Nome utente già utilizzato. Scegline un altro.';await latestName(id,epoch);}else{$('name-status').textContent='Modifica non riuscita. Riprova.';}return;}
 savedName=data.username;nameHistory=data.username_change_history;profileExists=true;profileDisplay(savedName);closeNameEditor();$('name-status').textContent='Nome salvato. '+remainingNameChanges()+'/5 modifiche disponibili.'+(remainingNameChanges()===0?' Prossima modifica dal '+nextNameText()+'.':'');
 }catch{if(epoch===profileEpoch)$('name-status').textContent='Modifica non riuscita. Riprova.';}finally{if(epoch===profileEpoch&&id===userId()){nameBusy=false;refreshNameEditor();$('profile-save').disabled=false;}}};
$('profile-save').onclick=async()=>{const id=userId(),epoch=profileEpoch,theme=selectedTheme();if(!id||!profileReady||nameBusy||avatarBusy||cosmeticBusy||tiktokBusy||(theme==='tiktok'&&!tiktokClaimed)){setTheme(confirmedBase);if(id&&profileReady&&!avatarBusy)profileStatus('Operazione in corso o avatar non disponibile. Riprova.');return;}if(!profileExists&&!validName(savedName)){setTheme(confirmedBase);profileStatus('Imposta prima il nome con la matitina.');return;}if(theme===confirmedBase&&!equipped.avatar){profileStatus('Avatar già equipaggiato.');return true;}avatarBusy=true;passRequest++;refreshNameEditor();$('avatar-picker').disabled=true;$('profile-save').disabled=true;profileDisplay(savedName,theme);renderAccountNav(true,theme);profileStatus('Salvataggio avatar…');try{const avatar=theme==='tiktok'?baseTheme:theme;const query=profileExists?client.from('mif_profiles').update({avatar_theme:avatar,updated_at:new Date().toISOString()}).eq('user_id',id):client.from('mif_profiles').insert({user_id:id,username:savedName,avatar_theme:avatar});const {data,error}=await query.select('username,username_change_history').single();if(epoch!==profileEpoch||id!==userId())return;if(error){profileStatus(error.code==='23505'?'Nome già utilizzato: scegli un altro nome.':'Salvataggio non riuscito.');return;}profileExists=true;savedName=data.username;nameHistory=data.username_change_history;if(theme!=='tiktok')baseTheme=theme;if((session?.user?.user_metadata?.[tiktokActiveKey]===true)!==(theme==='tiktok')){const {error:metadataError}=await client.auth.updateUser({data:{[tiktokActiveKey]:theme==='tiktok'}});if(epoch!==profileEpoch||id!==userId())return;if(metadataError){profileStatus('Avatar salvato parzialmente. Riprova.');return;}}await writeEquipped(client,id,'avatar',null);if(epoch!==profileEpoch||id!==userId())return;delete equipped.avatar;confirmAvatar(theme);if(passStateView)renderSitePass(passStateView);else{renderPassAvatars();renderWardrobe();}profileStatus('Avatar equipaggiato!');return true;}catch{if(epoch===profileEpoch)profileStatus('Salvataggio non riuscito.');}finally{if(epoch===profileEpoch&&id===userId()){avatarBusy=false;confirmAvatar(confirmedBase);renderPassAvatars();refreshNameEditor();$('avatar-picker').disabled=false;$('profile-save').disabled=false;}}};
// Notification acknowledgement is not an entitlement; approved rewards are checked separately.
const unlockRewards={tiktok:{title:'Ambasciatore TikTok',description:'La verifica del tuo follow è stata approvata. Il medaglione della community è ora nella tua collezione.',color:'#54f3ed'}};
let unlockSeen=new Set(),unlockChecking=false,unlockCurrent=null,unlockEquipping=false,unlockGeneration=0;
const unlockDialog=$('avatar-unlock-dialog');
function resetUnlockNotice(){
 unlockGeneration++;unlockSeen=new Set();unlockChecking=false;unlockCurrent=null;unlockEquipping=false;
 if(unlockDialog.open)unlockDialog.close();
 $('avatar-unlock-status').textContent='';$('avatar-unlock-equip').disabled=false;$('avatar-unlock-later').disabled=false;$('avatar-unlock-close').disabled=false;
}
function rewardEligible(key){return key==='tiktok'&&tiktokClaimed&&profileReady;}
function dismissUnlockNotice(){if(unlockEquipping)return;if(unlockDialog.open)unlockDialog.close();unlockCurrent=null;}
function renderUnlockNotice(key,id){
 const reward=unlockRewards[key];if(!reward||!rewardEligible(key)||id!==userId()||unlockDialog.open)return false;
 unlockCurrent={key,id,generation:unlockGeneration};unlockDialog.style.setProperty('--unlock-color',reward.color);
 $('avatar-unlock-image').src=avatarPath(key);$('avatar-unlock-name').textContent=reward.title;$('avatar-unlock-desc').textContent=reward.description;
 $('avatar-unlock-status').textContent='';$('avatar-unlock-equip').disabled=false;$('avatar-unlock-later').disabled=false;$('avatar-unlock-close').disabled=false;
 unlockDialog.showModal();return true;
}
async function checkUnlockNotices(){
 const id=userId(),epoch=profileEpoch,generation=unlockGeneration;if(!id||!profileReady||!profileExists||document.hidden||recovering||unlockChecking||unlockDialog.open||nameBusy||avatarBusy||typeof unlockDialog.showModal!=='function')return;
 const key=Object.keys(unlockRewards).find(k=>rewardEligible(k)&&!unlockSeen.has(k));if(!key)return;
 unlockChecking=true;
 try{
  const {error}=await client.from('mif_avatar_unlock_notices').insert({user_id:id,avatar_key:key});
  if(epoch!==profileEpoch||id!==userId()||generation!==unlockGeneration)return;
  if(error){if(error.code==='23505')unlockSeen.add(key);return;}
  unlockSeen.add(key);renderUnlockNotice(key,id);
 }catch{}finally{if(generation===unlockGeneration)unlockChecking=false;}
}
$('avatar-unlock-later').onclick=dismissUnlockNotice;$('avatar-unlock-close').onclick=dismissUnlockNotice;
unlockDialog.addEventListener('cancel',e=>{e.preventDefault();dismissUnlockNotice();});
$('avatar-unlock-equip').onclick=async()=>{
 const current=unlockCurrent;if(!current||current.id!==userId()||current.generation!==unlockGeneration||!rewardEligible(current.key)||unlockEquipping)return;
 unlockEquipping=true;$('avatar-unlock-equip').disabled=true;$('avatar-unlock-later').disabled=true;$('avatar-unlock-close').disabled=true;$('avatar-unlock-status').textContent='Equipaggiamento in corso…';
 const previous=selectedTheme();
 try{
  const verification=await readTikTok(current.id);
  if(current.generation!==unlockGeneration||current.id!==userId())return;
  tiktokState(verification);
  if(!rewardEligible(current.key)){$('avatar-unlock-status').textContent='Questo avatar non è più disponibile.';return;}
  setTheme(current.key);
  const ok=await $('profile-save').onclick();
  if(current.generation!==unlockGeneration||current.id!==userId())return;
  if(ok===true){unlockEquipping=false;dismissUnlockNotice();return;}
  setTheme(previous);profileDisplay(savedName,selectedTheme());$('avatar-unlock-status').textContent='Salvataggio non riuscito. Riprova o seleziona l’avatar nella collezione.';
 }catch{if(current.generation===unlockGeneration&&current.id===userId()){$('avatar-unlock-status').textContent='Impossibile verificare lo sblocco. Riprova.';}}
 finally{if(current.generation===unlockGeneration){unlockEquipping=false;$('avatar-unlock-equip').disabled=false;$('avatar-unlock-later').disabled=false;$('avatar-unlock-close').disabled=false;}}
};
async function refreshAvatarUnlocks(){
 const id=userId(),epoch=profileEpoch;if(!id||!profileReady||recovering||document.hidden||tiktokBusy||nameBusy||avatarBusy||unlockEquipping)return;
 tiktokBusy=true;
 try{const request=await readTikTok(id);if(epoch!==profileEpoch||id!==userId())return;tiktokState(request);}
 catch{}finally{if(epoch===profileEpoch&&id===userId()){tiktokBusy=false;tiktokState(tiktokRequest);void checkUnlockNotices();}}
}
window.addEventListener('pageshow',refreshAvatarUnlocks);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refreshAvatarUnlocks()});
window.addEventListener('focus',refreshAvatarUnlocks);
setInterval(refreshAvatarUnlocks,30000);

let passRequest=0,passStateView=null,passChapter=null,equipped={},cosmeticBusy=false,confirmedBase='tva',wardrobeCategory='avatar';
const rewardNames={title:'Titolo',frame:'Cornice',background:'Sfondo profilo',effect:'Effetto profilo',icon:'Icona',medal:'Medaglia',avatar:'Avatar esclusivo',game:'Modalità Gioca'};
const rewardMarks={title:'✦',frame:'◉',background:'▧',effect:'✧',icon:'◆',medal:'✪',avatar:'♙'};
function resetSitePass(){
 passRequest++;passStateView=null;passChapter=null;wardrobeCategory='avatar';equipped={};cosmeticBusy=false;confirmedBase='tva';$('pass-equipped').replaceChildren();$('pass-avatar-grid').querySelectorAll('[data-pass-avatar]').forEach(n=>n.remove());$('pass-avatar-grid').classList.remove('has-pass-avatar');$('avatar-cosmetic-status').textContent='';$('equipped-title').textContent='';$('equipped-title').hidden=true;paintProfileEffect($('avatar-initial'),null);$('equipped-emblems').replaceChildren();$('cosmetic-status').textContent='';paintProfileBackground($('profile-cosmetic-head'),null);
 $('personal-rank').textContent='—';$('personal-level').textContent='—';$('personal-xp-progress').value=0;$('personal-xp-text').textContent='Caricamento esperienza…';$('pass-today').textContent='—';$('pass-total-xp').textContent='—';$('pass-bonus-xp').textContent='—';$('pass-level-range').textContent='Caricamento…';$('pass-xp-fraction').textContent='—';$('pass-chapter-number').textContent='CAPITOLO —';$('pass-chapter-range').textContent='';$('pass-chapter-dots').replaceChildren();$('hero-pass').style.removeProperty('--chapter-color');$('pass-grid').replaceChildren();$('pass-chapters').replaceChildren();$('pass-chapter-title').textContent='';$('pass-collection').replaceChildren();$('pass-preview').replaceChildren();$('pass-unlocked-count').textContent='—';$('pass-chapter-progress').textContent='—';
 const avatar=$('avatar-initial');avatar.removeAttribute('data-pass-tier');avatar.removeAttribute('data-pass-custom-frame');avatar.style.removeProperty('--pass-frame');avatar.style.removeProperty('--pass-effect');$('hero-pass').style.removeProperty('--pass-background');
}
// Inline vector UI previews, not final assets for unreleased avatar rewards.
let passArtSerial=0;
const iconAtlasUrl='/account/insignia/icons-atlas.webp?v=1';
let iconAtlasReady;
function loadIconAtlas(){if(!iconAtlasReady)iconAtlasReady=new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(true);img.onerror=()=>resolve(false);img.src=iconAtlasUrl;});return iconAtlasReady;}
const shapes={
 frame:'<circle cx="60" cy="58" r="44" fill="#111827" stroke="url(#G)" stroke-width="7"/><circle cx="60" cy="58" r="35" fill="none" stroke="#fff" stroke-opacity=".4" stroke-dasharray="3 5"/><path d="M60 27 68 45 87 52 68 60 60 82 52 60 33 52 52 45Z" fill="url(#G)" opacity=".8"/><path d="M49 10 60 4 71 10 60 19Z M49 106 60 97 71 106 60 112Z" fill="#fff5ce"/>',
 background:'<rect x="12" y="23" width="96" height="72" rx="9" fill="#101825" stroke="url(#G)" stroke-width="2"/><path d="M15 88 42 46 61 74 79 37 105 85V91H15Z" fill="url(#G)" opacity=".8"/><circle cx="83" cy="38" r="10" fill="#fff" opacity=".8"/><path d="M15 34h90M15 44h90" stroke="#fff" opacity=".12"/><path d="M22 84h76" stroke="#fff" opacity=".5"/>',
 effect:'<circle cx="60" cy="57" r="37" fill="none" stroke="url(#G)" stroke-width="3" stroke-dasharray="36 9 5 10"/><circle cx="60" cy="57" r="24" fill="url(#G)" opacity=".25"/><path d="M60 19 68 46 94 57 68 66 60 95 52 66 26 57 52 46Z" fill="url(#G)" stroke="#fff" stroke-opacity=".6"/><path d="M25 14v20m-10-10h20M94 82v20m-10-10h20" stroke="#fff" stroke-width="2"/>',
 icon:'<path d="M60 13 95 35 95 75 60 97 25 75 25 35Z" fill="url(#G)" stroke="#fff" stroke-opacity=".55" stroke-width="2"/><path d="M60 27 78 52 60 81 42 52Z" fill="#131b2b" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><path d="M60 27v54M42 52h36" stroke="#fff" stroke-opacity=".6"/>',
 medal:'<path d="M38 8h19l14 35-17 10ZM65 8h19L67 53 51 43Z" fill="url(#G)" stroke="#fff" stroke-opacity=".35"/><circle cx="60" cy="68" r="35" fill="#131b2b" stroke="url(#G)" stroke-width="6"/><circle cx="60" cy="68" r="26" fill="url(#G)" opacity=".5"/><path d="M60 44 67 60 85 61 71 73 76 90 60 80 44 90 49 73 35 61 53 60Z" fill="#fff4c4"/>',
 avatar:'<circle cx="60" cy="59" r="45" fill="#151d2b" stroke="url(#G)" stroke-width="4"/><path d="M35 90 38 76 47 69 44 59 44 40 60 28 76 40 76 59 73 69 82 76 85 90Z" fill="url(#G)" stroke="#fff" stroke-opacity=".45"/><path d="m47 47 13 5 13-5-4 12h-18Z" fill="#171c26"/><path d="M60 74 65 82 60 90 55 82Z" fill="#fff"/><path d="M20 59h9M91 59h9" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>',
 game:'<path d="M39 37h42c10 0 15 9 20 24 6 18-3 27-16 17L72 66H48L35 78c-13 10-22 1-16-17 5-15 10-24 20-24Z" fill="url(#G)" stroke="#d7e2ee" stroke-width="2"/><path d="M37 47v18M28 56h18" stroke="#101827" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="51" r="4" fill="#101827"/><circle cx="91" cy="62" r="4" fill="#101827"/>'
};
const profileBackgroundLevels=new Set([8,28,35,45,65,75,85,95,100]);
function backgroundImage(r){return r&&r.type==='background'&&profileBackgroundLevels.has(r.level)?'/account/backgrounds/background-'+r.level+'.webp?v=1':null;}
function paintProfileBackground(node,r){
 const url=backgroundImage(r);
 if(url){node.setAttribute('data-pass-background',String(r.level));node.style.setProperty('--profile-background-image','url("'+url+'")');node.style.setProperty('--equipped-bg',r.color);}
 else{node.removeAttribute('data-pass-background');node.style.removeProperty('--profile-background-image');node.style.removeProperty('--equipped-bg');}
}
function rewardArt(r){
 if(r.type==='title'){const label=document.createElement('strong');label.className='pass-title-text';label.style.setProperty('--reward-color',r.color);label.textContent=r.name;return label;}
 const id='passg'+(++passArtSerial),art=document.createElement('span');art.className='pass-art';art.setAttribute('aria-hidden','true');
 const color=r.type==='game'?'#9caec2':r.color;
 art.style.setProperty('--reward-color',color);
 if(r.type==='game'){
  art.classList.add('pass-game-art');
  art.innerHTML='<svg viewBox="0 0 120 116" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="'+id+'G"><stop stop-color="#f8fafc"/><stop offset=".45" stop-color="'+color+'"/><stop offset="1" stop-color="#334155"/></linearGradient></defs><path d="M37 38h46c9 0 15 7 18 17l7 24c2 8-7 14-14 9L78 74H42L26 88c-7 5-16-1-14-9l7-24c3-10 9-17 18-17Z" fill="url(#'+id+'G)" stroke="#fff" stroke-opacity=".65" stroke-width="2"/><path d="M38 52v18m-9-9h18M80 57h.1M91 68h.1" stroke="#142033" stroke-width="6" stroke-linecap="round"/><circle cx="80" cy="57" r="3" fill="#142033"/><circle cx="91" cy="68" r="3" fill="#142033"/></svg>';
  return art;
 }
 if(backgroundImage(r)){const img=document.createElement('img');img.src=backgroundImage(r);img.alt='';img.width=552;img.height=308;img.decoding='async';img.loading='lazy';art.classList.add('pass-background-art');img.addEventListener('error',()=>{art.classList.remove('pass-background-art');art.innerHTML='<svg viewBox="0 0 120 116" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="'+id+'G"><stop stop-color="#f8fafc"/><stop offset=".5" stop-color="'+color+'"/><stop offset="1" stop-color="#334155"/></linearGradient></defs>'+shapes.background.replaceAll('#G','#'+id+'G')+'</svg>';},{once:true});art.append(img);return art;}
 if(r.type==='effect'){const fx=effectMarkup(r.level,true);if(fx){art.classList.add('pass-effect-art');art.innerHTML=fx;return art;}}
 if(r.type==='icon'&&illustratedIconLevels.has(r.level)){const img=document.createElement('img');img.src='/account/insignia/icon-'+r.level+'.webp?v=1';img.alt='';img.width=192;img.height=192;img.decoding='async';art.classList.add('pass-insignia-art','pass-icon-art');img.addEventListener('error',()=>{art.innerHTML=insigniaArt(r,id);},{once:true});art.append(img);return art;}
 if(r.type==='icon'&&atlasIconLevels.has(r.level)){const n=atlasIconLevels.get(r.level);art.classList.add('pass-insignia-art','pass-icon-art');art.innerHTML=insigniaArt(r,id);loadIconAtlas().then(ok=>{if(!ok)return;const glyph=document.createElement('span');glyph.className='pass-icon-sprite';glyph.style.backgroundPosition=((n%4)*100/3)+'% '+(Math.floor(n/4)*20)+'%';art.replaceChildren(glyph);});return art;}
 if(r.type==='icon'||r.type==='medal'){if(r.type==='icon')art.classList.add('pass-icon-art');const insignia=insigniaArt(r,id);if(insignia){art.innerHTML=insignia;art.classList.add('pass-insignia-art');return art;}}
 if(r.type==='avatar'){const img=document.createElement('img');img.src='/account/avatars/pass-'+r.level+'.webp?v=2';img.alt='';img.width=120;img.height=120;art.append(img);return art;}
 art.innerHTML='<svg viewBox="0 0 120 116" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="'+id+'" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f8fafc"/><stop offset=".35" stop-color="'+color+'"/><stop offset="1" stop-color="#334155"/></linearGradient></defs>'+shapes[r.type].replaceAll('#G','#'+id)+'</svg>';
 return art;
}
function equippedReward(slot){return [...COSMETIC_REWARDS,...OBJECTIVE_MEDALS].find(r=>r.type===slot&&r.level===equipped[slot]&&(r.extra?passStateView?.extraRewardIds?.includes(r.level):(!passStateView||r.level<=passStateView.level)))||null;}
function updateAvatarCounts(){const available=(tiktokClaimed?7:6)+(passStateView?COSMETIC_REWARDS.filter(r=>r.type==='avatar'&&r.level<=passStateView.level).length:0);const total=11+COSMETIC_REWARDS.filter(r=>r.type==='avatar').length;$('avatar-total-count').textContent=available+'/'+total;$('avatar-basic-count').textContent=available+'/'+total+' disponibili';}
function renderPassAvatars(){
 const grid=$('pass-avatar-grid');grid.querySelectorAll('[data-pass-avatar]').forEach(n=>n.remove());
 grid.classList.toggle('has-pass-avatar',!!equippedReward('avatar')&&!!passStateView);for(const r of grid.querySelectorAll('input[name="avatar-theme"]')){const active=r.value===confirmedBase&&!equipped.avatar&&!r.disabled;r.closest('.avatar-choice')?.classList.toggle('avatar-equipped',active);const note=r.parentElement.querySelector('.avatar-base-status');if(note)note.textContent=active?'Equipaggiato':'Disponibile';}
 for(const r of COSMETIC_REWARDS.filter(r=>r.type==='avatar')){
  const open=!!passStateView&&r.level<=passStateView.level,active=open&&equipped.avatar===r.level;
  const card=document.createElement(open?'button':'div');card.dataset.passAvatar=String(r.level);
  card.className=open?'avatar-collection-pass avatar-available'+(active?' avatar-equipped':''):'avatar-locked avatar-collection-pass';
  card.style.setProperty('--avatar-color',r.color);
  if(open){card.type='button';card.setAttribute('aria-pressed',String(active));card.disabled=avatarBusy||cosmeticBusy||!profileReady;card.onclick=()=>equipCosmetic(r,active,true);}
  else{const lock=document.createElement('span');lock.className='avatar-lock';lock.textContent='🔒';lock.setAttribute('aria-hidden','true');card.append(lock);}
  const img=document.createElement('img');img.src='/account/avatars/pass-'+r.level+'.webp?v=2';img.alt='';img.width=88;img.height=88;img.decoding='async';
  const title=document.createElement('strong');title.textContent=r.name;
  const note=document.createElement('small');note.textContent=active?'Equipaggiato':open?'Disponibile · LV '+r.level:passStateView?'Raggiungi il livello '+r.level+' · '+THRESHOLDS[r.level-1].toLocaleString('it-IT')+' XP':'Livello '+r.level+' · verifica in corso';
  card.append(img,title,note);grid.append(card);
 }
 updateAvatarCounts();
}
function applyCosmetics(){
 const title=equippedReward('title'),frame=equippedReward('frame'),bg=equippedReward('background'),effect=equippedReward('effect'),avatar=equippedReward('avatar'),medal=equippedReward('medal'),icon=equippedReward('icon');
 const head=$('profile-cosmetic-head'),face=$('avatar-initial'),label=$('equipped-title');
 label.textContent=title?.name||'';label.style.setProperty('--title-color',title?.color||'#e5b86b');label.hidden=!title;
 paintProfileBackground(head,bg);
 face.toggleAttribute('data-pass-custom-frame',!!frame);paintProfileEffect(face,effect);
 if(frame)face.style.setProperty('--pass-frame',frame.color);else face.style.removeProperty('--pass-frame');

 const emblems=$('equipped-emblems');emblems.replaceChildren();for(const r of [icon,medal].filter(Boolean)){const badge=document.createElement('span');badge.className='equipped-emblem';badge.title=r.name;badge.setAttribute('role','img');badge.setAttribute('aria-label',r.name);badge.style.setProperty('--emblem-color',r.color);badge.append(rewardArt(r));emblems.append(badge);}
 confirmAvatar(confirmedBase);renderPassAvatars();
 renderWardrobe();
}
const wardrobeLabels={avatar:'Avatar',title:'Titoli',frame:'Cornici',background:'Sfondi',effect:'Effetti',icon:'Icone',medal:'Medaglie e obiettivi'};
const wardrobeSymbols={"avatar":"<circle cx=\"12\" cy=\"8\" r=\"3.5\"/><path d=\"M5 21v-2a7 7 0 0 1 14 0v2\"/>","title":"<path d=\"M4 5h16M12 5v14M8 19h8M4 5v4m16-4v4\"/>","frame":"<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/>","background":"<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><circle cx=\"8\" cy=\"8\" r=\"1.5\"/><path d=\"m3 17 6-6 4 4 3-3 5 5\"/>","effect":"<path d=\"m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5zM19 3v4m-2-2h4\"/>","icon":"<path d=\"m12 3 8 4v6c0 4-4 7-8 9-4-2-8-5-8-9V7z\"/><path d=\"m12 8 1.4 2.6 3 .4-2.2 2.1.5 3-2.7-1.4-2.7 1.4.5-3-2.2-2.1 3-.4z\"/>","medal":"<circle cx=\"12\" cy=\"15\" r=\"6\"/><path d=\"m7 10-3-7h5l3 5 3-5h5l-3 7\"/><path d=\"m12 12 1 2 2 .3-1.5 1.5.4 2.2-1.9-1-1.9 1 .4-2.2L9 14.3l2-.3z\"/>"};
function wardrobeSymbol(slot){const node=document.createElement('span');node.className='wardrobe-category-symbol';node.setAttribute('aria-hidden','true');node.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(wardrobeSymbols[slot]||'')+'</svg>';return node;}
function wardrobeRewards(slot){return [...COSMETIC_REWARDS,...OBJECTIVE_MEDALS].filter(r=>r.type===slot).sort((a,b)=>a.level-b.level);}
function wardrobeUnlocked(r){return !!passStateView&&r.available&&(r.extra?passStateView.extraRewardIds?.includes(r.level)===true:r.level<=passStateView.level);}
function selectWardrobeCategory(slot){
 if(!Object.hasOwn(wardrobeLabels,slot))return;
 wardrobeCategory=slot;renderWardrobe();
}
function renderWardrobe(){
 $('profile-editor').dataset.wardrobeActive=wardrobeCategory;
 const container=$('pass-equipped');container.replaceChildren();
 for(const slot of Object.keys(wardrobeLabels)){
  const r=equippedReward(slot),item=document.createElement('button'),label=document.createElement('small'),name=document.createElement('strong');
  item.type='button';item.className='pass-slot wardrobe-category'+(wardrobeCategory===slot?' is-selected':'');item.dataset.wardrobeCategory=slot;
  item.setAttribute('aria-pressed',String(wardrobeCategory===slot));item.setAttribute('aria-controls',slot==='avatar'?'wardrobe-avatar-panel':'wardrobe-cosmetic-panel');
  label.textContent=wardrobeLabels[slot];label.prepend(wardrobeSymbol(slot));item.append(label);
  if(slot==='avatar'&&!r){const img=document.createElement('img');img.className='wardrobe-current-avatar';img.src=avatarPath(confirmedBase);img.width=64;img.height=64;img.alt='';item.append(img);name.textContent=avatarThemes[confirmedBase]?.label||'TVA';}
  else if(r){item.style.setProperty('--reward-color',r.color);if(r.type==='title'){name.classList.add('pass-title-text');}else item.append(rewardArt(r));name.textContent=r.name;}
  else{const placeholder=document.createElement('span');placeholder.className='wardrobe-empty-mark';placeholder.append(wardrobeSymbol(slot));placeholder.setAttribute('aria-hidden','true');item.append(placeholder);name.textContent=slot==='medal'?'La tua collezione':'Predefinito';}
  item.append(name);const count=document.createElement('small');count.className='wardrobe-category-count';
  if(slot==='avatar')count.textContent=$('avatar-basic-count').textContent;
  else if(slot==='medal')count.textContent=medalCollectionCount();
  else{const all=wardrobeRewards(slot);count.textContent=all.filter(wardrobeUnlocked).length+'/'+all.length+' disponibili';}
  item.append(count);item.onclick=()=>selectWardrobeCategory(slot);container.append(item);
 }
 $('wardrobe-avatar-panel').hidden=wardrobeCategory!=='avatar';
 $('wardrobe-milestones-panel').hidden=true;
 $('wardrobe-medal-hint').hidden=wardrobeCategory!=='medal';
 $('wardrobe-cosmetic-panel').hidden=wardrobeCategory==='avatar';
 if(!$('wardrobe-cosmetic-panel').hidden)renderWardrobeCollection();
}
function medalCollectionCount(){const all=wardrobeRewards('medal');return all.filter(wardrobeUnlocked).length+'/'+all.length+' ottenute';}
function refreshMedalCount(){const tile=$('pass-equipped').querySelector('[data-wardrobe-category="medal"] .wardrobe-category-count');if(tile)tile.textContent=medalCollectionCount();if(wardrobeCategory==='medal')$('pass-unlocked-count').textContent=medalCollectionCount();}
function renderWardrobeCollection(){
 const slot=wardrobeCategory,collection=$('pass-collection');collection.replaceChildren();
 const all=wardrobeRewards(slot),available=all.filter(wardrobeUnlocked);
 $('wardrobe-collection-heading').textContent=wardrobeLabels[slot];$('pass-unlocked-count').textContent=slot==='medal'?medalCollectionCount():available.length+'/'+all.length+' disponibili';
 for(const r of [...available,...all.filter(r=>!wardrobeUnlocked(r))]){
  const open=wardrobeUnlocked(r),active=open&&equipped[slot]===r.level;
  const item=document.createElement('article');item.className='wardrobe-reward'+(!open?' is-locked':'')+(active?' is-equipped':'');item.style.setProperty('--reward-color',r.color);
  const art=document.createElement('div');art.className='wardrobe-reward-art';
  if(r.type==='title'){const title=document.createElement('strong');title.className='pass-title-text';title.textContent=r.name;art.append(title);}
  else art.append(rewardArt(r));
  if(!open){const lock=document.createElement('span');lock.className='wardrobe-lock';lock.textContent='🔒';lock.setAttribute('aria-label','Bloccato');item.append(lock);}
  item.append(art);
  if(r.type!=='title'){const label=document.createElement('strong');label.textContent=r.name;item.append(label);}
  const note=document.createElement('small');note.className='wardrobe-requirement';note.textContent=active?'Equipaggiato':r.extra?(open?'Ottenuta · +'+r.bonusXP+' XP':r.requirement+' · +'+r.bonusXP+' XP'):open?'Disponibile · LV '+r.level:'Raggiungi il livello '+r.level+' · '+THRESHOLDS[r.level-1].toLocaleString('it-IT')+' XP';item.append(note);
  if(slot==='medal'){const source=document.createElement('small');source.className='wardrobe-medal-source';source.textContent=r.extra?'Obiettivo TVA':'Community Pass';item.append(source);}
  if(open){const button=document.createElement('button');button.type='button';button.className='secondary wardrobe-equip';button.textContent=active?'Rimuovi':'Equipaggia';button.disabled=cosmeticBusy||!profileReady;button.onclick=()=>equipCosmetic(r,active,true);item.append(button);}
  collection.append(item);
 }
}

async function equipCosmetic(r,remove=false,fromWardrobe=false){
 const id=userId(),epoch=profileEpoch;if(!id||!profileReady||!passStateView||cosmeticBusy||avatarBusy||nameBusy||!wardrobeUnlocked(r))return;
 cosmeticBusy=true;passRequest++;$('cosmetic-status').textContent='Salvataggio…';if(r.type==='avatar')$('avatar-cosmetic-status').textContent='Salvataggio avatar…';
 try{await writeEquipped(client,id,r.type,remove?null:r.level);if(epoch!==profileEpoch||id!==userId())return;if(remove)delete equipped[r.type];else equipped[r.type]=r.level;cosmeticBusy=false;const wasFinal=$('pass-preview').classList.contains('pass-preview-final');applyCosmetics();if(wasFinal&&(r.level===100||fromWardrobe))previewFinalBundle();else if(!fromWardrobe&&!r.extra)previewReward(r);else{const level=Number($('pass-grid').querySelector('.pass-card-pick[aria-pressed="true"]')?.dataset.level);const current=REWARDS.find(x=>x.level===level);if(current)previewReward(current);}$('cosmetic-status').textContent=remove?'Ricompensa rimossa.':'Ricompensa equipaggiata!';if(r.type==='avatar')$('avatar-cosmetic-status').textContent=remove?'Avatar del Pass rimosso.':'Avatar equipaggiato!';}
 catch{if(epoch===profileEpoch&&id===userId()){$('cosmetic-status').textContent='Salvataggio non riuscito. Riprova.';if(r.type==='avatar')$('avatar-cosmetic-status').textContent='Salvataggio non riuscito. Riprova.';}}finally{if(epoch===profileEpoch&&id===userId())cosmeticBusy=false;}
}

function finalRewardTiles(compact=false){
 const tiles=document.createElement('div');tiles.className='pass-final-tiles'+(compact?' is-compact':'');
 for(const r of BONUS_REWARDS){
  const tile=document.createElement('div');tile.className='pass-final-tile'+(r.type==='title'?' pass-final-title':'');
  tile.style.setProperty('--reward-color',r.color);tile.title=r.name;
  const category=document.createElement('small');category.className='pass-final-category';category.textContent=rewardNames[r.type];
  const label=document.createElement('span');label.className='pass-final-name'+(r.type==='title'?' pass-title-text':'');label.textContent=r.name;
  if(r.type!=='title')tile.append(rewardArt(r));
  tile.append(category,label);
  if(!compact&&passStateView.level>=r.level&&r.available){
   const action=document.createElement('button');action.type='button';action.className='pass-equip-button';action.textContent=equipped[r.type]===r.level?'Rimuovi':'Equipaggia';action.onclick=()=>equipCosmetic(r,equipped[r.type]===r.level);tile.append(action);
  }
  tiles.append(tile);
 }
 return tiles;
}
function previewFinalBundle(){
 const box=$('pass-preview');box.replaceChildren();box.classList.remove('pass-preview-title','pass-preview-has-background');box.classList.add('pass-preview-final');box.style.setProperty('--preview-color','#ffd36b');
 const kicker=document.createElement('small');kicker.className='pass-preview-kicker';kicker.textContent='LIVELLO 100 · PACCHETTO LEGGENDARIO';
 const name=document.createElement('strong');name.className='pass-final-heading';name.textContent='Leggenda del Multiverso';
 const info=document.createElement('p');info.textContent=passStateView.level>=100?'5 ricompense cosmetiche e il Pacchetto Gioca Leggendario sono sbloccati.':'5 ricompense cosmetiche e il Pacchetto Gioca Leggendario si sbloccano al livello 100 ('+THRESHOLDS[99].toLocaleString('it-IT')+' XP).';
 const game=REWARDS.find(r=>r.type==='game'&&r.level===100),gameTile=document.createElement('div');gameTile.className='pass-final-tile pass-final-game';gameTile.style.setProperty('--reward-color',game?.color||'#60a5fa');
 const gameCategory=document.createElement('small');gameCategory.className='pass-final-category';gameCategory.textContent='MODALITÀ GIOCA';
 const gameName=document.createElement('span');gameName.className='pass-final-name';gameName.textContent=game?.name||'Pacchetto Gioca Leggendario';
 if(game)gameTile.append(rewardArt(game));gameTile.append(gameCategory,gameName);
 if(passStateView.level>=100){const link=document.createElement('a');link.href=bonusHref(100);link.className='pass-equip-button';link.textContent='Apri modalità';gameTile.append(link);}
 const future=document.createElement('small');future.className='pass-final-future';future.textContent=passStateView.level>=100?'Modalità bonus sbloccata nella sezione Gioca.':'La ricompensa include anche una variante speciale di gioco.';
 box.append(kicker,name,info,finalRewardTiles(),gameTile,future);
}
function previewReward(r){
 if(!r||!passStateView)return;
 if(r.level===100&&r.type==='game'){previewFinalBundle();return;}
 const box=$('pass-preview'),available=r.available&&r.level<=passStateView.level;
 box.style.setProperty('--preview-color',r.color);box.replaceChildren();
 box.classList.remove('pass-preview-final');
 box.classList.toggle('pass-preview-has-background',!!backgroundImage(r));
 box.classList.toggle('pass-preview-title',r.type==='title');
 const art=r.type==='title'?null:rewardArt(r),body=document.createElement('div'),kicker=document.createElement('small'),name=document.createElement('strong'),info=document.createElement('p');
 kicker.className='pass-preview-kicker';kicker.textContent='LIVELLO '+r.level+(r.type==='game'?'':' · '+rewardNames[r.type].toUpperCase());name.textContent=r.name;
 if(r.type==='game')info.textContent=available?'Sbloccato · apri Gioca per usare questa modalità bonus.':'Si sblocca al livello '+r.level+' ('+THRESHOLDS[r.level-1].toLocaleString('it-IT')+' XP).';
 else if(!r.available)info.textContent='Concept illustrativo · ricompensa in preparazione.';
 else if(available)info.textContent=equipped[r.type]===r.level?'Equipaggiato sul profilo.':'Sbloccato · Pronto da equipaggiare.';
 else info.textContent='Si sblocca a '+THRESHOLDS[r.level-1].toLocaleString('it-IT')+' XP.';
 body.append(kicker,name,info);
 if(r.type==='frame'||r.type==='effect'||r.type==='background'){
  const demo=document.createElement('div');demo.className='pass-demo pass-demo-'+r.type;demo.style.setProperty('--preview-color',r.color);const img=document.createElement('img');img.src=$('avatar-image').getAttribute('src')||'/account/avatars/tva.webp';img.alt='Esempio medaglione';img.width=48;img.height=48;
  if(r.type==='effect'){const face=document.createElement('span');face.className='mif-effect-demo-face';face.append(img);paintProfileEffect(face,r);demo.append(face);}else demo.append(img);
  const label=document.createElement('span');label.textContent='Anteprima profilo';demo.append(label);
  if(r.type==='background'){paintProfileBackground(demo,r);const sample=document.createElement('small');sample.textContent=$('profile-display').textContent||'Il tuo profilo';label.prepend(sample);}
  body.append(demo);if(r.type==='effect'){const description=document.createElement('p');description.className='pass-effect-description';description.textContent=effectDescription(r.level);body.append(description);}
 }
 if(available&&r.type==='game'){const action=document.createElement('a');action.href=bonusHref(r.level);action.className='pass-equip-button';action.textContent='Apri modalità';body.append(action);}else if(available){const action=document.createElement('button');action.type='button';action.className='pass-equip-button';action.textContent=equipped[r.type]===r.level?'Rimuovi':'Equipaggia';action.onclick=()=>equipCosmetic(r,equipped[r.type]===r.level);body.append(action);}if(r.type==='title'){name.classList.add('pass-title-text');name.style.setProperty('--reward-color',r.color);}if(art)box.append(art);box.append(body);
}
function chapterEdge(index,direction){
 const target=CHAPTERS[index+direction];if(!target)return null;
 const button=document.createElement('button');button.type='button';button.className='pass-chapter-edge';button.setAttribute('aria-label',(direction<0?'Capitolo precedente: ':'Capitolo successivo: ')+target.name);button.title=button.getAttribute('aria-label');
 const arrow=document.createElement('span');arrow.className='pass-edge-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent=direction<0?'‹':'›';
 const label=document.createElement('small');label.textContent=direction<0?'Prima':'Dopo';button.append(arrow,label);
 button.onclick=()=>{passChapter=target.index;renderPassChapter(direction<0?target.rewards.at(-1).level:target.rewards[0].level,true);};
 return button;
}
function renderChapterDots(selected,level){
 const dots=$('pass-chapter-dots');
 if(!dots.children.length){for(const ch of CHAPTERS){const b=document.createElement('button');b.type='button';b.className='pass-chapter-dot';b.dataset.chapter=String(ch.index);b.style.setProperty('--dot-color',ch.color);b.title=ch.name+' · Livelli '+(ch.index*10+1)+'–'+(ch.index*10+10);b.setAttribute('aria-label',b.title);b.onclick=()=>{passChapter=ch.index;renderPassChapter()};dots.append(b);}}
 for(const b of dots.children){const i=Number(b.dataset.chapter);b.setAttribute('aria-pressed',String(i===selected));b.classList.toggle('is-reached',level>=i*10+1);b.classList.toggle('is-complete',level>=i*10+10);}
}
function renderPassChapter(preferredLevel=null,focusSelected=false){
 if(!passStateView)return;
 const state=passStateView,chapter=CHAPTERS[passChapter??state.chapter],grid=$('pass-grid');
 $('pass-chapter-title').textContent=chapter.name;
 $('pass-chapter-number').textContent='CAPITOLO '+(chapter.index+1)+' DI '+CHAPTERS.length;
 $('pass-chapter-range').textContent='Livelli '+(chapter.index*10+1)+'–'+(chapter.index*10+10);
 renderChapterDots(chapter.index,state.level);
 $('pass-chapter-title').style.color=chapter.color;$('hero-pass').style.setProperty('--chapter-color',chapter.color);$('pass-chapter-progress').textContent=chapter.rewards.filter(r=>r.level<=state.level).length+' / 10 livelli raggiunti';
 $('pass-chapters').value=String(chapter.index);$('pass-prev').disabled=chapter.index===0;$('pass-next').disabled=chapter.index===CHAPTERS.length-1;
 grid.replaceChildren();
 const prev=chapterEdge(chapter.index,-1),next=chapterEdge(chapter.index,1);
 grid.style.gridTemplateColumns=[prev?'var(--pass-edge-width)':'','repeat(10,var(--pass-track-card-width))',next?'var(--pass-edge-width)':''].filter(Boolean).join(' ');
 if(prev)grid.append(prev);
 for(const r of chapter.rewards){
  const isFinal=r.level===100,reached=r.level<=state.level,open=reached&&(r.available||isFinal),card=document.createElement('article');card.className='pass-card'+(open?' pass-earned':'')+(r.level===state.level?' pass-current':'') +(!r.available&&!isFinal?' pass-future':'')+(isFinal?' pass-card-final':'');card.style.setProperty('--reward-color',r.color);
  const head=document.createElement('span');head.className='pass-level';head.textContent='LV '+String(r.level).padStart(2,'0');const flag=document.createElement('span');flag.className='pass-card-flag';flag.textContent=open?'✓':r.type==='game'&&!isFinal?'':'🔒';const title=document.createElement('strong');title.textContent=r.name;
  const extra=document.createElement('small');extra.textContent=rewardNames[r.type];const status=document.createElement('small');status.className='pass-status';
  status.textContent=r.type==='game'?(open?'Bonus Gioca sbloccato':'Bonus Gioca · '+THRESHOLDS[r.level-1].toLocaleString('it-IT')+' XP'):!r.available?(reached?'Premio in preparazione':'In preparazione · '+THRESHOLDS[r.level-1]+' XP'):open?(r.level===state.level?'Livello attuale':'Sbloccato'):THRESHOLDS[r.level-1]+' XP';
  const pick=document.createElement('button');pick.type='button';pick.className='pass-card-pick';pick.dataset.level=String(r.level);pick.setAttribute('aria-label','Anteprima livello '+r.level+': '+(isFinal?'Pacchetto leggendario, cinque ricompense':r.name));pick.append(head,flag);if(isFinal){const main=BONUS_REWARDS.find(reward=>reward.type==='avatar'),art=rewardArt(main),more=document.createElement('span');more.className='pass-final-more';more.textContent='+'+(BONUS_REWARDS.length-1);more.setAttribute('aria-label',(BONUS_REWARDS.length-1)+' altre ricompense');art.append(more);title.textContent=main.name;pick.append(art,title);extra.textContent='5 cosmetici + Gioca';status.textContent=open?'Sbloccato':THRESHOLDS[99].toLocaleString('it-IT')+' XP';}else if(r.type==='title'){card.classList.add('pass-card-title');title.classList.add('pass-title-text');pick.append(title);}else pick.append(rewardArt(r),title);if(extra.textContent)pick.append(extra);if(status.textContent)pick.append(status);pick.onclick=()=>{previewReward(r);grid.querySelectorAll('.pass-card-pick').forEach(b=>b.setAttribute('aria-pressed',String(b===pick)));};pick.setAttribute('aria-pressed','false');card.append(pick);grid.append(card);
 }
 if(next)grid.append(next);
 const selected=chapter.rewards.find(r=>r.level===preferredLevel)||chapter.rewards.find(r=>r.level===state.level)||chapter.rewards[0];previewReward(selected);
 const selectedButton=grid.querySelector('.pass-card-pick[data-level="'+selected.level+'"]');selectedButton?.setAttribute('aria-pressed','true');grid.scrollLeft=0;
 if(focusSelected&&selectedButton){const card=selectedButton.parentElement;grid.scrollLeft+=card.getBoundingClientRect().left-grid.getBoundingClientRect().left;selectedButton.focus({preventScroll:true});}
}
$('pass-chapters').onchange=()=>{passChapter=Number($('pass-chapters').value);renderPassChapter()};
$('pass-prev').onclick=()=>{if(passChapter>0){passChapter--;renderPassChapter()}};
$('pass-next').onclick=()=>{if(passChapter<CHAPTERS.length-1){passChapter++;renderPassChapter()}};
function refreshArenaProfile(state=passStateView){
 const id=userId(),panel=$('arena-profile');if(!panel)return;
 if(!id||!profileReady||window.MIFProgress?.current()!==id){panel.hidden=true;return;}
 const data=readArenaStats(key=>localStorage.getItem(key),id),summary=arenaSummary(data);
 $('arena-profile-played').textContent=String(summary.played);
 $('arena-profile-wins').textContent=String(summary.wins);
 $('arena-profile-best').textContent=String(summary.best);
 $('arena-profile-achievements').textContent=summary.achievements+'/'+summary.totalAchievements;
 $('arena-profile-local').textContent=String(summary.local);
 $('arena-profile-unlocks').textContent=state?String(state.gameUnlocks?.length||0)+'/7':'—';
 panel.hidden=false;
}
function renderSitePass(state){
 const previous=passStateView,selected=Number($('pass-grid').querySelector('.pass-card-pick[aria-pressed="true"]')?.dataset.level),scroll=$('pass-grid').scrollLeft;
 passStateView=state;refreshArenaProfile(state);renderCommunityMissions(state.missions);
 $('personal-rank').textContent=state.title;
 $('personal-level').textContent=String(state.level).padStart(2,'0');
 $('personal-level').setAttribute('aria-label','Livello '+state.level+' su 100');
 $('personal-xp-progress').max=state.required;$('personal-xp-progress').value=state.progress;
 $('pass-level-range').textContent=state.complete?'Livello massimo raggiunto':'Livello '+state.level+' → '+(state.level+1);
 $('pass-xp-fraction').textContent=state.complete?'100%':state.progress.toLocaleString('it-IT')+' / '+state.required.toLocaleString('it-IT')+' XP';
 $('personal-xp-text').textContent=state.admin?'Accesso amministratore · Tutti i livelli disponibili':state.complete?'Percorso completato':Math.max(0,state.required-state.progress).toLocaleString('it-IT')+' XP al prossimo livello';
 $('pass-total-xp').textContent=state.xp.toLocaleString('it-IT');
 $('pass-today').textContent=state.today+' / '+DAILY_XP_CAP;
 $('pass-bonus-xp').textContent=(state.bonusXP||0).toLocaleString('it-IT');
 applyCosmetics();

 if(!$('pass-chapters').options.length){for(const ch of CHAPTERS){const option=document.createElement('option');option.value=String(ch.index);option.textContent=(ch.index*10+1)+'–'+(ch.index*10+10)+' · '+ch.name;$('pass-chapters').append(option)}}
 if(passChapter===null)passChapter=state.chapter;const preserve=previous&&Number.isInteger(selected)&&selected>=passChapter*10+1&&selected<=passChapter*10+10;renderPassChapter(preserve?selected:null);if(preserve)$('pass-grid').scrollLeft=scroll;
}
async function refreshSitePass(){const id=userId(),epoch=profileEpoch;if(!id||!profileReady||cosmeticBusy||avatarBusy)return;const request=++passRequest;try{try{await claimExtraRewards(client,id)}catch{}if(epoch!==profileEpoch||id!==userId()||request!==passRequest||avatarBusy||cosmeticBusy)return;const [state,choices]=await Promise.all([readSiteXP(client,id),readEquipped(client,id)]);if(request===passRequest&&epoch===profileEpoch&&id===userId()){equipped=choices;renderSitePass(state);}}catch{if(request===passRequest&&epoch===profileEpoch&&id===userId())$('personal-xp-text').textContent='Esperienza non disponibile. Riprova aggiornando il profilo.';}}

function resetSyncUI(){$('sync-state').textContent='Controllo sincronizzazione…';for(const id of ['sync-enable','sync-disable','sync-local','sync-online','sync-recovery','sync-clear'])$(id).hidden=true;}
window.addEventListener('mif-sync-state',e=>{const d=e.detail;if(!d||d.uid!==userId())return;$('sync-state').textContent=d.message;$('sync-enable').hidden=d.status!=='off';$('sync-disable').hidden=d.enabled!==true||d.status==='checking';$('sync-local').hidden=$('sync-online').hidden=d.status!=='conflict';$('sync-recovery').hidden=$('sync-clear').hidden=!d.recovery;});
$('sync-enable').onclick=()=>{if(confirm('Attivare la sincronizzazione automatica dei progressi di questo account su Supabase? Potrai disattivarla in qualsiasi momento.'))progressSyncAction('enable')};
$('sync-disable').onclick=()=>{if(confirm('Disattivare la sincronizzazione ed eliminare la copia automatica online? I dati locali e i backup manuali resteranno.'))progressSyncAction('disable')};
$('sync-local').onclick=()=>{if(confirm('Usare i progressi di questo dispositivo come versione online? La versione online precedente verrà conservata in una copia locale di recupero.'))progressSyncAction('keep-local')};
$('sync-online').onclick=()=>{if(confirm('Caricare la versione online al posto di quella locale? La versione locale precedente verrà conservata in una copia di recupero.'))progressSyncAction('keep-online')};
$('sync-recovery').onclick=downloadSyncRecovery;$('sync-clear').onclick=clearSyncRecovery;$('sync-refresh').onclick=refreshProgressSync;
window.addEventListener('mif-progress-changed',()=>{if(userId()){refreshLocalStats();updateLegacyImport()}});window.addEventListener('storage',e=>{if(userId()){refreshLocalStats();if(e.key===null||e.key===arenaStatsKey(userId()))refreshArenaProfile();}});
function updateLegacyImport(){try{$('import-legacy').hidden=!userId()||!window.MIFProgress.legacyAvailable()}catch{$('import-legacy').hidden=true}}
$('import-legacy').onclick=()=>{const id=userId();if(!id||!profileReady||backupBusy)return;if(!confirm('Importare i vecchi progressi ospite nel tuo account? Procedi solo se sono tuoi. I dati precedenti rimarranno intatti.'))return;try{const n=window.MIFProgress.copyLegacy(id);refreshLocalStats();window.dispatchEvent(new Event('mif-progress-local-changed'));backupStatus(n?'Progressi ospite importati nel tuo account. Le spunte sono state unite; le preferenze personali già impostate sono state conservate.':'Nessun nuovo dato da importare.');}catch{backupStatus('Importazione non riuscita. Nessun dato ospite cancellato.')}};
const backupKeys={seen:'marvel-italia-fans-visti-v1',episodes:'marvel-italia-fans-episodes-v1',personal:'marvel-atlas-personal-v1',route:'marvel-atlas-watch-route-v1'};
function localBackup(){const out={schema:'mif-tva-backup-v1'};for(const [field,key] of Object.entries(backupKeys)){const raw=localStorage.getItem(window.MIFProgress.key(key,userId()));if(raw===null)continue;out[field]=field==='route'?raw:JSON.parse(raw);}if(new TextEncoder().encode(JSON.stringify(out)).length>450000)throw Error('Backup troppo grande');if(!Array.isArray(out.seen)&&!Array.isArray(out.episodes)&&!out.personal)throw Error('Nessun progresso locale da salvare');return out;}
const milestones=[['Primo viaggio','Completa 1 progetto',s=>s>=1],['Esploratore','Completa 10 progetti',s=>s>=10],['Agente TVA','Completa 25 progetti',s=>s>=25],['Custode del Multiverso','Completa 50 progetti',s=>s>=50],['Maratoneta','Completa 25 episodi',(s,e)=>e>=25],['Maestro delle serie','Completa 100 episodi',(s,e)=>e>=100]];
function refreshLocalStats(){try{const read=key=>{const v=JSON.parse(localStorage.getItem(window.MIFProgress.key(key,userId()))||'[]');if(!Array.isArray(v))throw Error('Invalid progress');return new Set(v.filter(x=>typeof x==='string'&&x.length>0)).size};const s=read(backupKeys.seen),e=read(backupKeys.episodes);$('dashboard-seen').textContent=$('local-seen').textContent=String(s);$('dashboard-episodes').textContent=$('local-episodes').textContent=String(e);$('milestone-list').replaceChildren();refreshMedalCount()}catch{$('dashboard-seen').textContent=$('local-seen').textContent='—';$('dashboard-episodes').textContent=$('local-episodes').textContent='—';$('milestone-list').replaceChildren();$('milestone-count').textContent='—';$('milestone-count').dataset.done='0';refreshMedalCount()}}
async function refreshCloudStatus(id,epoch){try{const {data,error}=await client.from('mif_tva_progress').select('revision,updated_at').eq('user_id',id).maybeSingle();if(epoch!==profileEpoch||id!==userId())return;if(error)throw error;$('cloud-state').textContent=data?'Ultima copia: '+new Date(data.updated_at).toLocaleString('it-IT'):'Nessuna copia online salvata.'}catch{if(epoch===profileEpoch&&id===userId())$('cloud-state').textContent='Stato della copia non disponibile.'}}
function transferPayload(snapshot){if(!snapshot||snapshot.schema!=='mif-tva-backup-v1')throw Error('Unknown backup');const entries={};for(const k of Object.keys(backupKeys)){if(!Object.hasOwn(snapshot,k))continue;const v=snapshot[k];if(k==='route'){if(!['all','main','war','custom'].includes(v))throw Error('Invalid route');entries[k]=v;}else{if(k==='personal'?(!v||typeof v!=='object'||Array.isArray(v)):(!Array.isArray(v)||v.some(x=>typeof x!=='string')))throw Error('Invalid backup');entries[k]=JSON.stringify(v);}}if(!Object.keys(entries).length)throw Error('Empty backup');return {schema:'mif-tva-transfer-v1',createdAt:new Date().toISOString(),entries};}
async function backupAction(download){if(!backupEnabled||backupBusy||!userId())return;const id=userId(),epoch=profileEpoch;backupBusy=true;$('backup-save').disabled=true;$('backup-download').disabled=true;$('backup-merge').disabled=true;try{
 const {data,error}=await client.from('mif_tva_progress').select('snapshot,revision,updated_at').eq('user_id',id).maybeSingle();if(error)throw error;if(epoch!==profileEpoch||id!==userId())return;
 if(download==='merge'){if(!data){backupStatus('Nessuna copia online disponibile.');return}const entries=transferPayload(data.snapshot).entries;const changes=[];for(const field of ['seen','episodes']){if(!Object.hasOwn(entries,field))continue;const key=window.MIFProgress.key(backupKeys[field],id),raw=localStorage.getItem(key),local=JSON.parse(raw||'[]'),remote=JSON.parse(entries[field]);if(!Array.isArray(local)||local.some(x=>typeof x!=='string'))throw Error('Invalid local progress');const merged=[...new Set([...local,...remote])];changes.push({key,raw,value:JSON.stringify(merged)});}if(!changes.length){backupStatus('La copia online non contiene spunte da unire.');return}if(!confirm('Unire le spunte di questo account con quelle del browser? Nessuna spunta verrà rimossa. Procedi solo se il dispositivo contiene i tuoi progressi.'))return;if(epoch!==profileEpoch||id!==userId())return;const written=[];try{for(const x of changes){localStorage.setItem(x.key,x.value);written.push(x)}}catch(e){for(const x of written){if(x.raw===null)localStorage.removeItem(x.key);else localStorage.setItem(x.key,x.raw)}throw e;}refreshLocalStats();window.dispatchEvent(new Event('mif-progress-local-changed'));backupStatus('Spunte unite. Preferiti, maratone e impostazioni locali non sono stati modificati.');return;}
 if(download){if(!data){backupStatus('Nessuna copia online disponibile.');return}const blob=new Blob([JSON.stringify(transferPayload(data.snapshot),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='marvel-tva-transfer.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);backupStatus('Copia scaricata. Per recuperarla su un altro dispositivo, apri Trasferisci o esporta progressi locali e importa il file.');return}
 const snapshot=localBackup();if(!confirm(data?'Sostituire la copia online esistente con i progressi di questo browser?':'Salvare nell’account i progressi di questo browser?'))return;
 const values={snapshot,revision:(data?.revision??0)+1,updated_at:new Date().toISOString()};
 const result=data?await client.from('mif_tva_progress').update(values).eq('user_id',id).eq('revision',data.revision).select('revision').maybeSingle():await client.from('mif_tva_progress').insert({user_id:id,...values}).select('revision').single();
 if(result.error||!result.data)throw Error('Conflict or write failure');if(epoch===profileEpoch&&id===userId()){backupStatus('Copia online salvata.');await refreshCloudStatus(id,epoch);}
 }catch{if(epoch===profileEpoch)backupStatus('Operazione non riuscita. Nessuna spunta locale è stata modificata. Verifica che ci siano progressi e riprova.')}finally{backupBusy=false;if(epoch===profileEpoch&&id===userId()){$('backup-save').disabled=false;$('backup-download').disabled=false;$('backup-merge').disabled=false}}}
$('backup-save').onclick=()=>backupAction(false);$('backup-download').onclick=()=>backupAction(true);$('backup-merge').onclick=()=>backupAction('merge');

window.addEventListener('mif-progress-local-changed',()=>{if(userId())void refreshSitePass()});window.addEventListener('mif-xp-earned',()=>{void refreshSitePass()});window.addEventListener('pageshow',()=>{if(userId()){refreshLocalStats();refreshArenaProfile();void refreshSitePass()}});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&userId()){refreshLocalStats();refreshArenaProfile();void refreshSitePass()}});
if(location.origin===officialOrigin){const id=browserUserId();if(id&&!recoveryLink)paintNav(document.querySelector('[data-account-entry]'),true,readAvatar(id));}
init();
