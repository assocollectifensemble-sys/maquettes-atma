/* ============================================================
   CONTENU v2 — Gadiamb City (Bassin-Plat, Saint-Pierre) · « Paillette et les étoiles à vœux »
   Principe v2 : le téléphone GUIDE vers les vraies choses du parc. L'enfant observe, touche une vraie
   feuille, compte, photographie, écoute, bouge. Le téléphone garde la trace (carnet) ; le parc offre le vrai.

   Faits du lieu (gadiamb.com relu le 30/11/2026 : /parc-de-loisirs, /plantes, /centre-equestre) :
   - parc de 3 ha : plantes aromatiques et médicinales, arbres fruitiers, fontaine aux vœux à la licorne
     (« Déjà 2 vœux réalisés »), roulotte-snack, aire de jeux, pétanque, mini-golf, karting électrique,
     ferme pédagogique (cabris, poules, lapins) ;
   - maquette de La Réunion « à l'échelle 2000ème » (villes et reliefs) ;
   - centre équestre : Comtois, Quarter Horse, Pure Race Espagnole, Aztéca, poneys ; balades, calèche ;
   - plantes listées : aloès amer, benjoin, caféier, cotonnier, géranium rosa, mouronge, pervenche de
     Madagascar, rouroute, vétiver, ayapana, bringelier marron, citronnelle, curcuma, galabert, lavande,
     patchouli, romarin, vanille.
   Faits généraux : feuille de citronnelle froissée = odeur citronnée (citral) ; feuille de géranium rosa
   froissée = odeur de rose ; mouroum / mouronge = Moringa oleifera, feuilles composées de nombreuses petites
   folioles ovales, cuisiné en brèdes ; poule : 3 doigts vers l'avant, 1 vers l'arrière ; « cabri » = chèvre
   en créole réunionnais ; Comtois (Franche-Comté), Quarter Horse (États-Unis), Pure Race Espagnole (Espagne),
   Aztéca (Mexique) ; Piton des Neiges ≈ 3 070 m ; 1/2000 : 1 cm = 20 m.
   PROPOSITIONS à valider avec l'équipe : mots-codes, petits panneaux Paillette, plantes retenues, lot.
   ============================================================ */
window.H = (function () {
  "use strict";
  const C = { c1: "#8e5bd6", c2: "#ff6fb1", fond: "#2b1d52", fond2: "#3f2a78", accent: "#ffd166", clair: "#f5efff" };

  /* ---------- Paillette, la petite licorne de la fontaine aux vœux (SVG 200×200, animée en CSS) ---------- */
  let nid = 0;
  function perso(pose) {
    const k = "pl" + (++nid), leve = pose === "coucou" || pose === "joie";
    const defs = '<defs>' +
      '<radialGradient id="' + k + 'c" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f6f0ff"/><stop offset="1" stop-color="#e3d6fb"/></radialGradient>' +
      '<linearGradient id="' + k + 'h" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffb347"/><stop offset=".55" stop-color="#ffd166"/><stop offset="1" stop-color="#fff3b0"/></linearGradient>' +
      '<linearGradient id="' + k + 'm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8fcf"/><stop offset=".5" stop-color="#b48cff"/><stop offset="1" stop-color="#7fd0ff"/></linearGradient>' +
      '<linearGradient id="' + k + 'q" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset=".5" stop-color="#b48cff"/><stop offset="1" stop-color="#ff8fcf"/></linearGradient>' +
      '</defs>';
    const contour = ' stroke="#c9b6ee" stroke-width="2.5"';
    const sabot = (x, y) => '<path d="M' + (x - 9) + ' ' + y + ' q9 -7 18 0 v4 q-9 4 -18 0z" fill="#b48cff"/>';
    const yeux = pose === "joie"
      ? '<path d="M70 78 q10 -12 20 0 M110 78 q10 -12 20 0" stroke="#3a2463" stroke-width="5" fill="none" stroke-linecap="round"/>'
      : '<g class="cligne">' +
        '<ellipse cx="80" cy="78" rx="11" ry="13.5" fill="#3a2463"/><ellipse cx="120" cy="78" rx="11" ry="13.5" fill="#3a2463"/>' +
        '<ellipse cx="80" cy="82" rx="7" ry="7.5" fill="#6b4bb8"/><ellipse cx="120" cy="82" rx="7" ry="7.5" fill="#6b4bb8"/>' +
        '<circle cx="84" cy="72.5" r="4.4" fill="#fff"/><circle cx="124" cy="72.5" r="4.4" fill="#fff"/>' +
        '<circle cx="76.5" cy="84" r="2" fill="#fff"/><circle cx="116.5" cy="84" r="2" fill="#fff"/></g>' +
        '<path d="M69 70 l-6 -4 M131 70 l6 -4" stroke="#3a2463" stroke-width="2.4" stroke-linecap="round"/>';
    const bouche = pose === "parle"
      ? '<ellipse cx="100" cy="108" rx="6.5" ry="5.5" fill="#8a2d5c"/><ellipse cx="100" cy="110.5" rx="3.8" ry="2.2" fill="#ff9ec9"/>'
      : '<path d="M90 105 q10 11 20 0" fill="#8a2d5c" stroke="#7a3a8e" stroke-width="2.5" stroke-linejoin="round"/><path d="M95 110 q5 3 10 0" stroke="#ff9ec9" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
    const brasD = leve
      ? '<g class="pl-salut"><path d="M134 140 q22 -16 26 -44" stroke="#f6f0ff" stroke-width="17" stroke-linecap="round" fill="none"/>' + sabot(160, 92) + '</g>'
      : '<path d="M128 150 q8 16 8 28" stroke="#f6f0ff" stroke-width="16" stroke-linecap="round" fill="none"/>' + sabot(136, 180);
    const brasG = pose === "joie"
      ? '<path d="M66 140 q-22 -16 -26 -44" stroke="#f6f0ff" stroke-width="17" stroke-linecap="round" fill="none"/>' + sabot(40, 92)
      : '<path d="M72 150 q-8 16 -8 28" stroke="#f6f0ff" stroke-width="16" stroke-linecap="round" fill="none"/>' + sabot(64, 180);
    return defs +
      '<ellipse cx="100" cy="190" rx="52" ry="6.5" fill="#000" opacity=".14"/>' +
      '<g class="pl-queue"><path d="M140 160 q34 4 38 -26 q3 -22 -12 -30 q20 2 22 26 q2 30 -30 40 q-12 3 -18 -10z" fill="url(#' + k + 'q)"/>' +
      '<path d="M150 158 q22 -2 26 -24" stroke="#fff" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/></g>' +
      '<path d="M58 150 q0 -34 42 -34 q42 0 42 34 q0 26 -42 26 q-42 0 -42 -26z" fill="url(#' + k + 'c)"' + contour + '/>' +
      '<rect x="80" y="164" width="16" height="18" rx="7" fill="#f6f0ff"' + contour + '/><rect x="104" y="164" width="16" height="18" rx="7" fill="#f6f0ff"' + contour + '/>' + sabot(88, 182) + sabot(112, 182) +
      '<path d="M90 140 l3.2 6.6 l7.2 1 l-5.2 5 l1.3 7.2 l-6.5 -3.4 l-6.5 3.4 l1.3 -7.2 l-5.2 -5 l7.2 -1z" fill="#ffd166"/>' +
      '<circle cx="116" cy="152" r="3" fill="#ff8fcf"/><circle cx="110" cy="138" r="2.2" fill="#7fd0ff"/>' +
      brasG + brasD +
      '<path d="M62 54 l-8 -28 l24 16z M138 54 l8 -28 l-24 16z" fill="#f6f0ff"' + contour + ' stroke-linejoin="round"/><path d="M63 48 l-4 -14 l12 8z M137 48 l4 -14 l-12 8z" fill="#ffc2df"/>' +
      '<g class="pl-corne"><path d="M90 42 L100 2 L110 42z" fill="url(#' + k + 'h)" stroke="#e8a93a" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M92 34 l16 -5 M94 24 l12 -4 M97 14 l7 -2.5" stroke="#e8a93a" stroke-width="2.2" stroke-linecap="round"/></g>' +
      '<ellipse cx="100" cy="82" rx="46" ry="42" fill="url(#' + k + 'c)"' + contour + '/>' +
      '<g class="pl-crin">' +
      '<path d="M84 40 q-34 -6 -40 22 q-14 6 -12 24 q-12 12 -2 30 q-4 18 14 22 q-8 -18 4 -26 q-8 -16 6 -26 q-4 -18 12 -24 q6 -14 18 -22z" fill="url(#' + k + 'm)"/>' +
      '<path d="M86 42 q16 -12 36 -2 q-14 0 -20 8 q-8 -6 -16 -6z" fill="#ff8fcf"/>' +
      '<path d="M50 64 q-6 14 0 26 M44 94 q-2 12 8 20" stroke="#fff" stroke-width="2.2" fill="none" opacity=".55" stroke-linecap="round"/></g>' +
      '<ellipse cx="100" cy="103" rx="24" ry="15" fill="#ffe6f2"/><ellipse cx="91" cy="99" rx="2.5" ry="1.9" fill="#c77aa0"/><ellipse cx="109" cy="99" rx="2.5" ry="1.9" fill="#c77aa0"/>' +
      '<ellipse cx="64" cy="96" rx="8" ry="5" fill="#ff9aa8" opacity=".6"/><ellipse cx="136" cy="96" rx="8" ry="5" fill="#ff9aa8" opacity=".6"/>' +
      yeux + bouche +
      '<g class="pl-etin" fill="#ffd166"><path d="M166 34 l2.4 6 l6 2.4 l-6 2.4 l-2.4 6 l-2.4 -6 l-6 -2.4 l6 -2.4z"/></g>' +
      '<g class="pl-etin pl-etin2" fill="#ff8fcf"><path d="M30 120 l1.8 4.4 l4.4 1.8 l-4.4 1.8 l-1.8 4.4 l-1.8 -4.4 l-4.4 -1.8 l4.4 -1.8z"/></g>' +
      '<g class="pl-etin pl-etin3" fill="#7fd0ff"><path d="M150 12 l1.5 3.6 l3.6 1.5 l-3.6 1.5 l-1.5 3.6 l-1.5 -3.6 l-3.6 -1.5 l3.6 -1.5z"/></g>';
  }

  /* ---------- petits dessins du parc ---------- */
  const letchi = (x, y, s) => '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><rect x="-5" y="-6" width="10" height="34" rx="4" fill="#7a5230"/><circle cx="-16" cy="-18" r="20" fill="#2f7d45"/><circle cx="14" cy="-20" r="22" fill="#358f4f"/><circle cx="0" cy="-36" r="20" fill="#3f9e58"/>' +
    [[-18, -14], [-6, -30], [10, -10], [20, -28], [4, -44], [-22, -28]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.2" fill="#e0384f"/>').join("") + '</g>';
  const fontaine = (x, y, s) => '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><ellipse cx="0" cy="10" rx="44" ry="13" fill="#9aa7b8"/><ellipse cx="0" cy="6" rx="40" ry="10" fill="#6cc6ea"/><path d="M-40 6 v8 q40 16 80 0 v-8" fill="#b7c2cf"/><rect x="-5" y="-26" width="10" height="32" fill="#c7d0da"/>' +
    '<path d="M0 -28 q-16 -14 -22 4 M0 -28 q16 -14 22 4" stroke="#8fd3ff" stroke-width="3" fill="none" class="ressac"/>' +
    '<path d="M-3 -40 l3 -14 l3 14z" fill="#ffd166"/><circle cx="0" cy="-33" r="8" fill="#fff" stroke="#d9cdf2" stroke-width="2"/></g>';
  const cloture = (x, y, n) => '<g transform="translate(' + x + ' ' + y + ')" stroke="#8a6440" stroke-width="3">' + Array.from({ length: n }, (_, i) => '<path d="M' + i * 16 + ' 0 v-16"/>').join("") + '<path d="M-2 -11 h' + (n * 16 - 12) + ' M-2 -4 h' + (n * 16 - 12) + '"/></g>';
  const fleurs = (x, y) => '<g transform="translate(' + x + ' ' + y + ')">' + [[0, 0, "#ff9ad5"], [12, 4, "#ffd166"], [24, -2, "#b99cff"]].map(f => '<path d="M' + f[0] + ' ' + (f[1] + 10) + ' v-10" stroke="#2f7d45" stroke-width="2"/><circle cx="' + f[0] + '" cy="' + f[1] + '" r="4" fill="' + f[2] + '"/>').join("") + '</g>';
  const panneau = (x, y, nom) => '<g transform="translate(' + x + ' ' + y + ')"><rect x="-3" y="0" width="6" height="34" fill="#7a5230"/><rect x="-36" y="-30" width="72" height="34" rx="4" fill="#fffdf5" stroke="#2f7d45" stroke-width="2.5"/>' +
    '<text x="-6" y="-9" text-anchor="middle" font-size="9.5" font-weight="900" fill="#2f5a2e" font-family="system-ui,sans-serif">' + nom + '</text><rect x="16" y="-26" width="15" height="15" fill="#2b1d52"/><rect x="19" y="-23" width="4" height="4" fill="#fff"/><rect x="25" y="-17" width="3" height="3" fill="#fff"/><rect x="19" y="-16" width="3" height="3" fill="#fff"/></g>';

  const decor = {
    ciel: ["#7fd3f7", "#eaf8ff"], soleilX: 300,
    montagne: "M0 120 L0 92 Q40 70 70 80 Q110 46 150 66 Q190 40 230 62 Q270 52 300 74 Q330 66 360 84 L360 120Z", montagneC: "#5f8f73",
    mer: "large", merC: ["#6fb77a", "#8fcf6a"], horizon: 116, plage: 146, sable: "#9bd673", sableC2: "#5eae4f", prairie: true, palmiers: [],
    extra: letchi(30, 214, 1.05) + letchi(334, 206, 1.1) + cloture(226, 262, 8) + fleurs(196, 330) + fleurs(20, 300) + fontaine(54, 322, .9) + panneau(296, 300, "MOUROUM")
  };

  /* ---------- la carte de Gadiamb City (illustrée, non contractuelle) ---------- */
  const t = (x, y, s, c, a) => '<text x="' + x + '" y="' + y + '" font-size="10.5" font-weight="800" fill="' + (c || "#2c5a2e") + '" font-family="system-ui,sans-serif"' + (a ? ' text-anchor="' + a + '"' : "") + '>' + s + '</text>';
  const carteFond = '<rect width="360" height="440" fill="#a8dc86"/>' +
    '<path d="M0 0 h360 v24 q-90 10 -180 0 t-180 0z" fill="#8fcf6a"/>' +
    '<path d="M78 96 L272 96 L84 262 L272 262 L180 372" stroke="#f1e2bd" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>' +
    '<g transform="translate(22 36)">' + [0, 1, 2].map(r => '<rect x="0" y="' + r * 13 + '" width="112" height="9" rx="4" fill="#7b5a3a" opacity=".55"/>' + [0, 1, 2, 3, 4, 5, 6].map(i => '<circle cx="' + (8 + i * 16) + '" cy="' + (r * 13 + 2) + '" r="5" fill="' + ["#3f9e58", "#b99cff", "#2f7d45", "#ff9ad5", "#58b368", "#ffd166", "#3f9e58"][(i + r) % 7] + '"/>').join("")).join("") + '</g>' +
    '<g transform="translate(232 30)"><rect x="0" y="12" width="84" height="34" rx="6" fill="#7aa9c9"/><path d="M28 18 q18 -6 32 6 q8 12 -4 18 q-18 6 -30 -4 q-8 -12 2 -20z" fill="#5fae4f"/><path d="M42 22 l5 -7 l5 7z" fill="#8a6440"/></g>' +
    t(242, 28, "maquette 1/2000") +
    '<g transform="translate(146 40)"><path d="M0 22 q14 -30 28 0z" fill="#fff" stroke="#c9b7e6" stroke-width="2"/><path d="M34 22 q14 -30 28 0z" fill="#fff" stroke="#c9b7e6" stroke-width="2"/></g>' + t(177, 76, "glamping", "#5a3e8f", "middle") +
    '<g transform="translate(118 206)"><path d="M0 18 l22 -18 l22 18z" fill="#c8553d"/><rect x="4" y="18" width="36" height="26" fill="#e07a5f"/><rect x="16" y="28" width="12" height="16" fill="#7a3b2a"/></g>' +
    '<g transform="translate(26 214)"><ellipse rx="10" ry="6" fill="#fff"/><circle cx="-9" cy="-4" r="4.5" fill="#fff"/></g><g transform="translate(50 226)"><ellipse rx="7" ry="6" fill="#d9a066"/><path d="M-6 -5 l-2 -4 l4 2z" fill="#e0384f"/></g>' +
    '<g transform="translate(290 206)"><ellipse rx="58" ry="26" fill="#e9cf98" stroke="#fff" stroke-width="3" stroke-dasharray="6 4"/></g>' +
    fontaine(180, 410, .55) +
    '<g transform="translate(276 352)"><rect width="54" height="28" rx="10" fill="#ff6fb1"/><rect x="8" y="6" width="18" height="10" rx="3" fill="#fff6d6"/><circle cx="12" cy="30" r="5" fill="#333"/><circle cx="42" cy="30" r="5" fill="#333"/></g>' + t(303, 400, "roulotte-snack", "#8a2d5c", "middle") +
    '<g transform="translate(14 330)"><ellipse cx="18" cy="14" rx="26" ry="10" fill="#6fcf5a"/><path d="M26 14 v-26" stroke="#555" stroke-width="2"/><path d="M26 -12 l12 4 l-12 4z" fill="#e0384f"/><circle cx="8" cy="14" r="3" fill="#fff"/></g>' + t(32, 362, "mini-golf", "#2c5a2e", "middle") +
    letchi(330, 150, .55) + letchi(24, 430, .6) + letchi(216, 312, .5) + letchi(150, 160, .45);

  /* ---------- la maquette de l'île (lieux projetés depuis leurs vraies coordonnées) ---------- */
  const ileFond = '<defs><radialGradient id="ocean" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#5cc3e4"/><stop offset="1" stop-color="#1f7fb0"/></radialGradient></defs>' +
    '<rect width="360" height="340" fill="url(#ocean)"/>' +
    '<path d="M130 38 Q145 36 165 40 Q185 43 202 48 Q220 52 235 66 Q250 79 265 99 Q280 119 298 143 Q315 167 326 194 Q337 221 328 250 Q320 280 302 292 Q285 304 262 306 Q240 309 218 304 Q195 298 175 293 Q155 288 138 276 Q120 264 102 248 Q85 231 72 212 Q60 194 50 175 Q40 156 35 143 Q30 130 38 116 Q45 103 50 92 Q55 82 60 74 Q65 65 75 64 Q85 63 100 51 Q115 39 130 38Z" fill="#f3e2b0" stroke="#fff" stroke-width="5"/>' +
    '<path d="M130 46 Q160 44 200 56 Q240 70 270 112 Q300 150 316 196 Q326 236 312 270 Q290 296 250 298 Q200 296 160 282 Q120 262 90 228 Q60 190 46 146 Q44 112 66 82 Q96 58 130 46Z" fill="#7cc26a"/>' +
    '<path d="M110 120 Q150 100 190 120 Q215 150 200 190 Q170 215 135 200 Q105 175 110 120Z" fill="#4f9a56" opacity=".8"/>' +
    '<path d="M240 200 Q270 196 290 220 Q295 250 270 262 Q245 260 235 236Z" fill="#8a6a4f" opacity=".75"/>' +
    '<g transform="translate(330 46)"><circle r="17" fill="#fff" opacity=".9"/><path d="M0 -13 l5 13 h-10z" fill="#e0384f"/><path d="M0 13 l5 -13 h-10z" fill="#9aa7b8"/><text y="-19" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">N</text></g>';

  return {
    id: "gadiamb-city-v2", nom: "Gadiamb City", nomCourt: "Gadiamb City", titre: "Paillette et les étoiles à vœux",
    couleurs: C, perso, perso_nom: "Paillette", decor, lieuMot: "le parc",
    ruban: "Maquette offerte par Jonathan · ATMA Digital",
    accroche: "Une vraie chasse au trésor dans le parc : on observe, on touche, on compte, on photographie.",
    accueilBulle: "Coucou ! Moi, c'est <b>Paillette</b>, la petite licorne de la fontaine aux vœux. Mes 5 étoiles se sont envolées dans le parc… Tes yeux, tes mains et ton nez vont m'aider à les retrouver !",
    boutonDepart: "🦄 J'aide Paillette !",
    infoFamille: "Pour les 5-12 ans et leurs parents · 5 étapes dans le vrai parc · environ 1 h",
    intro: [
      ["parle", "Chaque soir, la fontaine à la licorne brille grâce à <b>5 étoiles</b>. Ce matin, un coup de vent les a dispersées dans tout Gadiamb City !"],
      ["coucou", "Ton téléphone est ta <b>boussole</b> : il te dit où aller et quoi chercher. Les trésors, eux, sont dans le parc : de vraies plantes, de vrais animaux, une vraie maquette de l'île."],
      ["parle", "À chaque étape, trouve le <b>panneau</b> et tape le mot écrit dessus. Hop, l'étape s'ouvre ! Le QR code du panneau marche aussi."],
      ["joie", "Un adulte reste avec toi, et on prend soin des plantes et des animaux. Prêt ? En route, corne levée !", "🗺️ Voir la carte du parc"]
    ],
    carteTitre: "La carte du parc", carteBulle: "Commence où tu veux ! Le jardin des plantes est un bon départ : touche l'étape <b>1</b>.",
    gain: { icone: "🌟", nomPluriel: "Les étoiles à vœux" },
    carte: { fond: carteFond },

    // ============ LES ÉTAPES ============
    // porte : comment l'étape s'ouvre sur place.
    //   "panneaux" : les vrais panneaux de plantes déjà en place (le nom lu, ou le QR ?station=<plante>) ;
    //   "code"     : petit panneau Paillette à poser avec l'équipe (mot + QR ?station=<id>&cle=<mot>).
    etapes: [
      { id: "jardin", lieu: "Le jardin des plantes", lieuCourt: "Les plantes", titre: "La chasse aux panneaux", resume: "Trouve 3 vraies plantes, lis leur panneau, frotte une feuille", duree: "15 min", x: 78, y: 96,
        porte: { type: "panneaux" },
        mission: "Ma 1re étoile se cache au <b>jardin des plantes</b>. Chaque plante porte un panneau avec son nom écrit en gros. Trouve 3 plantes, lis leur nom… et sers-toi de ton nez pour de vrai !",
        regle: ["Lis l'indice de Paillette et cherche la plante dans le jardin.", "Tape le nom écrit sur son panneau (ou scanne le QR du panneau).", "Frotte doucement une feuille entre tes doigts, en la laissant sur sa tige, puis dis ce que tu sens."],
        boutonJeu: "🌿 Je pars à la chasse !",
        jeu: { type: "panneaux",
          plantes: [
            { id: "citronnelle", affiche: "CITRONNELLE", noms: ["citronnelle", "citronelle"], leurres: ["LAVANDE", "VÉTIVER"],
              indice: "Je ressemble à une grosse touffe d'herbe : de longues feuilles fines comme des rubans. On me boit en tisane !",
              sens: { emoji: "👃", consigne: "Frotte doucement une feuille de citronnelle entre tes doigts, puis sens tes doigts. Ça sent…",
                choix: [["🍋", "Le citron", true], ["🍫", "Le chocolat", false], ["🍓", "La fraise", false]],
                ok: "Oui ! La citronnelle sent le citron. C'est pour ça qu'on l'appelle comme ça.", ko: "Renifle encore tes doigts : pense à un fruit jaune et acide !" } },
            { id: "geranium", affiche: "GÉRANIUM ROSA", noms: ["geranium", "geraniumrosa", "geraniumrosat"], leurres: ["ROMARIN", "CURCUMA"],
              indice: "Mes feuilles sont toutes découpées, un peu douces au toucher. Mon nom contient une couleur… et une fleur se cache dans mon parfum !",
              sens: { emoji: "👃", consigne: "Frotte doucement une feuille de géranium rosa entre tes doigts. Ça sent…",
                choix: [["🍌", "La banane", false], ["🌹", "La rose", true], ["🍫", "Le chocolat", false]],
                ok: "Bravo ! La feuille du géranium rosa sent la rose. Dans les Hauts de La Réunion, on en tire une huile parfumée.", ko: "Sens encore : c'est le parfum d'une fleur célèbre, souvent rouge ou rose." } },
            { id: "mouroum", affiche: "MOUROUM", noms: ["mouroum", "mouronge", "moringa", "mouroung", "brede mouroum", "bredemouroum"], leurres: ["AYAPANA", "PATCHOULI"],
              indice: "Je suis un arbuste aux toutes petites feuilles rondes. À La Réunion, on me cuisine en brèdes !",
              sens: { emoji: "👀", consigne: "Regarde bien une de ses branches. Ses feuilles ressemblent à…",
                choix: [["🎊", "Plein de petites feuilles rondes, comme des confettis", true], ["🌵", "Une grosse feuille épaisse et pointue", false], ["🎀", "De longs rubans fins", false]],
                ok: "Exact ! Le mouroum (on dit aussi mouronge, ou moringa) porte des dizaines de petites folioles sur chaque feuille.", ko: "Regarde de plus près : ses feuilles sont minuscules et nombreuses." } }
          ],
          msgDebut: "Lis l'indice, puis pars chercher la plante dans le jardin 🔎",
          msgNomOk: "C'est le bon panneau ! Place au défi des sens.",
          msgNomKo: "Relis le panneau lettre par lettre : tu y es presque !",
          msgGagne: "3 plantes trouvées ! Tu as les yeux d'une exploratrice et le nez d'un parfumeur 🦄" },
        bravo: { titre: "L'étoile du jardin !", gainIcone: "🌟", gain: "Étoile n°1 : l'étoile parfumée", gainSous: "3 vraies plantes trouvées et senties.", perso: "Tes doigts sentent encore le citron ? Mon étoile aussi !" },
        savais: { titre: "Le savais-tu ?", texte: "Le parc botanique de Gadiamb City réunit des plantes aromatiques et médicinales : aloès amer, citronnelle, vétiver, curcuma, géranium rosa, vanille, lavande, patchouli, romarin, ayapana, mouronge… Chacune a son panneau.", src: "gadiamb.com/plantes" } },

      { id: "maquette", lieu: "La Réunion miniature", lieuCourt: "La maquette", titre: "Où est-ce sur l'île ?", resume: "Place 3 lieux sur l'écran, puis retrouve-les sur la vraie maquette", duree: "10 min", x: 272, y: 96,
        porte: { type: "code", codes: ["ILE"], panneau: "Trouve le panneau Paillette au bord de la maquette et tape le mot écrit dessus." },
        mission: "Ma 2e étoile s'est posée sur la <b>maquette de La Réunion</b> : toute l'île en miniature, à l'échelle 1/2000 ! Place 3 lieux sur l'écran, puis cherche-les en vrai sur la maquette.",
        regle: ["Lis la question et touche l'île à l'endroit qui te semble juste.", "Paillette te guide : nord, sud, est, ouest.", "Puis trouve le même endroit sur la vraie maquette et pose ton doigt tout près."],
        boutonJeu: "🗺️ À la découverte de l'île !",
        jeu: { type: "ile", fond: ileFond,
          lieux: [
            { id: "stpierre", nom: "Saint-Pierre", x: 158, y: 278, q: "Tu joues à Gadiamb City, dans la commune de <b>Saint-Pierre</b>, au sud de l'île. Touche l'île à cet endroit !", ok: "Bravo ! Saint-Pierre, au sud : c'est ici que tu joues.", maquette: "Sur la vraie maquette, trouve Saint-Pierre, au bord de la mer, côté sud." },
            { id: "pnei", nom: "Piton des Neiges", x: 159, y: 156, q: "Le <b>Piton des Neiges</b>, le plus haut sommet de l'île, se dresse au milieu. Touche-le !", ok: "Oui ! Le Piton des Neiges culmine à environ 3 070 m, au cœur de l'île.", maquette: "Sur la vraie maquette, cherche la plus haute montagne, au centre." },
            { id: "stdenis", nom: "Saint-Denis", x: 145, y: 56, q: "<b>Saint-Denis</b>, la capitale, regarde vers le nord. Où est-elle ?", ok: "Exact ! Saint-Denis, tout en haut, au nord.", maquette: "Fais le tour de la vraie maquette et trouve Saint-Denis, au nord. Tu traverses l'île en trois enjambées !" }
          ],
          msgDebut: "Touche l'île là où tu penses trouver le lieu. Le nord est en haut !",
          msgGagne: "3 lieux placés et retrouvés sur la vraie maquette 🦄" },
        bravo: { titre: "L'étoile de l'île !", gainIcone: "🌟", gain: "Étoile n°2 : l'étoile de l'île", gainSous: "3 lieux retrouvés sur la vraie maquette.", perso: "Tu as fait le tour de l'île en trois enjambées. Record !" },
        savais: { titre: "Le savais-tu ?", texte: "La maquette de Gadiamb City est à l'échelle 1/2000 : 1 cm sur la maquette représente 20 m en vrai. On y découvre les villes et les reliefs de toute l'île.", src: "gadiamb.com/parc-de-loisirs" } },

      { id: "ferme", lieu: "La ferme pédagogique", lieuCourt: "La ferme", titre: "Compte les animaux", resume: "Compte, observe, saute comme un cabri", duree: "10 min", x: 84, y: 262,
        porte: { type: "code", codes: ["CABRI"], panneau: "Trouve le panneau Paillette à l'entrée de la ferme et tape le mot écrit dessus." },
        mission: "Ma 3e étoile est à la <b>ferme pédagogique</b>, chez les cabris, les poules et les lapins. Compte-les, observe-les de près… avec tes yeux de détective !",
        regle: ["Regarde les animaux depuis la barrière, tout en douceur.", "Compte chaque famille d'animaux et note ton nombre.", "Réponds aux questions d'observation, puis saute comme un cabri !"],
        boutonJeu: "🐐 Direction la ferme !",
        jeu: { type: "ferme",
          comptes: [["🐐", "cabris", "Les cabris"], ["🐔", "poules", "Les poules"], ["🐰", "lapins", "Les lapins"]],
          questions: [
            { q: "Regarde les pattes d'une poule. Combien de doigts pointent vers l'avant ?", choix: ["2", "3", "5"], bonne: "3", ok: "Oui ! 3 doigts devant et 1 derrière : parfait pour gratter la terre.", ko: "Regarde encore une patte, de près : compte les doigts tournés vers l'avant." },
            { q: "À La Réunion, on dit « cabri ». En français de France, le cabri s'appelle…", choix: ["la chèvre", "le mouton", "le cheval"], bonne: "la chèvre", ok: "Bravo ! Cabri, c'est la chèvre en créole réunionnais.", ko: "Indice : elle a une petite barbiche et elle bêle." },
            { q: "Observe un lapin quelques secondes. Que fait son nez ?", choix: ["Il remue tout le temps", "Il reste tout immobile"], bonne: "Il remue tout le temps", ok: "Exact ! Le lapin renifle en permanence pour découvrir les odeurs autour de lui.", ko: "Regarde-le encore un instant, bien attentivement." }
          ],
          sauts: 3,
          msgGagne: "Tu as les yeux d'un vrai fermier, et des bonds de cabri 🦄" },
        bravo: { titre: "L'étoile de la ferme !", gainIcone: "🌟", gain: "Étoile n°3 : l'étoile de la ferme", gainSous: "Animaux comptés, observés… et bonds de cabri.", perso: "Bêêê ! Les cabris te disent merci pour ta visite !" },
        savais: { titre: "Le savais-tu ?", texte: "À la ferme pédagogique de Gadiamb City, cabris, poules et lapins cohabitent joyeusement. Tes nombres sont gardés dans ton carnet de l'aventure, sur ton téléphone.", src: "gadiamb.com/parc-de-loisirs" } },

      { id: "chevaux", lieu: "Le centre équestre", lieuCourt: "Les chevaux", titre: "Le poney porte-bonheur", resume: "Photographie un poney, devine d'où viennent les chevaux", duree: "10 min", x: 272, y: 262,
        porte: { type: "code", codes: ["PONEY", "PONEYS"], panneau: "Trouve le panneau Paillette près de la carrière et tape le mot écrit dessus." },
        mission: "Ma 4e étoile s'est accrochée à la crinière d'un <b>poney porte-bonheur</b> ! Prends-le en photo depuis la barrière, puis découvre d'où viennent les chevaux de Gadiamb City.",
        regle: ["Reste derrière la barrière et prends ta photo de loin, en douceur.", "La photo reste sur ton téléphone, dans ton carnet.", "Ensuite, trouve le pays de chaque cheval."],
        boutonJeu: "📸 Je cherche le poney !",
        jeu: { type: "photo",
          consigne: "Cadre un poney (ou un cheval) dans le rond doré, puis appuie sur le bouton.",
          robes: [["⚪", "Blanc ou gris"], ["🟤", "Marron"], ["⚫", "Noir"], ["🎨", "Tacheté"]],
          races: [["Comtois", "La France"], ["Quarter Horse", "Les États-Unis"], ["Pure Race Espagnole", "L'Espagne"], ["Aztéca", "Le Mexique"]],
          drapeaux: { "La France": "🇫🇷", "Les États-Unis": "🇺🇸", "L'Espagne": "🇪🇸", "Le Mexique": "🇲🇽" },
          msgGagne: "Photo prise et 4 chevaux rangés sur la carte du monde 🦄" },
        bravo: { titre: "L'étoile au galop !", gainIcone: "🌟", gain: "Étoile n°4 : l'étoile au galop", gainSous: "Une photo porte-bonheur dans ton carnet.", perso: "Ton poney a l'air ravi d'être dans ton carnet !" },
        savais: { titre: "Le savais-tu ?", texte: "Au centre équestre de Gadiamb City vivent des Comtois, des Quarter Horse, des Pure Race Espagnole, des Aztécas et des poneys. Balades et calèche s'organisent avec l'équipe.", src: "gadiamb.com/centre-equestre" } },

      { id: "fontaine", lieu: "La fontaine aux vœux", lieuCourt: "La fontaine", titre: "Le vœu à la licorne", resume: "Dessine ton vœu, souffle-le vers la vraie fontaine", duree: "5 min", x: 180, y: 372,
        porte: { type: "code", codes: ["LICORNE"], panneau: "Trouve le panneau Paillette près de la fontaine et tape le mot écrit dessus." },
        mission: "Te voici devant ma maison, la <b>fontaine à la licorne</b> ! Dessine ou écris ton vœu sur l'écran. C'est ton secret : il reste rangé dans ton téléphone. Ensuite, souffle-le vers la fontaine.",
        regle: ["Dessine ou écris ton vœu avec ton doigt.", "Tourne-toi vers la vraie fontaine.", "Souffle sur le téléphone pour envoyer le vœu (ou garde le doigt sur l'étoile)."],
        boutonJeu: "✨ Je fais mon vœu",
        jeu: { type: "voeu",
          msgDessin: "Dessine ou écris ton vœu. C'est ton secret : il reste dans ton téléphone 🤫",
          msgSouffle: "Tourne-toi vers la fontaine et souffle doucement sur le téléphone 🌬️",
          msgGagne: "Ton vœu s'envole vers la fontaine… Les 5 étoiles brillent ! 🦄" },
        bravo: { titre: "L'étoile du vœu !", gainIcone: "🌟", gain: "Étoile n°5 : l'étoile du vœu", gainSous: "Ton vœu est rangé dans ton carnet.", perso: "La fontaine a reçu ton vœu. Garde-le bien au chaud dans ton cœur !" },
        savais: { titre: "Le savais-tu ?", texte: "La fontaine aux vœux à la licorne est une nouveauté de Gadiamb City. Le parc annonce déjà 2 vœux réalisés !", src: "gadiamb.com/parc-de-loisirs" } },

      { id: "minigolf", lieu: "Le mini-golf", lieuCourt: "Mini-golf", titre: "Le parcours étoilé", resume: "Étape bonus, à imaginer avec l'équipe", x: 40, y: 318,
        teaser: "Une étape bonus pour les familles qui en redemandent : au mini-golf, chaque trou devient une mission de Paillette.",
        complet: ["Un défi bonus au mini-golf, à imaginer avec l'équipe", "D'autres étapes possibles : l'aire de jeux, la pétanque, les arbres fruitiers", "Une nouvelle aventure à chaque saison, pour revenir"] }
    ],

    badge: { titre: "Gardien des étoiles de Gadiamb City", court: "GARDIEN DES ÉTOILES" },
    victoireTexte: "Grâce à toi, les 5 étoiles brillent de nouveau au-dessus de la fontaine. Voici ton diplôme, ton carnet de l'aventure et ta récompense !",
    lot: { titre: "Exemple : une petite surprise pour l'enfant", lieu: "À l'accueil ou à la roulotte-snack (lieu à choisir avec l'équipe)", detail: "Montre ce bon à l'équipe de Gadiamb City pendant ta visite." },
    codePrefixe: "PAILLETTE",
    compteur: "Ta réponse aide l'équipe à améliorer l'aventure.",
    victoireSuite: ["Une étape bonus au mini-golf", "Une nouvelle aventure à chaque saison", "La voix de Paillette en créole (option)"],
    avisGoogle: { bouton: "⭐ Raconter notre journée sur Google", note: "Dans la version finale, ce bouton ouvre la fiche Google de Gadiamb City.", toast: "Dans la version finale, la fiche Google de Gadiamb City s'ouvre ici." },
    infos: {
      titre: "ℹ️ Infos pratiques",
      liste: ["🍟 Pause gourmande à la roulotte-snack, aire de jeux pour les enfants", "⛳ Mini-golf et terrains de pétanque", "🏁 Nouveau : le karting électrique, en solo ou à deux", "🚌 Bus ligne 9, arrêt 38 Chemin Bassin Martin · parking gratuit"],
      note: "Exemple : l'équipe met ces infos à jour en quelques secondes."
    },

    // ============ PAGE « POUR LE PARC » (présentation à la direction) ============
    projet: {
      pour: "Maquette offerte à Gadiamb City · Bassin-Plat, Saint-Pierre",
      sous: "Une chasse au trésor sur téléphone qui envoie les familles vers les vraies merveilles du parc : les plantes et leurs panneaux, la maquette de l'île, la ferme, les chevaux et la fontaine à la licorne.",
      puces: [["👀", "L'enfant observe, touche, compte et photographie pour de vrai"], ["🪧", "Vos panneaux de plantes deviennent les clés du jeu"], ["📴", "Marche hors connexion, dans le navigateur"]],
      titres: { idee: "L'idée : le téléphone guide, le parc fait rêver", apports: "Ce que ça apporte au parc", lots: "Le lot de fin : un EXEMPLE à définir ensemble", complete: "Pour aller plus loin" },
      idee: [
        "Le téléphone est une boussole : il dit où aller et quoi chercher. Les trésors sont dans le parc.",
        "Chaque étape s'ouvre avec un mot lu sur un vrai panneau, ou en scannant son QR code.",
        "L'enfant frotte une vraie feuille de citronnelle, compte les cabris, photographie un poney, fait un vœu devant la vraie fontaine.",
        "À la fin : un diplôme, un carnet souvenir (photo et dessin gardés sur le téléphone) et un lot à définir avec l'équipe."
      ],
      apports: [
        ["⏱️", "Plus de temps passé sur place", "Environ une heure de jeu en famille, au rythme de chacun, avec une pause à la roulotte-snack au milieu."],
        ["🌿", "Le parc botanique mis en valeur", "Les familles lisent vos panneaux, découvrent les noms créoles et repartent en sachant reconnaître la citronnelle ou le mouroum."],
        ["🐴", "Tous vos univers visités", "Jardin, maquette, ferme, centre équestre, fontaine : chaque famille passe partout et repère les balades et la calèche."],
        ["⭐", "Des avis Google au bon moment", "À la victoire, quand les sourires sont au plus haut, un bouton invite la famille à raconter sa journée."]
      ],
      panneaux: {
        titre: "Vos panneaux deviennent les clés du jeu",
        texte: "L'aventure réutilise les panneaux déjà en place. Chaque QR code ouvre directement la bonne étape :",
        liste: [
          ["🪧 Panneaux de plantes (déjà en place)", "?station=citronnelle · ?station=geranium · ?station=mouroum", "Le QR du panneau ouvre le défi de la plante et le valide d'un coup. Autre possibilité : l'enfant tape le nom lu en gros."],
          ["🗺️ Maquette de l'île", "?station=maquette&cle=ILE", "Mot proposé : ILE"],
          ["🐐 Ferme pédagogique", "?station=ferme&cle=CABRI", "Mot proposé : CABRI"],
          ["🐴 Centre équestre", "?station=chevaux&cle=PONEY", "Mot proposé : PONEY"],
          ["🦄 Fontaine à la licorne", "?station=fontaine&cle=LICORNE", "Mot proposé : LICORNE"]
        ],
        note: "Pour la maquette, la ferme, les chevaux et la fontaine : un petit panneau Paillette (format A5, mot + QR), à poser avec l'équipe. Les mots et les plantes retenues se changent en une ligne."
      },
      capteurs: {
        titre: "Caméra, micro, mouvement : toujours au choix",
        liste: ["📸 La caméra sert à la photo du poney : la photo reste sur le téléphone de la famille.", "🌬️ Le micro écoute le souffle du vœu, en direct : tout reste dans le téléphone.", "🤸 Le capteur de mouvement compte les bonds de cabri.", "🔊 Paillette lit chaque consigne à voix haute, pour les plus petits.", "✋ Chaque défi propose « Passer ce défi en mode simple », au doigt, pour tous les téléphones."]
      },
      lotsIntro: "Chaque famille qui termine gagne un lot, à coup sûr. Quelques idées :",
      lots: [["🎁", "Une petite surprise pour l'enfant", "à l'accueil ou à la roulotte-snack"], ["🐴", "Un moment avec les poneys", "au centre équestre, selon les conditions de l'équipe"], ["⛳", "Une partie de mini-golf", "à la prochaine visite"]],
      lotsNote: "Le lot final est un EXEMPLE, à définir avec l'équipe de Gadiamb City.",
      complete: ["Des étapes bonus : mini-golf, aire de jeux, arbres fruitiers", "La voix de Paillette en français et en créole (option)", "Une nouvelle aventure à chaque saison", "Un simple lien ou un QR à l'accueil, et ça marche hors connexion", "La vie privée des familles reste protégée : tout reste sur leur téléphone"],
      signature: "Jonathan Bou · aventures sur téléphone"
    }
  };
})();
