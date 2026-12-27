/* ============================================================
   STORAGE.JS — sauvegarde locale (reprise de partie + carnet)
   ------------------------------------------------------------
   Tout reste sur le téléphone : localStorage uniquement.
   Les photos du carnet sont des vignettes JPEG réduites (≈ 20-40 Ko),
   rangées sous une clé séparée pour garder la sauvegarde légère.

   Statistiques anonymes : même collecteur que la v28
   (https://app.croc-parc.re/stats/collect.php), mêmes champs, mêmes
   types d'événements (liste autorisée dans stats/commun.php), champ
   version = "v3". Envoi sendBeacon, secours fetch no-cors keepalive.
   Envoi UNIQUEMENT depuis app.croc-parc.re (CONFIG.stats.hote), hors ?demo=1 :
   lien de test, aperçu et ordinateur local restent hors statistiques.

   Clés « crokiv2:* » conservées en v3 : une partie v2 en cours continue
   telle quelle (voir migrer), et un retour à la v2 reste possible.
   ============================================================ */

const Store = (() => {
  const CLE_PARTIE = "crokiv2:partie";
  const CLE_CARNET = "crokiv2:carnet";
  const CLE_REGLAGES = "crokiv2:reglages";
  // Identifiant de visite anonyme : on garde celui de la v28 (même famille = même visite)
  const CLE_SESSION = "crokiparc_session_id";
  // Clés de la v28 devenues inutiles (partie, journal local, réglages admin)
  const CLES_V28 = ["crokiparc_progress", "crokiparc_stats", "crokiparc_overrides", "crokiparc_webhook_url", "crokiparc_admin_pin"];

  // Types acceptés par le serveur (copie de stats/commun.php) : tout autre type serait refusé
  const TYPES = ["app_ouverte", "session_start", "session_reprise", "reprise_refusee", "stage_enter", "arrivee",
    "reponse", "stage_complete", "suivant", "puzzle_affiche", "puzzle_tentative", "session_complete", "rejouer",
    "carte_zoom", "carte_agrandie", "plan_accueil", "carte_fermee", "indice_glisse", "reecouter", "voix",
    "installation", "app_cachee", "app_revenue", "retour_affiche", "retour_clique", "indice_question"];

  function lire(cle, defaut) {
    try {
      const brut = localStorage.getItem(cle);
      if (!brut) return defaut;
      const v = JSON.parse(brut);
      return v === null || v === undefined ? defaut : v;
    } catch (e) { return defaut; }
  }
  function ecrire(cle, valeur) {
    try { localStorage.setItem(cle, JSON.stringify(valeur)); return true; }
    catch (e) { return false; } // stockage plein ou navigation privée : on continue
  }

  // Passage v28 → v2 : la partie v28 (autre format, 7 étapes « question ») repart
  // proprement en v2. On range les anciennes clés pour libérer de la place.
  let migre = false;
  function migrerV28() {
    try {
      if (CLES_V28.some(k => localStorage.getItem(k) !== null)) {
        migre = localStorage.getItem("crokiparc_progress") !== null;
        CLES_V28.forEach(k => localStorage.removeItem(k));
      }
    } catch (e) {}
  }
  migrerV28();

  // Partie v2 → v3 : l'écran « intro » est fusionné avec la question, la récompense
  // avec la carte suivante. On nettoie aussi les identifiants inconnus et les doublons.
  function migrer(p) {
    const connus = CONFIG.stages.map(s => s.id);
    const propre = l => connus.filter(id => l.includes(id));
    p.faits = propre(p.faits); p.mots = propre(p.mots);
    if (p.phase === "intro") p.phase = "question";
    if (!["route", "question", "defi"].includes(p.phase)) p.phase = null;
    if (!connus.includes(p.etape) || p.faits.includes(p.etape)) { p.etape = null; p.phase = null; }
    if (p.mode && !["famille", "solo"].includes(p.mode)) p.mode = "famille";
    return p;
  }

  // On vérifie la forme avant de s'en servir (sauvegarde abîmée = nouvelle partie)
  function partieValide(p) {
    return p && typeof p === "object" && p.v === 2 && Array.isArray(p.faits) && Array.isArray(p.mots);
  }

  function sessionId() {
    try {
      let id = localStorage.getItem(CLE_SESSION);
      if (!id) {
        id = "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        localStorage.setItem(CLE_SESSION, id);
      }
      return id;
    } catch (e) { return "s-anonyme"; }
  }
  function nouvelleSession() {
    try { localStorage.setItem(CLE_SESSION, "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)); } catch (e) {}
  }

  // Type d'appareil, rien d'identifiant : "iPhone", "Android", "autre" (+ appli installée)
  function appareil() {
    const ua = navigator.userAgent || "";
    const os = /iphone|ipad|ipod/i.test(ua) ? "iPhone" : /android/i.test(ua) ? "Android" : "autre";
    const app = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone ? " (appli installée)" : "";
    return os + app;
  }

  // Seul le site officiel envoie ; partout ailleurs les statistiques restent locales
  function envoiActif() {
    const demo = new URLSearchParams(location.search).get("demo") === "1";
    return location.hostname === CONFIG.stats.hote && !demo && !window.CROKI_STATS_LOCALES;
  }

  function envoyer(charge) {
    const url = CONFIG.stats.url;
    const corps = new URLSearchParams();
    Object.keys(charge).forEach(k => corps.append(k, charge[k]));
    // sendBeacon : l'envoi survit à la fermeture de l'onglet / au verrouillage du téléphone
    let parti = false;
    try { parti = navigator.sendBeacon && navigator.sendBeacon(url, corps); } catch (e) {}
    if (!parti) {
      try {
        fetch(url, {
          method: "POST", mode: "no-cors", keepalive: true,
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: corps.toString()
        }).catch(() => {});
      } catch (e) {}
    }
  }

  return {
    partie: () => { const p = lire(CLE_PARTIE, null); return partieValide(p) ? migrer(p) : null; },
    sauverPartie: p => ecrire(CLE_PARTIE, p),
    effacerPartie: () => { try { localStorage.removeItem(CLE_PARTIE); localStorage.removeItem(CLE_CARNET); } catch (e) {} },
    venantDeV28: () => migre,

    carnet: () => { const c = lire(CLE_CARNET, {}); return c && typeof c === "object" ? c : {}; },
    // Une vignette par étape (la dernière photo remplace la précédente)
    collerVignette(id, dataUrl, legende) {
      const c = Store.carnet();
      c[id] = { img: dataUrl, legende, date: Date.now() };
      if (!ecrire(CLE_CARNET, c)) {
        // Stockage plein : la vignette reste en mémoire pour la visite
        Store._memoire = Store._memoire || {};
        Store._memoire[id] = c[id];
      }
    },
    vignette(id) {
      const c = Store.carnet();
      return c[id] || (Store._memoire && Store._memoire[id]) || null;
    },

    reglages: () => { const r = lire(CLE_REGLAGES, { son: true }); return r && typeof r === "object" ? r : { son: true }; },
    sauverReglages: r => ecrire(CLE_REGLAGES, r),

    nouvelleSession,

    // Statistiques : mêmes 12 champs que la v28 (stats/collect.php)
    stat(type, evt = {}) {
      if (!TYPES.includes(type)) return;
      const charge = {
        sessionId: sessionId(),
        type,
        etape: evt.etape === undefined ? "" : evt.etape,
        stageNom: evt.stageNom || "",
        reponseTexte: evt.reponseTexte || "",
        correct: typeof evt.correct === "boolean" ? String(evt.correct) : "",
        essai: evt.essai || "",
        tempsEtapeMs: evt.tempsEtapeMs === undefined ? "" : evt.tempsEtapeMs,
        tempsTotalMs: evt.tempsTotalMs === undefined ? "" : evt.tempsTotalMs,
        details: evt.details || "",
        appareil: appareil(),
        version: CONFIG.stats.version
      };
      if (window.CROKI_DEBUG) console.debug("[stat]", charge);
      if (envoiActif()) envoyer(charge);
    },
    // Pour les tests : construit la charge sans l'envoyer
    _types: TYPES
  };
})();
