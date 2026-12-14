import test from 'node:test';
import assert from 'node:assert/strict';
import {SOUND_PREFERENCE_KEY,readSoundPreference,writeSoundPreference,playArenaEffect} from '../effects.js';

test('sound defaults to enabled and persists only the explicit off preference',()=>{
 const store=new Map();const read=key=>store.get(key),write=(key,value)=>store.set(key,value);
 assert.equal(SOUND_PREFERENCE_KEY,'mif-gioca-sound-v1');assert.equal(readSoundPreference(read),true);
 assert.equal(writeSoundPreference(write,false),true);assert.equal(store.get(SOUND_PREFERENCE_KEY),'off');assert.equal(readSoundPreference(read),false);
 assert.equal(writeSoundPreference(write,true),true);assert.equal(store.get(SOUND_PREFERENCE_KEY),'on');assert.equal(readSoundPreference(read),true);
});
test('unavailable storage falls back safely without breaking the Arena',()=>{
 assert.equal(readSoundPreference(()=>{throw Error('blocked')}),true);
 assert.equal(writeSoundPreference(()=>{throw Error('quota')},false),false);
});
test('sound engine is silent when disabled or asked for an unknown cue',()=>{
 assert.equal(playArenaEffect('victory',false),false);assert.equal(playArenaEffect('missing',true),false);
});
test('synthesizer schedules gentle original tones and supports a reward cue',()=>{
 const previousWindow=globalThis.window,previousDocument=globalThis.document;let instance;
 class Param{setValueAtTime(value){this.value=value;}exponentialRampToValueAtTime(value){this.value=value;}}
 class Oscillator{constructor(){this.frequency=new Param();this.type='';}connect(){}start(){}stop(){}}
 class Gain{constructor(){this.gain=new Param();}connect(){}}
 class MockAudioContext{constructor(){instance=this;this.state='running';this.currentTime=1;this.destination={};this.oscillators=[];}createOscillator(){const node=new Oscillator();this.oscillators.push(node);return node;}createGain(){return new Gain();}}
 globalThis.window={AudioContext:MockAudioContext};globalThis.document={hidden:false};
 try{
  assert.equal(playArenaEffect('correct',true),true);assert.deepEqual(instance.oscillators.map(x=>x.frequency.value),[659,880]);
  assert.equal(playArenaEffect('reward',true),true);assert.equal(instance.oscillators.length,6);
  globalThis.document.hidden=true;assert.equal(playArenaEffect('defeat',true),false);
 }finally{if(previousWindow===undefined)delete globalThis.window;else globalThis.window=previousWindow;if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument;}
});
