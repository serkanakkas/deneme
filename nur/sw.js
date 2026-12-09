// Çevrimdışı çalışma: uygulama dosyalarını önbelleğe alır.
const SURUM = "nur-v1";
const DOSYALAR = [
  "./", "index.html", "css/nur.css", "js/app.js", "icon.svg", "manifest.webmanifest",
  "data/alfabe.js", "data/kuran.js", "data/hadisler.js", "data/hikayeler.js", "data/dualar.js"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== SURUM).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  // Kendi dosyalarımız: önce ağ, olmazsa önbellek (güncellemeler hemen gelsin)
  if (url.origin === location.origin) {
    e.respondWith(fetch(e.request).then((r) => {
      const kopya = r.clone();
      caches.open(SURUM).then((c) => c.put(e.request, kopya));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("index.html"))));
    return;
  }
  // Yazı tipleri: önce önbellek
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((res) => {
      const kopya = res.clone();
      caches.open(SURUM).then((c) => c.put(e.request, kopya));
      return res;
    })));
  }
});
