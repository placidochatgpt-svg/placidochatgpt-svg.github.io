import test from 'node:test';
import {createQuestionRotation} from '../quiz-rotation.js';
import assert from 'node:assert/strict';
import {FILM_EXPANSION_QUESTIONS} from '../question-bank/film-expansion.js';
import {FILM_TRIVIA_QUESTIONS} from '../question-bank/film-trivia-bank.js';
import {FILM_DETAILS_QUESTIONS} from '../question-bank/film-details-expansion.js';
import {FILM_TIER_BALANCE_QUESTIONS} from '../question-bank/film-tier-balance.js';
import {COMICS_EXPANSION_QUESTIONS} from '../question-bank/comics-expansion.js';
import {COMICS_CORE_QUESTIONS} from '../question-bank/comics-core.js';
import {COMICS_CHARACTER_QUESTIONS} from '../question-bank/comics-character-data.js';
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
test('il catalogo Quiz contiene 5.277 domande con difficoltà esplicita e senza duplicati',()=>{
  assert.equal(QUESTIONS.length,5277);
  assert.equal(new Set(QUESTIONS.map(q=>q.id)).size,QUESTIONS.length);
  const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
  assert.equal(new Set(QUESTIONS.map(q=>normalize(q.q))).size,QUESTIONS.length);
  const counts=Object.fromEntries(['easy','normal','hard','expert','legendary'].map(tier=>[tier,QUESTIONS.filter(q=>q.difficulty===tier).length]));
  assert.deepEqual(counts,{easy:1074,normal:1157,hard:1007,expert:1033,legendary:1006});
  assert.ok(QUESTIONS.every(q=>['easy','normal','hard','expert','legendary'].includes(q.difficulty)));
  assert.ok(QUESTIONS.every(q=>Array.isArray(q.a)&&q.a.length===4&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4));
  assert.deepEqual(['easy','normal','hard','expert','legendary'].map(t=>getQuestionPool('film',t).length),[553,623,503,507,505]);
  assert.deepEqual(['easy','normal','hard','expert','legendary'].map(t=>getQuestionPool('comics',t).length),[521,534,504,526,501]);
});

test('espansione editoriale Film aggiunge 29 quesiti verificati e bilancia i livelli',()=>{
 assert.equal(FILM_TIER_BALANCE_QUESTIONS.length,29);
 const distribution=Object.fromEntries(['easy','normal','hard','expert','legendary'].map(t=>[t,FILM_TIER_BALANCE_QUESTIONS.filter(q=>q.difficulty===t).length]));
 assert.deepEqual(distribution,{easy:11,normal:2,hard:5,expert:3,legendary:8});
 assert.ok(FILM_TIER_BALANCE_QUESTIONS.every(q=>q.category==='film'&&q.source?.startsWith('https://')&&q.sourcePool==='editorial-film-tier-balance-20261215'));
 assert.ok(FILM_TIER_BALANCE_QUESTIONS.every(q=>q.a.length===4&&new Set(q.a).size===4&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4&&q.why));
});
test('ogni categoria e difficoltà offre almeno 500 fatti distinti dopo la deduplicazione',()=>{
 const rotation=createQuestionRotation(QUESTIONS,[],()=>0.5);
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary']){
  assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
 }
});
test('Misto riutilizza le domande dei due cataloghi senza duplicati',()=>{
 const sample=getMixedQuestionPool('all',20,()=>0.5);
 assert.equal(sample.length,20);
 assert.equal(sample.filter(q=>q.category==='film').length,10);
 assert.equal(sample.filter(q=>q.category==='comics').length,10);
 assert.equal(new Set(sample.map(q=>q.id)).size,20);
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
 assert.equal(COMICS_CORE_QUESTIONS.length,102);
 assert.ok(COMICS_CORE_QUESTIONS.every(q=>q.why&&q.sourcePool==='editorial-comics-core'));
});
test('catalogo editoriale Fumetti: 566 domande originali con fonti e revisioni tracciate',()=>{
 assert.equal(COMICS_CHARACTER_QUESTIONS.length,566);
 const distribution=Object.fromEntries(['easy','normal','expert','legendary'].map(t=>[t,COMICS_CHARACTER_QUESTIONS.filter(q=>q.difficulty===t).length]));
 assert.deepEqual(distribution,{easy:122,normal:121,expert:163,legendary:160});
 assert.ok(COMICS_CHARACTER_QUESTIONS.every(q=>q.category==='comics'&&q.sourcePool?.startsWith('editorial-comics-lore-20261215')&&q.source?.startsWith('https://')&&q.why));
 assert.ok(new Set(COMICS_CHARACTER_QUESTIONS.map(q=>q.sourcePool)).size>=20);
 assert.ok(COMICS_CHARACTER_QUESTIONS.every(q=>q.a.length===4&&new Set(q.a).size===4&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4));
 assert.deepEqual(['easy','normal','hard','expert','legendary'].map(t=>getQuestionPool('comics',t).length),[521,534,504,526,501]);
});
test('catalogo MCU trivia aggiunge 100 domande Film con fonti puntuali',()=>{
 assert.equal(FILM_TRIVIA_QUESTIONS.length,100);
 const distribution=Object.fromEntries(['easy','normal','hard','expert','legendary'].map(t=>[t,FILM_TRIVIA_QUESTIONS.filter(q=>q.difficulty===t).length]));
 assert.deepEqual(distribution,{easy:3,normal:7,hard:12,expert:33,legendary:45});
 assert.ok(FILM_TRIVIA_QUESTIONS.every(q=>q.category==='film'&&q.sourcePool==='marvel-details-trivia'&&q.source?.startsWith('https://marvelcinematicuniverse.fandom.com/wiki/')));
 assert.ok(FILM_TRIVIA_QUESTIONS.every(q=>q.a.length===4&&new Set(q.a).size===4&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4));
});

test('espansione dettagli Film contiene 427 domande italiane con fonti puntuali',()=>{
 assert.equal(FILM_DETAILS_QUESTIONS.length,427);
 const distribution=Object.fromEntries(['easy','normal','hard','expert','legendary'].map(t=>[t,FILM_DETAILS_QUESTIONS.filter(q=>q.difficulty===t).length]));
 assert.deepEqual(distribution,{easy:115,normal:79,hard:21,expert:54,legendary:158});
 assert.ok(FILM_DETAILS_QUESTIONS.every(q=>q.category==='film'&&q.sourcePool==='marvel-details-trivia-adaptation'&&q.source?.startsWith('https://')&&q.wikiSource?.startsWith('https://marvelcinematicuniverse.fandom.com/wiki/')));
 assert.ok(FILM_DETAILS_QUESTIONS.every(q=>q.a.length===4&&new Set(q.a).size===4&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4&&q.why));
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

// Editorial difficulty review: preserve manually reviewed assignments.
test('la revisione editoriale rispetta la difficoltà assegnata e corregge le risposte errate',()=>{
 const expected={
  "q_696_019": "easy",
  "q_696_021": "normal",
  "q_696_034": "easy",
  "q_696_081": "easy",
  "q_696_097": "easy",
  "q_696_117": "easy",
  "q_696_148": "easy",
  "q_696_221": "easy",
  "q_com_oss_1": "normal",
  "q_com_oss_dormammu": "normal",
  "q_com_oss_secretwars84": "hard",
  "q_com_str_1": "normal",
  "q_com_str_2": "normal",
  "q_com_ven_1": "easy",
  "q_mif_comics_core_065": "expert",
  "q_mif_comics_core_067": "expert",
  "q_mif_comics_core_069": "expert",
  "q_mif_film_details_001": "hard",
  "q_mif_film_details_003": "expert",
  "q_mif_film_details_004": "expert",
  "q_mif_film_details_009": "expert",
  "q_mif_film_details_012": "expert",
  "q_mif_film_details_013": "legendary",
  "q_mif_film_details_016": "expert",
  "q_mif_film_details_017": "expert",
  "q_mif_film_details_023": "hard",
  "q_mif_film_details_024": "expert",
  "q_mif_film_details_026": "hard",
  "q_mif_film_details_028": "expert",
  "q_mif_film_details_030": "expert",
  "q_mif_film_details_031": "expert",
  "q_mif_film_details_032": "expert",
  "q_mif_film_details_035": "hard",
  "q_mif_film_details_038": "legendary",
  "q_mif_film_details_040": "normal",
  "q_mif_film_details_044": "hard",
  "q_mif_film_details_050": "legendary",
  "q_mif_film_details_052": "expert",
  "q_mif_film_details_059": "expert",
  "q_mif_film_details_061": "legendary",
  "q_mif_film_details_062": "normal",
  "q_mif_film_details_064": "hard",
  "q_mif_film_details_069": "hard",
  "q_mif_film_details_077": "expert",
  "q_mif_film_details_078": "normal",
  "q_mif_film_details_081": "hard",
  "q_mif_film_details_083": "legendary",
  "q_mif_film_details_084": "expert",
  "q_mif_film_details_086": "expert",
  "q_mif_film_details_088": "hard",
  "q_mif_film_details_091": "hard",
  "q_mif_film_details_110": "legendary",
  "q_mif_film_details_116": "expert",
  "q_mif_film_details_158": "legendary",
  "q_mif_film_details_159": "legendary",
  "q_mif_film_details_160": "legendary",
  "q_mif_film_details_163": "legendary",
  "q_mif_film_details_165": "hard",
  "q_mif_film_details_166": "normal",
  "q_mif_film_details_167": "hard",
  "q_mif_film_details_168": "expert",
  "q_mif_film_details_170": "normal",
  "q_mif_film_details_173": "legendary",
  "q_mif_film_details_176": "legendary",
  "q_mif_film_details_177": "hard",
  "q_mif_film_details_178": "expert",
  "q_mif_film_details_183": "legendary",
  "q_mif_film_details_190": "hard",
  "q_mif_film_details_192": "expert",
  "q_mif_film_details_197": "legendary",
  "q_mif_film_details_200": "hard",
  "q_mif_film_details_204": "hard",
  "q_mif_film_details_210": "legendary",
  "q_mif_film_details_214": "normal",
  "q_mif_film_details_216": "legendary",
  "q_mif_film_details_217": "hard",
  "q_mif_film_details_220": "expert",
  "q_mif_film_details_223": "legendary",
  "q_mif_film_details_224": "expert",
  "q_mif_film_details_233": "legendary",
  "q_mif_film_details_268": "hard",
  "q_mif_film_details_279": "hard",
  "q_mif_film_details_280": "legendary",
  "q_mif_film_details_283": "legendary",
  "q_mif_film_details_288": "hard",
  "q_mif_film_details_293": "normal",
  "q_mif_film_details_323": "legendary",
  "q_mif_film_details_334": "normal",
  "q_mif_film_details_345": "legendary",
  "q_mif_film_details_356": "legendary",
  "q_mif_film_details_359": "legendary",
  "q_mif_film_details_364": "hard",
  "q_mif_film_details_366": "legendary",
  "q_mif_film_details_371": "legendary",
  "q_mif_film_details_379": "legendary",
  "q_mif_film_details_382": "expert",
  "q_mif_film_details_386": "legendary",
  "q_mif_film_details_391": "legendary",
  "q_mif_film_details_398": "legendary",
  "q_mif_film_details_423": "easy",
  "q_mif_film_details_435": "expert",
  "q_mif_film_details_448": "normal",
  "q_mif_film_details_454": "expert",
  "q_mif_mcu_001": "expert",
  "q_mif_mcu_002": "legendary",
  "q_mif_mcu_003": "hard",
  "q_mif_mcu_004": "legendary",
  "q_mif_mcu_007": "legendary",
  "q_mif_mcu_008": "expert",
  "q_mif_mcu_009": "expert",
  "q_mif_mcu_010": "expert",
  "q_mif_mcu_011": "expert",
  "q_mif_mcu_012": "expert",
  "q_mif_mcu_013": "expert",
  "q_mif_mcu_014": "legendary",
  "q_mif_mcu_015": "expert",
  "q_mif_mcu_016": "hard",
  "q_mif_mcu_017": "expert",
  "q_mif_mcu_018": "hard",
  "q_mif_mcu_019": "legendary",
  "q_mif_mcu_020": "legendary",
  "q_mif_mcu_021": "legendary",
  "q_mif_mcu_022": "normal",
  "q_mif_mcu_023": "expert",
  "q_mif_mcu_025": "expert",
  "q_mif_mcu_027": "legendary",
  "q_mif_mcu_030": "hard",
  "q_mif_mcu_031": "hard",
  "q_mif_mcu_034": "expert",
  "q_mif_mcu_035": "normal",
  "q_mif_mcu_046": "hard",
  "q_mif_mcu_047": "legendary",
  "q_mif_mcu_048": "expert",
  "q_mif_mcu_051": "expert",
  "q_mif_mcu_052": "legendary",
  "q_mif_mcu_054": "hard",
  "q_mif_mcu_055": "expert",
  "q_mif_mcu_059": "expert",
  "q_mif_mcu_060": "legendary",
  "q_mif_mcu_061": "legendary",
  "q_mif_mcu_063": "expert",
  "q_mif_mcu_066": "expert",
  "q_mif_mcu_067": "expert",
  "q_mif_mcu_068": "hard",
  "q_mif_mcu_069": "expert",
  "q_mif_mcu_070": "normal",
  "q_mif_mcu_071": "hard",
  "q_mif_mcu_073": "hard",
  "q_mif_mcu_075": "expert",
  "q_mif_mcu_079": "hard",
  "q_mif_mcu_090": "normal",
  "q_mif_mcu_092": "hard",
  "q_mif_mcu_093": "legendary",
  "q_mif_mcu_096": "legendary",
  "q_new_a_095": "easy",
  "q_new_b_004": "expert",
  "q_new_b_008": "expert",
  "q_new_b_011": "easy",
  "q_new_b_015": "expert",
  "q_new_b_020": "expert",
  "q_new_b_024": "expert",
  "q_new_b_026": "expert",
  "q_new_b_028": "expert",
  "q_new_b_035": "expert",
  "q_new_b_037": "expert",
  "q_new_b_044": "expert",
  "q_new_b_046": "expert",
  "q_new_b_048": "expert",
  "q_new_b_052": "expert",
  "q_new_b_059": "expert",
  "q_new_b_060": "expert",
  "q_new_b_063": "expert",
  "q_new_b_064": "expert",
  "q_new_b_068": "expert",
  "q_new_b_072": "expert",
  "q_new_b_073": "expert",
  "q_new_b_076": "expert",
  "q_new_b_080": "expert",
  "q_new_b_084": "expert",
  "q_new_b_088": "expert",
  "q_new_b_091": "expert",
  "q_new_b_092": "expert",
  "q_new_b_093": "expert",
  "q_new_b_096": "expert",
  "q_new_b_098": "expert",
  "q_new_b_099": "expert",
  "q_new_b_104": "expert",
  "q_new_b_105": "expert",
  "q_new_b_112": "expert",
  "q_new_b_114": "expert",
  "q_new_b_119": "expert",
  "q_new_b_120": "expert",
  "q_new_b_121": "expert",
  "q_new_b_124": "expert",
  "q_new_b_125": "expert",
  "q_new_c_001": "legendary",
  "q_new_c_003": "legendary",
  "q_new_c_004": "legendary",
  "q_new_c_006": "legendary",
  "q_new_c_014": "legendary",
  "q_new_c_015": "legendary",
  "q_new_c_018": "hard",
  "q_new_c_021": "legendary",
  "q_new_c_022": "legendary",
  "q_new_c_023": "legendary",
  "q_new_c_024": "legendary",
  "q_new_c_026": "legendary",
  "q_new_c_027": "legendary",
  "q_new_c_028": "legendary",
  "q_new_c_029": "legendary",
  "q_new_c_033": "legendary",
  "q_new_c_034": "legendary",
  "q_new_c_035": "legendary",
  "q_new_c_036": "legendary",
  "q_new_c_037": "legendary",
  "q_new_c_038": "legendary",
  "q_new_c_046": "hard",
  "q_new_c_052": "hard",
  "q_new_c_056": "normal",
  "q_new_d_042": "normal",
  "q_new_d_047": "normal",
  "q_new_d_060": "easy",
  "q_new_d_063": "easy",
  "q_new_d_070": "easy",
  "q_new_d_076": "normal",
  "q_new_d_082": "easy",
  "q_new_d_085": "normal",
  "q_new_d_095": "normal",
  "q_new_d_097": "easy",
  "q_new_d_099": "easy",
  "q_new_d_102": "easy",
  "q_new_d_106": "normal",
  "q_new_e_005": "normal",
  "q_new_e_007": "normal",
  "q_new_e_010": "normal",
  "q_new_e_038": "normal",
  "q_new_e_055": "normal",
  "q_new_e_060": "normal",
  "q_qzd_rec_shuri": "easy",
  "q_qzd_str_modok": "normal",
  "q_qzd_ven_hydra": "easy",
  "q_qzd_ven_milano": "normal",
  "q_tr2_037": "normal",
  "q_tr2_045": "easy",
  "q_tr2_049": "normal",
  "q_tr2_050": "hard",
  "q_tr2_051": "hard",
  "q_tr2_054": "normal",
  "q_tr2_055": "normal",
  "q_tr2_059": "normal",
  "q_tr2_060": "hard",
  "q_tr2_062": "hard",
  "q_tr2_065": "normal",
  "q_tr2_072": "normal",
  "q_tr2_074": "normal",
  "q_tr2_081": "easy",
  "q_tr2_118": "easy",
  "q_tr2_119": "easy",
  "q_v3_012": "normal",
  "q_v3_021": "normal",
  "q_v3_028": "normal",
  "q_v3_054": "normal",
  "q_v3_057": "hard",
  "q_v3_063": "normal",
  "q_v3_074": "normal",
  "q_v3_076": "hard",
  "q_v3_100": "normal",
  "q_v3_114": "normal",
  "q_v3_115": "easy",
  "q_v3_125": "hard",
  "q_v3_126": "normal",
  "q_v3_129": "easy",
  "q_v3_142": "normal",
  "q2500_01_072": "hard",
  "q2500_02_008": "easy",
  "q2500_03_184": "easy",
  "q2500_04_143": "easy",
  "q2500_05_015": "easy",
  "q2500_05_018": "normal",
  "q2500_05_020": "normal",
  "q2500_05_034": "easy",
  "q2500_05_037": "easy",
  "q2500_05_038": "easy",
  "q2500_05_049": "easy",
  "q2500_05_050": "easy",
  "q2500_05_078": "easy",
  "q2500_05_093": "normal",
  "q2500_05_125": "easy",
  "q2500_05_163": "normal",
  "q2500_05_200": "normal",
  "q2500_06_035": "normal",
  "q2500_06_137": "easy",
  "q2500_07_031": "hard",
  "q2500_07_079": "normal",
  "q2500_07_128": "expert",
  "q2500_07_177": "hard",
  "q2500_08_014": "expert",
  "q2500_08_038": "expert",
  "q2500_08_062": "hard",
  "q2500_08_063": "hard",
  "q2500_08_067": "expert",
  "q2500_08_091": "expert",
  "q2500_08_095": "expert",
  "q2500_08_101": "hard",
  "q2500_08_108": "hard",
  "q2500_08_111": "hard",
  "q2500_08_112": "normal",
  "q2500_08_161": "hard",
  "q2500_08_176": "hard",
  "q2500_09_013": "easy",
  "q2500_09_016": "hard",
  "q2500_09_017": "hard",
  "q2500_09_018": "easy",
  "q2500_09_022": "normal",
  "q2500_09_023": "normal",
  "q2500_09_028": "expert",
  "q2500_09_034": "expert",
  "q2500_09_035": "expert",
  "q2500_09_036": "easy",
  "q2500_09_057": "normal",
  "q2500_09_062": "normal",
  "q2500_09_065": "easy",
  "q2500_09_104": "easy",
  "q2500_09_140": "easy",
  "q2500_09_154": "normal",
  "q2500_09_158": "easy",
  "q2500_09_171": "easy",
  "q2500_09_175": "normal",
  "q2500_09_177": "normal",
  "q2500_09_189": "normal",
  "q2500_09_200": "easy",
  "q2500_10_034": "normal",
  "q2500_10_037": "hard",
  "q2500_10_045": "normal",
  "q2500_10_046": "hard",
  "q2500_10_047": "expert",
  "q2500_10_048": "expert",
  "q2500_10_049": "expert",
  "q2500_10_052": "normal",
  "q2500_10_056": "easy",
  "q2500_10_112": "easy",
  "q2500_10_113": "expert",
  "q2500_10_114": "expert",
  "q2500_10_115": "hard",
  "q2500_10_116": "hard",
  "q2500_10_117": "hard",
  "q2500_10_118": "normal",
  "q2500_10_119": "easy",
  "q2500_10_121": "normal",
  "q2500_10_164": "easy",
  "q2500_10_167": "easy",
  "q2500_10_168": "normal",
  "q2500_10_169": "easy",
  "q2500_11_050": "hard",
  "q2500_12_091": "normal",
  "q2500_12_093": "easy",
  "q2500_12_098": "normal",
  "q2500_12_099": "easy",
  "q2500_12_100": "easy",
  "q2500_12_103": "normal",
  "q2500_12_104": "easy",
  "q2500_12_105": "easy",
  "q2500_12_107": "hard",
  "q2500_12_108": "easy",
  "q2500_12_109": "normal",
  "q2500_12_110": "easy",
  "q2500_12_111": "expert",
  "q2500_12_112": "normal",
  "q2500_12_114": "normal",
  "q2500_12_116": "normal",
  "q2500_12_130": "easy",
  "q2500_12_143": "normal",
  "q2500_12_149": "normal",
  "q2500_12_152": "easy",
  "q2500_12_154": "normal",
  "q2500_12_155": "normal",
  "q2500_12_156": "easy",
  "q2500_12_159": "normal",
  "q2500_12_165": "normal",
  "q2500_12_170": "normal",
  "q2500_12_171": "hard",
  "q2500_12_172": "normal",
  "q2500_12_181": "easy",
  "q2500_12_200": "normal",
  "q2500_12_205": "easy",
  "q2500_12_206": "hard",
  "q2500_12_208": "normal",
  "q2500_12_217": "normal",
  "q2500_12_218": "legendary",
  "q2500_12_219": "easy",
  "q2500_12_223": "normal"
};
 const byId=new Map(QUESTIONS.map(q=>[q.id,q]));
 for(const [id,tier] of Object.entries(expected))assert.equal(byId.get(id)?.difficulty,tier,id);
 assert.equal(byId.get('q_tr2_100').a[byId.get('q_tr2_100').correct],'Scott Summers');
 assert.ok(!byId.get('q_new_b_102').q.includes('Havok'));
 assert.ok(!byId.get('q_rec_8').q.includes('hot-dog'));
});

 test('correzioni canoniche del secondo audit',()=>{
 const byId=new Map(QUESTIONS.map(q=>[q.id,q]));
 assert.equal(byId.get('q_tr2_036').a[byId.get('q_tr2_036').correct],'Helmut Zemo');
 assert.ok(byId.get('q_tr2_033').q.includes('Riot'));
 assert.equal(byId.get('q2500_12_216').a[byId.get('q2500_12_216').correct],'Margo Damian');
 assert.ok(byId.get('q2500_04_186').q.includes('Umar'));
 assert.ok(["q_mif_538_comics_easy_001","q_mif_538_comics_easy_002","q_mif_538_comics_easy_003","q_mif_538_comics_easy_004","q_mif_538_comics_easy_005","q_mif_538_comics_easy_006","q_mif_538_comics_easy_007","q_mif_538_comics_easy_008","q_mif_538_comics_easy_009","q_mif_538_comics_easy_010","q_mif_538_comics_easy_011","q_mif_538_comics_easy_012","q_mif_538_comics_easy_013","q_mif_538_comics_easy_014","q_mif_538_comics_easy_016","q_mif_538_comics_easy_017","q_mif_538_comics_easy_018","q_mif_538_comics_easy_019","q_mif_538_comics_normal_002","q_mif_538_comics_normal_003","q_mif_538_comics_normal_004","q_mif_538_comics_normal_005","q_mif_538_comics_normal_006","q_mif_538_comics_normal_007","q_mif_538_comics_normal_008","q_mif_538_comics_normal_009"].every(id=>!byId.has(id)));
 });

 test('terza revisione editoriale: sostituzioni senza perdita di copertura',()=>{
 const byId=new Map(QUESTIONS.map(q=>[q.id,q]));
 const retired=["q_mif_538_comics_easy_020","q_mif_538_comics_easy_021","q_mif_538_comics_easy_022","q_mif_538_comics_easy_023","q_mif_538_comics_normal_010","q_mif_538_comics_normal_011","q_mif_538_comics_normal_012","q_mif_538_comics_normal_013","q_mif_538_comics_normal_014","q_mif_538_comics_normal_016","q_mif_538_comics_normal_017","q_mif_538_comics_normal_018","q_mif_538_comics_expert_001","q_mif_538_comics_expert_002","q_mif_538_comics_expert_003","q_mif_538_comics_expert_004","q2500_03_024","q2500_03_025","q2500_03_028","q2500_03_033","q2500_03_034","q2500_03_051","q2500_04_029","q2500_04_041"];
 assert.ok(retired.every(id=>!byId.has(id)));
 const ids=[["q_mif_comics_lore_p3_001","easy"],["q_mif_comics_lore_p3_002","easy"],["q_mif_comics_lore_p3_003","easy"],["q_mif_comics_lore_p3_004","easy"],["q_mif_comics_lore_p3_005","easy"],["q_mif_comics_lore_p3_006","easy"],["q_mif_comics_lore_p3_007","easy"],["q_mif_comics_lore_p3_008","normal"],["q_mif_comics_lore_p3_009","easy"],["q_mif_comics_lore_p3_010","easy"],["q_mif_comics_lore_p3_011","easy"],["q_mif_comics_lore_p3_012","easy"],["q_mif_comics_lore_p3_013","normal"],["q_mif_comics_lore_p3_014","normal"],["q_mif_comics_lore_p3_015","normal"],["q_mif_comics_lore_p3_016","normal"],["q_mif_comics_lore_p3_017","normal"],["q_mif_comics_lore_p3_018","normal"],["q_mif_comics_lore_p3_019","normal"],["q_mif_comics_lore_p3_020","normal"],["q_mif_comics_lore_p3_021","expert"],["q_mif_comics_lore_p3_022","expert"],["q_mif_comics_lore_p3_023","legendary"],["q_mif_comics_lore_p3_024","expert"]];
 for(const [id,tier] of ids){assert.equal(byId.get(id)?.difficulty,tier,id);assert.ok(byId.get(id)?.source?.startsWith('https://'));}
 assert.equal(byId.get('q2500_04_092').a[byId.get('q2500_04_092').correct],"L'Orbe di Agamotto");
 });

 test('quarta revisione editoriale: nuove domande e fonti verificate',()=>{
 const byId=new Map(QUESTIONS.map(q=>[q.id,q]));
 assert.ok(["q_mif_538_comics_easy_024","q_mif_538_comics_easy_025","q_mif_538_comics_easy_026","q_mif_538_comics_easy_027","q_mif_538_comics_easy_028","q_mif_538_comics_easy_030","q_mif_538_comics_easy_031","q_mif_538_comics_easy_032","q_mif_538_comics_normal_019","q_mif_538_comics_normal_020","q_mif_538_comics_normal_021","q_mif_538_comics_normal_022","q_mif_538_comics_normal_023","q_mif_538_comics_normal_024","q_mif_538_comics_normal_025","q_mif_538_comics_normal_026","q_mif_538_comics_normal_027","q_mif_538_comics_normal_028","q_mif_538_comics_expert_005","q_mif_538_comics_expert_006","q_mif_538_comics_expert_007","q_mif_538_comics_expert_008","q_mif_538_comics_legendary_001","q_mif_538_comics_legendary_002","q_mif_538_comics_legendary_003","q_mif_538_comics_legendary_004","q2500_03_096","q2500_04_144","q2500_03_194","q2500_07_198","q2500_07_197","q2500_07_203"].every(id=>!byId.has(id)));
 for(const [id,tier] of [["q_mif_comics_lore_p4_001","easy"],["q_mif_comics_lore_p4_002","easy"],["q_mif_comics_lore_p4_003","easy"],["q_mif_comics_lore_p4_004","easy"],["q_mif_comics_lore_p4_005","easy"],["q_mif_comics_lore_p4_006","easy"],["q_mif_comics_lore_p4_007","easy"],["q_mif_comics_lore_p4_008","easy"],["q_mif_comics_lore_p4_009","expert"],["q_mif_comics_lore_p4_010","normal"],["q_mif_comics_lore_p4_011","normal"],["q_mif_comics_lore_p4_012","normal"],["q_mif_comics_lore_p4_013","normal"],["q_mif_comics_lore_p4_014","normal"],["q_mif_comics_lore_p4_015","normal"],["q_mif_comics_lore_p4_016","normal"],["q_mif_comics_lore_p4_017","expert"],["q_mif_comics_lore_p4_018","normal"],["q_mif_comics_lore_p4_019","expert"],["q_mif_comics_lore_p4_020","expert"],["q_mif_comics_lore_p4_021","expert"],["q_mif_comics_lore_p4_022","expert"],["q_mif_comics_lore_p4_023","legendary"],["q_mif_comics_lore_p4_024","legendary"],["q_mif_comics_lore_p4_025","legendary"],["q_mif_comics_lore_p4_026","legendary"],["q_mif_comics_lore_p4_027","easy"],["q_mif_comics_lore_p4_028","normal"],["q_mif_comics_lore_p4_029","normal"],["q_mif_comics_lore_p4_030","hard"],["q_mif_comics_lore_p4_031","hard"],["q_mif_comics_lore_p4_032","hard"]]){assert.equal(byId.get(id)?.difficulty,tier,id);assert.ok(byId.get(id)?.source?.startsWith('https://'));}
 assert.ok(byId.get('q2500_03_213').q.includes('fratello'));
 assert.equal(byId.get('q2500_03_053').a[byId.get('q2500_03_053').correct],'Scultrice');
 });

 test('quinta revisione editoriale: sostituzioni senza perdita di copertura',()=>{
 const byId=new Map(QUESTIONS.map(q=>[q.id,q]));
 assert.ok(["q_mif_538_comics_easy_033","q_mif_538_comics_easy_034","q_mif_538_comics_easy_035","q_mif_538_comics_easy_036","q_mif_538_comics_easy_037","q_mif_538_comics_easy_038","q_mif_538_comics_easy_039","q_mif_538_comics_easy_040","q_mif_538_comics_easy_041","q_mif_538_comics_normal_030","q_mif_538_comics_normal_031","q_mif_538_comics_normal_032","q_mif_538_comics_normal_033","q_mif_538_comics_normal_034","q_mif_538_comics_normal_035","q_mif_538_comics_normal_036","q_mif_538_comics_normal_037","q_mif_538_comics_normal_038","q_mif_538_comics_normal_039","q_mif_538_comics_normal_040","q_mif_538_comics_normal_041","q_mif_538_comics_normal_042","q_mif_538_comics_normal_044","q_mif_538_comics_normal_045","q_mif_538_comics_expert_009","q_mif_538_comics_expert_010","q_mif_538_comics_expert_011","q_mif_538_comics_expert_012","q_mif_538_comics_expert_013","q_mif_538_comics_expert_014","q_mif_538_comics_legendary_005","q_mif_538_comics_legendary_006","q_mif_538_comics_legendary_007","q_mif_538_comics_legendary_008","q2500_03_057","q2500_04_077","q2500_04_080","q2500_04_105"].every(id=>!byId.has(id)));
 for(const [id,tier] of [["q_mif_comics_lore_p5_001","easy"],["q_mif_comics_lore_p5_002","easy"],["q_mif_comics_lore_p5_003","normal"],["q_mif_comics_lore_p5_004","easy"],["q_mif_comics_lore_p5_005","easy"],["q_mif_comics_lore_p5_006","easy"],["q_mif_comics_lore_p5_007","easy"],["q_mif_comics_lore_p5_008","easy"],["q_mif_comics_lore_p5_009","easy"],["q_mif_comics_lore_p5_010","easy"],["q_mif_comics_lore_p5_011","easy"],["q_mif_comics_lore_p5_012","easy"],["q_mif_comics_lore_p5_013","easy"],["q_mif_comics_lore_p5_014","normal"],["q_mif_comics_lore_p5_015","normal"],["q_mif_comics_lore_p5_016","normal"],["q_mif_comics_lore_p5_017","normal"],["q_mif_comics_lore_p5_018","normal"],["q_mif_comics_lore_p5_019","normal"],["q_mif_comics_lore_p5_020","expert"],["q_mif_comics_lore_p5_021","normal"],["q_mif_comics_lore_p5_022","normal"],["q_mif_comics_lore_p5_023","normal"],["q_mif_comics_lore_p5_024","normal"],["q_mif_comics_lore_p5_025","normal"],["q_mif_comics_lore_p5_026","normal"],["q_mif_comics_lore_p5_027","normal"],["q_mif_comics_lore_p5_028","expert"],["q_mif_comics_lore_p5_029","expert"],["q_mif_comics_lore_p5_030","expert"],["q_mif_comics_lore_p5_031","expert"],["q_mif_comics_lore_p5_032","expert"],["q_mif_comics_lore_p5_033","expert"],["q_mif_comics_lore_p5_034","expert"],["q_mif_comics_lore_p5_035","legendary"],["q_mif_comics_lore_p5_036","legendary"],["q_mif_comics_lore_p5_037","legendary"],["q_mif_comics_lore_p5_038","legendary"]]){assert.equal(byId.get(id)?.difficulty,tier,id);assert.ok(byId.get(id)?.source?.startsWith('https://'));assert.ok(byId.get(id)?.why);}
 assert.equal(QUESTIONS.filter(q=>q.sourcePool==='editorial-comics-lore-20261215-pass5').length,38);
 });

test('rotazione: filtra rigorosamente categoria e difficoltà',()=>{
 const bank=[
  {id:'f-e',category:'film',difficulty:'easy',q:'Film facile',a:['A','B','C','D'],correct:0},
  {id:'f-h',category:'film',difficulty:'hard',q:'Film difficile',a:['A','B','C','D'],correct:0},
  {id:'c-e',category:'comics',difficulty:'easy',q:'Fumetto facile',a:['A','B','C','D'],correct:0}
 ];
 const rotation=createQuestionRotation(bank,[],()=>0.5);
 assert.deepEqual(rotation.select('film','easy',10).map(q=>q.id),['f-e']);
 assert.deepEqual(rotation.select('comics','easy',10).map(q=>q.id),['c-e']);
 assert.deepEqual(rotation.select('film','hard',10).map(q=>q.id),['f-h']);
});
test('rotazione Misto: bilancia Film e Fumetti quando entrambi sono disponibili',()=>{
 const bank=Array.from({length:20},(_,i)=>({id:'f'+i,category:'film',difficulty:'normal',q:'Domanda film '+i,a:['A'+i,'B','C','D'],correct:0}))
  .concat(Array.from({length:20},(_,i)=>({id:'c'+i,category:'comics',difficulty:'normal',q:'Domanda fumetto '+i,a:['A'+i,'B','C','D'],correct:0})));
 const rotation=createQuestionRotation(bank,[],()=>0.5),sample=rotation.select('all','normal',10);
 assert.equal(sample.length,10);
 assert.equal(sample.filter(q=>q.category==='film').length,5);
 assert.equal(sample.filter(q=>q.category==='comics').length,5);
 assert.equal(new Set(sample.map(q=>q.id)).size,10);
});
test('rotazione: non propone due varianti dello stesso fatto nella stessa partita',()=>{
 const bank=[
  {id:'a',category:'film',difficulty:'easy',q:'Qual è il padre biologico di Peter Quill?',a:['Ego','Thanos','Yondu',"J'son"],correct:0,why:'Ego è il padre biologico di Peter Quill e il Celestiale che lo cerca.'},
  {id:'b',category:'film',difficulty:'easy',q:'Chi è il padre biologico di Peter Quill?',a:['Ego','Thanos','Yondu',"J'son"],correct:0,why:'Ego è il padre biologico di Peter Quill e il Celestiale che lo cerca.'},
  {id:'c',category:'film',difficulty:'easy',q:'Qual è il nome della sorella adottiva di Gamora?',a:['Nebula','Mantis','Ayesha','Carina'],correct:0,why:'Nebula è la sorella adottiva di Gamora.'}
 ];
 const rotation=createQuestionRotation(bank,[],()=>0.5),sample=rotation.select('film','easy',3);
 assert.equal(sample.length,2);
 assert.equal(new Set(sample.map(q=>rotation.groups.get(q.id))).size,2);
});
test('rotazione: non confonde fatti distinti solo perché condividono la risposta',()=>{
 const bank=[
  {id:'g1',category:'film',difficulty:'expert',q:'Chi ha diretto Guardiani della Galassia (2014)?',a:['James Gunn','Taika Waititi','Jon Watts','Peyton Reed'],correct:0,why:'James Gunn diresse i tre film dei Guardiani della Galassia.'},
  {id:'g2',category:'film',difficulty:'expert',q:'Chi ha diretto Guardiani della Galassia Vol. 2 (2017)?',a:['James Gunn','Taika Waititi','Jon Watts','Peyton Reed'],correct:0,why:'James Gunn diresse i tre film dei Guardiani della Galassia.'},
  {id:'g3',category:'film',difficulty:'expert',q:'Chi ha diretto Guardiani della Galassia Vol. 3 (2023)?',a:['James Gunn','Taika Waititi','Jon Watts','Peyton Reed'],correct:0,why:'James Gunn diresse i tre film dei Guardiani della Galassia.'}
 ];
 const rotation=createQuestionRotation(bank,[],()=>0.5),sample=rotation.select('film','expert',3);
 assert.equal(sample.length,3);
 assert.equal(new Set(sample.map(q=>rotation.groups.get(q.id))).size,3);
});
test('rotazione: conserva lo storico tra partite e lo riutilizza solo dopo le domande nuove',()=>{
 const bank=Array.from({length:4},(_,i)=>({id:'q'+i,category:'film',difficulty:'easy',q:'Domanda nuova '+i,a:['A'+i,'B','C','D'],correct:0}));
 const first=createQuestionRotation(bank,[],()=>0.5),played=first.select('film','easy',2);
 played.forEach(q=>first.mark(q));
 const restored=createQuestionRotation(bank,first.snapshot(),()=>0.5),next=restored.select('film','easy',2);
 assert.equal(next.length,2);
 assert.ok(next.every(q=>!played.some(p=>restored.groups.get(p.id)===restored.groups.get(q.id))));
 next.forEach(q=>restored.mark(q));
 const exhausted=restored.select('film','easy',2);
 assert.equal(exhausted.length,2);
 assert.equal(new Set(exhausted.map(q=>restored.groups.get(q.id))).size,2);
});

test('editorial corrections are active in the actual catalog',()=>{
 const byId=new Map(QUESTIONS.map(q=>[q.id,q]));
 for(const id of ['q_v3_011','q_v3_044','q_qzd_str_tesseract','q_rec_11'])assert.equal(byId.get(id).difficulty,'easy',id);
 for(const [suffix,tier] of [['001','hard'],['007','expert'],['008','hard'],['011','normal']])assert.equal(byId.get('q_mif_film_balance_20261215_'+suffix).difficulty,tier,suffix);
 const frigga=byId.get('q_tr2_030');assert.equal(frigga.a[frigga.correct],'Kurse (Algrim)');
 assert.match(byId.get('q_tr2_067').q,/seconda stagione/);
 assert.equal(byId.get('q_oss_12').a[byId.get('q_oss_12').correct],'Terra-50101');
 assert.doesNotMatch(byId.get('q_oss_12').q,/Fantastic Four/);
 assert.match(byId.get('q_tr2_077').q,/incantare Alioth/);
 assert.match(byId.get('q_mif_film_balance_20261215_022').q,/Ironheart/);
});
test('rotation merges a confirmed alias without merging different numbered installments or opposite qualifiers',()=>{
 const q=(id,stem)=>({id,category:'film',difficulty:'easy',q:stem,a:['Ego','Yondu','Thanos','Ronan'],correct:0,why:'Risposta comune del caso di regressione.'});
 const bank=[q('a','Chi è il padre biologico di Peter Quill?'),q('b','Chi è il padre biologico di Star-Lord?'),q('c','Chi compare nel volume 1 dei Guardiani della Galassia?'),q('d','Chi compare nel volume 2 dei Guardiani della Galassia?'),q('e','Chi compare prima della battaglia dei Guardiani della Galassia?'),q('f','Chi compare dopo la battaglia dei Guardiani della Galassia?')];
 const rotation=createQuestionRotation(bank,[],()=>0.5);
 assert.equal(rotation.groups.get('a'),rotation.groups.get('b'));
 assert.notEqual(rotation.groups.get('c'),rotation.groups.get('d'));
 assert.notEqual(rotation.groups.get('e'),rotation.groups.get('f'));
});

test('reviewed comics questions retain correct facts and tiers',()=>{
 const byId=new Map(QUESTIONS.map(q=>[q.id,q]));
 for(const id of ['q_v3_013','q_v3_022','q_tr2_101','q_v3_030','q_v3_019','q_v3_031','q_v3_119','q_v3_017'])assert.equal(byId.get(id).difficulty,'easy',id);
 for(const id of ['q_tr2_106','q_v3_062'])assert.equal(byId.get(id).difficulty,'normal',id);
 for(const [id,answer] of [['q_tr2_085','James Howlett'],['q_v3_160','Living Monolith'],['q_v3_156','Zheng Zu'],['q_new_b_012','24 ore']]){const q=byId.get(id);assert.equal(q.a[q.correct],answer);}
 const r=createQuestionRotation(QUESTIONS,[],()=>0.5);
 for(const [a,b] of [['c2','q_b1_10'],['c13','q_b1_11'],['c6','q_b1_16'],['exc7','q_b1_15'],['c10','q_com_civ_2'],['c4','q_com_ven_1'],['c9','q_v3_030'],['c19','q_v3_013'],['q_new_b_015','q_v3_097']])assert.equal(r.groups.get(a),r.groups.get(b),a+' / '+b);
});

test('R66 film editorial fixes use correct answers and retain tiers',()=>{
 const byId=new Map(QUESTIONS.map(q=>[q.id,q]));
 for(const [id,answer] of [['q_str_9','Monte Wundagore'],['q_tr2_080','Jake Lockley'],['q_tr2_084','Odino'],['q_tr2_107','Miles Morales di Terra-42'],['q_v3_071','Arnim Zola'],['q_v3_127','Un hundun'],['q_v3_143','Peter Parker di Tom Holland'],['q_new_e_045','Remember It']]){const q=byId.get(id);assert.equal(q.a[q.correct],answer,id);}
 assert.equal(byId.get('q_oss_4').difficulty,'hard');
 assert.equal(byId.get('q_str_9').difficulty,'hard');
 assert.match(byId.get('q_tr2_082').q,/recupera/);
 assert.match(byId.get('q_v3_145').q,/Visione/);
});

test('R67 legendary editorial fixes preserve answers and metadata',()=>{
 const byId=new Map(QUESTIONS.map(q=>[q.id,q]));
 for(const [id,answer] of [['q_ven_10','Jackson Norriss'],['q_oss_10','Clint Barton'],['q_tr2_079','Gemma della Mente'],['q_tr2_083','Journey Into Mystery'],['q_tr2_121','Oscar Isaac'],['q_v3_014','Henry Cavill'],['q2500_06_016','DeObia Oparei'],['q2500_06_021','19 mesi'],['q2500_06_062','Wendy'],['q2500_06_088','William Kaplan']]){const q=byId.get(id);assert.equal(q.a[q.correct],answer,id);assert.equal(q.difficulty,({q_oss_10:'hard',q_tr2_079:'expert',q_tr2_083:'expert',q_tr2_121:'hard',q_v3_014:'hard'})[id]||'legendary',id);assert.ok(q.acceptedKeywords.includes(answer),id);}
});

test('R68 balances real difficulty across Film and Comics without changing tier coverage',()=>{
 const byId=new Map(QUESTIONS.map(q=>[q.id,q]));
 const tiers={
 film:{hard:['q_new_e_032','q_new_e_033','q_new_e_034','q_new_e_041','q_new_e_048'],normal:['q_tr2_070','q_tr2_076','q_new_e_039','q_new_e_050','q_new_e_053','q_new_e_058'],expert:['q_tr2_122','q_mif_film_details_308','q_mif_film_details_430','q_mif_film_details_039','q_mif_film_details_248','q_mif_film_details_362','q_mif_mcu_065','q2500_10_113','q2500_05_101','q2500_02_187','q2500_02_086','q2500_02_018','q2500_02_166'],legendary:['q_mif_film_details_216','q_mif_film_egg_026','q_mif_mcu_057','q_mif_film_details_083','q_mif_film_details_447','q_mif_film_egg_062','q_mif_film_details_110','q_mif_film_details_183','q_mif_film_details_267','q_mif_film_details_404','q_mif_film_details_097','q_mif_film_details_038']},
 comics:{normal:['q_com_oss_2','q_qzd_oss_immortus','q_qzd_oss_living_tribunal','q_tr2_103','q_tr2_105','q_tr2_123','q_tr2_120','q_v3_034','q_v3_168','q_new_c_047','q_new_c_048','q_tr2_124'],expert:['q_mif_comics_lore_p20_005','q_mif_comics_lore_p9_004','q_mif_comics_lore_p4_017','q_mif_comics_lore_p5_028','q_mif_comics_lore_p11_008','q_mif_comics_lore_p4_009','q_mif_comics_lore_p5_020','q_mif_comics_lore_p17_011','q_mif_comics_core_030','q_mif_comics_core_046','q_mif_comics_core_087','q_mif_comics_lore_20261215_019'],legendary:['q_mif_comics_lore_p10_014','q_mif_comics_lore_p19_014','q_mif_comics_lore_p3_023','q_mif_comics_lore_p15_007','q_mif_comics_lore_p12_012','q_mif_comics_lore_p16_019','q_mif_comics_ref_056','q_mif_comics_lore_p8_011','q_mif_comics_lore_p23_011','q_mif_comics_lore_p9_012','q_mif_comics_lore_p13_010','q_mif_comics_lore_p13_012']}
 };
 for(const [category,levels] of Object.entries(tiers))for(const [difficulty,ids] of Object.entries(levels))for(const id of ids){const q=byId.get(id);assert.ok(q,id);assert.equal(q.category,category,id);assert.equal(q.difficulty,difficulty,id);}
});

test('R70 consolidates confirmed duplicate question facts and preserves minimum coverage',()=>{
 const rotation=createQuestionRotation(QUESTIONS,[],()=>0.5);
 const duplicatePairs=[["exf19","q_b1_05"],["q_tr2_090","q_696_221"],["q_mif_film_egg_084","q_mif_mcu_035"],["q_mif_film_egg_064","q_mif_mcu_082"],["q_mif_film_egg_030","q_mif_mcu_031"],["q_mif_film_egg_074","q_mif_mcu_095"],["q_mif_comics_core_016","q_mif_comics_core_037"],["q_mif_film_egg_132","q_mif_film_details_056"],["q_mif_film_egg_069","q_mif_mcu_089"],["q_mif_film_egg_017","q_mif_mcu_018"],["q_mif_film_egg_093","q_mif_mcu_038"],["q_mif_film_egg_117","q_mif_film_details_019"],["q_mif_film_egg_011","q_mif_mcu_012"],["q_mif_film_egg_062","q_mif_mcu_080"],["q_mif_film_egg_066","q_mif_mcu_086"],["q_mif_film_egg_082","q_mif_film_details_024"],["q_mif_film_egg_094","q_mif_mcu_040"],["q_mif_film_egg_021","q_mif_mcu_022"],["q_mif_film_egg_108","q_mif_film_details_009"],["q_mif_film_egg_057","q_mif_mcu_075"],["q_mif_film_egg_115","q_mif_film_details_017"],["q_mif_film_egg_121","q_mif_film_details_025"],["q_mif_film_egg_126","q_mif_film_details_037"],["q_mif_film_egg_090","q_mif_mcu_090"],["q_mif_film_details_100","q_mif_film_details_458"],["q_mif_comics_core_042","q_mif_comics_core_092"],["q_mif_comics_core_072","q_mif_comics_core_093"],["q_mif_comics_lore_p21_004","q_mif_comics_lore_p17_008"],["q_mif_comics_lore_p4_021","q_mif_comics_lore_p16_013"]];
 for(const [a,b] of duplicatePairs)assert.equal(rotation.groups.get(a),rotation.groups.get(b),a+' / '+b);
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
 const expected={q_mif_mcu_035:'normal',q_mif_mcu_012:'expert',q_mif_mcu_022:'normal',q_mif_film_egg_108:'expert',q_mif_mcu_090:'normal',q_mif_mcu_082:'expert',q_mif_film_details_056:'expert',q_mif_mcu_089:'expert',q_mif_mcu_038:'expert',q_mif_mcu_080:'expert',q_mif_mcu_040:'expert',q_mif_comics_core_092:'hard',q_mif_comics_lore_p16_013:'legendary'};
 for(const [id,tier] of Object.entries(expected))assert.equal(QUESTIONS.find(q=>q.id===id)?.difficulty,tier,id);
});
test('R70 adds six source-backed Film deep-cut questions to Legendary',()=>{
 const ids=['q_mif_film_balance_20261215_024','q_mif_film_balance_20261215_025','q_mif_film_balance_20261215_026','q_mif_film_balance_20261215_027','q_mif_film_balance_20261215_028','q_mif_film_balance_20261215_029'];
 for(const id of ids){const q=QUESTIONS.find(x=>x.id===id);assert.ok(q,id);assert.equal(q.category,'film');assert.equal(q.difficulty,'legendary');assert.ok(q.source?.startsWith('https://'));assert.ok(q.why);}
});

test('Misto dopo esaurimento di una sola categoria e refresh',()=>{
 const film=getQuestionPool('film','normal');
 const r=createQuestionRotation(QUESTIONS,film.map(q=>q.id));
 const played=r.select('all','normal',10);
 assert.equal(played.filter(q=>q.category==='film').length,5);
 played.forEach(q=>r.mark(q));
 const restored=createQuestionRotation(QUESTIONS,r.snapshot());
 for(const category of ['film','comics','all']){
  const next=restored.select(category,'normal',10);
  const old=new Set(played.map(q=>r.groups.get(q.id)));
  assert.ok(next.every(q=>!old.has(restored.groups.get(q.id))));
 }
});

test('R71 conta ogni fatto una sola volta tra tutti i livelli della categoria',()=>{
 const {groups}=createQuestionRotation(QUESTIONS);
 for(const category of ['film','comics']){
  const unique=new Set(getQuestionPool(category).map(q=>groups.get(q.id)));
  assert.ok(unique.size>=2500,category+' '+unique.size);
 }
 assert.equal(groups.get('q2500_01_113'),groups.get('q_new_d_019'));
 assert.notEqual(groups.get('q2500_11_036'),groups.get('c1')); // R124: revised fact
 assert.notEqual(groups.get('q2500_11_064'),groups.get('q2500_11_063'));
});

test('R72 conserva le decisioni sulle coppie R71 e distingue esordi nello stesso albo',async()=>{
 const {readFileSync}=await import('node:fs');
 const read=file=>readFileSync(new URL('../../.quiz-review/'+file,import.meta.url),'utf8');
 const pairs=read('pairs-r72.jsonl').trim().split('\n').map(line=>JSON.parse(line));
 const candidates=JSON.parse(read('candidates.json'));
 assert.equal(candidates.length,163);
 assert.ok(pairs.length>=candidates.length);
 assert.deepEqual(pairs.slice(0,candidates.length).map(p=>p.slice(0,2)),candidates.map(p=>p.slice(0,2)));
 assert.equal(new Set(pairs.map(p=>p.slice(0,2).sort().join('|'))).size,pairs.length);
 const {groups}=createQuestionRotation(QUESTIONS);
 for(const [a,b,decision,reason] of pairs){
  assert.ok(groups.has(a)&&groups.has(b)&&reason);
  assert.equal(groups.get(a)===groups.get(b),decision==='merge',a+' '+b);
 }
});

// R84: prevent regression to obsolete aliases and overly simple Expert prompts.
test('R84 distingue le tre sostituzioni e conserva il livello Esperto con dettagli puntuali',()=>{
 const byId=new Map(QUESTIONS.map(q=>[q.id,q]));
 const {groups}=createQuestionRotation(QUESTIONS);
 for(const [a,b] of [['q2500_02_171','q2500_02_099'],['q2500_02_172','exf34'],['q2500_02_186','q2500_02_124']])assert.notEqual(groups.get(a),groups.get(b));
 for(const [id,answer] of [['q2500_02_166','Le porte di Osiride'],['q2500_02_187','Boston']]){
  const q=byId.get(id);assert.equal(q.difficulty,'expert');assert.equal(q.a[q.correct],answer);
 }
 const nikki=byId.get('q2500_02_178');assert.equal(nikki.a[nikki.correct],'Ginger Gonzaga');assert.ok(nikki.why.includes('paralegale'));
 assert.doesNotMatch(byId.get('q2500_02_164').a[0],/British Museum/i);
});

test('R86 separa le scene riscritte e conserva i livelli del lotto 011',()=>{
 const {groups}=createQuestionRotation(QUESTIONS);
 const id=n=>'q2500_05_'+String(n).padStart(3,'0');
 for(const [n,other] of [[11,'q2500_01_027'],[16,'q_tr2_045'],[19,'q_v3_043'],[24,id(25)],[25,'q2500_01_091'],[35,'q_tr2_031']])
  assert.notEqual(groups.get(id(n)),groups.get(other));
 for(const [n,answer,tier] of [[11,'1999','hard'],[21,'Si getta sopra la granata','easy'],[25,'Sam Wilson','normal'],[27,'Siberia','normal'],[31,'Lo scettro di Loki','normal'],[35,'Detective della polizia','hard']]){
  const item=QUESTIONS.find(x=>x.id===id(n));
  assert.equal(item.a[item.correct],answer);
  assert.equal(item.difficulty,tier);
 }
});

test('R87 distingue i ruoli su Xandar, sul pianeta di Ego e i due incantesimi di Strange',()=>{
 for(const [suffix,answer,tier] of [
  ['047','I Nova Corps','normal'],['050','Baby Groot','easy'],
  ['060','Che tutti dimentichino Peter Parker','normal'],['061','I tentacoli','easy']
 ]){
  const item=QUESTIONS.find(q=>q.id==='q2500_05_'+suffix);
  assert.equal(item.a[item.correct],answer);
  assert.equal(item.difficulty,tier);
 }
});

test('R88 distingue le nuove scene dai quattro vecchi doppioni e separa le risposte di Endgame',()=>{
 const {groups}=createQuestionRotation(QUESTIONS);
 const id=n=>'q2500_05_0'+n;
 for(const [n,other] of [[62,'q2500_01_164'],[66,'q_696_015'],[86,'q2500_02_083'],[87,'q2500_02_080']]){
  assert.ok(groups.has(id(n))&&groups.has(other));
  assert.notEqual(groups.get(id(n)),groups.get(other));
 }
 for(const [n,answer] of [[69,'Nebula'],[70,'Bruce Banner'],[71,'Rocket'],[73,'Mjolnir']]){
  const item=QUESTIONS.find(q=>q.id===id(n));
  assert.equal(item.a[item.correct],answer);
 }
});

test('R89 conserva il gruppo adamantio e distingue le nuove scene di Brave New World',()=>{
 const {groups}=createQuestionRotation(QUESTIONS);
 const metal='q_mif_film_balance_20261215_003';
 assert.ok(groups.has(metal));
 assert.equal(groups.get(metal),groups.get('q_new_d_109'));
 assert.notEqual(groups.get(metal),groups.get('q2500_05_093'));
 assert.notEqual(groups.get('q2500_02_106'),groups.get('q2500_05_094'));
 for(const [suffix,answer] of [['093','Isaiah Bradley'],['094','Oaxaca'],['100','Raggi gamma'],['118','Benjamin Bratt'],['128','Per far cessare le torture a Nebula']]){
  const item=QUESTIONS.find(q=>q.id==='q2500_05_'+suffix);
  assert.equal(item.a[item.correct],answer);
 }
});

test('R90 distingue le scene di Wong e Vormir e mantiene le risposte corrette nel lotto 013',()=>{
 const {groups}=createQuestionRotation(QUESTIONS);
 assert.ok(groups.has('q_ven_14')&&groups.has('q2500_05_167'));
 assert.notEqual(groups.get('q_ven_14'),groups.get('q2500_05_167'));
 assert.ok(!groups.has('q2500_05_143'));
 for(const [suffix,answer,tier] of [[138,'Yan','expert'],[139,'Gambit','normal'],[146,'Loki','hard'],[148,'Skurge','hard'],[155,'Elihas Starr','hard'],[167,'Per proteggere il Sanctum','hard'],[174,'Thena','hard']]){
  const item=QUESTIONS.find(q=>q.id==='q2500_05_'+suffix);
  assert.equal(item.a[item.correct],answer);
  assert.equal(item.difficulty,tier);
 }
});

test('R91 rimescola i gruppi dopo il primo ciclo completo di Film Difficile',()=>{
 let seed=72;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
 const r=createQuestionRotation(QUESTIONS,[],random),rounds=new Set(),firstCycle=new Set();
 for(let game=0;game<150;game++){
  const round=r.select('film','hard',10);
  const keys=round.map(q=>r.groups.get(q.id));
  assert.equal(new Set(keys).size,10);
  if(game<50)for(const key of keys){
   assert.ok(!firstCycle.has(key));
   firstCycle.add(key);
  }
  const signature=keys.sort().join('|');
  assert.ok(!rounds.has(signature),'Blocco già visto alla partita '+(game+1));
  rounds.add(signature);
  round.forEach(r.mark);
 }
});

test('R91 alterna Film, Misto e Fumetti con storico condiviso e ricaricamenti',()=>{
 let seed=91;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
 for(const tier of ['easy','normal','hard','expert','legendary']){
  let r=createQuestionRotation(QUESTIONS,[],random),last=new Set();
  for(let i=0;i<240;i++){
   if(i===80||i===160)r=createQuestionRotation(QUESTIONS,JSON.parse(JSON.stringify(r.snapshot())),random);
   const category=['film','all','comics','all'][i%4];
   const round=r.select(category,tier,10);
   assert.equal(round.length,10);
   assert.equal(round.filter(q=>q.category==='film').length,category==='all'?5:category==='film'?10:0);
   const keys=new Set(round.map(q=>r.groups.get(q.id)));
   assert.equal(keys.size,10);
   assert.ok(round.every(q=>q.difficulty===tier));
   for(const key of keys)assert.ok(!last.has(key));
   round.forEach(r.mark);
   last=keys;
  }
 }
});

test('R91 separa le nuove scene e conserva il gruppo War Machine',()=>{
 const {groups}=createQuestionRotation(QUESTIONS);
 assert.equal(groups.get('q_new_d_008'),groups.get('q2500_01_009'));
 for(const [suffix,other] of [[175,'q2500_02_083'],[182,'q2500_01_009'],[190,'q2500_01_105']]){
  assert.notEqual(groups.get('q2500_05_'+suffix),groups.get(other));
 }
 const role=QUESTIONS.find(q=>q.id==='q2500_05_182');
 assert.equal(role.a[role.correct],'Consulente');
});

test('R92 distingue la telefonata a Madripoor e corregge le scene di Westview e Lamentis',()=>{
 const {groups}=createQuestionRotation(QUESTIONS);
 assert.notEqual(groups.get('q2500_06_033'),groups.get('q_new_d_056'));
 for(const [suffix,answer] of [['001','Billy'],['006','Una corda per saltare'],['030','2077'],['033','Sarah Wilson'],['034','20']]){
  const item=QUESTIONS.find(q=>q.id==='q2500_06_'+suffix);
  assert.equal(item.a[item.correct],answer);
 }
});

test('R93 separa il risveglio di Steven dalla domanda su Khonshu e allinea le parole chiave',()=>{
 const {groups}=createQuestionRotation(QUESTIONS);
 assert.notEqual(groups.get('q_696_046'),groups.get('q2500_06_053'));
 for(const [suffix,answer] of [['038','Lituania'],['048','Franny e Greer'],['053','Sulle Alpi austriache'],['062','Wendy']]){
  const item=QUESTIONS.find(q=>q.id==='q2500_06_'+suffix);
  assert.equal(item.a[item.correct],answer);
  assert.ok(item.acceptedKeywords.includes(answer));
 }
});

test('R94 separa la guarigione di G’iah dal ruolo di Gravik e verifica le risposte delle tre serie',()=>{
 const {groups}=createQuestionRotation(QUESTIONS);
 assert.notEqual(groups.get('q_new_d_080'),groups.get('q2500_06_081'));
 for(const [suffix,answer] of [['063','Camp Lehigh'],['071','L’arringa finale'],['081','Extremis'],['086','I Kree']]){
  const item=QUESTIONS.find(q=>q.id==='q2500_06_'+suffix);
  assert.equal(item.a[item.correct],answer);
  assert.ok(item.acceptedKeywords.includes(answer));
 }
});

test('R95 distingue sei coppie riscritte e conserva le chiavi di risposta',()=>{
 const {groups}=createQuestionRotation(QUESTIONS);
 for(const [suffix,other,answer] of [['090','q_new_d_087','Jennifer Kale'],['102','q_b1_17','Dora Skirth'],['104','q_696_080','Ravencroft'],['121','q2500_09_082','Emil Nicholas'],['127','q_new_e_060','Ghana'],['128','q_v3_054','Il compleanno di Dmitri']]){
  const item=QUESTIONS.find(q=>q.id==='q2500_06_'+suffix);
  assert.ok(groups.has(other) && groups.has(item.id));
  assert.notEqual(groups.get(other),groups.get(item.id));
  assert.equal(item.a[item.correct],answer);
  assert.ok(item.acceptedKeywords.includes(answer));
 }
});

test('R96 verifica le risposte delle scene e le soglie per difficoltà dei film',()=>{
 for(const [suffix,film] of [[143,'apoc'],[146,'x2']])assert.deepEqual(QUESTIONS.find(q=>q.id==='q2500_06_'+suffix).tvaEntryIds,[film]);
 for(const [suffix,answer,tier] of [[139,'Bishop','hard'],[149,'Alberta','legendary'],[164,'Sei settimane','legendary'],[168,'Negasonic','hard'],[171,'Will Munson','legendary'],[176,'Responsabile della sicurezza','hard']]){
  const item=QUESTIONS.find(q=>q.id==='q2500_06_'+suffix);
  assert.equal(item.a[item.correct],answer);
  assert.equal(item.difficulty,tier);
  assert.ok(item.acceptedKeywords.includes(answer));
 }
 for(const tier of ['easy','normal','hard','expert','legendary']){
  assert.ok(QUESTIONS.filter(q=>q.category==='film'&&q.difficulty===tier).length>=500,tier);
 }
});

test('R97 separa i fatti di What If e verifica Defenders e trilogia di Raimi',()=>{
 const {groups}=createQuestionRotation(QUESTIONS);
 const byId=id=>QUESTIONS.find(q=>q.id==='q2500_'+id);
 for(const id of ['08_195','08_196'])assert.deepEqual(byId(id).tvaEntryIds,['defenders']);
 assert.notEqual(groups.get(byId('06_196').id),groups.get(byId('10_064').id));
 for(const [id,key] of [['06_177','Sta sistemando i campioni biologici'],['06_196','John Flynn'],['09_004','Una chiatta'],['09_006','Fisica'],['09_019','Penny'],['09_023','Harry Osborn'],['09_010','Raymond'],['09_035','Pianista a teatro']]){
  const item=byId(id);
  assert.equal(item.a[item.correct],key);
  assert.ok(item.acceptedKeywords.includes(key));
 }
});

test('R98 mantiene distinti i due film di Webb e separa il ritorno di Peter dalla trasformazione di Max',()=>{
 const byId=id=>QUESTIONS.find(q=>q.id===id);
 for(const [id,key,film] of [['q2500_09_040','Williamsburg Bridge','asm'],['q2500_09_051','Oxford','asm2'],['q2500_09_063','T-Bone','asm'],['q2500_09_064','Donald Menken','asm2'],['q_mul_rec_1','Il discorso di Gwen al diploma','asm2'],['q_696_081','Max Dillon','asm2']]){
  const item=byId(id);
  assert.equal(item.a[item.correct],key);
  assert.equal(item.universe,'spider_andrew');
  assert.deepEqual(item.tvaEntryIds,[film]);
 }
 const {groups}=createQuestionRotation(QUESTIONS);
 assert.notEqual(groups.get('q_mul_rec_1'),groups.get('q_696_081'));
});

test('R99 separa la carta di Calypso dal leone e verifica sei film Sony',()=>{
 const {groups}=createQuestionRotation(QUESTIONS);
 assert.notEqual(groups.get('q_new_e_060'),groups.get('q2500_09_087'));
 for(const [suffix,answer,film] of [['069','Sei mesi','venom'],['071','1996','venom2'],['077','Nevada','venom3'],['082','Formare una squadra','morb'],['084','Grand Central Terminal','mad'],['087','Una carta dei tarocchi','krav']]){
  const item=QUESTIONS.find(q=>q.id==='q2500_09_'+suffix);
  assert.equal(item.a[item.correct],answer);
  assert.ok(item.acceptedKeywords.includes(answer));
  assert.deepEqual(item.tvaEntryIds,[film]);
 }
});

test('R100 distingue le due isole, la posizione di Eden e il salvataggio durante i titoli',()=>{
 const batch=QUESTIONS.slice(1565,1600);
 assert.equal(batch.length,35);
 for(const [i,item] of batch.entries()){
  assert.equal(item.id,'q2500_09_'+(102+i));
  assert.deepEqual(item.acceptedKeywords,[item.a[item.correct]]);
  assert.equal(new Set(item.a).size,4);
 }
 for(const [suffix,answer,film] of [[102,'Ellis Island','xmen'],[104,'Nightcrawler','x2'],[121,'Dakota del Nord','logan'],[130,'Peter','dp2'],[136,'Dentro un albero','newm']]){
  const item=batch[suffix-102];
  assert.equal(item.a[item.correct],answer);
  assert.deepEqual(item.tvaEntryIds,[film]);
 }
});

test('R101 separa Laurio da Jason e collega le quattro scene di Silver Surfer al sequel',()=>{
 const {groups}=createQuestionRotation(QUESTIONS);
 const byNumber=n=>QUESTIONS.find(item=>item.id==='q2500_09_'+n);
 assert.notEqual(groups.get('q_new_e_014'),groups.get(byNumber(141).id));
 for(const [n,key] of [[141,'Mitchell Laurio'],[160,'Foresta Nera'],[161,'Segnala la posizione della Terra'],[162,'Pianeta Zero'],[167,'Venezia'],[168,'Sue Storm'],[172,'Siberia']]){
  const item=byNumber(n);
  assert.equal(item.a[item.correct],key);
  assert.ok(item.acceptedKeywords.includes(key));
 }
 for(const n of [160,161,167,172])assert.deepEqual(byNumber(n).tvaEntryIds,['silver']);
 for(const n of [156,157,158,159,164,165,166,169,171,174,175])assert.deepEqual(byNumber(n).tvaEntryIds,['f05']);
});

test('R102 verifica le chiavi del lotto e distingue lo Spider-Man del 1967 da Noir',()=>{
 const {groups}=createQuestionRotation(QUESTIONS);
 const items=QUESTIONS.slice(1639,1700);
 assert.equal(items.length,61);
 for(const q of items){
  assert.deepEqual(q.acceptedKeywords,[q.a[q.correct]]);
  assert.equal(new Set(q.a).size,4);
 }
 for(const [suffix,answer,film] of [['09_179','Mosca','blade'],['09_195','Otto Krieg','pun'],['09_202','Coolio','dd'],['09_204','Jason Isaacs','elektra'],['10_005','Last Dude','spv'],['10_025','12','spv']]){
  const item=items.find(q=>q.id==='q2500_'+suffix);
  assert.equal(item.a[item.correct],answer);
  assert.deepEqual(item.tvaEntryIds,[film]);
 }
 assert.notEqual(groups.get('q2500_10_005'),groups.get('q_tr2_109'));
});

test('R103 distingue le dimissioni di George dal dispositivo di Hobie e separa la voce di Miles dalla provenienza del ragno',()=>{
 const {groups}=createQuestionRotation(QUESTIONS);
 const byId=id=>QUESTIONS.find(q=>q.id===id);
 for(const [a,b] of [['q_new_e_047','q_v3_067'],['q2500_10_039','q_v3_085']]){
  assert.ok(groups.has(a)&&groups.has(b));
  assert.notEqual(groups.get(a),groups.get(b));
  assert.notEqual(byId(a).a[byId(a).correct],byId(b).a[byId(b).correct]);
 }
 for(const [id,answer] of [['q_new_e_047','Lasciare la polizia'],['q2500_10_039','Jharrel Jerome'],['q2500_10_050','Abscissa'],['q2500_10_068','Yon-Rogg'],['q2500_10_071','Ike Amadi']]){
  const item=byId(id);
  assert.equal(item.a[item.correct],answer);
  assert.ok(item.acceptedKeywords.includes(answer));
 }
});

test('R104 distingue montaggio e regia di Ant-Man e controlla le chiavi del lotto 018',()=>{
 const {groups}=createQuestionRotation(QUESTIONS);
 const items=QUESTIONS.slice(1746,1800);
 assert.equal(items.length,54);
 for(const q of items){
  assert.deepEqual(q.acceptedKeywords,[q.a[q.correct]]);
  assert.equal(new Set(q.a).size,4);
 }
 for(const [suffix,answer,film] of [['072','Rockford T. Bales High School','friendly'],['077','Erik Selvig','zombies'],['096','Colby Parker Jr.','ant'],['107','Shiyoon Kim','spv'],['120','Yuri Lowenthal','aspv'],['123','Messico','x97']]){
  const item=items.find(q=>q.id==='q2500_10_'+suffix);
  assert.equal(item.a[item.correct],answer);
  assert.deepEqual(item.tvaEntryIds,[film]);
 }
 assert.notEqual(groups.get('q2500_10_096'),groups.get('q2500_10_144'));
});

test('R105 verifica le risposte e le alternative dei primi 35 quesiti del lotto 019',()=>{
 const items=QUESTIONS.slice(1800,1835);
 assert.equal(items.length,35);
 for(const [i,q] of items.entries()){
  assert.equal(q.id,'q2500_10_'+(127+i));
  assert.deepEqual(q.acceptedKeywords,[q.a[q.correct]]);
  assert.equal(new Set(q.a).size,4);
 }
 for(const [suffix,answer] of [[127,'Hank Azaria'],[128,'Un punto assoluto'],[130,'Jiayi'],[134,'Khonshu'],[144,'Michael Cerveris'],[149,'Gozie Agbo'],[161,'Horuz']]){
  const item=items[suffix-127];
  assert.equal(item.a[item.correct],answer);
 }
});

test('R106 chiude il lotto 019 e conserva le equivalenze tra domande sullo stesso fatto',()=>{
 const items=QUESTIONS.slice(1835,1900);
 assert.equal(items.length,65);
 for(const q of items){
  assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);
  assert.equal(new Set(q.a).size,4);
 }
 const {groups}=createQuestionRotation(QUESTIONS);
 const byId=id=>QUESTIONS.find(q=>q.id===id);
 for(const [a,b] of [['q2500_10_164','q_696_156'],['q2500_10_168','q_v3_058'],['q_com_civ_2','c10'],['q_com_ven_1','c4']]){
  assert.equal(groups.get(a),groups.get(b),a);
 }
 for(const [id,answer,tier] of [['q2500_10_163','Kingpin','normal'],['q2500_10_169','Magneto','easy'],['q2500_10_170','Henry Gyrich','expert'],['q2500_10_191','Matthew Wood','legendary'],['q_com_oss_2','Eternità','normal'],['q_com_oss_dormammu','Dimensione Oscura','normal']]){
  const item=byId(id);
  assert.equal(item.a[item.correct],answer);
  assert.equal(item.difficulty,tier);
 }
 assert.deepEqual(byId('q2500_10_191').tvaEntryIds,['ff']);
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary']){
  assert.ok(QUESTIONS.filter(q=>q.category===category&&q.difficulty===tier).length>=500,category+' '+tier);
 }
});

test('R107 verifica le cento schede del lotto 020 e due equivalenze tra lotti',()=>{
 const items=QUESTIONS.slice(1900,2000);
 assert.equal(items.length,100);
 for(const q of items){
  assert.equal(q.category,'comics');
  assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);
  assert.equal(new Set(q.a).size,4);
 }
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [index,answer] of [[0,'The New Mutants #98'],[3,'Tre'],[4,'Higher Avalon'],[19,'Frank Miller'],[28,'Scott Summers'],[60,'Tales to Astonish'],[67,'Black Panther'],[91,'Gideon Wilson']]){
  const q=items[index];assert.equal(q.a[q.correct],answer,q.id);
 }
 const {groups}=createQuestionRotation(QUESTIONS);
 assert.notEqual(groups.get('q2500_04_101'),groups.get('q_b1_11')); // R115: quesito riscritto sul duo con Cable
 for(const [a,b] of [['q_696_175','q_b1_15']]){
  assert.ok(groups.has(a)&&groups.has(b));
  assert.equal(groups.get(a),groups.get(b));
 }
});

test('R108 controlla identità, parentele e fatti equivalenti del lotto 021',()=>{
 const items=QUESTIONS.slice(2000,2100);
 assert.equal(items.length,100);
 for(const q of items){
  assert.equal(q.category,'comics');
  assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);
  assert.equal(new Set(q.a).size,4);
 }
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [index,answer] of [[0,'X-Factor Investigations'],[5,'Akihiro'],[45,'Mystica'],[52,'XXXI secolo'],[59,'Ramonda'],[68,'Empire State University'],[75,'William Baker'],[82,'Max Eisenhardt'],[88,'Carol Danvers']]){
  const q=items[index];assert.equal(q.a[q.correct],answer,q.id);
 }
 assert.ok(!items[5].a.includes('Daken'));
 assert.match(items[59].q,/matrigna di T’Challa/);
 assert.match(items[82].q,/nome di nascita/);
 const {groups}=createQuestionRotation(QUESTIONS);
 for(const [a,b] of [['q_new_a_086','exc22'],['q_tr2_088','q_new_a_089']]){
  assert.ok(groups.has(a)&&groups.has(b));
  assert.equal(groups.get(a),groups.get(b));
 }
 assert.notEqual(groups.get(items[92].id),groups.get(items[93].id));
});

test('R109 distingue i due Battleworld, verifica il lotto 022 e collega le varianti tra lotti',()=>{
 const items=QUESTIONS.slice(2100,2200);
 assert.equal(items.length,100);
 for(const q of items){
  assert.equal(q.category,'comics');
  assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);
  assert.equal(new Set(q.a).size,4);
 }
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [index,answer] of [[0,'Raven Darkhölme'],[28,'24 ore'],[36,'La Cosa'],[38,'Dottor Destino'],[44,'Maximus'],[48,'Otto anni'],[51,'Speedball'],[73,'Kaine'],[82,'La Worldmind'],[95,'Luke Cage']]){
  const q=items[index];assert.equal(q.a[q.correct],answer,q.id);
 }
 for(let i=29;i<=48;i++)assert.ok(items[i].q.startsWith('Secret Wars ('+(i<39?'1984':'2015')+')'));
 const {groups}=createQuestionRotation(QUESTIONS);
 assert.notEqual(groups.get('q_new_a_106'),groups.get('q2500_04_089')); // R115: quesito riscritto sulla motivazione del Punitore
 assert.notEqual(groups.get('q_new_b_023'),groups.get('q2500_07_086'));
 assert.notEqual(groups.get(items[31].id),groups.get(items[39].id));
});

test('R110 verifica gli esordi, le identità e le risposte del lotto 023',()=>{
 const items=QUESTIONS.slice(2200,2300);
 assert.equal(items.length,100);
 for(const q of items){
  assert.equal(q.category,'comics');
  assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);
  assert.equal(new Set(q.a).size,4);
 }
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [index,answer] of [[0,'Hank Pym'],[7,'Miek'],[18,'Havok'],[22,'Carol Danvers'],[50,'Marvel Premiere #1'],[67,'Fantastic Four #48'],[68,'Fantastic Four Annual #5'],[74,'Incredible Hulk #181'],[96,'Principe Gofern'],[99,'50 anni']]){
  const q=items[index];assert.equal(q.a[q.correct],answer,q.id);
 }
 assert.match(items[7].q,/senza impedire/);
 assert.ok(!items[22].a.includes('Kl’rt'));
 assert.match(items[74].q,/completa/);
 const {groups}=createQuestionRotation(QUESTIONS);
 assert.notEqual(groups.get(items[93].id),groups.get('q2500_12_178')); // R132: il secondo quesito ora riguarda Garko.
});

test('R111 verifica identità, prime apparizioni e varianti del lotto 024',()=>{
 const items=QUESTIONS.slice(2300,2400);
 assert.equal(items.length,100);
 for(const q of items){
  assert.equal(q.category,'comics');
  assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);
  assert.equal(new Set(q.a).size,4);
 }
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [index,answer] of [[0,'Eson'],[4,'Rojhaz'],[5,'Donna Invisibile'],[8,'Uncanny X-Men #120'],[12,'Venom vol. 4 #3'],[13,'Amazing Spider-Man #361'],[77,'Sabbia']]){
  const q=items[index];assert.equal(q.a[q.correct],answer,q.id);
 }
 const {groups}=createQuestionRotation(QUESTIONS);
 for(const [a,b] of [['q_696_006','c10'],['q_696_047','c4'],['q_mif_comics_lore_p3_001','q_new_a_015'],['q_696_005','q_b1_09'],['q_696_177','c14']]){
  assert.ok(groups.has(a)&&groups.has(b));assert.equal(groups.get(a),groups.get(b));
 }
});

test('R112 corregge la continuità e conserva le soglie del lotto 025',()=>{
 const byId=new Map(QUESTIONS.map(q=>[q.id,q]));
 for(const [id,answer] of [['039','Mister Fantastic'],['040','Flame on!'],['043','Europa'],['045','Franklin Richards'],['048','Fantasticar'],['053','Scultrice'],['055','Betty Brant']]){
  const q=byId.get('q2500_03_'+id);assert.equal(q.a[q.correct],answer,id);assert.equal(new Set(q.a).size,4);
 }
 assert.doesNotMatch(byId.get('q2500_03_045').why,/mutante/i);
 assert.equal(byId.get('q2500_03_053').difficulty,'normal');
 const rotation=createQuestionRotation(QUESTIONS);
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R113 completa il lotto 025, corregge continuità, opzioni e rotazione',()=>{
 const items=QUESTIONS.slice(2400,2500);
 assert.equal(items.length,100);
 for(const q of items){
  assert.equal(q.category,'comics');
  assert.equal(new Set(q.a).size,4);
  assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);
 }
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[25,25,25,25]);
 const byId=new Map(items.map(q=>[q.id,q]));
 for(const [suffix,answer] of [['059','Giornalista del Daily Bugle'],['062','Cinema e effetti speciali'],['082','Cable'],['083','Bolivar Trask'],['095','Kl’rt (Super-Skrull)'],['120','Cletus Kasady'],['132','Nightcrawler'],['137','Forge']]){
  const q=byId.get('q2500_03_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 assert.match(byId.get('q2500_03_082').q,/Madelyne Pryor/);
 assert.match(byId.get('q2500_03_132').q,/Mystica e Destiny/);
 const rotation=createQuestionRotation(QUESTIONS);
 for(const [a,b] of [['q2500_03_099','c14'],['q2500_03_118','c12'],['q2500_03_120','exc23'],['q2500_03_113','q_new_a_067']]){
  assert.ok(rotation.groups.has(a)&&rotation.groups.has(b));
  assert.equal(rotation.groups.get(a),rotation.groups.get(b));
 }
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R114 conserva le soglie e corregge le contaminazioni film/fumetti del lotto 026',()=>{
 const items=QUESTIONS.slice(2500,2600), byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,100);
 for(const q of items){
  assert.equal(q.category,'comics');
  assert.equal(new Set(q.a).size,4);
  assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);
 }
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [suffix,answer] of [['03_142','Mastermind'],['03_167','Un tocco ustionante'],['03_186','Charles Xavier'],['03_198','Ben Grimm'],['03_214','Marvel-1'],['04_004','Ho Yinsen'],['04_008','Corpo dei Marines'],['04_020','Adam Warlock'],['04_024','Gli Invaders'],['04_026','Frigga']]){
  const q=byId.get('q2500_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 assert.match(byId.get('q2500_03_172').q,/possibile sorella/);
 assert.match(byId.get('q2500_03_177').why,/figlia biologica/);
 const rotation=createQuestionRotation(QUESTIONS);
 for(const [a,b] of [['q2500_03_145','q2500_03_105'],['q2500_03_179','q2500_03_074'],['q2500_03_183','q_new_a_095'],['q2500_03_205','c14'],['q2500_04_008','q_new_a_102'],['q2500_04_021','q_new_a_016']])assert.equal(rotation.groups.get(a),rotation.groups.get(b),a);
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R115 corregge il lotto 027 e sostituisce le equivalenze obsolete',()=>{
 const items=QUESTIONS.slice(2600,2700),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,100);
 for(const q of items){
  assert.equal(q.category,'comics');
  assert.equal(new Set(q.a).size,4);
  assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);
 }
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [n,answer] of [['033','Hela'],['039','Abominio'],['052','Bobbi Morse (Mimo)'],['058','Emettere raggi di energia'],['072','Spartax'],['073','Meredith Quill'],['084','Jack Murdock'],['098','Chewie'],['101','Cable'],['112','Schegge vicine al cuore'],['120','L’Unione Sovietica'],['126','Eitri']]){
  const q=byId.get('q2500_04_'+n);assert.equal(q.a[q.correct],answer,q.id);
 }
 assert.match(byId.get('q2500_04_058').why,/non è la Gemma della Mente/);
 assert.equal(byId.get('q_mif_comics_lore_p3_008').a[byId.get('q_mif_comics_lore_p3_008').correct],'M.O.D.O.K.');
 const rotation=createQuestionRotation(QUESTIONS);
 for(const [a,b] of [['q2500_04_051','q_v3_137'],['q2500_04_089','q_new_a_106'],['q2500_04_101','c13']])assert.notEqual(rotation.groups.get(a),rotation.groups.get(b));
 assert.equal(rotation.groups.get('q2500_04_065'),rotation.groups.get('q_v3_163')); // R130: il quesito 12_097 ora chiede un fatto distinto.
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R116 corregge le contaminazioni film/fumetti e le equivalenze del lotto 028',()=>{
 const items=QUESTIONS.slice(2700,2800),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,100);
 for(const q of items){
  assert.equal(q.category,'comics');
  assert.equal(new Set(q.a).size,4);
  assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);
 }
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [suffix,answer] of [['04_127','Bor'],['04_130','Il Potere Antico'],['04_136','Ivan Petrovich'],['04_149','La Torcia Umana originale'],['04_153','Microverso'],['04_161','Badoon'],['04_169','Halfworld'],['04_174','Segretaria'],['04_187','Il culto del Gorilla Bianco'],['04_195','Binary'],['04_200','Copycat'],['04_208','Avengers Mansion'],['07_002','Mephisto'],['07_013','Il Giardiniere'],['07_014','Il Corridore']]){
  const q=byId.get('q2500_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 for(const n of ['008','009','010','011'])assert.match(byId.get('q2500_07_'+n).q,/Dopo Infinity Gauntlet/);
 const rotation=createQuestionRotation(QUESTIONS);
 for(const [a,b] of [['q2500_04_043','q2500_04_130'],['q2500_04_050','q2500_04_140']])assert.notEqual(rotation.groups.get(a),rotation.groups.get(b));
 for(const [a,b] of [['q2500_04_129','q_new_b_094'],['q2500_04_171','q_new_a_048']])assert.equal(rotation.groups.get(a),rotation.groups.get(b));
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R117 distingue le saghe e corregge le premesse del lotto 029',()=>{
 const items=QUESTIONS.slice(2800,2900),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,100);
 for(const q of items){assert.equal(q.category,'comics');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [suffix,answer] of [['015','Il Collezionista'],['017','La Gemma del Potere'],['026','Avengers Mansion'],['028','Wong'],['029','Gemma della Realtà'],['034','James Rhodes'],['036','Monica Rambeau'],['039','Denver'],['052','Zsaji'],['057','Klaw'],['069','Deadlands'],['074','Miles Morales'],['086','Ben Grimm'],['092','New Warriors'],['109','Hulkling'],['114','Un capello di Thor']]){
 const q=byId.get('q2500_07_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 assert.match(byId.get('q2500_07_108').q,/successiva a Civil War/);
 const rotation=createQuestionRotation(QUESTIONS);
 assert.notEqual(rotation.groups.get('q_new_b_023'),rotation.groups.get('q2500_07_086'));
 assert.equal(rotation.groups.get('q_new_b_004'),rotation.groups.get('q2500_07_002'));
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R118 verifica la prima parte del lotto 030 senza confondere le saghe',()=>{
 const items=QUESTIONS.slice(2900,2920),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,20);
 for(const q of items){assert.equal(q.category,'comics');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[5,5,5,5]);
 for(const [suffix,answer] of [['115','2006'],['116','Canada'],['117','Hank Pym'],['118','Tigra'],['119','La Mano'],['121','Un dollaro d’argento'],['123','Jamaica Bay'],['124','Verde e oro'],['130','Oracle'],['131','Pretore'],['134','X-Men #137']]){
 const q=byId.get('q2500_07_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 const rotation=createQuestionRotation(QUESTIONS);
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R119 completa il lotto 030: verifica saghe, fatti e soglie di rotazione',()=>{
 const items=QUESTIONS.slice(2900,3000),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,100);
 for(const q of items){assert.equal(q.category,'comics');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [suffix,answer] of [['136','Sue Richards'],['142','Cade in uno stato catatonico'],['145','Nightcrawler'],['157','Ned Leeds'],['160','In un inceneritore'],['164','Alison Mongrain'],['170','New Warriors'],['177','Stingers'],['182','Venom'],['189','Tana Nile'],['190','Red Shift'],['195','Daedalus 5'],['196','Ko-Rel'],['199','Stardust'],['209','Praxagora'],['212','Keith Giffen']]){
 const q=byId.get('q2500_07_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 const rotation=createQuestionRotation(QUESTIONS);
 assert.notEqual(rotation.groups.get('q2500_07_209'),rotation.groups.get('q_new_b_072'));
 assert.equal(rotation.groups.get('q2500_07_156'),rotation.groups.get('q2500_03_166'));
 assert.notEqual(rotation.groups.get('q2500_07_160'),rotation.groups.get('q_new_b_059'));
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R120 verifica House of M e Planet Hulk, ripristinando un gruppo distinto',()=>{
 const items=QUESTIONS.slice(3000,3046),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,46);
 for(const q of items){assert.equal(q.category,'comics');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[12,12,11,11]);
 for(const [suffix,answer] of [['006','Cerebra'],['007','Terra-58163'],['009','Bronx'],['012','X-Men #204'],['014','Richie Parker'],['015','Cooperstown'],['021','Asteroid M'],['025','Angmo-Asan II'],['026','Silver Surfer'],['031','I Wildebots'],['033','Hiroim'],['035','Un lago di fuoco'],['038','Zom'],['044','Thor'],['047','Madison Square Garden']]){
  const q=byId.get('q2500_08_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 for(const suffix of ['007','014','025','038'])assert.equal(byId.get('q2500_08_'+suffix).difficulty,'expert');
 const rotation=createQuestionRotation(QUESTIONS);
 assert.notEqual(rotation.groups.get('q2500_08_044'),rotation.groups.get('q_new_b_094'));
 assert.equal(rotation.groups.get('q2500_04_129'),rotation.groups.get('q_new_b_094'));
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R121 completa il lotto 031: Age of Apocalypse, Guerra Kree-Skrull e Maximum Carnage',()=>{
 const items=QUESTIONS.slice(3000,3100),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,100);
 for(const q of items){assert.equal(q.category,'comics');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [suffix,answer] of [['049','X-Force'],['052','Terra-295'],['058','Dazzler ed Exodus'],['060','Gateway'],['062','Chicago'],['064','Abyss'],['066','Una Sentinella'],['070','I Madri'],['072','Heaven'],['075','Andromeda'],['076','Regredire la Terra alle condizioni della preistoria'],['080','Sentry 459'],['083','H. Warren Craddock'],['084','Roy Thomas'],['086','Proiettore Omni-Wave'],['089','Nick Fury'],['092','Nitro'],['095','Frances Louise Barrison'],['097','Jason Macendale'],['099','Magus'],['100','Malcolm McBride']]){
  const q=byId.get('q2500_08_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 for(const suffix of ['052','067','091','095','100'])assert.equal(byId.get('q2500_08_'+suffix).difficulty,'expert');
 for(const suffix of ['062','063','101'])assert.equal(byId.get('q2500_08_'+suffix).difficulty,'hard');
 const rotation=createQuestionRotation(QUESTIONS);
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R122 verifica Maximum Carnage, Age of Ultron e Fear Itself distinguendo le realtà',()=>{
 const items=QUESTIONS.slice(3100,3150),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,50);
 for(const q of items){assert.equal(q.category,'comics');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[13,13,12,12]);
 for(const [suffix,answer] of [['103','Firestar'],['104','Nightwatch'],['106','Non riesce a neutralizzarlo'],['107','Nel sangue'],['108','Iron Fist'],['114','Il Gufo e Testa di Martello'],['115','Terra-61112'],['116','Morgan le Fay'],['123','Visione'],['125','Captain Marvel'],['126','Scott Summers'],['130','Terra-26111'],['132','Angela'],['136','Sette'],['138','Il Raft'],['145','Bucky Barnes'],['146','Odinsword, Ragnarok'],['151','La Formula dell’Infinito'],['152','Red She-Hulk']]){
  const q=byId.get('q2500_08_'+suffix);assert.equal(q.a[q.correct],answer.replace('’',"'"),q.id);
 }
 for(const suffix of ['115','130'])assert.equal(byId.get('q2500_08_'+suffix).difficulty,'expert');
 assert.match(byId.get('q2500_08_145').why,/sopravvissuto/);
 const rotation=createQuestionRotation(QUESTIONS);
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R123 completa il lotto 032: AvX e gruppi classici, senza contaminazioni tra continuità',()=>{
 const items=QUESTIONS.slice(3100,3200),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,100);
 for(const q of items){assert.equal(q.category,'comics');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [suffix,answer] of [['153','Avengers: X-Sanction'],['154','Nova (Sam Alexander)'],['156','Iron Man'],['158','No more Phoenix'],['161','Rachel Summers'],['163','In un vulcano in Siberia'],['165','Magneto, Magik e Danger'],['169','Shou-Lao'],['170','Havok'],['173','Leong e Nga'],['175',"Il generatore di energia Shi'ar"],['176',"L'Ani-Mator"],['177','Brightwind'],['179','Asgardian'],['182','New Jersey'],['185','I Gibborim'],['187','Deinonychus'],['189','La Brea Tar Pits'],['191','Dottor Strange, Hulk e Namor'],['192','Yandroth'],['194','Barbara Denton-Norriss'],['200','Ghost Rider #28 e #31'],['203','Helmut Zemo'],['204','Mach-1']]){
  const q=byId.get('q2500_08_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 for(const suffix of ['173','182','187','200'])assert.equal(byId.get('q2500_08_'+suffix).difficulty,'expert');
 for(const suffix of ['161','176'])assert.equal(byId.get('q2500_08_'+suffix).difficulty,'hard');
 const rotation=createQuestionRotation(QUESTIONS);
 assert.notEqual(rotation.groups.get('q2500_08_169'),rotation.groups.get('q2500_08_166'));
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R124 distingue esordi, identità successive e crediti editoriali',()=>{
 const items=QUESTIONS.slice(3200,3250),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,50);
 for(const q of items){assert.equal(q.category,'comics');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[13,13,12,12]);
 for(const [id,answer] of [['08_205','Captain America'],['08_208','Wolverine'],['08_210','Northstar'],['11_005','#27'],['11_008','Marvel Comics #1'],['11_020','Amazing Fantasy #15'],['11_023','#23'],['11_026','#48'],['11_028','#54'],['11_033','Captain Marvel #14 (serie 2012)'],['11_035','#60'],['11_036','#38'],['11_037','Larry Lieber'],['11_038','Don Heck'],['11_040','Joe Sinnott']]){
  const q=byId.get('q2500_'+id);assert.equal(q.a[q.correct],answer,q.id);
 }
 const rotation=createQuestionRotation(QUESTIONS);
 assert.notEqual(rotation.groups.get('q2500_11_036'),rotation.groups.get('c1'));
 assert.notEqual(rotation.groups.get('q2500_08_205'),rotation.groups.get('q_mif_comics_lore_p13_002'));
 assert.notEqual(rotation.groups.get('q2500_11_005'),rotation.groups.get('q_v3_061'));
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R125 completa lotto 033 con crediti precisi e dettagli narrativi al posto di anni ridondanti',()=>{
 const items=QUESTIONS.slice(3200,3300),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,100);
 for(const q of items){assert.equal(q.category,'comics');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [suffix,answer] of [['044','Sana Amanat e Stephen Wacker'],['045','Al Milgrom'],['048','Yuri Topolov'],['049','Joe Sinnott'],['050','Wong-Chu'],['051','Roscoe Sweeney'],['054','Hulk'],['057','#6'],['062','#85'],['064','Rugga'],['068','#13'],['078','Gene Colan'],['080','Gerry Conway'],['082','Bob Layton'],['086','25'],['087','Venus #6'],['089','Woman Magazine'],['090','MAX'],['091','Denis Nayland Smith'],['092','#6']]){
  const q=byId.get('q2500_11_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 const rotation=createQuestionRotation(QUESTIONS);
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R126 distingue esordi, cameo, identità e crediti editoriali',()=>{
 const items=QUESTIONS.slice(3300,3350),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,50);
 for(const q of items){assert.equal(q.category,'comics');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[13,13,12,12]);
 for(const [suffix,answer] of [['096','#118'],['097','#300'],['098','#252'],['103','#20'],['114','Marcia funebre'],['116','#196'],['117','#359'],['119','Zorr'],['120','Marvel Boy'],['125','Al Williamson'],['127','George Maxon'],['130','#234'],['134','Mark Texeira'],['138','#362'],['139','#8'],['141','Web of Spider-Man #119']]){
  const q=byId.get('q2500_11_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 const rotation=createQuestionRotation(QUESTIONS);
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R127 completa lotto 034: Young Avengers, Runaways, Inumani ed esordi cosmici',()=>{
 const items=QUESTIONS.slice(3300,3400),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,100);
 for(const q of items){assert.equal(q.category,'comics');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [suffix,answer] of [['143','Susan Bishop'],['145','Master Pandemonium'],['150','The Pulse'],['153','Un anello'],['155','#7'],['156','Monkey Joe'],['157','Carmine Di Giandomenico'],['161','Strange Tales e Journey into Mystery'],['162','Tre'],['163','Shellshock, Ivan e Live Wire'],['169','#46'],['172','Randac'],['175','Atmo-Gun'],['177','Rynda'],['181','Strange Tales #109'],['185','Bill Everett'],['189','Mike Esposito'],['191','#19'],['192','#412']]){
  const q=byId.get('q2500_11_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 const rotation=createQuestionRotation(QUESTIONS);
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R128 revisione lotto 035: Daredevil, New Warriors e Terra-1610',()=>{
 const items=QUESTIONS.slice(3400,3450),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,50);
 for(const q of items){assert.equal(q.category,'comics');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[13,13,12,12]);
 for(const [id,answer] of [['11_193','Tai'],['11_199','Marv Wolfman'],['11_206','#69'],['11_214','Kagenobu Yoshioka'],['11_218','Paxton Page'],['11_224','Foggy Nelson'],['12_001','Children of Tomorrow'],['12_004','Nick Fury'],['12_006','Sicilia'],['12_009','Kitty Pryde'],['12_013','Thorlief Golmen'],['12_015','Kraven'],['12_017','Tarantula'],['12_018','Andy Lanning']]){
  const q=byId.get('q2500_'+id);assert.equal(q.a[q.correct],answer,q.id);
 }
 const rotation=createQuestionRotation(QUESTIONS);
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R129 completa lotto 035: Marvel 1602, What If, Age of Ultron, Amalgam e Terra-65',()=>{
 const items=QUESTIONS.slice(3450,3500),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,50);
 for(const q of items){assert.equal(q.category,'comics');assert.equal(q.difficulty,'expert');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 const lot=QUESTIONS.slice(3400,3500);
 assert.deepEqual([0,1,2,3].map(i=>lot.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [suffix,answer] of [['019','Quicksilver'],['024','Un bastone da viaggio'],['026','Judge'],['029','Sir Nicholas Fury'],['033','Susan Storm'],['035','Thordis'],['043','Mandroid'],['046','Hulk e Thor'],['049','Chicago'],['052','Inserire una vulnerabilità segreta in Ultron'],['057','Huntress'],['064','24'],['066','Charles Xavier'],['067','Matt Murdock']]){
  const q=byId.get('q2500_12_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 const rotation=createQuestionRotation(QUESTIONS);
 assert.notEqual(rotation.groups.get('q2500_12_057'),rotation.groups.get('q_new_c_082'));
 assert.notEqual(rotation.groups.get('q2500_12_067'),rotation.groups.get('c12'));
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R130 lotto 036: Terra-65, Marvel Zombies, cosmici e Ultimate Spider-Man',()=>{
 const items=QUESTIONS.slice(3500,3550),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,50);
 for(const q of items){assert.equal(q.category,'comics');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[13,13,12,12]);
 for(const [suffix,answer] of [['069','Ben Grimm'],['072','Le Chat Noir'],['074','Jean DeWolff'],['079','Ultimate Fantastic Four'],['081','Asteroide M'],['086',"K'Shamba"],['089',"Quarant'anni"],['094','Informatica'],['097',"Un'orda di demoni"],['103','Walter Lawson'],['106','Christian Ward'],['113','Torcia Umana e Uomo Ghiaccio'],['116','Città del Messico'],['117','Spider-Woman'],['118','Omega Red']]){
  const q=byId.get('q2500_12_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 const rotation=createQuestionRotation(QUESTIONS);
 for(const [a,b] of [['q_mif_comics_lore_p3_007','q2500_12_097'],['q2500_12_116','q2500_03_069'],['q2500_12_153','q2500_12_072']])assert.notEqual(rotation.groups.get(a),rotation.groups.get(b));
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R131 completa lotto 036: Ultimate, Marvel 1602, cosmici e Ultron',()=>{
 const items=QUESTIONS.slice(3550,3600),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,50);
 for(const q of items){assert.equal(q.category,'comics');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 const lot=QUESTIONS.slice(3500,3600);
 assert.deepEqual([0,1,2,3].map(i=>lot.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [suffix,answer] of [['119','Dottor Octopus'],['120','Carol Danvers'],['125','È una mutante'],['130','Charles Xavier'],['132','Scott Summers'],['133','Hal McCoy'],['136','Scotius Summerisle'],['138','Igor'],['147','Otto il Bello'],['152','Spider-Ham'],['153','La Mano'],['158','Teschio Rosso'],['159','Nova Force'],['160','54'],['162','Mockingbird'],['167','Ultron-5'],['168','Wakanda']]){
  const q=byId.get('q2500_12_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 const rotation=createQuestionRotation(QUESTIONS);
 assert.notEqual(rotation.groups.get('q2500_12_159'),rotation.groups.get('q_new_b_066'));
 assert.notEqual(rotation.groups.get('q2500_12_153'),rotation.groups.get('q2500_12_072'));
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R132 lotto 037: cosmici, Amalgam, Spider-Gwen, Zombies e origini classiche',()=>{
 const items=QUESTIONS.slice(3600,3650),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,50);
 for(const q of items){assert.equal(q.category,'comics');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[13,13,12,12]);
 for(const [suffix,answer] of [['169','Paul Mounts'],['171','La Chiesa Universale della Verità'],['175','Catsai'],['176','Sparrow'],['177','Andy'],['180','8'],['183','Il primo dollaro guadagnato da Kingpin'],['187','Falcon'],['190','Tony Stark'],['191','Kraven il Cacciatore'],['193','32'],['194','Terra-2149'],['196','La Tavoletta della Vita'],['199','Malcolm Cortez'],['202','Machine Man e Jocasta'],['207','All-Night Party'],['210','Skuttlebutt'],['211','Eitri'],['215','I Celestiali'],['218','Il Caduto (Fallen One)']]){
  const q=byId.get('q2500_12_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 const rotation=createQuestionRotation(QUESTIONS);
 for(const [a,b] of [['q2500_12_169','q2500_08_122'],['q2500_12_177','q_new_c_046'],['q2500_12_178','q_new_c_047'],['q2500_12_208','q_v3_046'],['q2500_12_212','q_new_c_073'],['q2500_12_171','q_new_c_074']])assert.notEqual(rotation.groups.get(a),rotation.groups.get(b));
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R133 completa lotto 037: sei schede fumetti e 44 dettagli film e serie',()=>{
 const items=QUESTIONS.slice(3650,3700),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,50);
 assert.equal(items.filter(q=>q.category==='comics').length,6);
 assert.equal(items.filter(q=>q.category==='film').length,44);
 for(const q of items){assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 const lot=QUESTIONS.slice(3600,3700);
 assert.deepEqual([0,1,2,3].map(i=>lot.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [suffix,answer] of [['220','Vedova Nera'],['221','Erik il Rosso'],['222','Karnilla'],['224','Roscoe']]){
  const q=byId.get('q2500_12_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 for(const [suffix,answer] of [['001','Huge Tiny Lies'],['006','3:33'],['010','BigFoot'],['012','Saturday Night Live'],['014','Un film su Ronald Reagan'],['020','Gooobler'],['024','Langston Fishburne'],['028','Egghead'],['032','#292'],['033','Furono aggiunte digitalmente'],['034','Irn-Bru'],['036','Roscoe'],['040','Nuff Said'],['043','Ant-Man']]){
  const q=byId.get('q_mif_film_egg_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 const rotation=createQuestionRotation(QUESTIONS);
 for(const [a,b] of [['001','001'],['002','002'],['003','003'],['004','004'],['005','005'],['006','007'],['007','008'],['008','009'],['009','010'],['011','012'],['013','014'],['017','018'],['021','022'],['030','031']])assert.equal(rotation.groups.get('q_mif_film_egg_'+a),rotation.groups.get('q_mif_mcu_'+b));
 for(const [a,b] of [['010','011'],['012','013'],['014','015'],['015','016'],['016','017'],['018','019'],['019','020'],['022','023'],['023','024'],['024','025'],['025','026'],['026','027'],['027','028'],['028','029'],['029','030'],['031','032'],['032','033'],['033','045'],['034','047'],['035','048'],['036','049'],['037','050'],['038','051'],['039','053'],['040','055'],['041','056'],['042','057'],['043','059']])assert.notEqual(rotation.groups.get('q_mif_film_egg_'+a),rotation.groups.get('q_mif_mcu_'+b));
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R134 lotto 038: dettagli MCU verificati, fonti di produzione ed equivalenze Sitwell',()=>{
 const items=QUESTIONS.slice(3700,3750),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,50);
 for(const q of items){assert.equal(q.category,'film');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);}
 assert.deepEqual([0,1,2,3].map(i=>items.filter(q=>q.correct===i).length),[13,13,12,12]);
 for(const [suffix,answer] of [['046','Un accappatoio'],['047','Autodesk Lustre'],['050','Legacy Effects'],['052','Medusa'],['055','Uno scudo frontale'],['058','Figurine da baseball'],['060','Un guanto da portiere di hockey'],['061','Atacama'],['062','Defender'],['065','Manuka'],['068','Digital Domain'],['073','Hunter'],['075','Isicholo'],['076','Lincoln'],['078','Clydesdale'],['079','Julia Koerner'],['080','Lemurian Star'],['081','Bruce Banner e Stephen Strange'],['083','Tadashi'],['086','Nathaniel Pietro Barton'],['088','North Institute'],['089','Occhio di Falco e Pantera Nera'],['091','Ursa Major'],['092','Un solo giorno'],['095','Due punti rossi']]){
  const q=byId.get('q_mif_film_egg_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 const rotation=createQuestionRotation(QUESTIONS);
 for(const [a,b] of [['057','075'],['059','077'],['062','080'],['064','082'],['066','086'],['067','087'],['069','089'],['074','095'],['084','035'],['085','036'],['086','044'],['090','090'],['093','038'],['094','040']])assert.equal(rotation.groups.get('q_mif_film_egg_'+a),rotation.groups.get('q_mif_mcu_'+b));
 for(const b of ['q_mif_film_egg_120','q_mif_film_details_023'])assert.equal(rotation.groups.get('q_mif_film_egg_081'),rotation.groups.get(b));
 for(const [a,b] of [['046','063'],['047','064'],['048','065'],['050','067'],['051','068'],['052','069'],['053','070'],['054','071'],['055','072'],['056','073'],['058','076'],['060','078'],['061','079'],['063','081'],['065','084'],['068','088'],['072','092'],['075','096'],['076','097'],['077','098'],['083','034'],['088','066'],['095','041']])assert.notEqual(rotation.groups.get('q_mif_film_egg_'+a),rotation.groups.get('q_mif_mcu_'+b));
 assert.notEqual(rotation.groups.get('q_mif_film_egg_092'),rotation.groups.get('q_mif_film_details_029'));
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});

test('R135 completa lotto 038: dettagli verificati, difficoltà e rotazione conservate',()=>{
 const items=QUESTIONS.slice(3750,3800),byId=new Map(items.map(q=>[q.id,q]));
 assert.equal(items.length,50);
 for(const q of items){assert.equal(q.category,'film');assert.equal(new Set(q.a).size,4);assert.ok(q.acceptedKeywords.includes(q.a[q.correct]),q.id);assert.ok(q.source.startsWith('https://'),q.id);}
 const lot=QUESTIONS.slice(3700,3800);
 assert.deepEqual([0,1,2,3].map(i=>lot.filter(q=>q.correct===i).length),[25,25,25,25]);
 for(const [suffix,answer] of [['096','Die Vögel'],['097','Exchange Palace'],['099','Fanny'],['103','Serie C'],['105','Luce'],['106','Ann Russo'],['107','Less Than Zero'],['108','Jim Rash'],['109','Sputnik'],['111','Lipsia/Halle'],['113','Double Negative (DNEG)'],['115','Laura Haddock'],['116','World Exposition of Tomorrow'],['117','Yggdrasil'],['118','Charlie Noble'],['119','Freezer Burn'],['122','Dan DeLeeuw'],['123','L’uomo che sussurrava ai cavalli'],['124','Oltre 500'],['125','Gonzo'],['127','Lola VFX'],['129','FBFX'],['131','Framestore'],['132','The Power of Love']]){
  const q=byId.get('q_mif_film_egg_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 for(const [suffix,answer] of [['001','Huge Tiny Lies'],['003','Il marito rischia di soffocare'],['006','Stan Lee'],['007','3:33'],['008','Darkhold'],['011','Pingo Doce'],['012','Milgrom Hotel'],['013','Garrett Morris']]){
  const q=byId.get('q_mif_mcu_'+suffix);assert.equal(q.a[q.correct],answer,q.id);
 }
 const rotation=createQuestionRotation(QUESTIONS);
 for(const [a,b] of [['102','003'],['108','009'],['115','017'],['117','019'],['120','023'],['121','025'],['126','037'],['130','050'],['132','056']])assert.equal(rotation.groups.get('q_mif_film_egg_'+a),rotation.groups.get('q_mif_film_details_'+b));
 for(const [a,b] of [['001','001'],['002','002'],['003','003'],['004','004'],['005','005'],['006','007'],['007','008'],['008','009'],['009','010'],['011','012']])assert.equal(rotation.groups.get('q_mif_film_egg_'+a),rotation.groups.get('q_mif_mcu_'+b));
 for(const [a,b] of [['103','004'],['104','002'],['105','005'],['106','007'],['107','008'],['109','010'],['111','012'],['112','013'],['113','015'],['116','018'],['118','020'],['119','028'],['122','026'],['124','032'],['125','033'],['127','038'],['128','039'],['129','049'],['131','051']])assert.notEqual(rotation.groups.get('q_mif_film_egg_'+a),rotation.groups.get('q_mif_film_details_'+b));
 for(const id of ['q_mif_film_egg_108','q_mif_mcu_012'])assert.equal(byId.get(id).difficulty,'expert');
 for(const category of ['film','comics'])for(const tier of ['easy','normal','hard','expert','legendary'])assert.ok(rotation.select(category,tier,501).length>=500,category+' '+tier);
});
