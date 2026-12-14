// Small scheduling and rendering helpers, independent of DOM and network.
export function createSingleFlight(task){
 let pending=null,queued=false;
 return function run(){
  if(pending){queued=true;return pending;}
  pending=Promise.resolve().then(async()=>{
   try{do{queued=false;await task();}while(queued);}
   finally{pending=null;}
  });
  return pending;
 };
}
export function createRenderGuard(){
 let previous;
 return value=>{
  const key=JSON.stringify(value);
  if(key===previous)return false;
  previous=key;return true;
 };
}
export function validPreference(value,allowed,fallback){
 return allowed.includes(value)?value:fallback;
}
export function secondsUntilChange(deadline,now){
 const left=Math.max(0,deadline-now);
 if(left===0)return 0;
 return Math.min(1000,Math.max(1,Math.ceil(left%1000||1000)));
}
