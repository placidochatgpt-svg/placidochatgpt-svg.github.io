import {missionDescription,missionPeriod,missionState} from './mission-model.js?v=1';
const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;};
const kindLabel={daily:'GIORNALIERA',weekly:'SETTIMANALE',event:'EVENTO SPECIALE'};
let rendered='';
export function resetCommunityMissions(){
 rendered='';const section=$('community-missions');if(!section)return;
 section.hidden=true;section.open=false;
 $('community-missions-list').replaceChildren();$('community-missions-summary').textContent='Obiettivi e ricompense';$('community-missions-xp').textContent='—';
}
export function renderCommunityMissions(status){
 const section=$('community-missions');if(!section||!status||!Array.isArray(status.missions))return;
 section.hidden=false;
 if(location.hash==='#community-missions')section.open=true;
 const fingerprint=JSON.stringify([status.totalXP,status.missions]);if(fingerprint===rendered)return;rendered=fingerprint;
 const cards=status.missions;
 $('community-missions-summary').textContent=cards.filter(x=>x.claimed).length+'/'+cards.length+' completate';
 $('community-missions-xp').textContent=status.totalXP.toLocaleString('it-IT')+' XP';
 const host=$('community-missions-list');host.replaceChildren();
 for(const m of cards){
  const card=el('article','mif-mission-card '+m.kind+(m.claimed?' is-complete':''));
  const top=el('div','mif-mission-top');top.append(el('small','mif-mission-kind',kindLabel[m.kind]),el('strong','mif-mission-xp','+'+m.xp+' XP'));card.append(top);
  card.append(el('h3','',m.title),el('p','',missionDescription(m)));
  const progress=el('progress','mif-mission-progress');progress.max=m.target;progress.value=m.progress;progress.setAttribute('aria-label',m.title+': '+m.progress+' su '+m.target);
  const bottom=el('div','mif-mission-bottom');bottom.append(el('strong','',m.progress+'/'+m.target),el('small','',missionState(m)));
  card.append(progress,bottom,el('small','mif-mission-date',missionPeriod(m)));host.append(card);
 }
 if(!cards.length)host.append(el('p','hint','Non ci sono missioni attive al momento.'));
}
window.addEventListener('hashchange',()=>{if(location.hash==='#community-missions'&&!$('community-missions')?.hidden){$('community-missions').open=true;}});
