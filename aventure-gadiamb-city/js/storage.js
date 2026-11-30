/* ============================================================
   STORAGE.JS — Progression, réglages et carnet souvenir (localStorage).
   Tout reste sur le téléphone : aucun compte, aucun envoi, aucun traceur.
   carnet = { comptes:{cabris,…}, photo:dataURL, voeu:dataURL, plantes:{id:true}, robe:"…" }
   ============================================================ */
(function () {
  "use strict";
  const KEY = "aventure-" + ((window.H && window.H.id) || "parc") + "-v2";
  const defaut = () => ({ faits: {}, etoiles: {}, ouvertes: {}, son: true, voix: false, avis: null, code: null, prenom: "", carnet: { plantes: {} } });
  let mem = null;
  function charge() {
    if (mem) return mem;
    try { mem = Object.assign(defaut(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { mem = defaut(); }
    if (!mem.carnet) mem.carnet = { plantes: {} };
    if (!mem.carnet.plantes) mem.carnet.plantes = {};
    return mem;
  }
  function sauve() {
    try { localStorage.setItem(KEY, JSON.stringify(mem)); }
    catch (e) { // stockage plein (photo lourde) : on garde le reste, la photo vit le temps de la visite
      try { const c = Object.assign({}, mem, { carnet: Object.assign({}, mem.carnet, { photo: null }) }); localStorage.setItem(KEY, JSON.stringify(c)); } catch (e2) { /* mode privé : mémoire seule */ }
    }
  }
  window.Store = {
    get(k) { return charge()[k]; },
    set(k, v) { charge()[k] = v; sauve(); },
    fait(id, etoiles) { const c = charge(); c.faits[id] = true; c.etoiles[id] = Math.max(c.etoiles[id] || 0, etoiles || 1); sauve(); },
    faits() { return charge().faits; },
    ouvre(id) { charge().ouvertes[id] = true; sauve(); },
    ouverte(id) { return !!charge().ouvertes[id]; },
    carnet() { return charge().carnet; },
    note(k, v) { charge().carnet[k] = v; sauve(); },
    plante(id) { charge().carnet.plantes[id] = true; sauve(); },
    reset() { const c = charge(), garde = { son: c.son, voix: c.voix }; mem = Object.assign(defaut(), garde); sauve(); }
  };
})();
