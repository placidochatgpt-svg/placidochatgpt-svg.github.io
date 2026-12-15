import {createHash} from 'node:crypto';
import {readdirSync,readFileSync,existsSync,mkdirSync,renameSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {QUESTIONS,RETIRED_QUESTIONS} from '../gioca/engine.js';
import {createQuestionRotation} from '../gioca/quiz-rotation.js';
import {DIFFICULTY} from '../gioca/balance.js';
import assert from 'node:assert/strict';

const dir=fileURLToPath(new URL('../.quiz-review/',import.meta.url));
mkdirSync(dir,{recursive:true});
const hash=q=>createHash('sha256').update(JSON.stringify(q)).digest('hex');
const norm=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const read=f=>existsSync(f)?readFileSync(f,'utf8'):'';
function save(path,data){
 if(read(path)===data)return;
 writeFileSync(path+'.tmp',data);
 renameSync(path+'.tmp',path);
}
const records=new Map();
for(const name of readdirSync(dir).filter(n=>/^batch-\d+\.jsonl$/.test(n))){
 for(const line of read(dir+name).trim().split('\n')){
  const row=JSON.parse(line);
  records.set(row.id,row);
 }
}
const {groups}=createQuestionRotation(QUESTIONS);
const ids=new Set(),stems=new Map(),counts={},aliases=[];
let checked=0,next=null,reclassified=0;
for(let start=0;start<QUESTIONS.length;start+=100){
 const name='batch-'+String(start/100+1).padStart(3,'0')+'.jsonl';
 const batch=[];
 for(const q of QUESTIONS.slice(start,start+100)){
  assert(q.id&&!ids.has(q.id)&&!Object.hasOwn(RETIRED_QUESTIONS,q.id),q.id);
  ids.add(q.id);
  const stem=norm(q.q);
  assert(stem&&!stems.has(stem),q.id+' / '+stems.get(stem));
  stems.set(stem,q.id);
  let row=records.get(q.id);
  const digest=hash(q);
  if(row?.hash!==digest||row.schema!==1){
   assert(['film','comics'].includes(q.category)&&Object.hasOwn(DIFFICULTY,q.difficulty),q.id);
   assert(q.a.length===4&&q.a.every(x=>typeof x==='string'&&x.trim())&&new Set(q.a.map(norm)).size===4,q.id);
   assert(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4&&q.why.trim(),q.id);
   row={id:q.id,hash:digest,schema:1,structure:'pass',editorial:'pending'};
   checked++;
  }
  if(row.editorial==='pending'){
   next??={batch:1+start/100,id:q.id};
  }else{
   assert(row.editorial==='source-reviewed'&&row.evidence?.trim(),q.id);
   if(row.revision==='R72'){
    assert(row.note?.trim()&&new URL(row.evidence).protocol==='https:',q.id);
    assert.equal(row.tier,q.difficulty,q.id);
    assert.equal(row.answer,q.a[q.correct],q.id);
    if(row.previous!==null&&row.previous!==row.tier)reclassified++;
   }
  }
  const group=groups.get(q.id);
  if(group!==q.id)aliases.push([q.id,group]);
  batch.push(JSON.stringify({...row,group}));
  counts[row.editorial]=(counts[row.editorial]||0)+1;
 }
 save(dir+name,batch.join('\n')+'\n');
}
save(dir+'duplicates.json',JSON.stringify({retired:RETIRED_QUESTIONS,aliases},null,1)+'\n');
console.log({checked,total:ids.size,groups:new Set(groups.values()).size,counts,reclassified,next});
