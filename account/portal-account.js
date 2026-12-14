import {startSiteActivity,stopSiteActivity} from './site-progression.js?v=8';
import {browserUserId,readAvatar,rememberAvatar,paintNav} from './avatar-preview.js?v=4';
import {readEquipped} from './pass-cosmetics.js?v=1';
import {startProgressSync,stopProgressSync} from './progress-sync.js?v=1';
import {startProgressNotices,stopProgressNotices} from './progress-notices.js?v=5';
const entries=[...document.querySelectorAll('[data-account-entry]')];
const origin='https://marvelitaliafans.it';
const themes=new Set(['tva','arc','web','cosmic','gamma','mystic']);
let client=null,config=null,epoch=0;
function render(user=null,theme=null){
 window.MIFProgress?.checkScope();
 const url=config?.enabled?'/account/':'/account/?test=1';
 for(const entry of entries){entry.href=url;paintNav(entry,!!user,theme);const beta=entry.querySelector('[data-account-beta]');if(beta)beta.hidden=true;}
}
function preview(){const id=browserUserId();render(id?{id}:null,readAvatar(id));}
async function refresh(){const id=++epoch;try{
 const {data,error}=await client.auth.getSession();if(id!==epoch)return;
 if(error||!data?.session){stopSiteActivity();stopProgressSync();stopProgressNotices();render();return;}
 const auth=await client.auth.getUser();if(id!==epoch)return;
 if(auth.error||!auth.data?.user){stopSiteActivity();stopProgressSync();stopProgressNotices();render();return;}
 const user=auth.data.user;startSiteActivity(client,user);startProgressNotices(client,user);if(window.MIFProgress)startProgressSync(client,user);
 render(user,readAvatar(user.id));
 const [profile,verification,cosmetics]=await Promise.all([client.from('mif_profiles').select('avatar_theme').eq('user_id',user.id).maybeSingle(),client.from('mif_tiktok_verifications').select('status').eq('user_id',user.id).maybeSingle(),readEquipped(client,user.id)]);
 if(id!==epoch||browserUserId()!==user.id||profile.error||verification.error)return;
 const theme=cosmetics.avatar?'pass-'+cosmetics.avatar:verification.data?.status==='approved'&&user.user_metadata?.mif_tiktok_avatar_active_v1===true?'tiktok':themes.has(profile.data?.avatar_theme)?profile.data.avatar_theme:'tva';
 rememberAvatar(user.id,theme);render(user,theme);
 }catch{if(id===epoch)preview();}
}
async function init(){if(location.origin!==origin)return;try{const r=await fetch('/account/config.json',{cache:'no-store'});if(!r.ok)return;config=await r.json();if(!config.enabled&&!config.testEnabled)return;preview();if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(config.url)||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(config.publishableKey))return;const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm');client=createClient(config.url,config.publishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});window.MIFPortalAccountClient=client;window.dispatchEvent(new Event('mif-portal-account-ready'));client.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT'){stopSiteActivity();stopProgressSync();stopProgressNotices();epoch++;render();}else if(event==='INITIAL_SESSION'||event==='SIGNED_IN'||event==='USER_UPDATED')setTimeout(refresh,0);});window.addEventListener('pageshow',refresh);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});}catch{preview();}}
if(location.origin===origin)preview();
init();
