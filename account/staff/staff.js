import {verificationReference,verificationMessage} from '../verification-message.js?v=1';
const $=id=>document.getElementById(id);
let client,uid,page=0,epoch=0,authEpoch=0,busy=false,expectedId=null;
const limit=25;
function status(message){$('status').textContent=message}
function lock(message){epoch++;authEpoch++;uid=null;expectedId=null;busy=false;page=0;$('panel').hidden=true;$('requests').replaceChildren();$('prev').disabled=$('next').disabled=true;status(message)}
const current=(id,version)=>uid===id&&authEpoch===version&&expectedId===id;
function el(tag,text){const node=document.createElement(tag);node.textContent=text;return node}
function button(label,cls,fn){const b=el('button',label);b.type='button';b.className=cls;b.onclick=fn;return b}
function check(label){const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';l.append(i,document.createTextNode(' '+label));return {l,i}}
async function render(){if(!uid||busy)return;const request=++epoch,owner=uid,version=authEpoch;const filter=$('filter').value;$('requests').replaceChildren();$('prev').disabled=$('next').disabled=true;status('Caricamento…');const {data,error}=await client.from('mif_tiktok_verifications').select('user_id,tiktok_username,verification_code,status,created_at,reviewed_at').eq('status',filter).order('created_at',{ascending:true}).order('user_id').range(page*limit,page*limit+limit);if(request!==epoch||!current(owner,version))return;if(error||!Array.isArray(data)){status('Richieste non disponibili.');return}const rows=data.slice(0,limit);status(rows.length?'Pagina '+(page+1)+' · '+rows.length+' richieste':'Nessuna richiesta in questa pagina.');$('prev').disabled=page===0;$('next').disabled=data.length<=limit;for(const row of rows){const a=document.createElement('article');a.append(el('h2','@'+row.tiktok_username),el('p','Riferimento verifica: '+verificationReference(row.verification_code)),el('p','Messaggio previsto: '+verificationMessage(row.verification_code)),el('small','Codice precedente (solo per messaggi già ricevuti): '+row.verification_code),el('small','Ricevuta: '+new Date(row.created_at).toLocaleString('it-IT')));if(row.reviewed_at)a.append(el('p','Ultima decisione: '+new Date(row.reviewed_at).toLocaleString('it-IT')));if(row.user_id===uid){a.append(el('p','Non puoi decidere sulla tua richiesta.'));}else if(row.status==='pending'){const f=check('Ho verificato il follow effettivo.'),c=check('Ho verificato username e riferimento esatto nel messaggio privato ricevuto.');const approve=button('Approva','approve',()=>{if(f.i.checked&&c.i.checked)review(row,'approved',owner,version)});approve.disabled=true;const sync=()=>approve.disabled=!(f.i.checked&&c.i.checked);f.i.onchange=c.i.onchange=sync;a.append(f.l,c.l,approve,document.createTextNode(' '),button('Rifiuta','reject',()=>review(row,'rejected',owner,version)))}else if(row.status==='approved'){a.append(button('Revoca avatar','reject',()=>review(row,'rejected',owner,version)))}$('requests').append(a)}}
async function review(row,next,owner,version){
 if(busy||!owner||!current(owner,version)||row.user_id===owner)return;
 if(!confirm(next==='approved'?'Confermi di aver verificato il follow e la proprietà del profilo?':'Confermi il rifiuto o la revoca?'))return;
 if(!current(owner,version))return;
 busy=true;
 try{
  const verified=await client.auth.getUser();
  if(!current(owner,version))return;
  if(verified.error||verified.data?.user?.id!==owner||!verified.data.user.email_confirmed_at){lock('Sessione non più valida. Accedi nuovamente.');return;}
  const {error,data}=await client.from('mif_tiktok_verifications').update({status:next,reviewed_at:new Date().toISOString()}).eq('user_id',row.user_id).eq('status',row.status).select('status').maybeSingle();
  if(!current(owner,version))return;
  busy=false;
  if(error||!data){status('Decisione non salvata: verifica permessi, stato o eventuale username già approvato.');return;}
  await render();
 }catch{if(current(owner,version))status('Operazione non riuscita. Riprova.');}
 finally{if(current(owner,version))busy=false;}
}
async function authorize(version,hint){
 if(version!==authEpoch)return;
 try{
  const {data,error}=await client.auth.getUser();
  if(version!==authEpoch)return;
  const user=data?.user;
  if(error||!user?.email_confirmed_at||(hint&&user.id!==hint)){lock('Accedi con un account staff verificato.');return;}
  const id=user.id;
  const member=await client.from('mif_verification_staff').select('user_id').eq('user_id',id).maybeSingle();
  if(version!==authEpoch)return;
  if(member.error||member.data?.user_id!==id){lock('Accesso riservato allo staff autorizzato.');return;}
  uid=id;expectedId=id;$('panel').hidden=false;await render();
 }catch{if(version===authEpoch)lock('Servizio temporaneamente non disponibile.');}
}
function scheduleAuthorization(id=null){
 lock('Controllo autorizzazioni…');expectedId=id;const version=authEpoch;
 setTimeout(()=>void authorize(version,id),0);
}
function authChanged(event,session){
 const user=session?.user;
 if(event==='SIGNED_OUT'||event==='PASSWORD_RECOVERY'||!user?.id||!user.email_confirmed_at){lock('Accedi con un account staff verificato.');return;}
 if(user.id!==expectedId||event==='USER_UPDATED'||(!uid&&event==='INITIAL_SESSION'))scheduleAuthorization(user.id);
}
async function init(){
 try{
  if(location.origin!=='https://marvelitaliafans.it')return lock('Usa il dominio ufficiale.');
  const r=await fetch('/account/config.json',{cache:'no-store'});if(!r.ok)throw Error();
  const c=await r.json();if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(c.url)||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(c.publishableKey))throw Error();
  const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm');
  client=createClient(c.url,c.publishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  client.auth.onAuthStateChange(authChanged);
  scheduleAuthorization();
 }catch{lock('Servizio temporaneamente non disponibile.');}
}
$('refresh').onclick=()=>{if(uid&&!busy)scheduleAuthorization(uid)};
$('filter').onchange=()=>{page=0;void render()};
$('prev').onclick=()=>{if(page>0){page--;void render()}};
$('next').onclick=()=>{page++;void render()};
init();
