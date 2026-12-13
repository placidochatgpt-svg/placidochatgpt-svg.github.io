/* Optional cloud sync. Separate from manual backups; compare-and-swap writes; no implicit account import. */
const TABLE='mif_tva_account_sync';
const BASES={seen:'marvel-italia-fans-visti-v1',episodes:'marvel-italia-fans-episodes-v1',personal:'marvel-atlas-personal-v1',route:'marvel-atlas-watch-route-v1'};
const FIELDS=Object.keys(BASES);
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const list=(v,max=10000)=>{if(!Array.isArray(v)||v.length>max||v.some(x=>typeof x!=='string'||x.length>300))throw Error('Dati locali non validi');return [...new Set(v)]};
const short=(v,n)=>typeof v==='string'&&v.length<=n;
function normalizePersonal(v){
 if(v===null||v===undefined)v={};
 if(!plain(v)||Object.keys(v).some(k=>!['fav','rewatch','characters','routes','active','history','achievementNotified'].includes(k)))throw Error('Collezione non valida');
 const out={fav:list(v.fav??[]),rewatch:list(v.rewatch??[]),characters:list(v.characters??[],3000),routes:[],active:v.active??'',history:[],achievementNotified:list(v.achievementNotified??[],512)};
 if(!short(out.active,100))throw Error('Percorso attivo non valido');
 const routes=v.routes??[];if(!Array.isArray(routes)||routes.length>50)throw Error('Maratone non valide');
 out.routes=routes.map(r=>{if(!plain(r)||!short(r.key,100)||!short(r.name,60))throw Error('Maratona non valida');return {key:r.key,name:r.name,ids:list(r.ids)}});
 const history=v.history??[];if(!Array.isArray(history)||history.length>1000)throw Error('Cronologia non valida');
 out.history=history.map(r=>{if(!plain(r)||!short(r.id,300)||!short(r.date,100)||!Number.isFinite(Date.parse(r.date)))throw Error('Cronologia non valida');return {id:r.id,date:r.date}});
 return out;
}
export function normalizeSnapshot(v){
 if(!plain(v)||Object.keys(v).some(k=>!FIELDS.includes(k)))throw Error('Formato non valido');
 const route=v.route??'all';if(!['all','main','war','custom'].includes(route))throw Error('Percorso non valido');
 const snapshot={seen:list(v.seen??[]),episodes:list(v.episodes??[]),personal:normalizePersonal(v.personal),route};
 if(new TextEncoder().encode(JSON.stringify(snapshot)).length>400000)throw Error('Progressi troppo grandi');
 return snapshot;
}
const json=v=>JSON.stringify(v);
const empty=json(normalizeSnapshot({}));
export function decide(localHash,remoteHash,baseHash,isEmpty,mode='auto'){
 if(localHash===remoteHash)return 'equal';
 if(mode==='keep-local')return 'push';
 if(mode==='keep-online')return 'pull';
 if(baseHash&&localHash===baseHash)return 'pull';
 if(baseHash&&remoteHash===baseHash)return 'push';
 if(!baseHash&&isEmpty)return 'pull';
 return 'conflict';
}
function local(id){const out={};for(const field of FIELDS){const raw=localStorage.getItem(window.MIFProgress.key(BASES[field],id));if(raw!==null)out[field]=field==='route'?raw:JSON.parse(raw)}return normalizeSnapshot(out)}
async function digest(s){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')}
const markerKey=id=>'mif-tva-sync-base-v1::account::'+id;
const recoveryKey=id=>'mif-tva-sync-recovery-v1::account::'+id;
function marker(id){try{const m=JSON.parse(localStorage.getItem(markerKey(id))||'null');return /^[0-9a-f]{64}$/.test(m?.hash||'')?m.hash:null}catch{return null}}
function remember(id,hash){localStorage.setItem(markerKey(id),json({hash}));}
function recovery(id){try{return localStorage.getItem(recoveryKey(id))!==null}catch{return false}}
function transfer(snapshot){return {schema:'mif-tva-transfer-v1',createdAt:new Date().toISOString(),entries:Object.fromEntries(FIELDS.map(field=>[field,field==='route'?snapshot[field]:json(snapshot[field])]))}}
function preserve(id,snapshot){if(recovery(id))throw Error('Scarica e rimuovi prima la precedente copia di recupero.');localStorage.setItem(recoveryKey(id),json(transfer(snapshot)))}
function apply(id,snapshot){
 const changes=FIELDS.map(field=>{const key=window.MIFProgress.key(BASES[field],id);return {key,old:localStorage.getItem(key),value:field==='route'?snapshot[field]:json(snapshot[field])}});
 const written=[];try{for(const x of changes){if(x.old===x.value)continue;localStorage.setItem(x.key,x.value);written.push(x)}}catch(e){for(const x of written.reverse()){try{if(x.old===null)localStorage.removeItem(x.key);else localStorage.setItem(x.key,x.old)}catch{}}throw e}
}
let active=null,timer=null,queued=null;
const live=c=>!!c&&active===c&&window.MIFProgress?.current()===c.id;
function emit(c,status,message){if(!live(c))return;c.status=status;c.message=message;window.dispatchEvent(new CustomEvent('mif-sync-state',{detail:{uid:c.id,status,message,enabled:c.enabled,recovery:recovery(c.id)}}))}
function changed(c){if(!live(c))return;window.dispatchEvent(new Event('mif-progress-changed'));if(location.pathname.startsWith('/archivio-tva/'))location.reload()}
export function stopProgressSync(){active=null;clearInterval(timer);clearTimeout(queued);timer=null;queued=null}
export function startProgressSync(client,user){
 if(!window.MIFProgress||location.origin!=='https://marvelitaliafans.it'||!user?.email_confirmed_at||window.MIFProgress.current()!==user.id){stopProgressSync();return}
 if(active?.id===user.id&&active.client===client){if(active.status)emit(active,active.status,active.message);return}
 stopProgressSync();const c={client,id:user.id,busy:false,enabled:null,status:'checking',message:'Controllo sincronizzazione…',observed:null};active=c;emit(c,c.status,c.message);void run();
 timer=setInterval(()=>{if(live(c)&&!document.hidden&&c.enabled!==false)void run()},20000);
}
export function refreshProgressSync(){if(active)void run()}
function schedule(){const c=active;if(!live(c)||c.enabled!==true||document.hidden)return;clearTimeout(queued);queued=setTimeout(()=>{if(!live(c))return;try{if(json(local(c.id))!==c.observed)void run()}catch{}},700)}
window.addEventListener('storage',e=>{const c=active;if(!live(c))return;try{if(FIELDS.some(f=>e.key===window.MIFProgress.key(BASES[f],c.id)))schedule()}catch{}});
window.addEventListener('mif-progress-local-changed',schedule);
window.addEventListener('pageshow',refreshProgressSync);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshProgressSync()});
document.addEventListener('change',schedule,true);
document.addEventListener('click',schedule,true);
export function progressSyncAction(mode){return run(mode)}
export function downloadSyncRecovery(){const c=active;if(!live(c))return;try{const raw=localStorage.getItem(recoveryKey(c.id));if(!raw)return;const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='marvel-tva-recupero-conflitto.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}catch{emit(c,c.status,'Impossibile scaricare la copia di recupero.')}}
export function clearSyncRecovery(){const c=active;if(!live(c))return;if(!confirm('Hai già salvato il file di recupero? Rimuovere questa copia dal browser?'))return;try{localStorage.removeItem(recoveryKey(c.id));emit(c,c.status,c.message)}catch{}}
async function run(mode='auto'){
 const c=active;if(!live(c)||c.busy||(mode==='auto'&&document.hidden))return;
 c.busy=true;const explicit=mode!=='auto';
 if(explicit)emit(c,'checking','Operazione in corso…');
 try{
  const {data:row,error}=await c.client.from(TABLE).select('snapshot,revision,updated_at').eq('user_id',c.id).maybeSingle();
  if(!live(c))return;if(error)throw error;
  c.enabled=!!row;
  if(mode==='disable'){
   if(row){const r=await c.client.from(TABLE).delete().eq('user_id',c.id).eq('revision',row.revision).select('revision').maybeSingle();if(!live(c))return;if(r.error||!r.data)throw Error('La copia online è cambiata. Riprova.')}
   c.enabled=false;localStorage.removeItem(markerKey(c.id));emit(c,'off','Sincronizzazione disattivata. I dati locali e i backup manuali restano intatti.');return;
  }
  if(!row&&mode!=='enable'){emit(c,'off','Sincronizzazione automatica non attiva.');return}
  const here=local(c.id),hereJSON=json(here),hereHash=await digest(hereJSON);if(!live(c))return;c.observed=hereJSON;
  if(!row){
   const revision=crypto.randomUUID();const r=await c.client.from(TABLE).insert({user_id:c.id,snapshot:here,revision,updated_at:new Date().toISOString()}).select('revision').single();if(!live(c))return;if(r.error||!r.data)throw Error('Impossibile attivare: aggiorna lo stato e riprova.');
   c.enabled=true;remember(c.id,hereHash);emit(c,'synced','Sincronizzazione attiva.');return;
  }
  const remote=normalizeSnapshot(row.snapshot),remoteJSON=json(remote),remoteHash=await digest(remoteJSON);if(!live(c))return;
  const decision=decide(hereHash,remoteHash,marker(c.id),hereJSON===empty,mode);
  if(decision==='conflict'){emit(c,'conflict','Progressi differenti su più dispositivi: nessuna copia è stata sovrascritta. Scegli quale conservare.');return}
  if(decision==='equal'){remember(c.id,remoteHash);emit(c,'synced','Progressi sincronizzati.');return}
  if(json(local(c.id))!==hereJSON){emit(c,'pending','Nuove modifiche locali: riprovo al prossimo controllo.');return}
  if(decision==='push'){
   if(mode==='keep-local')preserve(c.id,remote);
   const r=await c.client.from(TABLE).update({snapshot:here,revision:crypto.randomUUID(),updated_at:new Date().toISOString()}).eq('user_id',c.id).eq('revision',row.revision).select('revision').maybeSingle();if(!live(c))return;
   if(r.error)throw r.error;if(!r.data){emit(c,'pending','La copia online è cambiata. Nessun dato sovrascritto; nuovo controllo necessario.');return}
   remember(c.id,hereHash);emit(c,'synced','Progressi sincronizzati.');return;
  }
  if(decision==='pull'){
   if(mode==='keep-online')preserve(c.id,here);
   apply(c.id,remote);remember(c.id,remoteHash);c.observed=remoteJSON;emit(c,'synced','Progressi online caricati.');changed(c);return;
  }
 }catch(e){if(live(c)){const message=typeof e?.message==='string'&&e.message.startsWith('Scarica e rimuovi')?e.message:'Sincronizzazione non disponibile. I progressi locali sono conservati; riprova.';emit(c,'error',message)}}finally{c.busy=false}
}
