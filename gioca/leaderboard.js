// Online rankings are deferred until server-authoritative match verification is staged.
import {SINGLEPLAYER_IDS} from './missions.js';
import {DIFFICULTY} from './balance.js';
import {BONUS_MODES} from './rewards.js';
const labels={blitz:'Blitz',master:'Master',expert:'Esperto',pro:'Pro',legendary:'Leggendaria',marathon:'Maratona'};
export function boardModes(id){
 if(!SINGLEPLAYER_IDS.includes(id))return [];
 return [{value:'',label:'Modalità base',level:0},...Object.entries(BONUS_MODES).filter(([,m])=>m.id===id).map(([level,m])=>({value:m.variant,label:labels[m.variant]||m.variant,level:Number(level)}))];
}
export function boardCategories(id,variant){
 return id==='quiz'&&!variant?[{value:'all',label:'Misto'},{value:'film',label:'Film'},{value:'comics',label:'Fumetti'}]:[{value:'all',label:'Misto'}];
}
export function boardPartition(id,variant='',tier='normal',category='all'){
 if(!boardModes(id).some(m=>m.value===variant)||!Object.hasOwn(DIFFICULTY,tier)||!boardCategories(id,variant).some(c=>c.value===category))return null;
 return {id,variant,tier,category,key:[id,variant||'base',tier,category].join(':')};
}
