// Only local portfolio files are cached. API responses and form submissions stay out of the cache.
const key='sy-portfolio-2026-12-v4';
const files=['./','index.html','style.css','lab.css','lab.js','sample-order.json','portfolio.js','tools.js','loop.js','loop.webp','shubham-yadav.webp','icon.svg','icon-192.png','icon-512.png','manifest.webmanifest','Shubham-Yadav-Resume.pdf','fonts/Manrope_700Bold.woff','fonts/Inter_400Regular.woff','fonts/Inter_700Bold.woff','fonts/DMMono_400Regular.woff'];
const assets=new Set(files.map(f=>new URL(f,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(id=>id.startsWith('sy-portfolio-')&&id!==key).map(id=>caches.delete(id)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!assets.has(e.request.url))return;
  e.respondWith(fetch(e.request).then(async response=>{
    if(response.ok&&!response.redirected){
      const cache=await caches.open(key);
      await cache.put(e.request,response.clone()).catch(()=>{});
    }
    return response;
  }).catch(()=>caches.match(e.request)));
});
