import test from 'node:test';
import assert from 'node:assert/strict';
import {DIFFICULTY,getTier,quizRules,questionPoints,scaledPoints,remainingSeconds,yearOptions,deductionAnswer} from '../balance.js';
const tiers=Object.keys(DIFFICULTY);
assert.deepEqual(Object.values(DIFFICULTY).map(t=>t.label),['Facile','Medio','Difficile','Esperto','Leggendario']);
test('other minigames retain their tiered challenge settings',()=>{
 assert.equal(tiers.length,5);
 for(let i=1;i<tiers.length;i++){
  const a=getTier(tiers[i-1]),b=getTier(tiers[i]);
  assert.ok(b.time<a.time&&b.mult>a.mult);
  for(const key of ['lives','radar','mysteryQuestions','mysteryGuesses','whoAttempts','secretAttempts','connectionMistakes'])assert.ok(b[key]<=a[key],key);
  for(const key of ['chronoCount','timelineCount','bossCount'])assert.ok(b[key]>=a[key],key);
 }
});
test('timed quiz difficulty changes question tier only, never time, lives or score multiplier',()=>{
 const modes=[
  ['quiz','',[10,17,3,1.2]],
  ['quiz','blitz',[15,10,3,1.38]],
  ['survival','',[15,17,3,1.2]],
  ['hardcore','',[20,8,1,1.2]],
  ['prestige','',[20,17,3,1.2]],
  ['prestige','marathon',[30,10,3,1.38]],
  ['prestige','legendary',[40,7,1,1.5]]
 ];
 for(const tier of tiers)for(const [id,variant,expected] of modes){
  const rules=quizRules(id,tier,variant);
  assert.deepEqual([rules.count,rules.time,rules.lives,Number(rules.mult.toFixed(2))],expected,id+' '+variant+' '+tier);
 }
});
test('quiz modes preserve their full length and hardcore one-life rule',()=>{
 for(const tier of tiers){
  assert.equal(quizRules('quiz',tier).count,10);
  assert.equal(quizRules('survival',tier).count,15);
  assert.equal(quizRules('hardcore',tier).count,20);
  assert.equal(quizRules('hardcore',tier).lives,1);
  assert.equal(quizRules('prestige',tier).count,20);
  assert.equal(quizRules('prestige',tier,'marathon').count,30);
  assert.equal(quizRules('prestige',tier,'legendary').count,40);
  assert.equal(quizRules('prestige',tier,'legendary').lives,1);
 }
});
test('speed reward is bounded at 40 percent independent of timer duration',()=>{
 for(const key of tiers){const d=getTier(key);assert.equal(questionPoints(d.mult,d.time,d.time),Math.round(140*d.mult));assert.equal(questionPoints(d.mult,0,d.time),Math.round(100*d.mult));assert.equal(questionPoints(d.mult,999,d.time),Math.round(140*d.mult));}
 assert.ok(questionPoints(2.2,8,8)>questionPoints(1,22,22));
 assert.equal(scaledPoints(1000,'legendary'),2200);
});
test('timer follows actual elapsed time and clamps expired results',()=>{
 assert.equal(remainingSeconds(8000,0),8);
 assert.equal(remainingSeconds(8000,4501),4);
 assert.equal(remainingSeconds(8000,8000),0);
 assert.equal(remainingSeconds(8000,20000),0);
});
test('Chrono uses unique options and near years on hard tiers',()=>{
 const options=yearOptions(2018,[2000,2008,2016,2017,2018,2018,2019,2025],'hard',()=>0.5);
 assert.equal(new Set(options).size,4);assert.deepEqual([...options].sort((a,b)=>a-b),[2016,2017,2018,2019]);
});
test('Mystery answer is derived from the hidden dossier',()=>{
 const question={test:c=>c.role==='eroe'};
 assert.equal(deductionAnswer(question,{role:'eroe'}),true);
 assert.equal(deductionAnswer(question,{role:'villain'}),false);
});
