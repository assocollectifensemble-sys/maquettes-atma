/* Moteur Kazaventure (ex-Escape Home) — piloté entièrement par les fichiers d'aventure (tout le texte d'aventure vient d'eux). */
(function () {
  "use strict";
  var CLE = "escapehome.v1";
  var app = document.getElementById("app");
  var AV = [];
  var sons = [];           // textes associés aux boutons 🔊 du rendu courant
  var minuterieMJ = null;

  /* ---------- Outils ---------- */
  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function son(texte, audio, classe) {
    sons.push({ t: texte, a: audio || null });
    return '<button class="btn-son ' + (classe || "") + '" data-action="son" data-i="' + (sons.length - 1) + '" aria-label="Écouter">🔊</button>';
  }
  function trouver(id) { return AV.filter(function (a) { return a.id === id; })[0]; }
  function niveauTxt(n) { return n === 1 ? "🟢 Tout est à la maison" : n === 2 ? "🟡 Petits achats" : "🔴 Bricolage"; }
  function niveauCourt(n) { return n === 1 ? "🟢" : n === 2 ? "🟡" : "🔴"; }
  function aleatoire(liste) { return liste[Math.floor(Math.random() * liste.length)]; }
  function collection(av) { return av && av.collection === "science" ? "science" : "voyage"; }
  function estScience(av) { return collection(av) === "science"; }
  /* Durée : « courte » si la durée maximale annoncée tient en 40 min. */
  function dureeMax(t) { var n = String(t || "").match(/\d+/g); return n ? +n[n.length - 1] : 0; }
  function dureeCat(t) { return dureeMax(t) <= 40 ? "courte" : "longue"; }
  /* ---------- Mode famille : le chemin de Pépin ---------- */
  var VENTE = !!window.MODE_VENTE;   /* false : chemin dans l'ordre, sans catalogue ni abonnement */
  function rangParcours(id) { var i = (window.PARCOURS || []).indexOf(id); return i < 0 ? 999 : i; }
  /* Une étape du chemin s'ouvre quand la précédente a son tampon (ou quand le parent a tout débloqué). */
  function debloquee(av) {
    if (VENTE || etat.toutDebloque || etat.tampons[av.id]) return true;
    var i = AV.indexOf(av);
    return i <= 0 || !!etat.tampons[AV[i - 1].id];
  }
  function prochaine() { return AV.filter(function (a) { return !etat.tampons[a.id]; })[0] || null; }
  function P() { return window.PHRASES; }
  var SCIENCE_TYPES = { waouh: "🤩 Waouh !", pourquoi: "🤔 Pourquoi ?", defi: "🛠️ Défi !", vraievie: "🌴 Dans la vraie vie" };
  var filtres = { collection: "tout", niveau: "tout", duree: "tout" };

  /* ---------- Sauvegarde ---------- */
  function charger() {
    try { return JSON.parse(localStorage.getItem(CLE)) || null; } catch (e) { return null; }
  }
  function normaliser(x) { x = x || { prenom: "", tampons: {}, av: {}, son: true }; x.av = x.av || {}; x.tampons = x.tampons || {}; return x; }
  /* Mode essai : le parent joue dans une copie de l'état (gardée dans sessionStorage), l'état de l'enfant reste intact. */
  var CLE_ESSAI = "kazaventure.essai";
  function lireEssai() { try { var x = JSON.parse(sessionStorage.getItem(CLE_ESSAI)); return x && x.id && x.etat ? x : null; } catch (e) { return null; } }
  var essai = lireEssai();
  var etat = normaliser(essai ? essai.etat : charger());
  function sauver() {
    if (essai) { essai.etat = etat; try { sessionStorage.setItem(CLE_ESSAI, JSON.stringify(essai)); } catch (e) { /* la partie d'essai continue en mémoire */ } return; }
    try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* stockage plein : la partie continue en mémoire */ }
  }
  function demarrerEssai(av) {
    var copie = normaliser(JSON.parse(JSON.stringify(essai ? normaliser(charger()) : etat)));
    copie.toutDebloque = true;
    if (copie.av[av.id]) copie.av[av.id].partie = null;
    essai = { id: av.id, etat: copie, debut: Date.now() };
    etat = copie; sauver();
  }
  function quitterEssai() {
    try { sessionStorage.removeItem(CLE_ESSAI); } catch (e) { /* session privée */ }
    essai = null; etat = normaliser(charger());
  }
  function eav(id) {
    if (!etat.av[id]) etat.av[id] = { cachettes: {}, prep: {}, materiel: {}, tresor: null, partie: null };
    return etat.av[id];
  }

  /* ---------- Normalisation des étapes (tolérante aux variantes du format) ---------- */
  var PALETTE = { rouge: "#e04b3c", bleu: "#3d7fd9", jaune: "#f4c430", vert: "#4caf6a", orange: "#f08a2c", violet: "#8e5cc4",
    rose: "#f48fb1", noir: "#2b2b2b", blanc: "#ffffff", marron: "#8b5a2b", gris: "#9e9e9e", turquoise: "#2bb3b1" };
  function optVal(o) { return typeof o === "object" && o ? String(o.valeur || o.id || o.visuel || o.emoji || o.nom || o.label) : String(o); }
  function optVisuel(o) { return typeof o === "object" && o ? (o.visuel || o.emoji || o.nom || o.label) : String(o); }
  function optLabel(o) { return typeof o === "object" && o ? (o.label || o.nom || "") : ""; }
  function couleurHex(o) {
    if (typeof o === "object" && o && o.hex) return o.hex;
    var n = optVal(o).toLowerCase();
    return PALETTE[n] || n;
  }
  function attendu(et) {
    var r = et.reponse;
    if (et.type === "chiffres") return [String(Array.isArray(r) ? r.join("") : r).replace(/\D/g, "")];
    if (et.type === "choix" || et.type === "pourquoi") {
      if (Array.isArray(r)) r = r[0];
      if (typeof r === "number" && et.options && et.options.map(optVal).indexOf(String(r)) < 0) r = optVal(et.options[r]);
      return [String(r)];
    }
    if (et.type === "trouve") {
      if (r == null || r === "" || (Array.isArray(r) && !r.length)) return null;
      if (Array.isArray(r) && et.options) return r.map(String);
      return [String(Array.isArray(r) ? r.join("") : r).replace(/\s/g, "")];
    }
    if (Array.isArray(r)) return r.map(function (x) { return optVal(x); });
    if (typeof r === "string" && r.indexOf(",") >= 0) return r.split(",").map(function (x) { return x.trim(); });
    return r == null ? [] : [String(r)];
  }
  function modeSaisie(et) {
    if (et.type === "trouve") {
      var a = attendu(et);
      if (!a) return null;
      if (et.options && Array.isArray(et.reponse)) return et.saisie || "symboles";
      return "chiffres";
    }
    if (et.type === "pourquoi") return "choix";
    if (SCIENCE_TYPES[et.type]) return null;
    return et.type;
  }
  function longueur(et) {
    var a = attendu(et) || [];
    return modeSaisie(et) === "chiffres" ? a[0].length : modeSaisie(et) === "choix" ? 1 : a.length;
  }

  /* ---------- Cachettes ---------- */
  function cachetteDef(av, cid) { return (av.cachettes || []).filter(function (c) { return c.id === cid; })[0]; }
  function cachetteChoisie(av, cid) {
    var def = cachetteDef(av, cid);
    if (!def) return null;
    var ch = eav(av.id).cachettes[cid];
    var sug = def.suggestions || [];
    if (ch && ch.type === "perso" && ch.lieu) {
      return { lieu: ch.lieu, indice: ch.indice || ("Pépin te souffle un secret : regarde du côté de « " + ch.lieu + " » !") };
    }
    var i = ch && ch.type === "suggestion" ? ch.index : 0;
    var s = sug[i] || sug[0];
    return s ? { lieu: s.lieu, indice: s.indice } : { lieu: "à choisir", indice: "Cherche bien dans la maison, tu vas trouver !" };
  }
  function texteIndice(av, et, n) {
    var t = (et.indices || [])[n] || "";
    var c = et.cachette ? cachetteChoisie(av, et.cachette) : null;
    var ind = c ? c.indice : "Cherche bien dans la maison, tu vas trouver !";
    return String(t).replace(/\{cachette\}/g, ind).replace(/\{lieu\}/g, c ? c.lieu : "");
  }

  /* ---------- Partie ---------- */
  function partie(av) {
    var e = eav(av.id);
    if (!e.partie) e.partie = { i: -1, phase: "intro", indices: {}, essais: {}, trouve: {}, saisie: [], mesures: {} };
    e.partie.mesures = e.partie.mesures || {};
    return e.partie;
  }
  function nouvellePartie(av) {
    eav(av.id).partie = { i: -1, phase: "intro", indices: {}, essais: {}, trouve: {}, saisie: [], mesures: {} };
    sauver();
  }

  /* ---------- Navigation ---------- */
  function aller(h) { if (location.hash === h) rendre(); else location.hash = h; }
  window.addEventListener("hashchange", function () { VOIX.stop(); if (typeof arreterChrono === "function") arreterChrono(); rendre(); window.scrollTo(0, 0); });

  function barre(titre, retour, extra) {
    return '<header class="barre">' +
      (retour ? '<a class="btn-rond" href="' + retour + '" aria-label="Retour">◀</a>' : '<span class="barre-vide"></span>') +
      '<h1 class="barre-titre">' + titre + '</h1>' + (extra || '<span class="barre-vide"></span>') + '</header>';
  }

  /* ---------- Écran : accueil ---------- */
  function paysage() {
    return '<svg class="paysage" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M0 70 Q 60 30 130 62 T 260 52 T 400 60 L400 120 L0 120 Z" fill="#cfe3c4"/>' +
      '<path d="M0 92 Q 90 62 190 88 T 400 82 L400 120 L0 120 Z" fill="#a9cf9b"/>' +
      '<path d="M20 104 C 90 80, 150 112, 220 96 S 340 80, 392 98" stroke="#fbf3e4" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" fill="none"/></svg>';
  }
  function carteAventure(av) {
    var fini = !!etat.tampons[av.id];
    var e = eav(av.id);
    var enCours = e.partie && e.partie.phase !== "intro" && e.partie.phase !== "fin";
    return '<a class="carte-av' + (estScience(av) ? " carte-science" : "") + '" href="#/aventure/' + esc(av.id) + '" data-collection="' + collection(av) + '" style="--c:' + esc(av.couleur || "#e07a5f") + '">' +
      '<div class="carte-av-image"><span class="carte-av-drapeau">' + esc(av.drapeau || "🌍") + '</span><span class="carte-av-emoji">' + esc(av.emoji || (av.fin && av.fin.tampon && av.fin.tampon.emoji) || "✉️") + '</span>' +
      '<span class="timbre-mini">' + niveauCourt(av.niveau) + '</span></div>' +
      '<div class="carte-av-corps"><div class="carte-av-pays">' + (estScience(av) ? "🔬 Petit scientifique · " : "✈️ Voyage · ") + esc(av.pays) + '</div>' +
      '<h3>' + esc(av.titre) + '</h3>' +
      '<div class="puces"><span class="puce">👧 ' + esc(av.age) + '</span><span class="puce">⏱️ ' + esc(av.dureeJeu) + '</span><span class="puce">' + niveauTxt(av.niveau) + '</span></div>' +
      '<div class="carte-av-bas">' + (av.gratuit ? '<span class="badge badge-gratuit">Gratuite</span>' : '<span class="badge badge-abo">Avec l’abonnement</span>') +
      (fini ? '<span class="badge badge-fini">✔ Tampon gagné</span>' : '') + (enCours ? '<span class="badge badge-cours">▶ En cours</span>' : '') + '</div></div></a>';
  }
  function carteTeaser(t) {
    return '<div class="carte-av teaser' + (estScience(t) ? " carte-science" : "") + '" data-collection="' + collection(t) + '" style="--c:' + esc(t.couleur) + '" aria-label="Bientôt : ' + esc(t.titre) + '">' +
      '<div class="carte-av-image"><span class="carte-av-drapeau">' + esc(t.drapeau) + '</span><span class="carte-av-emoji">' + esc(t.emoji) + '</span></div>' +
      '<div class="carte-av-corps"><div class="carte-av-pays">' + (estScience(t) ? "🔬 Petit scientifique · " : "✈️ Voyage · ") + esc(t.pays) + '</div><h3>' + esc(t.titre) + '</h3>' +
      (t.niveau || t.dureeJeu ? '<div class="puces">' + (t.dureeJeu ? '<span class="puce">⏱️ ' + esc(t.dureeJeu) + '</span>' : "") + (t.niveau ? '<span class="puce">' + niveauTxt(t.niveau) + '</span>' : "") + '</div>' : "") +
      '<div class="carte-av-bas"><span class="badge badge-abo">Avec l’abonnement</span></div></div><span class="tampon-bientot">Bientôt</span></div>';
  }
  function tamponHTML(t, rot, petit) {
    return '<div class="tampon' + (petit ? " petit" : "") + '" style="--c:' + esc(t.couleur || "#e07a5f") + ';--r:' + (rot || 0) + 'deg">' +
      '<span class="tampon-emoji">' + esc(t.emoji || "⭐") + '</span><span class="tampon-texte">' + esc(t.texte || "") + '</span></div>';
  }
  function passeportHTML() {
    var cases = AV.filter(function (av) { return !estScience(av); }).map(function (av, i) {
      var t = av.fin && av.fin.tampon;
      if (etat.tampons[av.id] && t) return '<div class="case-tampon pleine">' + tamponHTML(t, (i % 2 ? 8 : -10), true) + '<span class="case-legende">' + esc(av.pays) + '</span></div>';
      return '<div class="case-tampon"><span class="case-vide">' + esc(av.drapeau || "?") + '</span><span class="case-legende">' + esc(av.pays) + '</span></div>';
    }).join("") + (window.TEASERS || []).filter(function (t) { return !estScience(t); }).map(function (t) {
      return '<div class="case-tampon"><span class="case-vide">✨</span><span class="case-legende">' + esc(t.pays) + '</span></div>';
    }).join("");
    var diplomes = AV.filter(estScience).map(function (av, i) {
      var t = av.fin && av.fin.tampon;
      var leg = esc((t && t.texte) || av.titre);
      if (etat.tampons[av.id] && t) return '<div class="case-tampon pleine">' + tamponHTML(t, (i % 2 ? 8 : -10), true) + '<span class="case-legende">' + leg + '</span></div>';
      return '<div class="case-tampon"><span class="case-vide">' + esc(av.emoji || "🔬") + '</span><span class="case-legende">' + leg + '</span></div>';
    }).join("");
    var nb = Object.keys(etat.tampons).length;
    return '<section class="passeport" id="passeport"><div class="passeport-entete"><span class="passeport-logo">🌍</span><div>' +
      '<div class="passeport-mot">Passeport de voyage</div>' +
      '<label class="passeport-nom">Voyageur : <input id="prenom" data-action="prenom" maxlength="20" placeholder="ton prénom" value="' + esc(etat.prenom) + '" autocomplete="off"></label></div></div>' +
      '<div class="passeport-compte">' + (nb ? nb + (nb > 1 ? " tampons gagnés" : " tampon gagné") + " ✨" : "Ton premier tampon t’attend au bout de l’aventure !") + '</div>' +
      '<div class="grille-tampons">' + cases + '</div>' +
      (diplomes ? '<div class="passeport-mot diplome-titre">🔬 Diplômes de petit scientifique</div><div class="grille-tampons grille-diplomes">' + diplomes + '</div>' : "") + '</section>';
  }
  function barreFiltres() {
    function puce(f, v, txt) {
      return '<button class="filtre' + (filtres[f] === v ? " actif" : "") + '" data-action="filtre" data-f="' + f + '" data-v="' + v + '" aria-pressed="' + (filtres[f] === v) + '">' + txt + '</button>';
    }
    return '<div class="filtres" id="filtres">' +
      '<div class="filtre-ligne"><span class="filtre-nom">Envie</span>' + puce("collection", "tout", "Toutes") + puce("collection", "voyage", "✈️ Voyages") + puce("collection", "science", "🔬 Petit scientifique") + '</div>' +
      '<div class="filtre-ligne"><span class="filtre-nom">Matériel</span>' + puce("niveau", "tout", "Tout") + puce("niveau", "1", "🟢 Déjà à la maison") + puce("niveau", "2", "🟡 Petits achats") + '</div>' +
      '<div class="filtre-ligne"><span class="filtre-nom">Durée</span>' + puce("duree", "tout", "Toutes") + puce("duree", "courte", "⏱️ 40 min ou moins") + puce("duree", "longue", "⏱️ Une grande soirée") + '</div></div>';
  }
  function garde(x) {
    return (filtres.collection === "tout" || collection(x) === filtres.collection) &&
      (filtres.niveau === "tout" || String(x.niveau || 1) === filtres.niveau) &&
      (filtres.duree === "tout" || dureeCat(x.dureeJeu) === filtres.duree);
  }
  function catalogueHTML() {
    var avs = AV.filter(garde), ts = (window.TEASERS || []).filter(garde);
    var nb = avs.length;
    return '<p class="compte-idees" id="compte-idees">' + (nb ? nb + (nb > 1 ? " aventures prêtes à jouer" : " aventure prête à jouer") + (ts.length ? " · " + ts.length + " bientôt" : "") : "Ce mélange arrive bientôt : essaie un autre filtre, d’autres idées t’attendent !") + '</p>' +
      '<div class="catalogue" id="catalogue">' + avs.map(carteAventure).join("") + ts.map(carteTeaser).join("") + '</div>';
  }
  function cheminHTML() {
    var suiv = prochaine(), html = "", cote = 0;
    AV.forEach(function (av) {
      var fini = !!etat.tampons[av.id], c = esc(av.couleur || "#e07a5f");
      var lieu = '<span class="etape-lieu">' + esc(av.drapeau || "") + " " + esc(av.pays) + '</span>';
      if (av === suiv) {
        html += '<a class="etape-chemin actuelle" href="#/aventure/' + esc(av.id) + '" data-id="' + esc(av.id) + '" style="--c:' + c + '">' +
          '<span class="pepin-ici">' + PEPIN.velo({ classe: "pepin-velo" }) + '</span>' +
          '<span class="etape-grande"><span class="etape-emoji">' + esc(av.emoji || "✉️") + '</span>' + lieu +
          '<span class="etape-titre">' + esc(av.titre) + '</span><span class="btn btn-principal etape-go">▶ On y va !</span></span></a>';
        return;
      }
      cote++;
      var classe = "etape-chemin " + (cote % 2 ? "cote-g" : "cote-d");
      if (fini) {
        var t = (av.fin && av.fin.tampon) || { texte: av.pays, couleur: av.couleur, emoji: "⭐" };
        html += '<a class="' + classe + ' faite" href="#/aventure/' + esc(av.id) + '" data-id="' + esc(av.id) + '" style="--c:' + c + '" aria-label="Rejouer : ' + esc(av.titre) + '">' +
          '<span class="etape-rond">' + tamponHTML(t, cote % 2 ? -10 : 8, true) + '</span>' + lieu + '<span class="etape-rejouer">🔁</span></a>';
      } else if (debloquee(av)) {
        html += '<a class="' + classe + ' ouverte" href="#/aventure/' + esc(av.id) + '" data-id="' + esc(av.id) + '" style="--c:' + c + '">' +
          '<span class="etape-rond"><span class="etape-emoji">' + esc(av.emoji || "✉️") + '</span></span>' + lieu + '</a>';
      } else {
        html += '<button class="' + classe + ' verrou" data-action="verrou" data-id="' + esc(av.id) + '" style="--c:' + c + '" aria-label="Plus tard : ' + esc(av.titre) + '">' +
          '<span class="etape-rond"><span class="etape-emoji">' + esc(av.emoji || "✉️") + '</span><span class="cadenas">🔒</span></span>' + lieu + '</button>';
      }
    });
    (window.TEASERS || []).forEach(function (t) {
      cote++;
      html += '<button class="etape-chemin ' + (cote % 2 ? "cote-g" : "cote-d") + ' verrou bientot" data-action="bientot" style="--c:' + esc(t.couleur) + '" aria-label="Bientôt : ' + esc(t.titre) + '">' +
        '<span class="etape-rond"><span class="etape-emoji">' + esc(t.emoji) + '</span><span class="cadenas">🔒</span></span>' +
        '<span class="etape-lieu">' + esc(t.drapeau) + " " + esc(t.pays) + '</span><span class="tampon-bientot">Bientôt</span></button>';
    });
    return '<section class="chemin" id="chemin"><svg class="chemin-trace" aria-hidden="true"><path id="chemin-route" d=""/></svg>' +
      '<div class="chemin-depart">🎄 Départ</div>' + html + '<div class="chemin-arrivee">🌍</div></section>';
  }
  /* Route en pointillés qui relie les étapes du chemin (tracée après l'affichage, selon leur place réelle). */
  function tracerChemin() {
    var ch = document.getElementById("chemin"), route = document.getElementById("chemin-route");
    if (!ch || !route) return;
    var b = ch.getBoundingClientRect();
    var pts = [].map.call(ch.querySelectorAll(".chemin-depart, .etape-chemin, .chemin-arrivee"), function (el) {
      var r = (el.querySelector(".etape-rond, .etape-grande") || el).getBoundingClientRect();
      return [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top];
    });
    var svg = route.parentNode;
    svg.setAttribute("viewBox", "0 0 " + Math.round(b.width) + " " + Math.round(b.height));
    svg.setAttribute("width", Math.round(b.width)); svg.setAttribute("height", Math.round(b.height));
    var d = pts.length ? "M " + pts[0].join(" ") : "";
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], z = pts[i], my = (a[1] + z[1]) / 2;
      d += " C " + a[0] + " " + my + " " + z[0] + " " + my + " " + z[0] + " " + z[1];
    }
    route.setAttribute("d", d);
  }
  window.addEventListener("resize", tracerChemin);
  function messageAccueil() {
    var suiv = prochaine();
    if (!suiv) return P().accueilTout;
    return Object.keys(etat.tampons).some(function (id) { return !!trouver(id); }) ? P().accueilSuite(suiv) : P().accueilDebut(suiv);
  }
  function ecranChemin() {
    var nom = window.APP_NOM || "Kazaventure";
    var msg = messageAccueil();
    app.innerHTML = '<div class="accueil accueil-chemin"><section class="ciel ciel-court">' +
      '<div class="soleil"></div><div class="nuage n1"></div><div class="nuage n2"></div>' +
      '<div class="titre-app"><h1>' + esc(nom) + '</h1><p>' + esc(window.APP_SOUS_TITRE || "") + '</p></div>' + paysage() + '</section>' +
      '<section class="bulle-pepin"><div class="bulle"><p id="bulle-texte">' + esc(msg) + '</p>' + son(msg) + '</div></section>' +
      cheminHTML() +
      '<section class="section">' + passeportHTML() + '</section>' +
      '<section class="section"><a class="lien-parents" href="noel/" id="revoir-lettre">📜 Revoir la lettre de Pépin</a> <a class="lien-parents" href="#/parents">🔐 Espace des grands</a></section>' +
      '<footer class="pied">' + esc(nom) + ' · version ' + esc(window.APP_VERSION || "") + '</footer></div>';
    tracerChemin();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(tracerChemin);
    setTimeout(tracerChemin, 300);
    VOIX.auto(msg);
  }
  function direPepin(texte) {
    var bulle = document.getElementById("bulle-texte");
    if (bulle) bulle.textContent = texte;
    VOIX.dire(texte);
  }

  /* ---------- Écran : espace des grands (parent) ---------- */
  function PA() { return window.PARENTS; }
  function prenomEnfant() { return etat.prenom || window.PRENOM_ENFANT || "Éloha"; }
  function ecranParents() {
    var suiv = prochaine(), d = PA().lire();
    var liste = AV.map(function (av, i) {
      var etatTxt = etat.tampons[av.id] ? "✔ tampon gagné" : av === suiv ? "▶ prochaine aventure" : debloquee(av) ? "🔓 ouverte" : "🔒 s’ouvre après l’étape " + i;
      var a = PA().avancement(av, eav(av.id), d);
      var items = a.items.map(function (x) {
        return '<li><label class="coche coche-petite"><input type="checkbox" data-pa="coche" data-av="' + esc(av.id) + '" data-cle="' + esc(x.cle) + '"' + (x.fait ? " checked" : "") + '>' +
          '<span class="coche-boite"></span><span class="coche-texte">' + esc(x.label) + '</span></label>' +
          '<a class="pa-lien" href="' + esc(x.lien) + '"' + (/^print/.test(x.lien) ? ' target="_blank" rel="noopener"' : "") + ' aria-label="Ouvrir">›</a></li>';
      }).join("");
      var soucis = (d.soucis || []).filter(function (s) { return s.av === av.id; }).length;
      return '<li class="pa-av" data-id="' + esc(av.id) + '" style="--c:' + esc(av.couleur || "#e07a5f") + '">' +
        '<div class="pa-tete"><span class="pa-emoji">' + esc(av.emoji || av.drapeau || "✉️") + '</span><div><b>' + (i + 1) + '. ' + esc(av.titre) + '</b><br><small>' + etatTxt + '</small></div></div>' +
        '<div class="progression pa-prog"><div class="progression-barre" style="width:' + a.pct + '%"></div><span>Préparation : ' + a.faits + ' / ' + a.total + (a.complet ? " · ✅ tout est prêt" : "") + '</span></div>' +
        '<details class="pa-check"' + (a.complet ? "" : " open") + '><summary>📋 Check-list d’avant la partie</summary><ul class="pa-items">' + items + '</ul>' +
        '<label class="coche pa-pret"><input type="checkbox" data-pa="pret" data-av="' + esc(av.id) + '"' + (a.pret ? " checked" : "") + '><span class="coche-boite"></span><span class="coche-texte"><b>🚀 Prêt : je peux donner l’appli à ' + esc(prenomEnfant()) + '</b></span></label></details>' +
        (soucis ? '<p class="pa-souci-note">🐛 ' + soucis + ' souci' + (soucis > 1 ? "s" : "") + ' noté' + (soucis > 1 ? "s" : "") + ' : voir plus bas</p>' : "") +
        '<div class="pa-boutons">' +
        '<a class="btn btn-sec" href="#/mj/' + esc(av.id) + '" data-pa-lien="preparer">🛠️ Préparer</a>' +
        '<a class="btn btn-principal" href="#/essai/' + esc(av.id) + '" data-pa-lien="tester">🧪 Tester l’aventure</a>' +
        '<a class="btn btn-sec" href="print.html?id=' + encodeURIComponent(av.id) + '" target="_blank" rel="noopener">🖨️ Imprimer les fiches</a>' +
        '<a class="btn btn-sec" href="#/parents/courses/' + esc(av.id) + '">🛒 Courses</a></div></li>';
    }).join("");
    var soucisHTML = (d.soucis || []).map(function (s, i) {
      var av = trouver(s.av);
      return '<li><b>' + esc(av ? (av.emoji || "") + " " + av.titre : s.av) + '</b> · ' + esc(s.etape) + '<br>' + esc(s.texte) +
        '<button class="btn-lien" data-pa="souci-effacer" data-i="' + i + '">✔ Réglé, je l’enlève</button></li>';
    }).join("");
    var lc = PA().courses(AV, d.deja), r = PA().reste(lc);
    var fl = flash; flash = "";
    app.innerHTML = barre("Espace des grands", "#/") + '<main class="page parents">' +
      (fl ? '<p class="pa-flash" id="pa-flash" role="status">' + esc(fl) + '</p>' : "") +
      '<div class="mj-intro">' + PEPIN.tete({ classe: "mj-tete" }) + '<p>Bienvenue, maître du jeu ! Pour chaque aventure : prépare, teste une fois en mode essai, puis lance la partie avec ' + esc(prenomEnfant()) + '.</p></div>' +
      '<a class="btn btn-sec pa-courses" href="#/parents/courses">🛒 La liste de courses de tout le voyage<small>' + (r.nb ? r.nb + " objet" + (r.nb > 1 ? "s" : "") + " à acheter · " + prixTxt(r) : "tout est réuni ✔") + ' · ♻️ objets réutilisés d’une aventure à l’autre</small></a>' +
      '<h3 class="titre-section">🗺️ Les aventures</h3><ol class="liste-parcours pa-liste">' + liste + '</ol>' +
      (soucisHTML ? '<h3 class="titre-section">🐛 Les soucis notés pendant les essais</h3><ul class="pa-soucis" id="pa-soucis">' + soucisHTML + '</ul>' +
        '<div class="actions"><button class="btn btn-sec" data-pa="soucis-copier">📋 Copier les soucis pour les envoyer</button>' +
        '<textarea class="champ pa-soucis-texte" id="pa-soucis-texte" readonly rows="4">' + esc(textesSoucis(d)) + '</textarea></div>' : "") +
      '<h3 class="titre-section">⚙️ Le chemin</h3><div class="actions">' +
      (etat.toutDebloque
        ? '<button class="btn btn-sec" data-action="reverrouiller">🔒 Revenir au chemin étape par étape</button>'
        : '<button class="btn btn-sec" data-action="tout-debloquer">🔓 Débloquer tout le chemin</button>') +
      '<button class="btn btn-sec" data-action="parcours-zero">🔁 Remettre le parcours à zéro</button>' +
      '<p class="message" id="parents-msg" aria-live="polite"></p></div></main>';
  }
  function prixTxt(r) { return r.min === r.max ? "environ " + PA().euros(r.min) : "environ " + PA().euros(r.min) + " à " + PA().euros(r.max); }
  function textesSoucis(d) {
    return (d.soucis || []).map(function (s) { var av = trouver(s.av); return "• " + (av ? av.titre : s.av) + " — " + s.etape + " : " + s.texte; }).join("\n");
  }
  /* Liste de courses unifiée (tout le voyage, ou une seule aventure) */
  function ecranCourses(seule) {
    var d = PA().lire();
    var lc = PA().courses(AV, d.deja);
    if (seule) lc = lc.filter(function (g) { return g.entrees.some(function (x) { return x.av === seule; }); });
    var r = PA().reste(lc);
    var nbReu = lc.filter(function (g) { return g.reutilisable && g.aventures.length > 1; }).length;
    function ligne(g) {
      var ent = seule ? g.entrees.filter(function (x) { return x.av === seule; })[0] : null;
      var avant = seule && ent ? PA().dejaAchete(AV, seule, ent.m) : null;
      var nom = seule && ent ? ent.m.nom : g.nom;
      return '<li class="pa-objet' + (g.deja ? " deja" : "") + '" data-cle="' + esc(g.cle) + '"><label class="coche"><input type="checkbox" data-pa="deja" data-cle="' + esc(g.cle) + '"' + (g.deja ? " checked" : "") + '>' +
        '<span class="coche-boite"></span><span class="coche-texte"><b>' + esc(nom) + '</b>' +
        (g.prixTexte ? ' <span class="prix">' + esc(g.prixTexte) + '</span>' : "") + (g.ou ? '<br><small class="pa-ou">🏪 ' + esc(g.ou) + '</small>' : "") +
        '<br><span class="pa-tags"><span class="puce petite ' + (g.reutilisable ? "reu" : "conso") + '">' + (g.reutilisable ? "♻️ réutilisable" : "🍋 consommable") + '</span>' +
        '<span class="pa-utile">utile dans : ' + g.aventures.map(function (a) { return '<span title="' + esc(a.titre) + '">' + esc(a.emoji || a.drapeau || "✉️") + '</span>'; }).join(" ") + '</span></span>' +
        (avant ? '<br><span class="pa-avant">✔ Déjà acheté pour une aventure précédente : ' + esc(avant.emoji || "") + " " + esc(avant.titre) + '</span>' : "") +
        (g.recup ? '<br><span class="pa-recup">💡 Récup : ' + esc(g.recup) + '</span>' : "") +
        '<br><small class="pa-deja-txt">' + (g.deja ? "✔ Je l’ai déjà" : "Je l’ai déjà ? coche la case") + '</small></span></label></li>';
    }
    function bloc(titre, f) { var l = lc.filter(f); return l.length ? '<h3 class="titre-section">' + titre + '</h3><ul class="liste-materiel pa-objets">' + l.map(ligne).join("") + '</ul>' : ""; }
    var filtres = '<div class="pa-filtres"><a class="puce' + (seule ? "" : " active") + '" href="#/parents/courses">Tout le voyage</a>' +
      AV.map(function (a) { return '<a class="puce' + (seule === a ? " active" : "") + '" href="#/parents/courses/' + esc(a.id) + '" title="' + esc(a.titre) + '" aria-label="' + esc(a.titre) + '">' + esc(a.emoji || a.drapeau || "✉️") + '</a>'; }).join("") + '</div>';
    app.innerHTML = barre("🛒 Les courses", "#/parents") + '<main class="page parents courses">' +
      '<div class="boite-texte colonne pa-resume" id="pa-resume"><div><b>Reste à acheter : ' + (r.nb ? r.nb + " objet" + (r.nb > 1 ? "s" : "") + " · " + prixTxt(r) : "tout est réuni ✔") + '</b></div>' +
      (r.options ? '<div>✨ En option : ' + r.options + ' idée' + (r.options > 1 ? "s" : "") + ' en plus</div>' : "") +
      '<div>♻️ ' + nbReu + ' objet' + (nbReu > 1 ? "s" : "") + ' resservent d’une aventure à l’autre : achetés une fois, gardés pour la suite.</div></div>' +
      filtres +
      (seule ? '<p class="conseil">' + esc(seule.emoji || "") + ' ' + esc(seule.titre) + ' : coche ce que tu as déjà, la liste se met à jour.</p>' : '<p class="conseil">💚 Coche ce que tu as déjà : la liste se met à jour. Les objets réutilisables servent à plusieurs aventures, garde-les dans une boîte « Kazaventure ».</p>') +
      bloc("🛒 À acheter", function (g) { return g.aAcheter && !g.facultatif; }) +
      bloc("🏠 À trouver à la maison", function (g) { return !g.aAcheter && !g.facultatif; }) +
      bloc("✨ En option", function (g) { return g.facultatif; }) +
      '<div class="actions"><a class="btn btn-principal" href="#/parents">◀ Retour à l’espace des grands</a></div></main>';
  }

  function ecranAccueil() {
    if (!VENTE) return ecranChemin();
    var nom = window.APP_NOM || "Escape Home";
    var html = '<div class="accueil"><section class="ciel">' +
      '<div class="soleil"></div><div class="nuage n1"></div><div class="nuage n2"></div>' +
      '<div class="titre-app"><h1>' + esc(nom) + '</h1><p>' + esc(window.APP_SOUS_TITRE || "") + '</p></div>' +
      '<div class="pepin-route">' + PEPIN.velo({ classe: "pepin-velo" }) + '</div>' + paysage() + '</section>' +
      '<section class="bulle-pepin"><div class="bulle"><p>Coucou, moi c’est <b>Pépin</b> ! Je fais le tour du monde à vélo. Je t’envoie des défis de chaque pays, et à La Réunion, des expériences de scientifique. On part ensemble ?</p>' +
      son("Coucou, moi c'est Pépin ! Je fais le tour du monde à vélo. Je t'envoie des défis de chaque pays, et à La Réunion, des expériences de scientifique. On part ensemble ?") + '</div></section>' +
      '<section class="section catalogue-idees"><h2 class="accroche">Une aventure ce soir, avec ce que tu as sous la main ✨</h2>' +
      '<p class="accroche-sous">Pour les parents : choisis une idée selon l’envie, le matériel et le temps de ce soir.</p>' +
      (window.FILTRES_CATALOGUE !== false ? barreFiltres() : "") + catalogueHTML() + '</section>' +
      '<section class="section">' + passeportHTML() + '</section>' +
      '<section class="section"><a class="carte-abo" href="#/abonnement"><span class="carte-abo-emoji">🎒</span><span><b>Le grand voyage de Pépin</b><br>Un nouveau pays chaque mois, pour toute la famille.</span><span class="fleche">➜</span></a></section>' +
      '<footer class="pied">' + esc(nom) + ' · version ' + esc(window.APP_VERSION || "") + ' · fait avec amour pour les familles voyageuses</footer></div>';
    app.innerHTML = html;
  }

  /* ---------- Écran : abonnement (démonstration) ---------- */
  function ecranAbonnement() {
    var d = window.ABONNEMENT_DEMO || { prix: "6,90 €", periode: "par mois" };
    app.innerHTML = barre("L’abonnement", "#/") + '<main class="page abo">' +
      '<div class="abo-carte"><div class="abo-pepin">' + PEPIN.coucou({ classe: "pepin-coucou" }) + '</div>' +
      '<h2>Le grand voyage de Pépin</h2><p class="abo-prix"><b>' + esc(d.prix) + '</b> ' + esc(d.periode) + '</p>' +
      '<ul class="liste-check"><li>Toutes les aventures du catalogue</li><li>Un nouveau pays chaque mois</li><li>Des aventures 🟢 tout à la maison et 🟡 petits achats</li><li>Le passeport qui se remplit de tampons</li><li>Résiliable en un clic, à tout moment</li></ul>' +
      '<button class="btn btn-principal" data-action="abo-demo">Je découvre</button>' +
      '<p class="note" id="abo-note" hidden>Ceci est une démonstration : l’abonnement ouvre bientôt. En attendant, les aventures gratuites vous attendent dès ce soir ! 🎉</p></div></main>';
  }

  /* ---------- Écran : fiche aventure ---------- */
  function ecranFiche(av) {
    var e = eav(av.id);
    var mat = (av.materiel || []).map(function (m) {
      return '<li><label class="coche"><input type="checkbox" data-action="materiel" data-id="' + esc(m.id) + '"' + (e.materiel[m.id] ? " checked" : "") + '>' +
        '<span class="coche-boite"></span><span class="coche-texte">' + esc(m.nom) + (m.aAcheter ? ' <span class="prix">à acheter' + (m.prix ? " · " + esc(m.prix) : "") + (m.ou ? " · " + esc(m.ou) : "") + '</span>' : (m.facultatif ? "" : ' <span class="maison">déjà à la maison</span>')) + '</span></label></li>';
    }).join("");
    var prepFaites = (av.preparation || []).filter(function (p) { return e.prep[p.id]; }).length;
    var p = e.partie;
    var enCours = p && p.phase !== "intro" && p.phase !== "fin";
    var avc = PA().avancement(av, e, PA().lire());
    app.innerHTML = barre(esc(av.pays) + " " + esc(av.drapeau || ""), "#/") + '<main class="page fiche" style="--c:' + esc(av.couleur || "#e07a5f") + '">' +
      '<div class="fiche-hero"><div class="fiche-emoji">' + esc(av.emoji || av.drapeau || "✉️") + '</div><h2>' + esc(av.titre) + '</h2>' +
      '<div class="puces"><span class="puce">' + (estScience(av) ? "🔬 Petit scientifique" : "✈️ Voyage") + '</span><span class="puce">👧 ' + esc(av.age) + '</span><span class="puce">⏱️ Jeu ' + esc(av.dureeJeu) + '</span><span class="puce">🧰 Préparation ' + esc(av.dureePrep) + '</span><span class="puce">👨‍👩‍👧 ' + esc(av.joueurs) + '</span><span class="puce">' + niveauTxt(av.niveau) + '</span></div></div>' +
      '<div class="boite-texte"><p>' + esc(av.resume) + '</p>' + son(av.resume) + '</div>' +
      '<h3 class="titre-section">🎒 Ce qu’on découvre</h3><ul class="liste-check">' + (av.apprentissages || []).map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + '</ul>' +
      '<h3 class="titre-section">🧺 Le matériel</h3><ul class="liste-materiel">' + mat + '</ul>' +
      '<div class="actions">' +
      (estScience(av) ? '<p class="conseil">🧪 Le parent fait la démonstration et garde les gestes délicats ; l’enfant observe, devine et construit.</p>' : "") +
      '<a class="btn btn-mj" href="#/mj/' + esc(av.id) + '">🧭 Préparer l’aventure<small>espace du maître du jeu · ' + prepFaites + '/' + (av.preparation || []).length + ' étapes prêtes</small></a>' +
      (avc.complet ? "" : '<a class="prep-alerte" href="#/parents" data-prep-alerte="1">⚠️ Pour les grands : préparation en cours (' + avc.faits + ' / ' + avc.total + ')</a>') +
      '<a class="btn btn-principal" href="#/jeu/' + esc(av.id) + '" data-action="jouer">' + (enCours ? "▶ On reprend le voyage !" : "▶ On joue !") + '</a>' +
      '</div></main>';
  }

  /* ---------- Porte parent ---------- */
  function mjOuvert() { try { return sessionStorage.getItem("eh.mj") === "1"; } catch (e) { return false; } }
  var question = null;
  function ecranPorte(suite) {
    if (!question) { var a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4); question = { a: a, b: b, saisie: "" }; }
    app.innerHTML = barre("Maître du jeu", "#/") + '<main class="page porte"><div class="porte-carte">' +
      '<div class="porte-cadenas">🔐</div><h2>Espace des grands</h2><p>Pour entrer, réponds à la question :</p>' +
      '<p class="porte-question" id="porte-q">Combien font ' + question.a + ' × ' + question.b + ' ?</p>' +
      '<div class="ecran-saisie" id="porte-saisie">' + (esc(question.saisie) || "&nbsp;") + '</div>' +
      clavier("porte") + '<p class="message" id="porte-msg" aria-live="polite"></p></div></main>';
    app.dataset.suite = suite;
  }
  function clavier(cible) {
    var t = "";
    [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (n) { t += '<button class="touche" data-action="touche" data-cible="' + cible + '" data-v="' + n + '">' + n + '</button>'; });
    t += '<button class="touche touche-sec" data-action="touche" data-cible="' + cible + '" data-v="efface" aria-label="Effacer">⌫</button>';
    t += '<button class="touche" data-action="touche" data-cible="' + cible + '" data-v="0">0</button>';
    t += '<button class="touche touche-ok" data-action="touche" data-cible="' + cible + '" data-v="ok" aria-label="Valider">✓</button>';
    return '<div class="clavier">' + t + '</div>';
  }

  /* ---------- Écran : préparation du maître du jeu ---------- */
  function ecranMJ(av) {
    var e = eav(av.id);
    var tresors = (av.tresors || []).map(function (t, i) {
      return '<label class="radio"><input type="radio" name="tresor" data-action="tresor" value="' + i + '"' + (e.tresor === i ? " checked" : "") + '><span>' + esc(t) + '</span></label>';
    }).join("");
    var lieux = {};
    var cach = (av.cachettes || []).map(function (c) {
      var ch = e.cachettes[c.id] || { type: "suggestion", index: 0 };
      var choisie = cachetteChoisie(av, c.id);
      lieux[choisie.lieu] = (lieux[choisie.lieu] || 0) + 1;
      var opts = (c.suggestions || []).map(function (s, i) {
        return '<option value="' + i + '"' + (ch.type === "suggestion" && ch.index === i ? " selected" : "") + '>' + esc(s.lieu) + '</option>';
      }).join("") + '<option value="perso"' + (ch.type === "perso" ? " selected" : "") + '>✏️ Une autre cachette…</option>';
      return '<div class="cachette" data-cachette="' + esc(c.id) + '"><div class="cachette-objet">📍 ' + esc(c.objet) + '</div>' +
        '<select class="choix-lieu" data-action="lieu" data-id="' + esc(c.id) + '" aria-label="Cachette de ' + esc(c.objet) + '">' + opts + '</select>' +
        (ch.type === "perso" ? '<input class="champ" data-action="lieu-perso" data-id="' + esc(c.id) + '" placeholder="Où ? (ex. : dans la boîte aux lettres)" value="' + esc(ch.lieu || "") + '">' +
          '<input class="champ" data-action="indice-perso" data-id="' + esc(c.id) + '" placeholder="Ton indice pour l’enfant (facultatif)" value="' + esc(ch.indice || "") + '">' : "") +
        '<div class="cachette-indice">💬 Indice pour l’enfant : « ' + esc(choisie.indice) + ' »</div></div>';
    }).join("");
    var doublon = Object.keys(lieux).some(function (k) { return lieux[k] > 1; });
    var prep = (av.preparation || []).map(function (p, i) {
      var c = p.cachette ? cachetteChoisie(av, p.cachette) : null;
      var imp = p.imprimable ? (av.imprimables || []).filter(function (x) { return x.id === p.imprimable; })[0] : null;
      var mats = (p.materiel || []).map(function (mid) { var m = (av.materiel || []).filter(function (x) { return x.id === mid; })[0]; return m ? '<span class="puce petite">' + esc(m.nom.split(/[(,:]/)[0]) + '</span>' : ""; }).join("");
      return '<li class="prep' + (e.prep[p.id] ? " faite" : "") + '"><label class="coche"><input type="checkbox" data-action="prep" data-id="' + esc(p.id) + '"' + (e.prep[p.id] ? " checked" : "") + '><span class="coche-boite"></span>' +
        '<span class="coche-texte"><b>' + (i + 1) + '. ' + esc(p.titre) + '</b><br>' + esc(p.texte) +
        (imp ? '<br><span class="prep-info">📄 ' + esc(imp.titre) + '</span>' : "") +
        (c ? '<br><span class="prep-info">📍 Cachette : <b>' + esc(c.lieu) + '</b></span>' : "") +
        (mats ? '<br>' + mats : "") + '</span></label></li>';
    }).join("");
    var faites = (av.preparation || []).filter(function (p) { return e.prep[p.id]; }).length;
    var total = (av.preparation || []).length || 1;
    var num = 0;
    app.innerHTML = barre("Maître du jeu", "#/aventure/" + esc(av.id), '<a class="btn-rond" href="#/mj/' + esc(av.id) + '/partie" aria-label="Tableau de bord">📋</a>') +
      '<main class="page mj" style="--c:' + esc(av.couleur || "#e07a5f") + '">' +
      '<div class="mj-intro">' + PEPIN.tete({ classe: "mj-tete" }) + '<p>Bienvenue, maître du jeu ! Prépare l’aventure pendant que les voyageurs jouent dans une autre pièce. Durée : <b>' + esc(av.dureePrep) + '</b>.</p></div>' +
      '<div class="progression"><div class="progression-barre" style="width:' + Math.round(100 * faites / total) + '%"></div><span>' + faites + ' / ' + total + ' étapes prêtes</span></div>' +
      (tresors ? '<h3 class="titre-section">🎁 ' + (++num) + '. Le trésor du colis</h3><div class="boite-texte colonne">' + tresors + '</div>' : "") +
      (cach ? '<h3 class="titre-section">📍 ' + (++num) + '. Les cachettes</h3><p class="conseil">💡 ' + esc(av.conseilCachettes || "Choisis des cachettes à hauteur d’enfant, dans les pièces de vie.") + '</p>' +
      (doublon ? '<p class="conseil">✨ Deux objets partagent une même cachette : c’est possible, ils seront trouvés ensemble.</p>' : "") + cach : "") +
      (av.securite ? '<h3 class="titre-section">🥽 ' + (++num) + '. En toute sécurité</h3><div class="boite-texte securite"><p>' + esc(av.securite) + '</p></div>' : "") +
      '<h3 class="titre-section">📄 ' + (++num) + '. Les fiches</h3><div class="actions">' +
      '<a class="btn btn-sec" href="print.html?id=' + encodeURIComponent(av.id) + '" target="_blank" rel="noopener">🖨️ Imprimer les fiches</a>' +
      '<a class="btn btn-sec" href="print.html?id=' + encodeURIComponent(av.id) + '&mode=main" target="_blank" rel="noopener">✏️ Version à recopier à la main</a></div>' +
      '<h3 class="titre-section">✅ ' + (++num) + '. La préparation, étape par étape</h3><ol class="liste-prep">' + prep + '</ol>' +
      '<div class="actions"><a class="btn btn-principal" href="#/jeu/' + esc(av.id) + '">▶ Lancer la partie</a>' +
      '<a class="btn btn-sec" href="#/mj/' + esc(av.id) + '/partie">📋 Tableau de bord de la partie</a></div></main>';
  }

  /* ---------- Écran : tableau de bord MJ ---------- */
  function solution(et) {
    var a = attendu(et);
    if (et.type === "mj" || et.type === "defi") return "validation par toi (appui long sur le bouton vert)";
    if (et.type === "waouh" || et.type === "vraievie") return "un appui sur le gros bouton";
    if (et.type === "trouve") return "« J’ai trouvé ! »" + (a ? " puis le code " + a.join(" ") : "");
    if (et.type === "choix" || et.type === "pourquoi") {
      var o = (et.options || []).filter(function (x) { return optVal(x) === a[0]; })[0];
      return a[0] + (o && optLabel(o) ? " (" + optLabel(o) + ")" : "");
    }
    return a ? a.join(" ") : "";
  }
  function ecranTableau(av) {
    var p = partie(av);
    var n = av.etapes.length;
    var et = p.i >= 0 && p.i < n ? av.etapes[p.i] : null;
    var etat_txt = p.phase === "intro" ? "Introduction" : p.phase === "fin" ? "Aventure terminée 🎉" : "Étape " + (p.i + 1) + " / " + n + " : " + esc(et.titre) + (p.phase === "bravo" ? " (réussie)" : "");
    var rep = et ? esc(solution(et)) : "";
    var c = et && et.cachette ? cachetteChoisie(av, et.cachette) : null;
    var nbInd = et ? (p.indices[et.id] || 0) : 0;
    var liste = av.etapes.map(function (x, i) {
      var cls = i < p.i || (i === p.i && p.phase === "bravo") || p.phase === "fin" ? "faite" : i === p.i ? "courante" : "";
      return '<li class="' + cls + '">' + esc(x.visuel || "") + " " + esc(x.titre) + '</li>';
    }).join("");
    app.innerHTML = barre("Tableau de bord", "#/mj/" + esc(av.id)) + '<main class="page mj tableau" style="--c:' + esc(av.couleur || "#e07a5f") + '">' +
      '<div class="boite-texte colonne"><div class="tb-etat" id="tb-etat">' + etat_txt + '</div>' +
      (et ? '<div>🔑 Réponse : <b id="tb-reponse">' + rep + '</b></div>' + (c ? '<div>📍 Cachette : <b>' + esc(c.lieu) + '</b></div>' : "") +
        '<div>💡 Coups de pouce déjà donnés : ' + nbInd + ' / ' + (et.indices || []).length + '</div>' : "") + '</div>' +
      '<ol class="tb-liste">' + liste + '</ol>' +
      '<div class="actions">' +
      (et && p.phase === "jeu" ? '<button class="btn btn-sec" data-action="tb-indice">💡 Donner un coup de pouce</button><button class="btn btn-sec" data-action="tb-debloquer">🔓 Débloquer l’étape</button>' : "") +
      '<button class="btn btn-sec" data-action="tb-retour">⏪ Revenir à l’étape d’avant</button>' +
      '<button class="btn btn-sec" data-action="tb-recommencer">🔁 Recommencer la partie</button>' +
      '<a class="btn btn-principal" href="#/jeu/' + esc(av.id) + '">▶ Retour au jeu</a></div>' +
      '<p class="message" id="tb-msg" aria-live="polite"></p></main>';
  }

  /* ---------- Écran : jeu ---------- */
  function points(av, p) {
    return '<div class="etapes-points" aria-label="Progression">' + av.etapes.map(function (x, i) {
      var cls = i < p.i || (i === p.i && p.phase === "bravo") || p.phase === "fin" ? "fait" : i === p.i ? "actuel" : "";
      return '<span class="pt ' + cls + '">' + (cls === "fait" ? "✓" : esc(x.visuel || i + 1)) + '</span>';
    }).join("") + '</div>';
  }
  function barreJeu(av, p) {
    return '<header class="barre barre-jeu"><a class="btn-rond" href="#/aventure/' + esc(av.id) + '" aria-label="Retour à la fiche">◀</a>' + points(av, p) +
      '<a class="btn-rond" href="#/mj/' + esc(av.id) + '/partie" aria-label="Maître du jeu">🔒</a></header>';
  }
  /* ---------- Étapes de la collection science ---------- */
  function matos(av, ids) {
    return (ids || []).map(function (mid) {
      var m = (av.materiel || []).filter(function (x) { return x.id === mid; })[0];
      return m ? '<li>' + esc(m.nom) + '</li>' : "";
    }).join("");
  }
  function texteMesure(m, v) {
    if (v == null) return "";
    return v + " " + (m.unite || "");
  }
  function sciencePlus(av, et, p) {
    var h = et.animation && window.SCIENCE ? '<div class="anim-cadre">' + SCIENCE.anim(et.animation) + '</div>' : "";
    if (et.type === "waouh") {
      h += (et.materiel ? '<details class="parent-boite" open><summary>🧺 Le matériel de la démonstration</summary><ul class="liste-mat">' + matos(av, et.materiel) + '</ul></details>' : "") +
        (et.securite ? '<div class="securite"><span>🥽</span><p>' + esc(et.securite) + '</p></div>' : "") +
        (et.gestes ? '<div class="parent-boite"><div class="parent-titre">👩 Pour le parent, étape par étape</div><ol class="gestes">' + et.gestes.map(function (g, i) {
          return '<li><label class="coche"><input type="checkbox" data-action="geste" data-i="' + i + '"><span class="coche-boite"></span><span class="coche-texte">' + esc(g) + '</span></label></li>';
        }).join("") + '</ol></div>' : "");
    }
    if (et.type === "defi") {
      var m = et.mesure;
      h += (et.materiel ? '<details class="parent-boite" open><summary>🧺 Le matériel du défi</summary><ul class="liste-mat">' + matos(av, et.materiel) + '</ul></details>' : "") +
        '<div class="critere"><div class="critere-titre">🏅 C’est réussi quand…</div><p>' + esc(et.critere) + '</p>' + son(et.critere) + '</div>' +
        (et.plusFacile || et.plusDur ? '<div class="variantes">' +
          (et.plusFacile ? '<div class="variante"><b>🐣 Plus facile</b><p>' + esc(et.plusFacile) + '</p></div>' : "") +
          (et.plusDur ? '<div class="variante"><b>🦸 Plus dur</b><p>' + esc(et.plusDur) + '</p></div>' : "") + '</div>' : "");
      if (m) {
        var v = p.mesures[et.id];
        var e = eav(av.id), rec = e.resultats && e.resultats[et.id] ? e.resultats[et.id].record : null;
        h += '<div class="mesure" id="mesure"><div class="mesure-titre">📏 ' + esc(m.label) + '</div>' +
          (m.type === "chrono"
            ? '<div class="mesure-valeur" id="mesure-valeur">' + (v || 0) + ' <small>' + esc(m.unite || "s") + '</small></div><button class="btn btn-sec btn-chrono" data-action="chrono">⏱️ Lancer le chrono</button>'
            : '<div class="compteur"><button class="btn-rond btn-compte" data-action="mesure-moins" aria-label="Un de moins">−</button><div class="mesure-valeur" id="mesure-valeur">' + (v || 0) + ' <small>' + esc(m.unite || "") + '</small></div><button class="btn-rond btn-compte" data-action="mesure-plus" aria-label="Un de plus">+</button></div>') +
          (rec != null ? '<div class="mesure-record">🏆 Record de la famille : ' + esc(texteMesure(m, rec)) + '</div>' : "") + '</div>';
      }
    }
    return h;
  }
  function widget(av, et, p) {
    if (et.type === "waouh") return '<button class="btn btn-waouh" data-action="science-ok">' + esc(et.bouton || "🤩 Waouh ! On l’a vu !") + '</button>';
    if (et.type === "vraievie") return '<button class="btn btn-waouh" data-action="science-ok">' + esc(et.bouton || "🌴 Je m’en souviendrai !") + '</button>';
    if (et.type === "defi") return '<button class="btn btn-appui" data-action="appui-mj"><span class="appui-remplissage"></span><span class="appui-texte">✋ Parent : défi réussi ? Appuie longtemps ici</span></button>';
    var mode = modeSaisie(et);
    if (et.type === "trouve" && !p.trouve[et.id]) {
      return '<button class="btn btn-trouve" data-action="trouve">🙌 J’ai trouvé ' + esc(et.objet || "") + ' !</button>';
    }
    if (et.type === "mj" || (et.type === "trouve" && !mode)) {
      if (et.type === "trouve") return "";
      return '<button class="btn btn-appui" data-action="appui-mj"><span class="appui-remplissage"></span><span class="appui-texte">✋ Maître du jeu : appuie longtemps ici pour valider</span></button>';
    }
    var nb = longueur(et);
    var cases = "";
    for (var i = 0; i < nb; i++) {
      var v = p.saisie[i];
      if (mode === "couleurs") cases += '<span class="case' + (v != null ? " remplie" : "") + '"' + (v != null ? ' style="background:' + esc(couleurHex(v)) + '"' : "") + '></span>';
      else cases += '<span class="case' + (v != null ? " remplie" : "") + '">' + (v != null ? esc(v) : "") + '</span>';
    }
    var html = '<div class="cases" id="cases" aria-live="polite">' + cases + '</div>';
    if (mode === "chiffres") return html + clavier("jeu");
    if (mode === "choix") {
      return '<div class="grille-choix">' + et.options.map(function (o) {
        return '<button class="btn-choix" data-action="choix" data-v="' + esc(optVal(o)) + '"><span>' + esc(optVisuel(o)) + '</span>' + (optLabel(o) ? '<small>' + esc(optLabel(o)) + '</small>' : "") + '</button>';
      }).join("") + '</div>';
    }
    var opts = (et.options || []).map(function (o) {
      if (mode === "couleurs") return '<button class="btn-couleur" data-action="pion" data-v="' + esc(optVal(o)) + '" aria-label="' + esc(optVal(o)) + '"><span class="pastille" style="background:' + esc(couleurHex(o)) + '"></span><small>' + esc(optLabel(o) || optVal(o)) + '</small></button>';
      return '<button class="btn-symbole" data-action="pion" data-v="' + esc(optVal(o)) + '">' + esc(optVisuel(o)) + '</button>';
    }).join("");
    return html.replace('class="cases"', 'class="cases"') + '<div class="pions">' + opts + '</div>' +
      '<button class="btn-lien" data-action="efface-tout">↺ Effacer</button>';
  }
  function ecranJeu(av) {
    var p = partie(av);
    var n = av.etapes.length;
    if (p.phase === "intro") {
      var it = av.intro || {};
      app.innerHTML = barreJeu(av, p) + '<main class="page jeu" style="--c:' + esc(av.couleur || "#e07a5f") + '">' +
        '<div class="carte-postale intro"><div class="cp-timbre">' + esc(av.drapeau || "") + '</div>' +
        '<div class="intro-pepin">' + PEPIN.velo({ classe: "pepin-velo" }) + '</div>' +
        '<h2>' + esc(it.titre || av.titre) + '</h2><div class="recit"><p>' + esc(it.texte) + '</p>' + son(it.texte, it.audio) + '</div></div>' +
        '<button class="btn btn-principal" data-action="commencer">🚲 C’est parti !</button></main>';
      VOIX.auto(it.texte, it.audio);
      return;
    }
    if (p.phase === "fin") return ecranFin(av);
    var et = av.etapes[p.i];
    if (p.phase === "bravo") return ecranBravo(av, et, p);
    var nbInd = p.indices[et.id] || 0;
    var ind = "";
    for (var k = 0; k < nbInd; k++) {
      var tx = texteIndice(av, et, k);
      ind += '<div class="indice"><span class="indice-num">' + (k + 1) + '</span><p>' + esc(tx) + '</p>' + son(tx) + '</div>';
    }
    var total = (et.indices || []).length;
    app.innerHTML = barreJeu(av, p) + '<main class="page jeu" style="--c:' + esc(av.couleur || "#e07a5f") + '">' +
      '<div class="carte-postale' + (SCIENCE_TYPES[et.type] ? " carte-" + et.type : "") + '"><div class="cp-tete"><span class="cp-visuel">' + esc(et.visuel || "✉️") + '</span><div><div class="cp-num">' + (estScience(av) ? "Étape " : "Carte ") + (p.i + 1) + ' / ' + n + (SCIENCE_TYPES[et.type] ? ' · ' + SCIENCE_TYPES[et.type] : "") + '</div><h2>' + esc(et.titre) + '</h2></div></div>' +
      '<div class="recit"><p>' + esc(et.recit) + '</p>' + son(et.recit, et.audio) + '</div></div>' +
      (SCIENCE_TYPES[et.type] ? sciencePlus(av, et, p) : "") +
      (et.consigne ? '<div class="consigne"><p>' + esc(et.consigne) + '</p>' + son(et.consigne) + '</div>' : "") +
      '<div class="zone-saisie" id="zone">' + widget(av, et, p) + '</div>' +
      '<p class="message" id="msg" aria-live="polite"></p>' +
      '<div class="indices" id="indices">' + ind + '</div>' +
      (nbInd < total ? '<button class="btn btn-indice" data-action="indice">💡 Coup de pouce <small>' + (nbInd + 1) + ' / ' + total + '</small></button>' : "") +
      '<button class="btn-parent" data-action="appui-parent" aria-label="Parent : appui long pour valider l’étape"><span class="appui-remplissage"></span><span class="appui-texte">✋ Parent : appui long pour valider l’étape</span></button>' +
      '</main>';
    if (!app.dataset.lu || app.dataset.lu !== av.id + ":" + et.id) {
      app.dataset.lu = av.id + ":" + et.id;
      VOIX.auto(et.recit, et.audio);
    }
  }
  function confettis() {
    var c = ["#e8738a", "#f2b84b", "#81b29a", "#a8d5e2", "#e07a5f"], s = "";
    for (var i = 0; i < 18; i++) s += '<i style="left:' + (5 + i * 5.2) + '%;background:' + c[i % 5] + ';animation-delay:' + (i % 6) * 0.12 + 's"></i>';
    return '<div class="confettis" aria-hidden="true">' + s + '</div>';
  }
  function ecranBravo(av, et, p) {
    var dernier = p.i >= av.etapes.length - 1;
    var res = "";
    if (et.type === "defi" && et.mesure && p.mesures[et.id] != null) {
      var rr = (eav(av.id).resultats || {})[et.id];
      res = '<div class="resultat">🏅 Résultat noté : <b>' + esc(texteMesure(et.mesure, p.mesures[et.id])) + '</b>' + (rr && rr.record != null ? '<br>🏆 Record de la famille : <b>' + esc(texteMesure(et.mesure, rr.record)) + '</b>' : "") + '</div>';
    }
    app.innerHTML = barreJeu(av, p) + '<main class="page jeu bravo" style="--c:' + esc(av.couleur || "#e07a5f") + '">' + confettis() +
      '<div class="bravo-pepin">' + PEPIN.coucou({ classe: "pepin-coucou" }) + '</div>' +
      '<h2 class="bravo-titre">' + esc(et.bravo || "Bravo !") + '</h2>' +
      (et.explication ? '<div class="explication"><div class="savais-titre">💡 Voilà pourquoi</div><p>' + esc(et.explication) + '</p>' + son(et.explication) + '</div>' : "") + res +
      (et.savais ? '<div class="savais"><div class="savais-titre">' + (estScience(av) ? "🔬 Le savais-tu ?" : "🌏 " + esc(av.pays)) + '</div><p>' + esc(et.savais) + '</p>' + son(et.savais) + '</div>' : "") +
      '<button class="btn btn-principal" data-action="suivant">' + (dernier ? (estScience(av) ? "🎓 Voir mon diplôme" : "🎉 Voir la surprise") : estScience(av) ? "➜ Étape suivante" : "✉️ Carte suivante") + '</button></main>';
    VOIX.auto([et.bravo || P().bravoDefaut, et.explication, et.savais]);
  }
  function suiteChemin(av) {
    var n = AV[AV.indexOf(av) + 1], t = (window.TEASERS || [])[0];
    if (av.derniere) return null;   /* dernière étape du récit : la fin se suffit à elle-même */
    if (n) return { titre: n.titre, pays: n.pays, drapeau: n.emoji || n.drapeau, lien: "#/aventure/" + n.id };
    return t ? { titre: t.titre + " · bientôt", pays: t.pays, drapeau: t.emoji || t.drapeau, lien: "#/" } : null;
  }
  function ecranFin(av) {
    var f = av.fin || {};
    var t = f.tampon || { texte: av.pays, couleur: av.couleur, emoji: "⭐" };
    var memeCol = function (x) { return collection(x) === collection(av); };
    var autres = AV.filter(function (x) { return x.id !== av.id && !etat.tampons[x.id]; });
    autres.sort(function (x, y) { return (memeCol(y) ? 1 : 0) - (memeCol(x) ? 1 : 0); });
    var ts = (window.TEASERS || []).filter(memeCol).concat((window.TEASERS || []).filter(function (x) { return !memeCol(x); }));
    var suite = !VENTE ? suiteChemin(av) : autres[0] ? { titre: autres[0].titre, pays: autres[0].pays, drapeau: estScience(autres[0]) ? autres[0].emoji || autres[0].drapeau : autres[0].drapeau, lien: "#/aventure/" + autres[0].id }
      : ts[0] ? { titre: ts[0].titre, pays: ts[0].pays, drapeau: estScience(ts[0]) ? ts[0].emoji || ts[0].drapeau : ts[0].drapeau, lien: "#/abonnement" } : null;
    app.innerHTML = '<header class="barre"><a class="btn-rond" href="#/" aria-label="Accueil">🏠</a><h1 class="barre-titre">' + esc(av.pays) + ' ' + esc(av.drapeau || "") + '</h1><span class="barre-vide"></span></header>' +
      '<main class="page jeu fin" style="--c:' + esc(av.couleur || "#e07a5f") + '">' + confettis() +
      '<div class="passeport-page' + (estScience(av) ? " diplome" : "") + '"><div class="passeport-page-titre">' + (estScience(av) ? "🎓 Diplôme de petit scientifique" + (etat.prenom ? " · " + esc(etat.prenom) : "") : "Passeport de " + esc(etat.prenom || "voyage")) + '</div>' +
      '<div class="tampon-anim">' + tamponHTML(t, -12) + '</div></div>' +
      '<h2 class="bravo-titre">' + esc(f.titre || "Bravo !") + '</h2>' +
      '<div class="recit fin-recit"><div class="fin-pepin">' + PEPIN.coucou({ classe: "pepin-coucou" }) + '</div><p>' + esc(f.texte) + '</p>' + son(f.texte, f.audio) + '</div>' +
      (suite ? '<a class="teaser-suite" href="' + suite.lien + '"><span class="teaser-drapeau">' + esc(suite.drapeau) + '</span><span><small>' + (!VENTE ? "Prochaine étape du chemin" : estScience(av) ? "Prochaine idée" : "Prochain voyage") + '</small><br><b>' + esc(suite.titre) + '</b></span><span class="fleche">➜</span></a>' : "") +
      '<div class="actions"><a class="btn btn-principal" href="#/" data-action="voir-passeport">🌍 Voir mon passeport</a>' +
      '<button class="btn btn-sec" data-action="rejouer">🔁 Rejouer cette aventure</button></div></main>';
    VOIX.auto(f.texte, f.audio);
  }

  /* ---------- Logique de jeu ---------- */
  var ENCOURAGEMENTS = window.PHRASES.encouragements;
  function verifier(av, et, p, valeur) {
    var a = attendu(et);
    var ok = valeur.join("") === a.join("") && (valeur.length === a.length || modeSaisie(et) === "chiffres");
    if (ok) { reussir(av, et, p); return; }
    p.essais[et.id] = (p.essais[et.id] || 0) + 1;
    p.saisie = [];
    /* Au 3e essai, Pépin montre tous ses coups de pouce : le dernier donne la réponse. */
    var aide = p.essais[et.id] >= 3 && (p.indices[et.id] || 0) < (et.indices || []).length;
    if (aide) p.indices[et.id] = (et.indices || []).length;
    sauver();
    var m = et.encouragement || aleatoire(ENCOURAGEMENTS);
    var zone = document.getElementById("zone");
    var msg = document.getElementById("msg");
    if (msg) { msg.textContent = m; msg.className = "message encourage"; }
    if (zone) { zone.classList.remove("secoue"); void zone.offsetWidth; zone.classList.add("secoue"); }
    VOIX.dire(P().sansEmoji(m));
    setTimeout(function () {
      if (location.hash.indexOf("#/jeu/" + av.id) === 0 && partie(av).phase === "jeu" && partie(av).i === p.i) {
        if (aide) { rendre(); var dern = document.querySelector("#indices .indice:last-child"); if (dern && dern.scrollIntoView) dern.scrollIntoView({ block: "center" }); VOIX.dire(texteIndice(av, et, (et.indices || []).length - 1)); return; }
        majCases(et, partie(av));
      }
    }, aide ? 1600 : 700);
  }
  function reussir(av, et, p) {
    arreterChrono();
    if (et.type === "defi" && et.mesure && p.mesures[et.id] != null) {
      var e = eav(av.id), v = +p.mesures[et.id];
      e.resultats = e.resultats || {};
      var r = e.resultats[et.id] || {};
      e.resultats[et.id] = { derniere: v, record: r.record == null ? v : Math.max(r.record, v) };
    }
    p.phase = "bravo"; p.saisie = [];
    sauver();
    rendre();
  }
  var chrono = null;
  function arreterChrono() { if (chrono) { clearInterval(chrono.id); chrono = null; } }
  function majMesure(et, p) {
    var el = document.getElementById("mesure-valeur");
    if (el) el.innerHTML = esc(p.mesures[et.id] || 0) + ' <small>' + esc(et.mesure.unite || "") + '</small>';
  }
  function suivant(av) {
    var p = partie(av);
    if (p.i >= av.etapes.length - 1) {
      p.phase = "fin";
      etat.tampons[av.id] = { date: new Date().toISOString() };
    } else { p.i++; p.phase = "jeu"; p.saisie = []; }
    sauver(); rendre(); window.scrollTo(0, 0);
  }

  /* ---------- Événements ---------- */
  function routeAv() { var m = location.hash.match(/^#\/(?:aventure|jeu|mj)\/([^/]+)/); return m ? trouver(decodeURIComponent(m[1])) : null; }
  app.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-action]");
    if (!b) return;
    var act = b.dataset.action, av = routeAv(), p, et;
    switch (act) {
      case "son": var s = sons[+b.dataset.i]; if (s) VOIX.dire(s.t, s.a); break;
      case "abo-demo": document.getElementById("abo-note").hidden = false; VOIX.dire(document.getElementById("abo-note").textContent); break;
      case "commencer": p = partie(av); p.i = 0; p.phase = "jeu"; p.saisie = []; sauver(); rendre(); break;
      case "touche": touche(b.dataset.cible, b.dataset.v, av); break;
      case "pion":
        p = partie(av); et = av.etapes[p.i];
        var nb = longueur(et);
        if (p.saisie.length < nb) p.saisie.push(b.dataset.v);
        sauver(); majCases(et, p);
        if (p.saisie.length === nb) setTimeout(function () { verifier(av, et, p, p.saisie.slice()); }, 250);
        break;
      case "efface-tout": p = partie(av); p.saisie = []; sauver(); majCases(av.etapes[p.i], p); break;
      case "choix":
        p = partie(av); et = av.etapes[p.i];
        document.querySelectorAll(".btn-choix").forEach(function (x) { x.classList.toggle("choisi", x === b); });
        verifier(av, et, p, [b.dataset.v]); break;
      case "trouve":
        p = partie(av); et = av.etapes[p.i]; p.trouve[et.id] = true; sauver();
        if (!modeSaisie(et)) reussir(av, et, p); else { rendre(); VOIX.dire(P().trouveCode); }
        break;
      case "indice":
        p = partie(av); et = av.etapes[p.i];
        p.indices[et.id] = Math.min((p.indices[et.id] || 0) + 1, (et.indices || []).length);
        sauver(); rendre();
        VOIX.dire(texteIndice(av, et, p.indices[et.id] - 1));
        break;
      case "suivant": suivant(av); break;
      case "science-ok": p = partie(av); et = av.etapes[p.i]; reussir(av, et, p); break;
      case "geste": break;
      case "mesure-plus": case "mesure-moins":
        p = partie(av); et = av.etapes[p.i];
        var mx = et.mesure.max || 99, cur = +(p.mesures[et.id] || 0);
        p.mesures[et.id] = Math.max(0, Math.min(mx, cur + (act === "mesure-plus" ? 1 : -1)));
        sauver(); majMesure(et, p); break;
      case "chrono":
        p = partie(av); et = av.etapes[p.i];
        if (chrono) { arreterChrono(); b.textContent = "⏱️ Relancer le chrono"; VOIX.dire(p.mesures[et.id] + " secondes !"); break; }
        p.mesures[et.id] = 0; sauver(); majMesure(et, p);
        var depart = Date.now();
        chrono = { id: setInterval(function () {
          var q = partie(av);
          if (q.phase !== "jeu" || av.etapes[q.i] !== et) { arreterChrono(); return; }
          q.mesures[et.id] = Math.min(et.mesure.max || 600, Math.floor((Date.now() - depart) / 1000)); sauver(); majMesure(et, q);
        }, 250) };
        b.textContent = "✋ Arrêter le chrono";
        break;
      case "filtre":
        filtres[b.dataset.f] = b.dataset.v;
        document.getElementById("filtres").outerHTML = barreFiltres();
        var cat = document.getElementById("catalogue"), cpt = document.getElementById("compte-idees");
        var tmp = document.createElement("div"); tmp.innerHTML = catalogueHTML();
        cpt.replaceWith(tmp.firstChild); cat.replaceWith(tmp.lastChild);
        break;
      case "rejouer": nouvellePartie(av); aller("#/jeu/" + av.id); break;
      case "verrou": {
        var cible = trouver(b.dataset.id), suiv = prochaine();
        b.classList.remove("secoue"); void b.offsetWidth; b.classList.add("secoue");
        if (suiv) direPepin(AV.indexOf(cible) === AV.indexOf(suiv) + 1 ? P().verrouJusteApres(suiv) : P().verrouPlusTard(suiv));
        break;
      }
      case "bientot":
        b.classList.remove("secoue"); void b.offsetWidth; b.classList.add("secoue");
        direPepin(P().bientot(prochaine())); break;
      case "tout-debloquer": etat.toutDebloque = true; sauver(); rendre(); document.getElementById("parents-msg").textContent = "Tout le chemin est ouvert ✔"; break;
      case "reverrouiller": etat.toutDebloque = false; sauver(); rendre(); document.getElementById("parents-msg").textContent = "Le chemin s’ouvre à nouveau étape par étape ✔"; break;
      case "parcours-zero":
        if (b.dataset.sur === "1") {
          etat.tampons = {}; etat.toutDebloque = false;
          AV.forEach(function (x) { eav(x.id).partie = null; });
          sauver(); rendre(); document.getElementById("parents-msg").textContent = "Parcours remis à zéro : Pépin repart du début ✔";
        } else { b.dataset.sur = "1"; b.textContent = "🔁 Appuie encore pour confirmer"; }
        break;
      case "tb-indice":
        p = partie(av); et = av.etapes[p.i];
        p.indices[et.id] = Math.min((p.indices[et.id] || 0) + 1, (et.indices || []).length); sauver(); rendre();
        document.getElementById("tb-msg").textContent = "Coup de pouce ajouté : il s’affiche dans le jeu. « " + texteIndice(av, et, p.indices[et.id] - 1) + " »";
        break;
      case "tb-debloquer": p = partie(av); p.phase = "bravo"; sauver(); rendre(); document.getElementById("tb-msg").textContent = "Étape débloquée ✔"; break;
      case "tb-retour":
        p = partie(av);
        if (p.phase === "fin") { p.i = av.etapes.length - 1; p.phase = "jeu"; }
        else if (p.phase === "bravo") { p.phase = "jeu"; }
        else if (p.i > 0) { p.i--; p.phase = "jeu"; }
        else { p.i = -1; p.phase = "intro"; }
        p.saisie = []; sauver(); rendre(); document.getElementById("tb-msg").textContent = "C’est fait : retour en arrière ✔"; break;
      case "tb-recommencer":
        if (b.dataset.sur === "1") { nouvellePartie(av); rendre(); document.getElementById("tb-msg").textContent = "Nouvelle partie prête ✔"; }
        else { b.dataset.sur = "1"; b.textContent = "🔁 Appuie encore pour confirmer"; }
        break;
    }
  });
  app.addEventListener("change", function (ev) {
    var b = ev.target.closest("[data-action]");
    if (!b) return;
    var av = routeAv(), e = av ? eav(av.id) : null;
    switch (b.dataset.action) {
      case "materiel": e.materiel[b.dataset.id] = b.checked; sauver(); break;
      case "prep": e.prep[b.dataset.id] = b.checked; sauver(); rendre(); break;
      case "tresor": e.tresor = +b.value; sauver(); break;
      case "lieu":
        e.cachettes[b.dataset.id] = b.value === "perso" ? { type: "perso", lieu: "", indice: "" } : { type: "suggestion", index: +b.value };
        sauver(); rendre(); break;
      case "lieu-perso": case "indice-perso":
        var c = e.cachettes[b.dataset.id] || { type: "perso" };
        c[b.dataset.action === "lieu-perso" ? "lieu" : "indice"] = b.value.trim(); e.cachettes[b.dataset.id] = c; sauver(); rendre(); break;
      case "prenom": etat.prenom = b.value.trim(); sauver(); break;
      case "geste": b.closest("li").classList.toggle("faite", b.checked); break;
    }
  });
  app.addEventListener("input", function (ev) {
    if (ev.target.dataset && ev.target.dataset.action === "prenom") { etat.prenom = ev.target.value.trim(); sauver(); }
  });

  /* Appui long du maître du jeu */
  app.addEventListener("pointerdown", function (ev) {
    var b = ev.target.closest('[data-action="appui-mj"], [data-action="appui-parent"]');
    if (!b) return;
    b.classList.add("appui");
    clearTimeout(minuterieMJ);
    minuterieMJ = setTimeout(function () {
      var av = routeAv(), p = partie(av);
      if (p.phase === "jeu") reussir(av, av.etapes[p.i], p);
    }, b.dataset.action === "appui-parent" ? 1500 : 1200);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (n) {
    app.addEventListener(n, function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-action="appui-mj"], [data-action="appui-parent"]');
      if (!b) return;
      b.classList.remove("appui");
      clearTimeout(minuterieMJ);
    });
  });

  function majCases(et, p) {
    var c = document.getElementById("cases");
    if (!c) return;
    var mode = modeSaisie(et);
    c.querySelectorAll(".case").forEach(function (x, i) {
      var v = p.saisie[i];
      x.className = "case" + (v != null ? " remplie" : "");
      if (mode === "couleurs") { x.textContent = ""; x.style.background = v != null ? couleurHex(v) : ""; }
      else x.textContent = v != null ? v : "";
    });
    var msg = document.getElementById("msg"); if (msg && p.saisie.length) { msg.textContent = ""; msg.className = "message"; }
  }
  function touche(cible, v, av) {
    if (cible === "porte") {
      if (v === "efface") question.saisie = question.saisie.slice(0, -1);
      else if (v === "ok") {
        if (+question.saisie === question.a * question.b) {
          try { sessionStorage.setItem("eh.mj", "1"); } catch (e) { /* session privée */ }
          question = null; rendre(); return;
        }
        question.saisie = "";
        document.getElementById("porte-msg").textContent = "Presque ! Essaie encore.";
      } else if (question.saisie.length < 3) question.saisie += v;
      document.getElementById("porte-saisie").innerHTML = esc(question.saisie) || "&nbsp;";
      return;
    }
    var p = partie(av), et = av.etapes[p.i], nb = longueur(et);
    if (v === "efface") p.saisie.pop();
    else if (v === "ok") { if (p.saisie.length) verifier(av, et, p, p.saisie.slice()); return; }
    else if (p.saisie.length < nb) p.saisie.push(v);
    sauver(); majCases(et, p);
    if (v !== "efface" && p.saisie.length === nb) setTimeout(function () { verifier(av, et, p, p.saisie.slice()); }, 250);
  }

  /* ---------- Mode essai : bandeau et outils du parent ---------- */
  var essaiOuvert = false, essaiSouci = false, flash = "";
  function essaiEtape(av, p) { return p.phase === "jeu" || p.phase === "bravo" ? av.etapes[p.i] : null; }
  function essaiTexteRecit(av, p) { var et = essaiEtape(av, p); return et ? et.recit : p.phase === "intro" ? (av.intro || {}).texte : ""; }
  function essaiOutilsHTML(av) {
    var p = partie(av), n = av.etapes.length, et = essaiEtape(av, p);
    var ou = p.phase === "intro" ? "Introduction" : p.phase === "fin" ? "🎉 Fin de l’aventure" : "Étape " + (p.i + 1) + " / " + n + " : " + esc(et.titre) + (p.phase === "bravo" ? " ✔" : "");
    var main = "";
    if (et) {
      var mats = (et.materiel || []).map(function (mid) { var m = (av.materiel || []).filter(function (x) { return x.id === mid; })[0]; return m ? "<li>🧺 " + esc(m.nom) + "</li>" : ""; }).join("");
      if (et.cachette) {
        var cd = cachetteDef(av, et.cachette), cc = cachetteChoisie(av, et.cachette);
        main += "<li>📍 " + esc(cd ? cd.objet : "L’objet caché") + " : <b>" + esc(cc ? cc.lieu : "") + "</b></li>";
        (av.preparation || []).forEach(function (pr) {
          if (pr.cachette !== et.cachette || !pr.imprimable) return;
          var imp = (av.imprimables || []).filter(function (x) { return x.id === pr.imprimable; })[0];
          if (imp) main += "<li>📄 " + esc(imp.titre) + "</li>";
        });
      }
      main += mats;
      if (!main) main = "<li>✨ Juste l’appli et ton enthousiasme</li>";
    }
    var tot = et ? (et.indices || []).length : 0;
    var aller = '<option value="-1"' + (p.phase === "intro" ? " selected" : "") + '>0. Introduction</option>' + av.etapes.map(function (x, i) {
      return '<option value="' + i + '"' + (et && i === p.i ? " selected" : "") + '>' + (i + 1) + ". " + esc(x.visuel || "") + " " + esc(x.titre) + '</option>';
    }).join("") + '<option value="fin"' + (p.phase === "fin" ? " selected" : "") + '>🎉 La fin</option>';
    var etapesSouci = '<option>Introduction</option>' + av.etapes.map(function (x, i) { return '<option' + (et && i === p.i ? " selected" : "") + '>Étape ' + (i + 1) + " : " + esc(x.titre) + '</option>'; }).join("") + '<option' + (p.phase === "fin" ? " selected" : "") + '>La fin</option>';
    return '<div class="essai-ou" id="essai-ou"><b>' + esc(av.emoji || "") + " " + esc(av.titre) + '</b><br>' + ou + '</div>' +
      (et ? '<div class="essai-bloc"><div>🔑 Solution : <b id="essai-solution">' + esc(solution(et)) + '</b></div>' +
        (tot ? '<div class="essai-indice">💡 Dernier coup de pouce : « ' + esc(texteIndice(av, et, tot - 1)) + ' »</div>' : "") + '</div>' +
        '<div class="essai-bloc"><div><b>Pour cette étape, à avoir en main :</b></div><ul class="essai-main" id="essai-main">' + main + '</ul></div>' : "") +
      '<div class="essai-nav"><button class="btn btn-sec" data-essai="precedent">◀ Revenir</button><button class="btn btn-sec" data-essai="suivant">Passer ▶</button></div>' +
      '<label class="essai-aller">🧭 Aller à l’étape : <select class="choix-lieu" id="essai-aller" data-essai-aller="1">' + aller + '</select></label>' +
      '<div class="essai-nav"><button class="btn btn-sec" data-essai="recit">📖 Relire le récit</button><button class="btn btn-sec" data-essai="ecouter">🔊 Écouter Pépin</button></div>' +
      '<div class="essai-fin"><button class="btn btn-principal" data-essai="ok">✅ J’ai testé, tout marche</button>' +
      '<button class="btn btn-sec" data-essai="souci">🐛 Il y a un souci</button>' +
      (essaiSouci ? '<div class="essai-souci"><label>Où ? <select class="choix-lieu" id="essai-souci-etape">' + etapesSouci + '</select></label>' +
        '<textarea class="champ" id="essai-souci-texte" rows="3" placeholder="Un petit mot : ce qui s’est passé"></textarea>' +
        '<button class="btn btn-principal" data-essai="souci-noter">📝 Noter le souci</button></div>' : "") +
      '<p class="message" id="essai-msg" aria-live="polite"></p>' +
      '<button class="btn btn-sec" data-essai="quitter">🚪 Quitter l’essai</button></div>';
  }
  function majBandeauEssai() {
    var bd = document.getElementById("essai-bandeau");
    var av = essai ? trouver(essai.id) : null;
    if (!av) { if (bd) bd.remove(); document.body.classList.remove("essai-actif"); return; }
    if (!bd) { bd = document.createElement("div"); bd.id = "essai-bandeau"; bd.className = "essai-bandeau"; document.body.appendChild(bd); }
    document.body.classList.add("essai-actif");
    var p = partie(av);
    if (p.phase === "fin" && !essai.finVue) { essai.finVue = true; essaiOuvert = true; sauver(); }
    bd.innerHTML = (essaiOuvert ? '<div class="essai-panneau" id="essai-panneau" role="dialog" aria-label="Outils de l’essai">' + essaiOutilsHTML(av) + '</div>' : "") +
      '<div class="essai-barre"><span class="essai-titre">🧪 Mode essai · la partie de ' + esc(prenomEnfant()) + ' reste intacte</span>' +
      '<button class="essai-outils-btn" data-essai="outils" aria-expanded="' + essaiOuvert + '">' + (essaiOuvert ? "✖ Fermer" : "🧰 Outils") + '</button></div>';
  }
  function essaiAllerA(av, i) {
    var p = partie(av), n = av.etapes.length;
    if (i === "fin") { p.i = n - 1; p.phase = "fin"; }
    else if (i < 0) { p.i = -1; p.phase = "intro"; }
    else { p.i = Math.min(i, n - 1); p.phase = "jeu"; }
    p.saisie = []; essaiOuvert = false; essaiSouci = false; arreterChrono(); sauver();
    if (location.hash === "#/jeu/" + av.id) { rendre(); window.scrollTo(0, 0); } else aller("#/jeu/" + av.id);
  }
  document.addEventListener("change", function (ev) {
    if (!essai || !ev.target.dataset || !ev.target.dataset.essaiAller) return;
    var v = ev.target.value;
    essaiAllerA(trouver(essai.id), v === "fin" ? "fin" : +v);
  });
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-essai]");
    if (!b || !essai) return;
    var av = trouver(essai.id), p = partie(av), n = av.etapes.length, d;
    switch (b.dataset.essai) {
      case "outils": essaiOuvert = !essaiOuvert; essaiSouci = false; majBandeauEssai(); break;
      case "precedent":
        if (p.phase === "fin") essaiAllerA(av, n - 1);
        else if (p.phase === "bravo") essaiAllerA(av, p.i);
        else essaiAllerA(av, p.phase === "intro" ? -1 : p.i - 1);
        break;
      case "suivant": essaiAllerA(av, p.phase === "intro" ? 0 : p.i >= n - 1 ? "fin" : p.i + 1); break;
      case "recit":
        essaiOuvert = false; majBandeauEssai();
        var r = document.querySelector(".recit"); if (r && r.scrollIntoView) r.scrollIntoView({ block: "center" });
        break;
      case "ecouter": VOIX.dire(essaiTexteRecit(av, p) || ""); break;
      case "ok":
        d = PA().lire(); d.teste[av.id] = new Date().toISOString(); PA().ecrire(d);
        flash = "✅ " + av.titre + " : testée, tout marche !";
        quitterEssai(); essaiOuvert = false; aller("#/parents"); break;
      case "souci": essaiSouci = !essaiSouci; majBandeauEssai(); var t = document.getElementById("essai-souci-texte"); if (t) t.focus(); break;
      case "souci-noter": {
        var tx = document.getElementById("essai-souci-texte"), sel = document.getElementById("essai-souci-etape");
        if (!tx || !tx.value.trim()) { document.getElementById("essai-msg").textContent = "✏️ Écris un petit mot pour t’en souvenir."; break; }
        d = PA().lire(); d.soucis.push({ av: av.id, etape: sel ? sel.value : "", texte: tx.value.trim(), date: new Date().toISOString() }); PA().ecrire(d);
        essaiSouci = false; majBandeauEssai();
        document.getElementById("essai-msg").textContent = "📝 Souci noté ✔ Il t’attend dans l’espace des grands. Tu peux continuer l’essai.";
        break;
      }
      case "quitter": quitterEssai(); essaiOuvert = false; flash = "🚪 Essai terminé : la partie de " + prenomEnfant() + " est intacte."; aller("#/parents"); break;
    }
  });
  /* Cases de l'espace des grands (gardées à part, dans kazaventure.parents) */
  app.addEventListener("change", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-pa]");
    if (!b) return;
    var d = PA().lire(), id = b.dataset.av;
    switch (b.dataset.pa) {
      case "deja": if (b.checked) d.deja[b.dataset.cle] = true; else delete d.deja[b.dataset.cle]; break;
      case "pret": if (b.checked) d.pret[id] = true; else delete d.pret[id]; break;
      case "coche": {
        var av = trouver(id), cle = b.dataset.cle;
        if (cle === "fiches") { if (b.checked) d.fiches[id] = true; else delete d.fiches[id]; break; }
        if (cle === "essai") { if (b.checked) d.teste[id] = d.teste[id] || new Date().toISOString(); else delete d.teste[id]; break; }
        d.coche[id] = d.coche[id] || {};
        delete d.coche[id][cle];
        var auto = PA().avancement(av, eav(id), d).items.filter(function (x) { return x.cle === cle; })[0];
        if (!auto || auto.fait !== b.checked) d.coche[id][cle] = b.checked;
        break;
      }
      default: return;
    }
    PA().ecrire(d);
    var y = window.scrollY; rendre(); window.scrollTo(0, y);
  });
  app.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-pa]");
    if (!b || b.tagName === "INPUT") return;
    var d = PA().lire();
    if (b.dataset.pa === "souci-effacer") { d.soucis.splice(+b.dataset.i, 1); PA().ecrire(d); var y = window.scrollY; rendre(); window.scrollTo(0, y); }
    if (b.dataset.pa === "soucis-copier") {
      var t = document.getElementById("pa-soucis-texte"), msg = document.getElementById("parents-msg");
      var fait = function () { b.textContent = "📋 Copié ✔ Tu peux le coller dans un message"; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(fait, function () { t.select(); document.execCommand("copy"); fait(); });
      else { t.select(); document.execCommand("copy"); fait(); }
      if (msg) msg.textContent = "";
    }
  });

  /* ---------- Routeur ---------- */
  function rendre() {
    var h = location.hash || "#/";
    /* L'espace des grands et la préparation travaillent toujours sur la vraie partie : on sort de l'essai. */
    if (essai && (/^#\/parents/.test(h) || /^#\/mj\/[^/]+\/?$/.test(h))) quitterEssai();
    rendreEcran();
    majBandeauEssai();
  }
  function rendreEcran() {
    sons = [];
    var h = location.hash || "#/";
    var m;
    document.body.className = "";
    if ((m = h.match(/^#\/aventure\/([^/]+)/))) { var a = trouver(decodeURIComponent(m[1])); return a && debloquee(a) ? ecranFiche(a) : aller("#/"); }
    if (h === "#/parents") return mjOuvert() ? ecranParents() : ecranPorte(h);
    if ((m = h.match(/^#\/parents\/courses(?:\/([^/]+))?$/))) return mjOuvert() ? ecranCourses(m[1] ? trouver(decodeURIComponent(m[1])) : null) : ecranPorte(h);
    if ((m = h.match(/^#\/essai\/([^/]+)/))) {
      var x = trouver(decodeURIComponent(m[1]));
      if (!x) return aller("#/parents");
      if (!mjOuvert()) return ecranPorte(h);
      demarrerEssai(x);
      return aller("#/jeu/" + x.id);
    }
    if ((m = h.match(/^#\/mj\/([^/]+)(\/partie)?/))) {
      var b = trouver(decodeURIComponent(m[1]));
      if (!b) return aller("#/");
      if (!mjOuvert()) return ecranPorte(h);
      return m[2] ? ecranTableau(b) : ecranMJ(b);
    }
    if ((m = h.match(/^#\/jeu\/([^/]+)/))) { var c = trouver(decodeURIComponent(m[1])); if (!c || !debloquee(c)) return aller("#/"); document.body.className = "en-jeu"; return ecranJeu(c); }
    if (h === "#/abonnement") return VENTE ? ecranAbonnement() : aller("#/");
    return ecranAccueil();
  }

  /* ---------- Démarrage ---------- */
  document.title = (window.APP_NOM || "Escape Home") + " · " + (window.APP_SOUS_TITRE || "");
  window.chargerAventures().then(function (liste) {
    var vus = {};
    AV = liste.filter(function (a) { if (!a || !a.id || vus[a.id] || !Array.isArray(a.etapes)) return false; vus[a.id] = 1; return true; });
    if (VENTE) AV.sort(function (x, y) { return (y.gratuit ? 1 : 0) - (x.gratuit ? 1 : 0) || (x.niveau || 1) - (y.niveau || 1) || (x.ordre || 99) - (y.ordre || 99); });
    else AV.sort(function (x, y) { return rangParcours(x.id) - rangParcours(y.id); });
    rendre();
  });
  if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () { /* hors-ligne indisponible ici */ }); });
  }
  window.EH = { etat: function () { return etat; }, aventures: function () { return AV; }, debloquee: function (id) { var a = trouver(id); return !!a && debloquee(a); }, prochaine: function () { var a = prochaine(); return a ? a.id : null; } };
})();
