const CACHE='sff-bakery-v43-delivery-brand-responsive-pwa-r1';
const BASE=new URL('./',self.location.href);
const INDEX=new URL('./index.html',BASE).href;
const ASSETS=['./index.html','./manifest.webmanifest','./icon-192.png?v=43','./icon-512.png?v=43','./icon-maskable-512.png?v=43'].map(p=>new URL(p,BASE).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith('sff-bakery-v')&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==BASE.origin)return;
 if(r.mode==='navigate'&&(u.pathname===BASE.pathname||u.pathname===new URL(INDEX).pathname)){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   try{
    const response=await fetch(new Request(r,{cache:'no-cache'}));
    if(response.ok){await cache.put(INDEX,response.clone());return response}
    return (await cache.match(INDEX))||response;
   }catch(e){return (await cache.match(INDEX))||new Response('Offline: open SFF BAKERY online once before using offline.',{status:503,headers:{'Content-Type':'text/plain'}})}
  })());return;
 }
 if(ASSETS.includes(u.href))event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  return (await cache.match(r))||fetch(r);
 })());
});
