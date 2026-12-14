// Defensive local-storage normalization. Not a cryptographic anti-cheat boundary.
import {SINGLEPLAYER_IDS,normalizeMissions} from './missions.js';
import {DIFFICULTY} from './balance.js';
import {normalizeDaily} from './daily-challenge.js?v=2';
import {normalizeEvents} from './events.js?v=1';
import {BONUS_MODES} from './rewards.js?v=2';
const ids=[...SINGLEPLAYER_IDS,'local'];
const MAX_COUNT=100000000,MAX_SCORE=100000;
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value)?value:{};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)?o[k]:undefined;
export function safeCount(value,limit=MAX_COUNT){
 return Number.isSafeInteger(value)&&value>=0?Math.min(value,limit):0;
}
export function normalizeStats(input,now=new Date()){
 const raw=object(input),best={},byGame={};
 const bestRaw=object(own(raw,'best')),gamesRaw=object(own(raw,'byGame'));
 for(const id of ids){
  const b=own(bestRaw,id),entry=own(gamesRaw,id);
  if(b!==undefined)best[id]=safeCount(b,MAX_SCORE);
  if(entry!==undefined){
   const g=object(entry),played=safeCount(own(g,'played')),difficulty={},tiers=object(own(g,'difficulty'));
   for(const tier of Object.keys(DIFFICULTY)){
    const value=own(tiers,tier);
    if(value!==undefined)difficulty[tier]=safeCount(value,MAX_SCORE);
   }
   byGame[id]={played,wins:Math.min(played,safeCount(own(g,'wins'))),difficulty};
   best[id]=Math.max(best[id]||0,...Object.values(difficulty));
  }
 }
 const favorites=[...new Set((Array.isArray(own(raw,'favorites'))?own(raw,'favorites'):[]).filter(id=>SINGLEPLAYER_IDS.includes(id)))].slice(0,SINGLEPLAYER_IDS.length);
 const recent=[],seenRecent=new Set(),recentRaw=Array.isArray(own(raw,'recent'))?own(raw,'recent'):[],bonus=Object.values(BONUS_MODES);
 for(const item of recentRaw.slice(0,32)){
  const entry=object(item),id=own(entry,'id'),variant=own(entry,'variant')||'',at=own(entry,'at');
  if(!SINGLEPLAYER_IDS.includes(id)||typeof variant!=='string'||variant.length>32||(variant&&!bonus.some(mode=>mode.id===id&&mode.variant===variant))||typeof at!=='string'||at.length>40||!Number.isFinite(Date.parse(at))||Date.parse(at)>now.getTime()+60000)continue;
  const key=id+'|'+variant;if(seenRecent.has(key))continue;seenRecent.add(key);recent.push({id,variant,at});if(recent.length===8)break;
 }
 const played=safeCount(own(raw,'played')),localRaw=object(own(raw,'local')),localPlayed=safeCount(own(localRaw,'played'));
 const classic=Math.min(localPlayed,safeCount(own(localRaw,'classic')));
 const local={played:localPlayed,ties:Math.min(localPlayed,safeCount(own(localRaw,'ties'))),best:safeCount(own(localRaw,'best'),MAX_SCORE),classic,timed:Math.min(localPlayed-classic,safeCount(own(localRaw,'timed')))};
 const m=object(own(raw,'missionCompletions')),lastRaw=object(own(raw,'last'));
 const last=ids.includes(own(lastRaw,'id'))&&typeof own(lastRaw,'at')==='string'&&lastRaw.at.length<=40&&Number.isFinite(Date.parse(lastRaw.at))?{id:lastRaw.id,at:lastRaw.at,score:safeCount(own(lastRaw,'score'),MAX_SCORE),won:lastRaw.won===true}:null;
 return {played,wins:Math.min(played,safeCount(own(raw,'wins'))),questions:safeCount(own(raw,'questions')),best,byGame,local,missions:normalizeMissions(own(raw,'missions'),now),missionCompletions:{daily:Math.min(played,safeCount(own(m,'daily'))),weekly:Math.min(played,safeCount(own(m,'weekly')))},last,dailyChallenge:normalizeDaily(own(raw,'dailyChallenge'),now),arenaEvents:normalizeEvents(own(raw,'arenaEvents'),now),favorites,recent};
}
export function parseStats(raw,now=new Date()){
 if(typeof raw!=='string'||raw.length>65536)return null;
 try{const parsed=JSON.parse(raw);return parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?normalizeStats(parsed,now):null;}catch{return null;}
}
export function validResult(match,id,score,won,answered){
 return !!match&&!match.finished&&match.id===id&&ids.includes(id)&&typeof won==='boolean'&&Number.isFinite(score)&&score>=0&&score<=MAX_SCORE&&Number.isSafeInteger(answered)&&answered>=0&&answered<=100;
}
export function scopedSeen(read,scope,base,allowed){
 try{
  if(!scope||typeof scope.current!=='function'||typeof scope.key!=='function')return new Set();
  const uid=scope.current(),key=scope.key(base,uid);
  if(typeof key!=='string'||!key||uid===undefined)return new Set();
  const raw=read(key);
  if(typeof raw!=='string'||raw.length>262144)return new Set();
  const values=JSON.parse(raw),known=new Set(allowed);
  if(!Array.isArray(values))return new Set();
  return new Set(values.filter(x=>typeof x==='string'&&known.has(x)));
 }catch{return new Set();}
}

// A verified Pass belongs to the identity that opened this Arena instance.
export function arenaPassIdentity(scope,current,user){
 return typeof scope==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(scope)&&scope===current&&scope===user?.id&&!!user.email_confirmed_at;
}
