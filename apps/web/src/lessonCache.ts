// On a first visit, let the newly installed worker control the page before the
// lesson request. Otherwise a very early-opened lesson can miss offline caching.
export function lessonCacheReady():Promise<void>{
 if(!('serviceWorker' in navigator)||navigator.serviceWorker.controller)return Promise.resolve();
 return new Promise(resolve=>{
  const finish=()=>{window.clearTimeout(timer);navigator.serviceWorker.removeEventListener('controllerchange',controlled);resolve();};
  const controlled=()=>{if(navigator.serviceWorker.controller)finish();};
  const timer=window.setTimeout(finish,1500);
  navigator.serviceWorker.addEventListener('controllerchange',controlled);
  navigator.serviceWorker.ready.then(controlled).catch(finish);
 });
}
