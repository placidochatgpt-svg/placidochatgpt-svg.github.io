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
const polar=(a,r)=>[60+Math.cos(a*Math.PI/180)*r,60+Math.sin(a*Math.PI/180)*r];
const num=n=>n.toFixed(2);
function arc(a,b,r,color,width=2){const [x,y]=polar(a,r),[u,v]=polar(b,r);return '<path d="M'+num(x)+' '+num(y)+' A'+r+' '+r+' 0 '+(b-a>180?1:0)+' 1 '+num(u)+' '+num(v)+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round"/>'}
function dots(n,r,color,offset=0){return Array.from({length:n},(_,i)=>{const [x,y]=polar(offset+i*360/n,r);return '<circle cx="'+num(x)+'" cy="'+num(y)+'" r="'+(i%3===0?1.9:1)+'" fill="'+color+'" opacity="'+(i%3===0?1:.65)+'"/>'}).join('')}
function stars(n,r,color,offset=0){return Array.from({length:n},(_,i)=>{const [x,y]=polar(offset+i*360/n,r);const s=i%2===0?3.5:2.1;return '<path d="M0 '+(-s)+' '+(s*.25)+' '+(-s*.25)+' '+s+' 0 '+(s*.25)+' '+(s*.25)+' 0 '+s+' '+(-s*.25)+' '+(s*.25)+' '+(-s)+' 0 '+(-s*.25)+' '+(-s*.25)+'Z" transform="translate('+num(x)+' '+num(y)+')" fill="'+color+'"/>'}).join('')}
function ticks(n,r,color){return Array.from({length:n},(_,i)=>{const a=i*360/n;const [x,y]=polar(a,r),[u,v]=polar(a,r+(i%3===0?4:2));return '<path d="M'+num(x)+' '+num(y)+'L'+num(u)+' '+num(v)+'" stroke="'+color+'" stroke-width="'+(i%3===0?1.6:.8)+'" stroke-linecap="round"/>'}).join('')}
const circle=(r,c,w=1,o=1)=>'<circle cx="60" cy="60" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>';
const group=(cls,body)=>'<g class="mif-fx-'+cls+'">'+body+'</g>';
export function effectMarkup(level,card=false){
 const e=effects[level];if(!e)return '';const c=e.color;let a='',b='',s='';
 switch(e.kind){
 case 'spark':s=circle(49,c,.8,.42);a=stars(8,53,c,14)+dots(12,56,'#fff6dc',7);b=arc(25,65,50,'#fff6dc',1.8)+arc(205,245,50,c,1.8);break;
 case 'electric':s=circle(49,c,1.2,.5);a=arc(8,101,51,c,3)+arc(188,281,51,'#8defff',3)+dots(8,55,'#c7f7ff');b=Array.from({length:6},(_,i)=>'<path d="M60 4l-3 5 5 1-3 5" transform="rotate('+(i*60+17)+' 60 60)" fill="none" stroke="#d7faff" stroke-width="1.7" stroke-linejoin="round"/>').join('');break;
 case 'gamma':s=circle(49,c,2,.75);a=circle(53,c,1.5,.9)+circle(57,'#bfff87',1,.6);b=arc(12,72,54,'#efffd0',2)+arc(132,192,54,c,2)+arc(252,312,54,c,2);break;
 case 'magic':s=circle(49,c,1.5,.85)+circle(56,c,.7,.5);a=ticks(24,51,'#ffc980')+Array.from({length:8},(_,i)=>'<path d="M60 4l3 3-3 3-3-3Z" fill="#ffdd9b" transform="rotate('+(i*45)+' 60 60)"/>').join('');b=stars(5,54,'#fff0bd',18);break;
 case 'dust':s=circle(49,c,.6,.35);a=arc(10,155,53,'#a178ff',3)+arc(190,335,53,'#efb8ff',2.5)+dots(22,56,'#f5dfff',5);b=stars(6,51,'#fff2ff',30);break;
 case 'glitch':s=circle(49,c,.7,.4);a=Array.from({length:9},(_,i)=>arc(i*40+3,i*40+23,51,i%2? '#bd86ff':c,2.7)).join('');b=Array.from({length:8},(_,i)=>'<path d="M56 5h8v2h-4v2h-4Z" fill="'+(i%2?'#b894ff':c)+'" opacity=".8" transform="rotate('+(i*45+12)+' 60 60)"/>').join('');break;
 case 'incursion':s=circle(49,c,1,.65);a=arc(15,138,52,c,3)+arc(195,318,52,'#ffb288',2.7);b=Array.from({length:7},(_,i)=>'<path d="M60 3l-2 4 5 2-3 5" transform="rotate('+(i*51+10)+' 60 60)" fill="none" stroke="#ffb5a8" stroke-width="1.8" stroke-linecap="round"/>').join('');break;
 case 'time':s=circle(49,c,1,.7)+circle(56,'#d7eaff',.8,.65);a=ticks(36,51,'#e1efff')+arc(0,55,49,'#fff',2);b=arc(35,90,56,'#80cfff',2)+arc(215,270,56,'#80cfff',2);break;
 case 'infinity':{const colors=['#55b8ff','#ffe55b','#ff596b','#ca7aff','#6cf29a','#ffad59'];s=circle(49,'#ffe7a1',1.8,.95)+circle(56,'#ffd36b',.8,.6);a=colors.map((v,i)=>{const [x,y]=polar(i*60,53);return arc(i*60+8,i*60+48,53,v,2.5)+'<circle cx="'+num(x)+'" cy="'+num(y)+'" r="3" fill="'+v+'" stroke="#fff4d5" stroke-width=".7"/>'}).join('');b=stars(6,57,'#fff2c4',30);break;}
 }
 const core=card?'<circle cx="60" cy="60" r="38" fill="#101825" stroke="'+c+'" stroke-opacity=".23"/><path d="M60 36 65 54 84 60 65 66 60 84 55 66 36 60 55 54Z" fill="'+c+'" opacity=".85"/><circle cx="60" cy="60" r="4" fill="#fff"/>':'';
 return '<svg class="mif-fx-svg mif-fx-'+e.kind+'" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+core+group('static',s)+group('orbit',a)+group('counter',b)+'</svg>';
}
export function paintProfileEffect(face,reward){
 if(!face)return;face.querySelectorAll('.mif-effect-layer').forEach(n=>n.remove());face.removeAttribute('data-pass-effect');face.style.removeProperty('--pass-effect');if(!reward||!effects[reward.level])return;
 face.setAttribute('data-pass-effect',String(reward.level));face.style.setProperty('--pass-effect',effects[reward.level].color);
 const layer=document.createElement('span');layer.className='mif-effect-layer';layer.setAttribute('aria-hidden','true');layer.innerHTML=effectMarkup(reward.level);face.append(layer);
}
