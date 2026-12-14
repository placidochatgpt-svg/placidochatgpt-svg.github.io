import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {notificationView,unreadLabel,noticePage} from '../../account/notification-model.js';
const rewards=[{level:5,name:'Quiz Blitz',type:'game'},{level:4,name:'Bronzo',type:'frame'},{level:100,name:'Pacchetto Gioca Leggendario',type:'game'}];
test('notification level, reward and game deep links are derived from the known catalog',()=>{
 assert.equal(notificationView({kind:'level',value:5},rewards).href,'/gioca/#pass-bonus-lv-5');
 assert.equal(notificationView({kind:'level',value:4},rewards).href,'/account/#hero-pass');
 assert.equal(notificationView({kind:'level',value:100},rewards).href,'/gioca/#pass-bonus-lv-100');
 assert.equal(notificationView({kind:'level',value:101},rewards),null);
 assert.equal(notificationView({kind:'level',value:'NaN'},rewards),null);
});
test('news replies accept only supported article identifiers, never external URLs',()=>{
 assert.equal(notificationView({kind:'reply',article_id:'doom-123'}).href,'/marvel-news/#notizia/doom-123');
 for(const article_id of ['https://evil.example/','../../account/','x#abc','<script>','x?y',null])assert.equal(notificationView({kind:'reply',article_id}).href,'/marvel-news/');
 assert.equal(notificationView({kind:'unknown',href:'https://evil.example/'}),null);
});
test('medals and TikTok notices use account routes, unknown medal ids fail closed',()=>{
 assert.equal(notificationView({kind:'medal',value:101},[],[{level:101,name:'Primo viaggio',bonusXP:20}]).detail,'Primo viaggio · 20 XP bonus');
 assert.equal(notificationView({kind:'medal',value:111}),null);
 assert.equal(notificationView({kind:'tiktok'}).href,'/account/#profile-editor');
});
test('unread badge and history pagination stay bounded',()=>{
 assert.equal(unreadLabel(0),'');assert.equal(unreadLabel(1),'1');assert.equal(unreadLabel(10),'9+');assert.equal(unreadLabel(-1),'');
 assert.deepEqual(noticePage(0,0),{page:0,start:0,end:19,previous:false,next:false});
 assert.deepEqual(noticePage(1,45),{page:1,start:20,end:39,previous:true,next:true});
 assert.equal(noticePage(99,45).page,2);assert.equal(noticePage(-1,45).page,0);
});
test('the notification center only reads or acknowledges rows, never inserts or assigns rewards',()=>{
 const js=readFileSync(new URL('../../account/notification-center.js',import.meta.url),'utf8');
 assert.match(js,/rpc\('mif_sync_notifications'\)/);
 assert.match(js,/update\(\{read_at:/);
 assert.ok(!js.includes('.insert(')&&!js.includes('.upsert(')&&!js.includes('mif_site_xp_sessions'));
 assert.match(js,/browserUserId\(\)===c\.id/);
});
