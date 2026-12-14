// Browser end-to-end checks; all external requests blocked, no real accounts or backend.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {CHARACTERS,QUESTIONS,PRODUCTIONS,getConnectionSets} from '../engine.js';
import {BONUS_MODES} from '../rewards.js';
import {DIFFICULTY} from '../balance.js';
const browserName=process.env.ARENA_BROWSER||'chromium';
const mobile=process.env.ARENA_MOBILE==='1';
const browser=await (browserName==='webkit'?webkit:chromium).launch({headless:true});
const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile});
let page=await context.newPage();
const errors=[];
page.on('pageerror',err=>errors.push(err.message));
const origin='http://127.0.0.1:8765';
await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
await context.addInitScript(()=>{Math.random=()=>0;localStorage.setItem('mif-gioca-spoiler-v1','off');});
let v=page.locator('#game-view'),dialog=page.locator('#game-dialog');
const button=name=>v.getByRole('button',{name,exact:true});
const wait=async loc=>loc.waitFor({state:'visible',timeout:8000});
const stats=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mif-gioca-stats-v1')||'{}'));
const close=async()=>{await page.locator('#dialog-close').click();await dialog.waitFor({state:'hidden'});assert.equal(await page.locator('#arena-lobby').isVisible(),true);assert.equal(new URL(page.url()).searchParams.has('game'),false);};
async function resetPage(){await page.close();page=await context.newPage();page.on('pageerror',err=>errors.push(err.message));v=page.locator('#game-view');dialog=page.locator('#game-dialog');await page.goto(origin+'/gioca/',{waitUntil:'domcontentloaded'});}
async function open(id,launch=true){await page.locator('[data-game="'+id+'"]').click();await wait(dialog);assert.equal(new URL(page.url()).searchParams.get('game'),id);assert.equal(await page.locator('#arena-lobby').isVisible(),false);assert.equal(await dialog.evaluate(n=>n.tagName),'MAIN');await wait(v.locator('.g-briefing'));assert.equal(await v.locator('#question-timer').count(),0);if(launch)await button('Inizia partita').click();}
async function result(outcome='win'){
 await wait(v.locator('.g-result'));
 assert.equal(await v.locator('.g-result').getAttribute('data-outcome'),outcome);
 assert.equal(await v.locator('.g-result-score .big').count(),1);
 assert.equal(await v.locator('.g-result-record').count(),1);
 await wait(v.locator('.g-result-metrics'));
 const review=v.locator('.g-answer-review');
 if(await review.count()){
  assert.equal(await review.evaluate(node=>node.tagName),'DETAILS');
  assert.equal(await review.evaluate(node=>node.open),false,'answer review must be collapsed by default');
  const toggle=review.locator('summary');
  await toggle.click();
  assert.equal(await review.evaluate(node=>node.open),true,'answer review must open only after click');
  assert.equal(await review.locator('.g-answer-review-list').isVisible(),true);
  await toggle.click();
  assert.equal(await review.evaluate(node=>node.open),false,'answer review must close on second click');
 }
 assert.equal(await button('Gioca ancora').count(),1);
 assert.equal(await button('Impostazioni').count(),1);
}
async function checkNoOverflow(){
 const report=await page.evaluate(()=>{
  const root=document.documentElement,width=window.innerWidth;
  return {viewport:width,scrollWidth:root.scrollWidth,clientWidth:root.clientWidth,bodyWidth:document.body.scrollWidth,offenders:[...document.querySelectorAll('body *')].map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {tag:e.tagName,id:e.id,cls:typeof e.className==='string'?e.className:'svg',left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,position:c.position,overflow:c.overflowX};}).filter(e=>e.right>width+2||e.left<-2).sort((a,b)=>b.right-a.right).slice(0,20)};
 });
 assert.ok(report.scrollWidth<=report.viewport+2,'horizontal overflow: '+JSON.stringify(report));
}
const bossAnswers=new Map([
 ['Quale nazione governa Doctor Doom?','Latveria'],["Qual è l'identità civile del Green Goblin classico?",'Norman Osborn'],['Quale capacità distingue Magneto?','Manipolare i campi magnetici'],['Da quale regno proviene Loki?','Jotunheim'],['Chi contribuisce alla creazione di Ultron nel MCU?','Tony Stark e Bruce Banner'],['Qual è il legame di Hela con Thor?','È sua sorella maggiore'],['Quale regno intende conquistare Killmonger?','Wakanda'],["Qual è l'obiettivo di Thanos in Infinity War?",'Raccogliere le Gemme dell\'Infinito']
]);
const answers=new Map(QUESTIONS.map(q=>[q.q,q.a[q.correct]]));
for(const [q,a] of bossAnswers)answers.set(q,a);
async function answerCurrent(){const q=await v.locator('.g-question').innerText();const a=answers.get(q);assert.ok(a,'answer missing: '+q);await button(a).click();}
async function quizFinish(count){for(let i=0;i<count;i++){await v.locator('.g-match-hud .g-hud-cell[data-metric="round"] strong').filter({hasText:new RegExp('^'+(i+1)+' / '+count+'$')}).waitFor({state:'visible',timeout:8000});await wait(v.locator('.g-question'));await answerCurrent();await page.waitForTimeout(900);}await result();}
async function guess(id,input,action){await open(id);await v.locator(input).fill(CHARACTERS[0].name);await button(action).click();await result();await close();}
try{
 await page.goto(origin+'/gioca/',{waitUntil:'domcontentloaded'});
 await wait(page.locator('#g-achievements'));
  assert.equal(await page.evaluate(()=>localStorage.getItem('mif-gioca-spoiler-v1')),null,'legacy spoiler preference must be cleared');
  const initialSoundControls=page.locator('[data-arena-sound-toggle]');assert.equal(await initialSoundControls.count(),2);assert.equal(await initialSoundControls.first().isChecked(),true);await initialSoundControls.first().uncheck();assert.equal(await initialSoundControls.nth(1).evaluate(el=>el.checked),false);assert.equal(await page.evaluate(()=>localStorage.getItem('mif-gioca-sound-v1')),'off');
  await resetPage();await wait(page.locator('#g-achievements'));const persistedSoundControls=page.locator('[data-arena-sound-toggle]');assert.equal(await persistedSoundControls.first().isChecked(),false);await persistedSoundControls.first().check();assert.equal(await persistedSoundControls.nth(1).evaluate(el=>el.checked),true);assert.equal(await page.evaluate(()=>localStorage.getItem('mif-gioca-sound-v1')),'on');
  await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('#game-grid .g-card').first().evaluate(el=>getComputedStyle(el).transitionDuration),'0s');await page.emulateMedia({reducedMotion:'no-preference'});
  assert.equal(await page.locator('#game-grid [data-game]').count(),12);assert.equal(await page.locator('#game-grid .g-card-mastery').count(),12);assert.equal(await page.locator('#game-grid .g-mastery[data-rank="unranked"]').count(),12);assert.equal(await page.locator('#game-grid [data-favorite-game]').count(),12);await page.locator('[data-favorite-game="quiz"]').click();assert.equal(await page.locator('[data-favorite-game="quiz"]').getAttribute('aria-pressed'),'true');assert.deepEqual((await stats()).favorites,['quiz']);await page.locator('[data-filter="favorites"]').click();assert.equal(await page.locator('#game-grid [data-game]').count(),1);assert.equal(await page.locator('#game-grid [data-game="quiz"]').count(),1);const touchTargets=await page.locator('#arena-lobby [data-filter],#arena-lobby [data-favorite-game],#arena-lobby .g-play,#arena-lobby .g-audio-toggle').evaluateAll(nodes=>nodes.map(node=>({label:node.getAttribute('aria-label')||node.textContent.trim(),height:Math.round(node.getBoundingClientRect().height)})));assert.ok(touchTargets.length>0&&touchTargets.every(target=>target.height>=44),'touch targets below 44px: '+JSON.stringify(touchTargets));await page.locator('[data-filter="recent"]').click();assert.equal(await page.locator('#game-grid [data-game]').count(),0);assert.match(await page.locator('#game-empty').innerText(),/Nessuna attività recente/);await page.locator('[data-filter="all"]').click();assert.equal(await page.locator('#game-grid [data-game]').count(),12);
 assert.equal(await page.locator('.g-coming').count(),10);assert.equal(await page.locator('#pass-bonus-grid .is-locked').count(),7);
 assert.ok(await page.locator('#daily-date').getAttribute('datetime'));if(await page.locator('.g-arena-event-card').count()){assert.equal(await page.locator('.g-arena-event-game').count(),3);assert.ok(await page.locator('#arena-event-countdown').innerText());await checkNoOverflow();}assert.equal(await page.locator('#daily-goals .g-daily-goal').count(),2);assert.match(await page.locator('#daily-countdown').innerText(),/^\d{2}:\d{2}:\d{2}$/);
 await page.locator('#daily-start').click();await wait(v.locator('.g-briefing'));assert.ok(new URL(page.url()).searchParams.get('daily'));assert.equal(await v.locator('#briefing-difficulty').isDisabled(),true);await close();
 const summary=page.locator('#singleplayer > summary');await summary.click();assert.equal(await page.locator('#game-grid').isVisible(),false);await summary.click();await wait(page.locator('#game-grid'));
 const multi=page.locator('#multiplayer > summary');await multi.click();assert.equal(await page.locator('#local').isVisible(),false);await multi.click();await wait(page.locator('#local'));
 const initialHistory=await page.evaluate(()=>history.length);await open('mystery',false);await page.goBack();await dialog.waitFor({state:'hidden'});await page.goForward();await wait(v.locator('.g-briefing'));await close();assert.ok(await page.evaluate(()=>history.length)<=initialHistory+1);
 await open('quiz',false);const lb=page.locator('#game-leaderboard');assert.equal(await lb.isVisible(),true);if(mobile)await lb.locator('summary').click();await wait(lb.locator('#leaderboard-mode'));await lb.locator('#leaderboard-mode').selectOption('blitz');assert.equal(await lb.locator('#leaderboard-category').isVisible(),false);await v.locator('#briefing-difficulty').selectOption('expert');await v.locator('#briefing-category').selectOption('comics');assert.equal(await lb.getAttribute('data-partition'),'quiz:base:expert:comics');assert.match(await lb.innerText(),/IN ARRIVO/);assert.match(await v.locator('#briefing-metrics').innerText(),/10/);await checkNoOverflow();await close();
 assert.equal((await stats()).played||0,0,'opening a briefing must not record a game');
 await checkNoOverflow();
 await open('chrono');await wait(v.locator('.g-question'));const chronoTitle=await v.locator('.g-question').innerText();assert.ok(PRODUCTIONS.some(p=>p.title===chronoTitle),'Chrono Scanner must use the full production catalogue without per-user view history');await close();
 await open('quiz',false);assert.equal(await v.locator('#briefing-spoiler').count(),0,'the per-user spoiler control must not be present');await v.locator('#briefing-difficulty').selectOption('normal');await button('Inizia partita').click();await wait(v.locator('.g-question'));assert.equal(await v.locator('.g-life-heart.is-full').count(),3);assert.equal(await v.locator('.g-match-hud').count(),1);assert.equal(await v.locator('.g-metric-row:not(.g-timer-row)').count(),0);const qText=await v.locator('.g-question').innerText();await v.locator('.g-option').filter({hasNotText:answers.get(qText)}).first().click();await v.locator('.g-life-heart.is-empty').waitFor({state:'visible'});assert.equal(await v.locator('.g-life-heart.is-full').count(),2);await close();await open('quiz',false);await v.locator('#briefing-difficulty').selectOption('easy');await close();
 await open('mystery');assert.ok(await v.locator('.g-match-hud').isVisible());await v.locator('.g-option').first().click();assert.equal(await v.locator('.g-list-item').count(),1);
 await v.locator('#mystery-guess').fill(CHARACTERS[0].name);await v.locator('#mystery-guess').press('Enter');await result();assert.equal((await stats()).recent[0].id,'mystery');assert.equal(await v.locator('.g-result').getAttribute('data-record'),'first');assert.match(await v.locator('.g-result-mastery').innerText(),/2 vittorie al grado Bronzo/);await wait(v.locator('.g-result-rewards'));await button('Gioca ancora').click();await wait(v.locator('.g-play-panel'));assert.equal(await v.locator('.g-result').count(),0);await close();await page.locator('[data-filter="recent"]').click();assert.equal(await page.locator('#game-grid [data-game="mystery"]').count(),1);assert.equal((await page.locator('#game-grid [data-game]').first().getAttribute('data-game')),'mystery');await page.locator('[data-filter="all"]').click();
 await guess('radar','#radar-guess','Confronta');
 await guess('who','#who-guess','Conferma');
 await open('secret');await button('Mostra indizio').click();await v.locator('#secret-guess').fill(CHARACTERS[0].name);await button('Indovina').click();await result();await close();
 await open('chrono');for(let i=0;i<5;i++){const title=await v.locator('.g-question').innerText();const prod=PRODUCTIONS.find(p=>p.title===title);assert.ok(prod,title);await button(String(prod.year)).click();await button(i===4?'Risultato':'Prossima produzione').click();}await result();await close();
 await open('timeline');
 const years=new Map(PRODUCTIONS.map(p=>[p.title,p.year]));
 for(let i=0;i<24;i++){const titles=await v.locator('.g-list-item strong').allTextContents();const ys=titles.map(t=>years.get(t.replace(/^\d+\. /,'')));assert.ok(ys.every(Number.isInteger));const index=ys.findIndex((y,j)=>j>0&&y<ys[j-1]);if(index<0)break;await v.locator('.g-list-item').nth(index).getByRole('button',{name:'↑',exact:true}).click();}
 await button('Conferma ordine').click();await result();await close();
 await open('connections');for(const group of getConnectionSets(new Set(),false,()=>0)){for(const name of group.items)await button(name).click();await button('Conferma gruppo').click();}await result();await close();
 for(const [id,count] of [['quiz',10],['survival',15],['hardcore',20],['prestige',20],['boss',3]]){await open(id);await quizFinish(count);await close();}
 let saved=await stats();assert.equal(saved.played,12);assert.equal(saved.wins,12);assert.equal(Object.keys(saved.byGame).length,12);assert.equal(await page.locator('#game-grid .g-mastery-wins').first().innerText(),'1 vittorie');assert.ok(saved.missionCompletions.daily>=1);await page.locator('[data-filter="popular"]').click();assert.equal(await page.locator('#game-grid [data-game]').count(),12);await page.locator('[data-filter="all"]').click();
 await open('local');const selects=v.locator('select');await selects.nth(0).selectOption('4');await selects.nth(1).selectOption('3');await selects.nth(3).selectOption('classic');await button('Inizia sfida').click();
 for(let i=0;i<12;i++){await button('Sono pronto').click();await answerCurrent();await button('Continua').click();}
 await result('tie');await close();saved=await stats();assert.equal(saved.played,12);assert.equal(saved.local.played,1);
 for(const tier of Object.keys(DIFFICULTY)){
  await open('quiz',false);await v.locator('#briefing-difficulty').selectOption(tier);await close();
  for(const id of ['mystery','radar','quiz','chrono','timeline','survival','who','secret','connections','boss','hardcore','prestige']){
   await open(id);await wait(v.locator('.g-panel'));await close();
  }
 }
 assert.equal((await stats()).played,12,'aborted games must not count');assert.ok(await page.evaluate(()=>history.length)<=initialHistory+2,'repeated games must not accumulate history entries');
 await resetPage();await wait(page.locator('#g-achievements'));assert.equal(await page.locator('#stat-played').innerText(),'12');assert.equal(await page.locator('[data-favorite-game="quiz"]').getAttribute('aria-pressed'),'true');await open('quiz',false);assert.equal(await v.locator('#briefing-difficulty').inputValue(),'legendary');await close();
 await page.evaluate(()=>localStorage.setItem('sb-guxonnjrnavumagsgbcr-auth-token',JSON.stringify({user:{id:'00000000-0000-4000-8000-000000000001'}})));
 await resetPage();
 assert.equal(await page.locator('#stat-played').innerText(),'0','signed-in fixture must not inherit guest records');
 await page.evaluate(()=>{
  const id='00000000-0000-4000-8000-000000000001';let callback;
  const user={id,email_confirmed_at:'2026-01-01'};
  window.MIFPortalAccountClient={rpc:async name=>({data:name==='mif_community_missions'?{total_xp:0,awarded:0,missions:[]}:null,error:null}),auth:{getUser:async()=>({data:{user},error:null}),onAuthStateChange:fn=>{callback=fn;return {data:{subscription:{unsubscribe(){}}}};}},from:table=>{const query={select:()=>query,eq:()=>query,maybeSingle:async()=>({data:{user_id:id},error:null}),then:(resolve,reject)=>Promise.resolve({count:0,data:[],error:null}).then(resolve,reject)};return query;}};
  window.__arenaSignOut=()=>callback('SIGNED_OUT',null);
  window.dispatchEvent(new Event('mif-portal-account-ready'));
 });
 await wait(page.locator('#pass-bonus-grid').getByRole('button',{name:'Apri modalità'}).first());
 assert.equal(await page.locator('#pass-bonus-grid .is-locked').count(),0);
 for(const [index,mode] of Object.values(BONUS_MODES).entries()){
  await page.locator('#pass-bonus-grid').getByRole('button',{name:'Apri modalità'}).nth(index).click();
  await wait(dialog);await wait(v.locator('.g-briefing'));assert.equal(await v.locator('.g-briefing').getAttribute('data-allowed'),'true');await button('Inizia partita').click();await wait(v.locator('.g-panel'));await close();
 }
 await page.locator('#pass-bonus-grid').getByRole('button',{name:'Apri modalità'}).first().click();await wait(dialog);
 await page.evaluate(()=>window.__arenaSignOut());await dialog.waitFor({state:'hidden'});assert.equal(await page.locator('#pass-bonus-grid .is-locked').count(),7);
 await page.evaluate(()=>localStorage.removeItem('sb-guxonnjrnavumagsgbcr-auth-token'));
 await resetPage();await wait(page.locator('#g-achievements'));
 assert.equal(await page.locator('#stat-played').innerText(),'12','guest records survive authenticated fixture');assert.equal(await page.locator('[data-favorite-game="quiz"]').getAttribute('aria-pressed'),'true');
 await open('hardcore');await wait(v.locator('#question-timer'));await v.locator('.g-result').waitFor({state:'visible',timeout:12000});await result('loss');await close();
 saved=await stats();assert.equal(saved.played,13);assert.equal(saved.wins,12);
 await checkNoOverflow();
 if(mobile){await page.setViewportSize({width:320,height:740});await checkNoOverflow();await page.setViewportSize({width:844,height:390});await checkNoOverflow();await open('mystery');await close();}
 assert.deepEqual(errors,[]);
 console.log('ARENA_BROWSER_PASS '+browserName+' '+(mobile?'mobile':'desktop')+' · 12 completions · 60 tier launches · local 4-player · 7 pass modes · persistence');
}finally{await browser.close();}
