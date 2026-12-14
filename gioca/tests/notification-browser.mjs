// Real browser UI with isolated account/DB mocks. No external network or production data.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
const browserName=process.env.ARENA_BROWSER||'chromium',mobile=process.env.ARENA_MOBILE==='1';
const browser=await (browserName==='webkit'?webkit:chromium).launch({headless:true});
const context=await browser.newContext({viewport:mobile?{width:320,height:700}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile});
const page=await context.newPage(),errors=[];
const origin='http://127.0.0.1:8765';
page.on('pageerror',e=>errors.push(e.message));
await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
await page.addInitScript(()=>{localStorage.setItem('sb-guxonnjrnavumagsgbcr-auth-token',JSON.stringify({user:{id:'00000000-0000-4000-8000-000000000001'}}));});
try{
 await page.goto(origin+'/gioca/',{waitUntil:'domcontentloaded'});
 await page.evaluate(async()=>{
  const uid='00000000-0000-4000-8000-000000000001';
  const user={id:uid,email_confirmed_at:'2026-01-01'};
  const rows=[
   {id:'a',kind:'level',value:5,article_id:null,created_at:'2026-12-14T12:00:00Z',read_at:null,user_id:uid},
   {id:'b',kind:'reply',value:null,article_id:'doom-123',created_at:'2026-12-14T11:00:00Z',read_at:null,user_id:uid},
   {id:'c',kind:'medal',value:101,article_id:null,created_at:'2026-12-14T10:00:00Z',read_at:'2026-12-14T10:05:00Z',user_id:uid},
   {id:'d',kind:'friend_request',value:null,article_id:null,created_at:'2026-12-14T09:00:00Z',read_at:null,user_id:uid},
   {id:'e',kind:'friend_accepted',value:null,article_id:null,created_at:'2026-12-14T08:00:00Z',read_at:null,user_id:uid},
   {id:'f',kind:'mission',value:50,article_id:null,created_at:'2026-12-14T07:00:00Z',read_at:null,user_id:uid},
   {id:'foreign',kind:'level',value:99,created_at:'2026-12-14T12:05:00Z',read_at:null,user_id:'00000000-0000-4000-8000-000000000002'}
  ];
  const client={rpc:async name=>({error:name==='mif_sync_notifications'?null:Error('Unexpected RPC')}),from:table=>{
   if(table!=='mif_notifications')throw Error('Unexpected table '+table);
   let filters=[],head=false,start=0,end=19,update=null;
   const q={select:(fields,options)=>{head=options?.head===true;return q;},eq:(k,v)=>{filters.push(r=>r[k]===v);return q;},is:(k,v)=>{filters.push(r=>r[k]===v);return q;},order:()=>q,range:(a,b)=>{start=a;end=b;return q;},update:values=>{update=values;return q;},then:(resolve,reject)=>{
    const selected=rows.filter(r=>filters.every(f=>f(r)));
    if(update){selected.forEach(r=>Object.assign(r,update));return Promise.resolve({error:null}).then(resolve,reject);}
    return Promise.resolve({error:null,count:selected.length,data:head?null:structuredClone(selected.slice(start,end+1))}).then(resolve,reject);
   }};return q;
  }};
  const mod=await import('/account/notification-center.js?v=4');window.__notificationTestStop=mod.stopNotificationCenter;window.__notificationTestRows=rows;mod.startNotificationCenter(client,user);
 });
 const bell=page.locator('#mif-notification-button'),panel=page.locator('#mif-notification-center'),badge=page.locator('#mif-notification-badge');
 await bell.waitFor({state:'visible'});await page.waitForFunction(()=>document.querySelector('#mif-notification-badge')?.textContent==='5');
 assert.equal(await panel.isVisible(),false);
 await bell.click();await panel.waitFor({state:'visible'});
 await panel.getByText('Livello 5 raggiunto',{exact:true}).waitFor();
 assert.equal(await panel.getByText('Livello 99 raggiunto',{exact:true}).count(),0);
 assert.equal(await panel.getByRole('link',{name:'Apri Gioca'}).getAttribute('href'),'/gioca/#pass-bonus-lv-5');
 assert.equal(await panel.getByRole('link',{name:'Apri la notizia'}).getAttribute('href'),'/marvel-news/#notizia/doom-123');
 await panel.getByText('Nuova richiesta di amicizia',{exact:true}).waitFor();
 assert.equal(await panel.getByRole('link',{name:'Vedi richieste'}).getAttribute('href'),'/account/#social');
 assert.equal(await panel.getByRole('link',{name:'Vedi amici'}).getAttribute('href'),'/account/#social');
 assert.equal(await panel.getByRole('link',{name:'Vedi missioni'}).getAttribute('href'),'/account/#community-missions');
 assert.equal(await panel.getByText('+50 XP accreditati nel Community Pass.',{exact:true}).count(),1);
 await panel.getByRole('button',{name:'Non lette',exact:true}).click();
 await page.waitForFunction(()=>document.querySelectorAll('#mif-notification-center .mif-n-item').length===5);
 await panel.getByRole('button',{name:'Segna letta',exact:true}).first().click();
 await page.waitForFunction(()=>document.querySelector('#mif-notification-badge')?.textContent==='4');
 await panel.getByRole('button',{name:'Segna tutte come lette'}).click();
 await panel.getByText('Hai letto tutte le notifiche.',{exact:true}).waitFor();
 await badge.waitFor({state:'hidden'});
 await panel.getByRole('button',{name:'Tutte',exact:true}).click();
 await page.waitForFunction(()=>document.querySelectorAll('#mif-notification-center .mif-n-item').length===6);
 const layout=await page.evaluate(()=>{const r=document.getElementById('mif-notification-center').getBoundingClientRect();return {left:r.left,right:r.right,width:innerWidth,scroll:document.documentElement.scrollWidth};});
 assert.ok(layout.left>=0&&layout.right<=layout.width+1&&layout.scroll<=layout.width+2,JSON.stringify(layout));
 await page.keyboard.press('Escape');await panel.waitFor({state:'hidden'});
 await bell.click();await panel.waitFor({state:'visible'});
 await page.evaluate(()=>window.__notificationTestStop());await bell.waitFor({state:'detached'});
 assert.equal(await panel.count(),0);
 assert.ok(await page.evaluate(()=>window.__notificationTestRows.find(r=>r.id==='foreign').read_at===null));
 assert.deepEqual(errors,[]);
 console.log('NOTIFICATION_BROWSER_PASS '+browserName+' '+(mobile?'mobile':'desktop')+' · isolation, badge, filter, read, friend and mission links, close, layout, signout');
}finally{await browser.close();}
