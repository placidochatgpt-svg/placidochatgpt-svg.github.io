import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validSocialId,validSearch,socialCard,socialActions,socialError} from '../../account/social-model.js';
import {notificationView} from '../../account/notification-model.js';
const id='00000000-0000-4000-8000-000000000001';
test('social cards allow only community fields and safe avatar names',()=>{
 const card=socialCard({id,username:'MarvelFan',level:5,avatar:'https://evil.example/',email:'hidden@example.com',admin:true,tiktok_username:'hidden',equipped:{title:3,evil:6},relation:'friend'});
 assert.deepEqual(card,{id,username:'MarvelFan',level:5,avatar:'tva',equipped:{title:3},relation:'friend'});
 assert.equal(socialCard({id:'invalid',username:'MarvelFan'}),null);
 assert.equal(socialCard({id,username:'<script>'}),null);
});
test('search accepts bounded literal username prefixes only',()=>{
 assert.ok(validSocialId(id));assert.ok(validSearch('Mar'));assert.ok(validSearch('  MarvelFan '));
 for(const q of ['ab','%ab','a<script>','x'.repeat(25),'a b',null])assert.equal(validSearch(q),false);
});
test('requests can only be accepted from the incoming state in the interface',()=>{
 assert.ok(socialActions('incoming').includes('accept'));assert.ok(!socialActions('outgoing').includes('accept'));
 assert.ok(socialActions('outgoing').includes('cancel'));assert.ok(socialActions('friend').includes('remove'));
 assert.ok(socialActions('none').includes('request'));assert.ok(socialError({message:'REQUEST_LIMIT'}).includes('20'));
});
test('friendship notifications link to community and never expose sender data',()=>{
 for(const kind of ['friend_request','friend_accepted'])assert.equal(notificationView({kind,href:'https://evil.example/'}).href,'/account/#social');
});
test('social API access is isolated and does not grant XP or multiplayer',()=>{
 const js=readFileSync(new URL('../../account/social.js',import.meta.url),'utf8');
 assert.match(js,/rpc\('mif_social'/);assert.match(js,/browserUserId\(\)===c\.id/);
 assert.ok(!js.includes('mif_site_xp_sessions')&&!js.includes('.insert(')&&!js.includes('.upsert('));
 const html=readFileSync(new URL('../../account/index.html',import.meta.url),'utf8');
 assert.match(html,/id="social-visible" type="checkbox" disabled/);assert.match(html,/id="social" hidden/);
});
