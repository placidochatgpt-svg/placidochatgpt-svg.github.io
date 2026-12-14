// Local-only objectives. Calendar boundaries follow Europe/Rome; no server or XP awards.
export const SINGLEPLAYER_IDS=Object.freeze(['mystery','radar','quiz','chrono','timeline','survival','who','secret','connections','boss','hardcore','prestige']);
const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'});
const dayMs=86400000;
function count(value){return Number.isSafeInteger(value)&&value>=0?Math.min(value,1000000):0;}
function dateKey(date){return date.toISOString().slice(0,10);}
export function periods(now=new Date()){
 const parts=Object.fromEntries(formatter.formatToParts(now).map(x=>[x.type,x.value]));
 const day=new Date(Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day)));
 const week=new Date(day.getTime()-((day.getUTCDay()+6)%7)*dayMs);
 return {day:dateKey(day),week:dateKey(week),dailyTarget:2+(Math.floor(day.getTime()/dayMs)%2+2)%2};
}
function cleanPeriod(value,key){
 const old=value&&value.key===key?value:{};
 const played=count(old.played),wins=Math.min(played,count(old.wins));
 return {key,played,wins,wonGames:SINGLEPLAYER_IDS.filter(id=>Array.isArray(old.wonGames)&&old.wonGames.includes(id)).slice(0,wins)};
}
export function normalizeMissions(saved,now=new Date()){
 const p=periods(now);
 return {daily:cleanPeriod(saved?.daily,p.day),weekly:cleanPeriod(saved?.weekly,p.week)};
}
export function applyMissionResult(saved,id,won,now=new Date()){
 const progress=normalizeMissions(saved,now);
 if(!SINGLEPLAYER_IDS.includes(id))return progress;
 for(const p of [progress.daily,progress.weekly]){
  p.played=count(p.played+1);
  if(won===true){
   p.wins=count(p.wins+1);
   if(!p.wonGames.includes(id))p.wonGames.push(id);
  }
 }
 return progress;
}
export function missionStatus(saved,now=new Date()){
 const p=periods(now),progress=normalizeMissions(saved,now);
 return [
  {period:'Giornaliera',key:p.day,goals:[{label:'Completa partite singleplayer',value:progress.daily.played,target:p.dailyTarget},{label:'Vinci una partita',value:progress.daily.wins,target:1}]},
  {period:'Settimanale',key:p.week,goals:[{label:'Completa partite singleplayer',value:progress.weekly.played,target:8},{label:'Vinci in giochi diversi',value:progress.weekly.wonGames.length,target:3}]}
 ].map(m=>({...m,complete:m.goals.every(g=>g.value>=g.target)}));
}
