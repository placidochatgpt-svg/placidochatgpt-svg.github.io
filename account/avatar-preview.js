// Visual-only cache, scoped to the current account. Never used as proof of entitlement.
const passAvatars=new Set(["pass-10","pass-20","pass-30","pass-50","pass-53","pass-70","pass-78","pass-90","pass-100"]);
const themes=new Set(['tva','arc','web','cosmic','gamma','mystic','tiktok',...passAvatars]);
const sessionKey='sb-guxonnjrnavumagsgbcr-auth-token';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function browserUserId(){try{const id=JSON.parse(localStorage.getItem(sessionKey)||'null')?.user?.id;return typeof id==='string'&&uuid.test(id)?id:null}catch{return null}}
const cacheKey=id=>'mif-avatar-preview-v1::'+id;
export function readAvatar(id){try{if(!id||browserUserId()!==id)return null;const t=localStorage.getItem(cacheKey(id));return themes.has(t)?t:null}catch{return null}}
export function rememberAvatar(id,theme){try{if(id&&browserUserId()===id&&themes.has(theme))localStorage.setItem(cacheKey(id),theme)}catch{}}
export function avatarUrl(theme){return themes.has(theme)?'/account/avatars/'+(theme==='tiktok'?'tiktok-community.webp':passAvatars.has(theme)?theme+'.svg':theme+'.webp'):null}
export function paintAvatar(img,theme){if(!img)return;const url=avatarUrl(theme);if(!url){img.hidden=true;img.removeAttribute('src');return}if(img.getAttribute('src')!==url)img.src=url;img.hidden=false}
export function paintNav(entry,signed,theme){if(!entry)return;const label=entry.querySelector('[data-account-label]'),img=entry.querySelector('img'),svg=entry.querySelector('.mif-account-icon svg');if(label)label.textContent=signed?'Profilo':'Accedi';paintAvatar(img,signed?theme:null);if(svg)svg.toggleAttribute('hidden',!!signed);entry.classList.toggle('mif-avatar-loading',!!signed&&!avatarUrl(theme));entry.setAttribute('aria-label',signed?'Apri il tuo profilo':'Accedi o registrati')}
