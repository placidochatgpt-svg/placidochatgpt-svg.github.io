// MIF community progression. No watchlist or episode inputs.
import {browserUserId} from './avatar-preview.js?v=1';
export const XP_PER_AREA=10,MAX_LEVEL=100;
const definitions=[["Le origini","#a7adb7",50,"Recluta TVA:t|Prima missione:m|Esploratore:t|Bronzo:f|In arrivo:g|Scudo energetico:i|Agente recluta:t|Stile tecnologico:b|Scintilla cosmica:e|Agente TVA:a"],["L'ascesa dell'eroe","#70c9ff",75,"Sentinella:t|Argento:f|Occhio dell'eroe:i|Fulmine:i|In arrivo:g|Eroe emergente:t|Energia blu:e|Seconda opportunità:m|Maschera tecnologica:i|Vendicatore:a"],["I poteri nascosti","#79dd9d",100,"Potenziale risvegliato:t|Gamma:f|Eco gamma:i|Cristallo verde:i|In arrivo:g|Potenza incontrollata:t|Aura gamma:e|Laboratorio segreto:b|Simbolo mutante:i|Mutante Omega:a"],["Le arti mistiche","#ffad72",125,"Apprendista mistico:t|Oro mistico:f|Sigillo arcano:i|Portale dimensionale:i|Santuario mistico:b|Maestro delle arti:t|Scintille mistiche:e|Enigma risolto:m|Reliquia temporale:i|In arrivo:g"],["L'era cosmica","#bca0ff",150,"Viaggiatore stellare:t|Nebulosa:f|Costellazione:i|Stella cosmica:i|Galassia remota:b|Guardiano cosmico:t|Polvere stellare:e|Esplorazione stellare:m|Emblema galattico:i|Guardiano dell'Universo:a"],["La Saga dell'Infinito","#e8bf57",175,"Erede dell'Infinito:t|Energia dello spazio:i|Custode dell'Infinito:a|Energia della mente:i|Energia della realtà:i|Energia del potere:i|Energia del tempo:i|Energia dell'anima:i|Infinito:f|In arrivo:g"],["Il Multiverso","#62e6dc",200,"Variante:t|Frattura dimensionale:f|Bussola multiversale:i|Variante temporale:i|Realtà alternative:b|Esploratore multiversale:t|Glitch dimensionale:e|Incrocio delle realtà:m|Nodo temporale:i|Custode del Multiverso:a"],["La guerra delle realtà","#ef6977",225,"Difensore delle realtà:t|Incursione:f|Emblema della resistenza:i|Frammento di realtà:i|Universi in collisione:b|Stratega multiversale:t|Energia dell'incursione:e|Sovrano delle realtà:a|Emblema della guerra:i|In arrivo:g"],["Oltre il tempo","#d4e4ff",250,"Viaggiatore eterno:t|Platino temporale:f|Orologio cosmico:i|Clessidra eterna:i|La fine del tempo:b|Maestro del tempo:t|Distorsione temporale:e|Oltre il tempo:m|Sigillo dell'eternità:i|Guardiano dell'Eternità:a"],["La leggenda","#ffd36b",300,"Eroe leggendario:t|Oro eterno:f|Stella leggendaria:i|Corona cosmica:i|Trono del Multiverso:b|Essere supremo:t|Aura dell'Infinito:e|Emblema del livello 100:i|Oltre ogni realtà:t|In arrivo:g"]];
const types={t:'title',f:'frame',b:'background',e:'effect',i:'icon',m:'medal',a:'avatar',g:'game'};
export const CHAPTERS=definitions.map(([name,color,cost,rewards],index)=>({name,color,cost,index,rewards:rewards.split('|').map((entry,i)=>{const [name,key]=entry.split(':');return {level:index*10+i+1,name,type:types[key],color,available:!['a','g'].includes(key)}})}));
export const REWARDS=CHAPTERS.flatMap(c=>c.rewards);
export const THRESHOLDS=[0];
for(let lv=2;lv<=MAX_LEVEL;lv++)THRESHOLDS.push(THRESHOLDS[lv-2]+CHAPTERS[Math.floor((lv-1)/10)].cost);
export function passState(count){
 const xp=Math.max(0,Math.floor(Number(count)||0))*XP_PER_AREA;
 let level=1;while(level<MAX_LEVEL&&xp>=THRESHOLDS[level])level++;
 const earned=REWARDS.slice(0,level),latest=type=>earned.filter(r=>r.type===type&&r.available).at(-1)||null;
 const complete=level===MAX_LEVEL,required=complete?1:THRESHOLDS[level]-THRESHOLDS[level-1],progress=complete?1:xp-THRESHOLDS[level-1];
 return {xp,level,title:complete?'Leggenda del Multiverso':latest('title').name,required,progress,complete,frame:latest('frame'),background:latest('background'),effect:latest('effect'),collectibles:earned.filter(r=>['medal','icon'].includes(r.type)),chapter:Math.floor((level-1)/10)};
}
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
