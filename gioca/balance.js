// Shared difficulty contract for all offline games.
export const DIFFICULTY=Object.freeze(Object.fromEntries([
 ['easy','Facile',22,1,4,10,12,3,5,4,3,3,5,3],
 ['normal','Normale',17,1.2,3,8,10,2,8,5,2,3,4,4],
 ['hard','Difficile',13,1.5,3,6,8,2,10,6,2,2,3,5],
 ['expert','Esperto',10,1.8,2,5,6,1,12,7,1,2,2,5],
 ['legendary','Leggendario',8,2.2,1,4,5,1,15,8,1,1,1,5]
].map(([key,label,time,mult,lives,radar,mysteryQuestions,mysteryGuesses,chronoCount,timelineCount,whoAttempts,secretAttempts,connectionMistakes,bossCount])=>[key,Object.freeze({label,time,mult,lives,radar,mysteryQuestions,mysteryGuesses,chronoCount,timelineCount,whoAttempts,secretAttempts,connectionMistakes,bossCount})])));
export const getTier=key=>DIFFICULTY[key]||DIFFICULTY.normal;
export function quizRules(id,_tier,variant=''){
 // Timed quiz difficulty selects the question bank only. Keep the standard
 // timer, lives and score multiplier identical across all five question tiers.
 const standard=getTier('normal'),base={time:standard.time,mult:standard.mult,lives:standard.lives,count:10};
 if(id==='quiz'&&variant==='blitz')return {...base,count:15,time:10,mult:base.mult*1.15};
 if(id==='survival')return {...base,count:15};
 if(id==='hardcore')return {...base,count:20,lives:1,time:8};
 if(id==='prestige'&&variant==='legendary')return {...base,count:40,lives:1,time:7,mult:base.mult*1.25};
 if(id==='prestige'&&variant==='marathon')return {...base,count:30,time:10,mult:base.mult*1.15};
 if(id==='prestige')return {...base,count:20};
 return base;
}
export function questionPoints(mult,remaining,total){
 const m=Number.isFinite(mult)?Math.max(1,mult):1;
 const fraction=Number.isFinite(remaining)&&Number.isFinite(total)&&total>0?Math.max(0,Math.min(1,remaining/total)):0;
 return Math.round((100+40*fraction)*m);
}
export function scaledPoints(base,tier){
 return Math.max(0,Math.round((Number.isFinite(base)?base:0)*getTier(tier).mult));
}
export function remainingSeconds(deadline,now){
 return Math.max(0,Math.ceil((deadline-now)/1000));
}
export function yearOptions(year,years,tier,random=Math.random){
 const unique=[...new Set(years)].filter(y=>Number.isInteger(y)&&y!==year);
 const near=['hard','expert','legendary'].includes(tier);
 for(let i=unique.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[unique[i],unique[j]]=[unique[j],unique[i]];}
 if(near)unique.sort((a,b)=>Math.abs(a-year)-Math.abs(b-year));
 const choices=[year,...unique.slice(0,3)];
 for(let i=choices.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}
 return choices;
}
export function deductionAnswer(question,target){return Boolean(question.test(target));}
