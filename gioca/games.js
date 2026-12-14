import {
 CHARACTERS,QUESTIONS,PRODUCTIONS,BOSS_ROSTER,normalise,shuffle,getCharacterPool,
 findCharacter,getDistance,getQuestionPool,getProductionPool,getConnectionSets,getBossPool
 ,timelineCorrectCount,mysteryAnswer,localRules,localOutcome,safeConnectionSets
} from './engine.js?v=2';
import {readSiteXP,GAME_REWARDS} from '../account/site-progression.js?v=8';

const $=id=>document.getElementById(id);
const dialog=$('game-dialog'),view=$('game-view'),difficulty=$('difficulty'),spoiler=$('spoiler-filter');
const STATS_KEY='mif-gioca-stats-v1',SPOILER_KEY='mif-gioca-spoiler-v1';
let state=null,timer=null,passLevel=null,portalClient=null,activeFilter='all',passEpoch=0,passSubscription=null;

const DIFFICULTY={
 easy:{label:'Facile',time:22,mult:1,lives:4,radar:10},
 normal:{label:'Normale',time:17,mult:1.2,lives:3,radar:8},
 hard:{label:'Difficile',time:13,mult:1.5,lives:3,radar:6},
 expert:{label:'Esperto',time:10,mult:1.8,lives:2,radar:5},
 legendary:{label:'Leggendario',time:8,mult:2.2,lives:1,radar:4}
};
const BOSS_QUESTION_BANK={
 "Doctor Doom":{id:"boss-doom",category:"comics",project:null,q:"Quale nazione governa Doctor Doom?",a:["Latveria","Wakanda","Genosha","Atlantide"],correct:0,why:"Victor von Doom è il sovrano di Latveria."},
 "Green Goblin":{id:"boss-goblin",category:"comics",project:null,q:"Qual è l'identità civile del Green Goblin classico?",a:["Norman Osborn","Adrian Toomes","Otto Octavius","Mac Gargan"],correct:0,why:"Norman Osborn è il Green Goblin classico."},
 "Magneto":{id:"boss-magneto",category:"comics",project:null,q:"Quale capacità distingue Magneto?",a:["Manipolare i campi magnetici","Controllare il clima","Diventare invisibile","Assorbire ricordi"],correct:0,why:"Magneto controlla i campi magnetici."},
 "Loki":{id:"boss-loki",category:"film",project:"thor",q:"Da quale regno proviene Loki?",a:["Jotunheim","Xandar","Sakaar","Knowhere"],correct:0,why:"Loki è nato a Jotunheim ed è cresciuto ad Asgard."},
 "Ultron":{id:"boss-ultron",category:"film",project:"ultron",q:"Chi contribuisce alla creazione di Ultron nel MCU?",a:["Tony Stark e Bruce Banner","Steve Rogers e Clint Barton","Thor e Loki","Natasha Romanoff e Sam Wilson"],correct:0,why:"Tony Stark e Bruce Banner lavorano al programma Ultron."},
 "Hela":{id:"boss-hela",category:"film",project:"rag",q:"Qual è il legame di Hela con Thor?",a:["È sua sorella maggiore","È sua cugina","È sua maestra","È sua alleata di Asgard"],correct:0,why:"Hela è la figlia primogenita di Odino e sorella di Thor."},
 "Killmonger":{id:"boss-killmonger",category:"film",project:"bp",q:"Quale regno intende conquistare Killmonger?",a:["Wakanda","Asgard","Latveria","Genosha"],correct:0,why:"Killmonger rivendica il trono del Wakanda."},
 "Thanos":{id:"boss-thanos",category:"film",project:"iw",q:"Qual è l'obiettivo di Thanos in Infinity War?",a:["Raccogliere le Gemme dell'Infinito","Distruggere la TVA","Conquistare Xandar","Creare Ultron"],correct:0,why:"Thanos cerca tutte le Gemme dell'Infinito."}
};
const MYSTERY_QUESTIONS=[
 {label:'È un essere umano?',test:c=>/^uman[oa]/.test(c.species)},
 {label:'È un mutante?',test:c=>c.species==='mutante'},
 {label:'È un villain?',test:c=>c.role==='villain'},
 {label:'È un eroe?',test:c=>c.role==='eroe'},
 {label:'Proviene da un luogo diverso dalla Terra?',test:c=>c.origin!=='Terra'},
 {label:'Usa principalmente tecnologia?',test:c=>c.power==='tecnologia'},
 {label:'È associato alla magia?',test:c=>c.power==='magia'},
 {label:'È un androide o un cyborg?',test:c=>c.species==='androide'||c.species==='cyborg'},
 {label:'Ha poteri legati all’energia?',test:c=>c.power==='energia'},
 {label:'È un antieroe?',test:c=>c.role==='antieroe'},
 {label:'È di origine asgardiana?',test:c=>c.species.includes('asgard')},
 {label:'È un personaggio di origine cosmica?',test:c=>c.era==='cosmico'},
 {label:'Possiede un fattore rigenerante?',test:c=>c.power==='rigenerazione'},
 {label:'È noto soprattutto per la forza fisica?',test:c=>c.power==='forza'},
 {label:'È un essere non umano?',test:c=>!/^uman[oa]/.test(c.species)&&c.species!=='mutante'},
 {label:'La sua origine è legata alla Terra?',test:c=>c.origin==='Terra'}
];

function el(tag,cls,text){
 const n=document.createElement(tag);
 if(cls)n.className=cls;
 if(text!==undefined&&text!==null)n.textContent=String(text);
 return n;
}
function btn(label,fn,cls){
 const b=el('button','g-btn'+(cls?' '+cls:''),label);b.type='button';b.addEventListener('click',fn);return b;
}
function panel(title,description){
 const p=el('section','g-panel');
 if(title)p.append(el('h3','',title));
 if(description)p.append(el('p','',description));
 return p;
}
function setView(){
 clearTimer();view.replaceChildren(...arguments);
}
function getDifficulty(){return DIFFICULTY[difficulty.value]||DIFFICULTY.normal;}
function getSeen(){
 const base='marvel-italia-fans-visti-v1';
 try{
  const uid=window.MIFProgress?.current();
  const key=window.MIFProgress?.key(base,uid===undefined?null:uid)||base;
  const raw=localStorage.getItem(key)||'[]',data=JSON.parse(raw);
  return new Set(Array.isArray(data)?data.filter(x=>typeof x==='string'):[]);
 }catch{return new Set();}
}
function filterOn(){return spoiler.checked===true;}
function chars(){return getCharacterPool(getSeen(),filterOn());}
function questions(category){return getQuestionPool(category,getSeen(),filterOn());}
function productions(){return getProductionPool(getSeen(),filterOn());}
function loadStats(){
 try{
  const s=JSON.parse(localStorage.getItem(STATS_KEY)||'{}');
  return {played:Number(s.played)||0,wins:Number(s.wins)||0,questions:Number(s.questions)||0,best:s.best&&typeof s.best==='object'?s.best:{},last:s.last||null};
 }catch{return {played:0,wins:0,questions:0,best:{},last:null};}
}
let stats=loadStats();
function saveStats(){try{localStorage.setItem(STATS_KEY,JSON.stringify(stats));}catch{}}
function renderStats(){
 $('stat-played').textContent=String(stats.played);
 $('stat-wins').textContent=String(stats.wins);
 $('stat-questions').textContent=String(stats.questions);
 $('stat-best').textContent=String(Math.max(0,...Object.values(stats.best).map(Number).filter(Number.isFinite)));
}
function recordResult(id,score,won,answered){
 stats.played++;if(won)stats.wins++;stats.questions+=Math.max(0,answered||0);
 stats.best[id]=Math.max(Number(stats.best[id])||0,Math.max(0,Math.round(score||0)));
 stats.last={id:id,score:Math.round(score||0),won:!!won,at:new Date().toISOString()};
 saveStats();renderStats();
}
function clearTimer(){if(timer!==null){clearInterval(timer);timer=null;}}
function openDialog(title){
 $('dialog-title').textContent=title;
 if(!dialog.open)dialog.showModal();
}
function closeDialog(){clearTimer();if(dialog.open)dialog.close();state=null;}
function showMessage(title,message,actionLabel,action){
 const p=panel(title,message);
 const row=el('div','g-row');
 if(actionLabel)row.append(btn(actionLabel,action||closeDialog));
 row.append(btn('Chiudi',closeDialog,'secondary'));
 p.append(row);setView(p);
}
function finishGame(id,score,won,answered,headline,detail){
 if(!state||state.finished)return;state.finished=true;clearTimer();
 recordResult(id,score,won,answered);
 const box=el('section','g-result');
 box.append(el('div','big',String(Math.round(score||0))));
 box.append(el('h3','',headline|| (won?'Ottimo lavoro!':'Partita terminata')));
 box.append(el('p','',detail||('Hai risposto a '+answered+' domande.')));
 const actions=el('div','g-dialog-actions');
 actions.append(btn('Gioca ancora',()=>startGame(id,state?.variant||'')));
 actions.append(btn('Torna a Gioca',closeDialog,'secondary'));
 box.append(actions);setView(box);
}
function chooseCategory(title,description,onChoose){
 const p=panel(title,description),row=el('div','g-row');
 [['Film','film'],['Fumetti','comics'],['Misto','all']].forEach(([label,value])=>row.append(btn(label,()=>onChoose(value))));
 p.append(row,el('p','g-footnote','Con la protezione spoiler attiva, le domande dei film sono limitate alle produzioni che hai segnato come viste nell’Archivio TVA.'));
 setView(p);
}
function questionPoolOrWarn(category,min){
 const pool=shuffle(questions(category));
 if(pool.length<(min||5)){
  showMessage('Poche domande disponibili','La protezione spoiler sta limitando il catalogo. Segna altre produzioni come viste nell’Archivio TVA oppure disattiva temporaneamente il filtro spoiler.');
  return null;
 }
 return pool;
}
function prepareQuestion(q){
 const options=shuffle(q.a.map((text,index)=>({text,correct:index===q.correct})));
 return {q:q.q,options:options.map(x=>x.text),correct:options.findIndex(x=>x.correct),why:q.why||''};
}
function startQuizFlow(id,count,lives,category,timeSec,mult,variant,extra){
 const pool=extra?.questions||questionPoolOrWarn(category,count);if(!pool)return;
 const chosen=pool.slice(0,count);
 if(chosen.length<count){showMessage('Catalogo non sufficiente','Con il filtro spoiler attivo sono disponibili '+chosen.length+' domande. Disattiva il filtro o segna altre produzioni come viste.');return;}
 state={id:id,variant:variant||'',questions:chosen.map(prepareQuestion),index:0,score:0,lives:lives,initialLives:lives,answered:0,correct:0,timePerQuestion:timeSec,remaining:timeSec,multiplier:mult||getDifficulty().mult,locked:false,bosses:extra?.bosses||null,localPlayers:extra?.localPlayers||null,localRule:extra?.localRule||'classic',localCategory:category};
 renderQuizQuestion();
}
function renderQuizQuestion(){
 clearTimer();
 if(!state)return;
 if(state.index>=state.questions.length||state.lives<=0||(state.localRule==='survival'&&state.localPlayers?.some(p=>p.lives<=0))){
  const local=!!state.localPlayers;
  if(local){
   const a=state.localPlayers[0],b=state.localPlayers[1];
   const winnerIndex=localOutcome([a,b],state.localRule),winner=winnerIndex===-1?'Pareggio':state.localPlayers[winnerIndex].name+' vince!';
   finishGame('local',a.score+b.score,winnerIndex!==-1,state.answered,winner,a.name+': '+a.score+' punti · '+b.name+': '+b.score+' punti.');
  }else{
   const won=state.index>=state.questions.length&&state.lives>0;
   finishGame(state.id,state.score,won,state.answered,won?'Sfida completata!':'Le vite sono terminate.',state.correct+' risposte corrette su '+state.answered+'.');
  }
  return;
 }
 const q=state.questions[state.index],p=panel();
 const top=el('div','g-metric-row');
 top.append(el('span','g-metric','Domanda '+(state.index+1)+' / '+state.questions.length));
 if(state.localPlayers){
  const player=state.localPlayers[state.index%2];
  top.append(el('span','g-metric','Turno: '+player.name));
  top.append(el('span','g-metric',state.localPlayers.map(p=>p.name+' '+p.score+(state.localRule==='survival'?' · '+p.lives+' ♥':'')).join(' / ')));
 }else{
  top.append(el('span','g-metric','Vite: '+ '♥'.repeat(Math.max(0,state.lives))));
  top.append(el('span','g-metric','Punti: '+state.score));
 }
 if(state.bosses){
  const bossIndex=state.bosses.length===state.questions.length?state.index:Math.min(state.bosses.length-1,Math.floor(state.index*state.bosses.length/state.questions.length));const boss=state.bosses[bossIndex];
  top.append(el('span','g-metric','Boss: '+boss.name));
 }
 p.append(top);
 const progress=el('div','g-progress'),bar=el('span');bar.style.width=(state.index/state.questions.length*100)+'%';progress.append(bar);p.append(progress);
 if(state.timePerQuestion){
  const timerRow=el('div','g-metric-row');const time=el('span','g-metric','Tempo: '+state.remaining+' s');time.id='question-timer';timerRow.append(time);p.append(timerRow);
 }
 p.append(el('div','g-question',q.q));
 const options=el('div','g-options');
 q.options.forEach((text,index)=>options.append(btn(text,()=>answerQuestion(index), 'g-option')));
 p.append(options);
 const feedback=el('div','g-feedback','Seleziona una risposta.');feedback.id='question-feedback';p.append(feedback);
 setView(p);
 if(state.timePerQuestion){
  state.remaining=state.timePerQuestion;
  timer=setInterval(()=>{
   if(!state||state.locked)return;
   state.remaining--;
   const node=$('question-timer');if(node)node.textContent='Tempo: '+state.remaining+' s';
   if(state.remaining<=0)answerQuestion(-1,true);
  },1000);
 }
}
function answerQuestion(index,timedOut=false){
 if(!state||state.locked||state.finished)return;
 state.locked=true;clearTimer();
 const q=state.questions[state.index],correct=index===q.correct;
 state.answered++;
 const buttons=[...view.querySelectorAll('.g-option')];
 buttons.forEach((b,i)=>{b.disabled=true;if(i===q.correct)b.classList.add('correct');else if(i===index)b.classList.add('wrong');});
 const feedback=$('question-feedback');
 if(state.localPlayers){
  const player=state.localPlayers[state.index%2];
  if(correct){const points=Math.round(100*state.multiplier+Math.max(0,state.remaining)*4);player.score+=points;state.score+=points;state.correct++;}else if(state.localRule==='survival')player.lives--;
  if(feedback)feedback.textContent=correct?'Risposta corretta · '+player.name+' guadagna punti.':(timedOut?'Tempo scaduto.':'Risposta errata.')+' La risposta giusta era: '+q.options[q.correct]+'.';
 }else if(correct){
  const points=Math.round(100*state.multiplier+Math.max(0,state.remaining)*4);
  state.score+=points;state.correct++;
  if(feedback)feedback.textContent='Corretto! '+(q.why||'Punto conquistato.')+' +'+points+' punti.';
 }else{
  state.lives--;
  if(feedback)feedback.textContent=(timedOut?'Tempo scaduto. ':'Risposta errata. ')+(q.why||'La risposta giusta era: '+q.options[q.correct]+'.');
 }
 const round=state;setTimeout(()=>{
  if(state!==round||round.finished||!dialog.open)return;
  round.index++;round.locked=false;renderQuizQuestion();
 },850);
}

function startGame(id,variant){
 variant=variant||'';
 openDialog(gameTitle(id));
 if(id==='prestige'&&(passLevel===null||passLevel<(variant==='marathon'?80:100))){showMessage('Prestigio bloccato','La modalità Prestigio Multiversale si sblocca al livello 100 del Pass. I giochi base restano disponibili senza registrazione.', 'Apri il Pass',()=>location.href='/account/');return;}
 const minimum=({blitz:5,master:15,expert:25,pro:40,marathon:80,legendary:id==='boss'?60:100})[variant]||1;
 if(minimum>1&&(passLevel===null||passLevel<minimum)){showMessage('Modalità bloccata','Si sblocca al livello '+minimum+' del Pass.','Apri il Pass',()=>location.href='/account/');return;}
 state={id:id,variant:variant};
 if(id==='mystery')startMystery(variant);
 else if(id==='radar')startRadar(variant);
 else if(id==='quiz'){
  if(variant==='blitz')startQuizFlow('quiz',15,3,'all',10,1.5,'blitz');
  else chooseCategory('Quiz a tempo','Scegli il tipo di domande per la partita.',category=>startQuizFlow('quiz',10,3,category,getDifficulty().time,getDifficulty().mult,variant));
 }
 else if(id==='chrono')startChrono();
 else if(id==='timeline'){const base={easy:4,normal:5,hard:6,expert:7,legendary:8}[difficulty.value]||5;startTimeline(variant==='pro'?Math.min(10,base+2):base,variant);}
 else if(id==='survival')startQuizFlow('survival',15,3,'all',getDifficulty().time,getDifficulty().mult,variant);
 else if(id==='who')startWho();
 else if(id==='secret')startSecret();
 else if(id==='connections')startConnections();
 else if(id==='boss')startBoss(variant);
 else if(id==='hardcore')startQuizFlow('hardcore',20,1,'all',Math.min(8,getDifficulty().time),getDifficulty().mult,variant);
 else if(id==='prestige'){if(variant==='legendary')startQuizFlow('prestige',40,1,'all',7,2.5,variant);else startQuizFlow('prestige',30,3,'all',10,2.2,variant);}
 else if(id==='local')startLocalSetup();
}
function gameTitle(id){
 return ({mystery:'Marvel Mystery',radar:'Marvel Radar',quiz:'Quiz a tempo',chrono:'Chrono Scanner',timeline:'Timeline Chaos',survival:'Marvel Survival',who:'Who Said It?',secret:'Secret Identity',connections:'Marvel Connections',boss:'Boss Rush',hardcore:'Hardcore Challenge',prestige:'Prestigio Multiversale',local:'Modalità Locale'})[id]||'Partita';
}
function startMystery(variant){
 const pool=chars();if(pool.length<8){showMessage('Catalogo personaggi insufficiente','Con la protezione spoiler attiva sono disponibili pochi personaggi. Segna altre produzioni come viste o disattiva il filtro.');return;}
 const target=pool[Math.floor(Math.random()*pool.length)];
 const limits=variant==='expert'?[6,1]:({easy:[15,3],normal:[10,2],hard:[8,2],expert:[6,2],legendary:[5,1]}[difficulty.value]||[10,2]);
 state={id:'mystery',variant:variant,target:target,pool:pool,questions:shuffle(MYSTERY_QUESTIONS),limit:limits[0],qIndex:0,guesses:limits[1],initialGuesses:limits[1],answered:0,history:[],score:0};
 renderMystery();
}
function renderMystery(){
 const p=panel('Indovina il personaggio','Scegli fino a '+state.limit+' domande. Il gioco risponde sì/no sul personaggio nascosto. Hai '+state.initialGuesses+' tentativi.');
 const metrics=el('div','g-metric-row');
 metrics.append(el('span','g-metric','Domande: '+state.qIndex+'/'+state.limit),el('span','g-metric','Tentativi: '+state.guesses+'/'+state.initialGuesses));
 p.append(metrics);
 if(state.qIndex<state.limit){
  const select=el('select','g-input');select.setAttribute('aria-label','Domanda sul personaggio');
  state.questions.forEach((q,i)=>{const o=el('option','',q.label);o.value=String(i);select.append(o);});
  const row=el('div','g-row');row.append(select,btn('Chiedi',()=>answerMystery(Number(select.value))));p.append(row);
 }else p.append(el('p','','Hai esaurito le domande. Puoi ancora usare i tentativi rimasti.'));
 const guess=el('div','g-row'),input=el('input','g-input');input.id='mystery-guess';input.placeholder='Scrivi il nome del personaggio';input.autocomplete='off';
 guess.append(input,btn('Indovina',submitMysteryGuess));p.append(guess);
 const history=el('div','g-list');
 state.history.forEach(h=>{const row=el('div','g-list-item');row.append(el('strong','',h.q),el('span','g-metric',h.answer?'Sì':'No'));history.append(row);});
 if(state.history.length)p.append(el('h4','','Risposte precedenti'),history);
 const hint=el('div','g-feedback','Le risposte non consumano tentativi: i tentativi sono riservati alle ipotesi sul personaggio.');p.append(hint);
 setView(p);
 input.focus();
}
function answerMystery(index){
 if(!state||state.finished||state.qIndex>=state.limit||!Number.isInteger(index)||!state.questions[index])return;
 const [q]=state.questions.splice(index,1);state.history.push({q:q.label,answer:mysteryAnswer(q,state.target)});state.answered++;state.qIndex++;
 renderMystery();
}
function submitMysteryGuess(){
 const input=$('mystery-guess'),value=input?.value||'',guess=findCharacter(value,state.pool);
 if(!guess){$('game-view').querySelector('.g-feedback').textContent='Personaggio non riconosciuto. Controlla il nome e riprova.';return;}
 if(guess.id===state.target.id){
  finishGame('mystery',700+Math.max(0,state.limit-state.qIndex)*20+state.guesses*50,true,state.answered,'Identità scoperta!',state.target.name+' era il personaggio nascosto.');
 }else{
  state.guesses--;
  if(state.guesses<=0)finishGame('mystery',Math.max(0,100-state.qIndex*5),false,state.answered,'Tentativi esauriti.','Il personaggio era '+state.target.name+'.');
  else{renderMystery();const f=view.querySelector('.g-feedback');if(f)f.textContent='Non è '+guess.name+'. Tentativi rimasti: '+state.guesses+'.';}
 }
}

function startRadar(variant){
 const pool=chars();if(pool.length<8){showMessage('Catalogo personaggi insufficiente','Segna altre produzioni come viste oppure disattiva il filtro spoiler.');return;}
 const target=pool[Math.floor(Math.random()*pool.length)];
 const attempts=variant==='master'?3:getDifficulty().radar;
 state={id:'radar',variant:variant,target:target,pool:pool,attempts:attempts,initialAttempts:attempts,history:[],answered:0,score:0};
 renderRadar();
}
function renderRadar(message){
 const p=panel('Trova il bersaglio','Scrivi un altro personaggio Marvel: il numero da 1 a 150 indica quanto è vicino al bersaglio. Più è basso, meglio è.');
 p.append(el('div','g-metric-row', 'Tentativi rimasti: '+state.attempts+' · Difficoltà: '+getDifficulty().label));
 const row=el('div','g-row'),input=el('input','g-input');input.id='radar-guess';input.placeholder='Nome del personaggio';input.autocomplete='off';
 row.append(input,btn('Confronta',submitRadarGuess));p.append(row);
 if(message)p.append(el('div','g-feedback',message));
 const history=el('div','g-list');
 state.history.forEach(h=>{const item=el('div','g-list-item');item.append(el('strong','',h.name));const d=el('span','g-distance',String(h.distance));d.style.color=h.distance<=30?'#72e0b0':h.distance<=75?'#f3d28b':'#f29a9a';item.append(d);history.append(item);});
 if(state.history.length)p.append(el('h4','','Le tue distanze'),history);
 p.append(el('p','g-footnote','Distanza calcolata in base a somiglianze di specie, ruolo, poteri, origine ed epoca. Solo il bersaglio esatto vale 1. Il bersaglio resta nascosto.'));
 setView(p);input.focus();
}
function submitRadarGuess(){
 const input=$('radar-guess'),guess=findCharacter(input?.value||'',state.pool);
 if(!guess){view.querySelector('.g-footnote').textContent='Personaggio non riconosciuto nel catalogo disponibile.';return;}
 if(state.history.some(x=>x.id===guess.id)){view.querySelector('.g-footnote').textContent='Hai già provato questo personaggio.';return;}
 const distance=getDistance(state.target,guess);state.history.push({id:guess.id,name:guess.name,distance});state.answered++;state.attempts--;
 if(guess.id===state.target.id){finishGame('radar',Math.max(100,1000-state.history.length*80),true,state.answered,'Bersaglio trovato!',guess.name+' era il personaggio nascosto.');return;}
 if(state.attempts<=0){finishGame('radar',Math.max(0,500-Math.min(...state.history.map(x=>x.distance))*3),false,state.answered,'Tentativi terminati.','Il bersaglio era '+state.target.name+'.');return;}
 renderRadar(guess.name+': distanza '+distance+'. '+(distance<=30?'Sei molto vicino!':distance<=75?'Sei nella zona intermedia.':'Sei ancora lontano.'));
}

function startChrono(){
 const pool=productions();if(pool.length<4){showMessage('Archivio non sufficiente','Chrono Scanner usa soltanto produzioni che hai già segnato come viste. Segna almeno quattro produzioni oppure disattiva il filtro spoiler.','Apri Archivio TVA',()=>location.href='/archivio-tva/');return;}
 state={id:'chrono',variant:'',pool:pool,questions:shuffle(pool).slice(0,Math.min(({easy:5,normal:8,hard:10,expert:12,legendary:15}[difficulty.value]||8),pool.length)),index:0,score:0,answered:0,correct:0};
 renderChrono();
}
function renderChrono(){
 if(state.index>=state.questions.length){finishGame('chrono',state.score,state.correct===state.questions.length,state.answered,'Scansione completata!',state.correct+' anni indovinati su '+state.answered+'.');return;}
 const p=panel('Chrono Scanner','Indovina l’anno di uscita della produzione mostrata.');
 const prod=state.questions[state.index];p.append(el('div','g-metric-row','Produzione '+(state.index+1)+' / '+state.questions.length));
 p.append(el('div','g-question',prod.title));
 const years=shuffle([...new Set(state.pool.map(x=>x.year))].filter(y=>y!==prod.year)).slice(0,3);for(let offset=1;years.length<3;offset++){for(const y of [prod.year-offset,prod.year+offset])if(years.length<3&&!years.includes(y))years.push(y);}years.push(prod.year);const options=shuffle(years);
 const grid=el('div','g-options');
 options.forEach(y=>grid.append(btn(String(y),()=>{state.answered++;if(y===prod.year){state.correct++;state.score+=Math.round(100*getDifficulty().mult);showChronoFeedback('Corretto: '+prod.year+'.');}else showChronoFeedback('Non esatto. L’anno corretto è '+prod.year+'.');},'g-option')));
 p.append(grid);setView(p);
}
function showChronoFeedback(message){
 const buttons=[...view.querySelectorAll('.g-option')];buttons.forEach(b=>b.disabled=true);
 const feedback=el('div','g-feedback',message);view.append(feedback);
 const next=btn(state.index===state.questions.length-1?'Risultato':'Prossima produzione',()=>{state.index++;renderChrono();});view.append(next);
}

function startTimeline(count,variant){
 const pool=productions();if(pool.length<count){showMessage('Archivio non sufficiente','Timeline Chaos richiede '+count+' produzioni già viste. Segna altre produzioni nell’Archivio TVA oppure disattiva il filtro spoiler.','Apri Archivio TVA',()=>location.href='/archivio-tva/');return;}
 const selected=shuffle(pool).slice(0,count);
 state={id:'timeline',variant:variant||'',correctOrder:selected.slice().sort((a,b)=>a.year-b.year||a.title.localeCompare(b.title)),order:shuffle(selected),answered:0};
 renderTimeline();
}
function renderTimeline(){
 const p=panel('Riordina la timeline','Sposta le produzioni dalla più vecchia alla più recente secondo l’anno di uscita.');
 const list=el('div','g-list');
 state.order.forEach((prod,index)=>{
  const row=el('div','g-list-item');row.append(el('strong','',String(index+1)+'. '+prod.title));
  const up=el('button','g-mini','↑');up.disabled=index===0;up.addEventListener('click',()=>moveTimeline(index,-1));
  const down=el('button','g-mini','↓');down.disabled=index===state.order.length-1;down.addEventListener('click',()=>moveTimeline(index,1));
  row.append(up,down);list.append(row);
 });
 p.append(list,el('p','g-footnote','Il controllo usa l’anno di uscita. Le produzioni dello stesso anno possono essere scambiate.'));
 p.append(btn('Conferma ordine',submitTimeline));
 setView(p);
}
function moveTimeline(index,delta){
 const target=index+delta;if(target<0||target>=state.order.length)return;
 [state.order[index],state.order[target]]=[state.order[target],state.order[index]];renderTimeline();
}
function submitTimeline(){
 const correct=timelineCorrectCount(state.order);
 state.answered=state.order.length;
 finishGame('timeline',Math.round(correct/state.order.length*1000),correct===state.order.length,state.answered,correct===state.order.length?'Ordine perfetto!':'Timeline verificata.',correct+' posizioni corrette su '+state.order.length+'.');
}

function startWho(){
 const pool=chars().filter(c=>c.clue);if(pool.length<5){showMessage('Personaggi insufficienti','Segna altre produzioni come viste oppure disattiva il filtro spoiler.');return;}
 state={id:'who',variant:'',pool:pool,target:pool[Math.floor(Math.random()*pool.length)],attempts:2,answered:0};
 renderWho();
}
function renderWho(message){
 const p=panel('Chi è il personaggio?','Leggi l’indizio e inserisci il nome. Gli indizi sono descrizioni originali, non citazioni testuali.');
 p.append(el('div','g-question',state.target.clue));
 const row=el('div','g-row'),input=el('input','g-input');input.id='who-guess';input.placeholder='Nome del personaggio';input.autocomplete='off';
 row.append(input,btn('Conferma',submitWho));p.append(row,el('div','g-metric-row','Tentativi rimasti: '+state.attempts+'/2'));
 if(message)p.append(el('div','g-feedback',message));
 setView(p);input.focus();
}
function submitWho(){
 const guess=findCharacter($('who-guess')?.value||'',state.pool);
 if(!guess){view.querySelector('.g-feedback')?.remove();view.append(el('div','g-feedback','Nome non riconosciuto.'));return;}
 state.answered++;
 if(guess.id===state.target.id)finishGame('who',500,true,state.answered,'Identità riconosciuta!',state.target.name+' era la risposta.');
 else{state.attempts--;if(state.attempts<=0)finishGame('who',0,false,state.answered,'Non questa volta.','Il personaggio era '+state.target.name+'.');else renderWho('Non è '+guess.name+'. Ti resta un tentativo.');}
}
function secretClues(c){
 return ['La sua specie è: '+c.species+'.','Il tratto o potere principale è: '+c.power+'.',c.clue];
}
function startSecret(){
 const pool=chars().filter(c=>c.clue);if(pool.length<5){showMessage('Personaggi insufficienti','Segna altre produzioni come viste oppure disattiva il filtro spoiler.');return;}
 state={id:'secret',variant:'',pool:pool,target:pool[Math.floor(Math.random()*pool.length)],clues:[],revealed:1,attempts:2,answered:0};
 state.clues=secretClues(state.target);renderSecret();
}
function renderSecret(message){
 const p=panel('Secret Identity','La sagoma nasconde il personaggio. Puoi rivelare tre indizi e hai due tentativi.');
 const silhouette=el('div','g-silhouette');
 if(state.target.portrait){
  const img=el('img','g-secret-image');img.src=state.target.portrait;img.alt='Ritratto sfocato del personaggio nascosto';img.referrerPolicy='no-referrer';img.loading='eager';
  img.style.filter='blur('+(state.revealed===1?14:state.revealed===2?8:2)+'px)';
  img.addEventListener('error',()=>{silhouette.replaceChildren();silhouette.innerHTML='<svg viewBox="0 0 80 80" fill="none" aria-hidden="true"><circle cx="40" cy="25" r="15" fill="#9cc8f3"/><path d="M12 75c1-18 12-29 28-29s27 11 28 29" fill="#9cc8f3"/></svg>';},{once:true});
  silhouette.append(img);
 }else silhouette.innerHTML='<svg viewBox="0 0 80 80" fill="none" aria-hidden="true"><circle cx="40" cy="25" r="15" fill="#9cc8f3"/><path d="M12 75c1-18 12-29 28-29s27 11 28 29" fill="#9cc8f3"/></svg>';
 p.append(silhouette,el('div','g-metric-row','Indizi rivelati: '+state.revealed+'/3 · Tentativi: '+state.attempts+'/2'),el('p','g-footnote','Quando disponibile, il ritratto viene caricato da Marvel Database/Fandom. Se la fonte non risponde, il gioco passa automaticamente alla sagoma.'));
 for(let i=0;i<state.revealed;i++)p.append(el('div','g-list-item',String(i+1)+'. '+state.clues[i]));
 const row=el('div','g-row'),input=el('input','g-input');input.id='secret-guess';input.placeholder='Chi si nasconde dietro la sagoma?';input.autocomplete='off';
 row.append(input,btn('Indovina',submitSecret));
 if(state.revealed<3)row.append(btn('Mostra indizio',()=>{state.revealed++;renderSecret();},'secondary'));
 p.append(row);
 if(message)p.append(el('div','g-feedback',message));
 setView(p);input.focus();
}
function submitSecret(){
 const guess=findCharacter($('secret-guess')?.value||'',state.pool);
 if(!guess){view.append(el('div','g-feedback','Personaggio non riconosciuto.'));return;}
 state.answered++;
 if(guess.id===state.target.id)finishGame('secret',Math.max(100,600-(state.revealed-1)*100),true,state.answered,'Identità svelata!',state.target.name+' era la risposta.');
 else{state.attempts--;if(state.attempts<=0)finishGame('secret',0,false,state.answered,'Tentativi esauriti.','La sagoma apparteneva a '+state.target.name+'.');else renderSecret('Non è '+guess.name+'. Ti resta un tentativo.');}
}

function startConnections(){
 const sets=safeConnectionSets(getSeen(),filterOn());if(sets.length!==4){showMessage('Gruppi non disponibili','Per evitare di anticipare i gruppi del gioco, segna The Avengers, Guardiani della Galassia, Black Panther e Spider-Man: Homecoming come visti, oppure disattiva il filtro.');return;}const all=shuffle(sets.flatMap(g=>g.items));
 state={id:'connections',variant:'',sets:sets,remaining:all,selected:[],solved:[],mistakes:0,maxMistakes:({easy:5,normal:4,hard:3,expert:2,legendary:1}[difficulty.value]||4),answered:0};
 renderConnections();
}
function renderConnections(message){
 const p=panel('Trova i collegamenti','Seleziona quattro personaggi che condividono una caratteristica. Trova tutti e quattro i gruppi.');
 p.append(el('div','g-metric-row','Gruppi trovati: '+state.solved.length+'/4 · Errori: '+state.mistakes+'/'+state.maxMistakes));
 const grid=el('div','g-connections');
 state.remaining.forEach(name=>{
  const b=btn(name,()=>toggleConnection(name),'g-connection');
  b.setAttribute('aria-pressed',String(state.selected.includes(name)));grid.append(b);
 });
 p.append(grid);
 if(state.solved.length){
  const done=el('div','g-list');state.solved.forEach(s=>done.append(el('div','g-list-item','✓ '+s.label)));p.append(done);
 }
 p.append(btn('Conferma gruppo',submitConnection),el('div','g-feedback',message||'Seleziona esattamente quattro carte.'));
 setView(p);
}
function toggleConnection(name){
 if(state.selected.includes(name))state.selected=state.selected.filter(x=>x!==name);
 else if(state.selected.length<4)state.selected.push(name);
 renderConnections();
}
function submitConnection(){
 if(state.selected.length!==4){renderConnections('Seleziona quattro personaggi prima di confermare.');return;}
 const group=state.sets.find(s=>s.items.every(n=>state.selected.includes(n)));
 state.answered++;
 if(group){
  state.solved.push(group);state.remaining=state.remaining.filter(n=>!group.items.includes(n));state.selected=[];
  if(state.solved.length===4)finishGame('connections',1000,true,state.answered,'Tutti i collegamenti trovati!','Hai riconosciuto i quattro gruppi.');
  else renderConnections('Gruppo corretto: '+group.label+'.');
 }else{
  state.mistakes++;state.selected=[];
  if(state.mistakes>=state.maxMistakes)finishGame('connections',state.solved.length*200,false,state.answered,'Tentativi terminati.',state.solved.length+' gruppi trovati. Restavano '+(4-state.solved.length)+'.');
  else renderConnections('Questi quattro personaggi non formano un gruppo. Riprova.');
 }
}

function startBoss(variant){
 const seen=getSeen(),available=shuffle(getBossPool(seen,filterOn()));
 const bosses=available.filter(b=>BOSS_QUESTION_BANK[b.name]&&(!BOSS_QUESTION_BANK[b.name].project||!filterOn()||seen.has(BOSS_QUESTION_BANK[b.name].project))).slice(0,5);
 if(bosses.length<3){showMessage('Boss non disponibili','Per proteggere gli spoiler servono almeno tre boss provenienti da produzioni già viste. Segna altre produzioni oppure disattiva il filtro.');return;}
 const bossQuestions=bosses.map(b=>BOSS_QUESTION_BANK[b.name]);
 const lives=variant==='legendary'?1:getDifficulty().lives;
 startQuizFlow('boss',bossQuestions.length,lives,'all',variant==='legendary'?7:getDifficulty().time,variant==='legendary'?2:getDifficulty().mult,variant,{bosses:bosses,questions:bossQuestions});
}

function startLocalSetup(){
 const p=panel('Sfida locale 1 contro 1','Inserite i nomi e scegliete il tipo di domande. Il dispositivo passa da un giocatore all’altro.');
 const row=el('div','g-row'),a=el('input','g-input'),b=el('input','g-input');
 a.id='local-player-a';b.id='local-player-b';a.placeholder='Nome giocatore 1';b.placeholder='Nome giocatore 2';a.maxLength=18;b.maxLength=18;
 const category=el('select','g-input');category.id='local-category';
 [['Misto','all'],['Film','film'],['Fumetti','comics']].forEach(x=>{const o=el('option','',x[0]);o.value=x[1];category.append(o);});
 const rule=el('select','g-input');rule.id='local-rule';rule.setAttribute('aria-label','Regole della sfida');[['Duello classico','classic'],['Sfida lampo · 8 secondi','lightning'],['Sopravvivenza · 3 vite','survival']].forEach(([label,value])=>{const o=el('option','',label);o.value=value;rule.append(o);});
 p.append(row);row.append(a,b,category,rule);
 p.append(el('p','g-footnote','Dieci domande, cinque turni per ciascun giocatore. Nella sopravvivenza la sfida termina quando un giocatore perde tutte le vite.'));
 p.append(btn('Inizia sfida',()=>{
  const n1=a.value.trim().slice(0,18)||'Giocatore 1',n2=b.value.trim().slice(0,18)||'Giocatore 2';
  const pool=questionPoolOrWarn(category.value,10);if(!pool)return;
  const rules=localRules(rule.value);startQuizFlow('local',10,999,category.value,rules.time||getDifficulty().time,getDifficulty().mult,'',{questions:pool,localRule:rule.value,localPlayers:[{name:n1,score:0,lives:rules.lives},{name:n2,score:0,lives:rules.lives}]});
 }));
 setView(p);
}

function bonusMode(level){
 const map={5:()=>startGame('quiz','blitz'),15:()=>startGame('radar','master'),25:()=>startGame('mystery','expert'),40:()=>startGame('timeline','pro'),60:()=>startGame('boss','legendary'),80:()=>startGame('prestige','marathon'),100:()=>startGame('prestige','legendary')};
 if(map[level])map[level]();
}
function renderPassRewards(){
 const grid=$('pass-bonus-grid');grid.replaceChildren();
 GAME_REWARDS.forEach(reward=>{
  const unlocked=passLevel!==null&&passLevel>=reward.level;
  const card=el('article','g-pass-card'+(unlocked?'':' is-locked'));
  card.append(el('span','g-pass-level','LIVELLO '+reward.level),el('strong','',reward.name));
  card.append(el('small','',unlocked?'Ricompensa sbloccata · variante bonus disponibile.':passLevel===null?'Accedi per verificare il livello del Pass.':'Si sblocca al livello '+reward.level+'.'));
  if(unlocked)card.append(btn('Apri modalità',()=>bonusMode(reward.level)));
  else if(passLevel===null)card.append(btn('Apri account',()=>location.href='/account/','secondary'));
  grid.append(card);
 });
}
async function refreshPass(){
 const epoch=++passEpoch;const client=window.MIFPortalAccountClient;
 if(!client){renderPassRewards();return;}
 try{
  const {data,error}=await client.auth.getUser();
  if(epoch!==passEpoch)return;if(error||!data?.user||data.user.is_anonymous||!data.user.email_confirmed_at){passLevel=null;renderPassRewards();return;}
  const pass=await readSiteXP(client,data.user.id);
  if(epoch!==passEpoch)return;passLevel=Number.isInteger(pass.level)&&pass.level>=1&&pass.level<=100?pass.level:null;renderPassRewards();
 }catch{if(epoch===passEpoch){passLevel=null;renderPassRewards();}}
}
function waitForAccount(){
 const attach=()=>{const c=window.MIFPortalAccountClient;if(!c||c===portalClient)return;passSubscription?.unsubscribe();portalClient=c;passSubscription=c.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){++passEpoch;passLevel=null;closeDialog();renderPassRewards();}else if(['INITIAL_SESSION','SIGNED_IN','USER_UPDATED','TOKEN_REFRESHED'].includes(event))setTimeout(refreshPass,0);}).data.subscription;void refreshPass();};
 window.addEventListener('mif-portal-account-ready',attach);attach();setTimeout(()=>{if(!portalClient)renderPassRewards();},3500);
}
function applyFilter(category){
 activeFilter=category;
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===category)));
 document.querySelectorAll('#game-grid .g-card').forEach(card=>{card.hidden=category!=='all'&&card.dataset.category!==category;});
}

document.querySelectorAll('[data-game]').forEach(b=>b.addEventListener('click',()=>startGame(b.dataset.game)));
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>applyFilter(b.dataset.filter)));
$('dialog-close').addEventListener('click',closeDialog);
dialog.addEventListener('click',e=>{if(e.target===dialog)closeDialog();});
dialog.addEventListener('close',()=>{clearTimer();state=null;});
try{spoiler.checked=localStorage.getItem(SPOILER_KEY)!=='off';}catch{spoiler.checked=true;}
spoiler.addEventListener('change',()=>{try{localStorage.setItem(SPOILER_KEY,spoiler.checked?'on':'off');}catch{}});
difficulty.addEventListener('change',()=>{});
window.addEventListener('mif-xp-earned',refreshPass);
window.addEventListener('storage',e=>{if(e.key===SPOILER_KEY)spoiler.checked=e.newValue!=='off';});
renderStats();renderPassRewards();waitForAccount();
