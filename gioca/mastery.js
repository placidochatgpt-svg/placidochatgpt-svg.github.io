// Derived from existing per-game wins. No migration, additional XP or server rewards.
export const MASTERY_TIERS=Object.freeze([
 {id:'unranked',label:'Da conquistare',goal:0,mark:'◇'},
 {id:'bronze',label:'Bronzo',goal:3,mark:'Ⅲ'},
 {id:'silver',label:'Argento',goal:10,mark:'Ⅱ'},
 {id:'gold',label:'Oro',goal:25,mark:'Ⅰ'},
 {id:'platinum',label:'Platino',goal:50,mark:'✧'},
 {id:'legendary',label:'Leggendario',goal:100,mark:'✦'}
].map(Object.freeze));
const count=v=>Number.isSafeInteger(v)&&v>=0?v:0;
export function masteryState(wins){
 const value=count(wins);let index=0;
 for(let i=1;i<MASTERY_TIERS.length;i++)if(value>=MASTERY_TIERS[i].goal)index=i;
 const tier=MASTERY_TIERS[index],next=MASTERY_TIERS[index+1]||null;
 return {tier,next,wins:value,remaining:next?next.goal-value:0,progress:next?(value-tier.goal)/(next.goal-tier.goal):1};
}
export function masteryPromotion(before,after){
 const a=masteryState(before),b=masteryState(after);return b.tier.goal>a.tier.goal?b.tier:null;
}
export function gameWinRate(played,wins){const p=count(played);return p?Math.round(Math.min(p,count(wins))/p*100):null;}
