// Only the public welcome shell and icons are cached. Never cache account API calls,
// credential submissions, status responses, remote origin pages or user records.
const CACHE='ct-customer-portal-r091';
const PUBLIC=['/','/manifest.webmanifest','/icon-180.png','/icon-192.png','/icon-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(PUBLIC.map(path=>new Request(path,{cache:'reload',credentials:'omit'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('ct-customer-portal-')&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin)return;
  if(req.mode==='navigate'&&url.pathname==='/'){
    event.respondWith(fetch(req).then(async res=>{
      if(!res.ok)throw new Error('unavailable');
      // Always cache only the canonical public shell, not URLs carrying query params.
      if(!url.search){const cache=await caches.open(CACHE);await cache.put('/',res.clone());}
      return res;
    }).catch(async()=>await caches.match('/',{cacheName:CACHE})||Response.error()));
    return;
  }
  if(!url.search&&PUBLIC.includes(url.pathname)&&url.pathname!=='/')event.respondWith(fetch(req).catch(async()=>await caches.match(url.pathname,{cacheName:CACHE})||Response.error()));
});
