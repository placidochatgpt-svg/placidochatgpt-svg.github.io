// Local Arena progress belongs to the active browser profile. It is not authoritative XP.
import {normalizeStats,parseStats} from './integrity.js?v=5';
import {achievementStatus} from './rewards.js?v=2';
export const GUEST_ARENA_KEY='mif-gioca-stats-v1';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function arenaStatsKey(uid){
 if(uid===null)return GUEST_ARENA_KEY;
 return typeof uid==='string'&&UUID.test(uid)?GUEST_ARENA_KEY+'::account::'+uid.toLowerCase():null;
}
export function readArenaStats(read,uid,now=new Date()){
 const key=arenaStatsKey(uid);
 if(!key)return null;
 try{return parseStats(read(key),now);}catch{return null;}
}
export function hasArenaProgress(value){
 const s=normalizeStats(value);
 return s.played>0||s.questions>0||s.local.played>0||Object.values(s.best).some(n=>n>0)||Object.values(s.byGame).some(g=>g.played>0);
}
export function arenaSummary(value){
 const s=normalizeStats(value),achievements=achievementStatus(s);
 return {played:s.played,wins:s.wins,best:Math.max(0,...Object.values(s.best)),local:s.local.played,achievements:achievements.filter(a=>a.complete).length,totalAchievements:achievements.length,questions:s.questions};
}
// Legacy records remain in the guest scope and may be copied only by explicit choice.
export function guestImportCandidate(read,uid){
 if(uid===null||!arenaStatsKey(uid))return null;
 const own=readArenaStats(read,uid);
 if(hasArenaProgress(own))return null;
 const guest=readArenaStats(read,null);
 return hasArenaProgress(guest)?guest:null;
}
