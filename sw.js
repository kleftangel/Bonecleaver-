// Keeps the game playable offline; fetches a newer copy whenever there is a connection.
const C = 'bonecleaver-0fa2062a', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const LIBS = [
 "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",
 "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/math/ConvexHull.js",
 "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/geometries/ConvexGeometry.js"
]; // the 3D library: fixed versions, saved once
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => Promise.all([c.addAll(FILES), ...LIBS.map(u => fetch(u, { mode: 'no-cors' }).then(r => c.put(u, r)))])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('bonecleaver-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET') return;
  if (LIBS.includes(e.request.url)) { e.respondWith(caches.match(e.request.url).then(r => r || fetch(e.request))); return; }
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./')))); });
