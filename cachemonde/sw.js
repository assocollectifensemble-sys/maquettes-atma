/* Service worker : l'appli fonctionne hors ligne après la première visite. */
var CACHE = "escapehome-v2";
var FICHIERS = [
  "./", "index.html", "print.html", "style.css", "print.css", "config.js", "manifest.webmanifest",
  "js/app.js", "js/pepin.js", "js/voix.js", "js/charge.js", "js/print.js", "js/science.js",
  "fonts/fredoka.woff2", "fonts/nunito.woff2",
  "icons/icone.svg", "icons/icone-192.png", "icons/icone-512.png",
  "aventures/japon-cerisier.js", "aventures/madagascar-vanille.js",
  "aventures/science-volcan.js", "aventures/science-cyclone.js"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(FICHIERS.map(function (f) { return c.add(f).catch(function () { /* fichier facultatif */ }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (cles) {
    return Promise.all(cles.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* Réseau d'abord (contenu toujours frais), cache en secours hors ligne. */
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    var copie = r.clone();
    if (r.ok) caches.open(CACHE).then(function (c) { c.put(e.request, copie); });
    return r;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match("index.html"); });
  }));
});
