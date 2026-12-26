// Static offline cache. No analytics, no app data and no third-party requests.
const BASE=new URL('./',self.location.href);
const PREFIX='maslul571-pwa:'+BASE.pathname+':';
const CACHE=PREFIX+'v7-web-20261226-3-install';
const APP=new URL('index.html',BASE).href;
const FILES=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'].map(p=>new URL(p,BASE).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 // Force a clean network fetch at installation; all required resources must be present.
 await cache.addAll(FILES.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname))return;
 const relative=url.pathname.slice(BASE.pathname.length);
 if(req.mode==='navigate'&&(relative===''||relative==='index.html')){
   event.respondWith((async()=>{const cache=await caches.open(CACHE);const hit=await cache.match(APP);return hit||fetch(req);})());return;
 }
 const asset=new URL(relative,BASE).href;
 if(!FILES.includes(asset))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(asset)||fetch(req);})());
});
