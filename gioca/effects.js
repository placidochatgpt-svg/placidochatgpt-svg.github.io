// Original, lightweight synthesized Arena sound cues. No external audio assets.
export const SOUND_PREFERENCE_KEY='mif-gioca-sound-v1';
const PATTERNS=Object.freeze({
 correct:[[659,0,.105],[880,.095,.13]],
 incorrect:[[277,0,.11],[207,.09,.14]],
 victory:[[523,0,.12],[659,.105,.12],[784,.21,.17]],
 defeat:[[392,0,.14],[311,.12,.14],[233,.24,.18]],
 draw:[[392,0,.13],[440,.15,.13]],
 reward:[[659,0,.11],[784,.095,.11],[988,.19,.12],[1175,.285,.18]]
});
let audioContext=null;
export function readSoundPreference(read){
 try{return read(SOUND_PREFERENCE_KEY)!=='off';}catch{return true;}
}
export function writeSoundPreference(write,enabled){
 try{write(SOUND_PREFERENCE_KEY,enabled?'on':'off');return true;}catch{return false;}
}
export function playArenaEffect(kind,enabled=true){
 if(!enabled||typeof window==='undefined'||typeof document!=='undefined'&&document.hidden)return false;
 const notes=PATTERNS[kind];if(!notes)return false;
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;
 if(typeof AudioContextClass!=='function')return false;
 try{
  if(!audioContext||audioContext.state==='closed')audioContext=new AudioContextClass();
  const audio=audioContext;
  const schedule=()=>{
   if(audio.state==='closed')return;
   const start=audio.currentTime+.02;
   for(const [frequency,offset,duration] of notes){
    const at=start+offset,oscillator=audio.createOscillator(),gain=audio.createGain();
    oscillator.type='sine';oscillator.frequency.setValueAtTime(frequency,at);
    gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.028,at+.012);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    oscillator.connect(gain);gain.connect(audio.destination);oscillator.start(at);oscillator.stop(at+duration+.02);
   }
  };
  if(audio.state==='suspended')void audio.resume().then(schedule).catch(()=>{});else schedule();
  return true;
 }catch{return false;}
}
