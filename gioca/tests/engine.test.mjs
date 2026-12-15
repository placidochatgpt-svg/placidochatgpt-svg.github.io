import test from 'node:test';
import assert from 'node:assert/strict';
import {FILM_EXPANSION_QUESTIONS} from '../question-bank/film-expansion.js';
import {FILM_TRIVIA_QUESTIONS} from '../question-bank/film-trivia-bank.js';
import {FILM_DETAILS_QUESTIONS} from '../question-bank/film-details-expansion.js';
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
test('il catalogo Quiz contiene 5.091 domande con difficoltà esplicita e senza duplicati',()=>{
  assert.equal(QUESTIONS.length,5091);
  assert.equal(new Set(QUESTIONS.map(q=>q.id)).size,QUESTIONS.length);
  const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
  assert.equal(new Set(QUESTIONS.map(q=>normalize(q.q))).size,QUESTIONS.length);
  const counts=Object.fromEntries(['easy','normal','hard','expert','legendary'].map(tier=>[tier,QUESTIONS.filter(q=>q.difficulty===tier).length]));
  assert.deepEqual(counts,{easy:1000,normal:1000,hard:1091,expert:1000,legendary:1000});
  assert.ok(QUESTIONS.every(q=>['easy','normal','hard','expert','legendary'].includes(q.difficulty)));
  assert.ok(QUESTIONS.every(q=>Array.isArray(q.a)&&q.a.length===4&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4));
  assert.deepEqual(['easy','normal','hard','expert','legendary'].map(t=>getQuestionPool('film',t).length),[500,500,500,500,500]);
  assert.deepEqual(['easy','normal','hard','expert','legendary'].map(t=>getQuestionPool('comics',t).length),[500,500,591,500,500]);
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
test('catalogo Comics storico e sostituzioni editoriali: 566 domande con fonti',()=>{
 assert.equal(COMICS_CHARACTER_QUESTIONS.length,566);
 const distribution=Object.fromEntries(['easy','normal','expert','legendary'].map(t=>[t,COMICS_CHARACTER_QUESTIONS.filter(q=>q.difficulty===t).length]));
 assert.deepEqual(distribution,{easy:122,normal:121,expert:163,legendary:160});
 const historical=COMICS_CHARACTER_QUESTIONS.filter(q=>q.sourcePool==='fivethirtyeight-marvel-wikia-2014');
 const lore=COMICS_CHARACTER_QUESTIONS.filter(q=>q.sourcePool==='editorial-comics-lore-20261215');
 assert.equal(historical.length,464);
 assert.equal(lore.length,26);
 assert.equal(lore.filter(q=>q.difficulty==='easy').length,18);
 assert.equal(lore.filter(q=>q.difficulty==='normal').length,8);
 assert.ok(lore.every(q=>q.why&&!/censimento|catalogo storico|apparizioni fumettistiche/i.test(q.q)));
 const lore3=COMICS_CHARACTER_QUESTIONS.filter(q=>q.sourcePool==='editorial-comics-lore-20261215-pass3');
 assert.equal(lore3.length,16);
 assert.ok(lore3.every(q=>q.why&&q.source?.startsWith('https://')&&!/censimento|catalogo storico/i.test(q.q)));
 assert.ok(COMICS_CHARACTER_QUESTIONS.every(q=>q.category==='comics'&&['fivethirtyeight-marvel-wikia-2014','editorial-comics-lore-20261215','editorial-comics-lore-20261215-pass3','editorial-comics-lore-20261215-pass4','editorial-comics-lore-20261215-pass5'].includes(q.sourcePool)&&q.source?.startsWith('https://')));
 assert.ok(COMICS_CHARACTER_QUESTIONS.every(q=>q.a.length===4&&new Set(q.a).size===4&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4));
 assert.deepEqual(['easy','normal','hard','expert','legendary'].map(t=>getQuestionPool('comics',t).length),[500,500,591,500,500]);
});
test('catalogo MCU trivia aggiunge 100 domande Film con fonti puntuali',()=>{
 assert.equal(FILM_TRIVIA_QUESTIONS.length,100);
 const distribution=Object.fromEntries(['easy','normal','expert','legendary'].map(t=>[t,FILM_TRIVIA_QUESTIONS.filter(q=>q.difficulty===t).length]));
 assert.deepEqual(distribution,{easy:32,normal:22,expert:12,legendary:34});
 assert.ok(FILM_TRIVIA_QUESTIONS.every(q=>q.category==='film'&&q.sourcePool==='marvel-details-trivia'&&q.source?.startsWith('https://marvelcinematicuniverse.fandom.com/wiki/')));
 assert.ok(FILM_TRIVIA_QUESTIONS.every(q=>q.a.length===4&&new Set(q.a).size===4&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4));
});

test('espansione dettagli Film contiene 427 domande italiane con fonti puntuali',()=>{
 assert.equal(FILM_DETAILS_QUESTIONS.length,427);
 const distribution=Object.fromEntries(['easy','normal','expert','legendary'].map(t=>[t,FILM_DETAILS_QUESTIONS.filter(q=>q.difficulty===t).length]));
 assert.deepEqual(distribution,{easy:134,normal:101,expert:39,legendary:153});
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
  "q_mif_mcu_019": "legendary",
  "q_tr2_081": "easy",
  "q_mif_film_details_061": "legendary",
  "q_v3_021": "easy",
  "q_mif_film_details_158": "legendary",
  "q_tr2_072": "easy",
  "q_mif_film_details_003": "expert",
  "q_696_097": "easy",
  "q_mif_film_details_004": "expert",
  "q2500_09_200": "easy",
  "q_mif_mcu_013": "expert",
  "q2500_09_036": "easy",
  "q_mif_film_details_078": "expert",
  "q2500_09_018": "easy",
  "q_mif_mcu_014": "legendary",
  "q_new_e_055": "normal",
  "q_mif_film_details_283": "legendary",
  "q2500_09_189": "normal",
  "q_mif_film_details_280": "legendary",
  "q_new_e_060": "normal",
  "q_mif_mcu_002": "legendary",
  "q2500_09_057": "normal",
  "q2500_01_072": "hard",
  "q2500_05_018": "normal",
  "q_mif_mcu_009": "expert",
  "q_new_e_005": "normal",
  "q_mif_film_details_197": "expert",
  "q_new_e_010": "normal",
  "q_mif_mcu_025": "expert",
  "q2500_09_175": "normal",
  "q_mif_mcu_070": "normal",
  "q2500_02_008": "easy",
  "q_mif_film_details_062": "normal",
  "q_qzd_rec_shuri": "easy",
  "q_mif_538_comics_easy_015": "legendary",
  "q2500_12_172": "normal",
  "q2500_03_184": "easy",
  "q_mif_538_comics_easy_057": "legendary",
  "q2500_12_208": "normal",
  "q_new_a_095": "easy",
  "q_mif_538_comics_easy_071": "legendary",
  "q_new_c_056": "normal",
  "q_696_148": "easy",
  "q_mif_538_comics_easy_085": "legendary",
  "q2500_12_159": "normal",
  "q2500_04_143": "easy",
  "q_mif_538_comics_easy_099": "expert",
  "q2500_12_152": "easy",
  "q_mif_538_comics_easy_113": "expert",
  "q2500_12_130": "easy",
  "q_mif_comics_core_065": "expert",
  "q_696_019": "easy",
  "q_mif_comics_core_067": "expert",
  "q_696_034": "easy",
  "q_mif_comics_core_069": "expert",
  "q2500_12_219": "easy",
  "q_mif_538_comics_normal_001": "expert",
  "q_v3_063": "normal",
  "q_mif_538_comics_normal_015": "expert",
  "q_qzd_str_modok": "normal",
  "q_mif_538_comics_normal_029": "expert",
  "q2500_12_116": "normal",
  "q_mif_538_comics_normal_043": "expert",
  "q_com_str_1": "normal",
  "q_mif_538_comics_normal_057": "expert",
  "q2500_12_114": "normal",
  "q_mif_538_comics_normal_071": "legendary",
  "q_com_oss_dormammu": "normal",
  "q_mif_538_comics_normal_085": "legendary",
  "q_com_oss_1": "normal",
  "q_mif_538_comics_normal_099": "legendary",
  "q2500_12_154": "normal",
  "q_mif_538_comics_normal_113": "legendary",
  "q2500_12_155": "normal",
  "q_mif_538_comics_normal_127": "legendary",
  "q2500_12_165": "normal",
  "q_mif_538_comics_easy_127": "legendary",
  "q_new_c_046": "hard",
  "q_com_ven_1": "easy",
  "q_mif_538_comics_easy_043": "legendary",
  "q_new_c_052": "hard",
  "q_696_221": "easy",
  "q_mif_538_comics_easy_029": "legendary",
  "q_com_oss_secretwars84": "hard",
  "q_new_b_011": "easy"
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
 const ids=[["q_mif_comics_lore_p3_001","easy"],["q_mif_comics_lore_p3_002","easy"],["q_mif_comics_lore_p3_003","easy"],["q_mif_comics_lore_p3_004","easy"],["q_mif_comics_lore_p3_005","easy"],["q_mif_comics_lore_p3_006","easy"],["q_mif_comics_lore_p3_007","easy"],["q_mif_comics_lore_p3_008","easy"],["q_mif_comics_lore_p3_009","easy"],["q_mif_comics_lore_p3_010","easy"],["q_mif_comics_lore_p3_011","easy"],["q_mif_comics_lore_p3_012","easy"],["q_mif_comics_lore_p3_013","normal"],["q_mif_comics_lore_p3_014","normal"],["q_mif_comics_lore_p3_015","normal"],["q_mif_comics_lore_p3_016","normal"],["q_mif_comics_lore_p3_017","normal"],["q_mif_comics_lore_p3_018","normal"],["q_mif_comics_lore_p3_019","normal"],["q_mif_comics_lore_p3_020","normal"],["q_mif_comics_lore_p3_021","expert"],["q_mif_comics_lore_p3_022","expert"],["q_mif_comics_lore_p3_023","expert"],["q_mif_comics_lore_p3_024","expert"]];
 for(const [id,tier] of ids){assert.equal(byId.get(id)?.difficulty,tier,id);assert.ok(byId.get(id)?.source?.startsWith('https://'));}
 assert.equal(byId.get('q2500_04_092').a[byId.get('q2500_04_092').correct],"L'Orbe di Agamotto");
 });

 test('quarta revisione editoriale: nuove domande e fonti verificate',()=>{
 const byId=new Map(QUESTIONS.map(q=>[q.id,q]));
 assert.ok(["q_mif_538_comics_easy_024","q_mif_538_comics_easy_025","q_mif_538_comics_easy_026","q_mif_538_comics_easy_027","q_mif_538_comics_easy_028","q_mif_538_comics_easy_030","q_mif_538_comics_easy_031","q_mif_538_comics_easy_032","q_mif_538_comics_normal_019","q_mif_538_comics_normal_020","q_mif_538_comics_normal_021","q_mif_538_comics_normal_022","q_mif_538_comics_normal_023","q_mif_538_comics_normal_024","q_mif_538_comics_normal_025","q_mif_538_comics_normal_026","q_mif_538_comics_normal_027","q_mif_538_comics_normal_028","q_mif_538_comics_expert_005","q_mif_538_comics_expert_006","q_mif_538_comics_expert_007","q_mif_538_comics_expert_008","q_mif_538_comics_legendary_001","q_mif_538_comics_legendary_002","q_mif_538_comics_legendary_003","q_mif_538_comics_legendary_004","q2500_03_096","q2500_04_144","q2500_03_194","q2500_07_198","q2500_07_197","q2500_07_203"].every(id=>!byId.has(id)));
 for(const [id,tier] of [["q_mif_comics_lore_p4_001","easy"],["q_mif_comics_lore_p4_002","easy"],["q_mif_comics_lore_p4_003","easy"],["q_mif_comics_lore_p4_004","easy"],["q_mif_comics_lore_p4_005","easy"],["q_mif_comics_lore_p4_006","easy"],["q_mif_comics_lore_p4_007","easy"],["q_mif_comics_lore_p4_008","easy"],["q_mif_comics_lore_p4_009","normal"],["q_mif_comics_lore_p4_010","normal"],["q_mif_comics_lore_p4_011","normal"],["q_mif_comics_lore_p4_012","normal"],["q_mif_comics_lore_p4_013","normal"],["q_mif_comics_lore_p4_014","normal"],["q_mif_comics_lore_p4_015","normal"],["q_mif_comics_lore_p4_016","normal"],["q_mif_comics_lore_p4_017","normal"],["q_mif_comics_lore_p4_018","normal"],["q_mif_comics_lore_p4_019","expert"],["q_mif_comics_lore_p4_020","expert"],["q_mif_comics_lore_p4_021","expert"],["q_mif_comics_lore_p4_022","expert"],["q_mif_comics_lore_p4_023","legendary"],["q_mif_comics_lore_p4_024","legendary"],["q_mif_comics_lore_p4_025","legendary"],["q_mif_comics_lore_p4_026","legendary"],["q_mif_comics_lore_p4_027","easy"],["q_mif_comics_lore_p4_028","normal"],["q_mif_comics_lore_p4_029","normal"],["q_mif_comics_lore_p4_030","hard"],["q_mif_comics_lore_p4_031","hard"],["q_mif_comics_lore_p4_032","hard"]]){assert.equal(byId.get(id)?.difficulty,tier,id);assert.ok(byId.get(id)?.source?.startsWith('https://'));}
 assert.ok(byId.get('q2500_03_213').q.includes('fratello'));
 assert.equal(byId.get('q2500_03_053').a[byId.get('q2500_03_053').correct],'Scultrice');
 });

 test('quinta revisione editoriale: sostituzioni senza perdita di copertura',()=>{
 const byId=new Map(QUESTIONS.map(q=>[q.id,q]));
 assert.ok(["q_mif_538_comics_easy_033","q_mif_538_comics_easy_034","q_mif_538_comics_easy_035","q_mif_538_comics_easy_036","q_mif_538_comics_easy_037","q_mif_538_comics_easy_038","q_mif_538_comics_easy_039","q_mif_538_comics_easy_040","q_mif_538_comics_easy_041","q_mif_538_comics_normal_030","q_mif_538_comics_normal_031","q_mif_538_comics_normal_032","q_mif_538_comics_normal_033","q_mif_538_comics_normal_034","q_mif_538_comics_normal_035","q_mif_538_comics_normal_036","q_mif_538_comics_normal_037","q_mif_538_comics_normal_038","q_mif_538_comics_normal_039","q_mif_538_comics_normal_040","q_mif_538_comics_normal_041","q_mif_538_comics_normal_042","q_mif_538_comics_normal_044","q_mif_538_comics_normal_045","q_mif_538_comics_expert_009","q_mif_538_comics_expert_010","q_mif_538_comics_expert_011","q_mif_538_comics_expert_012","q_mif_538_comics_expert_013","q_mif_538_comics_expert_014","q_mif_538_comics_legendary_005","q_mif_538_comics_legendary_006","q_mif_538_comics_legendary_007","q_mif_538_comics_legendary_008","q2500_03_057","q2500_04_077","q2500_04_080","q2500_04_105"].every(id=>!byId.has(id)));
 for(const [id,tier] of [["q_mif_comics_lore_p5_001","easy"],["q_mif_comics_lore_p5_002","easy"],["q_mif_comics_lore_p5_003","easy"],["q_mif_comics_lore_p5_004","easy"],["q_mif_comics_lore_p5_005","easy"],["q_mif_comics_lore_p5_006","easy"],["q_mif_comics_lore_p5_007","easy"],["q_mif_comics_lore_p5_008","easy"],["q_mif_comics_lore_p5_009","easy"],["q_mif_comics_lore_p5_010","easy"],["q_mif_comics_lore_p5_011","easy"],["q_mif_comics_lore_p5_012","easy"],["q_mif_comics_lore_p5_013","easy"],["q_mif_comics_lore_p5_014","normal"],["q_mif_comics_lore_p5_015","normal"],["q_mif_comics_lore_p5_016","normal"],["q_mif_comics_lore_p5_017","normal"],["q_mif_comics_lore_p5_018","normal"],["q_mif_comics_lore_p5_019","normal"],["q_mif_comics_lore_p5_020","normal"],["q_mif_comics_lore_p5_021","normal"],["q_mif_comics_lore_p5_022","normal"],["q_mif_comics_lore_p5_023","normal"],["q_mif_comics_lore_p5_024","normal"],["q_mif_comics_lore_p5_025","normal"],["q_mif_comics_lore_p5_026","normal"],["q_mif_comics_lore_p5_027","normal"],["q_mif_comics_lore_p5_028","normal"],["q_mif_comics_lore_p5_029","expert"],["q_mif_comics_lore_p5_030","expert"],["q_mif_comics_lore_p5_031","expert"],["q_mif_comics_lore_p5_032","expert"],["q_mif_comics_lore_p5_033","expert"],["q_mif_comics_lore_p5_034","expert"],["q_mif_comics_lore_p5_035","legendary"],["q_mif_comics_lore_p5_036","legendary"],["q_mif_comics_lore_p5_037","legendary"],["q_mif_comics_lore_p5_038","legendary"]]){assert.equal(byId.get(id)?.difficulty,tier,id);assert.ok(byId.get(id)?.source?.startsWith('https://'));assert.ok(byId.get(id)?.why);}
 assert.equal(QUESTIONS.filter(q=>q.sourcePool==='editorial-comics-lore-20261215-pass5').length,38);
 });
