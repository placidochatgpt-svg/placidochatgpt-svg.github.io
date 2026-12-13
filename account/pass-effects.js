// Animated cosmetic effects. Geometry is confined to the outer avatar perimeter.
const effects={
 9:{color:'#e4c5ff',description:'Piccole scintille stellari orbitano lungo il bordo.',kind:'spark'},
 17:{color:'#45caff',description:'Due scie elettriche azzurre scorrono attorno al medaglione.',kind:'electric'},
 27:{color:'#76f56d',description:'Onde concentriche di energia gamma si espandono lentamente.',kind:'gamma'},
 37:{color:'#ffad58',description:'Rune dorate e scintille mistiche ruotano in direzioni opposte.',kind:'magic'},
 47:{color:'#c3a0ff',description:'Una nebulosa viola e granelli luminosi disegnano un’orbita stellare.',kind:'dust'},
 67:{color:'#5af5e2',description:'Segmenti turchesi e riflessi viola creano un glitch dimensionale controllato.',kind:'glitch'},
 77:{color:'#ff6378',description:'Fratture rosse e archi in collisione circondano il profilo.',kind:'incursion'},
 87:{color:'#b8e3ff',description:'Due anelli temporali e tacche argentate scorrono a velocità diverse.',kind:'time'},
 97:{color:'#ffd36b',description:'Sei energie colorate orbitano in un’aura dorata leggendaria.',kind:'infinity'}
};
export const effectLevels=Object.keys(effects).map(Number);
export function effectDescription(level){return effects[level]?.description||''}
// Each effect uses a different silhouette, geometry and motion vocabulary.
const point=(a,r)=>[80+Math.cos(a*Math.PI/180)*r,80+Math.sin(a*Math.PI/180)*r];
const f=n=>Number(n.toFixed(2));
const line=(pts,c,w=1,o=1)=>'<polyline points="'+pts.map(p=>p.map(f).join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" stroke-linecap="round" stroke-linejoin="round"/>';
const ring=(r,c,w=1,o=1)=>'<circle cx="80" cy="80" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>';
const orb=(x,y,r,c,o=1)=>'<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+r+'" fill="'+c+'" opacity="'+o+'"/>';
const group=(name,body)=>'<g class="mif-vfx-'+name+'">'+body+'</g>';
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const star=(x,y,s,c)=>'<path d="M0 '+(-s)+' Q1 -1 '+s+' 0 Q1 1 0 '+s+' Q-1 1 '+(-s)+' 0 Q-1 -1 0 '+(-s)+'Z" transform="translate('+f(x)+' '+f(y)+')" fill="'+c+'"/>';
const ellipse=(rx,ry,angle,c,w=1,o=1)=>'<ellipse cx="80" cy="80" rx="'+rx+'" ry="'+ry+'" transform="rotate('+angle+' 80 80)" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>';
const arc=(a,b,r,c,w=1)=>{const [x,y]=point(a,r),[u,v]=point(b,r);return '<path d="M'+f(x)+' '+f(y)+' A'+r+' '+r+' 0 '+(b-a>180?1:0)+' 1 '+f(u)+' '+f(v)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>'};
const path=(d,c,w=1,o=1)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" stroke-linecap="round" stroke-linejoin="round"/>';
export function effectMarkup(level,card=false){
 const e=effects[level];if(!e)return '';let back='',motion='';
 switch(e.kind){
 case 'spark':
  back=ellipse(77,32,-27,'#b4a1f2',1,.5)+ellipse(77,32,-27,'#fff2e4',.5,.9);
  motion=group('twinkle',list(16,i=>{const [x,y]=point(i*137.5,59+(i*11%18));return i%3===0?star(x,y,5+i%3,'#fff0d6'):orb(x,y,1+i%2*.5,'#c7a6ff',.8)}))+group('spark-drift',star(129,37,8,'#fff8db')+star(27,116,6,'#ffe9c3'));break;
 case 'electric':{
  const bolts=list(9,i=>{const a=i*40+9;const pts=[point(a,54),point(a-5,61),point(a+5,64),point(a-2,70),point(a+6,77)];return line(pts,'#117cff',5,.7)+line(pts,'#a8f7ff',1.8)+line([pts[2],point(a+13,72),point(a+17,74)],'#4fcaff',1.2)});
  back=arc(0,115,55,'#25cfff',3)+arc(180,295,55,'#197aff',3);
  motion=group('lightning',bolts)+group('electric-drift',list(5,i=>arc(i*72+8,i*72+29,59,'#ddfbff',1.6)));break;}
 case 'gamma':
  back=list(11,i=>{const [x,y]=point(i*32.7,62+i%3*3);return orb(x,y,7+i%3*2,'#62ed38',.12)})+ring(57,'#93ff55',2,.65);
  motion=group('gamma-wave',arc(-62,62,64,'#a8ff55',3)+arc(118,242,64,'#a8ff55',3)+arc(-52,52,73,'#76ed37',1.7)+arc(128,232,73,'#76ed37',1.7))+group('gamma-motes',list(9,i=>{const [x,y]=point(i*40,65+i%2*9);return orb(x,y,2.2,'#ceff93',.8)}));break;
 case 'magic':{
  const triangle=(a)=>line([point(a,75),point(a+120,75),point(a+240,75),point(a,75)],'#ffb567',1.5,.85);
  back=ring(68,'#ffb96a',1,.85)+ring(73,'#ffcf94',.65,.8);
  motion=group('runes',triangle(-90)+triangle(90)+list(12,i=>{const [x,y]=point(i*30,69);return '<g transform="translate('+f(x)+' '+f(y)+') rotate('+(i*30)+')">'+path(i%2?'M-3 -3L3 3M3 -3L-3 3':'M-3 3V-3H3L0 0H3','#ffe1ab',1.4)+'</g>'}))+group('embers',list(7,i=>{const [x,y]=point(i*51.4,77);return star(x,y,2.7,'#ffdf9a')}));break;}
 case 'dust':{
  const stream=list(38,i=>{const t=i/37*Math.PI*2;const x=80+74*Math.cos(t),y=80+34*Math.sin(t);return orb(x,y,.8+(i%5)*.45,i%3?'#b994ff':'#fff1ff',.35+i%4*.15)});
  back='<g transform="rotate(-32 80 80)">'+ellipse(75,35,0,'#8055eb',8,.2)+ellipse(75,35,0,'#b780ff',3,.5)+stream+'</g>';
  motion=group('galaxy',ellipse(77,42,37,'#a26aff',2,.7)+ellipse(72,39,37,'#f3c9ff',.9,.85)+list(14,i=>{const [x,y]=point(i*137.5,60+i%5*4);return orb(x,y,1.3,'#efdcff',.8)}))+group('dust-twinkle',star(133,29,4,'#fff')+star(27,129,5,'#fff'));break;}
 case 'glitch':{
  const stripes=list(16,i=>{const y=20+i*8;const side=i%2;const x=side?112+(i*7%14):4+(i*11%18);const w=12+i%4*5;return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+(i%3+1)+'" fill="'+(i%3?'#36e8f4':'#f268e9')+'" opacity=".85"/>'});
  back=arc(115,255,59,'#21e9f4',3)+arc(-65,75,59,'#ed62e8',3);
  motion=group('glitch-bars',stripes)+group('glitch-blocks',list(9,i=>{const [x,y]=point(i*40,68+i%2*8);return '<rect x="'+f(x-2)+'" y="'+f(y-2)+'" width="4" height="4" fill="none" stroke="'+(i%2?'#f268e9':'#6dffff')+'" stroke-width="1.5"/>'}));break;}
 case 'incursion':{
  back=ellipse(77,30,-32,'#ff264d',2.2,.9)+ellipse(77,30,32,'#ff735a',1.5,.8);
  const debris=list(10,i=>{const a=i*36+10;const [x,y]=point(a,68+i%3*4);return '<path d="M-5 -3 3 -6 6 1 -2 6Z" fill="#6d182d" stroke="#ff8390" stroke-width="1.3" transform="translate('+f(x)+' '+f(y)+') rotate('+a+')"/>'+line([point(a,55),point(a+4,62),point(a-3,67),point(a+4,74)],'#ffb1b1',1.4)});
  motion=group('debris',debris)+group('collision',arc(12,86,60,'#ff3359',3)+arc(192,266,60,'#ff6b5b',3));break;}
 case 'time':
  back=ring(65,'#82c4ff',1.6,.8)+ring(73,'#d7f0ff',.8,.7)+list(36,i=>line([point(i*10,66),point(i*10,i%3?69:72)],'#c6e8ff',i%3?.8:1.6));
  motion=group('clock-dial',list(4,i=>{const [x,y]=point(i*90-90,64);return '<text x="'+f(x)+'" y="'+f(y+2)+'" text-anchor="middle" fill="#e1f3ff" font-size="7" font-family="serif">'+['XII','III','VI','IX'][i]+'</text>'})+arc(-90,-25,59,'#e1f3ff',2.5))+group('time-orbit',ellipse(76,29,-25,'#58aaff',2,.9)+ellipse(76,29,-25,'#ccf0ff',.6));break;
 case 'infinity':{
  const colors=['#55b8ff','#ffe55b','#ff596b','#ca7aff','#6cf29a','#ffad59'];
  back=ellipse(75,37,-30,'#ffd56b',1.5,.9)+ellipse(75,37,30,'#ffe9a8',1,.7)+ring(59,'#ffda78',1.5,.75);
  motion=group('infinity-orbs',colors.map((c,i)=>{const [x,y]=point(i*60+15,69);return orb(x,y,8,c,.2)+orb(x,y,5.4,c)+star(x,y,3.8,'#fff8db')}).join(''))+group('infinity-sparks',list(12,i=>{const [x,y]=point(i*30,76);return star(x,y,i%3===0?3.5:1.6,'#ffe5a0')}));break;}
 }
 const core=card?'<circle cx="80" cy="80" r="52" fill="#121a28" stroke="#526071" stroke-width="1.5"/><path d="M80 53 99 64 96 92 80 105 64 92 61 64Z" fill="#46546a" stroke="#8595ae"/><path d="M65 70 80 76 95 70 91 82 80 87 69 82Z" fill="#111a28" stroke="#b3c4d9" stroke-width=".8"/>':'';
 return '<svg class="mif-fx-svg mif-vfx-'+e.kind+'" viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+back+motion+core+'</svg>';
}
export function paintProfileEffect(face,reward){
 if(!face)return;face.querySelectorAll('.mif-effect-layer').forEach(n=>n.remove());face.removeAttribute('data-pass-effect');face.style.removeProperty('--pass-effect');if(!reward||!effects[reward.level])return;
 face.setAttribute('data-pass-effect',String(reward.level));face.style.setProperty('--pass-effect',effects[reward.level].color);
 const layer=document.createElement('span');layer.className='mif-effect-layer';layer.setAttribute('aria-hidden','true');layer.innerHTML=effectMarkup(reward.level);face.append(layer);
}
