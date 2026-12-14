import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../../account/staff/staff.js',import.meta.url),'utf8').replace(/^import .*;$/gm,'').replace(/\binit\(\);\s*$/,'');
function fixture(){
 const tasks=[],nodes=new Map();let confirms=0;
 const node=id=>{if(!nodes.has(id))nodes.set(id,{hidden:false,disabled:false,textContent:'',value:'pending',replaceChildren(){this.cleared=true;}});return nodes.get(id)};
 const ctx=vm.createContext({document:{getElementById:node},setTimeout:f=>tasks.push(f),confirm:()=>{confirms++;return true;}});
 vm.runInContext(source+'\nglobalThis.f={lock,authChanged,scheduleAuthorization,authorize,review,current,version:()=>authEpoch,owner:()=>uid,install:c=>{client=c},grant:id=>{uid=id;expectedId=id}};',ctx);
 return {f:ctx.f,tasks,node,confirms:()=>confirms};
}
test('logout invalidates pending staff authorization and clears private rows',async()=>{
 const {f,node}=fixture(),user={id:'staff-a',email_confirmed_at:'yes'};
 let resolveMember,memberStarted;
 const started=new Promise(resolve=>{memberStarted=resolve});
 f.install({auth:{getUser:async()=>({data:{user}})},from:()=>({select(){return this},eq(){return this},maybeSingle:()=>new Promise(r=>{resolveMember=r;memberStarted();})})});
 f.scheduleAuthorization(user.id);
 const pending=f.authorize(f.version(),user.id);await started;
 assert.equal(typeof resolveMember,'function');
 f.authChanged('SIGNED_OUT',null);
 resolveMember({data:{user_id:user.id}});await pending;
 assert.equal(f.owner(),null);assert.equal(node('panel').hidden,true);assert.equal(node('requests').cleared,true);
});
test('stale staff decision cannot run after account changes',async()=>{
 const {f,confirms,node}=fixture();f.grant('staff-a');const version=f.version();
 f.authChanged('SIGNED_IN',{user:{id:'staff-b',email_confirmed_at:'yes'}});
 await f.review({user_id:'candidate',status:'pending'},'approved','staff-a',version);
 assert.equal(confirms(),0);assert.equal(node('panel').hidden,true);
 assert.equal(f.current('staff-a',version),false);
});
test('same account token refresh does not invalidate active staff view',()=>{
 const {f,tasks}=fixture();f.grant('staff-a');const version=f.version();
 f.authChanged('TOKEN_REFRESHED',{user:{id:'staff-a',email_confirmed_at:'yes'}});
 assert.equal(f.current('staff-a',version),true);assert.equal(tasks.length,0);
});
