import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {QUESTIONS} from '../engine.js';
import {DIFFICULTY} from '../balance.js';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
const origin='http://127.0.0.1:8765';
const bank=new Map(QUESTIONS.map(q=>[q.q,q]));
async function check([width,height]){
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000,isMobile:width<1000});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('ERR_BLOCKED_BY_CLIENT'))errors.push(m.text())});
 await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort('blockedbyclient'));
 page.setDefaultTimeout(7000);
 await page.goto(origin+'/gioca/');
 const loc=s=>page.locator(s);
 const history=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mif-gioca-stats-v1:quiz-seen-v1')||'[]'));
 for(const tier of Object.keys(DIFFICULTY))for(const cat of ['film','all','comics']){
  await loc('[data-game="quiz"]').click();
  await loc('#briefing-difficulty').selectOption(tier);
  await loc('#briefing-category').selectOption(cat);
  await page.getByRole('button',{name:'Inizia partita',exact:true}).click();
  const q=bank.get(await loc('.g-question').textContent());
  assert.equal(q.difficulty,tier);
  if(cat!=='all')assert.equal(q.category,cat);
  assert.equal((await history()).at(-1),q.id);
  assert.equal(await loc('.g-life-heart.is-full').count(),3);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(tier==='easy'&&cat==='film'){
   const heartSizes=()=>loc('.g-life-heart').evaluateAll(nodes=>nodes.map(n=>[n.offsetWidth,n.offsetHeight]));
   const before=await heartSizes();
   const wrong=async()=>{
    const item=bank.get(await loc('.g-question').textContent());
    await loc('.g-option').evaluateAll((buttons,answer)=>{
     const b=buttons.find(b=>b.textContent!==answer);
     b.click();b.click();
    },item.a[item.correct]);
   };
   await wrong();
   assert.equal(await loc('.g-life-heart.is-full').count(),2);
   assert.deepEqual(await heartSizes(),before);
   const advance=()=>page.waitForFunction(()=>document.querySelector('.g-option:enabled'));
   await advance();
   await loc('#question-feedback').getByText('Tempo scaduto.').waitFor({timeout:20000});
   assert.equal(await loc('.g-life-heart.is-full').count(),1);
   await advance();
   await wrong();
   const review=loc('.g-answer-review');
   await review.waitFor();
   assert.equal(await review.evaluate(n=>n.open),false);
   await review.locator('summary').click();
   assert.equal(await loc('.g-answer-review-item').count(),3);
   assert.equal(await loc('.g-answer-review-explanation').first().textContent(),q.why);
   assert((await loc('.g-answer-review-correct').first().textContent()).includes(q.a[q.correct]));
  }
  if(tier==='normal'&&cat==='all'){
   let total=0;
   for(let i=0;i<10;i++){
    await page.waitForFunction(()=>document.querySelector('.g-option:enabled'));
    const item=bank.get(await loc('.g-question').textContent());
    await loc('.g-option').evaluateAll((buttons,answer)=>{
     const b=buttons.find(b=>b.textContent===answer);
     b.click();b.click();
    },item.a[item.correct]);
    const points=Number((await loc('#question-feedback').textContent()).match(/\+(\d+)/)[1]);
    assert(points>=120&&points<=168);
    total+=points;
    await page.getByRole('button',{name:'Continua',exact:true}).click();
   }
   assert.equal(Number((await loc('.g-result-score strong').textContent()).replaceAll('.','')),total);
   assert.equal(await loc('.g-answer-review-item').count(),10);
  }
  await loc('#dialog-close').click();
  if(cat==='film'){
   const saved=await history();
   await page.reload();
   assert.deepEqual(await history(),saved);
  }
 }
 const guest=await history();
 const key='sb-guxonnjrnavumagsgbcr-auth-token';
 await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({user:{id:'00000000-0000-4000-8000-000000000001'}})),key);
 await page.reload();
 assert.equal(await loc('#stat-played').innerText(),'0');
 await loc('[data-game="quiz"]').click();
 await page.getByRole('button',{name:'Inizia partita',exact:true}).click();
 await loc('.g-question').waitFor();
 assert.deepEqual(await history(),guest);
 await page.evaluate(k=>localStorage.removeItem(k),key);
 await page.reload();
 assert.deepEqual(await history(),guest);
 console.log(width,await history().then(x=>x.length),[...new Set(errors)]);
 assert.deepEqual(errors,[]);
 await page.close();
}
try{await Promise.all([[1440,900],[768,1024],[390,844]].map(check));}finally{await browser.close();}
