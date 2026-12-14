// Local accomplishments are not trusted account rewards and never grant Community Pass XP.
export const BONUS_MODES=Object.freeze({
 5:{id:'quiz',variant:'blitz',description:'15 domande con timer ridotto'},
 15:{id:'radar',variant:'master',description:'Solo 3 tentativi per trovare il bersaglio'},
 25:{id:'mystery',variant:'expert',description:'Una sola ipotesi finale'},
 40:{id:'timeline',variant:'pro',description:'Due produzioni in più da riordinare'},
 60:{id:'boss',variant:'legendary',description:'Una vita e timer fino a 7 secondi'},
 80:{id:'prestige',variant:'marathon',description:'Maratona di 30 domande'},
 100:{id:'prestige',variant:'legendary',description:'40 domande, una vita, timer fino a 7 secondi'}
});
export function bonusAnchor(level){return Object.hasOwn(BONUS_MODES,level)?'pass-bonus-lv-'+Number(level):'pass-bonus';}
export function bonusHref(level){return '/gioca/#'+bonusAnchor(level);}
export function requiredGameLevel(id,variant){
 if(!variant)return 0;
 return Number(Object.keys(BONUS_MODES).find(level=>BONUS_MODES[level].id===id&&BONUS_MODES[level].variant===variant))||Infinity;
}
export function canPlay(id,variant,level){
 const required=requiredGameLevel(id,variant);
 return required===0||(Number.isInteger(level)&&level>=required&&level<=100);
}
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const ids=['mystery','radar','quiz','chrono','timeline','survival','who','secret','connections','boss','hardcore','prestige'];
export const ACHIEVEMENTS=Object.freeze([
 {id:'first',name:'Prima missione',mark:'✦',goal:1,description:'Completa una partita',value:s=>count(s.played)},
 {id:'wins5',name:'Recluta dell’Arena',mark:'◆',goal:5,description:'Vinci 5 partite',value:s=>count(s.wins)},
 {id:'wins25',name:'Veterano dell’Arena',mark:'★',goal:25,description:'Vinci 25 partite',value:s=>count(s.wins)},
 {id:'explorer',name:'Esploratore',mark:'◎',goal:12,description:'Prova tutti i 12 giochi singleplayer',value:s=>ids.filter(id=>count(s.byGame?.[id]?.played)>0).length},
 {id:'versatile',name:'Eroe multiversale',mark:'◇',goal:12,description:'Vinci in tutti i 12 giochi',value:s=>ids.filter(id=>count(s.byGame?.[id]?.wins)>0).length},
 {id:'bronze',name:'Collezionista di Bronzi',mark:'Ⅲ',goal:3,description:'Ottieni almeno il Bronzo in 3 giochi',value:s=>ids.filter(id=>count(s.byGame?.[id]?.wins)>=3).length},
 {id:'gold',name:'Maestro dell’Arena',mark:'♛',goal:1,description:'Ottieni una maestria Oro',value:s=>ids.filter(id=>count(s.byGame?.[id]?.wins)>=25).length},
 {id:'daily',name:'Agente del giorno',mark:'☀',goal:1,description:'Completa una sfida giornaliera',value:s=>count(s.missionCompletions?.daily)},
 {id:'weekly',name:'Guardiano della settimana',mark:'◈',goal:1,description:'Completa una sfida settimanale',value:s=>count(s.missionCompletions?.weekly)},
 {id:'party',name:'Rivali e alleati',mark:'♟',goal:3,description:'Completa 3 partite in locale',value:s=>count(s.local?.played)}
]);
export function achievementStatus(stats={}){
 return ACHIEVEMENTS.map(({value,...item})=>{const progress=Math.min(item.goal,count(value(stats)));return {...item,progress,complete:progress>=item.goal};});
}
export function newAchievements(before,after){
 const prior=new Set(achievementStatus(before).filter(a=>a.complete).map(a=>a.id));
 return achievementStatus(after).filter(a=>a.complete&&!prior.has(a.id));
}
export function countMissionTransitions(saved,before,after){
 const result={daily:count(saved?.daily),weekly:count(saved?.weekly)};
 for(const [i,key] of ['daily','weekly'].entries()){
  if(after[i]?.complete&&(!before[i]?.complete||before[i].key!==after[i].key))result[key]++;
 }
 return result;
}
