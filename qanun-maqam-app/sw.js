// Garde l'app disponible hors ligne. Changez VERSION à chaque mise à jour des pages.
const VERSION="qanun-v1";
const FILES=["./","index.html","qanun.html","maqam.html","manifest.webmanifest",
  "icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  const req=e.request;if(req.method!=="GET")return;
  const url=new URL(req.url);
  // Pages et fichiers de l'app : réseau d'abord (pour recevoir les mises à jour), sinon la copie hors ligne.
  if(url.origin===location.origin){
    e.respondWith(fetch(req).then(r=>{const c=r.clone();caches.open(VERSION).then(k=>k.put(req,c));return r;})
      .catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match("./"))));
    return;}
  // Polices Google : copie gardée après le premier chargement.
  if(url.hostname.endsWith("fonts.googleapis.com")||url.hostname.endsWith("fonts.gstatic.com")){
    e.respondWith(caches.match(req).then(r=>r||fetch(req).then(n=>{const c=n.clone();caches.open(VERSION).then(k=>k.put(req,c));return n;})));}
});
