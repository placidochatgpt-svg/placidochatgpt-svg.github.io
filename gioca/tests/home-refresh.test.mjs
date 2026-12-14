import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const script=scripts.find(s=>s.includes('async function loadLatest'));
test('home news pauses background requests and preserves last successful render',async()=>{
 const nodes=[],events={},intervals=[];let requests=0,replaces=0,mode='ok',release;
 const target={replaceChildren(){replaces++;nodes.length=0;},append(x){nodes.push(x);}};
 const doc={hidden:false,getElementById:()=>target,addEventListener:(k,f)=>events[k]=f,createElement:()=>({className:'',textContent:'',append(){}})};
 const fixture={schema:'marvel-news-published-v1',items:[]};
 const context=vm.createContext({document:doc,window:{setInterval:f=>intervals.push(f)},fetch:async()=>{requests++;if(mode==='error')throw Error('offline');if(mode==='slow')await new Promise(r=>release=r);return {ok:true,json:async()=>fixture};}});
 vm.runInContext(script,context);
 await new Promise(setImmediate);assert.equal(requests,1);assert.equal(replaces,1);
 await intervals[0]();assert.equal(requests,2);assert.equal(replaces,1);
 doc.hidden=true;await intervals[0]();assert.equal(requests,2);
 doc.hidden=false;mode='error';events.visibilitychange();await new Promise(setImmediate);assert.equal(requests,3);assert.equal(replaces,1);
 mode='slow';const pending=intervals[0]();await Promise.resolve();await intervals[0]();assert.equal(requests,4);release();await pending;assert.equal(replaces,1);
});
test('release calendar has visibility guard, single-flight fetch and unchanged data guard',()=>{
 const s=scripts.find(s=>s.includes('function renderFeatureArt'));
 assert.ok(s);new vm.Script(s);
 assert.match(s,/if\(document\.hidden\|\|calendarBusy\)return/);
 assert.match(s,/if\(key!==calendarKey\)/);
 assert.match(s,/if\(rows\.length&&!document\.hidden\)tick\(\)/);
 assert.match(s,/img\.loading='lazy'/);
});
