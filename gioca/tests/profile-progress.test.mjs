import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {arenaStatsKey,readArenaStats,arenaSummary,guestImportCandidate,GUEST_ARENA_KEY} from '../profile-progress.js';
import {BONUS_MODES,bonusAnchor,bonusHref} from '../rewards.js';
const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002';
test('guest, account A and account B use separate keys; malformed scope fails closed',()=>{
 assert.equal(arenaStatsKey(null),GUEST_ARENA_KEY);
 assert.notEqual(arenaStatsKey(a),arenaStatsKey(b));
 assert.notEqual(arenaStatsKey(a),GUEST_ARENA_KEY);
 assert.equal(arenaStatsKey('unavailable'),null);
 const store=new Map([[GUEST_ARENA_KEY,'{"played":9}'],[arenaStatsKey(a),'{"played":3}']]);
 assert.equal(readArenaStats(k=>store.get(k),null).played,9);
 assert.equal(readArenaStats(k=>store.get(k),a).played,3);
 assert.equal(readArenaStats(k=>store.get(k),b),null);
 assert.equal(readArenaStats(()=>{throw Error('must not read');},'unavailable'),null);
});
test('legacy guest records remain available and are only eligible for explicit import into an empty profile',()=>{
 const store=new Map([[GUEST_ARENA_KEY,'{"played":9,"wins":5}']]);
 const read=k=>store.get(k);
 assert.equal(guestImportCandidate(read,a).played,9);
 assert.equal(guestImportCandidate(read,null),null);
 assert.equal(guestImportCandidate(read,'unavailable'),null);
 store.set(arenaStatsKey(a),'{"played":1}');
 assert.equal(guestImportCandidate(read,a),null);
 assert.equal(guestImportCandidate(read,b).played,9);
 assert.equal(readArenaStats(read,null).played,9);
});
test('profile summary exposes only bounded local statistics, not XP or entitlement',()=>{
 const summary=arenaSummary({played:6,wins:100,best:{quiz:800},local:{played:3},byGame:{quiz:{played:6,wins:5}},xp:999999,admin:true});
 assert.equal(summary.played,6);assert.equal(summary.wins,6);assert.equal(summary.best,800);
 assert.equal(summary.local,3);assert.ok(summary.achievements>=3);
 assert.equal(summary.totalAchievements,10);
 assert.ok(!('xp' in summary)&&!('admin' in summary));
});
test('every real game reward links to the matching Arena card; account and notification use shared mapping',()=>{
 for(const level of Object.keys(BONUS_MODES)){
  assert.equal(bonusAnchor(level),'pass-bonus-lv-'+level);
  assert.equal(bonusHref(level),'/gioca/#pass-bonus-lv-'+level);
 }
 assert.equal(bonusHref(4),'/gioca/#pass-bonus');
 const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
 assert.match(read('../../account/account.js'),/action\.href=bonusHref\(r\.level\)/);
 assert.match(read('../../account/account.js'),/link\.href=bonusHref\(100\)/);
 assert.match(read('../games.js'),/card\.id=bonusAnchor\(reward\.level\)/);
 assert.match(read('../../account/progress-notices.js'),/bonusHref\(game\.level\)/);
 assert.match(read('../../account/progress-notices.js'),/site-progression\.js\?v=9/);
});
