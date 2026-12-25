const NAME='cliplisto-v1',urls=['./','./index.html','./app.js','./manifest.webmanifest'].map(p=>new URL(p,self.registration.scope).href);
self.oninstall=e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(urls)).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(self.clients.claim());
self.onfetch=e=>{if(e.request.method==='GET'&&urls.includes(e.request.url))e.respondWith(fetch(e.request).then(async r=>{if(r.ok)await (await caches.open(NAME)).put(e.request,r.clone());return r}).catch(async()=> (await caches.open(NAME)).match(e.request)))}