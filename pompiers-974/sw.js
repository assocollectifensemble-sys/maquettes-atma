/* Service worker : met toute l'aventure en cache pour jouer HORS CONNEXION
   (cour de caserne, réseau saturé un jour de portes ouvertes).
   Incrémenter VERSION à CHAQUE livraison : les téléphones retéléchargent alors
   les fichiers (l'ancien cache est supprimé à l'activation).
   Voix enregistrées : ajouter ici leurs chemins (ex. "assets/audio/intro0.fr.mp3"). */
const VERSION = "sdis-tipapang-v9";
const FICHIERS = [
  "./", "index.html", "manifest.json", "css/style.css", "assets/icon.svg",
  "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/icon-maskable-512.png", "assets/icons/apple-touch-icon-180.png",
  "js/storage.js", "js/audio.js", "js/qr.js", "js/art.js", "js/content.js", "js/app.js"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // Cache d'abord ; ignoreSearch : « ?station=depart&c=… » sert le même index.html.
  e.respondWith(caches.open(VERSION).then(cache =>
    cache.match(e.request, { ignoreSearch: true }).then(hit => {
      const reseau = fetch(e.request).then(r => {
        if (r.ok && hit) cache.put(new Request(url.origin + url.pathname), r.clone());
        return r;
      }).catch(() => hit);
      return hit || reseau;
    })
  ));
});
