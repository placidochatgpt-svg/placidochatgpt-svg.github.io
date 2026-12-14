// Rotating local Arena events. No online scoring or Community Pass XP.
import {periods,SINGLEPLAYER_IDS} from './missions.js';
import {DIFFICULTY} from './balance.js';
const DAY=86400000,WEEK=7*DAY,START=Date.UTC(2026,11,14);
export const EVENT_TEMPLATES=Object.freeze([
 {id:'multiverse',title:'Protocollo Multiverso',description:'Metti ordine nel caos delle realtà alternative.',games:['chrono','timeline','connections'],mark:'✦'},
 {id:'identity',title:'Identità segrete',description:'Tre missioni per svelare i personaggi nascosti.',games:['mystery','who','secret'],mark:'◇'},
 {id:'battle',title:'Assalto all’Arena',description:'Affronta una tripla prova di resistenza.',games:['survival','boss','hardcore'],mark:'◆'},
 {id:'knowledge',title:'Sfida dei Maestri',description:'Dimostra la tua conoscenza del Multiverso.',games:['quiz','radar','prestige'],mark:'★'}
].map(e=>Object.freeze({...e,games:Object.freeze(e.games)})));
const keyOf=ms=>new Date(ms).toISOString().slice(0,10);
export function eventForWeek(key){
 if(typeof key!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(key))return null;
 const ms=Date.parse(key+'T00:00:00Z');if(!Number.isFinite(ms)||ms<START||keyOf(ms)!==key||(ms-START)%WEEK!==0)return null;
 const index=(ms-START)/WEEK,template=EVENT_TEMPLATES[index%EVENT_TEMPLATES.length];
 return {...template,key,endKey:keyOf(ms+WEEK),lastDay:keyOf(ms+6*DAY)};
}
export function currentEvent(now=new Date()){return eventForWeek(periods(now).week);}
export function nextEvent(now=new Date()){const week=Date.parse(periods(now).week+'T00:00:00Z');return eventForWeek(keyOf(Math.max(START,week+WEEK)));}
export function eventEndMs(event){
 if(!event)return 0;
 const midnight=Date.parse(event.endKey+'T00:00:00Z');let lo=midnight-DAY,hi=midnight+DAY;
 while(hi-lo>1){const mid=Math.floor((lo+hi)/2);if(periods(new Date(mid)).day<event.endKey)lo=mid;else hi=mid;}
 return hi;
}
export function normalizeEvents(raw,now=new Date()){
 const active=currentEvent(now),entries=Array.isArray(raw?.medals)?raw.medals:[],medals=[];
 for(const key of entries.slice(-104)){if(!eventForWeek(key)||key>periods(now).week||medals.includes(key))continue;medals.push(key);}
 medals.sort();
 const won=active&&raw?.key===active.key&&Array.isArray(raw.won)?active.games.filter(id=>raw.won.includes(id)):[];
 if(active&&medals.includes(active.key))won.splice(0,won.length,...active.games);
 // A partial or malformed event cannot silently award a medal.
 if(active&&won.length===active.games.length&&!medals.includes(active.key))medals.push(active.key);
 return {key:active?.key||'',won,medals:medals.sort().slice(-52)};
}
export function applyEventResult(saved,startedKey,result,now=new Date()){
 const data=normalizeEvents(saved,now),event=currentEvent(now);
 if(!event||startedKey!==event.key||!result||result.won!==true||!SINGLEPLAYER_IDS.includes(result.id)||!event.games.includes(result.id)||!Object.hasOwn(DIFFICULTY,result.tier)||result.tier==='easy'||data.won.includes(result.id))return {data,advanced:false,awarded:false};
 data.won.push(result.id);
 const awarded=data.won.length===event.games.length&&!data.medals.includes(event.key);
 if(awarded)data.medals.push(event.key);
 return {data:normalizeEvents(data,now),advanced:true,awarded};
}
