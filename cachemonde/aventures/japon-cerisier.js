/* Aventure 1 — Pépin au Japon : le colis du cerisier
   Niveau 1 (🟢) : tout le matériel est déjà à la maison. Gratuite. */
(function () {
  var ROSE = "#e8738a";

  function fleur(x, y, r) {
    var s = "";
    for (var i = 0; i < 5; i++) {
      var a = (i * 72 - 90) * Math.PI / 180;
      s += '<circle cx="' + (x + r * Math.cos(a)).toFixed(1) + '" cy="' + (y + r * Math.sin(a)).toFixed(1) + '" r="' + (r * 0.78).toFixed(1) + '" fill="#f4a3b6" stroke="#c4546d" stroke-width="2"/>';
    }
    return s + '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.45).toFixed(1) + '" fill="#f6c84c" stroke="#c4546d" stroke-width="1.5"/>';
  }
  function soleil(x, y) {
    var s = "";
    for (var i = 0; i < 8; i++) {
      var a = i * 45 * Math.PI / 180;
      s += '<line x1="' + (x + 34 * Math.cos(a)).toFixed(1) + '" y1="' + (y + 34 * Math.sin(a)).toFixed(1) + '" x2="' + (x + 48 * Math.cos(a)).toFixed(1) + '" y2="' + (y + 48 * Math.sin(a)).toFixed(1) + '" stroke="#e8902a" stroke-width="7" stroke-linecap="round"/>';
    }
    return s + '<circle cx="' + x + '" cy="' + y + '" r="27" fill="#f6c84c" stroke="#e8902a" stroke-width="4"/>';
  }
  function poisson(x, y) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="36" ry="22" fill="#6a9fd4" stroke="#2f5d8a" stroke-width="4"/>' +
      '<path d="M' + (x + 32) + ' ' + y + ' L ' + (x + 58) + ' ' + (y - 20) + ' L ' + (x + 58) + ' ' + (y + 20) + ' Z" fill="#6a9fd4" stroke="#2f5d8a" stroke-width="4" stroke-linejoin="round"/>' +
      '<circle cx="' + (x - 18) + '" cy="' + (y - 5) + '" r="5" fill="#2f3e5c"/>';
  }
  function cadre(num, titre, timbre, corps) {
    return '<div class="ep-carte" style="--c:' + ROSE + '">' +
      '<div class="ep-entete"><span class="ep-num">' + num + '</span><span class="ep-titre">' + titre + '</span><span class="ep-timbre">' + timbre + '</span></div>' +
      '<div class="ep-corps">' + corps + '</div>' +
      '<div class="ep-pied">Carte postale de Pépin · Japon 🇯🇵</div></div>';
  }

  // Carte 1 : trois dessins dans l'ordre
  var carte1 = cadre("1", "Konnichiwa !", "🌸",
    '<p class="ep-texte">Voici le code de ma carte : tape ces 3 dessins, dans l’ordre !</p>' +
    '<svg viewBox="0 0 600 200" class="ep-svg">' +
    '<rect x="20" y="20" width="160" height="150" rx="24" fill="#fff8ec" stroke="#2f3e5c" stroke-width="3"/>' + soleil(100, 95) +
    '<rect x="220" y="20" width="160" height="150" rx="24" fill="#fff8ec" stroke="#2f3e5c" stroke-width="3"/>' + fleur(300, 95, 26) +
    '<rect x="420" y="20" width="160" height="150" rx="24" fill="#fff8ec" stroke="#2f3e5c" stroke-width="3"/>' + poisson(488, 95) +
    '<g font-family="Fredoka, Nunito, sans-serif" font-size="30" font-weight="700" fill="#2f3e5c" text-anchor="middle"><text x="100" y="198">1</text><text x="300" y="198">2</text><text x="500" y="198">3</text></g></svg>');

  // Carte 2 : le mont Fuji et 7 fleurs de cerisier
  var fleurs2 = [[70, 70], [150, 40], [520, 50], [585, 105], [95, 185], [470, 210], [560, 220]];
  var carte2 = cadre("2", "Le mont Fuji", "🗻",
    '<p class="ep-texte">Compte les fleurs roses autour de la montagne !</p>' +
    '<svg viewBox="0 0 660 270" class="ep-svg">' +
    '<path d="M130 250 L 290 70 Q 330 40 370 70 L 530 250 Z" fill="#7d9cc9" stroke="#2f3e5c" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M255 110 L 290 70 Q 330 40 370 70 L 405 110 L 380 100 L 358 118 L 330 98 L 302 118 L 280 100 Z" fill="#ffffff" stroke="#2f3e5c" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M20 252 Q 330 232 640 252" stroke="#81b29a" stroke-width="8" fill="none" stroke-linecap="round"/>' +
    fleurs2.map(function (f) { return fleur(f[0], f[1], 20); }).join("") + '</svg>');

  // Carte 3 : le Shinkansen en 4 morceaux
  var carte3 = cadre("3", "Le train japonais", "🚄",
    '<p class="ep-texte">Assemble le train, puis regarde bien les couleurs des fenêtres !</p>' +
    '<svg viewBox="0 0 680 230" class="ep-svg">' +
    '<path d="M30 150 Q 40 70 150 62 L 650 62 L 650 168 L 40 168 Q 26 162 30 150 Z" fill="#f3f1ea" stroke="#2f3e5c" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M34 140 L 650 140" stroke="#3d6fb0" stroke-width="10"/>' +
    '<path d="M70 98 Q 92 76 135 74 L 135 104 L 70 104 Z" fill="#2f3e5c"/>' +
    '<circle cx="200" cy="102" r="28" fill="#3d7fd9" stroke="#2f3e5c" stroke-width="4"/>' +
    '<circle cx="340" cy="102" r="28" fill="#e04b3c" stroke="#2f3e5c" stroke-width="4"/>' +
    '<circle cx="480" cy="102" r="28" fill="#f4c430" stroke="#2f3e5c" stroke-width="4"/>' +
    '<g font-family="Nunito, sans-serif" font-size="17" font-weight="800" fill="#2f3e5c" text-anchor="middle"><text x="200" y="196">bleu</text><text x="340" y="196">rouge</text><text x="480" y="196">jaune</text></g>' +
    '<g fill="#2f3e5c"><circle cx="120" cy="172" r="9"/><circle cx="250" cy="172" r="9"/><circle cx="430" cy="172" r="9"/><circle cx="600" cy="172" r="9"/></g>' +
    '<path d="M20 214 L 660 214" stroke="#7a4b2a" stroke-width="5"/>' +
    '<g stroke="#2f3e5c" stroke-width="2.5" stroke-dasharray="8 7"><line x1="270" y1="8" x2="270" y2="222"/><line x1="410" y1="8" x2="410" y2="222"/><line x1="550" y1="8" x2="550" y2="222"/></g>' +
    '<g font-size="22"><text x="258" y="22">✂️</text><text x="398" y="22">✂️</text><text x="538" y="22">✂️</text></g></svg>');

  // Carte 4 : plier une tête de chien + carré à découper
  var etapeOri = function (x, n, dessin) {
    return '<g transform="translate(' + x + ',0)"><rect x="0" y="0" width="140" height="150" rx="18" fill="#fff8ec" stroke="#2f3e5c" stroke-width="2.5"/>' +
      '<circle cx="22" cy="22" r="15" fill="' + ROSE + '"/><text x="22" y="29" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="20" font-weight="700" fill="#fff">' + n + '</text>' + dessin + '</g>';
  };
  var carte4 = cadre("4", "Plie un chien en papier", "🐶",
    '<svg viewBox="0 0 640 160" class="ep-svg">' +
    etapeOri(0, 1, '<path d="M30 40 L 115 40 L 72 120 Z" fill="#f2b84b" stroke="#2f3e5c" stroke-width="3" stroke-linejoin="round"/><path d="M30 40 L 115 40" stroke="#2f3e5c" stroke-width="3" stroke-dasharray="6 5"/>') +
    etapeOri(166, 2, '<path d="M45 40 L 100 40 L 72 120 Z" fill="#f2b84b" stroke="#2f3e5c" stroke-width="3" stroke-linejoin="round"/><path d="M45 40 L 22 92 L 52 70 Z M100 40 L 122 92 L 92 70 Z" fill="#c98a3a" stroke="#2f3e5c" stroke-width="3" stroke-linejoin="round"/>') +
    etapeOri(333, 3, '<path d="M45 40 L 100 40 L 84 96 L 60 96 Z" fill="#f2b84b" stroke="#2f3e5c" stroke-width="3" stroke-linejoin="round"/><path d="M45 40 L 22 92 L 52 70 Z M100 40 L 122 92 L 92 70 Z" fill="#c98a3a" stroke="#2f3e5c" stroke-width="3" stroke-linejoin="round"/><path d="M60 96 L 84 96 L 72 80 Z" fill="#e8a24a" stroke="#2f3e5c" stroke-width="2"/>') +
    etapeOri(500, 4, '<path d="M45 40 L 100 40 L 84 96 L 60 96 Z" fill="#f2b84b" stroke="#2f3e5c" stroke-width="3" stroke-linejoin="round"/><path d="M45 40 L 22 92 L 52 70 Z M100 40 L 122 92 L 92 70 Z" fill="#c98a3a" stroke="#2f3e5c" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="62" r="4.5" fill="#2f3e5c"/><circle cx="85" cy="62" r="4.5" fill="#2f3e5c"/><ellipse cx="72" cy="84" rx="7" ry="5" fill="#2f3e5c"/>') +
    '</svg>' +
    '<p class="ep-texte ep-petit">1 : plie le carré en triangle, pointe en bas. 2 : plie les 2 coins du haut vers le bas : ce sont les oreilles. 3 : plie la petite pointe du bas vers le haut. 4 : dessine les yeux et la truffe !</p>') +
    '<div class="ep-decoupe"><div class="ep-carre"><span>Carré à plier ✂️</span></div></div>';

  // Carte 5 : l'ombre du goûter (onigiri)
  var carte5 = cadre("5", "L’ombre du goûter", "🍙",
    '<p class="ep-texte">Voici l’ombre de mon goûter japonais préféré. Lequel est-ce ?</p>' +
    '<svg viewBox="0 0 600 250" class="ep-svg">' +
    '<path d="M300 22 Q 318 22 330 40 L 430 196 Q 440 222 410 226 L 190 226 Q 160 222 170 196 L 270 40 Q 282 22 300 22 Z" fill="#1f2433"/>' +
    '<rect x="245" y="160" width="110" height="66" fill="#3b4256"/>' +
    '<g font-family="Fredoka, Nunito, sans-serif" font-size="64" font-weight="700" fill="' + ROSE + '"><text x="70" y="140">?</text><text x="500" y="110">?</text></g></svg>');

  // Étiquette du colis : le code en points (3 puis 2)
  function points(n) { var s = ""; for (var i = 0; i < n; i++) s += '<span class="ep-point"></span>'; return s; }
  var etiquette = '<div class="ep-carte ep-etiquette" style="--c:' + ROSE + '">' +
    '<div class="ep-entete"><span class="ep-num">🎁</span><span class="ep-titre">Colis de Pépin</span><span class="ep-timbre">🗻</span></div>' +
    '<div class="ep-corps"><p class="ep-texte">Pour le voyageur ou la voyageuse : ______________________</p>' +
    '<p class="ep-texte">Code du colis : compte les points !</p>' +
    '<div class="ep-code"><div class="ep-groupe">' + points(3) + '</div><div class="ep-groupe">' + points(2) + '</div></div>' +
    '<p class="ep-texte ep-petit">Envoyé du Japon, avec un grand sourire. Pépin 🦔🚲</p></div></div>';

  window.AVENTURES = window.AVENTURES || [];
  window.AVENTURES.push({
    id: "japon-cerisier", version: 1,
    titre: "Pépin au Japon : le colis du cerisier",
    surnom: "le voyage au Japon",            // nom court dit par Pépin sur le chemin (« Finissons d’abord … »)
    pays: "Japon", drapeau: "🇯🇵", couleur: ROSE, emoji: "🌸",
    age: "5-8 ans", dureeJeu: "30-40 min", dureePrep: "15 min", joueurs: "1 à 4 enfants",
    niveau: 1, gratuit: true,
    resume: "Pépin le hérisson pédale à travers le Japon et envoie chez toi cinq cartes postales et un colis secret, cachés dans la maison. Compter des fleurs, assembler un train, plier un chien en papier, deviner un goûter : chaque carte est un petit défi. À la fin : un tampon pour le passeport et une surprise !",
    apprentissages: [
      "Dire « bonjour » et « merci » en japonais",
      "Découvrir le mont Fuji, le Shinkansen, l’origami et les onigiris",
      "Compter jusqu’à 7 et reconnaître des formes",
      "Plier un animal en papier",
      "Observer, chercher et suivre une consigne"
    ],
    materiel: [
      { id: "feuilles", nom: "8 feuilles blanches (papier d’imprimante ou de dessin) : 5 cartes, l’étiquette, une feuille pliée pour ranger le puzzle et une de réserve", aAcheter: false, reutilisable: false },
      { id: "crayons", nom: "Crayons de couleur ou feutres : bleu, rouge, jaune, rose, noir, gris, plus un crayon à papier", aAcheter: false, reutilisable: true },
      { id: "boite", nom: "Une petite boîte (à chaussures, à biscuits…)", aAcheter: false, reutilisable: true, recup: "Une boîte à chaussures ou un carton de livraison" },
      { id: "scotch", nom: "Du scotch", aAcheter: false, reutilisable: false },
      { id: "ciseaux", nom: "Une paire de ciseaux (pour le maître du jeu)", aAcheter: false, reutilisable: true },
      { id: "tresor", nom: "Un petit trésor de la maison, au choix (idées ci-dessous)", aAcheter: false, reutilisable: false },
      { id: "tissu", nom: "Un joli tissu ou un foulard pour emballer le trésor façon furoshiki, en option", aAcheter: false, facultatif: true, reutilisable: true },
    { id: "imprimante", nom: "Une imprimante, en option : chaque fiche se recopie aussi à la main", aAcheter: false, facultatif: true, reutilisable: true }
    ],
    tresors: [
      "Un goûter japonais maison : une boulette de riz, ou des fruits coupés en forme de fleurs",
      "Un « bon pour » une histoire de plus ce soir",
      "Un origami plié par le maître du jeu (une grue, un bateau…)",
      "Un petit objet de la maison emballé dans un joli tissu noué, façon furoshiki",
      "Un dessin de Pépin fait par le maître du jeu"
    ],
    conseilCachettes: "Choisis des cachettes à hauteur d’enfant, dans les pièces de vie : c’est plus sûr et plus amusant à fouiller. Garde la cachette la plus maligne pour le colis.",
    cachettes: [
      { id: "c1", objet: "la carte postale n°1 (les 3 dessins)", suggestions: [
        { lieu: "Sous un coussin du canapé", indice: "Cherche là où on s’assoit tout doux, dans le salon." },
        { lieu: "Sous ton oreiller", indice: "Va voir là où ta tête fait dodo !" },
        { lieu: "Dans une chaussure de l’entrée", indice: "Cherche là où dorment les pieds qui se promènent !" },
        { lieu: "Dans le panier à jouets", indice: "Fouille là où les jouets font la sieste." },
        { lieu: "Sous le tapis", indice: "Regarde sous le grand rectangle tout doux, par terre." }
      ] },
      { id: "c2", objet: "la carte postale n°2 (le mont Fuji)", suggestions: [
        { lieu: "Sous ton oreiller", indice: "Va voir là où ta tête fait dodo !" },
        { lieu: "Dans le bac à légumes du frigo", indice: "Va voir là où il fait tout froid, avec les légumes !" },
        { lieu: "Dans la baignoire vide", indice: "Cherche là où on fait des bulles et des plouf !" },
        { lieu: "Scotchée sous une chaise de la cuisine", indice: "Glisse-toi sous une chaise de la cuisine et lève les yeux !" },
        { lieu: "Dans un livre de ta bibliothèque", indice: "Cherche entre les pages, là où vivent les histoires." }
      ] },
      { id: "c3", objet: "les 4 morceaux de la carte n°3 (pliés dans une feuille)", suggestions: [
        { lieu: "Dans le panier à linge", indice: "Fouille là où les habits attendent leur bain !" },
        { lieu: "Derrière un rideau", indice: "Regarde derrière le grand tissu qui cache la fenêtre." },
        { lieu: "Dans un tiroir de ta chambre", indice: "Ouvre un tiroir de ta chambre, tout doucement." },
        { lieu: "Dans une botte ou une chaussure", indice: "Cherche là où dorment les pieds qui se promènent !" },
        { lieu: "Sous le tapis", indice: "Regarde sous le grand rectangle tout doux, par terre." }
      ] },
      { id: "c4", objet: "la carte n°4 et son carré de papier", suggestions: [
        { lieu: "Dans le panier à jouets", indice: "Fouille là où les jouets font la sieste." },
        { lieu: "Derrière un rideau", indice: "Regarde derrière le grand tissu qui cache la fenêtre." },
        { lieu: "Scotchée sous la table du salon", indice: "Glisse-toi sous la table du salon et lève les yeux !" },
        { lieu: "Dans la boîte à goûters", indice: "Cherche là où on range les bonnes choses à grignoter." },
        { lieu: "Sous ton oreiller", indice: "Va voir là où ta tête fait dodo !" }
      ] },
      { id: "c5", objet: "la carte postale n°5 (l’ombre du goûter)", suggestions: [
        { lieu: "Dans le bac à légumes du frigo", indice: "Va voir là où il fait tout froid, avec les légumes !" },
        { lieu: "Dans la corbeille à fruits", indice: "Cherche parmi les pommes et les bananes !" },
        { lieu: "Sous ton assiette, sur la table", indice: "Soulève l’assiette où tu manges !" },
        { lieu: "Dans la boîte à goûters", indice: "Cherche là où on range les bonnes choses à grignoter." },
        { lieu: "Dans le panier à pain", indice: "Va voir là où se repose le pain." }
      ] },
      { id: "c6", objet: "le colis secret (la boîte avec le trésor)", suggestions: [
        { lieu: "Sous ton lit", indice: "Regarde tout en bas, sous l’endroit où tu fais de beaux rêves." },
        { lieu: "Dans la baignoire vide", indice: "Cherche là où on fait des bulles et des plouf !" },
        { lieu: "Derrière la porte de ta chambre", indice: "Va dans ta chambre et regarde derrière la porte." },
        { lieu: "Dans le coffre à jouets", indice: "Fouille au fond du coffre aux trésors… à jouets !" },
        { lieu: "Sous la table de la salle à manger", indice: "Glisse-toi sous la grande table où on mange en famille." }
      ] }
    ],
    preparation: [
      { id: "p1", titre: "Choisis le trésor", texte: "Choisis une surprise dans la liste d’idées et pose-la dans la petite boîte.", materiel: ["boite", "tresor"] },
      { id: "p2", titre: "Prépare la carte n°1", texte: "Imprime-la, ou dessine sur une feuille un soleil, une fleur et un poisson, numérotés 1, 2, 3. Puis cache-la.", materiel: ["feuilles", "crayons"], cachette: "c1", imprimable: "carte1" },
      { id: "p3", titre: "Prépare la carte n°2", texte: "Imprime-la, ou dessine une montagne et 7 fleurs roses tout autour. Puis cache-la.", materiel: ["feuilles", "crayons"], cachette: "c2", imprimable: "carte2" },
      { id: "p4", titre: "Prépare le puzzle du train (carte n°3)", texte: "Découpe la carte de haut en bas, le long des 3 pointillés (prolonge-les sur toute la hauteur de la carte) : tu obtiens 4 morceaux, avec une fenêtre ronde sur chacun des 3 premiers. Glisse-les dans une feuille pliée en deux, puis cache le tout.", materiel: ["feuilles", "crayons", "ciseaux"], cachette: "c3", imprimable: "carte3" },
      { id: "p5", titre: "Prépare l’origami (carte n°4)", texte: "Découpe le carré du bas de la fiche (ou fabrique un carré : plie un coin de la feuille jusqu’au bord d’en face et découpe la bande qui dépasse). Cache la carte et le carré ensemble.", materiel: ["feuilles", "ciseaux"], cachette: "c4", imprimable: "carte4" },
      { id: "p6", titre: "Prépare la carte n°5", texte: "Imprime-la, ou dessine un triangle aux coins arrondis tout colorié en noir. Puis cache-la.", materiel: ["feuilles", "crayons"], cachette: "c5", imprimable: "carte5" },
      { id: "p7", titre: "Ferme et cache le colis", texte: "Ferme la boîte avec du scotch, colle dessus l’étiquette avec ses 3 points puis 2 points, et cache le colis.", materiel: ["boite", "scotch"], cachette: "c6", imprimable: "etiquette" },
      { id: "p8", titre: "Prêts à partir !", texte: "Pose le téléphone ou la tablette dans la pièce de départ, monte le son, garde le scotch à portée de main (pour le train), appelle les voyageurs et appuie sur « On joue ! »." }
    ],
    imprimables: [
      { id: "carte1", titre: "Carte postale n°1 : Konnichiwa !", html: carte1, aLaMain: "Sur une feuille, écris un grand 1. Dessine 3 cases avec, dans l’ordre : un soleil jaune, une fleur rose, un poisson bleu. Numérote-les 1, 2, 3." },
      { id: "carte2", titre: "Carte postale n°2 : le mont Fuji", html: carte2, aLaMain: "Écris un grand 2. Dessine une montagne en triangle avec un chapeau blanc de neige, puis exactement 7 fleurs roses tout autour (des petits ronds suffisent)." },
      { id: "carte3", titre: "Carte postale n°3 : le train japonais (puzzle)", html: carte3, aLaMain: "Écris un grand 3. Dessine un long train couché, le nez pointu à gauche, avec 3 fenêtres rondes : bleue, rouge, jaune (de gauche à droite). Découpe le dessin en 4 morceaux, de haut en bas : un coup de ciseaux entre la bleue et la rouge, un entre la rouge et la jaune, et un juste après la jaune." },
      { id: "carte4", titre: "Carte postale n°4 : plie un chien en papier", html: carte4, aLaMain: "Écris un grand 4. Dessine les 4 étapes : un triangle pointe en bas ; les 2 coins du haut pliés en oreilles ; la pointe du bas pliée vers le haut ; la tête avec les yeux et la truffe. Ajoute un carré de papier (un coin de feuille plié jusqu’au bord d’en face, la bande en trop découpée)." },
      { id: "carte5", titre: "Carte postale n°5 : l’ombre du goûter", html: carte5, aLaMain: "Écris un grand 5. Dessine un grand triangle aux coins arrondis et colorie-le tout en noir, avec une bande grise en bas." },
      { id: "etiquette", titre: "Étiquette du colis secret", html: etiquette, aLaMain: "Sur un morceau de feuille, écris « Colis de Pépin ». Dessine 3 gros points, un espace, puis 2 gros points. Scotche l’étiquette sur la boîte." }
    ],
    intro: {
      titre: "Konnichiwa !",
      texte: "Coucou, c’est moi, Pépin le hérisson ! Après le volcan, nous voilà au Japon, le pays des cerisiers en fleurs. Je t’ai envoyé cinq cartes postales et un colis secret, tous cachés dans ta maison. Chaque carte a un petit défi. Trouve-les une par une : à la fin, le colis sera pour toi ! En route !",
      audio: null
    },
    etapes: [
      { id: "e1", titre: "Konnichiwa !", visuel: "💌", cachette: "c1",
        recit: "Ma première carte postale est cachée dans ta maison. Dessus, il y a trois dessins. Trouve la carte, puis tape les trois dessins dans le même ordre !",
        consigne: "Trouve la carte n°1 et tape ses 3 dessins.",
        type: "symboles", options: ["☀️", "🌸", "🐟", "⭐", "🌙"], reponse: ["☀️", "🌸", "🐟"],
        indices: ["{cachette}", "Sur la carte, regarde les dessins de gauche à droite : le premier brille dans le ciel.", "Le code, c’est : le soleil, puis la fleur, puis le poisson."],
        bravo: "Bravo ! Tu as trouvé ma première carte !",
        savais: "Le savais-tu ? Au Japon, « bonjour » se dit « Konnichiwa ». Et pour se saluer, on penche un peu la tête et le dos en avant. Essaie avec moi : Konnichiwa !" },
      { id: "e2", titre: "Le mont Fuji", visuel: "🗻", cachette: "c2",
        recit: "Me voici devant le mont Fuji, une grande montagne avec un chapeau de neige ! Tout autour, les cerisiers sont en fleurs. Trouve ma deuxième carte et compte les fleurs roses.",
        consigne: "Compte les fleurs roses de la carte n°2.",
        type: "chiffres", reponse: "7",
        indices: ["{cachette}", "Pose ton doigt sur chaque fleur et compte tout haut : un, deux, trois…", "Il y a 7 fleurs : tape le chiffre 7."],
        bravo: "Super ! Tu sais compter comme un vrai voyageur !",
        savais: "Le savais-tu ? Le mont Fuji est la plus haute montagne du Japon. C’est un volcan, tout calme depuis très longtemps, et son sommet est souvent blanc de neige." },
      { id: "e3", titre: "Le train japonais", visuel: "🚄", cachette: "c3",
        recit: "Pour traverser le Japon, je monte avec mon vélo dans le Shinkansen, un train très rapide ! Ma troisième carte est arrivée en quatre morceaux. Trouve-les, assemble le train avec du scotch, puis tape les couleurs des fenêtres, de gauche à droite.",
        consigne: "Assemble le train, puis tape les couleurs des fenêtres.",
        type: "couleurs", options: ["rouge", "jaune", "bleu", "vert"], reponse: ["bleu", "rouge", "jaune"],
        indices: ["{cachette}", "Pose les morceaux bien en ligne, comme un long serpent : le nez pointu du train va tout à gauche.", "Les fenêtres sont : bleu, puis rouge, puis jaune."],
        bravo: "Tchou tchou ! Le train est réparé, bravo !",
        savais: "Le savais-tu ? Le Shinkansen est un train japonais très, très rapide. Avec son long nez arrondi, il file à travers le pays comme une flèche !" },
      { id: "e4", titre: "L’origami", visuel: "🐶", cachette: "c4",
        recit: "Au Japon, on adore plier du papier pour en faire des animaux. Ma quatrième carte t’apprend à plier une tête de chien. Trouve la carte et son carré de papier, puis plie ton chien. Quand il est prêt, montre-le au maître du jeu !",
        consigne: "Plie un chien en papier et montre-le au maître du jeu.",
        type: "mj",
        indices: ["{cachette}", "Commence par plier le carré en deux, pour faire un grand triangle, pointe en bas.", "Demande au maître du jeu de plier avec toi, étape par étape : à deux, c’est encore plus chouette !"],
        bravo: "Ouaf ouaf ! Quel joli chien en papier !",
        savais: "Le savais-tu ? « Origami » est un mot japonais qui veut dire « plier le papier ». Avec une seule feuille, on peut créer des grues, des grenouilles, des fleurs…" },
      { id: "e5", titre: "L’ombre du goûter", visuel: "🍙", cachette: "c5",
        recit: "J’ai un petit creux ! Ma cinquième carte montre l’ombre de mon goûter japonais préféré. Trouve-la, regarde bien sa forme, puis choisis le bon goûter.",
        consigne: "Quel goûter a cette ombre ?",
        type: "choix", options: ["🍌", "🍙", "🍩", "🥕"], reponse: "🍙",
        indices: ["{cachette}", "L’ombre a trois coins tout ronds : c’est un triangle !", "C’est la boulette de riz en triangle, avec sa bande d’algue."],
        bravo: "Miam ! C’est bien un onigiri !",
        savais: "Le savais-tu ? Au Japon, les enfants emportent souvent des onigiris en pique-nique : ce sont des boulettes de riz en forme de triangle, avec une feuille d’algue pour les tenir." },
      { id: "e6", titre: "Le colis secret", visuel: "🎁", cachette: "c6",
        recit: "Tu as trouvé toutes mes cartes, bravo ! Maintenant, cherche mon colis secret. Sur son étiquette, il y a des points : compte-les, ils forment le code du colis.",
        consigne: "Trouve le colis, compte les points et tape le code.",
        type: "trouve", objet: "le colis", reponse: "32",
        indices: ["{cachette}", "Il y a deux groupes de points. Compte le premier groupe, puis le deuxième.", "Le premier groupe a 3 points, le deuxième en a 2 : tape 3, puis 2."],
        bravo: "Le code est le bon ! Tu peux ouvrir le colis !",
        savais: "Le savais-tu ? Au Japon, on emballe souvent les cadeaux dans un joli tissu noué, qu’on appelle un « furoshiki »." }
    ],
    fin: {
      titre: "Arigatō, voyageur !",
      texte: "« Arigatō », ça veut dire « merci » en japonais ! Merci pour ce beau voyage. Ouvre vite le colis : une surprise t’attend. Et voici le tampon du Japon pour ton passeport ! Au printemps, les familles japonaises pique-niquent sous les cerisiers en fleurs : c’est le hanami. Prochain voyage : Madagascar, la grande île voisine de La Réunion, au doux parfum de vanille. Je remonte sur mon vélo… À très vite !",
      tampon: { texte: "JAPON", couleur: ROSE, emoji: "🗻" }
    }
  });
})();
