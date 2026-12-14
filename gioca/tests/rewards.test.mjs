import test from 'node:test';
import assert from 'node:assert/strict';
import {BONUS_MODES,requiredGameLevel,canPlay,achievementStatus,newAchievements,countMissionTransitions} from '../rewards.js';
import {applyMissionResult,missionStatus} from '../missions.js';
test('all bonus variants require the exact Pass level, all base games remain guest-accessible',()=>{
 for(const [key,mode] of Object.entries(BONUS_MODES)){
  const level=Number(key);
  assert.equal(requiredGameLevel(mode.id,mode.variant),level);
  assert.equal(canPlay(mode.id,'',null),true);
  assert.equal(canPlay(mode.id,mode.variant,null),false);
  assert.equal(canPlay(mode.id,mode.variant,level-1),false);
  assert.equal(canPlay(mode.id,mode.variant,level),true);
  assert.equal(canPlay(mode.id,mode.variant,100),true);
 }
 assert.equal(canPlay('quiz','unknown',100),false);
 assert.equal(canPlay('prestige','legendary',99),false);
 assert.equal(canPlay('boss','legendary',60),true);
});
test('local achievements do not grant any XP and clamp progress',()=>{
 const status=achievementStatus({played:50,wins:30,byGame:{quiz:{played:30,wins:30}},local:{played:3}});
 assert.equal(status.length,10);
 assert.ok(status.every(a=>a.progress<=a.goal&&!('xp' in a)));
 assert.equal(status.find(a=>a.id==='gold').complete,true);
 assert.equal(status.find(a=>a.id==='party').complete,true);
 assert.equal(status.find(a=>a.id==='versatile').complete,false);
});
test('achievement notification fires only when a milestone is crossed',()=>{
 assert.deepEqual(newAchievements({played:0},{played:1}).map(a=>a.id),['first']);
 assert.deepEqual(newAchievements({played:1},{played:2}),[]);
 assert.deepEqual(newAchievements({wins:4},{wins:5}).map(a=>a.id),['wins5']);
});
test('a completed mission is counted once per period',()=>{
 const now=new Date('2026-12-14T12:00:00Z');
 let s=null,counts={};
 for(let i=0;i<8;i++){
  const before=missionStatus(s,now);
  s=applyMissionResult(s,['quiz','radar','mystery'][i%3],true,now);
  counts=countMissionTransitions(counts,before,missionStatus(s,now));
 }
 assert.deepEqual(counts,{daily:1,weekly:1});
 const later=new Date('2026-12-15T12:00:00Z');
 for(let i=0;i<3;i++){const before=missionStatus(s,later);s=applyMissionResult(s,'quiz',true,later);counts=countMissionTransitions(counts,before,missionStatus(s,later));}
 assert.deepEqual(counts,{daily:2,weekly:1});
});
test('invalid saved counters cannot grant achievements',()=>{
 const status=achievementStatus({played:'100',wins:-1,byGame:{fake:{played:10,wins:10}},missionCompletions:{daily:NaN},local:{played:Infinity}});
 assert.ok(status.every(a=>!a.complete));
});
