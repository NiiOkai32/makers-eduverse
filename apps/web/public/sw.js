const ROOT=new URL(self.registration.scope);
const CACHE='makers-eduverse-v1:'+ROOT.pathname;
const PRECACHE=['','icon.svg','manifest.webmanifest'];

self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(PRECACHE.map(path=>new URL(path,ROOT)))));
 self.skipWaiting();
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>{
  if(key===CACHE||!key.startsWith('makers-eduverse-'))return false;
  return key.endsWith(':'+ROOT.pathname)||(ROOT.pathname==='/'&&/^makers-eduverse-(?:v1|[a-f0-9]{12})$/.test(key));
 }).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 const path=url.pathname.slice(ROOT.pathname.length);
 const api=path.startsWith('api/');
 const publicApi=['api/subjects','api/lessons','api/studio/catalogue','api/search/catalogue'].includes(path)||/^api\/lessons\/[-a-z0-9]+$/i.test(path);
 const publicData=/^public-data\/(?:index|\d+)\.json$/.test(path);
 const shell=request.mode==='navigate'||path.startsWith('assets/')||['icon.svg','manifest.webmanifest'].includes(path);
 if((api&&!publicApi)||(!shell&&!publicApi&&!publicData))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const response=await fetch(request);
   if(response.ok){
    try{await cache.put(request,response.clone())}catch{/* Read the online response if storage is full. */}
   }
   return response;
  }catch{
   const saved=await cache.match(request)||(request.mode==='navigate'?await cache.match(ROOT.href):null);
   if(saved)return saved;
   if(api||publicData)return Response.json({error:'This material is unavailable offline. Visit it online first.'},{status:503});
   return new Response('Unavailable offline',{status:503});
  }
 })());
});
