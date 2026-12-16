import {EQUIVALENCES_R72,CROSS_BATCH_R72} from './question-bank/equivalences-r72.js?v=2';
// Quiz rotation: per-profile seen facts, strict tiers, mixed balance, no duplicate facts within a round.
export function createQuestionRotation(catalog, initialHistory=[], random=Math.random) {
 const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const stop=new Set('in nei nel nella nelle dei del della delle degli di da dal dalla a al alla e o un una il lo la le gli i che quale quali chi come cosa dove quando quanto quante quanti quale personaggio fumetti marvel film serie terra universo durante dopo prima versione nome vero conosciuto noto nota potere capacita qual'.split(' '));
 // Normalize a confirmed alias without merging different holders of other hero titles.
 const aliasStem=s=>norm(s).replace(/\b(?:star lord|peter quill)\b/g,'peterquill');
 const words=s=>new Set(aliasStem(s).split(' ').filter(x=>x.length>1&&!stop.has(x)));
 const qualifiers=s=>norm(s).match(/\b\d+\b|\b(?:prima|dopo|seconda|secondo|terza|terzo|ultimo|ultima|non|mai|senza)\b/g)?.sort().join('|')||'';
 const entries=catalog.filter(q=>q&&q.id&&Array.isArray(q.a)&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.a.length);
 const parent=new Map(entries.map(q=>[q.id,q.id]));
 const root=id=>{let k=id;while(parent.get(k)!==k)k=parent.get(k);return k;};
 const unite=(a,b)=>{a=root(a);b=root(b);if(a!==b)parent.set(a<b?b:a,a<b?a:b);};
 const stems=new Map(), buckets=new Map();
 for(const q of entries){
  const key=q.category+'|'+norm(q.q);
  if(stems.has(key))unite(q.id,stems.get(key));else stems.set(key,q.id);
  const a=q.category+'|'+norm(q.a[q.correct]);const group=buckets.get(a)||[];
  const tokens=words(q.q), qualifier=qualifiers(q.q), options=q.a.map(norm).sort().join('|'), why=norm(q.why);
  for(const other of group){
   if(qualifier!==other.qualifier)continue;
   const common=[...tokens].filter(w=>other.tokens.has(w)).length;
   const jac=common/Math.max(1,tokens.size+other.tokens.size-common);
   // A shared answer is not enough: distinct films can share the same director,
   // actor, character or object. Auto-merge only near-identical fact wording.
   if((why.length>=45&&why===other.why&&jac>=0.8)||(options===other.options&&common>=3&&jac>=0.8))unite(q.id,other.id);
  }
  group.push({id:q.id,tokens,qualifier,options,why});buckets.set(a,group);
 }
 // Editorially confirmed duplicate facts with different wording or inverted question direction.
 const explicit=[
  ...EQUIVALENCES_R72,...CROSS_BATCH_R72,
  // R71: confirmed inverse questions and paraphrases.
  ["q2500_01_113", "q_new_d_019"],
  ["q2500_06_081", "q_new_d_080"],
  ["q2500_06_090", "q_new_d_087"],
  ["q2500_11_036", "c1"],
  ["q2500_08_130", "q2500_08_115"],
  ["q_mif_mcu_077", "q_mif_film_egg_059"],
  ["q2500_02_007", "q_new_d_101"],
  ["q_rec_12", "f22"],
  ["q_696_021", "q_qzd_ven_milano"],
  ["q2500_01_048", "q_new_d_040"],
  ["q_mif_mcu_087", "q_mif_film_egg_067"],
  ["q2500_06_033", "q_new_d_056"],
  ["q_mif_mcu_009", "q_mif_film_egg_008"],
  ["q_v3_072", "f24"],
  // R79: q2500_02_012 and q2500_02_013 now test casting and archery respectively.
  ["q2500_08_107", "q2500_03_070"],
  ["q_696_264", "q_tr2_097"],
  ["f5", "q_696_021"],
  ["q_mif_film_egg_067", "q_mif_film_balance_20261215_026"],

  ["exf19","q_696_097"],
  ["exf19","q_b1_05"],["q_tr2_090","q_696_221"],["q_mif_film_egg_084","q_mif_mcu_035"],["q_mif_film_egg_064","q_mif_mcu_082"],["q_mif_film_egg_030","q_mif_mcu_031"],["q_mif_film_egg_074","q_mif_mcu_095"],["q_mif_comics_core_016","q_mif_comics_core_037"],["q_mif_film_egg_132","q_mif_film_details_056"],["q_mif_film_egg_069","q_mif_mcu_089"],["q_mif_film_egg_017","q_mif_mcu_018"],["q_mif_film_egg_093","q_mif_mcu_038"],["q_mif_film_egg_117","q_mif_film_details_019"],["q_mif_film_egg_011","q_mif_mcu_012"],["q_mif_film_egg_062","q_mif_mcu_080"],["q_mif_film_egg_066","q_mif_mcu_086"],["q_mif_film_egg_082","q_mif_film_details_024"],["q_mif_film_egg_094","q_mif_mcu_040"],["q_mif_film_egg_021","q_mif_mcu_022"],["q_mif_film_egg_108","q_mif_film_details_009"],["q_mif_film_egg_057","q_mif_mcu_075"],["q_mif_film_egg_115","q_mif_film_details_017"],["q_mif_film_egg_121","q_mif_film_details_025"],["q_mif_film_egg_126","q_mif_film_details_037"],["q_mif_film_egg_090","q_mif_mcu_090"],["q_mif_film_details_100","q_mif_film_details_458"],["q_mif_comics_core_042","q_mif_comics_core_092"],["q_mif_comics_core_072","q_mif_comics_core_093"],["q_mif_comics_lore_p21_004","q_mif_comics_lore_p17_008"],["q_mif_comics_lore_p4_021","q_mif_comics_lore_p16_013"],["q_new_c_047","q2500_12_178"],
  ["c2","q_b1_10"],["c13","q_b1_11"],["c6","q_b1_16"],["exc7","q_b1_15"],["c10","q_com_civ_2"],["c4","q_com_ven_1"],["c9","q_v3_030"],["c19","q_v3_013"],["q_new_b_015","q_v3_097"],
  ['q_mif_mcu_001','q_mif_film_egg_001'],['q_mif_mcu_002','q_mif_film_egg_002'],['q_mif_mcu_003','q_mif_film_egg_003'],['q_mif_mcu_004','q_mif_film_egg_004'],['q_mif_mcu_007','q_mif_film_egg_006'],['q_mif_mcu_008','q_mif_film_egg_007'],
  ['q_mif_comics_core_010','q_mif_comics_core_082'],['q_mif_comics_core_011','q_mif_comics_core_084'],['q_mif_comics_core_012','q_mif_comics_core_085'],['q_mif_comics_core_013','q_mif_comics_core_083'],
  ['q_civ_8','q_b1_02'],['q_civ_6','q_b1_03'],['q_civ_15','q_b1_17'],['q_ref_ironman_name','q_696_001'],['q_b1_18','q_696_026'],['q_b1_17','q_696_058'],['q_b1_17','q2500_06_102'],
  ['q_tr2_117','q_696_080'],['q_b1_19','q_696_083'],['q_tr2_039','q_696_143'],['q_tr2_111','q_696_157'],['q_v3_068','q_696_158'],['q_civ_11','q_696_163'],['q_tr2_010','q_696_193'],['q_tr2_113','q_696_228'],
  ['q_696_037','q2500_01_088'],['q_new_d_016','q2500_01_102'],['q_new_d_031','q2500_01_114'],['q_v3_021','q2500_01_133'],['q_696_097','q2500_01_137'],['q_qzd_rec_shuri','q2500_02_077'],
  ['q2500_02_047','q2500_02_122'],
  ['q_tr2_031','q2500_01_117'],['q_696_046','q2500_06_053'],['q_new_e_060','q2500_06_127'],['q_new_e_060','q2500_09_087'],['q_v3_085','q2500_10_039'],
  ['q2500_06_196','q2500_10_064'],['q2500_10_096','q2500_10_144'],['q_696_180','q2500_10_167']
 ];
 for(const [a,b] of explicit)if(parent.has(a)&&parent.has(b))unite(a,b);
 const groups=new Map(entries.map(q=>[q.id,root(q.id)]));
 // Keep one entry per fact, ordered by the last actual display.
 const history=new Map();
 function mark(q){
  const key=groups.get(q?.id);
  if(!key)return;
  history.delete(key);
  history.set(key,q.id);
 }
 function merge(ids){
  if(!Array.isArray(ids))return;
  for(const id of ids)if(groups.has(id)&&!history.has(groups.get(id)))mark({id});
 }
 if(Array.isArray(initialHistory))for(const id of initialHistory)mark({id});
 const snapshot=()=>Array.from(history.values());
 const pools=new Map();
 for(const q of entries){
  const key=q.category+'|'+q.difficulty;
  if(!pools.has(key))pools.set(key,[]);
  pools.get(key).push(q);
 }
 function mix(list){
  for(let i=list.length-1;i>0;i--){
   const j=Math.floor(random()*(i+1));
   [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
 }
 const topic=q=>q.project||q.production||q.tvaEntryIds?.[0];
 function select(category,tier,count){
  if(!['all','film','comics'].includes(category)||!['easy','normal','hard','expert','legendary'].includes(tier)||!Number.isInteger(count)||count<=0)return [];
  const age=new Map();
  for(const key of history.keys())age.set(key,age.size);
  const chosen=[], seen=new Set(), topics=new Set();
  function draw(kind,limit){
   const fresh=[], used=[];
   for(const q of pools.get(kind+'|'+tier)||[]){
    (age.has(groups.get(q.id))?used:fresh).push(q);
   }
   function take(q){
    const key=groups.get(q.id);
    if(seen.has(key))return;
    seen.add(key);
    chosen.push(q);
    if(topic(q))topics.add(topic(q));
    topics.add(norm(q.a[q.correct]));
    limit--;
   }
   // Defer repeated subjects only within the unseen pool.
   const deferred=[];
   for(const q of mix(fresh)){
    if(!limit)return;
    if((topics.has(topic(q)))||topics.has(norm(q.a[q.correct])))deferred.push(q);
    else take(q);
   }
   for(const q of deferred){if(!limit)return;take(q);}
   if(!limit)return;
   used.sort((a,b)=>age.get(groups.get(a.id))-age.get(groups.get(b.id)));
   // Keep the oldest fact moving, then remix older facts across round boundaries.
   // Preserve the most recent round when there is enough history to do so.
   const byFact=new Map();
   for(const q of used){
    const key=groups.get(q.id);
    if(!seen.has(key)&&!byFact.has(key))byFact.set(key,q);
   }
   const ordered=Array.from(byFact.values());
   const size=Math.min(limit*3,Math.max(limit,ordered.length-count));
   const candidates=ordered.slice(0,size);
   if(!candidates.length)return;
   take(candidates.shift());
   const later=[];
   for(const q of mix(candidates)){
    if(!limit)return;
    if(topics.has(topic(q))||topics.has(norm(q.a[q.correct])))later.push(q);
    else take(q);
   }
   for(const q of later){if(!limit)return;take(q);}
  }
  if(category==='all'){
   const first=random()<.5?'film':'comics', second=first==='film'?'comics':'film';
   draw(first,Math.ceil(count/2));
   draw(second,count-chosen.length);
   if(chosen.length<count)draw(first,count-chosen.length);
  }else draw(category,count);
  // Randomize presentation even when the entire pool has already been seen.
  return mix(chosen);
 }
 return {select,mark,merge,snapshot,groups};
}
