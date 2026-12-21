/* Espace des grands : calculs purs (sans affichage), utilisables dans le navigateur et dans les tests node.
   - liste de courses unifiée : regroupe le matériel de toutes les aventures (même `groupe`, sinon même `id`),
     note où chaque objet resert, s'il est réutilisable, et ce qui reste à acheter ;
   - avancement de la préparation d'une aventure (matériel, cachettes, préparation, fiches, essai) ;
   - données des parents (cases « je l'ai déjà », aventures testées, soucis notés) dans leur propre clé,
     séparée de l'état de l'enfant. */
(function (racine) {
  "use strict";
  var CLE = "kazaventure.parents";

  function vide() { return { deja: {}, teste: {}, fiches: {}, pret: {}, coche: {}, soucis: [] }; }
  function lire() {
    var d = null;
    try { d = JSON.parse(racine.localStorage.getItem(CLE)); } catch (e) { d = null; }
    var v = vide();
    d = d && typeof d === "object" ? d : {};
    Object.keys(v).forEach(function (k) { if (d[k] == null || typeof d[k] !== typeof v[k] || Array.isArray(d[k]) !== Array.isArray(v[k])) d[k] = v[k]; });
    return d;
  }
  function ecrire(d) { try { racine.localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) { /* stockage plein : on garde en mémoire */ } }

  function groupe(m) { return String(m.groupe || m.id); }
  /* Noms de la liste de courses pour les objets partagés par plusieurs aventures (sinon : début du nom de l'aventure). */
  var NOMS = { colorant: "Colorants alimentaires", feuilles: "Feuilles blanches", crayons: "Crayons de couleur et feutres", scotch: "Scotch",
    ciseaux: "Ciseaux", torchon: "Torchon", vaisselle: "Liquide vaisselle", bicarbonate: "Bicarbonate de soude", vinaigre: "Vinaigre blanc",
    digue: "Pâte à modeler, alu ou cailloux (la digue)", coffre: "Un « coffre » qui ferme au cadenas", bouteille: "Bouteille en plastique",
    imprimante: "Imprimante (en option)", tresor: "Un petit trésor de la maison", pate: "Pâte à modeler ou pièces de monnaie" };
  /* Nom court pour la liste : « Un cadenas à code à 3 chiffres (petit modèle) » → « Un cadenas à code à 3 chiffres » */
  function court(nom) {
    var t = String(nom || "").split(/\s*[(:]|,\s|\s:\s/)[0].trim();
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  /* « 5,99 € » → {min:5.99,max:5.99} ; « estim. 1,50 à 2,50 € » → {min:1.5,max:2.5} */
  function prix(txt) {
    var n = String(txt || "").match(/\d+(?:[.,]\d+)?/g);
    if (!n) return null;
    n = n.map(function (x) { return parseFloat(x.replace(",", ".")); });
    return { min: n[0], max: n[n.length - 1] };
  }
  function euros(v) { return (Math.round(v * 100) / 100).toFixed(2).replace(".", ",").replace(",00", "") + " €"; }

  /* Regroupe le matériel de toutes les aventures (dans l'ordre du voyage). */
  function courses(AV, deja) {
    deja = deja || {};
    var parCle = {}, ordre = [];
    (AV || []).forEach(function (av) {
      (av.materiel || []).forEach(function (m) {
        var k = groupe(m);
        if (!parCle[k]) { parCle[k] = { cle: k, entrees: [] }; ordre.push(k); }
        parCle[k].entrees.push({ av: av, m: m });
      });
    });
    return ordre.map(function (k) {
      var g = parCle[k], E = g.entrees;
      var oblig = E.filter(function (x) { return !x.m.facultatif; });
      var ref = E.filter(function (x) { return x.m.aAcheter && !x.m.facultatif; })[0] || oblig[0] || E[0];
      var achat = E.filter(function (x) { return x.m.aAcheter; })[0] || null;
      var reu = E.some(function (x) { return x.m.reutilisable === true; });
      var avs = [];
      E.forEach(function (x) { if (avs.indexOf(x.av) < 0) avs.push(x.av); });
      (E.map(function (x) { return x.m.reutiliseDans || []; }).reduce(function (a, b) { return a.concat(b); }, [])).forEach(function (id) {
        var a = (AV || []).filter(function (y) { return y.id === id; })[0];
        if (a && avs.indexOf(a) < 0) avs.push(a);
      });
      var recup = E.map(function (x) { return x.m.recup; }).filter(Boolean)[0] || "";
      return {
        cle: k, nom: NOMS[k] || court(ref.m.nom), aventures: avs, entrees: E,
        reutilisable: reu, aAcheter: !!achat, facultatif: oblig.length === 0,
        prix: achat ? prix(achat.m.prix) : null, prixTexte: achat ? achat.m.prix || "" : "", ou: achat ? achat.m.ou || "" : "",
        achetePour: achat ? achat.av : null, recup: recup, deja: !!deja[k]
      };
    });
  }
  /* Ce qui reste à acheter (objets à acheter, hors options, pas encore cochés « je l'ai déjà »). */
  function reste(liste) {
    var r = { nb: 0, min: 0, max: 0, options: 0 };
    liste.forEach(function (g) {
      if (!g.aAcheter || g.deja) return;
      if (g.facultatif) { r.options++; return; }
      r.nb++;
      if (g.prix) { r.min += g.prix.min; r.max += g.prix.max; }
    });
    return r;
  }
  /* Objet déjà acheté pour une aventure précédente du voyage (même groupe, acheté plus tôt). */
  function dejaAchete(AV, av, m) {
    var i = AV.indexOf(av), k = groupe(m);
    for (var j = 0; j < i; j++) {
      var x = (AV[j].materiel || []).filter(function (y) { return groupe(y) === k && y.aAcheter; })[0];
      if (x) return AV[j];
    }
    return null;
  }

  /* Avancement de la préparation : e = état de l'aventure côté jeu (cases cochées par le parent), d = données parents. */
  function avancement(av, e, d) {
    e = e || {}; d = d || vide();
    var coche = (d.coche || {})[av.id] || {};
    var mat = e.materiel || {}, cach = e.cachettes || {}, prep = e.prep || {};
    var items = [];
    function item(cle, label, auto, lien) {
      var fait = coche[cle] === true || coche[cle] === false ? coche[cle] : !!auto;
      items.push({ cle: cle, label: label, fait: fait, auto: !!auto, lien: lien });
    }
    var oblig = (av.materiel || []).filter(function (m) { return !m.facultatif; });
    item("materiel", "🧺 Matériel réuni", oblig.every(function (m) { return mat[m.id] || (d.deja || {})[groupe(m)]; }), "#/parents/courses/" + av.id);
    if ((av.cachettes || []).length) item("cachettes", "📍 Cachettes choisies", av.cachettes.every(function (c) { return !!cach[c.id]; }), "#/mj/" + av.id);
    if ((av.preparation || []).length) item("preparation", "🛠️ Préparation faite, étape par étape", av.preparation.every(function (p) { return !!prep[p.id]; }), "#/mj/" + av.id);
    if ((av.imprimables || []).length) item("fiches", "🖨️ Fiches imprimées ou recopiées", !!(d.fiches || {})[av.id], "print.html?id=" + encodeURIComponent(av.id));
    item("essai", "🧪 Aventure testée en mode essai", !!(d.teste || {})[av.id], "#/essai/" + av.id);
    var faits = items.filter(function (x) { return x.fait; }).length;
    return { items: items, faits: faits, total: items.length, pct: Math.round(100 * faits / (items.length || 1)), complet: faits === items.length, pret: !!(d.pret || {})[av.id] };
  }

  var P = { CLE: CLE, vide: vide, lire: lire, ecrire: ecrire, groupe: groupe, court: court, prix: prix, euros: euros, courses: courses, reste: reste, dejaAchete: dejaAchete, avancement: avancement };
  racine.PARENTS = P;
  if (typeof module !== "undefined" && module.exports) module.exports = P;
})(typeof window !== "undefined" ? window : globalThis);
