'use strict';
// Only public, static assets are cached. Never intercept Firebase data/auth requests.
const CACHE = 'smartlab-team-public-v1';
const SCOPE = self.registration.scope;
const asset = name => new URL(name, SCOPE).href;
const publicFiles = ['offline.html','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache=await caches.open(CACHE);
    await cache.addAll(publicFiles.map(asset));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for(const key of await caches.keys()){
      if(key.startsWith('smartlab-team-public-') && key!==CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event => {
  const request=event.request;
  if(request.method!=='GET' || !request.url.startsWith(SCOPE)) return;
  if(request.mode==='navigate'){
    // Always load current HTML online; no authenticated screens are stored here.
    event.respondWith(fetch(request).catch(async () => {
      const cache=await caches.open(CACHE);
      return (await cache.match(asset('offline.html'))) || new Response('SmartLab cần kết nối Internet.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
    }));
  } else if(publicFiles.some(name=>request.url===asset(name))){
    event.respondWith(fetch(request).catch(async()=> (await caches.match(request))||Response.error()));
  }
});
