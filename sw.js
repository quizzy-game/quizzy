const V="quizzy-v36";
const MC="quizzy-media";
const FILES=["./","index.html","manifest.webmanifest","bank.json","icon-192.png","icon-512.png","apple-touch-icon.png"];
const MEDIA=/\.(mp4|jpe?g|png|webp|webm|mp3)(\?|$)/i;
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==MC&&k.indexOf("quizzy-")===0).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const req=e.request;
  if(req.method!=="GET")return;
  let url;try{url=new URL(req.url)}catch(_){return}
  if(url.origin!==self.location.origin)return;
  if(MEDIA.test(url.pathname)){
    e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{
      if(r&&r.ok&&r.status===200){const c=r.clone();caches.open(MC).then(ch=>ch.put(req,c)).catch(()=>{})}
      return r;
    }).catch(()=>Response.error())));
    return;
  }
  const nav=req.mode==="navigate";
  e.respondWith(fetch(req).then(r=>{
    if(r&&r.ok){const c=r.clone();caches.open(V).then(ch=>ch.put(req,c)).catch(()=>{})}
    return r;
  }).catch(()=>caches.match(req).then(hit=>hit||(nav?caches.match("index.html"):Response.error()))));
});
