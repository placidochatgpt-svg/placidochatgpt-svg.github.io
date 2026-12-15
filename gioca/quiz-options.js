import {shuffle} from './engine.js?v=40';
export function prepareQuestion(q,random=Math.random){
 const options=shuffle(q.a.map((text,index)=>({text,correct:index===q.correct})),random);
 return {id:q.id,q:q.q,options:options.map(x=>x.text),correct:options.findIndex(x=>x.correct),why:q.why||''};
}
