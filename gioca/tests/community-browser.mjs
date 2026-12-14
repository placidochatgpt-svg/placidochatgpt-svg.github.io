// Exercise the real account markup and community modules with an isolated RPC fixture.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
const browserName=process.env.ARENA_BROWSER||'chromium',mobile=process.env.ARENA_MOBILE==='1';
const browser=await (browserName==='webkit'?webkit:chromium).launch({headless:true});
const context=await browser.newContext({viewport:mobile?{width:320,height:700}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile});
const page=await context.newPage(),errors=[];
const origin='http://127.0.0.1:8765';
page.on('pageerror',e=>errors.push(e.message));
await context.route('**/*',route=>{
 const url=route.request().url();
 if(url.startsWith(origin+'/account/account.js?'))return route.fulfill({contentType:'application/javascript',body:'// Isolated community fixture; no real authentication.'});
 return url.startsWith(origin+'/')?route.continue():route.abort();
});
try{
 await page.goto(origin+'/account/#social',{waitUntil:'domcontentloaded'});
 await page.evaluate(async()=>{
  const uid='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002',third='00000000-0000-4000-8000-000000000003';
  const key='sb-guxonnjrnavumagsgbcr-auth-token';
  localStorage.setItem(key,JSON.stringify({user:{id:uid}}));
  const user={id:uid,email_confirmed_at:'2026-01-01'};
  const social=await import('/account/social.js?v=5');
  const missions=await import('/account/community-missions.js?v=2');
  const {missionStatus}=await import('/account/mission-model.js');
  const card=(id,username,relation)=>({id,username,relation,level:5,avatar:'arc',equipped:{title:3},email:'private-fixture@example.invalid'});
  const incoming=card(other,'MarvelFriend','incoming');
  const candidate=card(third,'CosmicFan','none');
  let visible=false,relationships=[incoming],blocked=[],slowResolve=null;
  const calls=[];
  const client={rpc:async(name,args)=>{
   if(name!=='mif_social')throw Error('Unexpected RPC '+name);
   calls.push(structuredClone(args));
   const action=args.p_action;
   let data;
   if(action==='settings')data={visible};
   else if(action==='visibility'){visible=args.p_visible;data={visible};}
   else if(action==='list')data={relationships,blocked};
   else if(action==='search'){
    if(args.p_query==='SlowFan')return new Promise(resolve=>{slowResolve=()=>resolve({data:[candidate],error:null});});
    data=args.p_query==='Cosmic'?[{...candidate,relation:relationships.find(r=>r.id===third)?.relation||'none'}]:[];
   }else if(action==='profile')data=relationships.find(r=>r.id===args.p_target)||candidate;
   else if(action==='accept'){relationships=relationships.map(r=>r.id===args.p_target?{...r,relation:'friend'}:r);data={};}
   else if(action==='request'){relationships.push({...candidate,relation:'outgoing'});data={};}
   else if(action==='cancel'){relationships=relationships.filter(r=>r.id!==args.p_target);data={};}
   else if(action==='block'){relationships=relationships.filter(r=>r.id!==args.p_target);blocked.push({id:other,username:'MarvelFriend'});data={};}
   else if(action==='unblock'){blocked=blocked.filter(r=>r.id!==args.p_target);data={};}
   else throw Error('Unexpected action '+action);
   return {data:structuredClone(data),error:null};
  }};
  // Reveal the signed-in layout without booting external authentication.
  for(const id of ['social','community-missions']){
   for(let p=document.getElementById(id).parentElement;p&&p!==document.body;p=p.parentElement){p.hidden=false;if(p.tagName==='DETAILS')p.open=true;}
  }
  window.__communityFixture={calls,social,missions,client,user,switchAccount(){localStorage.setItem(key,JSON.stringify({user:{id:third}}));social.stopSocial();missions.resetCommunityMissions();slowResolve?.();},hasSlow:()=>!!slowResolve};
  social.startSocial(client,user);
  const initialMissions=missionStatus({total_xp:30,awarded:0,missions:[
   {key:'daily',kind:'daily',title:'Agente in missione',start:'2026-12-14',end:'2026-12-15',target:3,progress:2,xp:10,claimed:false,active:true},
   {key:'weekly',kind:'weekly',title:'Guardiano della settimana',start:'2026-12-14',end:'2026-12-21',target:4,progress:4,xp:30,claimed:true,active:true},
   {key:'multiverse-2026-12',kind:'event',title:'Operazione Multiverso',start:'2026-12-14',end:'2027-01-01',target:5,progress:1,xp:50,claimed:false,active:true}
  ]});
  missions.renderCommunityMissions(initialMissions);
  window.__communityFixture.repeatMissions=()=>missions.renderCommunityMissions({...initialMissions,awarded:30});
 });
 const social=page.locator('#social'),visibility=page.locator('#social-visible'),incoming=page.locator('#social-incoming'),friends=page.locator('#social-friends'),results=page.locator('#social-results'),query=page.locator('#social-query');
 await incoming.getByText('MarvelFriend',{exact:true}).waitFor();
 assert.equal(await visibility.isChecked(),false);
 const shortcut=page.locator('#profile-shortcuts a[href="#social"]');
 await shortcut.waitFor({state:'visible'});
 await page.evaluate(()=>{document.getElementById('social').open=false;});
 await shortcut.click();
 assert.ok(await social.evaluate(n=>n.open));
 assert.ok(await page.evaluate(()=>document.activeElement===document.querySelector('#social > summary')));
 assert.equal(await page.locator('#profile-shortcuts a[href="#backup-panel"]').isVisible(),false);
 await page.evaluate(()=>{location.hash='#backup-panel';document.getElementById('backup-panel').hidden=false;});
 await page.waitForFunction(()=>document.getElementById('backup-panel').open);
 await page.evaluate(()=>{document.getElementById('backup-panel').hidden=true;location.hash='#social';});
 await page.locator('#social-incoming').getByText('MarvelFriend',{exact:true}).waitFor();
 await page.evaluate(()=>{window.__sameIncoming=document.querySelector('#social-incoming article');window.__listCalls=window.__communityFixture.calls.filter(x=>x.p_action==='list').length;});
 await social.locator('#social-refresh').click();
 await page.waitForFunction(()=>window.__communityFixture.calls.filter(x=>x.p_action==='list').length>window.__listCalls);
 assert.ok(await page.evaluate(()=>window.__sameIncoming===document.querySelector('#social-incoming article')),'Unchanged friendship row was rebuilt');
 await visibility.check();
 await page.waitForFunction(()=>document.querySelector('#social-visible').checked&&!document.querySelector('#social-visible').disabled);
 await incoming.getByRole('button',{name:'Accetta · MarvelFriend',exact:true}).click();
 await friends.getByText('MarvelFriend',{exact:true}).waitFor();
 const profileTrigger=friends.getByRole('button',{name:'Vedi profilo · MarvelFriend',exact:true});
 await profileTrigger.focus();await page.keyboard.press('Enter');
 const profile=page.locator('#social-profile-card');
 await profile.getByText('MarvelFriend',{exact:true}).waitFor();
 assert.ok(!(await profile.innerText()).includes('private-fixture'));
 assert.equal(await profile.getAttribute('aria-label'),'Profilo di MarvelFriend');
 assert.ok(await profile.getByRole('button',{name:'Chiudi'}).evaluate(n=>document.activeElement===n));
 await page.keyboard.press('Escape');
 await profile.waitFor({state:'hidden'});
 assert.ok(await profileTrigger.evaluate(n=>document.activeElement===n));
 await query.fill('Cosmic');await social.getByRole('button',{name:'Cerca',exact:true}).click();
 await results.getByText('CosmicFan',{exact:true}).waitFor();
 await results.getByRole('button',{name:'Aggiungi'}).click();
 await results.getByRole('button',{name:'Annulla richiesta'}).waitFor();
 await results.getByRole('button',{name:'Annulla richiesta'}).click();
 await results.getByRole('button',{name:'Aggiungi'}).waitFor();
 page.once('dialog',d=>d.accept());
 await friends.getByRole('button',{name:'Blocca · MarvelFriend',exact:true}).click();
 await friends.getByText('Nessuna amicizia.',{exact:false}).waitFor();
 await social.getByText('Utenti bloccati',{exact:true}).click();
 const blocked=page.locator('#social-blocked');
 await blocked.getByText('MarvelFriend',{exact:true}).waitFor();
 page.once('dialog',d=>d.accept());
 await blocked.getByRole('button',{name:'Sblocca',exact:true}).click();
 await blocked.getByText('Nessun utente bloccato.',{exact:true}).waitFor();
 await page.evaluate(()=>{location.hash='#community-missions';});
 const missions=page.locator('#community-missions');
 await missions.getByText('Operazione Multiverso',{exact:true}).waitFor();
 assert.equal(await missions.locator('article').count(),3);
 assert.ok(await page.evaluate(()=>{const card=document.querySelector('#community-missions article');window.__communityFixture.repeatMissions();return card===document.querySelector('#community-missions article');}),'Unchanged mission card was rebuilt');
 assert.equal(await missions.locator('#community-missions-xp').innerText(),'30 XP');
 assert.equal(await missions.getByText('Premio accreditato',{exact:true}).count(),1);
 assert.deepEqual(await missions.locator('progress').evaluateAll(nodes=>nodes.map(n=>[n.value,n.max])),[[2,3],[4,4],[1,5]]);
 const boxes=await page.locator('#community-missions .mif-mission-card').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;}));
 assert.ok(boxes.every(Boolean),'Mission cards overflow viewport');
 await query.fill('SlowFan');await social.getByRole('button',{name:'Cerca',exact:true}).click();
 await page.waitForFunction(()=>window.__communityFixture.hasSlow());
 await page.evaluate(()=>window.__communityFixture.switchAccount());
 await social.waitFor({state:'hidden'});await missions.waitFor({state:'hidden'});
 assert.equal(await results.locator('article').count(),0);
 assert.equal(await missions.locator('article').count(),0);
 assert.deepEqual(errors,[]);
 console.log('COMMUNITY_BROWSER_PASS '+browserName+' '+(mobile?'mobile':'desktop')+' · privacy default, visibility, friendship, profile, block/unblock, missions, account switch');
}finally{await browser.close();}
