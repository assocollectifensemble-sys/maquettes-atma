/* Service worker : l'appli fonctionne hors ligne après la première visite. */
var CACHE = "kazaventure-v6";
var FICHIERS = [
  "./", "index.html", "print.html", "style.css", "print.css", "config.js", "manifest.webmanifest",
  "js/app.js", "js/parents.js", "js/pepin.js", "js/voix.js", "js/phrases.js", "js/lettre.js", "js/charge.js", "js/print.js", "js/science.js",
  "fonts/fredoka.woff2", "fonts/nunito.woff2",
  "icons/icone.svg", "icons/icone-192.png", "icons/icone-512.png",
  "aventures/japon-cerisier.js", "aventures/madagascar-vanille.js",
  "aventures/science-volcan.js", "aventures/science-cyclone.js", "aventures/ecole-magie.js"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    /* Les voix pré-enregistrées listées dans audio/manifest.json sont mises en cache avec le reste. */
    return fetch("audio/manifest.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })
      .then(function (liste) {
        var mp3 = (Array.isArray(liste) ? liste : []).map(function (x) { return typeof x === "string" ? x : x && x.cle; })
          .filter(Boolean).map(function (k) { return "audio/" + k + ".mp3"; });
        return Promise.all(FICHIERS.concat(["audio/manifest.json"], mp3).map(function (f) { return c.add(f).catch(function () { /* fichier facultatif */ }); }));
      });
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
    if (r.status === 200) caches.open(CACHE).then(function (c) { c.put(e.request, copie); });
    return r;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match("index.html"); });
  }));
});
