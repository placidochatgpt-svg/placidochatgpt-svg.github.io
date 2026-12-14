import {readSiteXP,REWARDS,BONUS_REWARDS,OBJECTIVE_MEDALS} from './site-progression.js?v=8';
import {bonusHref} from '../gioca/rewards.js?v=2';
import {startNotificationCenter,stopNotificationCenter} from './notification-center.js?v=1';
const STORE='mif-progress-notices-v1::';
let active=null,timer=null,toast=null,toastTimer=null,toastItems=[];
const memory=new Map();
const key=id=>STORE+id;
const style=document.createElement('style');style.id='mif-progression-toast-style';style.textContent="\n.mif-progression-toast{position:fixed;z-index:10020;left:max(14px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom));width:min(340px,calc(100vw - 28px));box-sizing:border-box;display:grid;grid-template-columns:25px minmax(0,1fr) 24px;gap:9px;align-items:start;padding:11px 12px;background:rgba(18,23,32,.97);border:1px solid rgba(229,184,107,.28);border-left:3px solid #dcb879;border-radius:12px;box-shadow:0 9px 26px rgba(0,0,0,.24);color:#f2eee7;font:inherit;opacity:0;transform:translateY(7px);pointer-events:none;transition:opacity .18s ease,transform .18s ease}\n.mif-progression-toast.is-visible{opacity:1;transform:translateY(0);pointer-events:auto}\n.mif-progression-toast-mark{width:24px;height:24px;display:grid;place-items:center;border-radius:50%;background:#dcb87916;color:#e8c994;font-size:14px;line-height:1}\n.mif-progression-toast-copy{min-width:0}\n.mif-progression-toast-title{display:block;margin:1px 0 3px;color:#f4d7a4;font-size:12px;font-weight:800;line-height:1.3}\n.mif-progression-toast-detail{display:block;color:#c5c7ce;font-size:11px;line-height:1.4;overflow-wrap:anywhere}\n.mif-progression-toast-actions{display:flex;align-items:center;gap:10px;margin-top:6px}\n.mif-progression-toast-link{color:#e6c58e;font-size:10px;font-weight:750;text-decoration:none}\n.mif-progression-toast-link:hover,.mif-progression-toast-link:focus-visible{text-decoration:underline}\n.mif-progression-toast-close{display:grid;place-items:center;width:23px;height:23px;padding:0;border:0;border-radius:6px;background:transparent;color:#9da4b1;font-size:17px;line-height:1;cursor:pointer}\n.mif-progression-toast-close:hover,.mif-progression-toast-close:focus-visible{background:#ffffff10;color:#fff;outline:1px solid #ffffff25}\n@media(max-width:560px){.mif-progression-toast{left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));width:auto;max-width:380px;margin-inline:auto;grid-template-columns:22px minmax(0,1fr) 22px;padding:10px 11px}.mif-progression-toast-mark{width:22px;height:22px}}\n@media(prefers-reduced-motion:reduce){.mif-progression-toast{transition:none}}\n";document.head.append(style);
function snapshot(state){return {level:Math.max(1,Number(state?.level)||1),extras:Array.isArray(state?.extraRewardIds)?state.extraRewardIds.map(Number).filter(Number.isFinite):[],admin:state?.admin===true};}
function readSaved(id){try{const value=JSON.parse(localStorage.getItem(key(id))||'null');if(Number.isInteger(value?.level)&&value.level>=1&&Array.isArray(value.extras))return {level:value.level,extras:value.extras.map(Number).filter(Number.isFinite),admin:value.admin===true};}catch{}return memory.get(id)||null;}
function save(id,value){memory.set(id,value);try{localStorage.setItem(key(id),JSON.stringify(value));}catch{}}
function compactNames(names){const first=names.slice(0,2).join(' · ');return names.length>2?first+' +'+(names.length-2):first;}
function makeNotice(previous,current){
 const levelGain=current.level-previous.level;
 const newRewards=levelGain>0?REWARDS.filter(r=>r.available&&r.level>previous.level&&r.level<=current.level):[];
 if(levelGain>0&&previous.level<100&&current.level>=100)newRewards.push(...BONUS_REWARDS);
 const oldExtras=new Set(previous.extras);
 const newMedals=OBJECTIVE_MEDALS.filter(r=>current.extras.includes(r.level)&&!oldExtras.has(r.level));
 const notices=[];
 if(levelGain>0){
  let detail='';
  if(previous.level<100&&current.level>=100)detail='Pacchetto leggendario: 5 ricompense cosmetiche e una modalità Gioca.';
  else if(newRewards.length===1)detail='Nuova ricompensa: '+newRewards[0].name+'.';
  else if(newRewards.length>1)detail=newRewards.length+' ricompense sbloccate: '+compactNames(newRewards.map(r=>r.name))+'.';
  else detail='Hai raggiunto un nuovo traguardo nel Pass.';
  const game=newRewards.length===1&&newRewards[0].type==='game'?newRewards[0]:null;
  notices.push({title:levelGain===1?'Livello '+current.level+' raggiunto':levelGain+' livelli raggiunti · LV '+current.level,detail,href:game?bonusHref(game.level):null});
 }
 if(newMedals.length)notices.push({title:newMedals.length===1?'Nuova medaglia ottenuta':newMedals.length+' medaglie ottenute',detail:compactNames(newMedals.map(r=>r.name))+'.'});
 return notices;
}
function ensureToast(){
 if(toast)return toast;
 const node=document.createElement('aside');node.className='mif-progression-toast';node.setAttribute('role','status');node.setAttribute('aria-live','polite');node.setAttribute('aria-atomic','true');
 const mark=document.createElement('span');mark.className='mif-progression-toast-mark';mark.setAttribute('aria-hidden','true');mark.textContent='✦';
 const copy=document.createElement('div');copy.className='mif-progression-toast-copy';
 const title=document.createElement('strong');title.className='mif-progression-toast-title';
 const detail=document.createElement('span');detail.className='mif-progression-toast-detail';
 const actions=document.createElement('div');actions.className='mif-progression-toast-actions';
 const link=document.createElement('a');link.className='mif-progression-toast-link';link.href='/account/#hero-pass';link.textContent='Apri il Pass';actions.append(link);copy.append(title,detail,actions);
 const close=document.createElement('button');close.className='mif-progression-toast-close';close.type='button';close.setAttribute('aria-label','Chiudi notifica');close.textContent='×';close.addEventListener('click',hideToast);
 node.append(mark,copy,close);document.body.append(node);toast=node;return node;
}
function renderToast(){
 const node=ensureToast(),title=node.querySelector('.mif-progression-toast-title'),detail=node.querySelector('.mif-progression-toast-detail');
 title.textContent=toastItems.length===1?toastItems[0].title:'Nuovi traguardi sbloccati';
 const link=node.querySelector('.mif-progression-toast-link'),href=toastItems.length===1?toastItems[0].href:null;
 link.href=href||'/account/#hero-pass';link.textContent=href?'Apri Gioca':'Apri il Pass';
 const lines=toastItems.map(x=>x.detail).filter(Boolean);
 detail.textContent=lines.slice(0,2).join(' ');
 if(lines.length>2)detail.textContent+=' + altri sblocchi';
 node.classList.add('is-visible');
 if(toastTimer)clearTimeout(toastTimer);
 toastTimer=setTimeout(hideToast,5800);
}
function showNotices(notices){if(!notices.length||document.hidden)return;toastItems.push(...notices);if(toastItems.length>3)toastItems=toastItems.slice(-3);renderToast();}
function hideToast(){if(toastTimer){clearTimeout(toastTimer);toastTimer=null;}if(!toast)return;const old=toast;toast=null;toastItems=[];old.classList.remove('is-visible');setTimeout(()=>old.remove(),220);}
async function check(c){
 if(!c||active!==c||c.checking||document.hidden||document.querySelector('dialog[open]')||!c.user.email_confirmed_at)return;
 c.checking=true;
 try{
  const state=snapshot(await readSiteXP(c.client,c.id));
  if(active!==c||document.hidden||document.querySelector('dialog[open]'))return;
  // Read the baseline after the network request to avoid duplicate notices across tabs.
  const previous=readSaved(c.id);save(c.id,state);
  if(!previous||state.admin||state.level<previous.level)return;
  showNotices(makeNotice(previous,state));
 }catch{}finally{c.checking=false;}
}
function trigger(){if(active)void check(active);}
window.addEventListener('mif-xp-earned',trigger);
window.addEventListener('mif-progress-local-changed',trigger);
window.addEventListener('pageshow',trigger);
document.addEventListener('close',trigger,true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)trigger();});
export function stopProgressNotices(){stopNotificationCenter();active=null;if(timer){clearInterval(timer);timer=null;}hideToast();}
export function startProgressNotices(client,user){
 if(!client||!user?.id||!user.email_confirmed_at){stopProgressNotices();return;}
 if(active?.id===user.id&&active.client===client){startNotificationCenter(client,user);trigger();return;}
 stopProgressNotices();
 const current={client,id:user.id,user,checking:false};active=current;
 startNotificationCenter(client,user);void check(current);timer=setInterval(()=>check(current),30000);
}
