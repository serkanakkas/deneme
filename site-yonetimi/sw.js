/* Çevrimdışı çalışma için basit önbellek: önce ağ, olmazsa önbellek */
const ONBELLEK = 'site-yonetimi-v1';
const DOSYALAR = ['./', './index.html', './css/style.css', './manifest.webmanifest', './simge.svg',
  './js/core.js', './js/ozet.js', './js/bolumler.js', './js/aidat.js', './js/kasa.js', './js/yakit.js', './js/duyuru.js', './js/genel-kurul.js', './js/ayarlar.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(ONBELLEK).then((c) => c.addAll(DOSYALAR))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== ONBELLEK).map((x) => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then((r) => { const k = r.clone(); caches.open(ONBELLEK).then((c) => c.put(e.request, k)); return r; }).catch(() => caches.match(e.request)));
});
