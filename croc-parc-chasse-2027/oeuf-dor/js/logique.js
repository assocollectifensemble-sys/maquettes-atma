/* ============================================================
   LOGIQUE.JS — règles pures de l'Opération Œuf d'Or
   (utilisées par l'appli ET par outils/preuve-enigme.js + tests)
   ============================================================ */

const Logique = (() => {
  function cfg() { return (typeof CONFIG !== "undefined") ? CONFIG : require("./config.js"); }

  // Données du mois (1..12) : chiffres des balises et maman de l'œuf
  function mois(m) {
    const C = cfg();
    const d = C.calendrier[m];
    const mere = C.especes.find(e => e.id === d.mere);
    return { ...d, mere, code: `${d.croco}${d.oie}${d.iguane}${mere.secret}` };
  }

  // Ce que le jeu DONNE au joueur pour l'énigme (seules infos utilisées)
  function indicesDonnes(m) {
    const C = cfg();
    const d = mois(m);
    return {
      croco: d.croco, oie: d.oie, iguane: d.iguane,
      loupe: C.indicesLoupe[d.mere.corps],
      nid: C.indicesNid[d.mere.lieu],
      carte: C.especes.map(e => ({ id: e.id, nom: e.nom, corps: e.corps, lieu: e.lieu, secret: e.secret }))
    };
  }

  // Raisonnement du joueur : lit la loupe et la fiche du nid, garde les animaux qui collent
  function candidats(indices) {
    const C = cfg();
    const corps = Object.keys(C.indicesLoupe).filter(k => C.indicesLoupe[k] === indices.loupe);
    const lieux = Object.keys(C.indicesNid).filter(k => C.indicesNid[k] === indices.nid);
    return indices.carte.filter(e => corps.includes(e.corps) && lieux.includes(e.lieu));
  }

  function codeValide(m, saisie) { return String(saisie) === mois(m).code; }

  // Étoiles : 3 au départ ; on garde une étoile par critère réussi
  function etoiles(st) {
    const C = cfg();
    let n = 1;
    const tempsOk = tempsJeu(st) <= C.dureeMin * 60;
    const soin = (st.nbIndices || 0) <= C.etoiles.indicesMax && (st.faux || 0) <= C.etoiles.fauxCodesMax;
    if (tempsOk) n++;
    if (soin) n++;
    return n;
  }

  // Temps de jeu en secondes (pénalités ajoutées, bonus retiré)
  function tempsJeu(st, maintenant) {
    const fin = st.fin || maintenant || Date.now();
    const brut = Math.max(0, Math.round((fin - st.debut) / 1000));
    return Math.max(0, brut + (st.penalite || 0) - (st.bonus || 0));
  }

  // ---------- Code d'équipe : 4 lettres = balises réussies + mois ----------
  const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 signes faciles à lire
  function codeEquipe(masque, m) {
    // 8 bits balises + 4 bits mois + 8 bits contrôle = 20 bits = 4 signes
    const controle = ((masque * 7 + m * 13 + 91) & 0xff);
    let v = (masque & 0xff) | ((m & 0xf) << 8) | (controle << 12);
    let s = "";
    for (let i = 0; i < 4; i++) { s += ALPHA[v & 31]; v >>= 5; }
    return s;
  }
  function lireCodeEquipe(txt) {
    const t = String(txt || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (t.length !== 4) return null;
    let v = 0;
    for (let i = 3; i >= 0; i--) {
      const k = ALPHA.indexOf(t[i]);
      if (k < 0) return null;
      v = (v << 5) | k;
    }
    const masque = v & 0xff, m = (v >> 8) & 0xf, controle = (v >> 12) & 0xff;
    if (m < 1 || m > 12 || controle !== ((masque * 7 + m * 13 + 91) & 0xff)) return null;
    return { masque, mois: m };
  }
  function masqueDe(faites) {
    const C = cfg();
    return C.stations.filter(s => !s.finale).reduce((acc, s, i) => acc | (faites.includes(s.id) ? (1 << i) : 0), 0);
  }
  function faitesDe(masque) {
    const C = cfg();
    return C.stations.filter(s => !s.finale).filter((s, i) => masque & (1 << i)).map(s => s.id);
  }

  return { mois, indicesDonnes, candidats, codeValide, etoiles, tempsJeu, codeEquipe, lireCodeEquipe, masqueDe, faitesDe };
})();

if (typeof module !== "undefined") module.exports = Logique;
