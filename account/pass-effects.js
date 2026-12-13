// Profile effects: fixed coordinate system, independent animation layers, safe center.
const effects={
 9:{color:'#e4c5ff',description:'Stelle dorate e violette scintillano lungo una scia inclinata.',kind:'spark'},
 17:{color:'#45caff',description:'Scariche elettriche ramificate azzurre avvolgono il medaglione.',kind:'electric'},
 27:{color:'#76f56d',description:'Onde gamma verdi e particelle pulsano verso l’esterno.',kind:'gamma'},
 37:{color:'#ffad58',description:'Un sigillo geometrico e rune dorate ruotano lentamente.',kind:'magic'},
 47:{color:'#c3a0ff',description:'Scie galattiche viola e polvere stellare ruotano su orbite inclinate.',kind:'dust'},
 67:{color:'#5af5e2',description:'Frammenti digitali ciano e magenta scorrono ai lati.',kind:'glitch'},
 77:{color:'#ff6378',description:'Frammenti rossi e crepe luminose simulano una collisione.',kind:'incursion'},
 87:{color:'#b8e3ff',description:'Un quadrante argentato e una scia temporale ruotano separatamente.',kind:'time'},
 97:{color:'#ffd36b',description:'Sei sfere energetiche colorate orbitano tra scintille dorate.',kind:'infinity'}
};
export const effectLevels=Object.keys(effects).map(Number);
export function effectDescription(level){return effects[level]?.description||''}
let serial=0;
const p=(a,r)=>[80+Math.cos(a*Math.PI/180)*r,80+Math.sin(a*Math.PI/180)*r];
const n=v=>Number(v.toFixed(2));
const repeat=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
const line=(pts,c,w=1,o=1)=>'<polyline points="'+pts.map(v=>v.map(n).join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" stroke-linecap="round" stroke-linejoin="round"/>';
const circle=(r,c,w=1,o=1)=>'<circle cx="80" cy="80" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>';
const dot=(x,y,r,c,o=1)=>'<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+r+'" fill="'+c+'" opacity="'+o+'"/>';
const star=(x,y,s,c)=>'<path d="M0 '+(-s)+' Q1 -1 '+s+' 0 Q1 1 0 '+s+' Q-1 1 '+(-s)+' 0 Q-1 -1 0 '+(-s)+'Z" transform="translate('+n(x)+' '+n(y)+')" fill="'+c+'"/>';
const ellipse=(rx,ry,a,c,w=1,o=1)=>'<ellipse cx="80" cy="80" rx="'+rx+'" ry="'+ry+'" transform="rotate('+a+' 80 80)" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>';
const arc=(a,b,r,c,w=1)=>{const [x,y]=p(a,r),[u,v]=p(b,r);return '<path d="M'+n(x)+' '+n(y)+' A'+r+' '+r+' 0 '+(b-a>180?1:0)+' 1 '+n(u)+' '+n(v)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>'};
const g=(name,body)=>'<g class="mif-vfx-'+name+'">'+body+'</g>';
const strokePath=(d,c,w=1)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
export function effectMarkup(level,card=false,desktop=false){
 const e=effects[level];if(!e)return '';const id='mif-fx-mask-'+(++serial);let back='',motion='';
 switch(e.kind){
 case 'spark':
  back=ellipse(77,43,-30,'#a896ed',1.8,.65)+ellipse(77,43,-30,'#fff2e4',.7,.9);
  motion=g('twinkle',repeat(20,i=>{const [x,y]=p(i*137.5,60+(i*11%18));return i%3===0?star(x,y,4+i%3,'#fff0d6'):dot(x,y,1+i%2*.5,'#c7a6ff',.85)}))+g('spark-drift',star(129,37,8,'#fff8db')+star(27,116,6,'#ffe9c3'));break;
 case 'electric':{
  const bolts=repeat(8,i=>{const a=i*45+9;const pts=[p(a,56),p(a-6,62),p(a+5,66),p(a-2,72),p(a+7,80)];return line(pts,'#117cff',5,.7)+line(pts,'#bdf9ff',1.7)+line([pts[2],p(a+14,72),p(a+18,77)],'#4fcaff',1.3)});
  back=arc(0,115,58,'#25cfff',3)+arc(180,295,58,'#197aff',3);
  motion=g('lightning',bolts)+g('electric-drift',repeat(5,i=>arc(i*72+8,i*72+29,61,'#ddfbff',1.8)));break;}
 case 'gamma':
  back=repeat(10,i=>{const [x,y]=p(i*36,66+i%3*3);return dot(x,y,6+i%3*2,'#62ed38',.18)})+circle(58,'#93ff55',2,.7);
  motion=g('gamma-wave',arc(-62,62,65,'#a8ff55',3.2)+arc(118,242,65,'#a8ff55',3.2)+arc(-52,52,75,'#76ed37',1.8)+arc(128,232,75,'#76ed37',1.8))+g('gamma-motes',repeat(9,i=>{const [x,y]=p(i*40,65+i%2*10);return dot(x,y,2.4,'#ceff93',.8)}));break;
 case 'magic':{
  const triangle=a=>line([p(a,76),p(a+120,76),p(a+240,76),p(a,76)],'#ffb567',1.8,.9);
  back=circle(66,'#ffb96a',1,.85)+circle(74,'#ffcf94',.8,.8);
  motion=g('runes',triangle(-90)+triangle(90)+repeat(12,i=>{const [x,y]=p(i*30,70);return '<g transform="translate('+n(x)+' '+n(y)+') rotate('+(i*30)+')">'+strokePath(i%2?'M-3 -3L3 3M3 -3L-3 3':'M-3 3V-3H3L0 0H3','#ffe1ab',1.7)+'</g>'}))+g('embers',repeat(7,i=>{const [x,y]=p(i*51.4,80);return star(x,y,2.7,'#ffdf9a')}));break;}
 case 'dust':{
  const stream=repeat(40,i=>{const t=i/40*Math.PI*2;return dot(80+77*Math.cos(t),80+49*Math.sin(t),.9+(i%5)*.45,i%3?'#b994ff':'#fff1ff',.35+i%4*.15)});
  back='<g transform="rotate(-32 80 80)">'+ellipse(77,49,0,'#8055eb',8,.2)+ellipse(77,49,0,'#b780ff',3,.5)+stream+'</g>';
  motion=g('galaxy',ellipse(77,51,37,'#a26aff',2.4,.75)+ellipse(73,48,37,'#f3c9ff',1,.85)+repeat(14,i=>{const [x,y]=p(i*137.5,60+i%5*4);return dot(x,y,1.3,'#efdcff',.8)}))+g('dust-twinkle',star(133,29,4,'#fff')+star(27,129,5,'#fff'));break;}
 case 'glitch':{
  const stripes=repeat(14,i=>{const y=24+i*8;const side=i%2;const x=side?133+i%3*3:4+i%3*3;const w=Math.min(19+i%3*3,side?163-x:27);return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+(i%3+1.5)+'" rx=".6" fill="'+(i%3?'#36e8f4':'#f268e9')+'" opacity=".85"/>'});
  back=arc(115,255,59,'#21e9f4',3)+arc(-65,75,59,'#ed62e8',3);
  motion=g('glitch-bars',stripes)+g('glitch-blocks',repeat(9,i=>{const [x,y]=p(i*40,68+i%2*8);return '<rect x="'+n(x-2)+'" y="'+n(y-2)+'" width="4" height="4" fill="none" stroke="'+(i%2?'#f268e9':'#6dffff')+'" stroke-width="1.5"/>'}));break;}
 case 'incursion':{
  back=ellipse(77,45,-32,'#ff264d',2.2,.9)+ellipse(77,45,32,'#ff735a',1.5,.8);
  const debris=repeat(10,i=>{const a=i*36+10;const [x,y]=p(a,68+i%3*4);return '<path d="M-5 -3 3 -6 6 1 -2 6Z" fill="#6d182d" stroke="#ff8390" stroke-width="1.3" transform="translate('+n(x)+' '+n(y)+') rotate('+a+')"/>'+line([p(a,56),p(a+4,62),p(a-3,67),p(a+4,74)],'#ffb1b1',1.4)});
  motion=g('debris',debris)+g('collision',arc(12,86,60,'#ff3359',3)+arc(192,266,60,'#ff6b5b',3));break;}
 case 'time':
  back=circle(65,'#82c4ff',1.6,.8)+circle(75,'#d7f0ff',.8,.7)+repeat(36,i=>line([p(i*10,66),p(i*10,i%3?70:74)],'#c6e8ff',i%3?.8:1.6));
  motion=g('clock-dial',repeat(4,i=>{const [x,y]=p(i*90-90,70);return '<text x="'+n(x)+'" y="'+n(y+2)+'" text-anchor="middle" fill="#e1f3ff" font-size="7" font-family="serif">'+['XII','III','VI','IX'][i]+'</text>'})+arc(-90,-25,59,'#e1f3ff',2.5))+g('time-orbit',ellipse(78,48,-25,'#58aaff',2,.9)+ellipse(78,48,-25,'#ccf0ff',.8));break;
 case 'infinity':{
  const colors=['#55b8ff','#ffe55b','#ff596b','#ca7aff','#6cf29a','#ffad59'];
  back=ellipse(76,49,-30,'#ffd56b',1.5,.9)+ellipse(76,49,30,'#ffe9a8',1,.7)+circle(59,'#ffda78',1.5,.75);
  motion=g('infinity-orbs',colors.map((c,i)=>{const [x,y]=p(i*60+15,70);return dot(x,y,8,c,.25)+dot(x,y,5.6,c)+star(x,y,3.8,'#fff8db')}).join(''))+g('infinity-sparks',repeat(12,i=>{const [x,y]=p(i*30,80);return star(x,y,i%3===0?3.5:1.6,'#ffe5a0')}));break;}
 }
 // A mask protects even transparent avatar images and is applied after animation.
 // IDs are unique across all previews, including the collection and profile.
 if(desktop){
  // Native SVG motion with explicit user-space pivot; no CSS transforms or animated masks.
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rotate=(dur,reverse=false)=>'<animateTransform attributeName="transform" type="rotate" from="'+(reverse?'360':'0')+' 80 80" to="'+(reverse?'0':'360')+' 80 80" dur="'+dur+'s" repeatCount="indefinite"/>';
  const pulse=(dur,values='0.65;1;0.65')=>'<animate attributeName="opacity" values="'+values+'" dur="'+dur+'s" repeatCount="indefinite"/>';
  const translate=(dur,values)=>'<animateTransform attributeName="transform" type="translate" values="'+values+'" dur="'+dur+'s" repeatCount="indefinite"/>';
  const wiggle=(dur)=>'<animateTransform attributeName="transform" type="rotate" values="-3 80 80;3 80 80;-3 80 80" dur="'+dur+'s" repeatCount="indefinite"/>';
  const anim={twinkle:pulse(4), 'spark-drift':rotate(22), lightning:pulse(2.8,'0.72;1;0.72')+wiggle(2.8),'electric-drift':rotate(9), 'gamma-wave':pulse(3.8,'1;0.45;1'),'gamma-motes':rotate(17),runes:rotate(28),embers:pulse(4.5),galaxy:rotate(19),'dust-twinkle':pulse(4),'glitch-bars':translate(4,'0 0;2 0;-2 0;0 0'),'glitch-blocks':translate(5,'0 -1;0 2;0 -1'),debris:wiggle(6),collision:rotate(11,true),'clock-dial':rotate(42),'time-orbit':rotate(19,true),'infinity-orbs':rotate(16),'infinity-sparks':pulse(3)};
  if(!reduced)motion=motion.replace(/<g class="mif-vfx-([a-z-]+)">/g,(tag,k)=>tag+(anim[k]||''));
  const shape='M-12 -12H172V172H-12Z M139 80 A59 59 0 1 0 21 80 A59 59 0 1 0 139 80Z';
  return '<svg class="mif-fx-svg mif-fx-desktop" viewBox="-12 -12 184 184" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet"><defs><clipPath id="'+id+'" clipPathUnits="userSpaceOnUse"><path d="'+shape+'" clip-rule="evenodd" fill-rule="evenodd"/></clipPath></defs><g clip-path="url(#'+id+')">'+back+motion+'</g></svg>';
 }
 const core=card?'<circle cx="80" cy="80" r="52" fill="#162031" stroke="#8290a4" stroke-width="1.5"/><circle cx="80" cy="66" r="14" fill="#8290a4"/><path d="M52 105q1-23 28-23t28 23Z" fill="#8290a4"/>':'';
 return '<svg class="mif-fx-svg mif-vfx-'+e.kind+'" viewBox="-12 -12 184 184" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet"><defs><mask id="'+id+'" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="-12" y="-12" width="184" height="184"><rect x="-12" y="-12" width="184" height="184" fill="white"/><circle cx="80" cy="80" r="55" fill="black"/></mask></defs><g mask="url(#'+id+')">'+back+motion+'</g>'+core+'</svg>';
}
function refreshDesktopEffects(){
 if(typeof matchMedia!=='function')return;
 const active=matchMedia('(min-width: 701px)').matches;
 document.querySelectorAll('[data-pass-effect] .mif-effect-desktop-layer').forEach(el=>{const level=Number(el.closest('[data-pass-effect]').getAttribute('data-pass-effect'));el.innerHTML=active?effectMarkup(level,false,true):'';});
}
if(typeof window!=='undefined'&&typeof matchMedia==='function'){
 for(const query of ['(min-width: 701px)','(prefers-reduced-motion: reduce)']){const media=matchMedia(query);if(media.addEventListener)media.addEventListener('change',refreshDesktopEffects);else if(media.addListener)media.addListener(refreshDesktopEffects);}
}
export function paintProfileEffect(face,reward){
 if(!face)return;const current=face.querySelector('.mif-effect-layer');
 if(reward&&effects[reward.level]&&current&&face.getAttribute('data-pass-effect')===String(reward.level))return;
 face.querySelectorAll('.mif-effect-layer').forEach(el=>el.remove());face.removeAttribute('data-pass-effect');face.style.removeProperty('--pass-effect');
 if(!reward||!effects[reward.level])return;
 face.setAttribute('data-pass-effect',String(reward.level));face.style.setProperty('--pass-effect',effects[reward.level].color);
 const layer=document.createElement('span');layer.className='mif-effect-layer';layer.setAttribute('aria-hidden','true');layer.innerHTML=effectMarkup(reward.level);face.append(layer);
 const desktop=document.createElement('span');desktop.className='mif-effect-desktop-layer';desktop.setAttribute('aria-hidden','true');layer.append(desktop);
 if(typeof matchMedia==='function'&&matchMedia('(min-width: 701px)').matches)desktop.innerHTML=effectMarkup(reward.level,false,true);
}
