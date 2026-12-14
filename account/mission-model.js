// Community mission status is displayed from the server; local game records never grant XP.
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const dateOnly=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
export function missionStatus(raw){
 if(!raw||!integer(raw.total_xp,0,Number.MAX_SAFE_INTEGER)||raw.total_xp%10!==0||!Array.isArray(raw.missions))throw Error('Mission status unavailable');
 const missions=[];
 for(const m of raw.missions){
  if(!m||typeof m.key!=='string'||!/^[a-z0-9-]{1,60}$/.test(m.key)||!['daily','weekly','event'].includes(m.kind)||typeof m.title!=='string'||!m.title.trim()||m.title.length>100||!dateOnly(m.start)||!dateOnly(m.end)||m.start>=m.end||!integer(m.target,1,30)||!integer(m.progress,0,m.target)||!integer(m.xp,10,100)||m.xp%10!==0)continue;
  if(m.kind==='daily'&&(m.key!=='daily'||m.target!==3||m.xp!==10))continue;
  if(m.kind==='weekly'&&(m.key!=='weekly'||m.target!==4||m.xp!==30))continue;
  missions.push({key:m.key,kind:m.kind,title:m.title,start:m.start,end:m.end,target:m.target,progress:m.progress,xp:m.xp,claimed:m.claimed===true,active:m.active===true});
 }
 return {totalXP:raw.total_xp,awarded:integer(raw.awarded,0,Number.MAX_SAFE_INTEGER)&&raw.awarded%10===0?raw.awarded:0,missions};
}
export function missionDescription(m){
 return m.kind==='daily'?'Ottieni 3 accrediti di attività nel portale (6 minuti attivi).':m.kind==='weekly'?'Ottieni almeno un accredito di attività in 4 giorni diversi della settimana.':'Ottieni almeno un accredito di attività in '+m.target+' giorni diversi durante l’evento.';
}
export function missionPeriod(m){
 const f=new Intl.DateTimeFormat('it-IT',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 const start=new Date(m.start+'T00:00:00Z'),last=new Date(Date.parse(m.end+'T00:00:00Z')-86400000);
 return m.kind==='daily'?f.format(start):f.format(start)+' – '+f.format(last);
}
export function missionState(m){
 if(m.claimed)return 'Premio accreditato';
 if(m.progress>=m.target)return 'Completata · accredito in corso';
 return m.active?'In corso':'Terminata';
}
