const CACHE='lyra-v5-5-cache';
const FILES=['./','./index.html','./manifest.webmanifest','./assets/lyra-cover-new.jpg',
'./assets/lyra-reading-live.png','./assets/lyra-vocabulary-live.png','./assets/lyra-writing-live.png','./assets/lyra-speaking-live.png','./assets/lyra-grammar-live.png','./assets/lyra-mix-live.png',
'./assets/lyra-reading.jpg','./assets/lyra-vocabulary.jpg','./assets/lyra-writing.jpg','./assets/lyra-speaking.jpg','./assets/lyra-grammar.jpg','./assets/lyra-mix.jpg','./assets/lyra-cover.jpg','./assets/lyra-portrait.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok&&new URL(e.request.url).origin===location.origin){let copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match('./index.html'))))});
