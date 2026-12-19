/* ============================================================
   SW.JS — Opération Œuf d'Or : hors-ligne au parc
   (repris de Croki v2 : code réseau d'abord avec 2,5 s de patience,
   images/sons/polices cache d'abord). Changer VERSION à chaque mise à jour.
   La librairie MindAR (RA niveau B) n'est PAS mise en cache tant que
   le niveau B reste désactivé (voir RA-NIVEAU-B.md).
   ============================================================ */
const VERSION = "oeufdor-1";

const COQUILLE = [
  "./", "index.html", "manifest.json", "css/base.css", "css/oeuf.css",
  "js/config.js", "js/logique.js", "js/audio.js", "js/capteurs.js", "js/art.js", "js/dessins.js", "js/jeux.js", "js/app.js",
  "fonts/fredoka.woff2", "fonts/nunito.woff2",
  "assets/audio/victoire.mp3",
  "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/apple-touch-icon.png",
  "assets/img/plan-parc.webp",
  "assets/visuels/A2-crocodile-pop.webp", "assets/visuels/A2-paon-pop.webp", "assets/visuels/B1-oeuf-or.webp",
  "assets/visuels/B2-iguane-coffre.webp", "assets/visuels/B3-croki-detective.webp", "assets/visuels/B4-croki-lettres.webp",
  "assets/visuels/B5-coffre-bonbons.webp"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(COQUILLE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(cles => Promise.all(cles
        .filter(k => k !== VERSION && k.startsWith("oeufdor-"))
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
