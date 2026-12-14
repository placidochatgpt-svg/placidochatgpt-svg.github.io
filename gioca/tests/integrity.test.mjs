import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeStats,parseStats,validResult,scopedSeen,safeCount,arenaPassIdentity} from '../integrity.js';
const now=new Date('2026-12-14T12:00:00Z');
test('invalid and oversized JSON cannot crash or enter the stats store',()=>{
 for(const raw of [null,'null','[]','{broken','"string"',' '.repeat(65537)])assert.equal(parseStats(raw,now),null);
 assert.ok(parseStats('{}',now));
});
test('legacy legitimate totals and records survive normalization',()=>{
 const s=normalizeStats({played:10,wins:4,questions:70,best:{quiz:900},byGame:{quiz:{played:5,wins:3,difficulty:{hard:850}}},local:{played:3,ties:1,classic:2,timed:1,best:450}},now);
 assert.equal(s.played,10);assert.equal(s.wins,4);assert.equal(s.best.quiz,900);assert.equal(s.byGame.quiz.wins,3);assert.equal(s.local.best,450);
 assert.deepEqual(normalizeStats(s,now),s);
});
test('unknown keys, inconsistent wins, negative and nonnumeric values are rejected',()=>{
 const raw=JSON.parse('{"played":2,"wins":99,"questions":"10","best":{"quiz":999999999,"__proto__":8,"fake":5},"byGame":{"quiz":{"played":1,"wins":5,"difficulty":{"hard":200,"fake":99}},"constructor":{"played":99}},"local":{"played":3,"ties":4,"classic":2,"timed":4},"missionCompletions":{"daily":5}}');
 const s=normalizeStats(raw,now);
 assert.equal(s.wins,2);assert.equal(s.questions,0);assert.equal(s.best.quiz,100000);assert.equal(Object.keys(s.best).length,1);assert.equal(s.byGame.quiz.wins,1);assert.deepEqual(s.byGame.quiz.difficulty,{hard:200});assert.equal(Object.keys(s.byGame).length,1);
 assert.equal(s.local.ties,3);assert.equal(s.local.timed,1);assert.equal(s.missionCompletions.daily,2);
});
test('finished or mismatched matches and impossible result values cannot be recorded',()=>{
 const m={id:'quiz'};
 assert.ok(validResult(m,'quiz',900,true,10));
 for(const args of [[{id:'quiz',finished:true},'quiz',900,true,10],[m,'boss',900,true,10],[m,'quiz',Infinity,true,10],[m,'quiz',-1,true,10],[m,'quiz',900,'true',10],[m,'quiz',900,true,101],[m,'quiz',900,true,2.1]])assert.equal(validResult(...args),false);
});
test('spoiler reads fail closed and never fall back to another profile',()=>{
 const base='seen',allowed=['im','cap'];
 let reads=[];
 const read=k=>{reads.push(k);return '["im","unknown","im",null]';};
 assert.deepEqual([...scopedSeen(read,{current:()=> 'account',key:(b,u)=>b+'::'+u},base,allowed)],['im']);
 assert.deepEqual(reads,['seen::account']);
 reads=[];
 assert.equal(scopedSeen(read,{current:()=> 'unavailable',key:()=>{throw Error('scope');}},base,allowed).size,0);
 assert.equal(scopedSeen(read,null,base,allowed).size,0);assert.deepEqual(reads,[]);
 assert.equal(scopedSeen(()=>'{',{current:()=>null,key:b=>b},base,allowed).size,0);
});
test('numeric bounds reject strings and unsafe values',()=>{
 for(const x of ['4',NaN,Infinity,-1,2.2,Number.MAX_SAFE_INTEGER+1])assert.equal(safeCount(x),0);
 assert.equal(safeCount(100,10),10);
});

test('Pass identity must match both the loaded Arena and current verified browser account',()=>{
 const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002',user={id:a,email_confirmed_at:'2026-01-01'};
 assert.equal(arenaPassIdentity(a,a,user),true);
 for(const [scope,current,u] of [[null,null,user],[a,b,user],[b,b,user],[a,a,{id:a}],[a,a,null],['unavailable','unavailable',user]])assert.equal(arenaPassIdentity(scope,current,u),false);
});

test('favorites and recent activity are normalized without losing legacy game progress',()=>{
 const s=normalizeStats({played:4,wins:2,best:{quiz:900},byGame:{quiz:{played:4,wins:2}},favorites:['quiz','quiz','fake','mystery'],recent:[{id:'quiz',variant:'blitz',at:'2026-12-14T11:00:00.000Z'},{id:'quiz',variant:'blitz',at:'2026-12-14T10:00:00.000Z'},{id:'radar',variant:'fake',at:'2026-12-14T09:00:00.000Z'},{id:'local',variant:'',at:'2026-12-14T08:00:00.000Z'},{id:'mystery',variant:'',at:'2026-12-14T07:00:00.000Z'}]},now);
 assert.deepEqual(s.favorites,['quiz','mystery']);assert.deepEqual(s.recent,[{id:'quiz',variant:'blitz',at:'2026-12-14T11:00:00.000Z'},{id:'mystery',variant:'',at:'2026-12-14T07:00:00.000Z'}]);assert.equal(s.played,4);assert.equal(s.byGame.quiz.wins,2);assert.equal(normalizeStats(s,now).favorites.length,2);
});
test('favorite and recent collections reject malformed and future entries',()=>{
 const s=normalizeStats({favorites:[null,'local','unknown',42],recent:[{id:'quiz',variant:'marathon',at:'2026-12-14T12:01:00.000Z'},{id:'quiz',variant:'',at:'invalid'},{id:'boss',variant:'legendary',at:'2026-12-14T12:00:00.000Z'}]},now);
 assert.deepEqual(s.favorites,[]);assert.deepEqual(s.recent,[{id:'boss',variant:'legendary',at:'2026-12-14T12:00:00.000Z'}]);
});
