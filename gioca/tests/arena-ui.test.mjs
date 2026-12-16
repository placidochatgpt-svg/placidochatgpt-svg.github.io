import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const html=read('index.html'),css=read('arena.css'),js=read('games.js'),engine=read('engine.js');
test('twelve playable cards each have original decorative cover and one launch button',()=>{
 const cards=[...html.matchAll(/<article class="g-card" data-category="[^"]+">.*?<\/article>/g)].map(m=>m[0]);
 assert.equal(cards.length,12);
 const ids=cards.map(card=>{assert.match(card,/<img src="\/gioca\/art\/[a-z]+\.svg\?v=2" width="640" height="360" alt="" loading="lazy"/);const buttons=[...card.matchAll(/data-game="([^"]+)"/g)];assert.equal(buttons.length,1);return buttons[0][1]});
 assert.equal(new Set(ids).size,12);
});
test('updated timed-quiz modules use fresh cache versions',()=>{assert.ok(html.includes('src="/gioca/games.js?v=74"'));assert.ok(js.includes("from './engine.js?v=41'"));assert.ok(engine.includes("from './question-bank/film-details-expansion.js?v=15'"));assert.ok(engine.includes("from './question-bank/film.js?v=9'"));assert.ok(engine.includes("from './question-bank/comics.js?v=9'"));assert.ok(engine.includes("from './question-bank/film-tier-balance.js?v=2'"));assert.ok(html.includes('href="/gioca/arena.css?v=21"'));assert.ok(js.includes("from './quiz-rotation.js?v=9'"));assert.ok(js.includes("from './balance.js?v=3'"));assert.ok(js.includes("from './briefing.js?v=3'"));});
test('timed quiz gives a brief verdict and moves explanations to the final review',()=>{
 assert.ok(js.includes('const ANSWER_REVEAL_MS=1500;'));
 assert.ok(js.includes('localReady:false,review:[]'));
 assert.ok(js.includes('timer=setTimeout(advance,ANSWER_REVEAL_MS)'));
 assert.ok(js.includes("La prossima domanda partirà automaticamente tra 1,5 secondi."));
 assert.ok(js.includes("btn('Continua',advance)"));
 assert.doesNotMatch(js,/setTimeout\(advance,850\)/);
 const answer=js.slice(js.indexOf('function answerQuestion'),js.indexOf('function verifiedPassLevel'));
 assert.ok(answer.includes('state.review.push'));
 assert.ok(answer.includes("explanation:q.why||''"));
 assert.ok(answer.includes("feedback.textContent='Corretto! +'+points+' punti.'"));
 assert.ok(!/feedback\.textContent=[^;]*(?:q\.why|La risposta corretta)/.test(answer));
 assert.ok(js.includes('Mostra revisione delle risposte'));
 assert.ok(js.includes("el('details','g-result-performance g-answer-review')"));
 assert.ok(js.includes("el('summary','g-answer-review-toggle')"));
 assert.ok(js.includes("section.addEventListener('toggle'"));
 assert.ok(css.includes('.g-answer-review-toggle::-webkit-details-marker'));
 assert.ok(js.includes('La tua risposta: '));
 assert.ok(js.includes('Risposta corretta: '));
 assert.ok(js.includes('g-answer-review-explanation'));
 assert.ok(css.includes('.g-answer-review-item'));
});
test('singleplayer has one combined category and personal filter bar',()=>{assert.doesNotMatch(html,/<nav class="g-quick-nav"/);assert.doesNotMatch(html,/<section class="g-controls"/);assert.doesNotMatch(html,/id="(?:difficulty|spoiler-filter)"/);assert.equal((html.match(/data-arena-sound-toggle/g)||[]).length,2);assert.ok(html.indexOf('id="singleplayer"')<html.indexOf('id="arena-progress"'));const filters=html.match(/<div class="g-filters"[^>]*>[\s\S]*?<\/div>/)?.[0]||'';for(const value of ['all','deduzione','quiz','sfida','timeline','favorites','recent','popular'])assert.ok(filters.includes('data-filter="'+value+'"'),value);assert.doesNotMatch(html,/data-quick-tab|g-quick-access|g-quick-content/);assert.match(html,/id="game-empty"/);assert.ok(js.includes('function renderGameCatalog()'));for(const value of ["activeFilter==='favorites'","activeFilter==='recent'","activeFilter==='popular'"])assert.ok(js.includes(value));assert.ok(js.includes('catalogCards.forEach'));assert.ok(js.includes('card?.dataset.recentVariant'));assert.match(js,/briefing-difficulty/);assert.ok(js.includes('La difficoltà modifica soltanto il livello delle domande. Tempo, vite e moltiplicatore dei punti restano invariati.'));assert.ok(js.includes("['quiz','survival','hardcore','prestige'].includes(id)"));assert.doesNotMatch(js,/spoilerEnabled|SPOILER_KEY|briefing-spoiler|filterOn|scopedSeen/);assert.doesNotMatch(html,/spoiler/i);assert.doesNotMatch(css,/g-briefing-spoiler/);assert.match(js,/getCharacterPool\(new Set\(\),false\)/);assert.match(js,/getQuestionPool\(category,matchTier\)/);assert.match(js,/getProductionPool\(new Set\(\),false\)/);assert.match(js,/getConnectionSets\(new Set\(\),false\)/);assert.match(js,/getBossPool\(new Set\(\),false\)/);});
test('Arena styling respects reduced motion and includes mobile and low-time states',()=>{
 assert.match(html,/\/gioca\/arena\.css\?v=\d+/);
 assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'));
 assert.ok(css.includes('@media(prefers-reduced-motion:no-preference)'));
 assert.ok(css.includes('arena-correct')&&css.includes('arena-wrong')&&css.includes('arena-win-pop'));
 assert.match(css,/\.g-filters \.g-filter,\.g-audio-toggle,\.g-arena-event-game button\{min-height:44px\}/);
 assert.match(css,/\.g-favorite-toggle\{[^}]*width:44px;height:44px/);
 const favoriteRule=css.slice(css.indexOf('.g-favorite-toggle{'),css.indexOf('.g-favorite-toggle[aria-pressed=true]'));assert.doesNotMatch(favoriteRule,/backdrop-filter/);
 assert.ok(css.includes('@media(max-width:600px)'));
 assert.ok(css.includes('data-urgent=true'));
 assert.ok(js.includes('current.remaining<=3'));
 for(const outcome of ['win','loss','tie'])assert.ok(css.includes('data-outcome='+outcome));
});
test('online previews remain unavailable and do not receive playable controls',()=>{
 const cards=[...html.matchAll(/<article class="g-card online">.*?<\/article>/g)].map(m=>m[0]);
 assert.equal(cards.length,10);
 for(const card of cards){assert.ok(card.includes('IN ARRIVO'));assert.ok(!card.includes('data-game='));}
});

test('enlarged life hearts are restricted to desktop mouse layouts',()=>{const block=css.split('/* Desktop-only life HUD emphasis; keep mobile and touch layouts unchanged. */')[1];assert.ok(block);assert.match(block,/@media \(min-width: 900px\) and \(hover: hover\) and \(pointer: fine\)/);assert.match(block,/font-size:clamp\(35px,3\.8vw,42px\)/);});

test('filled and empty lives use the same SVG path and fixed dimensions',()=>{const render=js.slice(js.indexOf('function syncMatchHud'),js.indexOf('function playView'));assert.match(render,/createElementNS\('http:\/\/www.w3.org\/2000\/svg','svg'\)/);assert.equal((render.match(/path\.setAttribute\('d',/g)||[]).length,1);assert.doesNotMatch(render,/♥|♡/);assert.match(css,/\.g-life-heart\{display:block;width:1em;height:1em;flex:0 0 1em/);assert.match(css,/\.g-life-heart\.is-full path\{fill:currentColor\}/);});

test('R91 carica lo stesso motore e i nuovi dati editoriali e di rotazione',()=>{
 assert.ok(js.includes('quiz-options.js?v=2'));
 assert.ok(read('quiz-options.js').includes('engine.js?v=41'));
 assert.ok(engine.includes('review-r72.js?v=2'));
 assert.ok(read('quiz-rotation.js').includes('equivalences-r72.js?v=2'));
});
