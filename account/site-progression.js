// MIF community progression. No watchlist or episode inputs.
import {browserUserId} from './avatar-preview.js?v=1';
export const XP_PER_AREA=10,XP_PER_LEVEL=100,MAX_LEVEL=20;
export const TITLES=['Recluta TVA','Osservatore','Esploratore','Analista','Agente del portale','Sentinella','Esploratore cosmico','Ricercatore temporale','Guardiano','Agente del Multiverso','Custode degli archivi','Stratega','Viaggiatore dimensionale','Difensore','Guardiano del tempo','Maestro delle varianti','Sentinella cosmica','Custode delle realtà','Campione del Multiverso','Leggenda del Multiverso'];
export const FRAME_REWARDS={5:'Cornice agente',10:'Cornice cosmica',15:'Cornice temporale',20:'Cornice leggendaria'};
export function passState(count){const xp=Math.max(0,Math.floor(Number(count)||0))*XP_PER_AREA,level=Math.min(MAX_LEVEL,1+Math.floor(xp/XP_PER_LEVEL)),complete=level===MAX_LEVEL;return {xp,level,title:TITLES[level-1],progress:complete?XP_PER_LEVEL:xp%XP_PER_LEVEL,complete,tier:level>=20?20:level>=15?15:level>=10?10:level>=5?5:1};}
export function activityArea(path){return path==='/'||path==='/index.html'?'home':path==='/archivio-tva'||path.startsWith('/archivio-tva/')?'tva':path==='/marvel-news'||path.startsWith('/marvel-news/')?'news':null;}
export function romeDay(now=new Date()){const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;}
const area=activityArea(location.pathname);
let active=null,timer=null;
function current(c){return active===c&&browserUserId()===c.id;}
function newDay(c){const day=romeDay();if(day!==c.day){c.day=day;c.seconds=0;c.interactions=0;c.lastInput=0;c.lastTick=Date.now();c.done=false;c.retry=0;}}
function interact(e){const c=active;if(!c||!current(c)||!e.isTrusted||document.hidden||!document.hasFocus())return;newDay(c);const now=Date.now();if(now-c.lastInput>1000)c.interactions++;c.lastInput=now;}
for(const type of ['pointerdown','keydown','scroll','touchstart'])window.addEventListener(type,interact,{passive:true,capture:true});
async function tick(){
 const c=active;if(!c||!current(c))return;
 newDay(c);const now=Date.now(),elapsed=Math.min(5,Math.max(0,(now-c.lastTick)/1000));c.lastTick=now;
 if(c.done||c.busy||now<c.retry||document.hidden||!document.hasFocus()||!c.lastInput||now-c.lastInput>25000)return;
 c.seconds+=elapsed;
 if(c.seconds<45||c.interactions<2)return;
 c.busy=true;const day=c.day;
 try{const {error}=await c.client.from('mif_site_xp_activity').insert({user_id:c.id,area});if(!current(c)||day!==c.day)return;if(!error||error.code==='23505')c.done=true;else c.retry=Date.now()+60000;}
 catch{if(current(c))c.retry=Date.now()+60000;}finally{c.busy=false;}
}
export function stopSiteActivity(){active=null;if(timer!==null)clearInterval(timer);timer=null;}
export function startSiteActivity(client,user){
 if(location.origin!=='https://marvelitaliafans.it'||!area||!user?.email_confirmed_at||browserUserId()!==user.id){stopSiteActivity();return}
 if(active?.id===user.id&&active.client===client)return;
 stopSiteActivity();active={client,id:user.id,day:romeDay(),seconds:0,interactions:0,lastInput:0,lastTick:Date.now(),busy:false,done:false,retry:0};timer=setInterval(tick,5000);
}
export async function readSiteXP(client,id){
 const [all,today]=await Promise.all([client.from('mif_site_xp_activity').select('area',{count:'exact',head:true}).eq('user_id',id),client.from('mif_site_xp_activity').select('area',{count:'exact',head:true}).eq('user_id',id).eq('activity_day',romeDay())]);
 if(all.error||today.error||!Number.isInteger(all.count)||!Number.isInteger(today.count))throw Error('XP non disponibili');
 return {...passState(all.count),today:today.count*XP_PER_AREA};
}
