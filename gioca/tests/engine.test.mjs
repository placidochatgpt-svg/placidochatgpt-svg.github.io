import test from 'node:test';
import assert from 'node:assert/strict';
import {FILM_EXPANSION_QUESTIONS} from '../question-bank/film-expansion.js';
import {COMICS_EXPANSION_QUESTIONS} from '../question-bank/comics-expansion.js';
import {COMICS_CORE_QUESTIONS} from '../question-bank/comics-core.js';
import {
  CHARACTERS,QUESTIONS,PRODUCTIONS,CONNECTIONS,BOSS_ROSTER,
  normalise,findCharacter,getCharacterPool,getDistance,getQuestionPool,getMixedQuestionPool,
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
test('il catalogo personaggi completo è uguale indipendentemente dallo storico visualizzazioni',()=>{
  assert.equal(getCharacterPool(new Set(),false).length,CHARACTERS.length);
  assert.equal(getCharacterPool(new Set(['im','thor']),false).length,CHARACTERS.length);
});
test('Radar restituisce distanze simmetriche da 1 a 150 e identità esatta uguale a 1',()=>{
  for(const a of CHARACTERS)for(const b of CHARACTERS.slice(0,12)){
    const d=getDistance(a,b);
    assert.ok(d>=1&&d<=150);
    assert.equal(d,getDistance(b,a));
  }
  assert.equal(getDistance(CHARACTERS[0],CHARACTERS[0]),1);
});
test('il quiz usa il catalogo completo mantenendo separate le categorie',()=>{
  const all=getQuestionPool('all','all');
  assert.equal(all.length,QUESTIONS.length);
  assert.equal(getQuestionPool('film','all').length,QUESTIONS.filter(q=>q.category==='film').length);
  assert.equal(getQuestionPool('comics','all').length,QUESTIONS.filter(q=>q.category==='comics').length);
});
test('Misto campiona in modo bilanciato Film e Fumetti senza duplicare domande',()=>{
 const even=getMixedQuestionPool('easy',10,()=>0.5);
 assert.equal(even.length,10);
 assert.equal(even.filter(q=>q.category==='film').length,5);
 assert.equal(even.filter(q=>q.category==='comics').length,5);
 assert.equal(new Set(even.map(q=>q.id)).size,10);
 const odd=getMixedQuestionPool('normal',15,()=>0.5);
 assert.equal(odd.length,15);
 assert.equal(odd.filter(q=>q.category==='film').length,8);
 assert.equal(odd.filter(q=>q.category==='comics').length,7);
 assert.equal(new Set(odd.map(q=>q.id)).size,15);
});
test('il database Quiz integra 3.546 domande importate e 32 nuove domande Film, mantenendo i cinque livelli',()=>{
  assert.equal(QUESTIONS.length,3896);
  assert.equal(new Set(QUESTIONS.map(q=>q.id)).size,QUESTIONS.length);
  const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
  assert.equal(new Set(QUESTIONS.map(q=>normalize(q.q))).size,QUESTIONS.length);
  const counts=Object.fromEntries(['easy','normal','hard','expert','legendary'].map(tier=>[tier,QUESTIONS.filter(q=>q.difficulty===tier).length]));
  assert.deepEqual(counts,{easy:646,normal:701,hard:1185,expert:761,legendary:603});
  assert.ok(QUESTIONS.every(q=>['easy','normal','hard','expert','legendary'].includes(q.difficulty)));
  assert.equal(getQuestionPool('film','easy').length,302);
  assert.equal(getQuestionPool('comics','legendary').length,352);
  assert.ok(QUESTIONS.every(q=>Array.isArray(q.a)&&q.a.length===4&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4));
});

test('Quiz film e fumetti offrono tutti i cinque livelli e il misto resta bilanciato',()=>{
 const tiers=['easy','normal','hard','expert','legendary'];
 for(const category of ['film','comics'])for(const tier of tiers)assert.ok(getQuestionPool(category,tier).length>0,category+' '+tier);
 const film=getQuestionPool('film','all').length,comics=getQuestionPool('comics','all').length;
 assert.ok(Math.abs(film-comics)/Math.max(film,comics)<0.1,'Il misto deve restare bilanciato tra Film e Fumetti');
});

test('Chrono Scanner usa tutte le produzioni indipendentemente dallo storico visualizzazioni',()=>{
  assert.equal(getProductionPool(new Set(),false).length,PRODUCTIONS.length);
  assert.equal(getProductionPool(new Set(['im']),false).length,PRODUCTIONS.length);
});
test('Connections contiene quattro gruppi da quattro personaggi distinti',()=>{
  const groups=getConnectionSets();
  assert.equal(groups.length,4);
  const names=groups.flatMap(g=>g.items);
  assert.ok(groups.every(g=>g.items.length===4));
  assert.equal(new Set(names).size,16);
});
test('Boss Rush usa il roster completo indipendentemente dallo storico visualizzazioni',()=>{
  assert.equal(getBossPool(new Set(),false).length,BOSS_ROSTER.length);
  assert.equal(getBossPool(new Set(['thor']),false).length,BOSS_ROSTER.length);
});
test('espansione Film mantiene attribuzione e fonti puntuali',()=>{
 assert.equal(FILM_EXPANSION_QUESTIONS.length,132);
 assert.ok(FILM_EXPANSION_QUESTIONS.every(q=>q.source?.startsWith('https://')&&q.sourcePool==='mcu-trivia-expansion'));
});
test('espansione Fumetti mantiene attribuzione e fonti puntuali',()=>{
 assert.equal(COMICS_EXPANSION_QUESTIONS.length,100);
 assert.ok(COMICS_EXPANSION_QUESTIONS.every(q=>q.source?.startsWith('https://')&&q.sourcePool==='mcu-comics-reference'));
});
test('catalogo editoriale Fumetti mantiene domande originali complete',()=>{
 assert.equal(COMICS_CORE_QUESTIONS.length,50);
 assert.ok(COMICS_CORE_QUESTIONS.every(q=>q.why&&q.sourcePool==='editorial-comics-core'));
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
 for(const q of QUESTIONS)assert.ok(q.project===null||ids.has(q.project),q.id+' '+q.project);
});
test('Radar distance 1 belongs exclusively to the exact character',()=>{
 for(const a of CHARACTERS)for(const b of CHARACTERS)assert.equal(getDistance(a,b)===1,a.id===b.id,a.id+' '+b.id);
});
test('Timeline accepts either order within equal release years',()=>{
 const a={id:'a',year:2010},b={id:'b',year:2010},c={id:'c',year:2011};
 assert.equal(timelineCorrectCount([b,a,c]),3);
 assert.equal(timelineCorrectCount([c,b,a]),1);
});
test('Connections genera gruppi unici usando il catalogo completo dei personaggi',()=>{
  const names=new Set(getCharacterPool(new Set(),false).map(c=>c.name));
  for(let i=0;i<20;i++){const groups=getConnectionSets(new Set(),false);assert.equal(groups.length,4);const items=groups.flatMap(g=>g.items);assert.equal(new Set(items).size,16);assert.ok(items.every(n=>names.has(n)));}
});
