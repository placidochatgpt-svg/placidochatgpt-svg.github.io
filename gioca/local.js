// Shared-device game rules. No network, accounts or competitive rewards.
export const LOCAL_ROUNDS=Object.freeze([3,5,10]);
export function localSetup(players,rounds,mode){
 const count=Array.isArray(players)?players.length:0;
 if(count<2||count>4||!LOCAL_ROUNDS.includes(rounds)||!['classic','timed'].includes(mode))return null;
 const names=players.map((name,i)=>String(name??'').trim().slice(0,18)||'Giocatore '+(i+1));
 if(new Set(names.map(n=>n.toLocaleLowerCase('it-IT'))).size!==count)return null;
 return {players:names.map(name=>({name,score:0,correct:0,answered:0})),rounds,mode,total:count*rounds};
}
export function localQuestionCount(available,players,requestedRounds){
 if(!Number.isInteger(available)||available<0||!Number.isInteger(players)||players<2||players>4||!LOCAL_ROUNDS.includes(requestedRounds))return 0;
 return available>=players*requestedRounds?players*requestedRounds:0;
}
export function localPoints(correct,mode,multiplier,remaining){
 if(!correct)return 0;
 const base=Number.isFinite(multiplier)?Math.max(1,multiplier):1;
 const time=mode==='timed'&&Number.isFinite(remaining)?Math.max(0,remaining):0;
 return Math.round(100*base+time*4);
}
export function localRanking(players){
 const ranking=players.map((p,i)=>({...p,seat:i})).sort((a,b)=>b.score-a.score||a.seat-b.seat);
 const winners=ranking.filter(p=>p.score===ranking[0]?.score);
 return {ranking,winners,tie:winners.length>1};
}
export function updateLocalStats(saved,players,mode){
 const count=v=>Number.isSafeInteger(v)&&v>=0?Math.min(v,100000000):0;
 const stats={played:count(saved?.played),ties:count(saved?.ties),best:count(saved?.best),classic:count(saved?.classic),timed:count(saved?.timed)};
 const {ranking,tie}=localRanking(players);
 stats.played++;if(tie)stats.ties++;
 stats.best=Math.max(stats.best,count(ranking[0]?.score));
 if(mode==='timed')stats.timed++;else stats.classic++;
 return stats;
}
