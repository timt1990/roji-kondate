const CACHE = 'roji-kondate-v6';
const ASSETS = ['./','./index.html','./manifest.webmanifest','./apple-touch-icon.png','./icon-192.png','./icon-512.png','./recipes/index.json'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for (const key of await caches.keys()) {
      if (key.startsWith('roji-kondate-') && key!==CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const r=event.request;
  if (r.method!=='GET' || !r.url.startsWith(self.registration.scope)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try {
      const response=await fetch(r,{cache:'no-cache'});
      if (response.ok) await cache.put(r,response.clone());
      return response;
    } catch (error) {
      const fallback=await cache.match(r) || (r.mode==='navigate' && await cache.match('./'));
      if (fallback) return fallback;
      throw error;
    }
  })());
});
