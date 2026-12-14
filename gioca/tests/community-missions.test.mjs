import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {missionStatus,missionDescription,missionPeriod,missionState} from '../../account/mission-model.js';
import {notificationView} from '../../account/notification-model.js';
const daily={key:'daily',kind:'daily',title:'Agente in missione',start:'2026-12-14',end:'2026-12-15',target:3,progress:2,xp:10,claimed:false,active:true};
const weekly={key:'weekly',kind:'weekly',title:'Guardiano della settimana',start:'2026-12-14',end:'2026-12-21',target:4,progress:4,xp:30,claimed:true,active:true};
const event={key:'multiverse-2026-12',kind:'event',title:'Operazione Multiverso',start:'2026-12-14',end:'2027-01-01',target:5,progress:1,xp:50,claimed:false,active:true};
test('mission status retains the three valid objectives and bounded progress',()=>{
 const status=missionStatus({total_xp:30,awarded:30,missions:[daily,weekly,event]});
 assert.equal(status.totalXP,30);assert.equal(status.awarded,30);assert.equal(status.missions.length,3);
 assert.match(missionDescription(daily),/6 minuti/);assert.match(missionDescription(weekly),/4 giorni/);assert.match(missionDescription(event),/5 giorni/);
 assert.equal(missionState(weekly),'Premio accreditato');
 assert.equal(missionState({...daily,progress:3}),'Completata · accredito in corso');
 assert.equal(missionState({...event,active:false}),'Terminata');
});
test('bad totals, invalid dates and impossible progress are rejected',()=>{
 for(const bad of [{total_xp:-10,missions:[]},{total_xp:5,missions:[]},{total_xp:0,missions:null}])assert.throws(()=>missionStatus(bad));
 const status=missionStatus({total_xp:0,missions:[{...daily,progress:4},{...daily,xp:90},{...event,start:'2026-02-31'},{...weekly,key:'custom'},daily]});
 assert.deepEqual(status.missions,[daily]);
});
test('event period displays the last included day, not the exclusive end date',()=>{
 assert.match(missionPeriod(event),/31 dic 2026/);assert.doesNotMatch(missionPeriod(event),/2027/);
});
test('mission notices link to the profile panel and only display valid XP',()=>{
 assert.equal(notificationView({kind:'mission',value:50}).href,'/account/#community-missions');
 for(const value of [0,5,101,-10,null])assert.equal(notificationView({kind:'mission',value}),null);
});
test('server mission XP participates in Pass arithmetic without granting local game results',()=>{
 const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
 const xp=read('../../account/site-progression.js');
 assert.match(xp,/rpc\('mif_community_missions',\{p_claim:true\}\)/);
 assert.match(xp,/rpc\('mif_community_missions',\{p_claim:false\}\)/);
 assert.match(xp,/\+missions\.totalXP/);
 assert.ok(!read('../games.js').includes('mif_community_missions'));
 assert.match(read('../../account/account.js'),/renderCommunityMissions\(state\.missions\)/);
});
