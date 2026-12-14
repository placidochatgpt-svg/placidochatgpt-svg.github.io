// Cross-module release contracts: no backend, real account or external network.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BONUS_MODES,bonusAnchor,bonusHref,canPlay} from '../rewards.js';
import {notificationView} from '../../account/notification-model.js';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const account=read('../../account/index.html'),arena=read('../index.html'),games=read('../games.js');
const anchors=html=>new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
test('all seven game rewards match the Community Pass and notification deep links',async()=>{
 const originalWindow=globalThis.window,originalDocument=globalThis.document;
 let pass;
 try{
  globalThis.window={addEventListener(){}};
  globalThis.document={addEventListener(){}};
  pass=await import('../../account/site-progression.js');
 }finally{
  if(originalWindow===undefined)delete globalThis.window;else globalThis.window=originalWindow;
  if(originalDocument===undefined)delete globalThis.document;else globalThis.document=originalDocument;
 }
 assert.equal(pass.REWARDS.length,100);
 assert.deepEqual(pass.GAME_REWARDS.map(r=>r.level),Object.keys(BONUS_MODES).map(Number));
 assert.equal(pass.BONUS_REWARDS.length,5);
 assert.equal(pass.passState(0).level,1);
 assert.equal(pass.passState(Math.ceil(pass.THRESHOLDS[99]/10)).level,100);
 for(const reward of pass.GAME_REWARDS){
  const level=reward.level,mode=BONUS_MODES[level];
  assert.equal(notificationView({kind:'level',value:level},pass.REWARDS).href,bonusHref(level));
  assert.equal(bonusHref(level),'/gioca/#'+bonusAnchor(level));
  assert.equal(canPlay(mode.id,mode.variant,level-1),false);
  assert.equal(canPlay(mode.id,mode.variant,level),true);
 }
 assert.match(games,/card\.id=bonusAnchor\(reward\.level\)/);
});
test('notification and account deep links resolve to real local sections',()=>{
 const ids=anchors(account);
 for(const row of [{kind:'friend_request'},{kind:'friend_accepted'},{kind:'mission',value:50},{kind:'level',value:2},{kind:'tiktok'}]){
  const href=notificationView(row).href;
  assert.ok(href.startsWith('/account/#'),href);
  assert.ok(ids.has(href.split('#')[1]),href);
 }
 for(const [,id] of account.matchAll(/href="\/gioca\/#([^"]+)"/g))assert.ok(anchors(arena).has(id),id);
});
test('guest play and deferred online features remain visibly distinct',()=>{
 const online=[...arena.matchAll(/<article class="g-card online">.*?<\/article>/g)].map(m=>m[0]);
 assert.equal(online.length,10);
 for(const card of online){assert.ok(card.includes('IN ARRIVO'));assert.ok(!card.includes('data-game='));}
 assert.ok(arena.includes('id="singleplayer"'));
 assert.ok(!games.includes('mif_community_missions')&&!games.includes('mif_site_xp_sessions'));
});
