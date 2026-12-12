const CACHE='makers-eduverse-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['/','/icon.svg','/manifest.webmanifest'])));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('makers-eduverse-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==location.origin)return;
 const publicStudio=url.pathname==='/api/studio/catalogue'&&!url.search;
 const publicLesson=url.pathname==='/api/subjects'||url.pathname==='/api/lessons'||url.pathname.startsWith('/api/lessons/');
 const api=url.pathname.startsWith('/api/');
 if(api&&!publicLesson&&!publicStudio)return;
 const cacheable=url.pathname.startsWith('/assets/')||url.pathname==='/'||publicLesson||publicStudio;
 event.respondWith((async()=>{
  let response;
  try{response=await fetch(request);}
  catch{
   const cache=await caches.open(CACHE);
   const saved=await cache.match(request)||(request.mode==='navigate'?await cache.match('/'):null);
   if(saved)return saved;
   if(api)return Response.json({error:'This material is unavailable offline. Visit it while online to keep a copy.'},{status:503});
   return new Response('Unavailable offline',{status:503});
  }
  if(response.ok&&cacheable){
   try{const cache=await caches.open(CACHE);await cache.put(request,response.clone());}
   catch{/* A storage failure should not prevent reading the online response. */}
  }
  return response;
 })());
});
