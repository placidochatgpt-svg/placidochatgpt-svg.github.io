import {startProgressSync,stopProgressSync} from './progress-sync.js?v=1';
const entries=[...document.querySelectorAll('[data-account-entry]')];
const origin='https://marvelitaliafans.it';
const themes=new Set(['tva','arc','web','cosmic','gamma','mystic']);
let client=null,config=null,epoch=0;
function render(user=null,profile=null,verified=false){
 window.MIFProgress?.checkScope();
 const url=config?.enabled?'/account/':'/account/?test=1';
 for(const entry of entries){
  entry.href=url;
  const label=entry.querySelector('[data-account-label]'),beta=entry.querySelector('[data-account-beta]'),img=entry.querySelector('img'),svg=entry.querySelector('.mif-account-icon svg');
  if(label)label.textContent=user?'Il mio profilo':'Accedi / Registrati';
  if(beta)beta.hidden=config?.enabled===true;
  if(img){const theme=verified===true&&user?.user_metadata?.mif_tiktok_avatar_active_v1===true?'tiktok':themes.has(profile?.avatar_theme)?profile.avatar_theme:'tva';img.hidden=!user;if(user)img.src='/account/avatars/'+(theme==='tiktok'?'tiktok-community.webp':theme+'.webp');}
  if(svg)svg.toggleAttribute('hidden',!!user&&!!img);
  entry.setAttribute('aria-label',user?'Apri il tuo profilo':'Accedi o registrati');
 }
}
async function refresh(){const id=++epoch;try{const {data,error}=await client.auth.getSession();if(id!==epoch)return;if(error||!data?.session){stopProgressSync();render();return;}const auth=await client.auth.getUser();if(id!==epoch)return;if(auth.error||!auth.data?.user){stopProgressSync();render();return;}const user=auth.data.user;if(window.MIFProgress)startProgressSync(client,user);render(user);const {data:profile}=await client.from('mif_profiles').select('avatar_theme').eq('user_id',user.id).maybeSingle();const verification=await client.from('mif_tiktok_verifications').select('status').eq('user_id',user.id).maybeSingle();if(id===epoch)render(user,profile,!verification.error&&verification.data?.status==='approved');}catch{if(id===epoch)render();}}
async function init(){if(!entries.length||location.origin!==origin)return;try{const r=await fetch('/account/config.json',{cache:'no-store'});if(!r.ok)return;config=await r.json();if(!config.enabled&&!config.testEnabled)return;render();if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(config.url)||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(config.publishableKey))return;const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm');client=createClient(config.url,config.publishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});client.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT'){stopProgressSync();epoch++;render();}else if(event==='INITIAL_SESSION'||event==='SIGNED_IN'||event==='USER_UPDATED')setTimeout(refresh,0);});window.addEventListener('pageshow',refresh);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});}catch{render();}}
init();
