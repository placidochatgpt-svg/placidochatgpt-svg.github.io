// Daily local medal: separate from server XP and ordinary recurring missions.
import {SINGLEPLAYER_IDS,periods} from './missions.js';
const DAY=86400000,epoch=Date.UTC(2026,0,1),tiers=['normal','hard','expert','normal','hard','legendary'];
const dateKey=now=>periods(now).day;
const validKey=key=>typeof key==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(key)&&Number.isFinite(Date.parse(key+'T00:00:00Z'))&&new Date(key+'T00:00:00Z').toISOString().slice(0,10)===key;
const mod=(n,m)=>((n%m)+m)%m;
export function challengeForDay(key){
 if(!validKey(key))return null;
 const n=Math.floor((Date.parse(key+'T00:00:00Z')-epoch)/DAY);
 return {key,id:SINGLEPLAYER_IDS[mod(n,SINGLEPLAYER_IDS.length)],tier:tiers[mod(n,tiers.length)],category:'all'};
}
export function dailyChallenge(now=new Date()){return challengeForDay(dateKey(now));}
// Find the first instant of the next Rome day, including 23/25-hour DST days.
export function dailySecondsLeft(now=new Date()){
 const start=now.getTime(),day=dateKey(now);let lo=start,hi=start+26*3600000;
 while(hi-lo>1000){const mid=Math.floor((hi+lo)/2);if(dateKey(new Date(mid))===day)lo=mid;else hi=mid;}
 return Math.max(0,Math.ceil((hi-start)/1000));
}
export function normalizeDaily(raw,now=new Date()){
 const today=dateKey(now),cutoff=new Date(Date.parse(today+'T00:00:00Z')-364*DAY).toISOString().slice(0,10),items=Array.isArray(raw?.medals)?raw.medals:[],medals=[];
 for(const item of items.slice(-800)){
  if(!item||!validKey(item.key)||item.key>today||item.key<cutoff||medals.some(x=>x.key===item.key))continue;
  const c=challengeForDay(item.key);
  if(item.id!==c.id||item.tier!==c.tier||!Number.isSafeInteger(item.score)||item.score<0||item.score>100000)continue;
  medals.push({key:c.key,id:c.id,tier:c.tier,score:item.score});
 }
 medals.sort((a,b)=>a.key.localeCompare(b.key));
 return {medals:medals.slice(-365)};
}
export function awardDaily(saved,run,result,now=new Date()){
 const next=normalizeDaily(saved,now),c=dailyChallenge(now);
 if(!run||run.key!==c.key||run.id!==c.id||run.tier!==c.tier||run.category!=='all'||result?.id!==c.id||result?.tier!==c.tier||result?.won!==true||!Number.isSafeInteger(result.score)||result.score<0||result.score>100000||next.medals.some(m=>m.key===c.key))return {data:next,awarded:false};
 next.medals.push({key:c.key,id:c.id,tier:c.tier,score:result.score});
 return {data:normalizeDaily(next,now),awarded:true};
}
