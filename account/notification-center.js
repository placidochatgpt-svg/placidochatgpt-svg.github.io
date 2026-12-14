import {REWARDS,OBJECTIVE_MEDALS} from './site-progression.js?v=8';
import {browserUserId} from './avatar-preview.js?v=4';
import {notificationView,unreadLabel,noticePage,NOTICE_PAGE_SIZE} from './notification-model.js?v=2';
let active=null,ui=null,timer=null;
const css="\n#mif-notification-button{position:relative;display:grid;place-items:center;flex:0 0 34px;width:34px;height:40px;padding:0!important;margin:0!important;border:0!important;border-radius:8px;background:transparent;color:#e5c998;cursor:pointer;box-shadow:none;min-height:0;min-width:0}\n#mif-notification-button:hover,#mif-notification-button:focus-visible,#mif-notification-button[aria-expanded=true]{background:#e5b86b16;outline:1px solid #e5b86b66}\n#mif-notification-button svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}\n#mif-notification-badge{position:absolute;top:2px;right:0;min-width:15px;height:15px;box-sizing:border-box;padding:0 3px;border-radius:10px;background:#d6aa66;color:#141822;font:800 9px/15px system-ui,sans-serif;text-align:center}\nnav.mif-unified-nav.mif-notice-nav:is(#site-nav,#mif-navigation,#mif-global-tva,#mif-article-nav){display:grid!important;grid-template-columns:minmax(0,1fr) 156px!important;grid-template-rows:55px!important;gap:0!important;align-items:stretch!important}\nnav.mif-unified-nav.mif-notice-nav:is(#site-nav,#mif-navigation,#mif-global-tva,#mif-article-nav)>.mif-unified-menu{grid-column:1!important;grid-row:1!important;min-width:0;width:100%;border-radius:0 0 0 11px!important}\nnav.mif-unified-nav.mif-notice-nav:is(#site-nav,#mif-navigation,#mif-global-tva,#mif-article-nav)>.mif-account-bar{grid-column:2!important;grid-row:1!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:2px!important;padding:0 4px!important;box-sizing:border-box;background:#171820;border-left:1px solid #ffffff15;border-bottom:1px solid #ffffff25;border-radius:0 0 11px 0}\nnav.mif-unified-nav.mif-notice-nav.mif-notice-only:is(#site-nav,#mif-navigation,#mif-global-tva,#mif-article-nav){grid-template-columns:minmax(0,1fr) 44px!important}\n#mif-notification-center{position:fixed;z-index:10030;top:var(--mif-notice-top,60px);right:max(10px,env(safe-area-inset-right));width:min(360px,calc(100vw - 20px));max-height:calc(100dvh - var(--mif-notice-top,60px) - 14px);box-sizing:border-box;overflow:auto;overscroll-behavior:contain;color:#f2eee7;background:#141a25;border:1px solid #e5b86b40;border-radius:13px;box-shadow:0 15px 42px #0007;font:13px/1.45 system-ui,sans-serif;padding:0;text-align:left}\n#mif-notification-center[hidden],#mif-notification-badge[hidden]{display:none!important}\n#mif-notification-center .mif-n-head{display:flex;align-items:center;gap:8px;justify-content:space-between;padding:13px 13px 9px;border-bottom:1px solid #ffffff12}\n#mif-notification-center .mif-n-title{font-size:15px;color:#f5d6a1;font-weight:800;margin:0;line-height:1.2}\n#mif-notification-center .mif-n-meta{font-size:11px;color:#aeb8c9;margin:3px 0 0}\n#mif-notification-center button{font:650 11px/1.3 system-ui,sans-serif;cursor:pointer;color:#ead6b4;background:#ffffff09;border:1px solid #ffffff1b;border-radius:7px;min-height:30px;padding:5px 8px;margin:0;box-shadow:none;min-width:0}\n#mif-notification-center button:hover,#mif-notification-center button:focus-visible,#mif-notification-center button[aria-pressed=true]{background:#e5b86b18;border-color:#e5b86b60}\n#mif-notification-center button:disabled{opacity:.5;cursor:default}\n#mif-notification-center .mif-n-close{font-size:19px;width:30px;flex:none;padding:0}\n#mif-notification-center .mif-n-tools{display:flex;align-items:center;justify-content:space-between;gap:5px;padding:9px 12px;flex-wrap:wrap}\n#mif-notification-center .mif-n-filters{display:flex;gap:4px}\n#mif-notification-center .mif-n-list{display:grid;gap:0;padding:0 8px 8px;margin:0}\n#mif-notification-center .mif-n-item{display:grid;grid-template-columns:27px minmax(0,1fr);gap:8px;padding:10px 8px;border-top:1px solid #ffffff12;border-radius:6px;min-width:0}\n#mif-notification-center .mif-n-item.is-unread{background:#e5b86b0a;border-left:2px solid #d6aa66;padding-left:6px}\n#mif-notification-center .mif-n-mark{display:grid;place-items:center;width:25px;height:25px;border-radius:7px;background:#ffffff09;color:#e5c998;font-size:13px}\n#mif-notification-center .mif-n-item strong{display:block;color:#f3e8d5;font-size:12px;line-height:1.3;margin:0 0 3px}\n#mif-notification-center .mif-n-detail{font-size:11px;color:#c1c9d7;overflow-wrap:anywhere;margin:0 0 4px}\n#mif-notification-center .mif-n-date{font-size:10px;color:#a0a9ba;display:block;margin:0 0 6px}\n#mif-notification-center .mif-n-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n#mif-notification-center a{color:#e6c58e;text-decoration:none;font-size:11px;font-weight:700}\n#mif-notification-center a:hover,#mif-notification-center a:focus-visible{text-decoration:underline}\n#mif-notification-center .mif-n-status{font-size:11px;color:#adb6c5;padding:0 13px;margin:0 0 8px}\n#mif-notification-center .mif-n-paging{display:flex;justify-content:space-between;align-items:center;padding:0 12px 12px;gap:7px}\n#mif-notification-center .mif-n-paging span{font-size:10px;color:#adb6c5}\n@media(max-width:700px){nav.mif-unified-nav.mif-notice-nav:is(#site-nav,#mif-navigation,#mif-global-tva,#mif-article-nav){grid-template-columns:minmax(0,1fr) 82px!important;grid-template-rows:48px!important}nav.mif-unified-nav.mif-notice-nav.mif-notice-only:is(#site-nav,#mif-navigation,#mif-global-tva,#mif-article-nav){grid-template-columns:minmax(0,1fr) 42px!important}nav.mif-unified-nav.mif-notice-nav:is(#site-nav,#mif-navigation,#mif-global-tva,#mif-article-nav)>.mif-account-bar{padding:0 2px!important;gap:0!important}nav.mif-unified-nav.mif-notice-nav .mif-account-entry{flex:0 0 44px;min-width:0}nav.mif-unified-nav.mif-notice-nav .mif-unified-menu .mif-unified-item{font-size:8px!important;letter-spacing:0!important;overflow-wrap:normal;padding-inline:1px!important}#mif-notification-button{width:34px;flex-basis:34px;height:40px}}\n";
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const valid=c=>active===c&&browserUserId()===c.id;
function button(label,fn,cls){const n=el('button',cls,label);n.type='button';n.addEventListener('click',fn);return n;}
function position(){if(!ui)return;const rect=ui.bell.getBoundingClientRect();ui.panel.style.setProperty('--mif-notice-top',Math.max(8,Math.round(rect.bottom+8))+'px');}
function closeCenter(focus=false){if(!ui)return;ui.panel.hidden=true;ui.bell.setAttribute('aria-expanded','false');if(focus)ui.bell.focus({preventScroll:true});}
function openCenter(){if(!ui||!active||!valid(active)||document.querySelector('dialog[open]'))return;ui.panel.hidden=false;ui.bell.setAttribute('aria-expanded','true');position();ui.close.focus({preventScroll:true});render(active);void refresh(active);}
function setFilter(filter){const c=active;if(!c||!valid(c)||c.filter===filter)return;c.filter=filter;c.page=0;c.rows=[];c.total=0;c.listLoaded=false;c.version++;render(c);void refresh(c);}
function createUI(){
 const nav=document.querySelector('nav.mif-unified-nav');if(!nav)return null;
 if(!document.getElementById('mif-notification-style')){const style=el('style');style.id='mif-notification-style';style.textContent=css;document.head.append(style);}
 let bar=nav.querySelector(':scope > .mif-account-bar'),madeBar=false;
 if(!bar){bar=el('div','mif-account-bar');nav.append(bar);madeBar=true;}
 nav.classList.add('mif-notice-nav');if(madeBar)nav.classList.add('mif-notice-only');
 const bell=button('',()=>ui.panel.hidden?openCenter():closeCenter(true));bell.id='mif-notification-button';bell.setAttribute('aria-label','Notifiche');bell.setAttribute('aria-expanded','false');bell.setAttribute('aria-controls','mif-notification-center');bell.title='Notifiche';
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d','M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4');svg.append(path);
 const badge=el('span');badge.id='mif-notification-badge';badge.hidden=true;badge.setAttribute('aria-hidden','true');bell.append(svg,badge);bar.prepend(bell);
 const panel=el('aside');panel.id='mif-notification-center';panel.hidden=true;panel.setAttribute('aria-labelledby','mif-notification-title');
 const head=el('div','mif-n-head'),heading=el('div'),title=el('h2','mif-n-title','Notifiche');title.id='mif-notification-title';
 const meta=el('p','mif-n-meta','Caricamento…');meta.setAttribute('aria-live','polite');heading.append(title,meta);
 const close=button('×',()=>closeCenter(true),'mif-n-close');close.setAttribute('aria-label','Chiudi notifiche');head.append(heading,close);
 const tools=el('div','mif-n-tools'),filters=el('div','mif-n-filters');
 const all=button('Tutte',()=>setFilter('all')),unread=button('Non lette',()=>setFilter('unread'));
 filters.append(all,unread);const markAll=button('Segna tutte come lette',()=>{if(active)void markRead(active,null);});markAll.disabled=true;tools.append(filters,markAll);
 const status=el('p','mif-n-status','');status.setAttribute('role','status');
 const list=el('div','mif-n-list');list.setAttribute('aria-label','Storico notifiche');
 const paging=el('div','mif-n-paging');
 const previous=button('Più recenti',()=>goPage(-1)),pageLabel=el('span'),next=button('Più vecchie',()=>goPage(1));paging.append(previous,pageLabel,next);
 panel.append(head,tools,status,list,paging);document.body.append(panel);
 return {nav,bar,madeBar,bell,badge,panel,meta,close,all,unread,markAll,status,list,paging,previous,next,pageLabel};
}
function goPage(delta){const c=active;if(!c||!valid(c))return;const p=noticePage(c.page+delta,c.total).page;if(p===c.page)return;c.page=p;c.rows=[];c.listLoaded=false;c.version++;render(c);void refresh(c);}
const dateText=value=>{try{return new Date(value).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'});}catch{return '';}};
function render(c){
 if(!ui||!valid(c))return;
 ui.badge.textContent=unreadLabel(c.unread);ui.badge.hidden=!ui.badge.textContent;
 ui.bell.setAttribute('aria-label',c.unread>0?'Notifiche, '+c.unread+' non lette':'Notifiche');
 if(ui.panel.hidden)return;
 ui.meta.textContent=c.loaded?(c.unread===0?'Nessuna notifica da leggere':c.unread+' non '+(c.unread===1?'letta':'lette')):'Caricamento…';
 ui.all.setAttribute('aria-pressed',String(c.filter==='all'));ui.unread.setAttribute('aria-pressed',String(c.filter==='unread'));
 ui.markAll.disabled=c.mutating||!c.unread;
 ui.status.textContent=c.error?'Centro notifiche temporaneamente non disponibile. Riprova.':c.mutating?'Salvataggio…':!c.listLoaded?'Caricamento…':'';
 ui.list.replaceChildren();
 for(const row of c.rows){
  const item=notificationView(row,REWARDS,OBJECTIVE_MEDALS);if(!item)continue;
  const article=el('article','mif-n-item'+(row.read_at?'':' is-unread')),mark=el('span','mif-n-mark',item.mark);mark.setAttribute('aria-hidden','true');
  const body=el('div'),title=el('strong','',item.title),detail=el('p','mif-n-detail',item.detail),date=el('small','mif-n-date',item.category+' · '+dateText(row.created_at));
  const actions=el('div','mif-n-actions'),link=el('a','',item.action);link.href=item.href;
  link.addEventListener('click',e=>{if(!row.read_at&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();const url=link.href;void (async()=>{await markRead(c,row.id);if(valid(c))location.assign(url);})();}});
  actions.append(link);
  if(!row.read_at){const read=button('Segna letta',()=>void markRead(c,row.id));read.disabled=c.mutating;actions.append(read);}
  body.append(title,detail,date,actions);article.append(mark,body);ui.list.append(article);
 }
 if(c.listLoaded&&!c.rows.length&&!c.error)ui.list.append(el('p','mif-n-detail',c.filter==='unread'?'Hai letto tutte le notifiche.':'Qui troverai i prossimi sblocchi e le risposte ai commenti.'));
 const page=noticePage(c.page,c.total);ui.paging.hidden=!page.previous&&!page.next;ui.previous.disabled=!page.previous||c.busy;ui.next.disabled=!page.next||c.busy;ui.pageLabel.textContent='Pagina '+(page.page+1);
}
async function refresh(c){
 if(!c||!valid(c)||document.hidden)return;
 if(c.busy||c.mutating){c.pending=true;return;}
 c.busy=true;const version=c.version;
 try{
  const synced=await c.client.rpc('mif_sync_notifications');if(synced.error)throw synced.error;
  if(!valid(c))return;
  const read=c.client.from('mif_notifications').select('id',{count:'exact',head:true}).eq('user_id',c.id).is('read_at',null);
  const showList=ui&&!ui.panel.hidden;
  let pageQuery=null;
  if(showList){
   pageQuery=c.client.from('mif_notifications').select('id,kind,value,article_id,created_at,read_at',{count:'exact'}).eq('user_id',c.id);
   if(c.filter==='unread')pageQuery=pageQuery.is('read_at',null);
   pageQuery=pageQuery.order('created_at',{ascending:false}).order('id',{ascending:false}).range(c.page*NOTICE_PAGE_SIZE,c.page*NOTICE_PAGE_SIZE+NOTICE_PAGE_SIZE-1);
  }
  const [unread,list]=await Promise.all([read,pageQuery||Promise.resolve(null)]);
  if(!valid(c)||version!==c.version)return;
  if(unread.error||!Number.isInteger(unread.count)||(list&&(list.error||!Array.isArray(list.data)||!Number.isInteger(list.count))))throw Error('Notifications unavailable');
  c.unread=unread.count;c.loaded=true;c.error=false;
  if(list){c.total=list.count;const actual=noticePage(c.page,c.total).page;if(actual!==c.page){c.page=actual;c.pending=true;}else{c.rows=list.data;c.listLoaded=true;}}
 }catch{if(valid(c)&&version===c.version)c.error=true;}
 finally{c.busy=false;if(valid(c)){render(c);if(c.pending){c.pending=false;void refresh(c);}}}
}
async function markRead(c,id){
 if(!valid(c)||c.mutating)return;
 c.mutating=true;c.version++;render(c);
 try{
  let q=c.client.from('mif_notifications').update({read_at:new Date().toISOString()}).eq('user_id',c.id).is('read_at',null);
  if(id)q=q.eq('id',id);
  const {error}=await q;if(error)throw error;
  if(valid(c)){c.error=false;if(id){const row=c.rows.find(r=>r.id===id);if(row&&!row.read_at){row.read_at=new Date().toISOString();c.unread=Math.max(0,c.unread-1);}}else{c.unread=0;c.rows.forEach(r=>{r.read_at=r.read_at||new Date().toISOString();});}if(c.filter==='unread')c.rows=c.rows.filter(r=>!r.read_at);}
 }catch{if(valid(c))c.error=true;}
 finally{c.mutating=false;if(valid(c)){render(c);void refresh(c);}}
}
function trigger(){if(active)void refresh(active);}
window.addEventListener('mif-xp-earned',trigger);
window.addEventListener('mif-social-changed',trigger);
window.addEventListener('mif-progress-local-changed',trigger);
window.addEventListener('pageshow',trigger);
window.addEventListener('resize',position);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)trigger();});
document.addEventListener('pointerdown',e=>{if(ui&&!ui.panel.hidden&&!ui.panel.contains(e.target)&&!ui.bell.contains(e.target))closeCenter();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ui&&!ui.panel.hidden){e.preventDefault();closeCenter(true);}});
export function stopNotificationCenter(){
 active=null;if(timer!==null)clearInterval(timer);timer=null;
 if(ui){ui.panel.remove();ui.bell.remove();if(ui.madeBar)ui.bar.remove();ui.nav.classList.remove('mif-notice-nav','mif-notice-only');ui=null;}
}
export function startNotificationCenter(client,user){
 if(!client||!user?.email_confirmed_at||!user.id||browserUserId()!==user.id){stopNotificationCenter();return;}
 if(active?.id===user.id&&active.client===client){trigger();return;}
 stopNotificationCenter();
 const c={client,id:user.id,filter:'all',page:0,version:0,unread:0,total:0,rows:[],loaded:false,listLoaded:false,error:false,busy:false,mutating:false,pending:false};
 active=c;ui=createUI();if(!ui){active=null;return;}
 void refresh(c);timer=setInterval(()=>refresh(c),45000);
}
