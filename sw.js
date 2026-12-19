/* Service worker : permet d'utiliser l'e-planner sans internet une fois ouvert une première fois. */
const VERSION = "bloom-v1";
const CORE = ["./", "index.html", "css/styles.css", "js/app.js", "js/data.js", "js/ar.js", "manifest.webmanifest", "assets/cover.jpg"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req).then(res => {
        if (res && (res.ok || res.type === "opaque")) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => hit || caches.match("index.html"));
      return hit || net;     // d'abord le cache (rapide, hors-ligne), mise à jour en arrière-plan
    })
  );
});
