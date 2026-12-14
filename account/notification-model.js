// Notification payloads are interpreted, never rendered as HTML or arbitrary URLs.
import {bonusHref} from '../gioca/rewards.js?v=2';
export const NOTICE_PAGE_SIZE=20;
export function notificationView(row,rewards=[],medals=[]){
 const pass='/account/#hero-pass';
 if(row?.kind==='level'){
  const level=Number(row.value);
  if(!Number.isInteger(level)||level<2||level>100)return null;
  const reward=rewards.find(r=>r.level===level);
  const game=reward?.type==='game';
  return {title:'Livello '+level+' raggiunto',detail:level===100?'Pacchetto leggendario: modalità Gioca e 5 ricompense cosmetiche.':reward?'Sbloccato: '+reward.name+'.':'Nuova ricompensa nel Community Pass.',href:game?bonusHref(level):pass,action:game?'Apri Gioca':'Apri il Pass',mark:game?'🎮':'✦',category:'Pass'};
 }
 if(row?.kind==='medal'){
  const medal=medals.find(r=>r.level===Number(row.value));
  if(!medal)return null;
  return {title:'Nuova medaglia',detail:medal.name+' · '+medal.bonusXP+' XP bonus',href:pass,action:'Apri il Pass',mark:'◇',category:'Traguardi'};
 }
 if(row?.kind==='tiktok')return {title:'Verifica TikTok approvata',detail:'L’avatar Ambasciatore TikTok è disponibile nel tuo armadio.',href:'/account/#profile-editor',action:'Apri il profilo',mark:'♪',category:'Account'};
 if(row?.kind==='mission'){
  const xp=Number(row.value);
  if(!Number.isInteger(xp)||xp<10||xp>100||xp%10!==0)return null;
  return {title:'Missione completata',detail:'+'+xp+' XP accreditati nel Community Pass.',href:'/account/#community-missions',action:'Vedi missioni',mark:'✧',category:'Missioni'};
 }
 if(row?.kind==='friend_request')return {title:'Nuova richiesta di amicizia',detail:'Un fan Marvel vuole aggiungerti agli amici.',href:'/account/#social',action:'Vedi richieste',mark:'＋',category:'Community'};
 if(row?.kind==='friend_accepted')return {title:'Richiesta accettata',detail:'Una tua richiesta di amicizia è stata accettata.',href:'/account/#social',action:'Vedi amici',mark:'✓',category:'Community'};
 if(row?.kind==='reply'){
  const safe=typeof row.article_id==='string'&&/^[a-zA-Z0-9-]{1,200}$/.test(row.article_id);
  return {title:'Nuova risposta a un commento',detail:'Qualcuno ha risposto a un tuo commento nelle News.',href:'/marvel-news/'+(safe?'#notizia/'+row.article_id:''),action:'Apri la notizia',mark:'↳',category:'News'};
 }
 return null;
}
export function unreadLabel(n){return Number.isSafeInteger(n)&&n>0?(n>9?'9+':String(n)):'';}
export function noticePage(page,total){
 const count=Number.isSafeInteger(total)&&total>=0?total:0;
 const max=Math.max(0,Math.ceil(count/NOTICE_PAGE_SIZE)-1);
 const p=Math.min(max,Math.max(0,Number.isSafeInteger(page)?page:0));
 return {page:p,start:p*NOTICE_PAGE_SIZE,end:p*NOTICE_PAGE_SIZE+NOTICE_PAGE_SIZE-1,previous:p>0,next:p<max};
}
