/* Service worker : tout le jeu en cache, il marche ensuite hors connexion. */
const CACHE = "aventure-gadiamb-city-v2-bf7b8e53";
const FICHIERS = ["./", "./index.html", "./manifest.json", "./css/style.css", "./assets/icone.svg", "./js/contenu.js", "./js/storage.js", "./js/audio.js", "./js/art.js", "./js/sensors.js", "./js/games.js", "./js/app.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).catch(() => caches.match("./index.html"))));
});
