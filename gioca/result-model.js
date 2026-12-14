// Present the completed match, not hypothetical XP or competitive awards.
const count=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0;
const metric=(label,value)=>({label,value:String(value)});
const ratio=(a,b)=>count(a)+' / '+count(b);
export function resultRecord(score,priorBest,played){
 const value=count(score),prior=count(priorBest);
 const known=count(played)>0||prior>0;
 return {score:value,previous:known?prior:null,best:Math.max(value,prior),delta:known?value-prior:null,status:!known?'first':value>prior?'new':value===prior?'equal':'below'};
}
export function resultMetrics(s,answered,timelineMatches=0){
 if(!s)return [];
 switch(s.id){
 case 'mystery':return [metric('Domande utilizzate',ratio(s.qIndex,s.questions?.length)),metric('Ipotesi',s.tried?.length??0)];
 case 'radar':return [metric('Confronti',s.history?.length??0),metric('Distanza migliore',s.history?.length?Math.min(...s.history.map(h=>count(h.distance))):'—')];
 case 'who':return [metric('Tentativi utilizzati',s.tried?.length??answered)];
 case 'secret':return [metric('Indizi rivelati',ratio(s.revealed,3)),metric('Tentativi utilizzati',s.tried?.length??answered)];
 case 'connections':return [metric('Gruppi trovati',ratio(s.solved?.length,4)),metric('Errori',s.mistakes)];
 case 'timeline':return [metric('Posizioni corrette',ratio(timelineMatches,s.order?.length))];
 case 'local':return [metric('Giocatori',s.localPlayers?.length??0),metric('Turni completati',answered)];
 default:{
  const total=count(answered),correct=Math.min(total,count(s.correct)),items=[metric('Risposte corrette',ratio(correct,total)),metric('Precisione',total?Math.round(correct/total*100)+'%':'—')];
  if(s.id!=='chrono')items.push(metric('Vite rimaste',ratio(s.lives,s.initialLives)));
  return items;
 }
 }
}
