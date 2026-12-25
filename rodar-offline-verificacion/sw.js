const CACHE='rodar-prueba-aislada-v2', MARK=new URL('simular-sin-red',self.registration.scope).href;
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e=>{if(e.request.method!=='GET')return;e.respondWith((async()=>{const c=await caches.open(CACHE),mode=await c.match(MARK);if(mode){const hit=await c.match(e.request,{ignoreSearch:true});return hit||Response.error()}return fetch(e.request)})())});
