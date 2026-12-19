/* ============================================================
   STORAGE.JS — Progression, réglages de la caserne et compteurs ANONYMES
   (localStorage). Tout reste sur le téléphone : aucun compte, aucun envoi.
   Adapté du socle « Makes · Ti-Komèt » (visites-immersives).
   ============================================================ */
(function () {
  "use strict";
  const KEY = "sdis-papang-v1", KSTAT = "sdis-papang-stats-v1", KCASERNE = "sdis-papang-caserne-v1";
  const defaut = () => ({
    faits: { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false },
    lang: "fr", son: true, prenom: "", intro: false, promesse: ""
  });
  const caserneDefaut = () => ({ nom: "", commune: "", etapes: [1, 2, 3, 4, 5, 6] });
  let mem = null, cas = null;
  function charge() {
    if (mem) return mem;
    try { mem = Object.assign(defaut(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { mem = defaut(); }
    mem.faits = Object.assign(defaut().faits, mem.faits || {});
    return mem;
  }
  function sauve() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* mode privé : la partie continue en mémoire */ } }
  function chargeCaserne() {
    if (cas) return cas;
    try { cas = Object.assign(caserneDefaut(), JSON.parse(localStorage.getItem(KCASERNE) || "{}")); } catch (e) { cas = caserneDefaut(); }
    if (!Array.isArray(cas.etapes)) cas.etapes = caserneDefaut().etapes;
    return cas;
  }
  function sauveCaserne() { try { localStorage.setItem(KCASERNE, JSON.stringify(cas)); } catch (e) { } }

  // ---------- compteurs anonymes locaux (aucune donnée personnelle, le prénom n'y entre jamais) ----------
  let st = null;
  function stats() {
    if (st) return st;
    try { st = JSON.parse(localStorage.getItem(KSTAT) || "null"); } catch (e) { st = null; }
    if (!st) st = { sessions: 0, langues: {}, debut: {}, fin: {}, duree: {}, ok1: {}, n: {}, findemo: 0, jsp: 0 };
    return st;
  }
  function sauveStats() { try { localStorage.setItem(KSTAT, JSON.stringify(st)); } catch (e) { } }
  const inc = (o, k, n) => { o[k] = (o[k] || 0) + (n == null ? 1 : n); };

  window.Store = {
    get(k) { return charge()[k]; },
    set(k, v) { charge()[k] = v; sauve(); },
    fait(id, v) { charge().faits[id] = v !== false; sauve(); },
    faits() { return charge().faits; },
    count() { return Object.values(charge().faits).filter(Boolean).length; },
    reset() { const c = charge(); mem = Object.assign(defaut(), { son: c.son, lang: c.lang }); sauve(); },
    Caserne: {
      lire: () => JSON.parse(JSON.stringify(chargeCaserne())),
      ecrire(o) { cas = Object.assign(chargeCaserne(), o); sauveCaserne(); },
      effacer() { cas = null; try { localStorage.removeItem(KCASERNE); } catch (e) { } }
    },
    Stats: {
      lire: () => JSON.parse(JSON.stringify(stats())),
      session(lang) { const s = stats(); s.sessions++; inc(s.langues, lang); sauveStats(); },
      debut(id) { inc(stats().debut, id); sauveStats(); },
      fin(id, secondes) { const s = stats(); inc(s.fin, id); inc(s.duree, id, Math.max(0, Math.round(secondes || 0))); sauveStats(); },
      reponse(id, premierCoup) { const s = stats(); inc(s.n, id); if (premierCoup) inc(s.ok1, id); sauveStats(); },
      findemo() { inc(stats(), "findemo"); sauveStats(); },
      jsp() { inc(stats(), "jsp"); sauveStats(); },
      effacer() { st = null; try { localStorage.removeItem(KSTAT); } catch (e) { } }
    }
  };
})();
