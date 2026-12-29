/* Offline-Betrieb: Netz zuerst, damit neue Versionen ankommen, sonst der Zwischenspeicher.
   Bei Änderungen an der Dateiliste die Zahl in CACHE erhöhen. */
const CACHE='stadionalbum-7';
const FILES=['./','index.html','stil.css','daten.js','landkarte.js','stadien.js','modelle.js','veltins.js','zeichnen.js','druck.js','edition.js','lokal.js','ergebnisse.js','app.js','data/spiele.json','data/tabelle.json','pdf/pdf.min.js','pdf/pdf.worker.min.js','manifest.webmanifest','logo.svg','fonts/archivo.woff2','fonts/caprasimo.woff2','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('stadionalbum-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const netz=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)cache.put(e.request,r.clone());return r});
  netz.catch(()=>{});
  const da=await cache.match(e.request,{ignoreSearch:true});
  if(!da)return netz;
  return Promise.race([netz.catch(()=>da),new Promise(r=>setTimeout(()=>r(da),2000))]);
 })());
});
