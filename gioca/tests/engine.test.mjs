import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHARACTERS,QUESTIONS,PRODUCTIONS,CONNECTIONS,BOSS_ROSTER,
  normalise,findCharacter,getCharacterPool,getDistance,getQuestionPool,
  getProductionPool,getConnectionSets,getBossPool,timelineCorrectCount
} from '../engine.js';

test('catalogo personaggi: ID e nomi univoci',()=>{
  const ids=CHARACTERS.map(x=>x.id),names=CHARACTERS.map(x=>normalise(x.name));
  assert.equal(new Set(ids).size,ids.length);
  assert.equal(new Set(names).size,names.length);
  assert.ok(CHARACTERS.length>=50);
});
test('tutte le domande hanno quattro opzioni e risposta valida',()=>{
  assert.ok(QUESTIONS.length>=40);
  for(const q of QUESTIONS){
    assert.ok(q.id&&q.q&&Array.isArray(q.a));
    assert.equal(q.a.length,4);
    assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4);
    assert.equal(new Set(q.a.map(normalise)).size,4);
  }
});
test('normalizzazione e alias riconoscono nomi accentati e varianti',()=>{
  assert.equal(normalise('Spider-Gwen'),'spidergwen');
  assert.equal(findCharacter('Tony Stark')?.id,'tony');
  assert.equal(findCharacter('Wade Wilson')?.id,'deadpool');
  assert.equal(findCharacter('T’Challa')?.id,'tchalla');
});
test('protezione spoiler: senza produzioni viste restano solo i dossier comics',()=>{
  const pool=getCharacterPool(new Set(),true);
  assert.ok(pool.length>=10);
  assert.ok(pool.every(c=>c.first==='comics'));
});
test('protezione spoiler: una produzione sblocca solo i personaggi con prima apparizione compatibile',()=>{
  const pool=getCharacterPool(new Set(['im']),true);
  assert.ok(pool.some(c=>c.id==='tony'));
  assert.ok(pool.every(c=>c.first==='comics'||c.first==='im'));
});
test('disattivando il filtro si usa il catalogo personaggi completo',()=>{
  assert.equal(getCharacterPool(new Set(),false).length,CHARACTERS.length);
});
test('Radar restituisce distanze simmetriche da 1 a 150 e identità esatta uguale a 1',()=>{
  for(const a of CHARACTERS)for(const b of CHARACTERS.slice(0,12)){
    const d=getDistance(a,b);
    assert.ok(d>=1&&d<=150);
    assert.equal(d,getDistance(b,a));
  }
  assert.equal(getDistance(CHARACTERS[0],CHARACTERS[0]),1);
});
test('quiz con spoiler attivi mantiene le domande fumetti e filtra i film non visti',()=>{
  const pool=getQuestionPool('all',new Set(),true);
  assert.ok(pool.length>=20);
  assert.ok(pool.every(q=>q.category==='comics'||q.project===null));
  assert.ok(getQuestionPool('film',new Set(),true).length===0);
});
test('una produzione vista rende disponibili le relative domande senza aprire le altre',()=>{
  const pool=getQuestionPool('film',new Set(['im']),true);
  assert.ok(pool.length>=1);
  assert.ok(pool.every(q=>q.project==='im'));
});
test('produzioni e Chrono Scanner rispettano il filtro di visione',()=>{
  assert.equal(getProductionPool(new Set(),true).length,0);
  assert.ok(getProductionPool(new Set(['im','thor']),true).every(p=>['im','thor'].includes(p.id)));
  assert.equal(getProductionPool(new Set(),false).length,PRODUCTIONS.length);
});
test('Connections contiene quattro gruppi da quattro personaggi distinti',()=>{
  const groups=getConnectionSets();
  assert.equal(groups.length,4);
  const names=groups.flatMap(g=>g.items);
  assert.ok(groups.every(g=>g.items.length===4));
  assert.equal(new Set(names).size,16);
});
test('Boss Rush offre boss comics senza spoiler e nasconde i boss MCU non visti',()=>{
  const pool=getBossPool(new Set(),true);
  assert.ok(pool.length>=3);
  assert.ok(pool.every(b=>b.first==='comics'));
  assert.ok(getBossPool(new Set(['thor']),true).some(b=>b.first==='thor'));
});
test('il catalogo non contiene ID di domanda duplicati',()=>{
  const ids=QUESTIONS.map(q=>q.id);
  assert.equal(new Set(ids).size,ids.length);
});
test('i gruppi di collegamento corrispondono a personaggi del catalogo',()=>{
  const names=new Set(CHARACTERS.map(c=>c.name));
  for(const group of CONNECTIONS)for(const item of group.items)assert.ok(names.has(item),item);
});
test('tutti i boss hanno nome e primo riferimento valido',()=>{
  for(const boss of BOSS_ROSTER)assert.ok(boss.name&&boss.first&&boss.tag);
});

test('expanded catalog has unique identifiers and all screen references resolve',()=>{
 assert.ok(CHARACTERS.length>=90);assert.ok(QUESTIONS.length>=110);assert.ok(PRODUCTIONS.length>=110);
 const ids=new Set(PRODUCTIONS.map(p=>p.id));
 assert.equal(ids.size,PRODUCTIONS.length);
 for(const c of CHARACTERS)assert.ok(c.first==='comics'||ids.has(c.first),c.id+' '+c.first);
 for(const q of QUESTIONS)assert.ok(q.category==='comics'?q.project===null:ids.has(q.project),q.id+' '+q.project);
});
test('Radar distance 1 belongs exclusively to the exact character',()=>{
 for(const a of CHARACTERS)for(const b of CHARACTERS)assert.equal(getDistance(a,b)===1,a.id===b.id,a.id+' '+b.id);
});
test('Timeline accepts either order within equal release years',()=>{
 const a={id:'a',year:2010},b={id:'b',year:2010},c={id:'c',year:2011};
 assert.equal(timelineCorrectCount([b,a,c]),3);
 assert.equal(timelineCorrectCount([c,b,a]),1);
});
test('Connections rotates unique groups without leaking unseen character dossiers',()=>{
 for(const seen of [new Set(),new Set(['im','thor']),new Set(PRODUCTIONS.map(p=>p.id))]){
  const names=new Set(getCharacterPool(seen,true).map(c=>c.name));
  for(let i=0;i<20;i++){const groups=getConnectionSets(seen,true);assert.equal(groups.length,4);const items=groups.flatMap(g=>g.items);assert.equal(new Set(items).size,16);assert.ok(items.every(n=>names.has(n)));}
 }
});
