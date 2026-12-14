// Public cards contain only opt-in community data, never private account fields.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const validSocialId=id=>typeof id==='string'&&uuid.test(id);
export const validSearch=q=>typeof q==='string'&&/^[A-Za-z0-9_]{3,24}$/.test(q.trim());
const avatars=new Set(['tva','arc','web','cosmic','gamma','mystic','tiktok','pass-10','pass-20','pass-30','pass-50','pass-53','pass-70','pass-78','pass-90','pass-100']);
const relations=new Set(['none','friend','incoming','outgoing']);
const slots=['title','avatar','frame','background','effect','icon','medal'];
export function socialCard(raw){
 if(!raw||!validSocialId(raw.id)||typeof raw.username!=='string'||!/^[A-Za-z0-9_]{5,24}$/.test(raw.username))return null;
 const level=Number(raw.level),equipped={};
 for(const slot of slots){const n=Number(raw.equipped?.[slot]);if(Number.isInteger(n)&&n>=1&&n<=(slot==='medal'?106:100))equipped[slot]=n;}
 return {id:raw.id,username:raw.username,avatar:avatars.has(raw.avatar)?raw.avatar:'tva',level:Number.isInteger(level)&&level>=1&&level<=100?level:1,equipped,relation:relations.has(raw.relation)?raw.relation:'none'};
}
export function socialActions(relation){
 if(relation==='friend')return ['profile','remove','block'];
 if(relation==='incoming')return ['profile','accept','decline','block'];
 if(relation==='outgoing')return ['profile','cancel','block'];
 return ['profile','request','block'];
}
export function socialError(error){
 const m=String(error?.message||'');
 const messages={PROFILE_UNAVAILABLE:'Profilo non disponibile.',RELATION_EXISTS:'Esiste già una richiesta o un’amicizia.',INVALID_RELATION:'La richiesta è cambiata. Aggiorna la lista.',TRY_LATER:'Puoi inviare una nuova richiesta dopo 24 ore.',REQUEST_LIMIT:'Hai raggiunto il limite di 20 richieste giornaliere.',SOCIAL_LIMIT:'È stato raggiunto il limite di amici e richieste.',AUTH_REQUIRED:'Accedi con un account verificato.'};
 return Object.entries(messages).find(([key])=>m.includes(key))?.[1]||'Operazione non riuscita. Riprova.';
}
