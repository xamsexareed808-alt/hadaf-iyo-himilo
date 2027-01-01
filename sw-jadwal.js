// Service worker for Jadwalkayga (planner) only: offline + app-like start.
// Scope is ./jadwal so it never touches the rest of the site.
const C='hh-jadwal-v14';
const CORE=['jadwal.html','firebase-jadwal.js','adkaar-xog.js','jadwal.webmanifest','logo-sm.png','logo.png','apple-touch-icon.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('hh-jadwal-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 // Page: network first (fresh updates), fall back to the saved copy when offline
 if(r.mode==='navigate'&&u.pathname.endsWith('/jadwal.html')){e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put('jadwal.html',cp))}return res}).catch(()=>caches.match('jadwal.html')));return}
 // Fonts & images: cache first, refresh in background
 if(r.mode!=='navigate'&&(u.origin===location.origin||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com')){
  e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>hit);return hit||net})))}
});
