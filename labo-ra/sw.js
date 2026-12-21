// Labo RA — service worker : coquille en cache versionné, ressources lourdes mises en cache à la première utilisation
const VERSION = "labo-ra-v2";
const COQUILLE = [
  "./", "./index.html", "./manifest.webmanifest", "./css/labo.css",
  "./js/app.js", "./js/pages.js", "./js/catalogue.js",
  "./js/core/ui.js", "./js/core/audio.js", "./js/core/capteurs.js", "./js/core/decodeur-gl.js", "./js/core/camera.js", "./js/core/mouvement.js",
  "./fonts/cinzel-latin-700-normal.woff2", "./fonts/cinzel-latin-900-normal.woff2",
  "./fonts/outfit-latin-300-normal.woff2", "./fonts/outfit-latin-400-normal.woff2", "./fonts/outfit-latin-600-normal.woff2", "./fonts/outfit-latin-800-normal.woff2",
  "./icones/icone-192.png", "./icones/favicon-64.png", "./icones/apple-touch-icon.png",
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(COQUILLE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("labo-ra-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.headers.has("range")) return;
  // pages : réseau d'abord ; reste : cache d'abord puis réseau (et mise en cache)
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(k => k.put("./index.html", c)); return r; }).catch(() => caches.match("./index.html")));
    return;
  }
  const chemin = new URL(req.url).pathname;
  const leger = /\.(js|css|webmanifest|json)$/.test(chemin) && !chemin.includes("/vendor/");
  const reseau = () => fetch(req).then(r => {
    if (r.ok && r.type === "basic") { const c = r.clone(); caches.open(VERSION).then(k => k.put(req, c)); }
    return r;
  });
  e.respondWith(caches.match(req).then(m => {
    if (m) { if (leger) e.waitUntil(reseau().catch(() => {})); return m; }
    return reseau();
  }));
});
