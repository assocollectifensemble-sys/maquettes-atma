/* Moteur Escape Home — piloté entièrement par les fichiers d'aventure (tout le texte d'aventure vient d'eux). */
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

  /* ---------- Sauvegarde ---------- */
  function charger() {
    try { return JSON.parse(localStorage.getItem(CLE)) || null; } catch (e) { return null; }
  }
  var etat = charger() || { prenom: "", tampons: {}, av: {}, son: true };
  etat.av = etat.av || {}; etat.tampons = etat.tampons || {};
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* stockage plein : la partie continue en mémoire */ } }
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
    if (et.type === "choix") {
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
    return et.type;
  }
  function longueur(et) {
    var a = attendu(et) || [];
    return modeSaisie(et) === "chiffres" ? a[0].length : a.length;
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
    if (!e.partie) e.partie = { i: -1, phase: "intro", indices: {}, essais: {}, trouve: {}, saisie: [] };
    return e.partie;
  }
  function nouvellePartie(av) {
    eav(av.id).partie = { i: -1, phase: "intro", indices: {}, essais: {}, trouve: {}, saisie: [] };
    sauver();
  }

  /* ---------- Navigation ---------- */
  function aller(h) { if (location.hash === h) rendre(); else location.hash = h; }
  window.addEventListener("hashchange", function () { VOIX.stop(); rendre(); window.scrollTo(0, 0); });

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
    return '<a class="carte-av" href="#/aventure/' + esc(av.id) + '" style="--c:' + esc(av.couleur || "#e07a5f") + '">' +
      '<div class="carte-av-image"><span class="carte-av-drapeau">' + esc(av.drapeau || "🌍") + '</span><span class="carte-av-emoji">' + esc(av.emoji || (av.fin && av.fin.tampon && av.fin.tampon.emoji) || "✉️") + '</span>' +
      '<span class="timbre-mini">' + niveauCourt(av.niveau) + '</span></div>' +
      '<div class="carte-av-corps"><div class="carte-av-pays">' + esc(av.pays) + '</div>' +
      '<h3>' + esc(av.titre) + '</h3>' +
      '<div class="puces"><span class="puce">👧 ' + esc(av.age) + '</span><span class="puce">⏱️ ' + esc(av.dureeJeu) + '</span><span class="puce">' + niveauTxt(av.niveau) + '</span></div>' +
      '<div class="carte-av-bas">' + (av.gratuit ? '<span class="badge badge-gratuit">Gratuite</span>' : '<span class="badge badge-abo">Avec l’abonnement</span>') +
      (fini ? '<span class="badge badge-fini">✔ Tampon gagné</span>' : '') + (enCours ? '<span class="badge badge-cours">▶ En cours</span>' : '') + '</div></div></a>';
  }
  function carteTeaser(t) {
    return '<div class="carte-av teaser" style="--c:' + esc(t.couleur) + '" aria-label="Bientôt : ' + esc(t.titre) + '">' +
      '<div class="carte-av-image"><span class="carte-av-drapeau">' + esc(t.drapeau) + '</span><span class="carte-av-emoji">' + esc(t.emoji) + '</span></div>' +
      '<div class="carte-av-corps"><div class="carte-av-pays">' + esc(t.pays) + '</div><h3>' + esc(t.titre) + '</h3>' +
      '<div class="carte-av-bas"><span class="badge badge-abo">Avec l’abonnement</span></div></div><span class="tampon-bientot">Bientôt</span></div>';
  }
  function tamponHTML(t, rot, petit) {
    return '<div class="tampon' + (petit ? " petit" : "") + '" style="--c:' + esc(t.couleur || "#e07a5f") + ';--r:' + (rot || 0) + 'deg">' +
      '<span class="tampon-emoji">' + esc(t.emoji || "⭐") + '</span><span class="tampon-texte">' + esc(t.texte || "") + '</span></div>';
  }
  function passeportHTML() {
    var cases = AV.map(function (av, i) {
      var t = av.fin && av.fin.tampon;
      if (etat.tampons[av.id] && t) return '<div class="case-tampon pleine">' + tamponHTML(t, (i % 2 ? 8 : -10), true) + '<span class="case-legende">' + esc(av.pays) + '</span></div>';
      return '<div class="case-tampon"><span class="case-vide">' + esc(av.drapeau || "?") + '</span><span class="case-legende">' + esc(av.pays) + '</span></div>';
    }).join("") + (window.TEASERS || []).map(function (t) {
      return '<div class="case-tampon"><span class="case-vide">✨</span><span class="case-legende">' + esc(t.pays) + '</span></div>';
    }).join("");
    var nb = Object.keys(etat.tampons).length;
    return '<section class="passeport" id="passeport"><div class="passeport-entete"><span class="passeport-logo">🌍</span><div>' +
      '<div class="passeport-mot">Passeport de voyage</div>' +
      '<label class="passeport-nom">Voyageur : <input id="prenom" data-action="prenom" maxlength="20" placeholder="ton prénom" value="' + esc(etat.prenom) + '" autocomplete="off"></label></div></div>' +
      '<div class="passeport-compte">' + (nb ? nb + (nb > 1 ? " tampons gagnés" : " tampon gagné") + " ✨" : "Ton premier tampon t’attend au bout de l’aventure !") + '</div>' +
      '<div class="grille-tampons">' + cases + '</div></section>';
  }
  function ecranAccueil() {
    var nom = window.APP_NOM || "Escape Home";
    var html = '<div class="accueil"><section class="ciel">' +
      '<div class="soleil"></div><div class="nuage n1"></div><div class="nuage n2"></div>' +
      '<div class="titre-app"><h1>' + esc(nom) + '</h1><p>' + esc(window.APP_SOUS_TITRE || "") + '</p></div>' +
      '<div class="pepin-route">' + PEPIN.velo({ classe: "pepin-velo" }) + '</div>' + paysage() + '</section>' +
      '<section class="bulle-pepin"><div class="bulle"><p>Coucou, moi c’est <b>Pépin</b> ! Je fais le tour du monde à vélo et je t’envoie des défis de chaque pays. On part ensemble ?</p>' +
      son("Coucou, moi c'est Pépin ! Je fais le tour du monde à vélo et je t'envoie des défis de chaque pays. On part ensemble ?") + '</div></section>' +
      '<section class="section"><h2 class="titre-section">🗺️ Les aventures</h2><div class="catalogue">' +
      AV.map(carteAventure).join("") + (window.TEASERS || []).map(carteTeaser).join("") + '</div></section>' +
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
    app.innerHTML = barre(esc(av.pays) + " " + esc(av.drapeau || ""), "#/") + '<main class="page fiche" style="--c:' + esc(av.couleur || "#e07a5f") + '">' +
      '<div class="fiche-hero"><div class="fiche-emoji">' + esc(av.emoji || av.drapeau || "✉️") + '</div><h2>' + esc(av.titre) + '</h2>' +
      '<div class="puces"><span class="puce">👧 ' + esc(av.age) + '</span><span class="puce">⏱️ Jeu ' + esc(av.dureeJeu) + '</span><span class="puce">🧰 Préparation ' + esc(av.dureePrep) + '</span><span class="puce">👨‍👩‍👧 ' + esc(av.joueurs) + '</span><span class="puce">' + niveauTxt(av.niveau) + '</span></div></div>' +
      '<div class="boite-texte"><p>' + esc(av.resume) + '</p>' + son(av.resume) + '</div>' +
      '<h3 class="titre-section">🎒 Ce qu’on découvre</h3><ul class="liste-check">' + (av.apprentissages || []).map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + '</ul>' +
      '<h3 class="titre-section">🧺 Le matériel</h3><ul class="liste-materiel">' + mat + '</ul>' +
      '<div class="actions">' +
      '<a class="btn btn-mj" href="#/mj/' + esc(av.id) + '">🧭 Préparer l’aventure<small>espace du maître du jeu · ' + prepFaites + '/' + (av.preparation || []).length + ' étapes prêtes</small></a>' +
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
    app.innerHTML = barre("Maître du jeu", "#/aventure/" + esc(av.id), '<a class="btn-rond" href="#/mj/' + esc(av.id) + '/partie" aria-label="Tableau de bord">📋</a>') +
      '<main class="page mj" style="--c:' + esc(av.couleur || "#e07a5f") + '">' +
      '<div class="mj-intro">' + PEPIN.tete({ classe: "mj-tete" }) + '<p>Bienvenue, maître du jeu ! Prépare l’aventure pendant que les voyageurs jouent dans une autre pièce. Durée : <b>' + esc(av.dureePrep) + '</b>.</p></div>' +
      '<div class="progression"><div class="progression-barre" style="width:' + Math.round(100 * faites / total) + '%"></div><span>' + faites + ' / ' + total + ' étapes prêtes</span></div>' +
      (tresors ? '<h3 class="titre-section">🎁 1. Le trésor du colis</h3><div class="boite-texte colonne">' + tresors + '</div>' : "") +
      '<h3 class="titre-section">📍 2. Les cachettes</h3><p class="conseil">💡 ' + esc(av.conseilCachettes || "Choisis des cachettes à hauteur d’enfant, dans les pièces de vie.") + '</p>' +
      (doublon ? '<p class="conseil">✨ Deux objets partagent une même cachette : c’est possible, ils seront trouvés ensemble.</p>' : "") + cach +
      '<h3 class="titre-section">📄 3. Les fiches</h3><div class="actions">' +
      '<a class="btn btn-sec" href="print.html?id=' + encodeURIComponent(av.id) + '" target="_blank" rel="noopener">🖨️ Imprimer les fiches</a>' +
      '<a class="btn btn-sec" href="print.html?id=' + encodeURIComponent(av.id) + '&mode=main" target="_blank" rel="noopener">✏️ Version à recopier à la main</a></div>' +
      '<h3 class="titre-section">✅ 4. La préparation, étape par étape</h3><ol class="liste-prep">' + prep + '</ol>' +
      '<div class="actions"><a class="btn btn-principal" href="#/jeu/' + esc(av.id) + '">▶ Lancer la partie</a>' +
      '<a class="btn btn-sec" href="#/mj/' + esc(av.id) + '/partie">📋 Tableau de bord de la partie</a></div></main>';
  }

  /* ---------- Écran : tableau de bord MJ ---------- */
  function ecranTableau(av) {
    var p = partie(av);
    var n = av.etapes.length;
    var et = p.i >= 0 && p.i < n ? av.etapes[p.i] : null;
    var etat_txt = p.phase === "intro" ? "Introduction" : p.phase === "fin" ? "Aventure terminée 🎉" : "Étape " + (p.i + 1) + " / " + n + " : " + esc(et.titre) + (p.phase === "bravo" ? " (réussie)" : "");
    var rep = "";
    if (et) {
      var a = attendu(et);
      rep = et.type === "mj" ? "validation par toi (appui long sur le bouton vert)" : a ? esc(a.join(" ")) : "« J’ai trouvé ! »";
    }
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
  function widget(av, et, p) {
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
      '<div class="carte-postale"><div class="cp-tete"><span class="cp-visuel">' + esc(et.visuel || "✉️") + '</span><div><div class="cp-num">Carte ' + (p.i + 1) + ' / ' + n + '</div><h2>' + esc(et.titre) + '</h2></div></div>' +
      '<div class="recit"><p>' + esc(et.recit) + '</p>' + son(et.recit, et.audio) + '</div></div>' +
      '<div class="consigne"><p>' + esc(et.consigne) + '</p>' + son(et.consigne) + '</div>' +
      '<div class="zone-saisie" id="zone">' + widget(av, et, p) + '</div>' +
      '<p class="message" id="msg" aria-live="polite"></p>' +
      '<div class="indices" id="indices">' + ind + '</div>' +
      (nbInd < total ? '<button class="btn btn-indice" data-action="indice">💡 Coup de pouce <small>' + (nbInd + 1) + ' / ' + total + '</small></button>' : "") +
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
    var texte = (et.bravo || "Bravo !") + " " + (et.savais || "");
    app.innerHTML = barreJeu(av, p) + '<main class="page jeu bravo" style="--c:' + esc(av.couleur || "#e07a5f") + '">' + confettis() +
      '<div class="bravo-pepin">' + PEPIN.coucou({ classe: "pepin-coucou" }) + '</div>' +
      '<h2 class="bravo-titre">' + esc(et.bravo || "Bravo !") + '</h2>' +
      (et.savais ? '<div class="savais"><div class="savais-titre">🌏 ' + esc(av.pays) + '</div><p>' + esc(et.savais) + '</p>' + son(et.savais) + '</div>' : "") +
      '<button class="btn btn-principal" data-action="suivant">' + (dernier ? "🎉 Voir la surprise" : "✉️ Carte suivante") + '</button></main>';
    VOIX.auto(texte);
  }
  function ecranFin(av) {
    var f = av.fin || {};
    var t = f.tampon || { texte: av.pays, couleur: av.couleur, emoji: "⭐" };
    var autres = AV.filter(function (x) { return x.id !== av.id && !etat.tampons[x.id]; });
    var suite = autres[0] ? { titre: autres[0].titre, pays: autres[0].pays, drapeau: autres[0].drapeau, lien: "#/aventure/" + autres[0].id }
      : (window.TEASERS || [])[0] ? { titre: window.TEASERS[0].titre, pays: window.TEASERS[0].pays, drapeau: window.TEASERS[0].drapeau, lien: "#/abonnement" } : null;
    app.innerHTML = '<header class="barre"><a class="btn-rond" href="#/" aria-label="Accueil">🏠</a><h1 class="barre-titre">' + esc(av.pays) + ' ' + esc(av.drapeau || "") + '</h1><span class="barre-vide"></span></header>' +
      '<main class="page jeu fin" style="--c:' + esc(av.couleur || "#e07a5f") + '">' + confettis() +
      '<div class="passeport-page"><div class="passeport-page-titre">Passeport de ' + esc(etat.prenom || "voyage") + '</div>' +
      '<div class="tampon-anim">' + tamponHTML(t, -12) + '</div></div>' +
      '<h2 class="bravo-titre">' + esc(f.titre || "Bravo !") + '</h2>' +
      '<div class="recit fin-recit"><div class="fin-pepin">' + PEPIN.coucou({ classe: "pepin-coucou" }) + '</div><p>' + esc(f.texte) + '</p>' + son(f.texte, f.audio) + '</div>' +
      (suite ? '<a class="teaser-suite" href="' + suite.lien + '"><span class="teaser-drapeau">' + esc(suite.drapeau) + '</span><span><small>Prochain voyage</small><br><b>' + esc(suite.titre) + '</b></span><span class="fleche">➜</span></a>' : "") +
      '<div class="actions"><a class="btn btn-principal" href="#/" data-action="voir-passeport">🌍 Voir mon passeport</a>' +
      '<button class="btn btn-sec" data-action="rejouer">🔁 Rejouer cette aventure</button></div></main>';
    VOIX.auto(f.texte, f.audio);
  }

  /* ---------- Logique de jeu ---------- */
  var ENCOURAGEMENTS = ["Presque ! Essaie encore 💪", "Tu y es presque ! Regarde bien et réessaie.", "Bien essayé ! Encore une fois ?", "Ça chauffe ! Essaie encore 🔥"];
  function verifier(av, et, p, valeur) {
    var a = attendu(et);
    var ok = valeur.join("") === a.join("") && (valeur.length === a.length || modeSaisie(et) === "chiffres");
    if (ok) { reussir(av, et, p); return; }
    p.essais[et.id] = (p.essais[et.id] || 0) + 1;
    p.saisie = [];
    sauver();
    var m = aleatoire(ENCOURAGEMENTS);
    var zone = document.getElementById("zone");
    var msg = document.getElementById("msg");
    if (msg) { msg.textContent = m; msg.className = "message encourage"; }
    if (zone) { zone.classList.remove("secoue"); void zone.offsetWidth; zone.classList.add("secoue"); }
    VOIX.dire(m.replace(/[^\p{L}\p{N}\s!?',.]/gu, ""));
    setTimeout(function () {
      if (location.hash.indexOf("#/jeu/" + av.id) === 0 && partie(av).phase === "jeu" && partie(av).i === p.i) {
        majCases(et, partie(av));
      }
    }, 700);
  }
  function reussir(av, et, p) {
    p.phase = "bravo"; p.saisie = [];
    sauver();
    rendre();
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
        if (!modeSaisie(et)) reussir(av, et, p); else { rendre(); VOIX.dire("Super ! Maintenant, tape le code."); }
        break;
      case "indice":
        p = partie(av); et = av.etapes[p.i];
        p.indices[et.id] = Math.min((p.indices[et.id] || 0) + 1, (et.indices || []).length);
        sauver(); rendre();
        VOIX.dire(texteIndice(av, et, p.indices[et.id] - 1));
        break;
      case "suivant": suivant(av); break;
      case "rejouer": nouvellePartie(av); aller("#/jeu/" + av.id); break;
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
    }
  });
  app.addEventListener("input", function (ev) {
    if (ev.target.dataset && ev.target.dataset.action === "prenom") { etat.prenom = ev.target.value.trim(); sauver(); }
  });

  /* Appui long du maître du jeu */
  app.addEventListener("pointerdown", function (ev) {
    var b = ev.target.closest('[data-action="appui-mj"]');
    if (!b) return;
    b.classList.add("appui");
    clearTimeout(minuterieMJ);
    minuterieMJ = setTimeout(function () {
      var av = routeAv(), p = partie(av);
      if (p.phase === "jeu") reussir(av, av.etapes[p.i], p);
    }, 1200);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (n) {
    app.addEventListener(n, function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-action="appui-mj"]');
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

  /* ---------- Routeur ---------- */
  function rendre() {
    sons = [];
    var h = location.hash || "#/";
    var m;
    document.body.className = "";
    if ((m = h.match(/^#\/aventure\/([^/]+)/))) { var a = trouver(decodeURIComponent(m[1])); return a ? ecranFiche(a) : aller("#/"); }
    if ((m = h.match(/^#\/mj\/([^/]+)(\/partie)?/))) {
      var b = trouver(decodeURIComponent(m[1]));
      if (!b) return aller("#/");
      if (!mjOuvert()) return ecranPorte(h);
      return m[2] ? ecranTableau(b) : ecranMJ(b);
    }
    if ((m = h.match(/^#\/jeu\/([^/]+)/))) { var c = trouver(decodeURIComponent(m[1])); if (!c) return aller("#/"); document.body.className = "en-jeu"; return ecranJeu(c); }
    if (h === "#/abonnement") return ecranAbonnement();
    return ecranAccueil();
  }

  /* ---------- Démarrage ---------- */
  document.title = (window.APP_NOM || "Escape Home") + " · " + (window.APP_SOUS_TITRE || "");
  window.chargerAventures().then(function (liste) {
    var vus = {};
    AV = liste.filter(function (a) { if (!a || !a.id || vus[a.id] || !Array.isArray(a.etapes)) return false; vus[a.id] = 1; return true; });
    AV.sort(function (x, y) { return (y.gratuit ? 1 : 0) - (x.gratuit ? 1 : 0) || (x.niveau || 1) - (y.niveau || 1) || (x.ordre || 99) - (y.ordre || 99); });
    rendre();
  });
  if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () { /* hors-ligne indisponible ici */ }); });
  }
  window.EH = { etat: function () { return etat; }, aventures: function () { return AV; } };
})();
