import {QUESTIONS} from '../gioca/engine.js';
import {createQuestionRotation} from '../gioca/quiz-rotation.js';
const {groups}=createQuestionRotation(QUESTIONS);
const stop=new Set('quali quale chi cosa dove come quando nei del della delle allo alla che nel nella degli dai dei una film serie fumetti marvel personaggio viene per con dal dalla qual primo nome'.split(' '));
const words=text=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().match(/[a-z0-9]+/g).filter(w=>!stop.has(w)&&(w.length>2||/^\d+$/.test(w)));
const rows=QUESTIONS.map(q=>({q,tokens:new Set(words(q.q+' '+q.a[q.correct])),answer:words(q.a[q.correct]).join(' ')}));
const pairs=[];
for(let start=0;start<rows.length;start+=100){
 for(let i=start;i<Math.min(start+100,rows.length);i++){
  const a=rows[i];
  for(let j=0;j<i;j++){
   const b=rows[j];
   if(a.q.category!==b.q.category||groups.get(a.q.id)===groups.get(b.q.id))continue;
   const max=Math.max(a.tokens.size,b.tokens.size);
   if(max<3||Math.min(a.tokens.size,b.tokens.size)<max*.65)continue;
   let common=0;
   for(const w of a.tokens)if(b.tokens.has(w))common++;
   const score=2*common/(a.tokens.size+b.tokens.size);
   if(score>=(a.answer===b.answer ? .76 : .85))pairs.push([a.q.id,b.q.id,+score.toFixed(3)]);
  }
 }
}
console.log(JSON.stringify(pairs.sort((a,b)=>b[2]-a[2]),null,1));
