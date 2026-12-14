// MIF community progression. No watchlist or episode inputs.
import {browserUserId} from './avatar-preview.js?v=1';
import {missionStatus} from './mission-model.js?v=1';
export const XP_PER_CREDIT=10,DAILY_XP_CAP=100,ACTIVE_SECONDS=120,MAX_LEVEL=100;
const definitions=[["Le origini","#a7adb7",50,"Recluta TVA:t|Prima missione:m|Esploratore:t|Bronzo:f|Quiz Blitz:g|Scudo energetico:i|Agente recluta:t|Stile tecnologico:b|Scintilla cosmica:e|Archivista temporale:a"],["L'ascesa dell'eroe","#70c9ff",75,"Sentinella:t|Argento:f|Occhio dell'eroe:i|Fulmine:i|Radar Master:g|Eroe emergente:t|Energia blu:e|Seconda opportunità:m|Maschera tecnologica:i|Vendicatore:a"],["I poteri nascosti","#79dd9d",100,"Potenziale risvegliato:t|Gamma:f|Eco gamma:i|Cristallo verde:i|Mystery Esperto:g|Potenza incontrollata:t|Aura gamma:e|Laboratorio segreto:b|Simbolo mutante:i|Mutante Omega:a"],["Le arti mistiche","#ffad72",125,"Apprendista mistico:t|Oro mistico:f|Sigillo arcano:i|Portale dimensionale:i|Santuario mistico:b|Maestro delle arti:t|Scintille mistiche:e|Enigma risolto:m|Reliquia temporale:i|Timeline Pro:g"],["L'era cosmica","#bca0ff",150,"Viaggiatore stellare:t|Nebulosa:f|Costellazione:i|Stella cosmica:i|Galassia remota:b|Guardiano cosmico:t|Polvere stellare:e|Esplorazione stellare:m|Emblema galattico:i|Guardiano dell'Universo:a"],["La Saga dell'Infinito","#e8bf57",175,"Erede dell'Infinito:t|Energia dello spazio:i|Custode dell'Infinito:a|Energia della mente:i|Energia della realtà:i|Energia del potere:i|Energia del tempo:i|Energia dell'anima:i|Infinito:f|Boss Rush Leggendario:g"],["Il Multiverso","#62e6dc",200,"Variante:t|Frattura dimensionale:f|Bussola multiversale:i|Variante temporale:i|Realtà alternative:b|Esploratore multiversale:t|Glitch dimensionale:e|Incrocio delle realtà:m|Nodo temporale:i|Custode del Multiverso:a"],["La guerra delle realtà","#ef6977",225,"Difensore delle realtà:t|Incursione:f|Emblema della resistenza:i|Frammento di realtà:i|Universi in collisione:b|Stratega multiversale:t|Energia dell'incursione:e|Sovrano delle realtà:a|Emblema della guerra:i|Maratona Multiversale:g"],["Oltre il tempo","#d4e4ff",250,"Viaggiatore eterno:t|Platino temporale:f|Orologio cosmico:i|Clessidra eterna:i|La fine del tempo:b|Maestro del tempo:t|Distorsione temporale:e|Oltre il tempo:m|Sigillo dell'eternità:i|Guardiano dell'Eternità:a"],["La leggenda","#ffd36b",300,"Eroe leggendario:t|Oro eterno:f|Stella leggendaria:i|Corona cosmica:i|Trono del Multiverso:b|Essere supremo:t|Aura dell'Infinito:e|Emblema del livello 100:i|Oltre ogni realtà:t|Pacchetto Gioca Leggendario:g"]];
const types={t:'title',f:'frame',b:'background',e:'effect',i:'icon',m:'medal',a:'avatar',g:'game'};
export const CHAPTERS=definitions.map(([name,color,cost,rewards],index)=>({name,color,cost,index,rewards:rewards.split('|').map((entry,i)=>{const [name,key]=entry.split(':');return {level:index*10+i+1,name,type:types[key],color,available:true}})}));
export const REWARDS=CHAPTERS.flatMap(c=>c.rewards);
export const BONUS_REWARDS=[['Leggenda del Multiverso','title'],['Medaglione leggendario','avatar'],['Corona del Multiverso','frame'],['Trono leggendario','background'],['Medaglia livello 100','medal']].map(([name,type])=>({name,type,level:100,color:'#ffd36b',available:true}));
export const GAME_REWARDS=REWARDS.filter(r=>r.type==='game');
export const COSMETIC_REWARDS=[...REWARDS.filter(r=>r.available&&r.type!=='game'),...BONUS_REWARDS];
export const THRESHOLDS=[0];
for(let lv=2;lv<=MAX_LEVEL;lv++)THRESHOLDS.push(THRESHOLDS[lv-2]+CHAPTERS[Math.floor((lv-1)/10)].cost);
export function passState(count){
 const xp=Math.max(0,Math.floor(Number(count)||0))*XP_PER_CREDIT;
 let level=1;while(level<MAX_LEVEL&&xp>=THRESHOLDS[level])level++;
 const earned=REWARDS.slice(0,level),latest=type=>earned.filter(r=>r.type===type&&r.available).at(-1)||null;
 const complete=level===MAX_LEVEL,required=complete?1:THRESHOLDS[level]-THRESHOLDS[level-1],progress=complete?1:xp-THRESHOLDS[level-1];
 return {xp,level,title:complete?'Leggenda del Multiverso':latest('title').name,required,progress,complete,frame:latest('frame'),background:latest('background'),effect:latest('effect'),collectibles:earned.filter(r=>['medal','icon'].includes(r.type)),gameUnlocks:GAME_REWARDS.filter(r=>r.level<=level),chapter:Math.floor((level-1)/10)};
}
// Same participation balance across all main portal sections; no area quotas.
export function eligiblePage(path){return path==='/'||path==='/index.html'||['/archivio-tva','/marvel-news','/account','/gioca','/shop','/tva-transfer'].some(prefix=>path===prefix||path.startsWith(prefix+'/'))&&!path.startsWith('/account/staff/');}
export function romeDay(now=new Date()){const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;}
let active=null,timer=null;
const storageKey=id=>'mif-active-xp-v2::'+id;
function current(c){return active===c&&browserUserId()===c.id;}
function restore(c){
 c.day=romeDay();c.seconds=0;c.interactions=0;c.done=false;c.retry=0;c.lastInput=0;c.lastTick=Date.now();
 try{const saved=JSON.parse(sessionStorage.getItem(storageKey(c.id))||'null');if(saved?.day===c.day){c.seconds=Math.min(ACTIVE_SECONDS,Math.max(0,Number(saved.seconds)||0));c.interactions=Math.min(2,Math.max(0,Number(saved.interactions)||0));c.done=saved.done===true;}}catch{}
}
function persist(c){try{sessionStorage.setItem(storageKey(c.id),JSON.stringify({day:c.day,seconds:c.seconds,interactions:c.interactions,done:c.done}))}catch{}}
function newDay(c){if(romeDay()!==c.day)restore(c);}
function interact(e){const c=active;if(!c||!current(c)||!e.isTrusted||document.hidden||!document.hasFocus())return;newDay(c);const now=Date.now();if(now-c.lastInput>1000)c.interactions=Math.min(2,c.interactions+1);c.lastInput=now;persist(c);}
for(const type of ['pointerdown','keydown','scroll','touchstart'])window.addEventListener(type,interact,{passive:true,capture:true});
function pause(){const c=active;if(!c)return;c.lastInput=0;c.lastTick=Date.now();persist(c);}
window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);document.addEventListener('visibilitychange',pause);
window.addEventListener('pageshow',e=>{if(e.persisted&&active&&current(active))restore(active)});
async function todayCredits(client,id,day){
 const [legacy,claims]=await Promise.all([client.from('mif_site_xp_activity').select('area',{count:'exact',head:true}).eq('user_id',id).eq('activity_day',day),client.from('mif_site_xp_sessions').select('claim_no').eq('user_id',id).eq('activity_day',day)]);
 if(legacy.error||claims.error||!Number.isInteger(legacy.count)||!Array.isArray(claims.data))throw Error('XP non disponibili');
 const used=new Set(claims.data.map(x=>x.claim_no)),max=Math.max(0,DAILY_XP_CAP/XP_PER_CREDIT-legacy.count);
 let next=1;while(next<=max&&used.has(next))next++;
 return {next:next<=max?next:null,count:legacy.count+used.size};
}
async function tick(){
 const c=active;if(!c||!current(c))return;
 if(!document.hidden&&Date.now()-(c.extraCheck||0)>=30000)void checkExtras(c);
 newDay(c);const now=Date.now(),elapsed=Math.min(5,Math.max(0,(now-c.lastTick)/1000));c.lastTick=now;
 if(c.done||c.busy||now<c.retry||document.hidden||!document.hasFocus()||!c.lastInput||now-c.lastInput>45000)return;
 c.seconds=Math.min(ACTIVE_SECONDS,c.seconds+elapsed);persist(c);
 if(c.seconds<ACTIVE_SECONDS||c.interactions<2)return;
 c.busy=true;const day=c.day;
 try{
  const {next,count}=await todayCredits(c.client,c.id,day);
  if(!current(c)||day!==c.day||day!==romeDay())return;
  if(next===null){c.done=true;c.seconds=0;c.interactions=0;persist(c);return;}
  if(document.hidden||!document.hasFocus()||!c.lastInput||Date.now()-c.lastInput>45000)return;
  const {error}=await c.client.from('mif_site_xp_sessions').insert({user_id:c.id,claim_no:next});
  if(!current(c)||day!==c.day||day!==romeDay())return;
  if(!error){c.seconds=0;c.interactions=0;c.done=(count+1)*XP_PER_CREDIT>=DAILY_XP_CAP;persist(c);window.dispatchEvent(new CustomEvent('mif-xp-earned'));void checkExtras(c);}
  else c.retry=Date.now()+(error.code==='23505'?15000:60000);
 }catch{if(current(c))c.retry=Date.now()+60000;}finally{c.busy=false;}
}
async function checkExtras(c){
 if(!current(c)||c.extraBusy)return;c.extraBusy=true;c.extraCheck=Date.now();let bonus=0;
 try{
  try{bonus+=await claimExtraRewards(c.client,c.id);}catch{}
  if(!current(c))return;
  try{const r=await c.client.rpc('mif_community_missions',{p_claim:true});if(!r.error){const status=missionStatus(r.data);bonus+=status.awarded;}}catch{}
  if(current(c)&&bonus>0)window.dispatchEvent(new CustomEvent('mif-xp-earned',{detail:{bonusXP:bonus}}));
 }finally{c.extraBusy=false;}
}
window.addEventListener('mif-progress-local-changed',()=>{if(active)void checkExtras(active);});
export function stopSiteActivity(){if(active)persist(active);active=null;if(timer!==null)clearInterval(timer);timer=null;}
export function startSiteActivity(client,user){
 if(location.origin!=='https://marvelitaliafans.it'||!eligiblePage(location.pathname)||!user?.email_confirmed_at||browserUserId()!==user.id){stopSiteActivity();return}
 if(active?.id===user.id&&active.client===client)return;
 stopSiteActivity();active={client,id:user.id,busy:false};restore(active);void checkExtras(active);timer=setInterval(tick,5000);
}
// Special rewards are credited by the database, never by client XP arithmetic.
export const OBJECTIVE_MEDALS=[
 ['Primo viaggio','Completa 1 progetto',20,'#d5a467','✦'],
 ['Esploratore','Completa 10 progetti',50,'#86bddd','✧'],
 ['Agente TVA','Completa 25 progetti',100,'#e4ba74','⌛'],
 ['Custode del Multiverso','Completa 50 progetti',150,'#b4a1f3','◇'],
 ['Maratoneta','Completa 25 episodi',50,'#6fc6c3','▶'],
 ['Maestro delle serie','Completa 100 episodi',150,'#ffd36b','★']
].map(([name,requirement,bonusXP,color,mark],i)=>({name,requirement,bonusXP,color,mark,level:101+i,type:'medal',available:true,extra:true}));
export async function claimExtraRewards(client,id){
 if(!id||browserUserId()!==id)return 0;
 const read=base=>{try{const key=window.MIFProgress?.key(base,id);if(!key)return 0;const list=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(list))return 0;return Math.min(10000,new Set(list.filter(v=>typeof v==='string'&&v.length>0&&v.length<=300)).size);}catch{return 0;}};
 const {data,error}=await client.rpc('mif_claim_extra_rewards',{projects:read('marvel-italia-fans-visti-v1'),episodes:read('marvel-italia-fans-episodes-v1')});
 if(error)throw error;return Number(data)||0;
}
export async function readSiteXP(client,id){
 const day=romeDay(),count=(table,column,today=false)=>{let q=client.from(table).select(column,{count:'exact',head:true}).eq('user_id',id);return today?q.eq('activity_day',day):q};
 const [results,access,extras,missionResult]=await Promise.all([Promise.all([count('mif_site_xp_activity','area'),count('mif_site_xp_sessions','claim_no'),count('mif_site_xp_activity','area',true),count('mif_site_xp_sessions','claim_no',true)]),client.from('mif_pass_admin_access').select('user_id').eq('user_id',id).maybeSingle(),client.from('mif_extra_rewards').select('reward_id,xp').eq('user_id',id),client.rpc('mif_community_missions',{p_claim:false})]);
 if(results.some(r=>r.error||!Number.isInteger(r.count)))throw Error('XP non disponibili');
 if(extras.error||!Array.isArray(extras.data)||missionResult.error)throw Error('Bonus XP non disponibili');const missions=missionStatus(missionResult.data);const bonusXP=extras.data.reduce((sum,r)=>sum+Number(r.xp||0),0)+missions.totalXP;const earned=results[0].count+results[1].count+bonusXP/XP_PER_CREDIT,admin=!access.error&&access.data?.user_id===id;
 const state=passState(admin?Math.max(earned,Math.ceil(THRESHOLDS[MAX_LEVEL-1]/XP_PER_CREDIT)):earned);
 return {...state,xp:earned*XP_PER_CREDIT,bonusXP,missionXP:missions.totalXP,missions,extraRewardIds:extras.data.map(r=>Number(r.reward_id)),admin,today:(results[2].count+results[3].count)*XP_PER_CREDIT};
}
