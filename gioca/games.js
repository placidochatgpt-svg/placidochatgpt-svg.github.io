import {
 CHARACTERS,QUESTIONS,PRODUCTIONS,BOSS_ROSTER,normalise,shuffle,getCharacterPool,
 findCharacter,getDistance,getQuestionPool,getMixedQuestionPool,getProductionPool,getConnectionSets,getBossPool,timelineCorrectCount
} from './engine.js?v=38';
import {createQuestionRotation} from './quiz-rotation.js?v=6';
import {readSiteXP,GAME_REWARDS,DAILY_XP_CAP,ACTIVE_SECONDS,XP_PER_CREDIT} from '../account/site-progression.js?v=9';
import {BONUS_MODES,bonusAnchor,requiredGameLevel,canPlay,achievementStatus,newAchievements,countMissionTransitions} from './rewards.js?v=2';
import {arenaStatsKey,readArenaStats,guestImportCandidate} from './profile-progress.js?v=5';
import {SINGLEPLAYER_IDS,normalizeMissions,applyMissionResult,missionStatus} from './missions.js';
import {DIFFICULTY,getTier,quizRules,questionPoints,scaledPoints,remainingSeconds,yearOptions,deductionAnswer} from './balance.js?v=3';
import {createSingleFlight,createRenderGuard,validPreference,secondsUntilChange} from './performance.js';
import {safeCount,normalizeStats,validResult,arenaPassIdentity} from './integrity.js?v=6';
import {LOCAL_ROUNDS,localSetup,localQuestionCount,localPoints,localRanking,updateLocalStats} from './local.js';
import {GAME_BRIEFINGS,briefingMetrics} from './briefing.js?v=3';
import {dailyChallenge,dailySecondsLeft,awardDaily} from './daily-challenge.js?v=2';
import {matchHud,timerRatio,heartSlots} from './match-hud.js?v=2';
import {resultRecord,resultMetrics} from './result-model.js?v=1';
import {MASTERY_TIERS,masteryState,masteryPromotion,gameWinRate} from './mastery.js?v=1';
import {boardModes,boardCategories,boardPartition} from './leaderboard.js?v=1';
import {currentEvent,nextEvent,eventForWeek,eventEndMs,normalizeEvents,applyEventResult} from './events.js?v=1';
import {readSoundPreference,writeSoundPreference,playArenaEffect,SOUND_PREFERENCE_KEY} from './effects.js?v=1';

const $=id=>document.getElementById(id);
const ANSWER_REVEAL_MS=1500;
let soundEnabled=readSoundPreference(key=>localStorage.getItem(key));
const dialog=$('game-dialog'),view=$('game-view');
let preferredTier='normal';
const arenaScope=window.MIFProgress?window.MIFProgress.current():'unavailable';
const STATS_KEY=arenaStatsKey(arenaScope),DIFFICULTY_KEY='mif-gioca-difficulty-v1';
const scopeCurrent=()=>!!STATS_KEY&&window.MIFProgress?.current()===arenaScope;
const QUIZ_HISTORY_KEY=STATS_KEY?STATS_KEY+':quiz-seen-v1':null;
function readQuizHistory(){try{return QUIZ_HISTORY_KEY&&scopeCurrent()?JSON.parse(localStorage.getItem(QUIZ_HISTORY_KEY)||'[]'):[];}catch{return [];}}
const quizRotation=createQuestionRotation(QUESTIONS,readQuizHistory());
function rememberQuizQuestion(q){if(!q?.id)return;quizRotation.merge(readQuizHistory());quizRotation.mark(q);try{if(QUIZ_HISTORY_KEY&&scopeCurrent())localStorage.setItem(QUIZ_HISTORY_KEY,JSON.stringify(quizRotation.snapshot()));}catch{/* In-memory rotation remains active. */}}
const missionRenderChanged=createRenderGuard(),recordsRenderChanged=createRenderGuard(),achievementRenderChanged=createRenderGuard(),passRenderChanged=createRenderGuard(),eventRenderChanged=createRenderGuard();
let returnFocus=null,matchTier='normal',storageWritable=true,lobbyUrl='/gioca/',lobbyScroll=0,activeRoute='',routing=false,briefing=null,dailyRun=null,dailyClockKey='',dailyDeadline=0,closingRoute=false,eventRunKey='',eventDeadline=0;
let state=null,timer=null,passLevel=null,passInfo=null,passEpoch=0,passUserId=null,passAuthClient=null,portalClient=null,activeFilter='all';
const catalogCards=Array.from($('game-grid').querySelectorAll('.g-card'));
const catalogCardById=new Map(catalogCards.map(card=>[card.querySelector('[data-game]')?.dataset.game,card]).filter(([id])=>!!id));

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
 {label:'È un essere umano?',test:c=>c.species.includes('uman')},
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
 {label:'È un essere non umano?',test:c=>!c.species.includes('uman')&&c.species!=='mutante'},
 {label:'La sua origine è legata alla Terra?',test:c=>c.origin==='Terra'}
];

function el(tag,cls,text){
 const n=document.createElement(tag);
 if(cls)n.className=cls;
 if(text!==undefined&&text!==null)n.textContent=String(text);
 return n;
}
function btn(label,fn,cls){
 const b=el('button','g-btn'+(cls?' '+cls:''),label);b.type='button';b.addEventListener('click',e=>{if(b.isConnected&&!b.disabled)fn(e);});return b;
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
function syncSoundControls(){
 document.querySelectorAll('[data-arena-sound-toggle]').forEach(control=>{
  control.checked=soundEnabled;
  const status=control.closest('.g-audio-toggle')?.querySelector('[data-arena-sound-state]');
  if(status)status.textContent=soundEnabled?'Attivi':'Disattivati';
 });
}
function updateSoundPreference(enabled){
 soundEnabled=!!enabled;
 writeSoundPreference((key,value)=>localStorage.setItem(key,value),soundEnabled);
 syncSoundControls();
}
function syncMatchHud(host=view.querySelector('.g-match-hud')){
 if(!host)return;host.replaceChildren();
 for(const m of matchHud(state)){
  const cell=el('div','g-hud-cell');cell.append(el('span','g-hud-label',m.label));cell.dataset.metric=m.kind||'number';
  if(m.kind==='hearts'){
   const hearts=el('div','g-hud-hearts');hearts.setAttribute('role','img');hearts.setAttribute('aria-label',m.value+' vite rimaste su '+m.max);
   for(const full of heartSlots(m.value,m.max)){const heart=document.createElementNS('http://www.w3.org/2000/svg','svg');heart.setAttribute('class','g-life-heart '+(full?'is-full':'is-empty'));heart.setAttribute('viewBox','0 0 24 24');heart.setAttribute('aria-hidden','true');heart.setAttribute('focusable','false');const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d','M12 21 3.6 12.6C-1 8 5.2 1.4 9.8 6L12 8.2 14.2 6C18.8 1.4 25 8 20.4 12.6Z');heart.append(path);hearts.append(heart);}cell.append(hearts);
  }else{
   const value=m.kind==='round'?Math.min(m.max,m.value+1):m.value;
   cell.append(el('strong','',m.max===null?String(value):value+' / '+m.max));
   if(m.max!==null){const bar=el('progress','g-hud-progress');bar.max=m.max;bar.value=Math.min(m.kind==='round'?m.completed:m.value,m.max);bar.setAttribute('aria-label',m.label);cell.append(bar);}
  }host.append(cell);
 }
}
function playView(p){
 p.classList.add('g-play-panel');p.dataset.game=state.id;
 const hud=el('div','g-match-hud');hud.setAttribute('aria-label','Statistiche della partita');p.prepend(hud);syncMatchHud(hud);
 for(const feedback of p.querySelectorAll('.g-feedback'))feedback.setAttribute('role','status');
 setView(p);
}
function bindGuess(input,submit){
 input.setAttribute('aria-label','Nome del personaggio');input.enterKeyHint='done';input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&input.isConnected){e.preventDefault();submit();}});
}
function updateTimerBar(remaining,total){const bar=$('question-timer-bar');if(bar){bar.style.setProperty('--remaining',String(timerRatio(remaining,total)));bar.dataset.urgent=String(remaining<=3);}}

function getDifficulty(){return getTier(!dialog.hidden?matchTier:preferredTier);}
function chars(){return getCharacterPool(new Set(),false);}
function questions(category){return getQuestionPool(category,matchTier);}
function productions(){return getProductionPool(new Set(),false);}
function statNumber(v){return safeCount(v);}
function readSavedStats(){return scopeCurrent()?readArenaStats(key=>localStorage.getItem(key),arenaScope):null;}
let stats=readSavedStats()||normalizeStats(null);
function saveStats(){
 stats=normalizeStats(stats);
 if(!scopeCurrent()){storageWritable=false;return;}
 try{localStorage.setItem(STATS_KEY,JSON.stringify(stats));storageWritable=true;}catch{storageWritable=false;}
}
function reloadStats(){if(storageWritable&&scopeCurrent()){const latest=readSavedStats();if(latest)stats=latest;}}
function renderArenaScope(){
 const host=$('arena-scope-info');if(!host)return;
 host.replaceChildren();
 host.append(el('span','g-footnote',!scopeCurrent()?'Archivio locale non disponibile.':arenaScope===null?'Progressi ospite · solo su questo dispositivo.':'Progressi del tuo profilo · solo su questo dispositivo.'));
 if(!scopeCurrent()||arenaScope===null||!guestImportCandidate(key=>localStorage.getItem(key),arenaScope))return;
 host.append(btn('Importa record ospite',()=>{
  if(!scopeCurrent()||!confirm('Copiare i record ospite nel tuo profilo? Continua solo se sono tuoi. I record ospite resteranno disponibili e non verranno assegnati XP.'))return;
  const candidate=guestImportCandidate(key=>localStorage.getItem(key),arenaScope);if(!candidate)return;
  stats=candidate;saveStats();renderStats();renderLocalStats();
 },'secondary'));
}
function gameStats(id){
 const g=stats.byGame[id]||{};
 return {played:statNumber(g.played),wins:statNumber(g.wins),best:statNumber(stats.best[id]),difficulty:g.difficulty&&typeof g.difficulty==='object'?g.difficulty:{}};
}
function masteryBadge(rank){
 const badge=el('span','g-mastery-badge');badge.dataset.rank=rank.id;
 const mark=el('span','g-mastery-mark',rank.mark);mark.setAttribute('aria-hidden','true');badge.append(mark,el('span','',rank.label));return badge;
}
function masteryPanel(wins,compact=false){
 const rank=masteryState(wins),host=el('div','g-mastery'+(compact?' g-mastery-compact':''));
 host.dataset.rank=rank.tier.id;
 const top=el('div','g-mastery-head');top.append(masteryBadge(rank.tier),el('span','g-mastery-wins',rank.wins+' vittorie'));host.append(top);
 const bar=el('progress','g-mastery-progress');bar.max=1;bar.value=rank.progress;bar.setAttribute('aria-label',rank.next?'Progresso verso '+rank.next.label:'Maestria massima raggiunta');host.append(bar);
 host.append(el('small','g-mastery-next',rank.next?rank.remaining+' vittorie al grado '+rank.next.label:'Grado massimo raggiunto'));
 return host;
}
function renderGameStats(){
 let details=$('g-personal-records');
 if(!details){
  details=el('details','g-panel g-mastery-overview');details.id='g-personal-records';
  const summary=el('summary','','Record e maestrie personali');
  summary.style.cursor='pointer';summary.style.fontWeight='800';
  details.append(summary,el('p','g-footnote','Maestria individuale dei 12 giochi singleplayer, basata sulle vittorie già registrate. Progressi locali, senza XP aggiuntivi.'));
  const ladder=el('div','g-mastery-ladder');
  for(const rank of MASTERY_TIERS.slice(1)){const item=el('div','g-mastery-step');item.append(masteryBadge(rank),el('small','',rank.goal+' vittorie'));ladder.append(item);}details.append(ladder);
  const overall=el('p','g-mastery-overall');overall.id='g-mastery-overall';details.append(overall);
  const list=el('div','g-list');list.id='g-personal-records-list';details.append(list);
  $('stat-played').closest('.g-stats').after(details);
 }
 if(!recordsRenderChanged([stats.byGame,stats.best]))return;
 const list=$('g-personal-records-list');list.replaceChildren();
 let ranked=0,legendary=0;
 catalogCards.forEach(card=>{
  const button=card.querySelector('[data-game]');if(!button)return;
  const id=button.dataset.game,g=gameStats(id),rank=masteryState(g.wins),row=el('div','g-list-item g-mastery-list-row'),body=el('div','g-mastery-record-copy');
  if(rank.tier.goal>0)ranked++;if(!rank.next)legendary++;
  body.append(el('strong','',card.querySelector('h3').textContent));
  const rate=gameWinRate(g.played,g.wins);
  body.append(el('div','g-feedback',g.played+' partite · '+g.wins+' vittorie · Record: '+g.best+(rate===null?'':' · '+rate+'% vittorie')));
  const diff=Object.entries(DIFFICULTY).filter(([key])=>g.difficulty[key]!==undefined).map(([key,tier])=>tier.label+': '+statNumber(g.difficulty[key])).join(' · ');
  if(diff)body.append(el('div','g-footnote','Record per difficoltà: '+diff));
  row.append(body,masteryPanel(g.wins,true));list.append(row);
  let cardStatus=card.querySelector('.g-card-mastery');
  if(!cardStatus){cardStatus=el('div','g-card-mastery');card.querySelector('.g-card-foot').before(cardStatus);}
  cardStatus.replaceChildren(masteryPanel(g.wins,true),el('small','g-card-record','Record: '+g.best.toLocaleString('it-IT')));
 });
 $('g-mastery-overall').textContent=ranked+' / 12 giochi con maestria · '+legendary+' / 12 Leggendari';
}
function renderDaily(){
 const date=$('daily-date'),host=$('daily-goals');if(!date||!host)return;
 const challenge=dailyChallenge(),medals=stats.dailyChallenge?.medals||[],done=medals.some(m=>m.key===challenge.key);
 const key=JSON.stringify([challenge,done,medals.length]);if(host.dataset.key===key)return;host.dataset.key=key;
 date.dateTime=challenge.key;date.textContent=new Intl.DateTimeFormat('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(challenge.key+'T12:00:00Z'));
 $('daily-game-title').textContent=gameTitle(challenge.id);
 $('daily-description').textContent=done?'Hai conquistato la medaglia di oggi. Puoi rigiocare senza ottenere un secondo premio.':'Vinci una partita di '+gameTitle(challenge.id)+' alla difficoltà indicata.';
 $('daily-art').src='/gioca/art/'+challenge.id+'.svg?v=2';
 host.replaceChildren();
 for(const [label,value] of [['Difficoltà',getTier(challenge.tier).label],['Obiettivo',done?'1 / 1 vittorie':'0 / 1 vittorie']]){const row=el('div','g-daily-goal');row.append(el('span','',label),el('strong','',value));host.append(row);}
 const reward=el('div','g-daily-reward');reward.append(el('span','','✦ Medaglia giornaliera'),el('strong','',medals.length+' conquistate negli ultimi 365 giorni'));host.append(reward);
 $('daily-state').textContent=done?'✓ Sfida completata':'Premio locale · nessun XP extra';
 $('daily-start').textContent=done?'Rigioca la sfida →':'Inizia la sfida →';
}
function tickDaily(){
 if(document.hidden)return;
 const now=new Date(),key=dailyChallenge(now).key;
 if(key!==dailyClockKey||now.getTime()>=dailyDeadline){dailyClockKey=key;dailyDeadline=now.getTime()+dailySecondsLeft(now)*1000;renderDaily();renderEvents();}
 const seconds=Math.max(0,Math.ceil((dailyDeadline-now.getTime())/1000)),pad=n=>String(n).padStart(2,'0');
 const clock=$('daily-countdown'),label=pad(Math.floor(seconds/3600))+':'+pad(Math.floor(seconds%3600/60))+':'+pad(seconds%60);
 if(clock.textContent!==label)clock.textContent=label;tickEvent();
}
function eventDateLabel(key){return new Intl.DateTimeFormat('it-IT',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(key+'T12:00:00Z'));}
function tickEvent(){
 const clock=$('arena-event-countdown');if(!clock)return;
 const seconds=Math.max(0,Math.ceil((eventDeadline-Date.now())/1000));
 const days=Math.floor(seconds/86400),hours=Math.floor(seconds%86400/3600),minutes=Math.floor(seconds%3600/60);
 const text=seconds<=0?'Evento concluso':(days?days+' g · ':'')+hours+' h '+String(minutes).padStart(2,'0')+' min';
 if(clock.textContent!==text)clock.textContent=text;
}
function renderEvents(){
 const section=$('arena-events'),list=$('arena-event-list'),community=$('arena-community-events');if(!section||!list||!community)return;
 const event=currentEvent(),progress=normalizeEvents(stats.arenaEvents),next=nextEvent(),server=(passInfo?.missions?.missions||[]).filter(m=>m.kind==='event'&&m.active);
 section.hidden=!event&&!next&&!server.length;community.hidden=!server.length;
 $('arena-community-event-list').textContent=server.map(m=>m.title+' · '+m.progress+'/'+m.target+' · '+m.xp+' XP').join(' | ');
 if(!eventRenderChanged([event?.key,progress,next?.key])){tickEvent();return;}
 list.replaceChildren();if(!event){if(next)list.append(el('p','','Prossimo evento: '+next.title+' · dal '+eventDateLabel(next.key)));return;}
 eventDeadline=eventEndMs(event);
 const card=el('article','g-arena-event-card');card.dataset.event=event.id;
 const header=el('div','g-arena-event-heading'),copy=el('div');
 const complete=progress.medals.includes(event.key);
 copy.append(el('span','g-arena-event-kicker',complete?'✓ EVENTO COMPLETATO':'EVENTO SETTIMANALE'),el('h3','',event.title),el('p','',event.description));
 const time=el('div','g-arena-event-clock');time.append(el('span','','Termina tra'));const clock=el('strong');clock.id='arena-event-countdown';clock.setAttribute('role','timer');time.append(clock,el('small','',eventDateLabel(event.key)+' – '+eventDateLabel(event.lastDay)));
 header.append(copy,time);card.append(header);
 const progressRow=el('div','g-arena-event-progress');const bar=el('progress');bar.max=event.games.length;bar.value=progress.won.length;bar.setAttribute('aria-label','Giochi dell’evento vinti');progressRow.append(el('strong','',progress.won.length+' / '+event.games.length+' vittorie'),bar);card.append(progressRow);
 const games=el('div','g-arena-event-games');
 for(const id of event.games){const won=progress.won.includes(id),row=el('div','g-arena-event-game');row.dataset.complete=String(won);
 const art=el('img');art.src='/gioca/art/'+id+'.svg?v=2';art.width=640;art.height=360;art.alt='';art.loading='lazy';art.decoding='async';
 const text=el('div');text.append(el('strong','',gameTitle(id)),el('small','',won?'✓ Obiettivo raggiunto':'Vinci · Normale o superiore'));
 const play=btn(won?'Rigioca':'Gioca',()=>{if(currentEvent()?.key!==event.key){renderEvents();return;}startGame(id);if(briefing&&briefing.tier==='easy'){briefing.tier='normal';syncLeaderboardPreferences(briefing);renderBriefing();}},'secondary');
 row.append(art,text,play);games.append(row);}
 card.append(games);
 const reward=el('div','g-arena-event-reward');reward.append(el('span','g-arena-event-mark',event.mark),el('div','',complete?'Medaglia conquistata · '+event.title:'Premio: medaglia '+event.title));
 card.append(reward,el('p','g-footnote','Contano le vittorie ottenute durante l’evento, dalla difficoltà Normale in su. Premio locale, nessun XP extra.'));
 list.append(card);
 if(next){const upcoming=el('div','g-arena-event-upcoming');upcoming.append(el('span','','PROSSIMO EVENTO'),el('strong','',next.title),el('small','','Dal '+eventDateLabel(next.key)));list.append(upcoming);}
 const collection=el('details','g-arena-event-collection');collection.append(el('summary','','Medaglie degli eventi · '+progress.medals.length));if(progress.medals.length){const medals=el('div','g-arena-event-medals');for(const key of [...progress.medals].reverse()){const old=eventForWeek(key);if(!old)continue;const item=el('div','g-arena-event-medal');item.append(el('span','g-arena-event-mark',old.mark),el('div','',old.title+' · '+eventDateLabel(key)));medals.append(item);}collection.append(medals);}else collection.append(el('p','g-footnote','Nessuna medaglia evento ancora conquistata.'));list.append(collection);
 tickEvent();
}
function renderMissions(){
 let section=$('g-missions');
 if(!section){
  section=el('section','g-section');section.id='g-missions';
  const heading=el('div','g-section-head'),copy=el('div','');
  copy.append(el('h2','','Sfide del Multiverso'),el('p','','Nuovi obiettivi ogni giorno e ogni lunedì, senza account.'));
  heading.append(copy);section.append(heading);
  const grid=el('div','g-local');grid.id='g-missions-grid';section.append(grid);
  section.append(el('p','g-footnote','Progressi salvati solo su questo browser. Rinnovo a mezzanotte, ora italiana. Nessun XP account o premio competitivo.'));
  $('g-personal-records').after(section);
 }
 const missions=missionStatus(stats.missions);
 renderDaily();renderEvents();
 if(!missionRenderChanged(missions))return;
 const grid=$('g-missions-grid');grid.replaceChildren();
 for(const mission of missions){
  const card=el('article','g-local-panel');
  card.append(el('h3','',mission.period+' · '+(mission.complete?'Completata!':'In corso')));
  for(const goal of mission.goals){
   const value=Math.min(goal.value,goal.target);
   card.append(el('p','',goal.label+' · '+value+'/'+goal.target));
   const progress=el('div','g-progress');progress.setAttribute('role','progressbar');
   progress.setAttribute('aria-label',goal.label);
   progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax',String(goal.target));progress.setAttribute('aria-valuenow',String(value));
   const fill=el('span','');fill.style.width=(100*value/goal.target)+'%';progress.append(fill);card.append(progress);
  }
  grid.append(card);
 }
}
function renderAchievements(){
 let section=$('g-achievements');
 if(!section){
  section=el('details','g-panel');section.id='g-achievements';
  const heading=el('summary','','Traguardi dell’Arena');heading.style.cursor='pointer';heading.style.fontWeight='800';
  section.append(heading,el('p','g-footnote','Medaglie locali su questo dispositivo, separate dai premi e dagli XP del Community Pass.'));
  const grid=el('div','g-pass-grid');grid.id='g-achievement-grid';section.append(grid);
  $('g-missions').after(section);
 }
 const all=achievementStatus(stats);
 if(!achievementRenderChanged(all))return;
 const grid=$('g-achievement-grid');grid.replaceChildren();
 section.querySelector('summary').textContent='Traguardi dell’Arena · '+all.filter(x=>x.complete).length+'/'+all.length;
 for(const a of all){
  const card=el('article','g-pass-card'+(a.complete?'':' is-locked'));
  card.append(el('span','g-pass-level',(a.complete?a.mark:'🔒')+' '+(a.complete?'SBLOCCATO':'DA CONQUISTARE')),el('strong','',a.name),el('small','',a.description+' · '+a.progress+'/'+a.goal));
  const progress=el('div','g-progress'),bar=el('span');bar.style.width=(100*a.progress/a.goal)+'%';progress.append(bar);card.append(progress);grid.append(card);
 }
}
function ensureFavoriteButtons(){
 catalogCards.forEach(card=>{
  const id=card.querySelector('[data-game]')?.dataset.game,top=card.querySelector('.g-card-top');
  if(!id||!top)return;
  let button=top.querySelector('[data-favorite-game]');
  if(!button){button=el('button','g-favorite-toggle','☆');button.type='button';button.dataset.favoriteGame=id;button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();toggleFavorite(id);});top.append(button);}
  const favorite=stats.favorites.includes(id);button.textContent=favorite?'★':'☆';button.setAttribute('aria-pressed',String(favorite));button.setAttribute('aria-label',(favorite?'Rimuovi dai preferiti ':'Aggiungi ai preferiti ')+gameTitle(id));button.title=favorite?'Rimuovi dai preferiti':'Aggiungi ai preferiti';
 });
}
function toggleFavorite(id){
 if(!SINGLEPLAYER_IDS.includes(id)||!scopeCurrent())return;
 const favorites=new Set(stats.favorites);if(favorites.has(id))favorites.delete(id);else favorites.add(id);
 stats.favorites=SINGLEPLAYER_IDS.filter(game=>favorites.has(game));saveStats();renderGameCatalog();
}
function trackRecent(id,variant=''){
 if(!SINGLEPLAYER_IDS.includes(id)||!scopeCurrent())return;
 const entry={id,variant:variant||'',at:new Date().toISOString()};
 stats.recent=[entry,...stats.recent.filter(item=>item.id!==id||item.variant!==entry.variant)].slice(0,8);
 saveStats();renderGameCatalog();
}
function renderGameCatalog(){
 const grid=$('game-grid'),empty=$('game-empty');if(!grid)return;
 ensureFavoriteButtons();
 let ids=[],emptyState=null;
 const recentVariants=new Map();
 if(activeFilter==='favorites'){
  ids=stats.favorites.filter(id=>catalogCardById.has(id));
  emptyState=['☆','Nessun preferito','Non hai ancora aggiunto giochi ai preferiti. Usa la stella sulle copertine per creare la tua raccolta.'];
 }else if(activeFilter==='recent'){
  for(const entry of stats.recent){
   if(!catalogCardById.has(entry.id)||recentVariants.has(entry.id))continue;
   recentVariants.set(entry.id,entry.variant||'');ids.push(entry.id);
  }
  emptyState=['◷','Nessuna attività recente','Le partite che avvii compariranno qui, dalla più recente alla meno recente.'];
 }else if(activeFilter==='popular'){
  ids=SINGLEPLAYER_IDS.map((id,index)=>({id,index,played:gameStats(id).played}))
   .filter(item=>item.played>0)
   .sort((a,b)=>b.played-a.played||a.index-b.index)
   .map(item=>item.id);
  emptyState=['↗','Nessun gioco frequente','Gioca qualche partita: qui troverai le modalità che utilizzi più spesso, ordinate per numero di partite.'];
 }else{
  ids=catalogCards
   .filter(card=>activeFilter==='all'||card.dataset.category===activeFilter)
   .map(card=>card.querySelector('[data-game]')?.dataset.game)
   .filter(Boolean);
 }
 for(const card of catalogCards){
  const id=card.querySelector('[data-game]')?.dataset.game;
  card.hidden=false;
  if(activeFilter==='recent'&&recentVariants.has(id))card.dataset.recentVariant=recentVariants.get(id);
  else delete card.dataset.recentVariant;
 }
 const cards=ids.map(id=>catalogCardById.get(id)).filter(Boolean);
 grid.replaceChildren(...cards);
 const hasCards=cards.length>0;
 grid.hidden=!hasCards;
 if(empty){
  empty.hidden=hasCards;
  if(!hasCards&&emptyState){
   $('game-empty-mark').textContent=emptyState[0];
   $('game-empty-title').textContent=emptyState[1];
   $('game-empty-copy').textContent=emptyState[2];
  }
 }
 document.querySelectorAll('#singleplayer [data-filter]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===activeFilter)));
}
function renderStats(){
 $('stat-played').textContent=String(stats.played);
 $('stat-wins').textContent=String(stats.wins);
 $('stat-questions').textContent=String(stats.questions);
 $('stat-best').textContent=String(Math.max(0,...Object.values(stats.best).map(statNumber)));
 renderGameStats();renderMissions();renderAchievements();renderArenaScope();renderGameCatalog();
}
function recordResult(id,score,won,answered){
 const value=statNumber(Math.round(Number(score)||0)),g=gameStats(id);
 stats.played++;if(won)stats.wins++;stats.questions+=statNumber(answered);
 stats.best[id]=Math.max(g.best,value);
 g.played++;if(won)g.wins++;
 const tier=matchTier;
 if(Object.prototype.hasOwnProperty.call(DIFFICULTY,tier)){
  g.difficulty[tier]=Math.max(statNumber(g.difficulty[tier]),value);
 }
 stats.byGame[id]=g;
 const now=new Date(),before=missionStatus(stats.missions,now);
 stats.missions=applyMissionResult(stats.missions,id,!!won,now);
 stats.missionCompletions=countMissionTransitions(stats.missionCompletions,before,missionStatus(stats.missions,now));
 stats.last={id:id,score:value,won:!!won,at:new Date().toISOString()};
 const daily=awardDaily(stats.dailyChallenge,dailyRun,{id,tier:matchTier,won:!!won,score:value},now);stats.dailyChallenge=daily.data;
 const event=applyEventResult(stats.arenaEvents,eventRunKey,{id,tier:matchTier,won:!!won},now);stats.arenaEvents=event.data;
 saveStats();renderStats();return {dailyAwarded:daily.awarded,eventAwarded:event.awarded,eventAdvanced:event.advanced};
}
function clearTimer(){if(timer!==null){clearTimeout(timer);timer=null;}}
function openGameScreen(id,variant,title,dailyKey=''){
 const lobby=$('arena-lobby');
 $('dialog-title').textContent=title;
 document.title=title+' · Arena Marvel Italia Fans';
 $('game-page-art').src='/gioca/art/'+id+'.svg?v=2';
 const fromLobby=dialog.hidden;
 if(fromLobby){returnFocus=document.activeElement;lobbyScroll=window.scrollY;if(!routing)lobbyUrl=location.pathname+location.search+location.hash;}
 const url=new URL('/gioca/',location.origin);url.searchParams.set('game',id);if(variant)url.searchParams.set('variant',variant);if(dailyKey)url.searchParams.set('daily',dailyKey);
 activeRoute=id+'|'+variant+(dailyKey?'|'+dailyKey:'');
 if(!routing&&location.pathname+location.search!==url.pathname+url.search){if(fromLobby)history.pushState({arena:true},'',url.pathname+url.search);else history.replaceState(history.state,'',url.pathname+url.search);}
 lobby.hidden=true;dialog.hidden=false;window.scrollTo(0,0);$('dialog-title').focus({preventScroll:true});view.scrollTop=0;
}
function closeDialog(restoreUrl=true){
 if(dialog.hidden||closingRoute&&restoreUrl)return;
 if(restoreUrl&&history.state?.arena===true){closingRoute=true;clearTimer();state=null;briefing=null;dailyRun=null;view.replaceChildren();$('dialog-close').disabled=true;history.back();return;}
 closingRoute=false;$('dialog-close').disabled=false;
 clearTimer();state=null;briefing=null;dailyRun=null;activeRoute='';view.replaceChildren();$('game-leaderboard').replaceChildren();$('game-leaderboard').hidden=true;dialog.hidden=true;$('arena-lobby').hidden=false;document.title='Giochi e quiz Marvel gratuiti · Marvel Italia Fans';
 if(restoreUrl)history.replaceState(null,'',lobbyUrl);
 const target=returnFocus;returnFocus=null;
 if(target?.isConnected&&!target.hidden)target.focus({preventScroll:true});
 window.scrollTo(0,lobbyScroll);
}
function routeGame(){
 closingRoute=false;$('dialog-close').disabled=false;
 const params=new URLSearchParams(location.search),id=params.get('game'),variant=params.get('variant')||'',dailyKey=params.get('daily')||'';
 if(!id){if(!dialog.hidden)closeDialog(false);return;}
 if(![...SINGLEPLAYER_IDS,'local'].includes(id)||variant&&!Number.isFinite(requiredGameLevel(id,variant))){history.replaceState(null,'','/gioca/');if(!dialog.hidden)closeDialog(false);return;}
 const c=dailyChallenge();
 if(dailyKey&&(dailyKey!==c.key||id!==c.id||variant)){history.replaceState(null,'','/gioca/');if(!dialog.hidden)closeDialog(false);return;}
 if(activeRoute===id+'|'+variant+(dailyKey?'|'+dailyKey:'')&&!dialog.hidden)return;
 routing=true;try{startGame(id,variant,dailyKey)}finally{routing=false;}
}
function showMessage(title,message,actionLabel,action){
 const p=panel(title,message);
 const row=el('div','g-row');
 if(actionLabel)row.append(btn(actionLabel,action||(()=>closeDialog())));
 row.append(btn('Torna ai giochi',()=>closeDialog(),'secondary'));
 p.append(row);setView(p);
}
function finishGame(id,score,won,answered,headline,detail){
 if(!validResult(state,id,score,won,answered))return;
 if(!scopeCurrent()&&STATS_KEY){closeDialog();window.MIFProgress?.checkScope();return;}
 state.finished=true;
 reloadStats();
 const previous={played:stats.played,wins:stats.wins,byGame:{...stats.byGame},local:{...stats.local},missionCompletions:{...stats.missionCompletions}};
 const prior=id==='local'?{played:statNumber(stats.local?.played),best:statNumber(stats.local?.best)}:gameStats(id);
 const record=resultRecord(Math.round(score),prior.best,prior.played);
 const finished=state,variant=state.variant||'',tier=matchTier,category=state.localCategory||'all',dailyKey=dailyRun?.key||'';
 const local=id==='local'&&state.localPlayers?localRanking(state.localPlayers):null;
 const metrics=resultMetrics(state,answered,id==='timeline'?timelineCorrectCount(state.order):0);
 clearTimer();
 if(local){stats.local=updateLocalStats(stats.local,state.localPlayers,state.localMode);saveStats();renderLocalStats();renderAchievements();}
 const {dailyAwarded,eventAwarded,eventAdvanced}=id==='local'?{dailyAwarded:false,eventAwarded:false,eventAdvanced:false}:recordResult(id,score,won,answered);
 const box=el('section','g-result g-result-v2');
 box.dataset.outcome=local?.tie?'tie':won?'win':'loss';box.dataset.record=record.status;
 const outcome=box.dataset.outcome;
 const hero=el('header','g-result-hero'),symbol=el('div','g-result-symbol',outcome==='win'?'✦':outcome==='tie'?'＝':'↻');symbol.setAttribute('aria-hidden','true');
 const status=el('div','g-result-kicker',outcome==='win'?'VITTORIA':outcome==='tie'?'PAREGGIO':'SCONFITTA');
 const title=el('h2','g-result-title',headline||(won?'Ottimo lavoro!':'Partita terminata'));title.tabIndex=-1;
 const art=el('img','g-result-art');art.src='/gioca/art/'+id+'.svg?v=2';art.width=640;art.height=360;art.alt='';art.decoding='async';
 const intro=el('div','g-result-intro');intro.append(symbol,status,title,el('p','g-result-mode',gameTitle(id)+' · '+getTier(tier).label+(dailyKey?' · Sfida del giorno':'')),el('p','g-result-detail',detail||('Partita conclusa.')));
 hero.append(intro,art);box.append(hero);
 const summary=el('div','g-result-scoreboard'),scorePanel=el('div','g-result-score');
 scorePanel.append(el('span','g-result-label',local?'Punteggio migliore':'Punti conquistati'),el('strong','big',record.score.toLocaleString('it-IT')));
 const recordPanel=el('div','g-result-record');recordPanel.append(el('span','g-result-label',record.status==='new'?'Nuovo record!':record.status==='first'?'Primo risultato':record.status==='equal'?'Record eguagliato':'Record personale'),el('strong','',record.best.toLocaleString('it-IT')));
 if(record.previous!==null)recordPanel.append(el('small','',record.status==='new'?'+'+record.delta.toLocaleString('it-IT')+' punti rispetto al precedente':record.status==='below'?(Math.abs(record.delta)).toLocaleString('it-IT')+' punti dal record':'Hai eguagliato il tuo miglior punteggio'));
 else recordPanel.append(el('small','','Il tuo primo punteggio registrato'));
 summary.append(scorePanel,recordPanel);box.append(summary);
 if(metrics.length){const performance=el('section','g-result-performance');performance.append(el('h3','','Prestazioni'));const grid=el('div','g-result-metrics');for(const m of metrics){const cell=el('div','g-result-metric');cell.append(el('span','',m.label),el('strong','',m.value));grid.append(cell);}performance.append(grid);box.append(performance);}
 const review=Array.isArray(finished.review)?finished.review:[];
 if(review.length){
  const section=el('details','g-result-performance g-answer-review');
  const toggle=el('summary','g-answer-review-toggle');
  const heading=el('strong','g-answer-review-heading','Mostra revisione delle risposte');
  const hint=el('span','g-answer-review-hint','Domande, risposte e spiegazioni');
  toggle.append(heading,hint);
  section.append(toggle,el('p','g-answer-review-intro','Rivedi le domande affrontate, le tue risposte e le spiegazioni.'));
  section.addEventListener('toggle',()=>{heading.textContent=section.open?'Nascondi revisione delle risposte':'Mostra revisione delle risposte';hint.textContent=section.open?'Clicca per richiudere':'Domande, risposte e spiegazioni';});
  const list=el('div','g-answer-review-list');
  review.forEach((entry,index)=>{
   const item=el('article','g-answer-review-item'),isCorrect=entry.selected===entry.correct;
   item.dataset.correct=String(isCorrect);
   const meta=el('div','g-answer-review-meta');
   meta.append(el('span','g-answer-review-number','Domanda '+(index+1)));
   meta.append(el('span','g-answer-review-status',isCorrect?'Corretta':entry.timedOut?'Tempo scaduto':'Errata'));
   if(entry.player)meta.append(el('span','g-answer-review-player',entry.player));
   item.append(meta,el('h4','g-answer-review-question',entry.question));
   const selected=entry.selected>=0?entry.options[entry.selected]:'Nessuna risposta';
   item.append(el('p','g-answer-review-answer','La tua risposta: '+selected));
   item.append(el('p','g-answer-review-answer g-answer-review-correct','Risposta corretta: '+entry.options[entry.correct]));
   item.append(el('p','g-answer-review-explanation',entry.explanation||'Spiegazione non disponibile per questa domanda.'));
   list.append(item);
  });
  section.append(list);box.append(section);
 }
 if(local){const podium=el('section','g-result-performance');podium.append(el('h3','','Classifica finale'));const list=el('div','g-list g-result-ranking');for(const [i,player] of local.ranking.entries()){const row=el('div','g-list-item');const rank=local.ranking.findIndex(p=>p.score===player.score)+1;row.append(el('span','g-result-rank',String(rank)),el('strong','',player.name),el('span','g-metric',player.correct+'/'+player.answered+' corrette'),el('span','g-metric',player.score+' punti'));if(rank===1)row.classList.add('is-winner');list.append(row);}podium.append(list);box.append(podium);}
 const earned=newAchievements(previous,stats);
 const promoted=id==='local'?null:masteryPromotion(prior.wins,gameStats(id).wins);
 const soundOutcome=local?.tie?'draw':won?'victory':'defeat';
 const rewardCue=record.status==='new'||!!promoted||earned.length>0||dailyAwarded||eventAwarded;
 playArenaEffect(rewardCue?'reward':soundOutcome,soundEnabled);
 if(id!=='local'){const progress=el('section','g-result-performance g-result-mastery');progress.append(el('h3','','Maestria del gioco'),masteryPanel(gameStats(id).wins));box.append(progress);}
 if(dailyAwarded||earned.length||promoted||eventAwarded||eventAdvanced){const rewards=el('section','g-result-rewards');rewards.setAttribute('role','status');rewards.append(el('h3','','Ricompense ottenute'));
 if(dailyAwarded){const reward=el('div','g-result-reward g-daily-medal');reward.append(el('span','g-result-reward-mark','✦'),el('strong','','Medaglia della sfida giornaliera conquistata!'));rewards.append(reward);}
 if(eventAdvanced){const event=currentEvent(),p=normalizeEvents(stats.arenaEvents);if(event){const reward=el('div','g-result-reward g-event-result');reward.append(el('span','g-result-reward-mark',event.mark),el('strong','',eventAwarded?'Medaglia evento conquistata: '+event.title:event.title+' · '+p.won.length+'/'+event.games.length+' obiettivi'));rewards.append(reward);}}
 if(promoted){const reward=el('div','g-result-reward g-mastery-promotion');reward.append(masteryBadge(promoted),el('strong','','Nuovo grado di maestria!'));rewards.append(reward);}
 for(const achievement of earned){const reward=el('div','g-result-reward');const copy=el('div');copy.append(el('strong','',achievement.name),el('small','',achievement.description));reward.append(el('span','g-result-reward-mark',achievement.mark),copy);rewards.append(reward);}rewards.append(el('p','g-footnote','Traguardi locali · nessun XP extra del Community Pass.'));box.append(rewards);}
 if(!storageWritable)box.append(el('p','g-feedback','Salvataggio non disponibile: i progressi restano in memoria fino alla chiusura della pagina.'));
 const actions=el('div','g-dialog-actions g-result-actions');
 actions.append(btn('Gioca ancora',()=>{if(state!==finished)return;const today=dailyChallenge().key;const key=dailyKey===today?dailyKey:'';startGame(id,variant,key);if(id!=='local'&&(!dailyKey||key)&&briefing)launchGame(id,variant,tier,category,key);}));
 actions.append(btn('Impostazioni',()=>startGame(id,variant,dailyKey===dailyChallenge().key?dailyKey:''),'secondary'));
 actions.append(btn('Torna a Gioca',()=>closeDialog(),'secondary'));
 box.append(actions);setView(box);window.scrollTo(0,0);title.focus({preventScroll:true});view.scrollTop=0;dialog.scrollTop=0;
}
function chooseCategory(title,description,onChoose){
 const p=panel(title,description),row=el('div','g-row');
 [['Film','film'],['Fumetti','comics'],['Misto','all']].forEach(([label,value])=>row.append(btn(label,()=>onChoose(value))));
 p.append(row);
 setView(p);
}
function questionPoolOrWarn(category,min){
 const pool=shuffle(questions(category));
 if(pool.length<(min||5)){
  showMessage('Poche domande disponibili','Il catalogo non contiene abbastanza domande per questa modalità.');
  return null;
 }
 return pool;
}
function prepareQuestion(q){
 const options=shuffle(q.a.map((text,index)=>({text,correct:index===q.correct})));
 return {id:q.id,q:q.q,options:options.map(x=>x.text),correct:options.findIndex(x=>x.correct),why:q.why||''};
}
function startQuizFlow(id,count,lives,category,timeSec,mult,variant,extra){
 const rotating=!extra?.questions&&['quiz','survival','hardcore','prestige'].includes(id);
 if(rotating)quizRotation.merge(readQuizHistory());
 const pool=extra?.questions||(rotating?quizRotation.select(category,matchTier,count):(category==='all'?getMixedQuestionPool(matchTier,count):shuffle(questions(category))));
 const chosen=pool.slice(0,count);
 if(chosen.length<count){showMessage('Catalogo non sufficiente','Sono disponibili '+chosen.length+' domande, ma questa modalità ne richiede '+count+'.');return;}
 state={id:id,variant:variant||'',questions:chosen.map(prepareQuestion),index:0,score:0,lives:lives,initialLives:lives,answered:0,correct:0,timePerQuestion:timeSec,remaining:timeSec,multiplier:mult||getDifficulty().mult,locked:false,bosses:extra?.bosses||null,localPlayers:extra?.localPlayers||null,localMode:extra?.localMode||'timed',localCategory:category,localReady:false,review:[],rotating,shownIndex:-1};
 renderQuizQuestion();
}
function renderQuizQuestion(){
 clearTimer();
 if(!state)return;
 if(state.index>=state.questions.length||state.lives<=0){
  const local=!!state.localPlayers;
  if(local){
   const result=localRanking(state.localPlayers);
   const winner=result.tie?'Pareggio: '+result.winners.map(p=>p.name).join(', '):result.winners[0].name+' vince!';
   finishGame('local',result.ranking[0].score,!result.tie,state.answered,winner,'Classifica finale della partita locale.');
  }else{
   const won=state.index>=state.questions.length&&state.lives>0;
   finishGame(state.id,state.score,won,state.answered,won?'Sfida completata!':'Le vite sono terminate.',state.correct+' risposte corrette su '+state.answered+'.');
  }
  return;
 }
 if(state.localPlayers&&!state.localReady){
  const current=state,player=state.localPlayers[state.index%state.localPlayers.length];
  const handoff=panel('Turno di '+player.name,'Passa il dispositivo al giocatore indicato. La domanda e il timer si avviano soltanto quando è pronto.');
  handoff.classList.add('g-handoff');handoff.append(btn('Sono pronto',()=>{if(state!==current||state.localReady)return;state.localReady=true;renderQuizQuestion();}));playView(handoff);view.scrollTop=0;dialog.scrollTop=0;return;
 }
 state.remaining=state.timePerQuestion;
 const q=state.questions[state.index],p=panel();p.classList.add('g-quiz-play');
 if(state.rotating&&state.shownIndex!==state.index){rememberQuizQuestion(q);state.shownIndex=state.index;}
 if(state.localPlayers){
  const player=state.localPlayers[state.index%state.localPlayers.length],turn=el('div','g-match-context');
  turn.append(el('strong','','Turno di '+player.name));
  const scoreboard=el('div','g-local-scoreboard');
  for(const entry of state.localPlayers){const item=el('span','',entry.name+' · '+entry.score+' pt');if(entry===player)item.classList.add('is-current');scoreboard.append(item);}
  turn.append(scoreboard);p.append(turn);
 }
 if(state.bosses){
  const bossIndex=state.bosses.length===state.questions.length?state.index:Math.min(state.bosses.length-1,Math.floor(state.index*state.bosses.length/state.questions.length));
  p.append(el('div','g-match-context','Boss: '+state.bosses[bossIndex].name));
 }
 if(state.timePerQuestion){
  const timerRow=el('div','g-metric-row');const time=el('span','g-metric','Tempo: '+state.remaining+' s');time.id='question-timer';time.dataset.urgent='false';time.setAttribute('role','timer');timerRow.append(time);const timerBar=el('div','g-timer-track');timerBar.id='question-timer-bar';timerBar.setAttribute('aria-hidden','true');timerBar.append(el('span'));timerRow.append(timerBar);timerRow.classList.add('g-timer-row');p.append(timerRow);
 }
 p.append(el('div','g-question',q.q));
 const options=el('div','g-options');
 q.options.forEach((text,index)=>{const option=btn(text,()=>answerQuestion(index),'g-option');option.dataset.choice=String.fromCharCode(65+index);option.setAttribute('aria-label',text);options.append(option);});
 p.append(options);
 const feedback=el('div','g-feedback g-answer-feedback','Seleziona una risposta.');feedback.id='question-feedback';p.append(feedback);
 playView(p);updateTimerBar(state.remaining,state.timePerQuestion);view.scrollTop=0;dialog.scrollTop=0;
 if(state.timePerQuestion){
  const current=state;current.deadline=performance.now()+current.timePerQuestion*1000;
  const updateClock=()=>{
   if(state!==current||current.locked||dialog.hidden)return;
   const now=performance.now(),next=remainingSeconds(current.deadline,now);
   if(next!==current.remaining){current.remaining=next;const node=$('question-timer');if(node){node.textContent='Tempo: '+next+' s';node.dataset.urgent=String(current.remaining<=3);}updateTimerBar(next,current.timePerQuestion);}
   if(next<=0){timer=null;answerQuestion(-1,true);return;}
   timer=setTimeout(updateClock,secondsUntilChange(current.deadline,now));
  };
  timer=setTimeout(updateClock,secondsUntilChange(current.deadline,performance.now()));
 }
}
function answerQuestion(index,timedOut=false){
 if(!state||state.locked||state.finished)return;
 if(state.timePerQuestion){state.remaining=remainingSeconds(state.deadline,performance.now());if(state.remaining===0){index=-1;timedOut=true;}}
 state.locked=true;clearTimer();
 const q=state.questions[state.index],correct=index===q.correct;
 state.review.push({question:q.q,options:[...q.options],selected:index,correct:q.correct,explanation:q.why||'',timedOut:!!timedOut,player:state.localPlayers?state.localPlayers[state.index%state.localPlayers.length].name:''});
 playArenaEffect(correct?'correct':'incorrect',soundEnabled);
 state.answered++;
 const buttons=[...view.querySelectorAll('.g-option')];
 buttons.forEach((b,i)=>{b.disabled=true;if(i===q.correct)b.classList.add('correct');else if(i===index)b.classList.add('wrong');});
 const feedback=$('question-feedback');
 if(state.localPlayers){
  const player=state.localPlayers[state.index%state.localPlayers.length];
  player.answered++;
  if(correct){const points=localPoints(true,state.localMode,state.multiplier,state.remaining);player.score+=points;player.correct++;state.score+=points;state.correct++;}
  if(feedback)feedback.textContent=correct?'Risposta corretta · '+player.name+' guadagna punti.':timedOut?'Tempo scaduto.':'Risposta errata.';
 }else if(correct){
  const points=questionPoints(state.multiplier,state.remaining,state.timePerQuestion);
  state.score+=points;state.correct++;
  if(feedback)feedback.textContent='Corretto! +'+points+' punti.';
 }else{
  state.lives--;
  if(feedback)feedback.textContent=timedOut?'Tempo scaduto.':'Risposta errata.';
 }
 syncMatchHud();updateTimerBar(state.remaining,state.timePerQuestion);if(feedback){feedback.dataset.correct=String(correct);}
 const current=state,answeredIndex=state.index;
 const advance=()=>{if(state!==current||current.index!==answeredIndex||!current.locked||current.finished)return;current.index++;current.locked=false;current.localReady=false;renderQuizQuestion();};
 if(current.localPlayers){view.append(btn('Continua',advance));}else{view.append(el('p','g-footnote','La prossima domanda partirà automaticamente tra 1,5 secondi.'),btn('Continua',advance));timer=setTimeout(advance,ANSWER_REVEAL_MS);}
}

function verifiedPassLevel(){return passUserId!==null&&scopeCurrent()&&passUserId===arenaScope?passLevel:null;}
function startGame(id,variant='',dailyKey=''){
 if(STATS_KEY&&!scopeCurrent()){window.MIFProgress?.checkScope();return;}
 if(!GAME_BRIEFINGS[id]||!Number.isFinite(requiredGameLevel(id,variant)))return;
 const c=dailyChallenge();if(dailyKey&&(dailyKey!==c.key||id!==c.id||variant)){closeDialog();return;}
 clearTimer();state=null;dailyRun=null;eventRunKey='';
 briefing={id,variant,tier:dailyKey?c.tier:validPreference(preferredTier,Object.keys(DIFFICULTY),'normal'),category:'all',dailyKey};
 openGameScreen(id,variant,gameTitle(id),dailyKey);renderLeaderboard(id,variant,briefing.tier,briefing.category);renderBriefing();
}
// The global board never reads or publishes local scores as competitive results.
function renderLeaderboard(id,variant='',tier=preferredTier,category='all'){
 const host=$('game-leaderboard');if(!host)return;
 const modes=boardModes(id);host.hidden=!modes.length;
 host.replaceChildren();if(!modes.length)return;
 const details=el('details','g-leaderboard-panel');details.open=matchMedia('(min-width:1050px)').matches;
 const summary=el('summary','g-leaderboard-heading'),heading=el('span','g-leaderboard-heading-copy');
 heading.append(el('strong','','Classifica'),el('small','',gameTitle(id)));summary.append(heading,el('span','g-leaderboard-chevron','⌄'));details.append(summary);
 const content=el('div','g-leaderboard-content'),status=el('div','g-leaderboard-status');status.append(el('span','g-coming','IN ARRIVO'),el('p','','Migliori punteggi della community'));content.append(status);
 const controls=el('div','g-leaderboard-filters');
 function selectField(label,id,items){const wrap=el('label');wrap.append(el('span','',label));const select=el('select','g-input');select.id=id;for(const item of items){const option=el('option','',item.label+(item.level?' · Lv. '+item.level:''));option.value=item.value;select.append(option);}wrap.append(select);controls.append(wrap);return select;}
 const mode=selectField('Modalità','leaderboard-mode',modes);
 mode.value=modes.some(m=>m.value===variant)?variant:'';
 const diff=selectField('Difficoltà','leaderboard-difficulty',Object.entries(DIFFICULTY).map(([value,d])=>({value,label:d.label})));
 diff.value=validPreference(tier,Object.keys(DIFFICULTY),'normal');
 const cat=selectField('Categoria','leaderboard-category',boardCategories(id,mode.value));
 function categories(value){const opts=boardCategories(id,mode.value);cat.replaceChildren();for(const item of opts){const option=el('option','',item.label);option.value=item.value;cat.append(option);}cat.value=opts.some(c=>c.value===value)?value:'all';cat.closest('label').hidden=opts.length===1;}
 categories(category);content.append(controls);
 const board=el('div','g-leaderboard-empty');board.setAttribute('role','status');
 const mark=el('span','g-leaderboard-trophy','♜');mark.setAttribute('aria-hidden','true');
 board.append(mark,el('strong','','Classifica globale in arrivo'),el('p','','I migliori 10 risultati verificati saranno disponibili dopo l’attivazione del sistema online.'));content.append(board);
 const partitionText=el('p','g-leaderboard-selection');content.append(partitionText);
 const note=el('p','g-footnote','I record locali non vengono inseriti nella classifica online. Per partecipare servirà un account.');content.append(note);
 function sync(){const p=boardPartition(id,mode.value,diff.value,cat.value);if(!p)return;host.dataset.partition=p.key;partitionText.textContent=modes.find(m=>m.value===p.variant).label+' · '+getTier(p.tier).label+(id==='quiz'&&!p.variant?' · '+boardCategories(id,p.variant).find(c=>c.value===p.category).label:'');}
 mode.addEventListener('change',()=>{categories(cat.value);sync();});diff.addEventListener('change',sync);cat.addEventListener('change',sync);
 details.append(content);host.append(details);sync();
}
function syncLeaderboardPreferences(current){
 const host=$('game-leaderboard');if(!host||host.hidden)return;
 const mode=$('leaderboard-mode'),diff=$('leaderboard-difficulty'),cat=$('leaderboard-category');
 if(!mode||!diff||!cat)return;
 if(mode.value!==current.variant){mode.value=current.variant;mode.dispatchEvent(new Event('change'));}
 diff.value=current.tier;diff.dispatchEvent(new Event('change'));
 if([...cat.options].some(o=>o.value===current.category)){cat.value=current.category;cat.dispatchEvent(new Event('change'));}
}
function renderBriefing(){
 const current=briefing;if(!current||dialog.hidden)return;
 const {id,variant}=current,info=GAME_BRIEFINGS[id],required=requiredGameLevel(id,variant);
 const allowed=canPlay(id,variant,verifiedPassLevel());
 const shell=el('section','g-briefing');shell.dataset.game=id;
 const hero=el('div','g-briefing-hero'),art=el('img');art.src='/gioca/art/'+id+'.svg?v=2';art.width=640;art.height=360;art.alt='';art.decoding='async';
 const intro=el('div','g-briefing-copy');intro.append(el('span','g-briefing-label',info.genre+(required?' · Bonus Pass':' · Gioca gratis')),el('h2','',info.title),el('p','',info.tagline));
 if(current.dailyKey)intro.append(el('p','g-briefing-variant','✦ Sfida del giorno · difficoltà fissa · medaglia locale'));
 if(required){const reward=GAME_REWARDS.find(r=>r.level===required);intro.append(el('p','g-briefing-variant',(reward?.name||'Modalità bonus')+' · Livello '+required),el('p','',BONUS_MODES[required]?.description||''));}
 hero.append(art,intro);shell.append(hero);
 const content=el('div','g-briefing-grid');
 const rules=el('section','g-panel g-briefing-panel');rules.append(el('h3','','Come si gioca'));const list=el('ol','g-briefing-rules');for(const rule of info.rules)list.append(el('li','',rule));rules.append(list);
 const record=el('section','g-panel g-briefing-panel'),saved=id==='local'?{played:statNumber(stats.local?.played),best:statNumber(stats.local?.best)}:gameStats(id);
 record.append(el('h3','','I tuoi record'));const summary=el('div','g-briefing-stats');
 for(const [label,value] of [['Record',saved.best],['Partite',saved.played],...(id==='local'?[]:[['Vittorie',saved.wins]])]){const n=el('div','');n.append(el('strong','',value.toLocaleString('it-IT')),el('small','',label));summary.append(n);}
 record.append(summary);if(id!=='local'){record.append(masteryPanel(saved.wins));const rate=gameWinRate(saved.played,saved.wins);if(rate!==null)record.append(el('p','g-footnote','Percentuale vittorie: '+rate+'%'));}record.append(el('p','g-footnote','Record locali su questo dispositivo.'));
 content.append(rules,record);shell.append(content);
 const settings=el('section','g-panel g-briefing-panel g-briefing-settings');settings.append(el('h3','','Imposta la partita'));
 const controls=el('div','g-briefing-controls');
 const select=el('select','g-input');select.id='briefing-difficulty';const diffLabel=el('label','');diffLabel.append(el('span','','Difficoltà'),select);
 for(const [key,tier] of Object.entries(DIFFICULTY)){const option=el('option','',tier.label);option.value=key;select.append(option);}select.value=current.tier;select.disabled=!!current.dailyKey;
 controls.append(diffLabel);
 if(id==='quiz'&&!variant){const cat=el('select','g-input');cat.id='briefing-category';const label=el('label','');label.append(el('span','','Categoria'),cat);for(const [value,title] of [['all','Misto'],['film','Film'],['comics','Fumetti']]){const o=el('option','',title);o.value=value;cat.append(o);}cat.value=current.category;cat.disabled=!!current.dailyKey;cat.addEventListener('change',()=>{current.category=cat.value;syncLeaderboardPreferences(current);});controls.append(label);}
 settings.append(controls);const metrics=el('div','g-briefing-metrics');metrics.id='briefing-metrics';
 function syncMetrics(){metrics.replaceChildren();for(const m of briefingMetrics(id,current.tier,variant)){const n=el('div','g-briefing-metric');n.append(el('strong','',m.value),el('small','',m.label));metrics.append(n);}const best=saved.difficulty?.[current.tier];if(best!==undefined)metrics.append(el('span','g-footnote','Record in '+getTier(current.tier).label+': '+statNumber(best)));}
 select.addEventListener('change',()=>{current.tier=validPreference(select.value,Object.keys(DIFFICULTY),'normal');preferredTier=current.tier;try{localStorage.setItem(DIFFICULTY_KEY,preferredTier);}catch{}syncMetrics();syncLeaderboardPreferences(current);});
 syncMetrics();settings.append(metrics);if(['quiz','survival','hardcore','prestige'].includes(id))settings.append(el('p','g-footnote','La difficoltà modifica soltanto il livello delle domande. Tempo, vite e moltiplicatore dei punti restano invariati.'));
 const actions=el('div','g-briefing-actions');
 if(allowed){actions.append(btn('Inizia partita',()=>{if(briefing!==current)return;launchGame(id,variant,current.tier,current.category,current.dailyKey);},'g-briefing-play'));}
 else{actions.append(el('p','g-briefing-locked','Modalità bonus bloccata · livello '+required+' richiesto'),btn('Apri il Pass',()=>location.href='/account/?test=1#hero-pass','secondary'));}
 settings.append(actions);shell.append(settings);
 setView(shell);shell.dataset.allowed=String(allowed);
}
function launchGame(id,variant='',tier=preferredTier,category='all',dailyKey=''){
 if(STATS_KEY&&!scopeCurrent()){closeDialog();window.MIFProgress?.checkScope();return;}
 if(activeRoute!==id+'|'+variant+(dailyKey?'|'+dailyKey:'')||dialog.hidden)return;
 const c=dailyChallenge();if(dailyKey&&(c.key!==dailyKey||c.id!==id||variant||tier!==c.tier||category!=='all')){closeDialog();return;}
 const verifiedLevel=verifiedPassLevel();
 if(!canPlay(id,variant,verifiedLevel)){if(briefing)renderBriefing();return;}
 matchTier=validPreference(tier,Object.keys(DIFFICULTY),'normal');dailyRun=dailyKey?c:null;eventRunKey=currentEvent()?.key||'';briefing=null;
 window.scrollTo(0,0);
 state={id:id,variant:variant};
 if(id==='mystery')startMystery(variant);
 else if(id==='radar')startRadar(variant);
 else if(['quiz','survival','hardcore','prestige'].includes(id)){
  const rules=quizRules(id,matchTier,variant);
  const launch=category=>startQuizFlow(id,rules.count,rules.lives,category,rules.time,rules.mult,variant);
  launch(id==='quiz'&&variant!=='blitz'?category:'all');
 }
 else if(id==='chrono')startChrono();
 else if(id==='timeline'){const base=getDifficulty().timelineCount;startTimeline(variant==='pro'?Math.min(10,base+2):base,variant);}
 else if(id==='who')startWho();
 else if(id==='secret')startSecret();
 else if(id==='connections')startConnections();
 else if(id==='boss')startBoss(variant);
 else if(id==='local')startLocalSetup();
 if(SINGLEPLAYER_IDS.includes(id)&&state?.id===id&&Object.keys(state).length>2)trackRecent(id,variant);
}
function gameTitle(id){
 return ({mystery:'Marvel Mystery',radar:'Marvel Radar',quiz:'Quiz a tempo',chrono:'Chrono Scanner',timeline:'Timeline Chaos',survival:'Marvel Survival',who:'Who Said It?',secret:'Secret Identity',connections:'Marvel Connections',boss:'Boss Rush',hardcore:'Hardcore Challenge',prestige:'Prestigio Multiversale',local:'Modalità Locale'})[id]||'Partita';
}
function startMystery(variant){
 const pool=chars();if(pool.length<8){showMessage('Catalogo personaggi insufficiente','Il catalogo non contiene abbastanza personaggi per avviare questa modalità.');return;}
 const target=pool[Math.floor(Math.random()*pool.length)];
 state={id:'mystery',variant:variant,target:target,pool:pool,questions:shuffle(MYSTERY_QUESTIONS).slice(0,getDifficulty().mysteryQuestions),qIndex:0,guesses:variant==='expert'?1:getDifficulty().mysteryGuesses,initialGuesses:variant==='expert'?1:getDifficulty().mysteryGuesses,answered:0,history:[],tried:[],score:0};
 renderMystery();
}
function renderMystery(){
 const p=panel('Indovina il personaggio','Scegli una domanda: il sistema risponde sì o no in base al personaggio nascosto.');
 if(state.qIndex<state.questions.length){
  const row=el('div','g-options');
  state.questions.forEach(q=>{if(!state.history.some(h=>h.q===q.label))row.append(btn(q.label,()=>answerMystery(q),'g-option'));});p.append(row);
 }else p.append(el('p','','Hai esaurito le domande. Puoi ancora usare i tentativi rimasti.'));
 const guess=el('div','g-row'),input=el('input','g-input');input.id='mystery-guess';input.placeholder='Scrivi il nome del personaggio';input.autocomplete='off';
 bindGuess(input,submitMysteryGuess);guess.append(input,btn('Indovina',submitMysteryGuess));p.append(guess);
 const history=el('div','g-list');
 state.history.forEach(h=>{const row=el('div','g-list-item');row.append(el('strong','',h.q),el('span','g-metric',h.answer?'Sì':'No'));history.append(row);});
 if(state.history.length)p.append(el('h4','','Risposte precedenti'),history);
 const hint=el('div','g-feedback','Le risposte non consumano tentativi: i tentativi sono riservati alle ipotesi sul personaggio.');p.append(hint);
 playView(p);
 if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
}
function answerMystery(q){
 if(!state||state.finished||state.qIndex>=state.questions.length||!state.questions.includes(q)||state.history.some(h=>h.q===q.label))return;
 state.history.push({q:q.label,answer:deductionAnswer(q,state.target)});state.answered++;state.qIndex++;
 renderMystery();
}
function submitMysteryGuess(){
 const input=$('mystery-guess'),value=input?.value||'',guess=findCharacter(value,state.pool);
 if(!guess){$('game-view').querySelector('.g-feedback').textContent='Personaggio non riconosciuto. Controlla il nome e riprova.';return;}
 if(state.tried.includes(guess.id)){view.querySelector('.g-feedback').textContent='Hai già provato questo personaggio.';return;}
 state.tried.push(guess.id);state.answered++;
 if(guess.id===state.target.id){
  finishGame('mystery',scaledPoints(700+Math.round(200*(1-state.qIndex/state.questions.length))+Math.round(100*state.guesses/state.initialGuesses),matchTier),true,state.answered,'Identità scoperta!',state.target.name+' era il personaggio nascosto.');
 }else{
  state.guesses--;
  if(state.guesses<=0)finishGame('mystery',scaledPoints(Math.max(0,100-state.qIndex*5),matchTier),false,state.answered,'Tentativi esauriti.','Il personaggio era '+state.target.name+'.');
  else{playArenaEffect('incorrect',soundEnabled);renderMystery();const f=view.querySelector('.g-feedback');if(f)f.textContent='Non è '+guess.name+'. Tentativi rimasti: '+state.guesses+'.';}
 }
}

function startRadar(variant){
 const pool=chars();if(pool.length<8){showMessage('Catalogo personaggi insufficiente','Il catalogo non contiene abbastanza personaggi per avviare questa modalità.');return;}
 const target=pool[Math.floor(Math.random()*pool.length)];
 const attempts=variant==='master'?3:getDifficulty().radar;
 state={id:'radar',variant:variant,target:target,pool:pool,attempts:attempts,initialAttempts:attempts,history:[],answered:0,score:0};
 renderRadar();
}
function renderRadar(message){
 const p=panel('Trova il bersaglio','Scrivi un altro personaggio Marvel: il numero da 1 a 150 indica quanto è vicino al bersaglio. Più è basso, meglio è.');
 const row=el('div','g-row'),input=el('input','g-input');input.id='radar-guess';input.placeholder='Nome del personaggio';input.autocomplete='off';
 bindGuess(input,submitRadarGuess);row.append(input,btn('Confronta',submitRadarGuess));p.append(row);
 if(message)p.append(el('div','g-feedback',message));
 const history=el('div','g-list');
 state.history.forEach(h=>{const item=el('div','g-list-item');item.append(el('strong','',h.name));const d=el('span','g-distance',String(h.distance));d.style.color=h.distance<=30?'#72e0b0':h.distance<=75?'#f3d28b':'#f29a9a';item.append(d);history.append(item);});
 if(state.history.length)p.append(el('h4','','Le tue distanze'),history);
 p.append(el('p','g-footnote','Distanza calcolata in base a somiglianze di specie, ruolo, poteri, origine ed epoca. Il bersaglio resta nascosto.'));
 playView(p);if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
}
function submitRadarGuess(){
 const input=$('radar-guess'),guess=findCharacter(input?.value||'',state.pool);
 if(!guess){view.querySelector('.g-footnote').textContent='Personaggio non riconosciuto nel catalogo disponibile.';return;}
 if(state.history.some(x=>x.id===guess.id)){view.querySelector('.g-footnote').textContent='Hai già provato questo personaggio.';return;}
 const distance=getDistance(state.target,guess);state.history.push({id:guess.id,name:guess.name,distance});state.answered++;state.attempts--;
 if(state.target.id===guess.id){finishGame('radar',scaledPoints(Math.max(100,1000-state.history.length*80),matchTier),true,state.answered,'Bersaglio trovato!',guess.name+' era il personaggio nascosto.');return;}
 if(state.attempts<=0){finishGame('radar',scaledPoints(Math.max(0,500-Math.min(...state.history.map(x=>x.distance))*3),matchTier),false,state.answered,'Tentativi terminati.','Il bersaglio era '+state.target.name+'.');return;}
 renderRadar(guess.name+': distanza '+distance+'. '+(distance<=30?'Sei molto vicino!':distance<=75?'Sei nella zona intermedia.':'Sei ancora lontano.'));
}

function startChrono(){
 const pool=productions();if(pool.length<4){showMessage('Archivio non sufficiente','Servono almeno quattro produzioni nel catalogo per avviare Chrono Scanner.');return;}
 state={id:'chrono',variant:'',pool:pool,questions:shuffle(pool).slice(0,Math.min(getDifficulty().chronoCount,pool.length)),index:0,score:0,answered:0,correct:0};
 renderChrono();
}
function renderChrono(){
 if(state.index>=state.questions.length){finishGame('chrono',state.score,state.correct===state.questions.length,state.answered,'Scansione completata!',state.correct+' anni indovinati su '+state.answered+'.');return;}
 const p=panel('Chrono Scanner','Indovina l’anno di uscita della produzione mostrata.');
 const prod=state.questions[state.index];
 p.append(el('div','g-question',prod.title));
 const options=yearOptions(prod.year,PRODUCTIONS.map(x=>x.year),matchTier);
 const grid=el('div','g-options');
 options.forEach(y=>grid.append(btn(String(y),()=>{if(state.locked||state.finished)return;state.locked=true;state.answered++;if(y===prod.year){state.correct++;state.score+=Math.round(100*getDifficulty().mult);showChronoFeedback('Corretto: '+prod.year+'.',prod.year,y);}else showChronoFeedback('Non esatto. L’anno corretto è '+prod.year+'.',prod.year,y);},'g-option')));
 p.append(grid);playView(p);
}
function showChronoFeedback(message,correctYear,chosenYear){
 playArenaEffect(correctYear===chosenYear?'correct':'incorrect',soundEnabled);
 const buttons=[...view.querySelectorAll('.g-option')];buttons.forEach(b=>{b.disabled=true;if(b.textContent===String(correctYear))b.classList.add('correct');else if(b.textContent===String(chosenYear))b.classList.add('wrong');});syncMatchHud();
 const feedback=el('div','g-feedback g-answer-feedback',message);feedback.dataset.correct=String(correctYear===chosenYear);feedback.setAttribute('role','status');view.append(feedback);
 const next=btn(state.index===state.questions.length-1?'Risultato':'Prossima produzione',()=>{if(!state.locked||state.finished)return;state.index++;state.locked=false;renderChrono();});view.append(next);
}

function startTimeline(count,variant){
 const pool=productions();if(pool.length<count){showMessage('Archivio non sufficiente','Il catalogo non contiene abbastanza produzioni per questa difficoltà.');return;}
 const selected=shuffle(pool).slice(0,count);
 state={id:'timeline',variant:variant||'',correctOrder:selected.slice().sort((a,b)=>a.year-b.year||a.title.localeCompare(b.title)),order:shuffle(selected),answered:0};
 renderTimeline();
}
function renderTimeline(){
 const p=panel('Riordina la timeline','Sposta le produzioni dalla più vecchia alla più recente secondo l’anno di uscita.');
 const list=el('div','g-list');
 state.order.forEach((prod,index)=>{
  const row=el('div','g-list-item');row.append(el('strong','',String(index+1)+'. '+prod.title));
  const up=el('button','g-mini','↑');up.type='button';up.title='Sposta '+prod.title+' in alto';up.disabled=index===0;up.addEventListener('click',()=>moveTimeline(index,-1));
  const down=el('button','g-mini','↓');down.type='button';down.title='Sposta '+prod.title+' in basso';down.disabled=index===state.order.length-1;down.addEventListener('click',()=>moveTimeline(index,1));
  row.append(up,down);list.append(row);
 });
 p.append(list,el('p','g-footnote','Il controllo usa l’ordine di uscita, non la cronologia interna degli eventi.'));
 p.append(btn('Conferma ordine',submitTimeline));
 playView(p);
}
function moveTimeline(index,delta){
 const target=index+delta;if(target<0||target>=state.order.length)return;
 [state.order[index],state.order[target]]=[state.order[target],state.order[index]];renderTimeline();
}
function submitTimeline(){
 const correct=timelineCorrectCount(state.order);
 state.answered=state.order.length;
 finishGame('timeline',scaledPoints(correct/state.order.length*1000,matchTier),correct===state.order.length,state.answered,correct===state.order.length?'Ordine perfetto!':'Timeline verificata.',correct+' posizioni corrette su '+state.order.length+'.');
}

function startWho(){
 const pool=chars().filter(c=>c.clue);if(pool.length<5){showMessage('Personaggi insufficienti','Il catalogo non contiene abbastanza personaggi per avviare questa modalità.');return;}
 state={id:'who',variant:'',pool:pool,target:pool[Math.floor(Math.random()*pool.length)],attempts:getDifficulty().whoAttempts,initialAttempts:getDifficulty().whoAttempts,tried:[],answered:0};
 renderWho();
}
function renderWho(message){
 const p=panel('Chi è il personaggio?','Leggi l’indizio e inserisci il nome. Gli indizi sono descrizioni originali, non citazioni testuali.');
 p.append(el('div','g-question',state.target.clue));
 const row=el('div','g-row'),input=el('input','g-input');input.id='who-guess';input.placeholder='Nome del personaggio';input.autocomplete='off';
 bindGuess(input,submitWho);row.append(input,btn('Conferma',submitWho));p.append(row);
 if(message)p.append(el('div','g-feedback',message));
 playView(p);if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
}
function submitWho(){
 const guess=findCharacter($('who-guess')?.value||'',state.pool);
 if(!guess){view.querySelector('.g-feedback')?.remove();view.append(el('div','g-feedback','Nome non riconosciuto.'));return;}
 if(state.tried.includes(guess.id)){renderWho('Hai già provato questo personaggio.');return;}state.tried.push(guess.id);
 state.answered++;
 if(guess.id===state.target.id)finishGame('who',scaledPoints(400+Math.round(100*state.attempts/state.initialAttempts),matchTier),true,state.answered,'Identità riconosciuta!',state.target.name+' era la risposta.');
 else{state.attempts--;if(state.attempts<=0)finishGame('who',0,false,state.answered,'Non questa volta.','Il personaggio era '+state.target.name+'.');else{playArenaEffect('incorrect',soundEnabled);renderWho('Non è '+guess.name+'. Tentativi rimasti: '+state.attempts+'.');}}
}
function secretClues(c){
 return ['La sua specie è: '+c.species+'.','Il tratto o potere principale è: '+c.power+'.',c.clue];
}
function startSecret(){
 const pool=chars().filter(c=>c.clue);if(pool.length<5){showMessage('Personaggi insufficienti','Il catalogo non contiene abbastanza personaggi per avviare questa modalità.');return;}
 state={id:'secret',variant:'',pool:pool,target:pool[Math.floor(Math.random()*pool.length)],clues:[],revealed:1,attempts:getDifficulty().secretAttempts,initialAttempts:getDifficulty().secretAttempts,tried:[],answered:0};
 state.clues=secretClues(state.target);renderSecret();
}
function renderSecret(message){
 const p=panel('Secret Identity','La sagoma nasconde il personaggio. Puoi rivelare tre indizi; i tentativi dipendono dalla difficoltà.');
 const silhouette=el('div','g-silhouette');
 if(state.target.portrait){
  const img=el('img','g-secret-image');img.src=state.target.portrait;img.alt='Ritratto sfocato del personaggio nascosto';img.referrerPolicy='no-referrer';img.loading='eager';
  img.style.filter='blur('+(state.revealed===1?14:state.revealed===2?8:2)+'px)';
  img.addEventListener('error',()=>{silhouette.replaceChildren();silhouette.innerHTML='<svg viewBox="0 0 80 80" fill="none" aria-hidden="true"><circle cx="40" cy="25" r="15" fill="#9cc8f3"/><path d="M12 75c1-18 12-29 28-29s27 11 28 29" fill="#9cc8f3"/></svg>';},{once:true});
  silhouette.append(img);
 }else silhouette.innerHTML='<svg viewBox="0 0 80 80" fill="none" aria-hidden="true"><circle cx="40" cy="25" r="15" fill="#9cc8f3"/><path d="M12 75c1-18 12-29 28-29s27 11 28 29" fill="#9cc8f3"/></svg>';
 p.append(silhouette,el('p','g-footnote','Quando disponibile, il ritratto viene caricato da Marvel Database/Fandom. Se la fonte non risponde, il gioco passa automaticamente alla sagoma.'));
 for(let i=0;i<state.revealed;i++)p.append(el('div','g-list-item',String(i+1)+'. '+state.clues[i]));
 const row=el('div','g-row'),input=el('input','g-input');input.id='secret-guess';input.placeholder='Chi si nasconde dietro la sagoma?';input.autocomplete='off';
 bindGuess(input,submitSecret);row.append(input,btn('Indovina',submitSecret));
 if(state.revealed<3)row.append(btn('Mostra indizio',()=>{state.revealed++;renderSecret();},'secondary'));
 p.append(row);
 if(message)p.append(el('div','g-feedback',message));
 playView(p);if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
}
function submitSecret(){
 const guess=findCharacter($('secret-guess')?.value||'',state.pool);
 if(!guess){view.append(el('div','g-feedback','Personaggio non riconosciuto.'));return;}
 if(state.tried.includes(guess.id)){renderSecret('Hai già provato questo personaggio.');return;}state.tried.push(guess.id);
 state.answered++;
 if(guess.id===state.target.id)finishGame('secret',scaledPoints(Math.max(100,600-(state.revealed-1)*100),matchTier),true,state.answered,'Identità svelata!',state.target.name+' era la risposta.');
 else{state.attempts--;if(state.attempts<=0)finishGame('secret',0,false,state.answered,'Tentativi esauriti.','La sagoma apparteneva a '+state.target.name+'.');else{playArenaEffect('incorrect',soundEnabled);renderSecret('Non è '+guess.name+'. Tentativi rimasti: '+state.attempts+'.');}}
}

function startConnections(){
 const sets=getConnectionSets(new Set(),false);
 if(sets.length<4){showMessage('Catalogo non sufficiente','Non sono disponibili quattro gruppi completi per questa sfida.');return;}
 const all=shuffle(sets.flatMap(g=>g.items));
 state={id:'connections',variant:'',sets:sets,remaining:all,selected:[],solved:[],mistakes:0,maxMistakes:getDifficulty().connectionMistakes,answered:0};
 renderConnections();
}
function renderConnections(message){
 const p=panel('Trova i collegamenti','Seleziona quattro personaggi che condividono una caratteristica. Trova tutti e quattro i gruppi.');
 const grid=el('div','g-connections');
 state.remaining.forEach(name=>{
  const b=btn(name,()=>toggleConnection(name),'g-connection');
  b.setAttribute('aria-pressed',String(state.selected.includes(name)));grid.append(b);
 });
 p.append(grid);
 if(state.solved.length){
  const done=el('div','g-list');state.solved.forEach(s=>done.append(el('div','g-list-item','✓ '+s.label)));p.append(done);
 }
 const confirmGroup=btn('Conferma gruppo',submitConnection);confirmGroup.disabled=state.selected.length!==4;p.append(confirmGroup,el('div','g-feedback',message||'Seleziona esattamente quattro carte.'));
 playView(p);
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
  if(state.solved.length===4)finishGame('connections',scaledPoints(1000-state.mistakes*40,matchTier),true,state.answered,'Tutti i collegamenti trovati!','Hai riconosciuto i quattro gruppi.');
  else{playArenaEffect('correct',soundEnabled);renderConnections('Gruppo corretto: '+group.label+'.');}
 }else{
  state.mistakes++;state.selected=[];
  if(state.mistakes>=state.maxMistakes)finishGame('connections',scaledPoints(state.solved.length*200,matchTier),false,state.answered,'Tentativi terminati.',state.solved.length+' gruppi trovati. Restavano '+(4-state.solved.length)+'.');
  else{playArenaEffect('incorrect',soundEnabled);renderConnections('Questi quattro personaggi non formano un gruppo. Riprova.');}
 }
}

function startBoss(variant){
 const available=shuffle(getBossPool(new Set(),false));
 const bosses=available.filter(b=>BOSS_QUESTION_BANK[b.name]).slice(0,getDifficulty().bossCount);
 if(bosses.length<3){showMessage('Boss non disponibili','Non sono disponibili almeno tre boss con domande configurate.');return;}
 const bossQuestions=bosses.map(b=>BOSS_QUESTION_BANK[b.name]);
 const lives=variant==='legendary'?1:getDifficulty().lives;
 startQuizFlow('boss',bossQuestions.length,lives,'all',variant==='legendary'?Math.min(7,getDifficulty().time):getDifficulty().time,variant==='legendary'?getDifficulty().mult*1.25:getDifficulty().mult,variant,{bosses:bosses,questions:bossQuestions});
}

function renderLocalStats(){
 const host=$('local');
 if(!host)return;
 let node=$('g-local-stats');
 if(!node){node=el('p','g-footnote');node.id='g-local-stats';host.append(node);}
 const l=stats.local||{};
 node.textContent='Statistiche locali dal nuovo aggiornamento · Partite: '+statNumber(l.played)+' · Pareggi: '+statNumber(l.ties)+' · Record individuale: '+statNumber(l.best)+' · Classiche: '+statNumber(l.classic)+' · A tempo: '+statNumber(l.timed);
}
function startLocalSetup(){
 const p=panel('Sfida sullo stesso dispositivo','Scegli da 2 a 4 giocatori, il numero di turni e la modalità.');
 const row=el('div','g-row');
 function select(label,choices,selected){
  const wrap=el('label','');wrap.append(el('div','g-footnote',label));
  const select=el('select','g-input');
  for(const [text,value] of choices){const option=el('option','',text);option.value=value;select.append(option);}
  select.value=selected;wrap.append(select);row.append(wrap);return select;
 }
 const count=select('Giocatori',[['2 giocatori','2'],['3 giocatori','3'],['4 giocatori','4']],'2');
 const rounds=select('Turni a testa',LOCAL_ROUNDS.map(n=>[n+' turni',String(n)]),'5');
 const category=select('Categoria',[['Misto','all'],['Film','film'],['Fumetti','comics']],'all');
 const mode=select('Modalità',[['Classica · senza timer','classic'],['A tempo · bonus velocità','timed']],'timed');
 const names=el('div','g-row'),inputs=Array.from({length:4},(_,i)=>{const a=el('input','g-input');a.placeholder='Nome giocatore '+(i+1);a.setAttribute('aria-label',a.placeholder);a.maxLength=18;names.append(a);return a;});
 const feedback=el('p','g-feedback');
 function sync(){inputs.forEach((a,i)=>{a.hidden=i>=Number(count.value);a.disabled=a.hidden;a.style.display=a.hidden?'none':'';});feedback.textContent='Totale: '+Number(count.value)*Number(rounds.value)+' domande, con lo stesso numero di turni per tutti.';}
 count.addEventListener('change',sync);rounds.addEventListener('change',sync);
 p.append(row,names,feedback,el('p','g-footnote','Ogni giocatore conferma di essere pronto prima che appaia la domanda. Le statistiche sono separate dalle sfide singleplayer.'));
 p.append(btn('Inizia sfida',()=>{
  const configuration=localSetup(inputs.slice(0,Number(count.value)).map(a=>a.value),Number(rounds.value),mode.value);
  if(!configuration){feedback.textContent='Scegli nomi differenti per tutti i giocatori.';return;}
  const pool=shuffle(questions(category.value));
  const total=localQuestionCount(pool.length,configuration.players.length,configuration.rounds);
  if(!total){feedback.textContent='Domande disponibili: '+pool.length+'. Riduci il numero di giocatori o di turni, oppure cambia categoria.';return;}
  const players=shuffle(configuration.players);
  startQuizFlow('local',total,999,category.value,mode.value==='timed'?getDifficulty().time:0,getDifficulty().mult,'',{questions:pool.slice(0,total),requireFull:true,localPlayers:players,localMode:mode.value});
 }));
 sync();setView(p);
}

function bonusMode(level){
 const bonus=BONUS_MODES[level];if(bonus)startGame(bonus.id,bonus.variant);
}
let lastBonusAnchor='';
function focusBonusAnchor(){
 const target=location.hash.slice(1);
 if(!/^pass-bonus-lv-(5|15|25|40|60|80|100)$/.test(target)){lastBonusAnchor='';return;}
 if(target===lastBonusAnchor)return;
 const card=document.getElementById(target);if(!card)return;
 lastBonusAnchor=target;requestAnimationFrame(()=>document.getElementById(target)?.scrollIntoView({block:'start',behavior:'auto'}));
}
function renderPassRewards(){
 renderEvents();
 if(briefing&&view.querySelector('.g-briefing')?.dataset.allowed!==String(canPlay(briefing.id,briefing.variant,verifiedPassLevel())))renderBriefing();
 const grid=$('pass-bonus-grid');
 if(!passRenderChanged([passLevel,passInfo?.today,passInfo?.admin,passUserId])){focusBonusAnchor();return;}
 grid.replaceChildren();
 let info=$('g-pass-info');
 if(!info){info=el('p','g-footnote');info.id='g-pass-info';grid.before(info);}
 info.textContent=passInfo?'Livello '+passLevel+' · '+(passInfo.admin?'Accesso amministratore · ':'')+'XP di attività oggi: '+statNumber(passInfo.today)+'/'+DAILY_XP_CAP+'. '+XP_PER_CREDIT+' XP ogni '+ACTIVE_SECONDS+' secondi di attività qualificata.':'Accedi per ottenere XP di attività. I giochi base, i record e i traguardi locali sono utilizzabili senza account.';
 GAME_REWARDS.forEach(reward=>{
  const bonus=BONUS_MODES[reward.level];if(!bonus)return;
  const unlocked=canPlay(bonus.id,bonus.variant,verifiedPassLevel());
  const card=el('article','g-pass-card'+(unlocked?'':' is-locked'));card.id=bonusAnchor(reward.level);card.style.scrollMarginTop='90px';
  card.append(el('span','g-pass-level','LIVELLO '+reward.level),el('strong','',reward.name),el('small','',bonus.description));
  card.append(el('small','',unlocked?'Ricompensa sbloccata':passLevel===null?'Accedi per verificare il livello del Pass.':'Si sblocca al livello '+reward.level+'.'));
  if(unlocked)card.append(btn('Apri modalità',()=>bonusMode(reward.level)));
  else if(passLevel===null)card.append(btn('Apri account',()=>location.href='/account/?test=1','secondary'));
  grid.append(card);
 });
 focusBonusAnchor();
}
function clearPass(){
 const wasVerified=passUserId!==null;
 passEpoch++;passLevel=null;passInfo=null;passUserId=null;renderPassRewards();
 if((state?.variant&&requiredGameLevel(state.id,state.variant)>0)||(wasVerified&&briefing?.variant))closeDialog();
}
function bindPassAuth(client){
 if(passAuthClient===client)return;
 passAuthClient=client;
 client.auth.onAuthStateChange((event,session)=>{
  if(event==='SIGNED_OUT'){clearPass();return;}
  if(event==='INITIAL_SESSION'||event==='SIGNED_IN'||event==='USER_UPDATED'){
   if(passUserId!==null&&passUserId!==session?.user?.id)clearPass();
   setTimeout(refreshPass,0);
  }
 });
}
async function refreshPassNow(){
 const client=window.MIFPortalAccountClient,epoch=++passEpoch;
 if(!client||!scopeCurrent()||arenaScope===null){clearPass();return;}
 try{
  bindPassAuth(client);
  const {data,error}=await client.auth.getUser();
  if(epoch!==passEpoch)return;
  if(error||!arenaPassIdentity(arenaScope,window.MIFProgress?.current(),data?.user)){clearPass();return;}
  const pass=await readSiteXP(client,data.user.id);
  if(epoch!==passEpoch)return;
  if(!arenaPassIdentity(arenaScope,window.MIFProgress?.current(),data.user)){clearPass();return;}
  passUserId=data.user.id;passLevel=Math.max(1,Math.min(100,Math.floor(Number(pass.level)||1)));passInfo=pass;renderPassRewards();
 }catch{if(epoch===passEpoch)clearPass();}
}
const refreshPass=createSingleFlight(refreshPassNow);
function waitForAccount(){
 if(window.MIFPortalAccountClient)void refreshPass();
}
function applyFilter(category){
 if(activeFilter===category)return;
 activeFilter=category;renderGameCatalog();
}

document.querySelectorAll('[data-game]').forEach(b=>b.addEventListener('click',()=>{const card=b.closest('.g-card'),variant=activeFilter==='recent'?card?.dataset.recentVariant||'':'';startGame(b.dataset.game,variant);}));
document.querySelectorAll('#singleplayer [data-filter]').forEach(b=>b.addEventListener('click',()=>applyFilter(b.dataset.filter)));
document.querySelectorAll('[data-arena-sound-toggle]').forEach(control=>control.addEventListener('change',()=>updateSoundPreference(control.checked)));
syncSoundControls();
$('dialog-close').addEventListener('click',()=>closeDialog());
$('daily-start').addEventListener('click',()=>{const c=dailyChallenge();startGame(c.id,'',c.key);});
window.addEventListener('popstate',routeGame);
window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);const target=document.getElementById(id);if(target){if(target.tagName==='DETAILS')target.open=true;const parent=target.closest('details.g-catalog');if(parent)parent.open=true;}});
try{localStorage.removeItem('mif-gioca-spoiler-v1');}catch{}
try{preferredTier=validPreference(localStorage.getItem(DIFFICULTY_KEY),Object.keys(DIFFICULTY),'normal');}catch{}
window.addEventListener('mif-portal-account-ready',refreshPass);
window.addEventListener('mif-xp-earned',refreshPass);
window.addEventListener('hashchange',()=>{lastBonusAnchor='';focusBonusAnchor();});
window.addEventListener('pageshow',refreshPass);
window.addEventListener('storage',e=>{
 if(e.key===SOUND_PREFERENCE_KEY||e.key===null){soundEnabled=e.key===null?true:e.newValue!=='off';syncSoundControls();}
 if(e.key===DIFFICULTY_KEY)preferredTier=validPreference(e.newValue,Object.keys(DIFFICULTY),'normal');
 if(e.key===STATS_KEY||e.key===null){if(storageWritable&&scopeCurrent()){stats=readSavedStats()||normalizeStats(null);renderStats();renderLocalStats();}}
});
renderStats();renderLocalStats();renderPassRewards();waitForAccount();routeGame();tickDaily();
setInterval(tickDaily,1000);
window.addEventListener('focus',renderMissions);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){renderMissions();dailyClockKey='';tickDaily();void refreshPass();}});
setInterval(()=>{if(!document.hidden)renderMissions();},60000);
