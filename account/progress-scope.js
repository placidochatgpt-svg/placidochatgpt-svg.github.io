/* Account-scoped TVA data. The original guest keys are never erased. */
(()=>{"use strict";
const AUTH_KEY="sb-guxonnjrnavumagsgbcr-auth-token";
const BASES=["marvel-italia-fans-visti-v1","marvel-italia-fans-episodes-v1","marvel-atlas-personal-v1","marvel-atlas-watch-route-v1"];
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function current(){try{const raw=localStorage.getItem(AUTH_KEY);if(raw===null)return null;const id=JSON.parse(raw)?.user?.id;return typeof id==="string"&&UUID.test(id)?id.toLowerCase():"unavailable";}catch{return "unavailable";}}
const initial=current();
function key(base,uid=initial){if(!BASES.includes(base))throw Error("Unknown progress key");if(uid===null)return base;if(typeof uid!=="string"||!UUID.test(uid))throw Error("Account unavailable");return base+"::account::"+uid.toLowerCase();}
function same(){return current()===initial;}
let watching=false;
function checkScope(){if(watching&&!same())location.reload();}
function watch(){if(watching)return;watching=true;window.addEventListener("storage",e=>{if(e.key===AUTH_KEY||e.key===null)checkScope()});window.addEventListener("pageshow",checkScope);document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkScope()});}
function legacyAvailable(){return BASES.some(b=>{const v=localStorage.getItem(b);return v!==null&&v!=="[]"&&v!=="all"&&v!=="{}";});}
function copyLegacy(uid){
 if(typeof uid!=="string"||!UUID.test(uid)||current()!==uid.toLowerCase())throw Error("Account cambiato. Accedi nuovamente.");
 const changes=[];
 for(let i=0;i<BASES.length;i++){const base=BASES[i],raw=localStorage.getItem(base);if(raw===null)continue;const dest=key(base,uid),old=localStorage.getItem(dest);let value=raw;
 if(i<2){const a=JSON.parse(raw),b=JSON.parse(old||"[]");if(!Array.isArray(a)||!Array.isArray(b)||[...a,...b].some(x=>typeof x!=="string"))throw Error("Progressi non validi.");value=JSON.stringify([...new Set([...b,...a])]);}
 else if(i===2){const a=JSON.parse(raw),b=JSON.parse(old||"null");if(!a||typeof a!=="object"||Array.isArray(a))throw Error("Collezione non valida.");const empty=!b||(typeof b==="object"&&!Array.isArray(b)&&Object.values(b).every(v=>v===""||v===null||(Array.isArray(v)&&!v.length)));if(!empty&&old!==raw)continue;}
 else {if(!["all","main","war","custom"].includes(raw))throw Error("Percorso non valido.");if(old&&old!=="all"&&old!==raw)continue;}
 if(value!==old)changes.push({dest,old,value});}
 const written=[];try{for(const c of changes){localStorage.setItem(c.dest,c.value);written.push(c);}return changes.length;}catch(e){for(const c of written){try{if(c.old===null)localStorage.removeItem(c.dest);else localStorage.setItem(c.dest,c.old)}catch{}}throw e;}
}
window.MIFProgress=Object.freeze({key,current,initial,same,watch,checkScope,legacyAvailable,copyLegacy});
})();