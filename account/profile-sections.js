// Profile navigation only: no backend access and no persisted personal data.
const allowed=new Set(['hero-pass','community-missions','social','arena-profile','profile-editor','backup-panel']);
const signed=document.getElementById('signed-view'),nav=document.getElementById('profile-shortcuts');
if(signed&&nav){
 const links=[...nav.querySelectorAll('[data-profile-target]')];
 let pending=null;
 function fromHash(){const id=location.hash.slice(1);return allowed.has(id)?id:null;}
 function reveal(id,focus=false){
  if(!id||signed.hidden)return false;
  const panel=document.getElementById(id);
  if(!panel||panel.hidden)return false;
  panel.open=true;
  const summary=panel.querySelector(':scope > summary');
  panel.scrollIntoView({block:'start',behavior:'instant'});
  if(focus)summary?.focus({preventScroll:true});
  return true;
 }
 function sync(){
  for(const link of links){const panel=document.getElementById(link.dataset.profileTarget);link.hidden=!panel||panel.hidden;}
  if(pending&&reveal(pending))pending=null;
 }
 function onHash(){pending=fromHash();sync();}
 nav.addEventListener('click',e=>{
  const link=e.target.closest('a[data-profile-target]');
  if(!link||link.hidden||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  const id=link.dataset.profileTarget;
  if(!reveal(id,true))return;
  e.preventDefault();pending=null;
  if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
 });
 const observer=new MutationObserver(sync);
 observer.observe(signed,{attributes:true,attributeFilter:['hidden']});
 for(const id of allowed){const panel=document.getElementById(id);if(panel)observer.observe(panel,{attributes:true,attributeFilter:['hidden']});}
 window.addEventListener('hashchange',onHash);
 window.addEventListener('popstate',onHash);
 onHash();
}
