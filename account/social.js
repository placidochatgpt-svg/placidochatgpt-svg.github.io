import {browserUserId,avatarUrl} from './avatar-preview.js?v=4';
import {COSMETIC_REWARDS,OBJECTIVE_MEDALS,REWARDS} from './site-progression.js?v=9';
import {validSocialId,validSearch,socialCard,socialActions,socialError} from './social-model.js?v=1';
let active=null,timer=null;
const $=id=>document.getElementById(id);
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=String(value);return n;};
const valid=c=>active===c&&browserUserId()===c.id;
const allRewards=[...COSMETIC_REWARDS,...OBJECTIVE_MEDALS];
const reward=(slot,level)=>allRewards.find(r=>r.type===slot&&r.level===level);
const defaultTitle=level=>REWARDS.filter(r=>r.type==='title'&&r.level<=level).at(-1)?.name||'Recluta TVA';
const labels={profile:'Vedi profilo',request:'Aggiungi',accept:'Accetta',decline:'Rifiuta',cancel:'Annulla richiesta',remove:'Rimuovi amico',block:'Blocca',unblock:'Sblocca'};
const confirmations={remove:'Rimuovere questa amicizia?',block:'Bloccare questo utente? L’amicizia e le richieste verranno rimosse e non potrete cercarvi.',unblock:'Sbloccare questo utente?'};
function button(label,action,secondary=false){const n=el('button',secondary?'mif-social-secondary':'mif-social-primary',label);n.type='button';n.onclick=action;return n;}
function status(c,msg){if(valid(c))$('social-status').textContent=msg;}
async function rpc(c,action,args={}){
 const {data,error}=await c.client.rpc('mif_social',{p_action:action,...args});
 if(error)throw error;
 if(!valid(c))throw Error('Session changed');
 return data;
}
function identity(card,large=false){
 const wrap=el('div','mif-social-identity'+(large?' is-large':''));
 const face=el('div','mif-social-avatar'),image=el('img');image.alt='';image.src=avatarUrl(card.avatar)||'/account/avatars/tva.webp';image.loading='lazy';image.width=large?64:44;image.height=large?64:44;
 const frame=reward('frame',card.equipped.frame);if(frame)face.style.setProperty('--social-frame',frame.color||'#e5b86b');face.append(image);
 const details=el('div','mif-social-name'),name=el('strong','',card.username),sub=el('small','', 'LV '+card.level+' · '+(reward('title',card.equipped.title)?.name||defaultTitle(card.level)));
 details.append(name,sub);wrap.append(face,details);return wrap;
}
function actionButtons(c,card,inProfile=false){
 const actions=el('div','mif-social-actions');
 for(const action of socialActions(card.relation)){
  if(inProfile&&action==='profile')continue;
  const b=button(labels[action],()=>action==='profile'?void openProfile(c,card.id,b):void mutate(c,action,card.id),!['request','accept'].includes(action));
  b.setAttribute('aria-label',labels[action]+' · '+card.username);
  if(action==='profile')b.setAttribute('aria-controls','social-profile-card');
  b.disabled=c.mutating;actions.append(b);
 }
 return actions;
}
function row(c,card){
 const node=el('article','mif-social-row');node.append(identity(card),actionButtons(c,card));return node;
}
function renderGroup(c,id,cards,empty){
 const host=$(id),key=JSON.stringify([cards,empty,c.mutating]);
 if(c.renderKeys.get(id)===key)return;
 c.renderKeys.set(id,key);host.replaceChildren();
 if(!cards.length){host.append(el('p','hint',empty));return;}
 for(const card of cards)host.append(row(c,card));
}
function render(c){
 if(!valid(c))return;
 const groups={friend:[],incoming:[],outgoing:[]};
 for(const card of c.relationships)if(groups[card.relation])groups[card.relation].push(card);
 $('social-summary-count').textContent=groups.friend.length+' amici'+(groups.incoming.length?' · '+groups.incoming.length+' richieste':'');
 $('social-friends-count').textContent=String(groups.friend.length);
 $('social-incoming-count').textContent=String(groups.incoming.length);
 $('social-outgoing-count').textContent=String(groups.outgoing.length);
 const visibility=$('social-visible');visibility.disabled=c.mutating||!c.settingsLoaded;visibility.checked=c.visible;
 renderGroup(c,'social-friends',groups.friend,'Nessuna amicizia. Cerca un nome utente per iniziare.');
 renderGroup(c,'social-incoming',groups.incoming,'Nessuna richiesta ricevuta.');
 renderGroup(c,'social-outgoing',groups.outgoing,'Nessuna richiesta inviata.');
 renderGroup(c,'social-results',c.results,c.searched?'Nessun profilo disponibile per questa ricerca.':'Cerca per nome utente (almeno 3 caratteri).');
 const blocked=$('social-blocked'),blockedKey=JSON.stringify([c.blocked,c.mutating]);
 if(c.renderKeys.get('social-blocked')===blockedKey)return;
 c.renderKeys.set('social-blocked',blockedKey);blocked.replaceChildren();
 for(const item of c.blocked){if(!validSocialId(item?.id)||typeof item.username!=='string')continue;const line=el('div','mif-social-row');const b=button('Sblocca',()=>void mutate(c,'unblock',item.id),true);b.disabled=c.mutating;line.append(el('strong','',item.username),b);blocked.append(line);}
 if(!blocked.childElementCount)blocked.append(el('p','hint','Nessun utente bloccato.'));
}
async function refresh(c){
 if(!valid(c)||c.loading||c.mutating||document.hidden)return;
 c.loading=true;const version=c.version;
 try{
  const [settings,list]=await Promise.all([rpc(c,'settings'),rpc(c,'list')]);
  if(!valid(c)||version!==c.version)return;
  c.visible=settings?.visible===true;c.settingsLoaded=true;
  c.relationships=(Array.isArray(list?.relationships)?list.relationships:[]).map(socialCard).filter(Boolean);
  c.blocked=Array.isArray(list?.blocked)?list.blocked:[];
  render(c);
 }catch(e){if(valid(c))status(c,socialError(e));}
 finally{c.loading=false;if(valid(c)&&version!==c.version&&!c.mutating)void refresh(c);}
}
async function search(c){
 if(!valid(c)||c.mutating)return;
 const q=$('social-query').value.trim(),request=++c.searchEpoch;
 if(!validSearch(q)){c.results=[];c.searched=false;render(c);status(c,'Inserisci almeno 3 caratteri del nome utente.');return;}
 c.results=[];c.searched=false;render(c);
 status(c,'Ricerca…');
 try{const data=await rpc(c,'search',{p_query:q});if(!valid(c)||request!==c.searchEpoch)return;c.results=(Array.isArray(data)?data:[]).map(socialCard).filter(Boolean);c.searched=true;render(c);status(c,c.results.length===1?'1 profilo trovato.':c.results.length+' profili trovati.');}
 catch(e){if(valid(c)&&request===c.searchEpoch)status(c,socialError(e));}
}
function closeProfile(c,restoreFocus=false){
 if(!valid(c))return;
 c.profileEpoch++;const panel=$('social-profile-card');panel.hidden=true;panel.replaceChildren();
 const trigger=c.profileTrigger;c.profileTrigger=null;
 if(restoreFocus){const target=trigger?.isConnected&&!trigger.disabled?trigger:$('social-query');target.focus({preventScroll:true});target.scrollIntoView({block:'nearest',behavior:'auto'});}
}
async function openProfile(c,id,trigger){
 if(!valid(c)||!validSocialId(id))return;
 const request=++c.profileEpoch;c.profileTrigger=trigger;
 const previous=$('social-profile-card');previous.hidden=true;previous.replaceChildren();
 status(c,'Apertura profilo…');
 try{
  const card=socialCard(await rpc(c,'profile',{p_target:id}));
  if(!valid(c)||request!==c.profileEpoch)return;
  const panel=$('social-profile-card');panel.replaceChildren();
  if(!card){panel.hidden=true;status(c,'Profilo non disponibile.');return;}
  const heading=el('div','mif-social-profile-head'),close=button('Chiudi',()=>closeProfile(c,true),true);heading.append(identity(card,true),close);panel.append(heading);
  const items=el('div','mif-social-gear');
  for(const [slot,label] of [['frame','Cornice'],['background','Sfondo'],['effect','Effetto'],['icon','Icona'],['medal','Medaglia']]){const r=reward(slot,card.equipped[slot]);if(r){const tile=el('div','mif-social-gear-item');tile.append(el('small','',label),el('strong','',r.name));items.append(tile);}}
  if(items.childElementCount)panel.append(items);
  panel.append(el('p','hint','Livello guadagnato tramite il Community Pass. Sono visibili solo le personalizzazioni equipaggiate e i dati della community.'),actionButtons(c,card,true));
  panel.setAttribute('aria-label','Profilo di '+card.username);panel.hidden=false;panel.scrollIntoView({block:'nearest',behavior:'auto'});if(document.activeElement===trigger||document.activeElement===document.body)close.focus({preventScroll:true});status(c,'');
 }catch(e){if(valid(c)&&request===c.profileEpoch)status(c,socialError(e));}
}
async function mutate(c,action,id){
 if(!valid(c)||c.mutating||!validSocialId(id))return;
 if(confirmations[action]&&!confirm(confirmations[action]))return;
 c.mutating=true;c.version++;c.searchEpoch++;c.profileEpoch++;render(c);status(c,'Salvataggio…');
 try{await rpc(c,action,{p_target:id});if(!valid(c))return;c.results=[];c.searched=false;$('social-profile-card').hidden=true;$('social-profile-card').replaceChildren();status(c,action==='request'?'Richiesta inviata.':action==='accept'?'Amicizia confermata.':'Modifica salvata.');window.dispatchEvent(new Event('mif-social-changed'));}
 catch(e){if(valid(c))status(c,socialError(e));}
 finally{c.mutating=false;if(valid(c)){render(c);void refresh(c);if($('social-query').value.trim()&&validSearch($('social-query').value))void search(c);}}
}
async function changeVisibility(c,visible){
 if(!valid(c)||c.mutating)return;
 c.mutating=true;c.version++;render(c);status(c,'Salvataggio…');
 try{const data=await rpc(c,'visibility',{p_visible:visible});if(valid(c)){c.visible=data?.visible===true;status(c,c.visible?'Profilo ora ricercabile dagli iscritti.':'Profilo nascosto dalle ricerche.');}}
 catch(e){if(valid(c))status(c,socialError(e));}
 finally{c.mutating=false;if(valid(c)){render(c);void refresh(c);}}
}
function openFromHash(){if(active&&valid(active)&&location.hash==='#social'){const section=$('social');section.open=true;void refresh(active);}}
export function stopSocial(){
 active=null;if(timer!==null)clearInterval(timer);timer=null;
 const host=$('social');if(!host)return;host.hidden=true;host.open=false;
 $('social-query').value='';$('social-status').textContent='';$('social-summary-count').textContent='Amici e richieste';$('social-visible').checked=false;$('social-visible').disabled=true;
 for(const id of ['social-friends','social-incoming','social-outgoing','social-results','social-blocked','social-profile-card'])$(id).replaceChildren();
 $('social-profile-card').hidden=true;$('social-profile-card').removeAttribute('aria-label');
 for(const id of ['social-friends-count','social-incoming-count','social-outgoing-count'])$(id).textContent='0';
}
export function startSocial(client,user){
 if(!client||!user?.email_confirmed_at||!validSocialId(user.id)||browserUserId()!==user.id||!$('social')){stopSocial();return;}
 if(active?.id===user.id&&active.client===client){openFromHash();void refresh(active);return;}
 stopSocial();const c={client,id:user.id,version:0,searchEpoch:0,profileEpoch:0,relationships:[],results:[],blocked:[],visible:false,settingsLoaded:false,searched:false,loading:false,mutating:false,renderKeys:new Map(),profileTrigger:null};active=c;
 $('social').hidden=false;
 $('social-search').onsubmit=e=>{e.preventDefault();void search(c);};
 $('social-visible').onchange=e=>void changeVisibility(c,e.target.checked);
 $('social-refresh').onclick=()=>void refresh(c);
 render(c);openFromHash();void refresh(c);
 timer=setInterval(()=>{if($('social').open)void refresh(c);},45000);
}
window.addEventListener('hashchange',openFromHash);
window.addEventListener('pageshow',()=>{if(active&&$('social').open)void refresh(active);});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&active&&$('social').open)void refresh(active);});
$('social')?.addEventListener('toggle',()=>{if(active&&$('social').open)void refresh(active);});

$('social-profile-card')?.addEventListener('keydown',e=>{if(e.key==='Escape'&&active&&valid(active)){e.preventDefault();e.stopPropagation();closeProfile(active,true);}});
