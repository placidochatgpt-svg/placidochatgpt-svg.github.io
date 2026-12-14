import test from 'node:test';
import assert from 'node:assert/strict';
import {createSingleFlight,createRenderGuard,validPreference,secondsUntilChange} from '../performance.js';
import {readFileSync} from 'node:fs';
test('concurrent refreshes coalesce into one active and one follow-up operation',async()=>{
 let runs=0,active=0,maxActive=0;
 const releases=[];
 const run=createSingleFlight(async()=>{runs++;active++;maxActive=Math.max(maxActive,active);await new Promise(resolve=>releases.push(resolve));active--;});
 const first=run();await Promise.resolve();
 assert.equal(runs,1);
 assert.equal(run(),first);assert.equal(run(),first);
 releases.shift()();await new Promise(resolve=>setImmediate(resolve));
 assert.equal(runs,2);assert.equal(maxActive,1);
 releases.shift()();await first;
});
test('single-flight resets after failures',async()=>{
 let runs=0;const run=createSingleFlight(async()=>{if(++runs===1)throw new Error('test');return;});
 await assert.rejects(run());await run();assert.equal(runs,2);
});
test('render guard skips equivalent state and recognizes new data',()=>{
 const guard=createRenderGuard();
 assert.equal(guard([{played:2}]),true);
 assert.equal(guard([{played:2}]),false);
 assert.equal(guard([{played:3}]),true);
});
test('difficulty preference rejects obsolete and malformed values',()=>{
 assert.equal(validPreference('expert',['normal','expert'],'normal'),'expert');
 for(const value of [null,'','invalid','__proto__'])assert.equal(validPreference(value,['normal','expert'],'normal'),'normal');
});
test('timer wakeups align with displayed second boundaries and expiration',()=>{
 assert.equal(secondsUntilChange(8000,0),1000);
 assert.equal(secondsUntilChange(8000,1750),250);
 assert.equal(secondsUntilChange(8000,7999.2),1);
 assert.equal(secondsUntilChange(8000,8001),0);
});
test('responsive source includes narrow-screen, landscape and offscreen fallbacks',()=>{
 const css=readFileSync(new URL('../arena.css',import.meta.url),'utf8');
 const js=readFileSync(new URL('../games.js',import.meta.url),'utf8');
 assert.match(css,/@media\(max-width:380px\)/);
 assert.match(css,/orientation:landscape/);
 assert.match(css,/@supports\(content-visibility:auto\)/);
 assert.ok(js.includes('createSingleFlight(refreshPassNow)'));
 assert.ok(js.includes('secondsUntilChange(current.deadline,now)'));
 assert.ok(js.includes('target.focus({preventScroll:true})'));
});
