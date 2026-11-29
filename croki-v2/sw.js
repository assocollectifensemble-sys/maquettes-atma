/* ============================================================
   SW.JS — Croki v2 : hors-ligne au parc (réseau capricieux)
   ------------------------------------------------------------
   Même chemin ./sw.js que la v28 : les téléphones qui ont la v28
   reçoivent la v2 tout seuls (skipWaiting + clients.claim), et les
   anciens caches « crokiparc-v* » sont rangés à l'activation.

   1. CODE (index.html, js/, css/, manifest) : réseau d'abord, cache en
      secours → un correctif publié arrive à la visite suivante, et
      l'appli reste complète hors-ligne.
   2. IMAGES / SONS / ICÔNES / POLICES : cache d'abord (stables, lourds).
   3. VIDÉOS : servies par le navigateur (requêtes par plages d'octets),
      cache HTTP natif.
   Changer VERSION à chaque mise à jour des fichiers.
   ============================================================ */
const VERSION = "crokiv2-1";

const COQUILLE = [
  "./", "index.html", "manifest.json", "css/style.css",
  "js/config.js", "js/storage.js", "js/audio.js", "js/sensors.js", "js/art.js", "js/games.js", "js/photo.js", "js/app.js",
  "fonts/fredoka.woff2", "fonts/nunito.woff2",
  "assets/audio/victoire.mp3",
  "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/apple-touch-icon.png",
  "assets/img/plan-parc.webp",
  "assets/img/croki-a-toi-de-jouer.webp", "assets/img/croki-accueil-salut.webp", "assets/img/croki-appuye-malin.webp",
  "assets/img/croki-court.webp", "assets/img/croki-duo-pense.webp", "assets/img/croki-espoir-nuage.webp",
  "assets/img/croki-hesite.webp", "assets/img/croki-reflechit-pilier.webp", "assets/img/croki-safari.webp",
  "assets/img/croki-salut-4pattes.webp", "assets/img/croki-splash.webp", "assets/img/croki-victoire-medaille.webp",
  "assets/img/croki-victoire-peace.webp"
  // Voix enregistrées : ajouter ici "assets/audio/voix/<clé>.mp3" au fur et à mesure.
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(COQUILLE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(cles => Promise.all(cles
        .filter(k => k !== VERSION && (k.startsWith("crokiv2-") || k.startsWith("crokiparc-")))
        .map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function mettreEnCache(req, res) {
  if (res && res.ok && res.type === "basic") {
    const copie = res.clone();
    caches.open(VERSION).then(c => c.put(req, copie)).catch(() => {});
  }
  return res;
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.includes("/assets/video/")) return;

  const estAsset = url.pathname.includes("/assets/") || url.pathname.includes("/fonts/");
  if (estAsset) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then(enCache => enCache || fetch(req).then(res => mettreEnCache(req, res)))
    );
    return;
  }
  // Code : réseau d'abord, cache en secours (page d'accueil pour une navigation hors-ligne).
  // Au parc, le réseau est souvent TRÈS lent plutôt que coupé : comme la v28,
  // on laisse 2,5 s au réseau, puis la version en cache prend le relais.
  e.respondWith(reseauDabord(req));
});

const DELAI_RESEAU = 2500;
function reseauDabord(req) {
  const secours = () => caches.match(req, { ignoreSearch: true })
    .then(enCache => enCache || (req.mode === "navigate" ? caches.match("index.html") : undefined));
  return new Promise(resoudre => {
    let fini = false;
    const finir = res => { if (!fini && res) { fini = true; resoudre(res); } };
    // Délai écoulé : on sert le cache s'il existe, sinon on continue d'attendre le réseau
    const minuterie = setTimeout(() => secours().then(finir).catch(() => {}), DELAI_RESEAU);
    fetch(req)
      .then(res => { clearTimeout(minuterie); finir(mettreEnCache(req, res)); })
      .catch(() => {
        clearTimeout(minuterie);
        secours().then(enCache => { if (!fini) { fini = true; resoudre(enCache || Response.error()); } })
          .catch(() => { if (!fini) { fini = true; resoudre(Response.error()); } });
      });
  });
}
