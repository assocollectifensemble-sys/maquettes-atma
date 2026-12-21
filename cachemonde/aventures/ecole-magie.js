/* Aventure 5 (dernière étape du voyage de Pépin) — Pépin et l'École des Petits Magiciens
   Univers original « école de magie » réunionnais : école cachée dans les nuages du Piton des Neiges,
   paille-en-queue messager (Plim), Ti Brume la petite brume farceuse, trois maisons aux emblèmes de La Réunion :
   Tangue 🦔 (rose), Lendormi 🦎 (bleu-vert), Papangue 🦅 (violet). Le parent = le Grand Magicien (ou la Grande Magicienne).
   Niveau 3 (🔴) : quelques achats + bricolage. À jouer avec des amis : 3 à 6 enfants, rôles qui tournent à chaque cours.
   Conventions reprises de madagascar-vanille.js :
   - symboles / couleurs : reponse = tableau ordonné ; chiffres : chaîne ; choix : la VALEUR ; trouve : objet (+ code) ;
   - mj : le Grand Magicien valide (appui long) les épreuves physiques (potions, sortilèges, défi collectif).
   Code du Grand Grimoire (le cadenas 3 chiffres de Madagascar, réglé à nouveau) :
   3 (ballon de la potion qui gonfle) · 8 (parchemin secret à la lampe UV) · 4 (étoiles de la Croix du Sud) → 384. */
(function () {
  var VIOLET = "#6b4fa0";
  var ENCRE = "#2f3e5c";
  var OR = "#e3b23c";
  var police = 'font-family="Fredoka, Nunito" font-weight="700" fill="' + ENCRE + '" text-anchor="middle"';

  function cadre(num, titre, timbre, corps) {
    return '<div class="ep-carte" style="--c:' + VIOLET + '">' +
      '<div class="ep-entete"><span class="ep-num">' + num + '</span><span class="ep-titre">' + titre + '</span><span class="ep-timbre">' + timbre + '</span></div>' +
      '<div class="ep-corps">' + corps + '</div>' +
      '<div class="ep-pied">École des Petits Magiciens · Piton des Neiges, La Réunion 🇷🇪</div></div>';
  }
  function etoile(x, y, r, couleur) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      pts.push((x + rr * Math.cos(a)).toFixed(1) + "," + (y + rr * Math.sin(a)).toFixed(1));
    }
    return '<polygon points="' + pts.join(" ") + '" fill="' + (couleur || OR) + '" stroke="' + ENCRE + '" stroke-width="2.5" stroke-linejoin="round"/>';
  }
  function etoiles(n, x0, y, ecart) {
    var s = "";
    for (var i = 0; i < n; i++) s += etoile(x0 + i * ecart, y, 16);
    return s;
  }
  function sceau(x, y) {
    return '<circle cx="' + x + '" cy="' + y + '" r="46" fill="#b23a48" stroke="' + ENCRE + '" stroke-width="3"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="34" fill="none" stroke="#f3c6cc" stroke-width="2" stroke-dasharray="5 4"/>' +
      etoile(x, y, 20, "#f6d36b");
  }
  var cases3 = function (a, b, c) {
    return '<div style="display:flex;justify-content:center;gap:22px;margin:10px 0">' + [a, b, c].map(function (em) {
      return '<div style="width:110px;height:110px;border:3px solid ' + ENCRE + ';border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:8px;background:#fff"><span style="font-size:40px">' + em + '</span><span style="font-size:15px;opacity:.6">chiffre :</span></div>';
    }).join("") + '</div>';
  };

  /* 1. Lettre d'admission (une par enfant) + carnet du code */
  var lettre = cadre("1", "Lettre d’admission", "🕊️",
    '<p class="ep-texte" style="font-size:18px">Chère apprentie, cher apprenti : <b>…………………………</b></p>' +
    '<p class="ep-texte" style="font-size:18px">Bonne nouvelle ! Une place t’attend à <b>l’École des Petits Magiciens</b>, cachée dans les nuages du Piton des Neiges. Ce soir, l’école ouvre ses portes chez toi, avec Pépin, apprenti magicien, et tes amis.</p>' +
    '<p class="ep-texte" style="font-size:18px">Ta mission : retrouver le <b>Grand Grimoire des Étoiles</b>, que Ti Brume, la petite brume farceuse, a caché et fermé avec un code à 3 chiffres.</p>' +
    '<svg viewBox="0 0 660 120" class="ep-svg">' + sceau(70, 60) +
    '<text x="380" y="52" ' + police + ' font-size="26">Signé : le Grand Magicien</text>' +
    '<text x="380" y="92" ' + police + ' font-size="20">porté par Plim, le paille-en-queue</text></svg>' +
    '<p class="ep-texte" style="font-size:18px;margin-top:8px">📒 <b>Carnet du code</b>, pour le Gardien du Grimoire :</p>' + cases3("🎈", "📜", "⭐"));

  /* 2. Cartes de rôles */
  var ROLES = [
    ["📖", "Lecteur des Étoiles", "Tient la tablette et touche 🔊 pour écouter Pépin."],
    ["📒", "Gardien du Grimoire", "Garde le carnet du code et écrit les chiffres trouvés."],
    ["🔎", "Chercheur", "Mène la fouille quand une carte est cachée."],
    ["🧪", "Potioniste", "Verse les ingrédients avec le Grand Magicien."],
    ["🔦", "Porteur de lumière", "Allume la lampe magique sur les messages secrets."],
    ["🕊️", "Messager", "Répète la consigne à toute l’équipe et vérifie que chacun suit."]
  ];
  var roles = cadre("2", "Les cartes de rôles", "🎭",
    '<p class="ep-texte" style="font-size:18px">À découper. Chaque apprenti reçoit une carte. À chaque nouveau cours, on passe sa carte à son voisin de gauche !</p>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' + ROLES.map(function (r) {
      return '<div style="border:3px dashed ' + VIOLET + ';border-radius:16px;padding:6px 8px;text-align:center;background:#fff"><div style="font-size:36px">' + r[0] + '</div><div style="font:600 22px Fredoka,Nunito">' + r[1] + '</div><div style="font-size:15px">' + r[2] + '</div></div>';
    }).join("") + '</div>');

  /* 3. Emblèmes des maisons */
  var MAISONS = [
    ["🦔", "Maison Tangue", "#e8738a", "potion rose", "Le courage et le nez fin"],
    ["🦎", "Maison Lendormi", "#2a9d9a", "potion bleu-vert", "Les yeux qui voient tout"],
    ["🦅", "Maison Papangue", VIOLET, "potion violette", "Le regard qui vole haut"]
  ];
  var emblemes = cadre("3", "Les emblèmes des trois maisons", "🛡️",
    '<p class="ep-texte" style="font-size:18px">À découper et à scotcher sur le tee-shirt. La couleur de la potion de répartition donne la maison.</p>' +
    '<div style="display:grid;gap:10px">' + MAISONS.map(function (m) {
      return '<div style="display:flex;gap:14px;align-items:center;border:3px solid ' + m[2] + ';border-radius:20px;padding:10px;background:#fff">' +
        '<svg viewBox="0 0 120 140" width="96" height="112"><path d="M10 10 H110 V70 Q110 120 60 132 Q10 120 10 70Z" fill="' + m[2] + '" stroke="' + ENCRE + '" stroke-width="4"/><text x="60" y="88" font-size="54" text-anchor="middle">' + m[0] + '</text></svg>' +
        '<div><div style="font:600 26px Fredoka,Nunito">' + m[1] + '</div><div style="font-size:17px">' + m[3] + ' · ' + m[4] + '</div></div></div>';
    }).join("") + '</div>');

  /* 4. Le livre de recettes du Grand Magicien (fiche parent) */
  var recettes = cadre("4", "Le livre de recettes du Grand Magicien", "🧙",
    '<p class="ep-petit" style="font-size:15px;margin:0 0 6px"><b>🟣 Eau de lune (la veille ou 1 h avant)</b> : coupe un quart de chou rouge en petits morceaux, couvre d’eau bien chaude (geste d’adulte), attends 15 minutes, filtre. Le jus violet se garde au frigo.</p>' +
    '<p class="ep-petit" style="font-size:15px;margin:0 0 6px"><b>🎩 Potion de répartition</b> : un verre transparent d’eau de lune par apprenti. Dans des gobelets opaques, l’ingrédient secret : jus de citron (→ rose : Tangue), une bonne cuillère de bicarbonate dans très peu d’eau (→ bleu-vert : Lendormi), un fond d’eau en bouteille ou un gobelet vide (→ reste violet : Papangue). L’eau du robinet bleuit parfois l’eau de lune : l’eau en bouteille garde un beau violet. Tu distribues les gobelets pour former des maisons équilibrées.</p>' +
    '<p class="ep-petit" style="font-size:15px;margin:0 0 6px"><b>🌈 Potion arc-en-ciel</b> : 3 verres d’eau claire, colorants rouge, jaune, bleu. Verre 1 : jaune + bleu. Verre 2 : rouge + jaune. Verre 3 : rouge + bleu. Deux gouttes de chaque.</p>' +
    '<p class="ep-petit" style="font-size:15px;margin:0 0 6px"><b>🎈 Potion qui gonfle</b> : bouteille de 50 cl avec un verre de vinaigre blanc (10 cm). Dans le ballon : 3 cuillères à café de bicarbonate (entonnoir en papier). Sur le ballon dégonflé, un petit 3 au feutre permanent. Enfile le ballon sur le goulot, il pend sur le côté. Au signal, on le redresse : la poudre tombe, ça mousse, le ballon gonfle.</p>' +
    '<p class="ep-petit" style="font-size:15px;margin:0 0 6px"><b>🎊 Sortilège des confettis sauteurs</b> : frotte un ballon gonflé 20 secondes sur des cheveux secs ou un pull en laine, puis approche-le de petits confettis de papier de soie : ils sautent vers le ballon.</p>' +
    '<p class="ep-petit" style="font-size:15px;margin:0 0 6px"><b>🥽 Sécurité</b> : les potions restent sur la table, pour les yeux ; un torchon à portée de main ; on lave les mains après ; c’est toi qui gonfles les ballons ; les morceaux d’un ballon éclaté vont tout de suite à la poubelle. La cire à cacheter se fait la veille, par toi seul(e).</p>');

  /* 5. Étiquettes de la potion arc-en-ciel */
  var arcenciel = cadre("5", "La potion arc-en-ciel", "🌈",
    '<p class="ep-texte">Mélange les couleurs dans chaque verre, puis tape les 3 couleurs obtenues, dans l’ordre des verres.</p>' +
    '<svg viewBox="0 0 660 270" class="ep-svg">' + [["1", "#f6d33c", "#3d7fd9"], ["2", "#e0533d", "#f6d33c"], ["3", "#e0533d", "#3d7fd9"]].map(function (v, i) {
      var x = 30 + i * 215;
      return '<path d="M' + (x + 20) + ' 30 H' + (x + 160) + ' L' + (x + 145) + ' 200 H' + (x + 35) + 'Z" fill="#fff" stroke="' + ENCRE + '" stroke-width="4"/>' +
        '<text x="' + (x + 90) + '" y="120" ' + police + ' font-size="64">' + v[0] + '</text>' +
        '<circle cx="' + (x + 60) + '" cy="235" r="20" fill="' + v[1] + '" stroke="' + ENCRE + '" stroke-width="3"/><text x="' + (x + 90) + '" y="244" ' + police + ' font-size="30">+</text>' +
        '<circle cx="' + (x + 120) + '" cy="235" r="20" fill="' + v[2] + '" stroke="' + ENCRE + '" stroke-width="3"/>';
    }).join("") + '</svg>' +
    '<p class="ep-petit">À découper : un numéro par verre (scotché devant le verre), avec ses deux gouttes de couleur.</p>');

  /* 6. Le message de Ti Brume, écrit en miroir */
  var miroir = cadre("6", "Le message de Ti Brume", "🌫️",
    '<p class="ep-texte">Ti Brume a tout écrit à l’envers ! Pose la carte devant un miroir et lis le mot magique.</p>' +
    '<svg viewBox="0 0 660 300" class="ep-svg"><g transform="translate(660,0) scale(-1,1)">' +
    '<text x="330" y="80" ' + police + ' font-size="44">BRAVO LES MARMAY !</text>' +
    '<text x="330" y="150" ' + police + ' font-size="40">LE MOT MAGIQUE EST :</text>' +
    '<text x="250" y="250" ' + police + ' font-size="84">LUNE</text>' +
    etoile(540, 225, 48, "#f6d36b") + '</g></svg>' +
    '<p class="ep-petit">Signé : Ti Brume, la petite brume farceuse 🌫️ (elle adore jouer à cache-cache).</p>');

  /* 7. Les 4 cartes de formules */
  var FORMULES = [
    ["🔥", 3, "Volcan qui gronde, fais le tour du monde !"],
    ["🌙", 1, "Piton, lagon, zétoil, en route pour le ciel !"],
    ["🌈", 4, "Toutes les couleurs, venez dans mon cœur !"],
    ["💧", 2, "Gouttes de pluie, réveillez la nuit !"]
  ];
  var formules = cadre("7", "Les cartes de formules", "✨",
    '<p class="ep-texte" style="font-size:18px">À découper et à cacher. Les apprentis les rangent de 1 étoile à 4 étoiles, et disent chaque formule tout haut avec leur baguette.</p>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' + FORMULES.map(function (f) {
      return '<div style="border:3px dashed ' + VIOLET + ';border-radius:16px;padding:10px;text-align:center;background:#fff"><div style="font-size:42px">' + f[0] + '</div>' +
        '<svg viewBox="0 0 200 40" width="200" height="40">' + etoiles(f[1], 25, 20, 50) + '</svg>' +
        '<div style="font:600 20px Fredoka,Nunito">« ' + f[2] + ' »</div></div>';
    }).join("") + '</div>');

  /* 8. Le parchemin secret (lampe UV) */
  var parchemin = cadre("8", "Le parchemin secret", "📜",
    '<p class="ep-texte">Un chiffre dort dans le grand rond. Le Porteur de lumière allume la lampe magique, dans un coin sombre.</p>' +
    '<svg viewBox="0 0 660 300" class="ep-svg"><rect x="40" y="10" width="580" height="280" rx="30" fill="#f4e4bc" stroke="#9a7b4f" stroke-width="5"/>' +
    '<circle cx="330" cy="150" r="115" fill="#fffaf0" stroke="' + VIOLET + '" stroke-width="5" stroke-dasharray="14 10"/>' +
    '<text x="560" y="270" ' + police + ' font-size="26">🔦</text></svg>' +
    '<p class="ep-petit">Pour le Grand Magicien : écris au stylo invisible un grand 8 dans le rond, et 8 petites étoiles autour.</p>');

  /* 9. Les empreintes de la tangue */
  function patte(x, y, r) {
    return '<g transform="translate(' + x + ',' + y + ') rotate(' + r + ')"><ellipse cx="0" cy="18" rx="22" ry="26" fill="#7a5a3a" stroke="' + ENCRE + '" stroke-width="3"/>' +
      [-26, -13, 0, 13, 26].map(function (dx, i) { return '<ellipse cx="' + dx + '" cy="' + (i % 4 ? -22 : -13) + '" rx="6.5" ry="10" fill="#7a5a3a" stroke="' + ENCRE + '" stroke-width="3"/>'; }).join("") + '</g>';
  }
  var empreintes = cadre("9", "Les empreintes de la tangue", "🐾",
    '<p class="ep-texte">À découper : 8 empreintes à scotcher par terre, en chemin, jusqu’à la cachette de l’œuf du papangue.</p>' +
    '<svg viewBox="0 0 660 380" class="ep-svg">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) {
      return patte(90 + (i % 4) * 160, 100 + Math.floor(i / 4) * 180, i % 2 ? 12 : -12) + '<rect x="' + (20 + (i % 4) * 160) + '" y="' + (30 + Math.floor(i / 4) * 180) + '" width="140" height="160" rx="14" fill="none" stroke="' + ENCRE + '" stroke-width="2" stroke-dasharray="8 6"/>';
    }).join("") + '</svg>');

  /* 10. La devinette des créatures (dans l'œuf du papangue) */
  var devinette = cadre("10", "La devinette des créatures", "🥚",
    '<p class="ep-texte" style="font-size:24px">« Je suis tout blanc, avec deux très longues plumes à la queue. Je vole au-dessus des falaises de La Réunion. Et ce soir, c’est moi qui ai porté vos lettres. Qui suis-je ? »</p>' +
    '<svg viewBox="0 0 660 200" class="ep-svg"><path d="M150 110 Q 250 40 330 100 Q 410 40 510 110 Q 420 90 340 125 L 330 150 L 320 125 Q 240 90 150 110Z" fill="#ffffff" stroke="' + ENCRE + '" stroke-width="4"/>' +
    '<path d="M330 150 Q 335 190 380 196 M330 150 Q 325 192 285 198" stroke="' + ENCRE + '" stroke-width="4" fill="none"/>' +
    '<path d="M310 100 L 300 92" stroke="#f6a43c" stroke-width="6"/></svg>' +
    '<p class="ep-petit">Le Lecteur des Étoiles lit la devinette tout haut. Toute l’équipe répond sur la tablette.</p>');

  /* 11. La carte du ciel (Croix du Sud) */
  var ciel = cadre("11", "La carte du ciel", "🔭",
    '<p class="ep-texte">Relie les étoiles numérotées : 1 avec 2, puis 3 avec 4. Une croix apparaît ! Compte ses étoiles brillantes.</p>' +
    '<svg viewBox="0 0 660 380" class="ep-svg"><rect x="10" y="10" width="640" height="360" rx="26" fill="#1f2a4a"/>' +
    [[80, 60], [600, 90], [140, 300], [560, 320], [470, 60], [200, 160], [610, 220], [60, 200]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#fff"/>'; }).join("") +
    etoile(330, 70, 26, "#fff3b0") + '<text x="372" y="78" font-family="Fredoka,Nunito" font-size="28" fill="#fff">1</text>' +
    etoile(330, 320, 30, "#fff3b0") + '<text x="374" y="330" font-family="Fredoka,Nunito" font-size="28" fill="#fff">2</text>' +
    etoile(230, 185, 24, "#fff3b0") + '<text x="188" y="194" font-family="Fredoka,Nunito" font-size="28" fill="#fff">3</text>' +
    etoile(420, 175, 24, "#fff3b0") + '<text x="456" y="184" font-family="Fredoka,Nunito" font-size="28" fill="#fff">4</text>' +
    '</svg><p class="ep-petit">Le chiffre trouvé va dans la case ⭐ du carnet du code.</p>');

  /* 12. Étiquette du coffre + dernière page du Grimoire */
  var grimoire = cadre("12", "Le Grand Grimoire des Étoiles", "📕",
    '<p class="ep-texte">Étiquette à scotcher sur le coffre :</p>' +
    '<div style="border:4px double ' + VIOLET + ';border-radius:18px;padding:12px;text-align:center;background:#fff;font:600 30px Fredoka,Nunito">📕 Grand Grimoire des Étoiles<br><span style="font-size:24px">🎈 → 📜 → ⭐</span></div>' +
    '<p class="ep-texte" style="margin-top:14px">Dernière page du Grimoire (dans le coffre) :</p>' +
    '<svg viewBox="0 0 660 240" class="ep-svg"><rect x="30" y="10" width="600" height="220" rx="24" fill="#f4e4bc" stroke="#9a7b4f" stroke-width="5"/>' +
    '<rect x="90" y="50" width="480" height="140" rx="18" fill="#fffaf0" stroke="' + VIOLET + '" stroke-width="4" stroke-dasharray="12 9"/>' +
    '<text x="330" y="40" ' + police + ' font-size="22">La formule de toutes les maisons</text></svg>' +
    '<p class="ep-petit">Pour le Grand Magicien : écris dans le cadre, au stylo invisible, ANSANM et un gros cœur.</p>');

  /* 13. Diplôme */
  var diplome = cadre("13", "Diplôme de Petit Magicien", "🎓",
    '<svg viewBox="0 0 660 120" class="ep-svg">' + etoiles(5, 170, 60, 80) + '</svg>' +
    '<p class="ep-texte" style="text-align:center;font-size:24px">L’École des Petits Magiciens du Piton des Neiges déclare que</p>' +
    '<p class="ep-texte" style="text-align:center;font-size:30px">…………………………………</p>' +
    '<p class="ep-texte" style="text-align:center;font-size:24px">de la maison ……………………… devient</p>' +
    '<p style="text-align:center;font:700 40px Fredoka,Nunito;color:' + VIOLET + ';margin:6px 0">PETIT MAGICIEN DES ÉTOILES</p>' +
    '<p class="ep-texte" style="text-align:center;font-size:20px">pour avoir retrouvé, avec ses amis, le Grand Grimoire des Étoiles.</p>' +
    '<svg viewBox="0 0 660 130" class="ep-svg">' + sceau(110, 65) +
    '<text x="430" y="60" ' + police + ' font-size="22">le Grand Magicien</text><text x="430" y="100" ' + police + ' font-size="22">et Pépin, apprenti magicien 🦔</text></svg>');

  window.AVENTURES = window.AVENTURES || [];
  window.AVENTURES.push({
    id: "ecole-magie", version: 1,
    titre: "Pépin et l’École des Petits Magiciens",
    surnom: "l’école des petits magiciens",            // nom court dit par Pépin sur le chemin (« Finissons d’abord … »)
    derniere: true,                                    // dernière étape du voyage de Pépin (message d’accueil dédié, fin du chemin)
    pays: "La Réunion · l’école cachée", drapeau: "🇷🇪", couleur: VIOLET, emoji: "🪄",
    age: "6-9 ans", dureeJeu: "60-90 min", dureePrep: "45-60 min", joueurs: "3 à 6 enfants, entre amis (en maisons de 1 à 2 apprentis)",
    niveau: 3, gratuit: false,
    resume: "Dernière étape du voyage de Pépin : un paille-en-queue apporte une lettre scellée. Pépin et ses amis sont admis à l’École des Petits Magiciens, cachée dans les nuages du Piton des Neiges ! Potion de répartition dans les maisons Tangue, Lendormi et Papangue, potions qui changent de couleur et qui gonflent un ballon, message en miroir, parchemin secret, créatures et étoiles du ciel austral : ensemble, les apprentis retrouvent le Grand Grimoire des Étoiles et gagnent leur diplôme.",
    apprentissages: [
      "Jouer en équipe : chacun son rôle, et les rôles tournent à chaque cours",
      "Voir la chimie en vrai : un indicateur de couleur au chou rouge, un gaz qui gonfle un ballon",
      "Mélanger les couleurs primaires pour obtenir le vert, l’orange et le violet",
      "Découvrir l’électricité statique, l’écriture miroir et l’encre invisible",
      "Connaître le paille-en-queue, le papangue, la tangue, le lendormi et la Croix du Sud",
      "Garder trois chiffres dans l’ordre pour ouvrir un vrai cadenas"
    ],
    materiel: [
      { id: "cadenas", nom: "Le cadenas à code à 3 chiffres de l’aventure Madagascar (à régler sur 3-8-4)", aAcheter: false, reutilisable: true },
      { id: "stylo", nom: "Le stylo à encre invisible avec lampe UV de l’aventure Madagascar (la « lampe magique »)", aAcheter: false, reutilisable: true },
      { id: "papierterne", nom: "Un morceau de papier recyclé ou d’enveloppe kraft, avec un bâton de colle : la solution de secours si ton papier blanc brille sous la lampe UV (à tester la veille)", aAcheter: false, facultatif: true, reutilisable: false, recup: "Une enveloppe kraft reçue par la poste" },
      { id: "chou", nom: "Un chou rouge (un quart suffit) pour l’eau de lune", aAcheter: true, prix: "estim. 1,50 à 2,50 €", ou: "Super U L’Étang-Salé les Hauts ou Leclerc Le Portail, rayon légumes", reutilisable: false },
      { id: "bicarbonate", nom: "Le bicarbonate de soude de l’aventure du volcan (3 cuillères à café pour le ballon + 1 bonne cuillère par gobelet Lendormi)", aAcheter: false, reutilisable: false },
      { id: "vinaigre", nom: "Le vinaigre d’alcool de l’aventure du volcan (un verre)", aAcheter: false, reutilisable: false },
      { id: "colorants", nom: "Les 3 colorants alimentaires (jaune, rouge, bleu) de l’aventure du volcan", aAcheter: false, reutilisable: false, groupe: "colorant" },
      { id: "ballons", nom: "Un sachet de ballons de baudruche (2 pour le jeu, les autres en réserve)", aAcheter: true, prix: "estim. 2 à 3 €", ou: "Leclerc Le Portail, Super U L’Étang-Salé les Hauts ou Bureau Vallée Saint-Leu", reutilisable: false },
      { id: "chocolat", nom: "Un filet de pièces en chocolat (le trésor du Grimoire, à partager)", aAcheter: true, prix: "estim. 3 à 5 €", ou: "Leclerc Le Portail ou Super U L’Étang-Salé les Hauts", reutilisable: false },
      { id: "rubans", nom: "Du ruban ou du masking tape rose, turquoise (bleu-vert) et violet (les couleurs des maisons, pour les baguettes)", aAcheter: true, prix: "estim. 3 à 5 €", ou: "Bureau Vallée Saint-Leu", reutilisable: true },
      { id: "gommettes", nom: "Des gommettes étoiles dorées (pour les baguettes et le sceau des lettres)", aAcheter: true, prix: "estim. 2 à 3 €", ou: "Bureau Vallée Saint-Leu", reutilisable: false },
      { id: "papiersoie", nom: "Une feuille de papier de soie (les confettis du sortilège des confettis sauteurs)", aAcheter: true, prix: "estim. 1 à 2 €", ou: "Bureau Vallée Saint-Leu", facultatif: true, reutilisable: false },
      { id: "cire", nom: "Un bâton de cire à cacheter avec un petit sceau, pour de vrais cachets de cire (à la flamme : geste d’adulte, la veille)", aAcheter: true, prix: "estim. 8 à 12 €", ou: "Bureau Vallée Saint-Leu, Cultura ou Amazon", facultatif: true, reutilisable: true },
      { id: "lumieres", nom: "Des bâtons lumineux ou une guirlande à piles pour la formule finale", aAcheter: true, prix: "estim. 3 à 6 €", ou: "Leclerc Le Portail ou Super U L’Étang-Salé les Hauts", facultatif: true, reutilisable: true, recup: "La guirlande à piles du sapin de Noël" },
      { id: "coffre", nom: "Un « coffre » qui se ferme au cadenas : la trousse de Madagascar, une boîte à chaussures ficelée ou un sac à deux tirettes", aAcheter: false, reutilisable: true },
      { id: "verres", nom: "Des verres transparents : un par apprenti, plus 3 pour la potion arc-en-ciel", aAcheter: false, reutilisable: true },
      { id: "gobelets", nom: "Des petits gobelets opaques ou coquetiers (un par apprenti) pour l’ingrédient secret", aAcheter: false, reutilisable: true, recup: "Des pots de yaourt vides, décorés" },
      { id: "citron", nom: "Un citron (ou du jus de citron)", aAcheter: false, reutilisable: false },
      { id: "bouteille", nom: "Une petite bouteille en plastique de 50 cl, une cuillère à café et une feuille roulée en entonnoir", aAcheter: false, reutilisable: true, recup: "Une petite bouteille d’eau vide de la maison" },
      { id: "miroir", nom: "Un miroir de poche ou le miroir de la salle de bain", aAcheter: false, reutilisable: true },
      { id: "baguettes", nom: "Une baguette par apprenti : baguette chinoise, crayon ou petite branche bien lisse", aAcheter: false, reutilisable: true, recup: "Une petite branche bien lisse ramassée au jardin" },
      { id: "oeuf", nom: "« L’œuf du papangue » : une boîte à œufs, un œuf en plastique ou une petite boîte ronde", aAcheter: false, reutilisable: true, recup: "Une boîte à œufs vide" },
      { id: "the", nom: "Un sachet de thé, pour vieillir le parchemin (la veille)", aAcheter: false, facultatif: true, reutilisable: false },
      { id: "feuilles", nom: "Une quinzaine de feuilles blanches (lettres et diplômes : une par apprenti)", aAcheter: false, reutilisable: false },
      { id: "crayons", nom: "Crayons de couleur, un feutre, un crayon à papier pour le carnet du code", aAcheter: false, reutilisable: true },
      { id: "scotch", nom: "Du scotch et des ciseaux (pour le Grand Magicien)", aAcheter: false, reutilisable: false },
      { id: "torchon", nom: "Un torchon et un plateau (la table des potions)", aAcheter: false, reutilisable: true },
      { id: "imprimante", nom: "Une imprimante, en option : chaque fiche se recopie aussi à la main", aAcheter: false, facultatif: true, reutilisable: true }
    ],
    tresors: [
      "Les pièces en chocolat du Grimoire, partagées entre toutes les maisons",
      "Les diplômes de Petit Magicien, remplis au nom de chaque apprenti",
      "Les baguettes décorées, à garder en souvenir",
      "Un goûter de magiciens : jus « potion » servi dans de jolis gobelets à part, et gâteau étoilé",
      "Le droit de rejouer une potion préférée, avec le Grand Magicien"
    ],
    securite: "Les potions se font à table, sur un plateau, avec le Grand Magicien : ce sont des potions pour les yeux, que l’on admire et que l’on sent de loin. Le goûter se sert dans d’autres verres que les potions. L’eau chaude du chou rouge est un geste d’adulte. La cire à cacheter se prépare la veille, par l’adulte seul. La lampe UV éclaire le papier, loin des yeux. Les ballons se gonflent par l’adulte. Les ballons à gonfler restent dans la poche du Grand Magicien. Les morceaux d’un ballon éclaté vont tout de suite à la poubelle. Demande aux parents des amis s’il y a une allergie au latex. Mains lavées après les potions.",
    conseilCachettes: "Prépare trois zones, une par cours : la cuisine pour les potions, le salon pour les sortilèges, une chambre ou le jardin pour les créatures et les étoiles. Choisis des cachettes à hauteur d’enfant, larges assez pour fouiller à plusieurs. Pour le parchemin secret, prévois un coin un peu sombre. Les cachettes du dehors (boîte aux lettres, jardin, terrasse) se fouillent avec un adulte.",
    cachettes: [
      { id: "c1", objet: "l’enveloppe des lettres d’admission (une lettre par apprenti, le carnet du code et une lampe magique)", suggestions: [
        { lieu: "Dans la boîte aux lettres", indice: "Un oiseau messager dépose son courrier dans la boîte aux lettres… allez voir !" },
        { lieu: "Sur le paillasson de l’entrée", indice: "Allez voir devant la porte d’entrée, là où on s’essuie les pieds." },
        { lieu: "Accrochée à la fenêtre du salon", indice: "Un oiseau se pose souvent près d’une fenêtre : cherchez au salon !" },
        { lieu: "Sur une branche du jardin", indice: "Plim le paille-en-queue s’est posé sur une branche, dans le jardin !" },
        { lieu: "Sous le sapin de Noël", indice: "Cherchez au pied de l’arbre qui brille !" }
      ] },
      { id: "c2", objet: "les 4 cartes de formules (dans la même pièce)", suggestions: [
        { lieu: "Dans 4 livres de la bibliothèque", indice: "Les formules dorment entre les pages des livres : ouvrez-les !" },
        { lieu: "Sous 4 coussins du salon", indice: "Soulevez les coussins du salon, un par un." },
        { lieu: "Scotchées sous 4 chaises", indice: "Glissez-vous sous les chaises et levez les yeux !" },
        { lieu: "Dans 4 chaussures de l’entrée", indice: "Cherchez là où dorment les pieds qui se promènent !" }
      ] },
      { id: "c3", objet: "le message de Ti Brume (écrit en miroir)", suggestions: [
        { lieu: "Près du miroir de la salle de bain", indice: "Ti Brume adore la buée : allez voir près du miroir de la salle de bain !" },
        { lieu: "Derrière un rideau", indice: "Une brume se cache volontiers derrière un grand rideau." },
        { lieu: "Dans la boîte à mouchoirs", indice: "Ti Brume est toute douce, comme un mouchoir en papier…" },
        { lieu: "Sur la porte du frigo", indice: "Ti Brume aime le froid : regardez sur la porte du frigo !" }
      ] },
      { id: "c4", objet: "le parchemin secret", suggestions: [
        { lieu: "Sous un lit", indice: "Le parchemin se repose dans le noir, sous un lit." },
        { lieu: "Dans un placard bas", indice: "Ouvrez un placard du bas : il y fait tout sombre." },
        { lieu: "Sous la table, sous une nappe", indice: "Glissez-vous sous la table, là où il fait sombre." },
        { lieu: "Dans une cabane en couverture", indice: "Rampez dans la cabane des magiciens !" }
      ] },
      { id: "c5", objet: "l’œuf du papangue (au bout du chemin d’empreintes)", suggestions: [
        { lieu: "Dans un pot de fleurs du jardin", indice: "Suivez les empreintes jusqu’aux plantes : le nid est tout près !" },
        { lieu: "Dans le panier à linge", indice: "Suivez les empreintes : le nid est tout doux, plein de tissus !" },
        { lieu: "Sur une étagère basse", indice: "Suivez les empreintes, puis regardez sur une étagère, à hauteur de vos yeux." },
        { lieu: "Dans un carton de jouets", indice: "Suivez les empreintes jusqu’au carton des jouets !" }
      ] },
      { id: "c6", objet: "la carte du ciel", suggestions: [
        { lieu: "Collée au plafond d’une cabane ou sous une table", indice: "Les étoiles sont au-dessus de nous : levez les yeux !" },
        { lieu: "Près d’une fenêtre", indice: "Les étoiles aiment les fenêtres : cherchez tout près !" },
        { lieu: "Sous un oreiller", indice: "La nuit, on rêve d’étoiles : regardez sous un oreiller." },
        { lieu: "Sous la couette d’un lit", indice: "Sous la couette, il fait nuit comme dans le ciel : soulevez-la !" }
      ] },
      { id: "c7", objet: "le coffre du Grand Grimoire (fermé par le cadenas)", suggestions: [
        { lieu: "Dans la baignoire vide", indice: "Cherchez là où on fait des bulles… comme une potion !" },
        { lieu: "Sous le lit du Grand Magicien", indice: "Le Grimoire dort sous le lit du Grand Magicien." },
        { lieu: "Dans le coffre à jouets", indice: "Fouillez au fond du coffre… à jouets !" },
        { lieu: "Derrière le canapé", indice: "Ti Brume l’a glissé derrière le grand siège du salon." },
        { lieu: "Dans un placard de l’entrée", indice: "Ouvrez le placard près de la porte d’entrée." }
      ] }
    ],
    preparation: [
      { id: "p1", titre: "La veille : l’eau de lune et le parchemin", texte: "Prépare l’eau de lune (recette sur la fiche n°4) et garde-la au frais. Si tu veux un parchemin ancien, trempe la fiche n°8 dans du thé froid, puis laisse-la sécher à plat toute la nuit.", materiel: ["chou", "the"], imprimable: "recettes" },
      { id: "p2", titre: "Règle le cadenas sur 3-8-4", texte: "Suis la notice du cadenas pour changer son code et choisis 3-8-4. Teste-le deux fois : ouvert, fermé, ouvert.", materiel: ["cadenas"] },
      { id: "p3", titre: "Écris les messages invisibles", texte: "Au stylo invisible, sur le parchemin bien sec : un grand 8 et 8 petites étoiles dans le rond, puis ANSANM et un gros cœur sur la dernière page du Grimoire. Repasse deux fois et vérifie à la lampe, dans un coin sombre. Si toute la feuille brille autant que l’encre, écris sur un papier plus terne (papier recyclé, enveloppe kraft) et colle-le dans le rond.", materiel: ["stylo", "feuilles", "papierterne"], imprimable: "parchemin" },
      { id: "p14", titre: "Les diplômes", texte: "Remplis un diplôme par apprenti, avec son prénom, avant de préparer le coffre : les diplômes vont dedans. Le nom de la maison s’écrit à la fin du jeu, tous ensemble.", materiel: ["feuilles"], imprimable: "diplome" },
      { id: "p4", titre: "Prépare le coffre du Grimoire", texte: "Dans le coffre : la dernière page du Grimoire, les pièces en chocolat, les diplômes remplis à l’étape précédente et un crayon, pour écrire la maison à la fin. Ferme-le avec le cadenas, brouille les molettes, scotche l’étiquette et cache le coffre.", materiel: ["coffre", "cadenas", "chocolat", "scotch", "crayons"], cachette: "c7", imprimable: "grimoire" },
      { id: "p5", titre: "Les lettres d’admission", texte: "Écris le prénom de chaque apprenti sur sa lettre. Plie chaque lettre, colle une gommette étoile ou un vrai cachet de cire. La cire se chauffe à la flamme d’un briquet : fais les cachets la veille, seul(e), loin des enfants, et laisse-les refroidir 5 minutes. Mets les lettres, le carnet du code et une lampe magique dans une grande enveloppe, puis cache-la.", materiel: ["feuilles", "gommettes", "cire", "stylo"], cachette: "c1", imprimable: "lettre" },
      { id: "p6", titre: "Rôles, emblèmes et baguettes", texte: "Découpe les 6 cartes de rôles et les emblèmes des maisons. Décore une baguette par apprenti avec une gommette étoile ; les rubans de couleur se nouent après la répartition.", materiel: ["baguettes", "rubans", "gommettes", "scotch"], imprimable: "roles" },
      { id: "p6b", titre: "Les emblèmes des maisons", texte: "Imprime ou dessine un emblème par apprenti. Garde-les près de la table des potions : chacun reçoit le sien juste après la potion de répartition.", materiel: ["feuilles", "crayons"], imprimable: "emblemes" },
      { id: "p7", titre: "La table des potions", texte: "Dans la cuisine, sur un plateau avec un torchon : un verre d’eau de lune par apprenti, et devant chacun un gobelet opaque avec l’ingrédient secret (citron, bicarbonate dans un peu d’eau, ou eau). Ajoute 3 verres d’eau claire numérotés, les colorants, et la bouteille avec son ballon préparé (fiche n°4 : le petit 3 au feutre permanent).", materiel: ["verres", "gobelets", "citron", "bicarbonate", "vinaigre", "colorants", "ballons", "bouteille", "torchon"], imprimable: "arcenciel" },
      { id: "p8", titre: "Le message de Ti Brume", texte: "Imprime ou recopie le message en miroir, puis cache-le. Pose un miroir de poche à côté, ou laisse les apprentis courir au miroir de la salle de bain.", materiel: ["miroir", "feuilles"], cachette: "c3", imprimable: "miroir" },
      { id: "p9", titre: "Les cartes de formules", texte: "Découpe les 4 cartes et cache-les dans une même pièce, chacune dans sa cachette.", materiel: ["feuilles", "scotch"], cachette: "c2", imprimable: "formules" },
      { id: "p10", titre: "Le parchemin secret", texte: "Cache le parchemin dans un coin un peu sombre. La lampe magique voyage avec les apprentis : elle est dans l’enveloppe des lettres.", materiel: ["stylo"], cachette: "c4", imprimable: "parchemin" },
      { id: "p11", titre: "Le chemin de la tangue et l’œuf du papangue", texte: "Glisse la devinette dans l’œuf du papangue et cache-le. Scotche les 8 empreintes par terre, du salon jusqu’à la cachette de l’œuf.", materiel: ["oeuf", "scotch"], cachette: "c5", imprimable: "empreintes" },
      { id: "p11b", titre: "La devinette des créatures", texte: "Imprime ou recopie la devinette, plie-la et glisse-la dans l’œuf du papangue.", materiel: ["feuilles"], imprimable: "devinette" },
      { id: "p12", titre: "La carte du ciel", texte: "Imprime ou recopie la carte du ciel et cache-la. Laisse un crayon à côté pour relier les étoiles.", materiel: ["feuilles", "crayons"], cachette: "c6", imprimable: "ciel" },
      { id: "p13", titre: "Le sortilège des confettis sauteurs", texte: "Gonfle un deuxième ballon et noue-le : il sert aussi d’étoile filante au troisième cours. Garde les ballons de réserve dans ta poche. Déchire du papier de soie en petits confettis, gros comme un ongle, et pose-les dans une assiette au salon.", materiel: ["ballons", "papiersoie"] },
      { id: "p15", titre: "Prêts pour la cérémonie !", texte: "Pose la tablette dans la pièce de départ, monte le son, garde le scotch, un crayon et les cartes de rôles. Mets un chapeau ou une cape si tu en as : ce soir, tu es le Grand Magicien ! Appelle les apprentis et appuie sur « On joue ! ».", materiel: ["scotch", "crayons", "lumieres"] }
    ],
    imprimables: [
      { id: "lettre", titre: "Lettre d’admission et carnet du code (une par apprenti)", html: lettre, aLaMain: "Sur une feuille, écris « Lettre d’admission à l’École des Petits Magiciens », le prénom de l’apprenti, puis : « Ta mission : retrouver le Grand Grimoire des Étoiles, fermé par un code à 3 chiffres. » Dessine un rond rouge comme un cachet de cire. En bas, dessine 3 cases : un ballon, un parchemin, une étoile." },
      { id: "roles", titre: "Les cartes de rôles", html: roles, aLaMain: "Découpe 6 petites cartes. Écris sur chacune un rôle et son dessin : Lecteur des Étoiles (un livre), Gardien du Grimoire (un carnet), Chercheur (une loupe), Potioniste (une fiole), Porteur de lumière (une lampe), Messager (un oiseau)." },
      { id: "emblemes", titre: "Les emblèmes des trois maisons", html: emblemes, aLaMain: "Dessine 3 boucliers : un rose avec une tangue (petit animal à piquants), un turquoise (bleu-vert) avec un caméléon, un violet avec un oiseau rapace. Écris dessous Maison Tangue, Maison Lendormi, Maison Papangue." },
      { id: "recettes", titre: "Le livre de recettes du Grand Magicien (pour le parent)", html: recettes, aLaMain: "Garde cette fiche sur l’écran ou recopie seulement les quantités : un quart de chou rouge dans de l’eau chaude ; citron = rose, bicarbonate = bleu-vert, eau en bouteille = violet ; jaune + bleu, rouge + jaune, rouge + bleu ; un verre de vinaigre dans la bouteille et 3 cuillères de bicarbonate dans le ballon." },
      { id: "arcenciel", titre: "La potion arc-en-ciel (numéros des verres)", html: arcenciel, aLaMain: "Écris 1, 2 et 3 sur trois petits papiers. Sous le 1, dessine une goutte jaune et une goutte bleue ; sous le 2, une rouge et une jaune ; sous le 3, une rouge et une bleue. Scotche un papier devant chaque verre." },
      { id: "miroir", titre: "Le message de Ti Brume (en miroir)", html: miroir, aLaMain: "Écris au feutre BRAVO LES MARMAY ! LE MOT MAGIQUE EST : LUNE, sur une feuille fine. Retourne la feuille et repasse les lettres par transparence, contre une fenêtre : de ce côté, le message se lit à l’envers. Ajoute une étoile dessinée." },
      { id: "formules", titre: "Les cartes de formules", html: formules, aLaMain: "Découpe 4 cartes. Carte lune avec 1 étoile : « Piton, lagon, zétoil, en route pour le ciel ! ». Carte goutte avec 2 étoiles : « Gouttes de pluie, réveillez la nuit ! ». Carte feu avec 3 étoiles : « Volcan qui gronde, fais le tour du monde ! ». Carte arc-en-ciel avec 4 étoiles : « Toutes les couleurs, venez dans mon cœur ! »." },
      { id: "parchemin", titre: "Le parchemin secret (lampe UV)", html: parchemin, aLaMain: "Sur une feuille vieillie au thé, dessine un grand rond en pointillés. Dedans, au stylo invisible, écris un grand 8 et dessine 8 petites étoiles." },
      { id: "empreintes", titre: "Les empreintes de la tangue", html: empreintes, aLaMain: "Découpe 8 morceaux de papier. Sur chacun, dessine une empreinte : un gros rond marron et 5 petits ronds au-dessus, comme des doigts." },
      { id: "devinette", titre: "La devinette des créatures", html: devinette, aLaMain: "Écris : « Je suis tout blanc, avec deux très longues plumes à la queue. Je vole au-dessus des falaises de La Réunion. Et ce soir, c’est moi qui ai porté vos lettres. Qui suis-je ? » Dessine un oiseau blanc avec deux longues plumes." },
      { id: "ciel", titre: "La carte du ciel (la Croix du Sud)", html: ciel, aLaMain: "Colorie une feuille en bleu foncé ou noir. Dessine 4 grosses étoiles en forme de croix, numérotées 1 (en haut), 2 (en bas), 3 (à gauche), 4 (à droite), et quelques petits points blancs autour." },
      { id: "grimoire", titre: "Étiquette du coffre et dernière page du Grimoire", html: grimoire, aLaMain: "Étiquette : « Grand Grimoire des Étoiles » avec un ballon, un parchemin et une étoile reliés par des flèches. Dernière page : un grand cadre en pointillés ; dedans, au stylo invisible, ANSANM et un gros cœur." },
      { id: "diplome", titre: "Diplôme de Petit Magicien (un par apprenti)", html: diplome, aLaMain: "Sur une belle feuille, dessine 5 étoiles en haut et écris : « Diplôme de Petit Magicien des Étoiles », le prénom de l’apprenti, sa maison, la signature du Grand Magicien et une petite tête de hérisson pour Pépin." }
    ],
    intro: {
      titre: "Une lettre scellée !",
      texte: "Bonzour les marmay ! C’est moi, Pépin. Cette nuit, à Madagascar, je dormais sous un arbre à vanille. Un oiseau blanc à longue queue s’est posé sur mon vélo. C’était Plim, le paille-en-queue ! Il portait une lettre fermée par un cachet de cire. Je suis admis à l’École des Petits Magiciens, cachée dans les nuages du Piton des Neiges. C’est la toute dernière étape de mon voyage, la plus magique ! Mais Ti Brume, une petite brume farceuse, a caché le Grand Grimoire des Étoiles. Ce soir, l’école s’ouvre chez vous, et le Grand Magicien est avec nous. Apprentis, prenez chacun une carte de rôle, et suivez-moi !",
      audio: null
    },
    etapes: [
      { id: "e1", titre: "Les lettres d’admission", visuel: "🕊️", cachette: "c1",
        recit: "Plim le paille-en-queue a déposé une grande enveloppe dans la maison. Dedans, il y a une lettre pour chacun de vous ! Chercheurs, en avant : trouvez l’enveloppe, et ouvrez-la tous ensemble.",
        consigne: "Trouvez l’enveloppe des lettres d’admission.",
        type: "trouve", objet: "l’enveloppe", reponse: "",
        indices: ["{cachette}", "Une lettre d’oiseau arrive souvent là où on dépose le courrier, ou près d’une fenêtre.", "Demandez au Grand Magicien de faire le cri de l’oiseau : plus il crie fort, plus vous êtes près !"],
        bravo: "Vous êtes admis ! Lisez votre prénom sur votre lettre. Le Gardien du Grimoire garde le carnet du code, et le Porteur de lumière garde la lampe magique.",
        savais: "Le savais-tu ? Le paille-en-queue est l’oiseau emblème de La Réunion. Il a deux longues plumes blanches à la queue. Elles ressemblent à des brins de paille : c’est de là que vient son nom !" },
      { id: "e2", titre: "La potion de répartition", visuel: "🎩",
        recit: "À l’École des Petits Magiciens, une potion choisit votre maison ! Allez à la table des potions. Chacun a un verre d’eau de lune, toute violette, et un petit gobelet secret. Versez le gobelet dans votre verre, tous en même temps, et dites : « Potion, potion, montre ma maison ! » Rose, c’est la maison Tangue. Bleu-vert, la maison Lendormi. Violet, la maison Papangue.",
        consigne: "Versez l’ingrédient secret dans l’eau de lune. Quelle couleur ?",
        type: "mj",
        indices: ["Versez doucement, puis regardez bien votre verre : la couleur change tout de suite.", "Rose : maison Tangue. Bleu-vert : maison Lendormi. Violet : maison Papangue.", "Grand Magicien : donne à chacun son emblème et un ruban de sa couleur pour sa baguette, puis valide."],
        bravo: "Bienvenue dans vos maisons ! Accrochez votre emblème et nouez le ruban de votre couleur sur votre baguette.",
        savais: "Le savais-tu ? Le jus de chou rouge est un indicateur de couleur. Il devient rose avec le citron, qui est acide, et bleu-vert avec le bicarbonate. Les chimistes s’en servent comme d’une boussole des couleurs !" },
      { id: "e3", titre: "Cours de potions : l’arc-en-ciel", visuel: "🌈",
        recit: "Premier cours : les potions ! Les Potionistes, au travail : dans le verre 1, deux gouttes de jaune et deux de bleu. Dans le verre 2, du rouge et du jaune. Dans le verre 3, du rouge et du bleu. Tournez avec la cuillère. Quelles couleurs apparaissent ? Tapez-les dans l’ordre des verres.",
        consigne: "Mélangez les gouttes, puis tapez les 3 couleurs, dans l’ordre des verres.",
        type: "couleurs", options: ["rouge", "jaune", "bleu", "vert", "orange", "violet"], reponse: ["vert", "orange", "violet"],
        indices: ["Regardez bien le verre 1 : le jaune et le bleu font une couleur d’herbe.", "Le rouge et le jaune font la couleur d’une mangue mûre. Le rouge et le bleu, la couleur de l’eau de lune.", "Tapez vert, puis orange, puis violet."],
        bravo: "Trois potions réussies ! Vous savez fabriquer de nouvelles couleurs.",
        savais: "Le savais-tu ? Avec seulement trois couleurs, le rouge, le jaune et le bleu, les peintres fabriquent presque toutes les autres. Ce sont les couleurs primaires." },
      { id: "e4", titre: "La potion qui gonfle", visuel: "🎈",
        recit: "Le Grand Magicien a préparé une bouteille un peu spéciale. Un ballon est accroché dessus, tout plat. Dedans, il y a une poudre magique. Comptez tous ensemble jusqu’à trois, et le Grand Magicien redresse le ballon. Regardez bien ! Que se passe-t-il ?",
        consigne: "Comptez jusqu’à trois et regardez le ballon.",
        type: "mj",
        indices: ["Grand Magicien : soulève le ballon pour que toute la poudre tombe dans la bouteille.", "Écoutez : la potion pétille et fait plein de mousse.", "Attendez un peu : le ballon gonfle tout seul ! Gardez-le pour la carte suivante."],
        bravo: "Le ballon a gonflé tout seul ! Regardez-le bien : un petit dessin est devenu grand…",
        savais: "Le savais-tu ? Le vinaigre et le bicarbonate, mélangés, fabriquent un gaz invisible : le gaz carbonique. C’est le même gaz que les bulles des boissons pétillantes. Ici, il remplit le ballon !" },
      { id: "e5", titre: "Le premier chiffre", visuel: "🔢",
        recit: "Sur le ballon, un chiffre a poussé en même temps que le ballon gonflait ! Le Gardien du Grimoire le lit tout haut. Tapez-le ici, puis écrivez-le dans la case du ballon, sur le carnet du code.",
        consigne: "Quel chiffre est écrit sur le ballon ?",
        type: "chiffres", reponse: "3",
        indices: ["Tournez doucement le ballon : le chiffre est sur le côté.", "Il ressemble à un petit oiseau qui vole, ou à deux bosses de chameau.", "C’est le 3 : tapez 3, et écrivez 3 dans la case du ballon."],
        bravo: "Premier chiffre trouvé ! Écrivez 3 dans la case du ballon. Le cours de potions est réussi !",
        savais: "Le savais-tu ? Quand un ballon gonfle, son caoutchouc s’étire dans tous les sens. Un dessin fait dessus grandit avec lui, comme une photo qu’on agrandit." },
      { id: "e6", titre: "Ti Brume s’amuse", visuel: "🌫️", cachette: "c3",
        recit: "Deuxième cours : les sortilèges ! Changez de rôle : passez votre carte à votre voisin de gauche. Oh, Ti Brume la farceuse nous a laissé un message… écrit tout à l’envers ! Trouvez-le, et posez-le devant un miroir. Quel dessin magique apparaît ?",
        consigne: "Trouvez le message, lisez-le dans un miroir et choisissez le dessin.",
        type: "choix", options: ["☀️", "🌙", "⭐", "🌈"], reponse: "🌙",
        indices: ["{cachette}", "Tenez la carte face au miroir : dans le miroir, les lettres se remettent à l’endroit.", "Le mot magique est LUNE : choisissez la lune."],
        bravo: "LUNE ! Bravo, apprentis. Ti Brume adore jouer, et vous êtes plus malins qu’elle !",
        savais: "Le savais-tu ? Le grand peintre Léonard de Vinci écrivait souvent à l’envers dans ses carnets. Pour le lire, il faut un miroir, comme vous !" },
      { id: "e7", titre: "Les cartes de formules", visuel: "✨", cachette: "c2",
        recit: "Quatre formules magiques dorment dans la même pièce. Trouvez les quatre cartes ! Puis rangez-les de 1 étoile à 4 étoiles, et tapez leurs dessins dans cet ordre. Bonus : chaque maison dit une formule tout haut, baguette levée !",
        consigne: "Rangez les formules de 1 à 4 étoiles et tapez leurs dessins.",
        type: "symboles", options: ["🔥", "🌈", "🌙", "💧", "⭐", "🐢"], reponse: ["🌙", "💧", "🔥", "🌈"],
        indices: ["{cachette}", "Comptez les petites étoiles sous chaque dessin : la carte avec une seule étoile commence.", "L’ordre, c’est : la lune, la goutte, le feu, l’arc-en-ciel."],
        bravo: "Les formules sont en ordre ! « Volcan qui gronde, fais le tour du monde ! »",
        savais: "Le savais-tu ? À La Réunion, on dit « zétoil » pour dire « étoile », en créole. Et « marmay », ce sont les enfants !" },
      { id: "e8", titre: "Le sortilège des confettis sauteurs", visuel: "🎊",
        recit: "Un vrai sortilège, maintenant ! Le Grand Magicien vous prête un ballon. Chacun son tour, frottez-le sur vos cheveux en comptant jusqu’à vingt. Puis approchez-le tout doucement, à un doigt des petits papiers… Ils sautent vers le ballon ! Chaque maison réussit le sortilège une fois.",
        consigne: "Frottez le ballon sur vos cheveux, puis approchez-le des petits papiers.",
        type: "mj",
        indices: ["Frottez bien vite, sur des cheveux secs ou sur un pull en laine.", "Approchez le ballon tout près, à un doigt des papiers, et attendez une seconde.", "Essayez aussi au-dessus de la tête d’un ami : ses cheveux se lèvent vers le ballon !"],
        bravo: "Les papiers ont volé ! Le sortilège des confettis sauteurs est réussi.",
        savais: "Le savais-tu ? En frottant le ballon, vous l’avez chargé d’électricité statique. Elle attire les choses très légères. C’est la même électricité que la petite étincelle d’un pull en laine !" },
      { id: "e9", titre: "Le parchemin secret", visuel: "📜", cachette: "c4",
        recit: "Ti Brume a caché un parchemin très ancien. Trouvez-le ! Il a l’air tout vide… mais le Porteur de lumière a une lampe magique. Allez dans un coin sombre et allumez la lampe sur le grand rond. Combien d’étoiles brillent ?",
        consigne: "Allumez la lampe magique sur le parchemin. Quel chiffre brille ?",
        type: "chiffres", reponse: "8",
        indices: ["{cachette}", "La lampe est dans le capuchon du stylo. Éclairez tout près du rond, dans le noir.", "Il brille un grand 8 et 8 étoiles : tapez 8, et écrivez 8 dans la case du parchemin."],
        bravo: "Deuxième chiffre ! Écrivez 8 dans la case du parchemin. Le cours de sortilèges est réussi !",
        savais: "Le savais-tu ? L’encre invisible brille sous la lumière ultraviolette, que nos yeux voient mal. Les abeilles, elles, voient cette lumière. Des dessins secrets sur les fleurs leur montrent où trouver le nectar !" },
      { id: "e10", titre: "Sur les traces de la tangue", visuel: "🐾", cachette: "c5",
        recit: "Troisième cours : les créatures et les étoiles ! Changez encore de rôle. Regardez par terre : une tangue est passée par là ! Suivez ses empreintes, en file indienne et sur la pointe des pieds. Au bout du chemin, le papangue a laissé un œuf mystérieux.",
        consigne: "Suivez les empreintes et trouvez l’œuf du papangue.",
        type: "trouve", objet: "l’œuf du papangue", reponse: "",
        indices: ["{cachette}", "Les empreintes ont cinq doigts : suivez-les une par une, dans le bon sens.", "Le Chercheur passe devant, et les autres comptent les empreintes tout haut, jusqu’à huit."],
        bravo: "L’œuf est trouvé ! Ouvrez-le tout doucement : une devinette est cachée dedans.",
        savais: "Le savais-tu ? La tangue a des piquants, comme Pépin, mais c’est une tout autre famille d’animaux. Elle est arrivée de Madagascar il y a très longtemps, et elle vit aujourd’hui à La Réunion." },
      { id: "e11", titre: "La devinette des créatures", visuel: "🥚",
        recit: "Le Lecteur des Étoiles lit la devinette de l’œuf, tout haut, à toute l’équipe. Réfléchissez ensemble : quelle créature se cache derrière ces mots ?",
        consigne: "Lisez la devinette et choisissez la bonne créature.",
        type: "choix",
        options: [
          { valeur: "papangue", visuel: "🦅", label: "Le papangue" },
          { valeur: "paille", visuel: "🕊️", label: "Le paille-en-queue" },
          { valeur: "lendormi", visuel: "🦎", label: "Le lendormi" },
          { valeur: "tangue", visuel: "🦔", label: "La tangue" }
        ],
        reponse: "paille",
        indices: ["Écoutez bien : la créature a des plumes, donc c’est un oiseau.", "Elle est toute blanche, avec deux très longues plumes à la queue.", "C’est Plim, notre messager : le paille-en-queue !"],
        bravo: "Le paille-en-queue ! Plim est fier de vous.",
        savais: "Le savais-tu ? Le papangue est le seul rapace qui fait son nid à La Réunion. Il vit seulement sur notre île ! Le lendormi, lui, c’est le nom créole du caméléon, qui bouge tout lentement." },
      { id: "e12", titre: "L’étoile filante des maisons", visuel: "🎈",
        recit: "Défi de toutes les maisons ! Le ballon du sortilège des confettis devient une étoile filante. Mettez-vous en rond. Faites voler l’étoile filante de main en main, en la gardant en l’air. Chaque apprenti la touche au moins une fois. Prêts ? Le Grand Magicien lance !",
        consigne: "Gardez le ballon en l’air : chacun le touche une fois !",
        type: "mj",
        indices: ["Tapez le ballon tout doucement, vers le haut, avec le bout des doigts.", "Dites le prénom de l’ami à qui vous envoyez le ballon : c’est plus facile !", "Grand Magicien : si besoin, on recommence, et le ballon peut toucher la tête ou le genou."],
        bravo: "Toutes les maisons ensemble : l’étoile filante a fait le tour du cercle ! Quelle équipe !",
        savais: "Le savais-tu ? Les étoiles filantes sont des petits grains de poussière venus de l’espace. Ils s’allument en traversant l’air, très haut au-dessus de nous." },
      { id: "e13", titre: "La carte du ciel", visuel: "🔭", cachette: "c6",
        recit: "Les petits magiciens savent lire le ciel. Trouvez la carte du ciel ! Reliez l’étoile 1 à l’étoile 2, puis l’étoile 3 à l’étoile 4. Une croix apparaît : c’est la Croix du Sud. Combien de grosses étoiles brillantes forment cette croix ?",
        consigne: "Reliez les étoiles et comptez les grosses étoiles de la croix.",
        type: "chiffres", reponse: "4",
        indices: ["{cachette}", "Tracez deux traits : un de haut en bas, un de gauche à droite.", "La croix a 4 grosses étoiles : tapez 4, et écrivez 4 dans la case de l’étoile."],
        bravo: "Troisième chiffre ! Écrivez 4 dans la case de l’étoile. Le carnet du code est complet !",
        savais: "Le savais-tu ? La Croix du Sud brille dans le ciel de La Réunion, surtout les soirs d’avril à août. Elle montre la direction du sud, comme une boussole dans le ciel !" },
      { id: "e14", titre: "Le coffre du Grand Grimoire", visuel: "📕", cachette: "c7",
        recit: "Le carnet du code est complet ! Le Gardien du Grimoire lit les trois chiffres dans l’ordre : le ballon, le parchemin, l’étoile. Trouvez le coffre du Grand Grimoire, tapez le code ici, puis tournez les molettes du cadenas. Chaque maison tourne une molette !",
        consigne: "Trouvez le coffre et tapez le code du carnet.",
        type: "trouve", objet: "le coffre du Grimoire", reponse: "384",
        indices: ["{cachette}", "Regardez le carnet : d’abord le chiffre du ballon, puis celui du parchemin, puis celui de l’étoile.", "Le code, c’est 3, puis 8, puis 4. Tournez chaque molette, puis tirez doucement."],
        bravo: "Clic ! Le coffre s’ouvre ! Regardez bien dedans : une dernière page vous attend.",
        savais: "Le savais-tu ? Le Piton des Neiges est le plus haut sommet de La Réunion : plus de 3 000 mètres ! Les jours de beau temps, son sommet dépasse les nuages." },
      { id: "e15", titre: "La formule de toutes les maisons", visuel: "🪄",
        recit: "Dans le Grimoire, la dernière page semble vide. Porteur de lumière, allume la lampe magique dessus ! Un mot brille : ANSANM. En créole, ça veut dire « ensemble ». Mettez-vous en rond, toutes les maisons, baguettes levées. Et criez tous ensemble : « Ansanm, ansanm, la magie lé la ! »",
        consigne: "Lisez la dernière page à la lampe et dites la formule tous ensemble !",
        type: "mj",
        indices: ["Éclairez la page dans un coin sombre : le mot et le cœur brillent.", "Répétez la formule doucement une fois, puis tous ensemble, très fort.", "Grand Magicien : éteins la lumière, allume les bâtons lumineux ou la guirlande, puis valide."],
        bravo: "La magie est là ! Ti Brume sort de sa cachette : elle voulait juste devenir votre amie et apprendre avec vous.",
        savais: "Le savais-tu ? Le Grand Grimoire avait raison : la plus grande magie, c’est de réussir ensemble. Chacun de vous a trouvé un morceau du code !" }
    ],
    fin: {
      titre: "Diplômés de l’École des Petits Magiciens !",
      texte: "Bravo, petits magiciens ! Vous avez retrouvé le Grand Grimoire des Étoiles, tous ensemble. Le Grand Magicien va vous remettre vos diplômes. Les pièces d’or du Grimoire sont à partager entre toutes les maisons. Ti Brume, toute contente, est devenue l’amie de l’école. Et voici le dernier tampon de mon passeport, le plus magique de tous ! C’était la dernière étape de mon grand voyage. Et je l’ai vécue avec vous ! Merci, mes amis. Gros bisous tout piquants, votre apprenti magicien, Pépin.",
      tampon: { texte: "MAGIE", couleur: VIOLET, emoji: "🪄" }
    }
  });
})();
