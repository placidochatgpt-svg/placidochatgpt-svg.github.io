import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const home=readFileSync(new URL('../../index.html',import.meta.url),'utf8');
test('home introduces the released Arena as an active linked portal card',()=>{
 const card=home.match(/<a class="portal-card" href="\/gioca\/"[^>]*>.*?<\/a>/s)?.[0];
 assert.ok(card);assert.match(card,/12 giochi singleplayer/);assert.doesNotMatch(card,/In arrivo/);
 assert.match(home,/<div class="home-hero-actions">.*?href="\/gioca\/"/s);
});
test('home community entry reflects test-only account access and leaves shop deferred',()=>{
 assert.match(home,/href="\/account\/\?test=1#hero-pass"/);
 assert.match(home,/funzioni account sono attualmente in fase di test/);
 assert.match(home,/<div class="portal-card pending"[^>]*>.*?<h3>Shop<\/h3>.*?In arrivo<\/span><\/div>/s);
});
