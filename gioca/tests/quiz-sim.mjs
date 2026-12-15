import assert from 'node:assert/strict';
import {QUESTIONS} from '../engine.js';
import {createQuestionRotation} from '../quiz-rotation.js';
import {prepareQuestion} from '../quiz-options.js';
import {quizRules,questionPoints,remainingSeconds,DIFFICULTY} from '../balance.js';

let seed=71;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
const results=[];
for(const tier of Object.keys(DIFFICULTY)){
 const rules=quizRules('quiz',tier);
 assert.deepEqual(rules,{time:17,lives:3,count:10,mult:1.2});
 for(const category of ['film','comics','all']){
  const bank=QUESTIONS.filter(q=>q.difficulty===tier&&(category==='all'||category===q.category));
  let r=createQuestionRotation(QUESTIONS,[],random),last=new Set();
  const hits=new Map(),positions=[0,0,0,0];
  let repeats=0,film=0;
  for(let i=0;i<700;i++){
   if(i%100===99)r=createQuestionRotation(QUESTIONS,JSON.parse(JSON.stringify(r.snapshot())),random);
   const round=r.select(category,tier,rules.count),current=new Set();
   assert.equal(round.length,10);
   if(category==='all')assert.equal(round.filter(q=>q.category==='film').length,5);
   for(const q of round){
    const key=r.groups.get(q.id);
    assert.equal(q.difficulty,tier);
    if(category!=='all')assert.equal(q.category,category);
    if(q.category==='film')film++;
    assert(!current.has(key));
    current.add(key);
    if(last.has(key))repeats++;
    hits.set(key,(hits.get(key)||0)+1);
    const p=prepareQuestion(q,random);
    assert.equal(p.options[p.correct],q.a[q.correct]);
    positions[p.correct]++;
    r.mark(q);
    const ms=Math.floor(random()*19000);
    const left=remainingSeconds(17000,ms);
    assert.equal(left,Math.max(0,17-Math.floor(ms/1000)));
    if(left)assert.equal(questionPoints(rules.mult,left,17),Math.round(120+48*left/17));
   }
   last=current;
  }
  assert.equal(hits.size,new Set(bank.map(q=>r.groups.get(q.id))).size);
  assert.equal(repeats,0);
  results.push({tier,category,games:700,film,repeats,coverage:hits.size,min:Math.min(...hits.values()),max:Math.max(...hits.values()),positions});
 }
}
console.log(JSON.stringify(results,null,1));
