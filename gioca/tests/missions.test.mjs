import test from 'node:test';
import assert from 'node:assert/strict';
import {periods,normalizeMissions,applyMissionResult,missionStatus} from '../missions.js';
const at=s=>new Date(s);
const monday=at('2026-12-14T12:00:00Z');
test('Rome midnight and Monday boundaries in winter',()=>{
 assert.equal(periods(at('2026-12-13T22:59:59Z')).week,'2026-12-07');
 assert.equal(periods(at('2026-12-13T23:00:00Z')).week,'2026-12-14');
 assert.equal(periods(at('2026-12-13T23:00:00Z')).day,'2026-12-14');
});
test('Rome midnight during summer time',()=>{
 assert.equal(periods(at('2026-07-12T21:59:59Z')).day,'2026-07-12');
 assert.equal(periods(at('2026-07-12T22:00:00Z')).week,'2026-07-13');
});
test('daily rotation is independent of play and weekly status survives day rollover',()=>{
 let s=applyMissionResult(null,'quiz',true,monday);
 s=normalizeMissions(s,at('2026-12-15T12:00:00Z'));
 assert.equal(s.daily.played,0);assert.equal(s.weekly.played,1);
 assert.notEqual(periods(monday).dailyTarget,periods(at('2026-12-15T12:00:00Z')).dailyTarget);
 assert.equal(normalizeMissions(s,at('2026-12-21T12:00:00Z')).weekly.played,0);
});
test('weekly counts unique game wins, excludes local multiplayer and unknown modes',()=>{
 let s=null;
 for(const id of ['quiz','quiz','radar','mystery','local','unknown'])s=applyMissionResult(s,id,true,monday);
 for(let i=0;i<4;i++)s=applyMissionResult(s,'quiz',false,monday);
 assert.equal(s.weekly.played,8);assert.equal(s.weekly.wonGames.length,3);
 assert.equal(missionStatus(s,monday)[1].complete,true);
});
test('a daily loss counts completion but cannot grant a victory',()=>{
 let s=null;for(let i=0;i<3;i++)s=applyMissionResult(s,'quiz',false,monday);
 assert.equal(missionStatus(s,monday)[0].complete,false);
 s=applyMissionResult(s,'radar',true,monday);
 assert.equal(missionStatus(s,monday)[0].complete,true);
});
test('malformed storage and duplicate game identifiers are sanitized',()=>{
 const s=normalizeMissions({daily:{key:'2026-12-14',played:-9,wins:'7',wonGames:['quiz','quiz','local']}},monday);
 assert.equal(s.daily.played,0);assert.equal(s.daily.wins,0);assert.deepEqual(s.daily.wonGames,[]);
 const valid=normalizeMissions({daily:{key:'2026-12-14',played:2,wins:2,wonGames:['quiz','quiz','local']}},monday);
 assert.deepEqual(valid.daily.wonGames,['quiz']);
});
