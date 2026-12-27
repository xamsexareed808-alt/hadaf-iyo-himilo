// Horumarkayga: service worker.
// 1) Internet la'aan: bogga Horumarkayga iyo faylashiisa waa la kaydiyaa (marka internet jiro, mar walba kan cusub ayaa la qaataa).
// 2) Xasuusinta: ogeysiisyada taleefanka (Firebase Cloud Messaging) halkan ayaa lagu muujiyaa.
const C = 'hz-v2';
const SHELL = ['horumarka.html', 'firebase-jadwal.js', 'firebase-xasuusin.js', 'kulamada.js', 'logo-sm.png', 'icon-192.png', 'apple-touch-icon.png', 'horumarka.webmanifest'];
const FONTS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => 0)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hz-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

function isShell(url) {
  if (url.origin !== self.location.origin) return false;
  const base = new URL('./', self.location).pathname;
  if (!url.pathname.startsWith(base)) return false;
  return SHELL.includes(url.pathname.slice(base.length));
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (isShell(url)) {
    // Shabakad marka hore; haddii internet la'aan tahay, kaydka
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(url.pathname, cp)); }
      return res;
    }).catch(() => caches.match(url.pathname).then(r => r || caches.match(req, { ignoreSearch: true })).then(r => r || Response.error())));
  } else if (FONTS.test(req.url)) {
    e.respondWith(caches.match(req).then(hit => {
      const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(C).then(c => c.put(req, cp)); } return res; }).catch(() => hit);
      return hit || net;
    }));
  }
});

self.addEventListener('push', e => {
  let p = {};
  try { p = e.data ? e.data.json() : {}; } catch (x) { p = { data: { body: e.data && e.data.text() } }; }
  const d = p.data || p.notification || p;
  const link = d.link || new URL('horumarka.html', self.location).href;
  e.waitUntil(self.registration.showNotification(d.title || 'Horumarkayga', {
    body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'tijaabo', renotify: true, data: { link }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const link = (e.notification.data && e.notification.data.link) || 'horumarka.html';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws.find(x => x.url.includes('horumarka'));
    if (w) return w.focus();
    return self.clients.openWindow(link);
  }));
});
