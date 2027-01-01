// Keeps a full copy of the page on the device so it opens without a network.
// The build number changes with every update: the new copy is fetched whole in the background and used from the next opening.
const BUILD='5615f1e905',CACHE='tenet-'+BUILD;
const FILES=['./','index.html','boat.js','manifest.webmanifest','owner.webmanifest','safety.json','lib/three.min.js','lib/OrbitControls.js','lib/rubik.woff2','icons/icon-192.png','icons/icon-512.png','icons/icon-180.png','icons/favicon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('tenet-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 // service dates: the newest from the network, the kept copy when offline
 if(u.pathname.endsWith('/safety.json')){e.respondWith(caches.open(CACHE).then(c=>fetch(r).then(a=>{if(a.ok)c.put('safety.json',a.clone());return a}).catch(()=>c.match('safety.json').then(m=>m||Response.error()))));return}
 e.respondWith(caches.open(CACHE).then(c=>c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true})).then(m=>m||fetch(r)))});
