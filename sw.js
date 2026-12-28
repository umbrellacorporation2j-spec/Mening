const C='mening-v11';const F=['index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png','icon-maskable-192.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 if(url.origin!==self.location.origin)return;
 const isNav=e.request.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('/index.html');
 if(isNav){
  e.respondWith(fetch(e.request.url,{cache:'no-store',credentials:'same-origin'}).then(r=>{
   const copy=r.clone();caches.open(C).then(c=>c.put('index.html',copy));return r;
  }).catch(()=>caches.match('index.html')));
  return;
 }
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(resp=>{
  if(resp&&resp.ok){const copy=resp.clone();caches.open(C).then(c=>c.put(e.request,copy))}
  return resp;
 }).catch(()=>new Response('',{status:504}))));
});
