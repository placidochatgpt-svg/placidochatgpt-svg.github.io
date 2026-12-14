// Present only public match metrics. Never expose the hidden target or correct answer.
const n=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0;
function metric(label,value,max){return {label,value:n(value),max:max===undefined?null:Math.max(1,n(max))};}
export function matchHud(s){
 if(!s||s.finished)return [];
 switch(s.id){
 case 'mystery':return [metric('Domande utilizzate',s.qIndex,s.questions?.length),metric('Tentativi rimasti',s.guesses,s.initialGuesses)];
 case 'radar':return [metric('Tentativi rimasti',s.attempts,s.initialAttempts),metric('Confronti',s.history?.length),...(s.history?.length?[metric('Distanza migliore',Math.min(...s.history.map(x=>n(x.distance))))]:[])];
 case 'who':return [metric('Tentativi rimasti',s.attempts,s.initialAttempts)];
 case 'secret':return [metric('Indizi rivelati',s.revealed,3),metric('Tentativi rimasti',s.attempts,s.initialAttempts)];
 case 'connections':return [metric('Gruppi trovati',s.solved?.length,4),metric('Carte selezionate',s.selected?.length,4),metric('Errori rimasti',n(s.maxMistakes)-n(s.mistakes),s.maxMistakes)];
 case 'timeline':return [metric('Produzioni da ordinare',s.order?.length)];
 case 'chrono':return [metric('Produzioni completate',s.answered,s.questions?.length),metric('Risposte corrette',s.correct),metric('Punti',s.score)];
 default:
  if(!Array.isArray(s.questions))return [];
  if(s.localPlayers){const p=s.localPlayers[s.index%s.localPlayers.length];return [{...metric('Turno',s.index,s.questions.length),kind:'round',completed:n(s.answered)},metric('Punti del giocatore',p?.score),metric('Risposte corrette',p?.correct)];}
  return [{...metric(s.id==='boss'?'Boss':'Domanda',s.index??Math.max(0,n(s.answered)-1),s.questions.length),kind:'round',completed:n(s.answered)},{...metric('Vite',s.lives,s.initialLives),kind:'hearts'},metric('Punti',s.score)];
 }
}
export function timerRatio(remaining,total){return Number.isFinite(remaining)&&Number.isFinite(total)&&total>0?Math.max(0,Math.min(1,remaining/total)):0;}

export function heartSlots(lives,total){const max=Math.min(10,n(total)),remaining=Math.min(max,n(lives));return Array.from({length:max},(_,i)=>i<remaining);}
