import test from 'node:test';
import assert from 'node:assert/strict';
import {localSetup,localQuestionCount,localPoints,localRanking,updateLocalStats} from '../local.js';
test('valid configurations allow 2 to 4 players and equal rounds',()=>{
 for(let n=2;n<=4;n++)for(const r of [3,5,10]){
  const setup=localSetup(Array(n).fill(''),r,'classic');
  assert.equal(setup.total,n*r);assert.equal(setup.players.length,n);
  const turns=Array(n).fill(0);for(let i=0;i<setup.total;i++)turns[i%n]++;
  assert.deepEqual(turns,Array(n).fill(r));
 }
});
test('invalid player counts, duplicate names and modes are rejected',()=>{
 assert.equal(localSetup(['A'],'3','classic'),null);
 assert.equal(localSetup(['A',' a '],3,'classic'),null);
 assert.equal(localSetup(['A','B'],4,'classic'),null);
 assert.equal(localSetup(['A','B'],3,'ranked'),null);
});
test('insufficient spoiler-safe pool cannot cause unequal turns',()=>{
 assert.equal(localQuestionCount(9,2,5),0);
 assert.equal(localQuestionCount(10,2,5),10);
 assert.equal(localQuestionCount(39,4,10),0);
 assert.equal(localQuestionCount(40,4,10),40);
});
test('classic ignores speed and timed awards a speed bonus',()=>{
 assert.equal(localPoints(true,'classic',1.2,15),120);
 assert.equal(localPoints(true,'timed',1.2,15),180);
 assert.equal(localPoints(false,'timed',1.2,15),0);
});
test('ties across multiple players preserve all co-winners',()=>{
 const players=[{name:'A',score:40},{name:'B',score:80},{name:'C',score:80},{name:'D',score:0}];
 const result=localRanking(players);assert.equal(result.tie,true);
 assert.deepEqual(result.winners.map(p=>p.name),['B','C']);assert.equal(players[0].name,'A');
});
test('local stats use individual best and do not persist player names',()=>{
 const players=[{name:'A',score:300},{name:'B',score:300}];
 const s=updateLocalStats(null,players,'timed');
 assert.deepEqual(s,{played:1,ties:1,best:300,classic:0,timed:1});
 assert.deepEqual(updateLocalStats(s,[{name:'A',score:400},{name:'B',score:200}],'classic'),{played:2,ties:1,best:400,classic:1,timed:1});
});
