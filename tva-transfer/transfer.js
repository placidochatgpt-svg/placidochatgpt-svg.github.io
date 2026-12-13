'use strict';
const KEYS={seen:'marvel-italia-fans-visti-v1',episodes:'marvel-italia-fans-episodes-v1',personal:'marvel-atlas-personal-v1',route:'marvel-atlas-watch-route-v1'};
const $=id=>document.getElementById(id);
const status=s=>{$('status').textContent=s};
function snapshot(){const entries={};for(const [field,key] of Object.entries(KEYS)){const raw=localStorage.getItem(key);if(raw!==null)entries[field]=raw}return entries}
const stringList=(v,max=10000)=>Array.isArray(v)&&v.length<=max&&v.every(s=>typeof s==='string'&&s.length<=300);
function plain(v){return v!==null&&typeof v==='object'&&!Array.isArray(v)}
function verify(entries){if(!plain(entries)||Object.keys(entries).some(k=>!Object.hasOwn(KEYS,k)))throw Error('Formato del backup non valido.');for(const [k,raw] of Object.entries(entries)){if(typeof raw!=='string'||raw.length>1000000)throw Error('Dati del backup non validi.');if(k==='route'){if(!['all','main','war','custom'].includes(raw))throw Error('Percorso non riconosciuto.');continue}
 const v=JSON.parse(raw);if(k==='seen'||k==='episodes'){if(!stringList(v))throw Error('Elenco progressi non valido.');continue}
 if(!plain(v))throw Error('Profilo non valido.');const allowed=['fav','rewatch','characters','routes','active','history','achievementNotified'];if(Object.keys(v).some(k=>!allowed.includes(k)))throw Error('Campo profilo non riconosciuto.');
 for(const k of ['fav','rewatch','characters','achievementNotified'])if(Object.hasOwn(v,k)&&!stringList(v[k]))throw Error('Elenco profilo non valido.');
 if(Object.hasOwn(v,'active')&&(typeof v.active!=='string'||v.active.length>100))throw Error('Percorso attivo non valido.');
 if(Object.hasOwn(v,'routes')&&(!Array.isArray(v.routes)||v.routes.length>50||!v.routes.every(r=>plain(r)&&Object.keys(r).every(k=>['key','name','ids'].includes(k))&&typeof r.key==='string'&&r.key.length<=100&&typeof r.name==='string'&&r.name.length<=60&&stringList(r.ids))))throw Error('Percorsi personali non validi.');
 if(Object.hasOwn(v,'history')&&(!Array.isArray(v.history)||v.history.length>1000||!v.history.every(r=>plain(r)&&Object.keys(r).every(k=>['id','date'].includes(k))&&typeof r.id==='string'&&r.id.length<=300&&typeof r.date==='string'&&r.date.length<=100&&Number.isFinite(Date.parse(r.date)))))throw Error('Cronologia non valida.');
 }return entries}
function count(e,k){return e[k]?JSON.parse(e[k]).length:0}
function describe(){try{const e=verify(snapshot());$('summary').textContent=count(e,'seen')+' schede viste · '+count(e,'episodes')+' episodi · '+Object.keys(e).length+' categorie di dati locali.';$('export').disabled=!Object.keys(e).length}catch{$('summary').textContent='Impossibile leggere i dati locali in questo browser.';$('export').disabled=true}}
$('export').onclick=()=>{try{const entries=verify(snapshot());const payload={schema:'mif-tva-transfer-v1',createdAt:new Date().toISOString(),entries};const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='marvel-tva-transfer.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);status('Backup generato. Controlla che il file sia stato salvato sul dispositivo.')}catch{status('Esportazione non riuscita. Nessun dato modificato.')}};
$('file').onchange=()=>{$('import').disabled=!$('file').files.length;status('')};
$('import').onclick=async()=>{const f=$('file').files[0];if(!f)return;$('import').disabled=true;try{if(f.size>1500000)throw Error('File troppo grande.');const payload=JSON.parse(await f.text());if(!plain(payload)||payload.schema!=='mif-tva-transfer-v1')throw Error('Seleziona un backup generato da questa pagina.');const incoming=verify(payload.entries);if(!Object.keys(incoming).length)throw Error('Backup vuoto.');const current=snapshot();for(const [k,v] of Object.entries(current)){if(k==='route'&&v==='all'&&!Object.keys(current).some(key=>key!=='route'))continue;if(!Object.hasOwn(incoming,k)||incoming[k]!==v)throw Error('Questo browser contiene già dati differenti. Nessun dato sovrascritto. Esporta anche questi progressi e conserva entrambi i file.')}
 if(!confirm('Importare '+count(incoming,'seen')+' schede e '+count(incoming,'episodes')+' episodi in questo browser?'))return;
 const changed=[];try{for(const [k,v] of Object.entries(incoming)){localStorage.setItem(KEYS[k],v);changed.push(k)}for(const [k,v] of Object.entries(incoming))if(localStorage.getItem(KEYS[k])!==v)throw Error('Verifica scrittura fallita.')}catch(err){for(const k of changed){try{if(Object.hasOwn(current,k))localStorage.setItem(KEYS[k],current[k]);else localStorage.removeItem(KEYS[k])}catch{}}throw Error('Importazione non riuscita. Conserva il file originale.')}
 status('Importazione completata. Apri Archivio TVA in una nuova pagina e verifica i progressi.');describe();
 }catch(e){status(e.message||'Importazione non riuscita.')}finally{$('import').disabled=!$('file').files.length}};
describe();
