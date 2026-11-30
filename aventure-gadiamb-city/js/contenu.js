/* ============================================================
   CONTENU — Gadiamb City (Bassin-Plat, Saint-Pierre) · « Paillette et les étoiles à vœux »
   Faits utilisés (gadiamb.com, relu le 30/11/2026 : /, /parc-de-loisirs, /centre-equestre, /plantes) :
   - Parc de loisirs de 3 ha : plantes aromatiques et médicinales, arbres fruitiers, fontaine aux vœux
     à la licorne (« NOUVEAU », « Déjà 2 vœux réalisés ! »), roulotte-snack, aire de jeux, pétanque,
     mini-golf, ferme pédagogique (cabris, poules, lapins), karting électrique (nouveau).
   - Maquette de La Réunion « à l'échelle 2000ème ».
   - Centre équestre : Comtois, Quarter Horse, Pure Race Espagnole, Aztéca, poneys ; spectacle équestre
     tous les vendredis (réserver sa table).
   - Plantes : aloès amer, citronnelle, curcuma, géranium rosa, lavande, patchouli, romarin, vanille, vétiver, ayapana…
   - Glamping au cœur d'une forêt de letchis, vue océan et montagnes ; restaurant Le Dodo Vert.
   - Accès : parking gratuit, bus ligne 9 arrêt 38 Chemin Bassin Martin.
   Faits généraux : Edmond Albius (1841, 12 ans) et la pollinisation de la vanille ; géranium rosa des Hauts ;
   Piton des Neiges ≈ 3 070 m ; positions des villes (coordonnées réelles projetées).
   Tout le reste est une PROPOSITION (étapes, lots, défis) à choisir avec l'équipe du parc.
   ============================================================ */
window.H = (function () {
  "use strict";
  const C = { c1: "#8e5bd6", c2: "#ff6fb1", fond: "#2b1d52", fond2: "#3f2a78", accent: "#ffd166", clair: "#f5efff" };

  /* ---------- Paillette, la petite licorne de la fontaine aux vœux ---------- */
  function perso(pose) {
    const leve = pose === "coucou" || pose === "joie";
    const yeux = pose === "joie"
      ? '<path d="M72 64 q10 -11 20 0 M108 64 q10 -11 20 0" stroke="#3a2463" stroke-width="5.5" fill="none" stroke-linecap="round"/>'
      : '<g class="cligne"><ellipse cx="82" cy="63" rx="10.5" ry="12.5" fill="#3a2463"/><ellipse cx="118" cy="63" rx="10.5" ry="12.5" fill="#3a2463"/><circle cx="85.5" cy="58.5" r="4" fill="#fff"/><circle cx="121.5" cy="58.5" r="4" fill="#fff"/><circle cx="79" cy="68" r="1.8" fill="#fff"/><circle cx="115" cy="68" r="1.8" fill="#fff"/></g>' +
        '<path d="M70 53 l-6 -5 M73 50 l-3 -7 M130 53 l6 -5 M127 50 l3 -7" stroke="#3a2463" stroke-width="2.6" stroke-linecap="round"/>';
    const bouche = pose === "parle"
      ? '<ellipse cx="100" cy="99" rx="7" ry="6" fill="#8a2d5c"/><ellipse cx="100" cy="101.5" rx="4" ry="2.4" fill="#ff9ec9"/>'
      : '<path d="M89 96 q11 12 22 0" fill="#8a2d5c" stroke="#5a2a6e" stroke-width="3" stroke-linejoin="round"/>';
    const sabot = (x, y) => '<ellipse cx="' + x + '" cy="' + y + '" rx="10" ry="6" fill="#b99cff"/>';
    const brasD = leve ? '<path d="M140 120 q24 -20 30 -50" stroke="#fff" stroke-width="18" stroke-linecap="round" fill="none"/><path d="M140 120 q24 -20 30 -50" stroke="#d9cdf2" stroke-width="22" stroke-linecap="round" fill="none" opacity=".35"/>' + sabot(170, 66)
      : '<path d="M140 128 q20 10 26 34" stroke="#fff" stroke-width="18" stroke-linecap="round" fill="none"/>' + sabot(166, 166);
    const brasG = pose === "joie" ? '<path d="M60 120 q-24 -20 -30 -50" stroke="#fff" stroke-width="18" stroke-linecap="round" fill="none"/>' + sabot(30, 66)
      : '<path d="M60 128 q-20 10 -26 34" stroke="#fff" stroke-width="18" stroke-linecap="round" fill="none"/>' + sabot(34, 166);
    return '<ellipse cx="100" cy="190" rx="54" ry="7" fill="#000" opacity=".12"/>' +
      // queue arc-en-ciel
      '<path d="M146 146 q34 -6 30 -40 q-2 -16 12 -22" stroke="#ff9ad5" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M146 152 q40 0 38 -36" stroke="#8fd3ff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M146 140 q26 -10 24 -36" stroke="#b99cff" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      // pattes arrière
      '<rect x="66" y="150" width="20" height="30" rx="9" fill="#fff" stroke="#d9cdf2" stroke-width="3"/><rect x="114" y="150" width="20" height="30" rx="9" fill="#fff" stroke="#d9cdf2" stroke-width="3"/>' + sabot(76, 180) + sabot(124, 180) +
      // corps
      '<ellipse cx="100" cy="138" rx="50" ry="38" fill="#fff" stroke="#d9cdf2" stroke-width="4"/>' +
      '<path d="M84 128 l3 7 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1z" fill="#ffd166" opacity=".9"/><circle cx="116" cy="150" r="3" fill="#ff9ad5"/><circle cx="124" cy="132" r="2.4" fill="#8fd3ff"/>' +
      brasG + brasD +
      // oreilles et corne
      '<path d="M66 44 l-4 -26 l20 14z M134 44 l4 -26 l-20 14z" fill="#fff" stroke="#d9cdf2" stroke-width="3" stroke-linejoin="round"/><path d="M66 40 l-2 -14 l10 8z M134 40 l2 -14 l-10 8z" fill="#ffc2df"/>' +
      '<path d="M91 34 L100 -2 L109 34z" fill="#ffd166" stroke="#e8a93a" stroke-width="3" stroke-linejoin="round"/><path d="M93 26 l14 -4 M95 16 l10 -3 M97 7 l6 -2" stroke="#e8a93a" stroke-width="2.5"/>' +
      // tête
      '<ellipse cx="100" cy="70" rx="42" ry="39" fill="#fff" stroke="#d9cdf2" stroke-width="3.5"/>' +
      // crinière
      '<g><circle cx="70" cy="34" r="11" fill="#ff9ad5"/><circle cx="58" cy="48" r="11" fill="#b99cff"/><circle cx="54" cy="64" r="10" fill="#8fd3ff"/><circle cx="56" cy="80" r="9" fill="#ff9ad5"/><circle cx="62" cy="94" r="8" fill="#b99cff"/><circle cx="84" cy="30" r="9" fill="#8fd3ff"/><circle cx="116" cy="30" r="8" fill="#ff9ad5"/></g>' +
      '<ellipse cx="100" cy="94" rx="25" ry="15" fill="#ffe3ef"/><ellipse cx="91" cy="89" rx="2.6" ry="2" fill="#c77aa0"/><ellipse cx="109" cy="89" rx="2.6" ry="2" fill="#c77aa0"/>' +
      '<ellipse cx="68" cy="80" rx="8" ry="5" fill="#ff9aa8" opacity=".7"/><ellipse cx="132" cy="80" rx="8" ry="5" fill="#ff9aa8" opacity=".7"/>' +
      yeux + bouche;
  }

  /* ---------- petits dessins du parc ---------- */
  const letchi = (x, y, s) => '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><rect x="-5" y="-6" width="10" height="34" rx="4" fill="#7a5230"/><circle cx="-16" cy="-18" r="20" fill="#2f7d45"/><circle cx="14" cy="-20" r="22" fill="#358f4f"/><circle cx="0" cy="-36" r="20" fill="#3f9e58"/>' +
    [[-18, -14], [-6, -30], [10, -10], [20, -28], [4, -44], [-22, -28]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.2" fill="#e0384f"/>').join("") + '</g>';
  const fontaine = (x, y, s) => '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><ellipse cx="0" cy="10" rx="44" ry="13" fill="#9aa7b8"/><ellipse cx="0" cy="6" rx="40" ry="10" fill="#6cc6ea"/><path d="M-40 6 v8 q40 16 80 0 v-8" fill="#b7c2cf"/><rect x="-5" y="-26" width="10" height="32" fill="#c7d0da"/>' +
    '<path d="M0 -28 q-16 -14 -22 4 M0 -28 q16 -14 22 4" stroke="#8fd3ff" stroke-width="3" fill="none" class="ressac"/>' +
    '<path d="M-3 -40 l3 -14 l3 14z" fill="#ffd166"/><circle cx="0" cy="-33" r="8" fill="#fff" stroke="#d9cdf2" stroke-width="2"/>' +
    '<g fill="#ffd166"><path d="M-30 -10 l2 5 l5 0 l-4 3 l2 5 l-5 -3 l-5 3 l2 -5 l-4 -3 l5 0z"/><path d="M28 -18 l1.6 4 l4 0 l-3 2.4 l1.6 4 l-4 -2.4 l-4 2.4 l1.6 -4 l-3 -2.4 l4 0z"/></g></g>';
  const cloture = (x, y, n) => '<g transform="translate(' + x + ' ' + y + ')" stroke="#8a6440" stroke-width="3">' + Array.from({ length: n }, (_, i) => '<path d="M' + i * 16 + ' 0 v-16"/>').join("") + '<path d="M-2 -11 h' + (n * 16 - 12) + ' M-2 -4 h' + (n * 16 - 12) + '"/></g>';
  const fleurs = (x, y) => '<g transform="translate(' + x + ' ' + y + ')">' + [[0, 0, "#ff9ad5"], [12, 4, "#ffd166"], [24, -2, "#b99cff"]].map(f => '<path d="M' + f[0] + ' ' + (f[1] + 10) + ' v-10" stroke="#2f7d45" stroke-width="2"/><circle cx="' + f[0] + '" cy="' + f[1] + '" r="4" fill="' + f[2] + '"/>').join("") + '</g>';

  /* ---------- décor : Bassin-Plat, vue sur l'océan et les montagnes, forêt de letchis ---------- */
  const decor = {
    ciel: ["#7fd3f7", "#eaf8ff"], soleilX: 300,
    montagne: "M0 120 L0 92 Q40 70 70 80 Q110 46 150 66 Q190 40 230 62 Q270 52 300 74 Q330 66 360 84 L360 120Z", montagneC: "#5f8f73",
    mer: "large", merC: ["#2a86b8", "#53b4d9"], horizon: 116, plage: 146, sable: "#9bd673", sableC2: "#5eae4f", prairie: true, palmiers: [],
    extra: letchi(30, 214, 1.05) + letchi(334, 206, 1.1) + cloture(226, 262, 8) + fleurs(196, 330) + fleurs(20, 300) + fontaine(54, 322, .9) +
      '<g transform="translate(300 312)"><ellipse rx="18" ry="11" fill="#fff"/><circle cx="-14" cy="-8" r="8" fill="#fff"/><rect x="-10" y="6" width="4" height="12" fill="#5b4a3a"/><rect x="8" y="6" width="4" height="12" fill="#5b4a3a"/><path d="M-20 -14 l-4 -6 M-16 -15 l2 -7" stroke="#8a6440" stroke-width="2"/><circle cx="-16" cy="-9" r="1.4" fill="#222"/></g>'
  };

  /* ---------- la carte de Gadiamb City (illustrée, non contractuelle) ---------- */
  const t = (x, y, s, c, a) => '<text x="' + x + '" y="' + y + '" font-size="10.5" font-weight="800" fill="' + (c || "#2c5a2e") + '" font-family="system-ui,sans-serif"' + (a ? ' text-anchor="' + a + '"' : "") + '>' + s + '</text>';
  const carteFond = '<rect width="360" height="440" fill="#a8dc86"/>' +
    '<path d="M0 0 h360 v24 q-90 10 -180 0 t-180 0z" fill="#8fcf6a"/>' +
    '<path d="M78 96 Q180 80 272 96 Q200 170 84 262 Q180 250 272 262 Q240 330 180 372" stroke="#f1e2bd" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    // jardin des plantes
    '<g transform="translate(22 36)">' + [0, 1, 2].map(r => '<rect x="0" y="' + r * 13 + '" width="112" height="9" rx="4" fill="#7b5a3a" opacity=".55"/>' + [0, 1, 2, 3, 4, 5, 6].map(i => '<circle cx="' + (8 + i * 16) + '" cy="' + (r * 13 + 2) + '" r="5" fill="' + ["#3f9e58", "#b99cff", "#2f7d45", "#ff9ad5", "#58b368", "#ffd166", "#3f9e58"][(i + r) % 7] + '"/>').join("")).join("") + '</g>' +
    // maquette de l'île
    '<g transform="translate(232 30)"><rect x="0" y="12" width="84" height="34" rx="6" fill="#7aa9c9"/><path d="M28 18 q18 -6 32 6 q8 12 -4 18 q-18 6 -30 -4 q-8 -12 2 -20z" fill="#5fae4f"/><path d="M42 22 l5 -7 l5 7z" fill="#8a6440"/>' + '</g>' +
    t(240, 26, "maquette 1/2000", "#2c5a2e") +
    // glamping
    '<g transform="translate(146 40)"><path d="M0 22 q14 -30 28 0z" fill="#fff" stroke="#c9b7e6" stroke-width="2"/><path d="M34 22 q14 -30 28 0z" fill="#fff" stroke="#c9b7e6" stroke-width="2"/></g>' + t(177, 74, "glamping", "#5a3e8f", "middle") +
    // ferme pédagogique
    '<g transform="translate(118 206)"><path d="M0 18 l22 -18 l22 18z" fill="#c8553d"/><rect x="4" y="18" width="36" height="26" fill="#e07a5f"/><rect x="16" y="28" width="12" height="16" fill="#7a3b2a"/></g>' +
    '<g transform="translate(26 214)"><ellipse rx="10" ry="6" fill="#fff"/><circle cx="-9" cy="-4" r="4.5" fill="#fff"/></g><g transform="translate(50 226)"><ellipse rx="7" ry="6" fill="#d9a066"/><path d="M-6 -5 l-2 -4 l4 2z" fill="#e0384f"/></g>' +
    // centre équestre : carrière
    '<g transform="translate(286 200)"><ellipse rx="58" ry="26" fill="#e9cf98" stroke="#fff" stroke-width="3" stroke-dasharray="6 4"/><g transform="translate(-6 2)"><ellipse rx="14" ry="7" fill="#8a5a2b"/><path d="M10 -2 q8 -10 6 -16" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/><path d="M-10 4 v8 M8 4 v8" stroke="#5b3a1a" stroke-width="3"/></g></g>' +
    // fontaine, roulotte, mini-golf
    fontaine(96, 392, .6) +
    '<g transform="translate(272 360)"><rect width="54" height="28" rx="10" fill="#ff6fb1"/><rect x="8" y="6" width="18" height="10" rx="3" fill="#fff6d6"/><circle cx="12" cy="30" r="5" fill="#333"/><circle cx="42" cy="30" r="5" fill="#333"/></g>' + t(299, 410, "roulotte-snack", "#8a2d5c", "middle") +
    '<g transform="translate(28 318)"><ellipse cx="18" cy="14" rx="26" ry="10" fill="#6fcf5a"/><path d="M26 14 v-26" stroke="#555" stroke-width="2"/><path d="M26 -12 l12 4 l-12 4z" fill="#e0384f"/><circle cx="8" cy="14" r="3" fill="#fff"/></g>' + t(18, 346, "mini-golf") +
    letchi(330, 140, .55) + letchi(20, 420, .6) + letchi(210, 300, .5) + letchi(150, 150, .45) +
    '<g transform="translate(6 150) scale(.27)"><g class="flotte">' + perso("coucou") + '</g></g>';

  /* ---------- les plantes (dessins 100×100) ---------- */
  const pot = '<path d="M30 74 h40 l-5 22 h-30z" fill="#c8794a"/><rect x="27" y="70" width="46" height="8" rx="3" fill="#a55e33"/>';
  const PL = {
    citronnelle: { nom: "Citronnelle", svg: pot + '<g stroke="#4fa35c" stroke-width="4" stroke-linecap="round" fill="none"><path d="M50 72 q-2 -40 -14 -62"/><path d="M50 72 q2 -44 12 -64"/><path d="M48 72 q-12 -30 -30 -42"/><path d="M52 72 q14 -30 30 -40"/><path d="M50 72 v-56"/></g>' },
    geranium: { nom: "Géranium rosa", svg: pot + '<g fill="#5fae4f"><path d="M50 70 q-30 -6 -28 -26 q12 -4 18 8 q-2 -16 10 -20 q12 4 8 20 q8 -12 18 -6 q2 20 -26 24z"/></g><g fill="#ff8fc8"><circle cx="34" cy="22" r="5"/><circle cx="42" cy="16" r="5"/><circle cx="66" cy="20" r="5"/><circle cx="58" cy="14" r="5"/></g>' },
    curcuma: { nom: "Curcuma", svg: '<rect x="0" y="62" width="100" height="38" fill="#a0764e" opacity=".5"/><g fill="#ffa62b" stroke="#d97b0a" stroke-width="2"><ellipse cx="50" cy="78" rx="18" ry="8"/><ellipse cx="30" cy="84" rx="10" ry="6"/><ellipse cx="70" cy="86" rx="11" ry="6"/></g><g fill="#4fa35c"><path d="M50 70 q-26 -20 -16 -60 q14 26 16 60z"/><path d="M50 70 q24 -22 18 -58 q-16 26 -18 58z"/></g>' },
    vanille: { nom: "Vanille", svg: '<path d="M14 96 q30 -30 20 -60 q-6 -20 16 -30" stroke="#3f8f45" stroke-width="4" fill="none"/><g fill="#5fae4f"><ellipse cx="28" cy="70" rx="12" ry="6" transform="rotate(-30 28 70)"/><ellipse cx="40" cy="40" rx="12" ry="6" transform="rotate(20 40 40)"/></g><g stroke="#4a2c14" stroke-width="5" stroke-linecap="round"><path d="M56 30 q10 30 6 62"/><path d="M66 28 q12 28 12 60"/><path d="M76 30 q10 26 14 52"/></g><circle cx="52" cy="14" r="7" fill="#f6efb0"/>' },
    aloes: { nom: "Aloès", svg: pot + '<g fill="#7fae8a" stroke="#4f8061" stroke-width="2"><path d="M50 72 q-4 -40 -2 -62 q8 30 4 62z"/><path d="M48 72 q-26 -20 -34 -48 q22 16 36 48z"/><path d="M52 72 q26 -20 34 -48 q-22 16 -36 48z"/></g>' },
    vetiver: { nom: "Vétiver", svg: '<rect x="0" y="60" width="100" height="40" fill="#a0764e" opacity=".45"/><g stroke="#6aa84f" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M50 62 q-8 -30 -22 -54"/><path d="M50 62 q6 -34 18 -56"/><path d="M50 62 v-54"/><path d="M50 62 q-18 -20 -34 -26"/></g><g stroke="#8a6440" stroke-width="2.5" fill="none"><path d="M50 62 q-6 16 -14 34 M50 62 q2 18 0 36 M50 62 q8 16 16 32 M50 62 q-14 10 -24 20"/></g>' },
    lavande: { nom: "Lavande", svg: pot + '<g stroke="#6a9e6a" stroke-width="2.5"><path d="M50 72 v-50 M40 72 q-6 -28 -12 -44 M60 72 q6 -28 12 -44"/></g><g fill="#9a6fd6">' + [[50, 16], [50, 24], [28, 22], [28, 30], [72, 22], [72, 30]].map(p => '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="4.5" ry="5"/>').join("") + '</g>' },
    romarin: { nom: "Romarin", svg: pot + '<g stroke="#4f7d5a" stroke-width="3" fill="none"><path d="M50 72 v-56 M42 72 q-10 -24 -16 -50 M58 72 q10 -24 16 -50"/></g><g stroke="#6aa86f" stroke-width="2.5">' + [16, 26, 36, 46, 56].map(y => '<path d="M45 ' + y + ' l10 -4 M45 ' + (y + 4) + ' l10 4"/>').join("") + '</g><g fill="#a7c4ff"><circle cx="26" cy="22" r="3"/><circle cx="74" cy="22" r="3"/></g>' },
    patchouli: { nom: "Patchouli", svg: pot + '<g fill="#4f9a5a" stroke="#357a43" stroke-width="1.5"><ellipse cx="38" cy="48" rx="14" ry="10" transform="rotate(-25 38 48)"/><ellipse cx="62" cy="48" rx="14" ry="10" transform="rotate(25 62 48)"/><ellipse cx="50" cy="30" rx="13" ry="10"/><ellipse cx="34" cy="26" rx="10" ry="8"/><ellipse cx="66" cy="26" rx="10" ry="8"/></g>' }
  };

  /* ---------- la maquette de l'île (coordonnées réelles projetées) ---------- */
  const ileFond = '<defs><radialGradient id="ocean" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#5cc3e4"/><stop offset="1" stop-color="#1f7fb0"/></radialGradient></defs>' +
    '<rect width="360" height="340" fill="url(#ocean)"/>' +
    '<path d="M130 38 Q145 36 165 40 Q185 43 202 48 Q220 52 235 66 Q250 79 265 99 Q280 119 298 143 Q315 167 326 194 Q337 221 328 250 Q320 280 302 292 Q285 304 262 306 Q240 309 218 304 Q195 298 175 293 Q155 288 138 276 Q120 264 102 248 Q85 231 72 212 Q60 194 50 175 Q40 156 35 143 Q30 130 38 116 Q45 103 50 92 Q55 82 60 74 Q65 65 75 64 Q85 63 100 51 Q115 39 130 38Z" fill="#f3e2b0" stroke="#fff" stroke-width="5"/>' +
    '<path d="M130 46 Q160 44 200 56 Q240 70 270 112 Q300 150 316 196 Q326 236 312 270 Q290 296 250 298 Q200 296 160 282 Q120 262 90 228 Q60 190 46 146 Q44 112 66 82 Q96 58 130 46Z" fill="#7cc26a"/>' +
    '<path d="M110 120 Q150 100 190 120 Q215 150 200 190 Q170 215 135 200 Q105 175 110 120Z" fill="#4f9a56" opacity=".8"/>' +
    '<path d="M240 200 Q270 196 290 220 Q295 250 270 262 Q245 260 235 236Z" fill="#8a6a4f" opacity=".75"/>' +
    '<g transform="translate(330 46)"><circle r="17" fill="#fff" opacity=".9"/><path d="M0 -13 l5 13 h-10z" fill="#e0384f"/><path d="M0 13 l5 -13 h-10z" fill="#9aa7b8"/><text y="-19" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">N</text></g>' +
    '<text x="12" y="328" font-size="11" font-weight="800" fill="#e6f7ff" font-family="system-ui,sans-serif">La Réunion · maquette au 1/2000</text>';
  const ileLieux = [
    { id: "stdenis", lettre: "A", nom: "Saint-Denis", x: 145, y: 56 },
    { id: "stpaul", lettre: "B", nom: "Saint-Paul", x: 66, y: 112 },
    { id: "pnei", lettre: "C", nom: "Piton des Neiges", x: 159, y: 156 },
    { id: "stbenoit", lettre: "D", nom: "Saint-Benoît", x: 266, y: 124 },
    { id: "fourn", lettre: "E", nom: "Piton de la Fournaise", x: 266, y: 232 },
    { id: "stpierre", lettre: "F", nom: "Saint-Pierre ★", x: 166, y: 276 }
  ];

  return {
    id: "gadiamb-city", nom: "Gadiamb City", nomCourt: "Gadiamb City", titre: "Paillette et les étoiles à vœux",
    couleurs: C, perso, perso_nom: "Paillette", decor, lieuMot: "le parc",
    ruban: "Maquette offerte par Jonathan · ATMA Digital",
    accroche: "Une aventure pour toute la famille, du jardin des plantes à la fontaine aux vœux.",
    accueilBulle: "Coucou ! Moi, c'est <b>Paillette</b>, la petite licorne de la fontaine aux vœux. Mes étoiles magiques se sont envolées… tu m'aides à les retrouver ?",
    boutonDepart: "🦄 J'aide Paillette !",
    infoFamille: "Pour les 5-12 ans et leurs parents · démo : 2 étapes jouables",
    intro: [
      ["parle", "Chaque soir, la fontaine aux vœux brille grâce à <b>5 étoiles magiques</b>. Ce matin, un coup de vent les a fait voler dans tout le parc !"],
      ["coucou", "Il y en a une dans chaque coin de Gadiamb City : au jardin des plantes, sur la maquette de l'île, à la ferme, au centre équestre…"],
      ["joie", "Retrouve-les avec moi. À la fin, ta famille fait un vœu… et une <b>vraie récompense</b> t'attend. Promis, corne levée !", "🗺️ Voir la carte du parc"]
    ],
    carteTitre: "La carte du parc", carteBulle: "On commence par le jardin des plantes ? Touche l'étape <b>1</b> !",
    gain: { icone: "🌟", nomPluriel: "Les étoiles à vœux" },
    carte: { fond: carteFond },
    etapes: [
      { id: "plantes", lieu: "Le jardin des plantes", lieuCourt: "Les plantes", titre: "Qui sent bon ?", resume: "Devine les plantes à leur parfum", duree: "4 min", x: 78, y: 96,
        mission: "Ma 1re étoile est tombée au jardin des plantes, au milieu des parfums ! Pour la retrouver, devine <b>qui sent bon</b> : 4 plantes mystère t'attendent.",
        regle: ["Touche « Sentir » : le parfum de la plante s'envole.", "Lis l'indice, puis touche la bonne plante.", "Bonne réponse du premier coup = plus d'étoiles ⭐"],
        boutonJeu: "👃 Je renifle !",
        jeu: { type: "senteurs", titreBarre: "👃 Qui sent bon ?", plantes: PL,
          msgDebut: "Touche « Sentir la plante mystère » pour découvrir son parfum 👃",
          msgSuite: "Plante suivante ! Approche ton nez… 👃",
          msgChoix: "Alors, qui sent comme ça ? Touche la bonne plante.",
          msgKo: "Celle-ci a un autre parfum. Renifle encore et essaie une autre plante !",
          msgGagne: "4 plantes sur 4 ! Tu as un nez de parfumeur, comme une vraie licorne 🦄",
          manches: [
            { indice: "Je sens bon le citron ! On me boit en tisane, et les moustiques me trouvent bien trop parfumée.", bonne: "citronnelle", choix: ["romarin", "citronnelle", "curcuma"],
              ok: "Bravo ! La citronnelle sent le citron : délicieuse en tisane, elle aide aussi à garder les moustiques à distance.", ko: "Presque ! Cherche une plante aux longues feuilles fines, comme de l'herbe." },
            { indice: "Frotte ma feuille entre tes doigts : elle sent la rose !", bonne: "geranium", choix: ["geranium", "aloes", "vetiver"],
              ok: "Oui ! Le géranium rosa sent la rose. Dans les Hauts de La Réunion, on en tire une huile parfumée très célèbre.", ko: "Presque ! Cherche une plante aux petites fleurs roses." },
            { indice: "Je pousse sous la terre et je suis jaune-orange. En cuisine, on m'appelle « safran péi » et je colore le cari !", bonne: "curcuma", choix: ["lavande", "patchouli", "curcuma"],
              ok: "Exact ! Le curcuma, c'est le safran péi : sa racine donne au cari sa belle couleur dorée.", ko: "Presque ! Regarde sous la terre : une racine orange t'attend." },
            { indice: "Je suis une liane de la famille des orchidées. Mes longues gousses brunes parfument les gâteaux et les glaces !", bonne: "vanille", choix: ["vanille", "citronnelle", "romarin"],
              ok: "Bravo ! La vanille est une orchidée. En 1841, Edmond Albius, un garçon réunionnais de 12 ans, a trouvé comment la polliniser à la main.", ko: "Presque ! Cherche une liane avec de longues gousses brunes." }
          ] },
        bravo: { titre: "L'étoile parfumée !", gainIcone: "🌟", gain: "Étoile n°1 : l'étoile parfumée", gainSous: "4 plantes devinées au parfum.", perso: "Mmm… mon étoile sent la vanille et la citronnelle !" },
        savais: { titre: "Le savais-tu ?", texte: "Le parc botanique de Gadiamb City réunit des plantes aromatiques et médicinales : aloès amer, citronnelle, vétiver, curcuma, géranium rosa, vanille, lavande, patchouli, romarin, ayapana… Une vraie bibliothèque de parfums !", src: "gadiamb.com/plantes" },
        terrain: "dans l'application complète, l'enfant sent la vraie plante, repérée par un petit panneau numéroté dans le jardin (plantes à choisir avec votre équipe)." },
      { id: "maquette", lieu: "La Réunion miniature", lieuCourt: "La maquette", titre: "Où est-ce sur l'île ?", resume: "Retrouve 4 lieux sur la maquette au 1/2000", duree: "3 min", x: 272, y: 96,
        mission: "Ma 2e étoile s'est posée sur la <b>maquette de La Réunion</b>, toute l'île en miniature ! Aide-moi à retrouver 4 endroits, et l'étoile est à nous.",
        regle: ["Lis la question en haut.", "Touche la lettre qui correspond sur l'île.", "La boussole t'aide : le nord est en haut !"],
        boutonJeu: "🗺️ À la découverte de l'île !",
        jeu: { type: "ile", titreBarre: "🗺️ La Réunion miniature", fond: ileFond, lieux: ileLieux,
          msgDebut: "Chaque lettre est un repère sur l'île. Lis la question et touche la bonne lettre !",
          msgKo: "Presque ! Regarde la boussole et relis l'indice.",
          msgGagne: "4 sur 4 ! Tu connais La Réunion comme ta poche 🦄",
          qFin: "🎉 Les 4 lieux sont trouvés !",
          questions: [
            { q: "Tu es à Gadiamb City, dans la commune de <b>Saint-Pierre</b>, tout au sud. Touche Saint-Pierre !", bonne: "stpierre", ok: "Oui ! Saint-Pierre, au sud : c'est ici que tu joues en ce moment.", ko: "Presque ! Le sud, c'est en bas de la carte." },
            { q: "Le <b>Piton des Neiges</b>, le plus haut sommet de l'île, se dresse au milieu. Où est-il ?", bonne: "pnei", ok: "Bravo ! Le Piton des Neiges culmine à environ 3 070 m, au cœur de l'île.", ko: "Presque ! Cherche le repère tout au centre de l'île." },
            { q: "Le volcan, le <b>Piton de la Fournaise</b>, est à l'est, côté soleil levant. Touche-le !", bonne: "fourn", ok: "Exact ! Le Piton de la Fournaise, au sud-est, est un des volcans les plus actifs du monde.", ko: "Presque ! L'est, c'est à droite, en bas, du côté des coulées de lave." },
            { q: "<b>Saint-Denis</b>, la capitale de l'île, regarde vers le nord. Où est-elle ?", bonne: "stdenis", ok: "Bravo ! Saint-Denis, tout en haut de la carte : bienvenue au chef-lieu !", ko: "Presque ! Le nord, c'est en haut, vers la flèche rouge." }
          ] },
        bravo: { titre: "L'étoile de l'île !", gainIcone: "🌟", gain: "Étoile n°2 : l'étoile de l'île", gainSous: "4 lieux retrouvés sur la maquette.", perso: "Tu as fait le tour de l'île en 3 minutes. Record !" },
        savais: { titre: "Le savais-tu ?", texte: "La maquette de La Réunion de Gadiamb City est à l'échelle 1/2000 : 1 cm sur la maquette représente 20 m en vrai. On y découvre les villes et les reliefs de toute l'île.", src: "gadiamb.com/parc-de-loisirs" },
        terrain: "dans l'application complète, les questions se jouent devant la vraie maquette, avec des repères visibles sur place (à placer avec votre équipe)." },
      { id: "ferme", lieu: "La ferme pédagogique", lieuCourt: "La ferme", titre: "Qui fait ce bruit ?", resume: "Cabris, poules et lapins", x: 84, y: 262,
        teaser: "À la ferme, les cabris, les poules et les lapins vivent ensemble. Écoute bien : qui bêle, qui caquette, qui grignote ?",
        complet: ["Un jeu de sons : reconnais chaque animal de la ferme", "Le petit carnet de la ferme : ce que mangent les animaux (relu avec l'équipe)", "L'étoile n°3, gagnée à la ferme"] },
      { id: "equestre", lieu: "Le centre équestre", lieuCourt: "Les chevaux", titre: "Les chevaux de Gadiamb", resume: "Comtois, Quarter Horse, Aztéca…", x: 272, y: 262,
        teaser: "Comtois, Quarter Horse, Pure Race Espagnole, Aztéca et poneys : au centre équestre, chaque cheval a son style !",
        complet: ["Un jeu d'observation : reconnais les races du centre équestre", "Un clin d'œil au spectacle équestre du vendredi", "L'étoile n°4, au galop !"] },
      { id: "fontaine", lieu: "La fontaine aux vœux", lieuCourt: "La fontaine", titre: "Le vœu de la licorne", resume: "Rallume la fontaine et fais un vœu", x: 180, y: 372,
        teaser: "Avec les 5 étoiles, la fontaine à la licorne brille de mille feux… et ta famille peut faire un vœu !",
        complet: ["Le moment du vœu, en famille, devant la fontaine à la licorne", "Le bon cadeau à montrer à la roulotte-snack", "Un petit mot à laisser sur Google pour raconter votre journée"] }
    ],
    badge: { titre: "Étoile de Gadiamb City", court: "ÉTOILE DE GADIAMB" },
    victoireTexte: "Grâce à toi, les étoiles brillent de nouveau dans la fontaine. Fais un vœu… et voici ta récompense !",
    lot: { titre: "1 boisson offerte à l'enfant", lieu: "À la roulotte-snack de Gadiamb City", detail: "Montre ce bon à la roulotte-snack pendant ta visite. Santé, Paillette !" },
    codePrefixe: "PAILLETTE",
    compteur: "Ta famille rejoint les familles qui ont rallumé la fontaine (compteur affiché à l'accueil, par exemple).",
    avisGoogle: { bouton: "⭐ Raconter ma journée sur Google", note: "Dans l'application complète, ce bouton ouvre la fiche Google de Gadiamb City.", toast: "Dans l'application complète, la fiche Google de Gadiamb City s'ouvre ici." },
    victoireSuite: ["5 étoiles à retrouver dans tout le parc", "Une nouvelle aventure à chaque saison, pour revenir", "Une carte souvenir de la famille héroïne, à partager"],
    infos: {
      titre: "ℹ️ Infos pratiques",
      liste: ["🐎 Spectacle équestre tous les vendredis : pensez à réserver votre table", "🍟 Pause gourmande à la roulotte-snack, aire de jeux pour les enfants", "🏁 Nouveau : le karting électrique, en solo ou à deux", "⛳ Mini-golf et terrains de pétanque", "🚌 Bus ligne 9, arrêt 38 Chemin Bassin Martin · parking gratuit"],
      note: "Exemple : l'équipe met ces infos à jour en quelques secondes, et tous les téléphones les affichent aussitôt."
    },
    projet: {
      pour: "Maquette offerte à Gadiamb City · Bassin-Plat, Saint-Pierre",
      sous: "Une aventure sur téléphone pour les familles en visite. Paillette, la petite licorne de la fontaine aux vœux, leur fait découvrir tout Gadiamb City, du jardin des plantes au centre équestre.",
      puces: [["⏱️", "Des familles qui restent plus longtemps sur place"], ["🧭", "Vos 4 univers découverts en jouant"], ["⭐", "Un avis Google proposé en fin de parcours"]],
      titres: { apports: "Ce que ça apporte à Gadiamb City" },
      idee: [
        "Les enfants aident Paillette, la licorne de la fontaine aux vœux, à retrouver 5 étoiles magiques.",
        "Chaque étape est un mini-jeu dans un lieu du parc : le jardin des plantes, la maquette de l'île, la ferme, le centre équestre…",
        "À la fin, la famille fait un vœu à la fontaine et gagne à coup sûr un vrai lot, par exemple à la roulotte-snack."
      ],
      apports: [
        ["⏱️", "Plus de temps passé sur place", "Une heure de jeu en famille, au rythme de chacun : on prend son temps, on fait une pause à la roulotte-snack, on reste pour le spectacle."],
        ["🧭", "Les 4 activités découvertes", "Parc de loisirs, ferme pédagogique, centre équestre, glamping : le parcours fait passer chaque famille par tous vos univers, et donne envie de revenir pour un cours de poney ou une nuit insolite."],
        ["⭐", "Des avis Google en fin de parcours", "Au moment de la victoire, quand les sourires sont au plus haut, un bouton invite la famille à raconter sa journée sur votre fiche Google."],
        ["ℹ️", "Des infos pratiques toujours à jour", "Spectacle du vendredi, karting électrique, accès en bus : vous modifiez une ligne, tous les téléphones l'affichent aussitôt."]
      ],
      label: {
        titre: "Le parcours proposé dans le parc",
        intro: "5 étapes proposées, dont 2 jouables dans cette maquette. L'ordre et les lieux se choisissent avec votre équipe.",
        criteres: [
          ["Étape 1", "Le jardin des plantes : « Qui sent bon ? » On sent, on devine : citronnelle, géranium rosa, curcuma, vanille… (jouable)"],
          ["Étape 2", "La maquette de La Réunion au 1/2000 : « Où est-ce sur l'île ? » (jouable)"],
          ["Étape 3", "La ferme pédagogique : cabris, poules et lapins"],
          ["Étape 4", "Le centre équestre : Comtois, Quarter Horse, Pure Race Espagnole, Aztéca et poneys"],
          ["Étape 5", "La fontaine aux vœux à la licorne : le vœu de la famille et la récompense"]
        ],
        note: "Le mini-golf, l'aire de jeux et le karting peuvent devenir des étapes bonus."
      },
      lotsIntro: "Chaque famille qui termine gagne un lot. Il fait découvrir un autre coin du parc, par exemple :",
      lots: [["🥤", "1 boisson ou 1 glace offerte à l'enfant", "à la roulotte-snack"], ["🐴", "1 tour de poney", "au centre équestre, conditions à définir avec l'équipe"], ["⛳", "1 partie de mini-golf", "pour toute la famille, à la prochaine visite"]],
      lotsNote: "Exemples, à choisir avec votre équipe. Chaque famille qui termine reçoit son lot, à coup sûr.",
      chambre: { titre: "Les infos pratiques, toujours à jour", texte: "Un écran « infos » accompagne l'aventure. Votre équipe le met à jour elle-même, en quelques secondes :", defis: ["Le spectacle équestre du vendredi", "Les nouveautés, comme le karting électrique", "Les horaires et les jours d'ouverture", "L'accès : parking gratuit, bus ligne 9", "Les événements du moment"] },
      complete: ["5 étapes dans tout le parc (lieux et ordre à choisir avec vous)", "Un repère à trouver sur place à chaque étape (panneau ou QR code)", "Les plantes du jardin à sentir pour de vrai, avec un petit panneau par plante", "Voix de Paillette en français et en créole (option)", "Une nouvelle aventure par saison, pour les familles qui reviennent", "Elle s'ouvre d'un simple lien et marche hors connexion ; la vie privée des familles reste protégée"],
      appli: "L'aventure s'ouvre d'un QR code à l'accueil ou à la roulotte-snack, directement dans le navigateur du téléphone. Elle peut aussi se relier à votre site gadiamb.com.",
      stats: [["184", "familles ont terminé l'aventure"], ["52 min", "de jeu en moyenne"], ["4 / 4", "univers du parc visités"], ["63", "avis Google laissés"]],
      barres: [["Jardin des plantes", 95], ["Maquette de l'île", 88], ["Ferme et chevaux", 81], ["Bons utilisés", 74]],
      statsNote: "Des compteurs anonymes, utiles pour votre bilan : la vie privée des familles reste protégée."
    }
  };
})();
