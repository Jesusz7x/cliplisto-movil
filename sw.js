const CACHE='cliplisto-v38', home=new URL('./',self.registration.scope).href
self.oninstall=e=>e.waitUntil((async()=>{const res=await fetch(home,{cache:'reload'});if(!res.ok)throw Error('offline');await (await caches.open(CACHE)).put(home,res);await self.skipWaiting()})())
self.onactivate=e=>e.waitUntil((async()=>{await caches.delete('cliplisto-v1');await self.clients.claim()})())
self.onfetch=e=>{const url=new URL(e.request.url);if(e.request.mode!=='navigate'||![home,home+'index.html'].includes(url.origin+url.pathname))return
e.respondWith((async()=>{const cache=await caches.open(CACHE).catch(()=>null)
try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok){if(cache)await cache.put(home,r.clone()).catch(()=>{});return r}return (cache&&await cache.match(home))||r}catch{return (cache&&await cache.match(home))||new Response('Conecta el iPhone a internet y vuelve a abrir ClipListo.',{headers:{'Content-Type':'text/plain;charset=utf-8'}})}})())}
