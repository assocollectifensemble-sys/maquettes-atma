/* Aventure 2 — Pépin à Madagascar : le secret de la vanille
   Niveau 2 (🟡) : deux petits achats (cadenas à code 3 chiffres + stylo à encre invisible avec lampe UV). Gratuite.
   Conventions reprises de japon-cerisier.js :
   - symboles / couleurs : reponse = tableau ordonné de valeurs prises dans options ;
   - chiffres : reponse = chaîne de chiffres (ici un chiffre par étape, puis le code complet) ;
   - choix : options = tableau d'emojis, reponse = la VALEUR choisie (pas l'index) ;
   - trouve : objet + reponse = code inscrit/obtenu (ici le code du cadenas, 476) ;
   - mj : validation par le maître du jeu.
   Code du cadenas : 4 (makis) · 7 (caméléon à la lampe UV) · 6 (baobabs) → 476. */
(function () {
  var ORANGE = "#e07a3f";
  var ENCRE = "#2f3e5c";

  function maki(x, y) {
    var queue = "";
    for (var i = 0; i < 9; i++) {
      var a = (200 - i * 26) * Math.PI / 180;
      var cx = x + 30 + 26 * Math.cos(a) + i * 1.5, cy = y - 10 - i * 7 + 14 * Math.sin(a);
      queue += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="7" fill="' + (i % 2 ? "#ffffff" : "#2f3e5c") + '" stroke="#2f3e5c" stroke-width="1.5"/>';
    }
    return queue +
      '<ellipse cx="' + x + '" cy="' + (y + 18) + '" rx="20" ry="26" fill="#a7a9ac" stroke="' + ENCRE + '" stroke-width="3"/>' +
      '<circle cx="' + x + '" cy="' + (y - 16) + '" r="18" fill="#ffffff" stroke="' + ENCRE + '" stroke-width="3"/>' +
      '<path d="M' + (x - 16) + ' ' + (y - 28) + ' L ' + (x - 22) + ' ' + (y - 40) + ' L ' + (x - 8) + ' ' + (y - 32) + ' Z M' + (x + 16) + ' ' + (y - 28) + ' L ' + (x + 22) + ' ' + (y - 40) + ' L ' + (x + 8) + ' ' + (y - 32) + ' Z" fill="#a7a9ac" stroke="' + ENCRE + '" stroke-width="2"/>' +
      '<circle cx="' + (x - 7) + '" cy="' + (y - 18) + '" r="6" fill="' + ENCRE + '"/><circle cx="' + (x + 7) + '" cy="' + (y - 18) + '" r="6" fill="' + ENCRE + '"/>' +
      '<circle cx="' + (x - 7) + '" cy="' + (y - 18) + '" r="2.5" fill="#f6c84c"/><circle cx="' + (x + 7) + '" cy="' + (y - 18) + '" r="2.5" fill="#f6c84c"/>' +
      '<circle cx="' + x + '" cy="' + (y - 8) + '" r="3" fill="' + ENCRE + '"/>';
  }
  function grenouille(x, y) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="22" ry="16" fill="#6cbf6a" stroke="' + ENCRE + '" stroke-width="3"/>' +
      '<circle cx="' + (x - 10) + '" cy="' + (y - 14) + '" r="7" fill="#ffffff" stroke="' + ENCRE + '" stroke-width="2"/><circle cx="' + (x + 10) + '" cy="' + (y - 14) + '" r="7" fill="#ffffff" stroke="' + ENCRE + '" stroke-width="2"/>' +
      '<circle cx="' + (x - 10) + '" cy="' + (y - 14) + '" r="3" fill="' + ENCRE + '"/><circle cx="' + (x + 10) + '" cy="' + (y - 14) + '" r="3" fill="' + ENCRE + '"/>' +
      '<path d="M' + (x - 9) + ' ' + (y + 2) + ' Q ' + x + ' ' + (y + 8) + ' ' + (x + 9) + ' ' + (y + 2) + '" stroke="' + ENCRE + '" stroke-width="2" fill="none"/>';
  }
  function papillon(x, y) {
    return '<path d="M' + x + ' ' + y + ' L ' + (x - 24) + ' ' + (y - 20) + ' L ' + (x - 20) + ' ' + (y + 18) + ' Z M' + x + ' ' + y + ' L ' + (x + 24) + ' ' + (y - 20) + ' L ' + (x + 20) + ' ' + (y + 18) + ' Z" fill="#6a9fd4" stroke="' + ENCRE + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<line x1="' + x + '" y1="' + (y - 14) + '" x2="' + x + '" y2="' + (y + 14) + '" stroke="' + ENCRE + '" stroke-width="4" stroke-linecap="round"/>';
  }
  function baobab(x, y) {
    return '<path d="M' + (x - 18) + ' ' + y + ' Q ' + (x - 24) + ' ' + (y - 50) + ' ' + (x - 11) + ' ' + (y - 100) + ' L ' + (x + 11) + ' ' + (y - 100) + ' Q ' + (x + 24) + ' ' + (y - 50) + ' ' + (x + 18) + ' ' + y + ' Z" fill="#b5764a" stroke="' + ENCRE + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M' + (x - 8) + ' ' + (y - 100) + ' L ' + (x - 26) + ' ' + (y - 118) + ' M' + x + ' ' + (y - 100) + ' L ' + x + ' ' + (y - 124) + ' M' + (x + 8) + ' ' + (y - 100) + ' L ' + (x + 26) + ' ' + (y - 118) + '" stroke="' + ENCRE + '" stroke-width="4" stroke-linecap="round"/>' +
      '<ellipse cx="' + x + '" cy="' + (y - 122) + '" rx="34" ry="10" fill="#6cbf6a" stroke="' + ENCRE + '" stroke-width="2.5"/>';
  }
  function cameleon(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<circle cx="-78" cy="26" r="22" fill="none" stroke="#3aa56b" stroke-width="12"/>' +
      '<path d="M-60 10 Q -10 -50 60 -18 L 95 2 L 60 24 Q 0 40 -60 22 Z" fill="#6cbf6a" stroke="' + ENCRE + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="62" cy="-6" r="11" fill="#f6c84c" stroke="' + ENCRE + '" stroke-width="3"/><circle cx="64" cy="-6" r="4" fill="' + ENCRE + '"/>' +
      '<path d="M-30 26 L -38 52 M -6 30 L -2 56 M 24 28 L 18 54 M 46 22 L 52 50" stroke="' + ENCRE + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M-40 -6 Q -20 -30 10 -30" stroke="#f2b84b" stroke-width="5" fill="none" stroke-linecap="round"/></g>';
  }
  function cadre(num, titre, timbre, corps) {
    return '<div class="ep-carte" style="--c:' + ORANGE + '">' +
      '<div class="ep-entete"><span class="ep-num">' + num + '</span><span class="ep-titre">' + titre + '</span><span class="ep-timbre">' + timbre + '</span></div>' +
      '<div class="ep-corps">' + corps + '</div>' +
      '<div class="ep-pied">Carte postale de Pépin · Madagascar 🇲🇬</div></div>';
  }
  var police = 'font-family="Fredoka, Nunito, sans-serif" font-weight="700" fill="' + ENCRE + '" text-anchor="middle"';

  // Carte 1 : les 3 amis du voyage, dans l'ordre + le carnet du code
  var case1 = function (x, dessin, n, em) {
    return '<rect x="' + x + '" y="20" width="170" height="160" rx="24" fill="#fff8ec" stroke="' + ENCRE + '" stroke-width="3"/>' + dessin +
      '<text x="' + (x + 85) + '" y="212" ' + police + ' font-size="28">' + n + ' ' + em + '</text>';
  };
  var carte1 = cadre("1", "Salama !", "🐒",
    '<p class="ep-texte">Voici mes 3 amis de Madagascar. Tape-les dans l’ordre !</p>' +
    '<svg viewBox="0 0 600 230" class="ep-svg">' +
    case1(15, maki(100, 110), "1", "🐒") +
    case1(215, cameleon(305, 95, 0.8), "2", "🦎") +
    case1(415, baobab(500, 168), "3", "🌳") + '</svg>' +
    '<p class="ep-texte">Mon carnet du code : écris un chiffre dans chaque case.</p>' +
    '<svg viewBox="0 0 600 150" class="ep-svg">' +
    [0, 1, 2].map(function (i) {
      var x = 40 + i * 190;
      return '<rect x="' + x + '" y="10" width="140" height="130" rx="20" fill="#ffffff" stroke="' + ORANGE + '" stroke-width="5"/>' +
        '<text x="' + (x + 30) + '" y="46" font-size="30" text-anchor="middle">' + ["🐒", "🦎", "🌳"][i] + '</text>';
    }).join("") + '</svg>');

  // Carte 2 : la forêt des makis (4 makis, 3 grenouilles, 2 papillons)
  var carte2 = cadre("2", "La forêt des makis", "🌿",
    '<p class="ep-texte">Compte les makis, les lémuriens à la queue rayée !</p>' +
    '<svg viewBox="0 0 660 300" class="ep-svg">' +
    '<rect x="5" y="5" width="650" height="290" rx="26" fill="#e9f5e1" stroke="' + ENCRE + '" stroke-width="3"/>' +
    '<path d="M5 250 Q 330 220 655 250 L 655 295 L 5 295 Z" fill="#b9dca5"/>' +
    maki(90, 120) + maki(300, 90) + maki(470, 160) + maki(572, 80) +
    grenouille(200, 250) + grenouille(380, 260) + grenouille(560, 255) +
    papillon(200, 60) + papillon(420, 50) + '</svg>');

  // Carte 3 : le caméléon et son rond magique (le 7 est écrit à l'encre invisible par le MJ)
  var carte3 = cadre("3", "Le caméléon magique", "🦎",
    '<p class="ep-texte">Va dans un coin un peu sombre et allume la lampe magique sur le grand rond !</p>' +
    '<svg viewBox="0 0 660 280" class="ep-svg">' + cameleon(200, 150, 1.6) +
    '<circle cx="520" cy="140" r="110" fill="#ffffff" stroke="' + ORANGE + '" stroke-width="5" stroke-dasharray="14 10"/>' +
    '<text x="520" y="272" ' + police + ' font-size="20">🔦 lampe magique ici</text></svg>');

  // Carte 4 : l'allée des baobabs en 4 morceaux (2 + 1 + 2 + 1 baobabs)
  var carte4 = cadre("4", "L’allée des baobabs", "🌅",
    '<p class="ep-texte">Assemble le paysage, puis compte les baobabs !</p>' +
    '<svg viewBox="0 0 660 260" class="ep-svg">' +
    '<rect x="5" y="5" width="650" height="250" rx="20" fill="#fbd7a6" stroke="' + ENCRE + '" stroke-width="3"/>' +
    '<circle cx="330" cy="190" r="60" fill="#f6a04d"/>' +
    '<path d="M5 205 L 655 205 L 655 255 L 5 255 Z" fill="#d9a066"/>' +
    '<path d="M5 228 L 655 228" stroke="#f3e2c3" stroke-width="10" stroke-dasharray="26 16"/>' +
    [60, 140, 260, 370, 450, 590].map(function (x) { return baobab(x, 210); }).join("") +
    '<g stroke="' + ENCRE + '" stroke-width="2.5" stroke-dasharray="8 7"><line x1="205" y1="8" x2="205" y2="252"/><line x1="315" y1="8" x2="315" y2="252"/><line x1="520" y1="8" x2="520" y2="252"/></g>' +
    '<g font-size="22"><text x="193" y="26">✂️</text><text x="303" y="26">✂️</text><text x="508" y="26">✂️</text></g></svg>');

  // Étiquette du coffre
  var etiquette = '<div class="ep-carte ep-etiquette" style="--c:' + ORANGE + '">' +
    '<div class="ep-entete"><span class="ep-num">🔒</span><span class="ep-titre">Coffre de Pépin</span><span class="ep-timbre">🇲🇬</span></div>' +
    '<div class="ep-corps"><p class="ep-texte">Pour le voyageur ou la voyageuse : ______________________</p>' +
    '<p class="ep-texte">Le code du cadenas : 🐒 puis 🦎 puis 🌳</p>' +
    '<p class="ep-texte ep-petit">Regarde ton carnet du code ! Pépin 🦔🚲</p></div></div>';

  // Carte 5 : la carte finale, avec un message secret à l'encre invisible (cœur + MISAOTRA)
  var carte5 = cadre("5", "Le secret de la vanille", "🌼",
    '<p class="ep-texte">Un message secret t’attend dans le rond. Allume la lampe magique !</p>' +
    '<svg viewBox="0 0 660 260" class="ep-svg">' +
    '<circle cx="330" cy="125" r="115" fill="#ffffff" stroke="' + ORANGE + '" stroke-width="5" stroke-dasharray="14 10"/>' +
    '<g transform="translate(70,70)"><path d="M0 0 Q 40 -30 70 10" stroke="#5b3a1f" stroke-width="8" fill="none" stroke-linecap="round"/>' +
    '<circle cx="0" cy="-6" r="16" fill="#f3e6a1" stroke="' + ENCRE + '" stroke-width="2.5"/><circle cx="0" cy="-6" r="6" fill="#f6c84c"/></g>' +
    '<text x="590" y="240" ' + police + ' font-size="20">🔦</text></svg>');

  window.AVENTURES = window.AVENTURES || [];
  window.AVENTURES.push({
    id: "madagascar-vanille", version: 1,
    titre: "Pépin à Madagascar : le secret de la vanille",
    surnom: "le voyage à Madagascar",            // nom court dit par Pépin sur le chemin (« Finissons d’abord … »)
    pays: "Madagascar", drapeau: "🇲🇬", couleur: ORANGE, emoji: "🦎",
    age: "5-8 ans", dureeJeu: "30-40 min", dureePrep: "15-20 min", joueurs: "1 à 4 enfants",
    niveau: 2, gratuit: true,
    resume: "Pépin le hérisson pédale à Madagascar, la grande île voisine de La Réunion. Il a caché dans la maison un coffre fermé par un cadenas à code ! Pour l’ouvrir, compte les makis, fais briller le caméléon avec la lampe magique, reconstruis l’allée des baobabs… et danse comme un lémurien. À la fin : le secret de la vanille, un tampon pour le passeport et une surprise !",
    apprentissages: [
      "Dire « bonjour » (salama) et « merci » (misaotra) en malgache",
      "Découvrir les makis, les caméléons, les baobabs et la vanille",
      "Compter jusqu’à 7 et garder des chiffres dans l’ordre pour faire un code",
      "Écrire et lire un message secret à l’encre invisible",
      "Assembler un puzzle en papier et ouvrir un vrai cadenas"
    ],
    materiel: [
      { id: "cadenas", nom: "Un cadenas à code à 3 chiffres (petit modèle, 20 mm)", aAcheter: true, prix: "5,99 €", ou: "Bureau Vallée La Réunion (Saint-Denis, Saint-Paul, Saint-Pierre…), rayon bagagerie des hypermarchés, ou Amazon", reutilisable: true, reutiliseDans: ["ecole-magie"] },
      { id: "stylo", nom: "Un stylo à encre invisible avec lampe UV (la « lampe magique »)", aAcheter: true, prix: "3,99 €", ou: "Bureau Vallée La Réunion (stylo Legami « Magic Pen »), papeteries, Cultura, ou Amazon", reutilisable: true, reutiliseDans: ["ecole-magie"] },
      { id: "coffre", nom: "Un « coffre » qui se ferme au cadenas : une trousse ou un petit sac à fermeture éclair à deux curseurs (les deux tirettes se rejoignent : l’anse du cadenas passe dans les deux)", aAcheter: false, reutilisable: true, reutiliseDans: ["ecole-magie"] },
      { id: "feuilles", nom: "8 feuilles blanches (papier d’imprimante ou de dessin) : 5 cartes, l’étiquette, une feuille pliée pour ranger le puzzle et une de réserve", aAcheter: false, reutilisable: false },
      { id: "crayons", nom: "Crayons de couleur ou feutres : vert, gris, marron, orange, noir, bleu, plus un crayon à papier pour le carnet du code", aAcheter: false, reutilisable: true },
      { id: "scotch", nom: "Du scotch", aAcheter: false, reutilisable: false },
      { id: "ciseaux", nom: "Une paire de ciseaux (pour le maître du jeu)", aAcheter: false, reutilisable: true },
      { id: "tresor", nom: "Un petit trésor de la maison, au choix (idées ci-dessous)", aAcheter: false, reutilisable: false },
      { id: "papierterne", nom: "Un morceau de papier recyclé, de kraft ou une enveloppe brune, avec un bâton de colle : la solution de secours si votre papier blanc brille sous la lampe UV (testez la veille)", aAcheter: false, facultatif: true, reutilisable: false, reutiliseDans: ["ecole-magie"], recup: "Une enveloppe kraft reçue par la poste" },
    { id: "imprimante", nom: "Une imprimante, en option : chaque fiche se recopie aussi à la main", aAcheter: false, facultatif: true, reutilisable: true }
    ],
    tresors: [
      "Un goûter à la vanille : un yaourt ou une crème vanille, des crêpes, un riz au lait",
      "Une gousse de vanille à sentir (si vous en avez à la maison), avec la carte de Pépin",
      "Un « bon pour » une soirée dessin-animé ou une histoire de plus ce soir",
      "Un petit objet de la maison emballé dans un joli tissu",
      "Un dessin de caméléon ou de maki fait par le maître du jeu"
    ],
    conseilCachettes: "Choisis des cachettes à hauteur d’enfant, dans les pièces de vie : c’est plus sûr et plus amusant à fouiller. Pour le caméléon et la carte finale, prévois un coin un peu sombre : la lampe magique brille mieux dans la pénombre.",
    cachettes: [
      { id: "c1", objet: "la carte postale n°1 et le stylo magique", suggestions: [
        { lieu: "Sous un coussin du canapé", indice: "Cherche là où on s’assoit tout doux, dans le salon." },
        { lieu: "Sous ton oreiller", indice: "Va voir là où ta tête fait dodo !" },
        { lieu: "Dans la boîte aux lettres de la maison", indice: "Les cartes postales arrivent dans la boîte aux lettres… va voir !" },
        { lieu: "Dans le panier à jouets", indice: "Fouille là où les jouets font la sieste." },
        { lieu: "Sur le paillasson de l’entrée", indice: "Va voir devant la porte d’entrée, là où on s’essuie les pieds." }
      ] },
      { id: "c2", objet: "la carte postale n°2 (la forêt des makis)", suggestions: [
        { lieu: "Dans une plante verte ou à côté", indice: "Les makis vivent dans les arbres : cherche près d’une plante de la maison !" },
        { lieu: "Dans la corbeille à fruits", indice: "Les makis adorent les fruits : cherche parmi les fruits !" },
        { lieu: "Derrière un rideau", indice: "Regarde derrière le grand tissu qui cache la fenêtre." },
        { lieu: "Dans un livre de ta bibliothèque", indice: "Cherche entre les pages, là où vivent les histoires." },
        { lieu: "Scotchée sous une chaise de la cuisine", indice: "Glisse-toi sous une chaise de la cuisine et lève les yeux !" }
      ] },
      { id: "c3", objet: "la carte n°3 (le caméléon magique)", suggestions: [
        { lieu: "Sous ton lit", indice: "Le caméléon aime les coins tout sombres : regarde sous ton lit !" },
        { lieu: "Dans un placard bas", indice: "Ouvre un placard du bas : le caméléon s’y cache dans l’ombre." },
        { lieu: "Sous la table, sous une nappe", indice: "Glisse-toi sous la table, là où il fait tout sombre." },
        { lieu: "Dans la salle de bain, lumière éteinte", indice: "Va dans la pièce des bulles et du bain, et cherche bien." },
        { lieu: "Dans une cabane en couverture", indice: "Rampe dans la cabane : le caméléon t’y attend !" }
      ] },
      { id: "c4", objet: "les 4 morceaux de la carte n°4 (dans une feuille pliée)", suggestions: [
        { lieu: "Dans le panier à linge", indice: "Fouille là où les habits attendent leur bain !" },
        { lieu: "Dans une chaussure de l’entrée", indice: "Cherche là où dorment les pieds qui se promènent !" },
        { lieu: "Dans un tiroir de ta chambre", indice: "Ouvre un tiroir de ta chambre, tout doucement." },
        { lieu: "Sous le tapis", indice: "Regarde sous le grand rectangle tout doux, par terre." },
        { lieu: "Dans le bac à légumes du frigo", indice: "Va voir là où il fait tout froid, avec les légumes !" }
      ] },
      { id: "c5", objet: "le coffre de Pépin (fermé par le cadenas)", suggestions: [
        { lieu: "Dans la baignoire vide", indice: "Cherche là où on fait des bulles et des plouf !" },
        { lieu: "Derrière la porte de ta chambre", indice: "Va dans ta chambre et regarde derrière la porte." },
        { lieu: "Dans le coffre à jouets", indice: "Fouille au fond du coffre… à jouets !" },
        { lieu: "Dans ton cartable", indice: "Regarde dans le sac que tu portes pour aller à l’école." },
        { lieu: "Sous la table de la salle à manger", indice: "Glisse-toi sous la grande table où on mange en famille." }
      ] }
    ],
    preparation: [
      { id: "p1", titre: "Règle le cadenas sur 4-7-6", texte: "Suis la notice du cadenas pour changer son code et choisis 4-7-6. Teste-le deux fois : ouvert, fermé, ouvert. Laisse-le ouvert pour l’étape du coffre.", materiel: ["cadenas"] },
      { id: "p3", titre: "Écris le message secret de la carte n°5", texte: "Avec la pointe invisible du stylo, dessine dans le grand rond un gros cœur, puis écris MISAOTRA dessous. Appuie bien et repasse deux fois. Vérifie avec la lampe du capuchon, dans un coin sombre : ça brille ! Si toute la feuille brille autant que l’encre, écris sur un papier plus terne (papier recyclé, enveloppe kraft) et colle-le dans le rond. Laisse sécher une minute avant de la ranger dans le coffre.", materiel: ["stylo", "feuilles", "papierterne"], imprimable: "carte5" },
      { id: "p2", titre: "Prépare le coffre (après le message secret)", texte: "Glisse dans la trousse le trésor et la carte n°5. Ferme la fermeture éclair, passe l’anse du cadenas dans les deux tirettes, ferme le cadenas d’un clic, puis brouille les molettes. Scotche l’étiquette dessus et cache le coffre.", materiel: ["coffre", "tresor", "cadenas", "scotch"], cachette: "c5", imprimable: "etiquette" },
      { id: "p4", titre: "Écris le chiffre secret du caméléon", texte: "Sur la carte n°3, écris à l’encre invisible un grand 7 dans le rond, et dessine 7 petits points autour. Vérifie à la lampe dans un coin sombre, puis cache la carte. Garde le stylo pour l’étape suivante.", materiel: ["stylo", "feuilles"], cachette: "c3", imprimable: "carte3" },
      { id: "p5", titre: "Prépare la carte n°1", texte: "Imprime-la ou recopie-la, puis cache-la avec le stylo magique : les enfants en auront besoin plus tard.", materiel: ["feuilles", "crayons", "stylo"], cachette: "c1", imprimable: "carte1" },
      { id: "p6", titre: "Prépare la forêt des makis (carte n°2)", texte: "Imprime-la ou dessine 4 makis, 3 grenouilles et 2 papillons. Puis cache-la.", materiel: ["feuilles", "crayons"], cachette: "c2", imprimable: "carte2" },
      { id: "p7", titre: "Prépare le puzzle des baobabs (carte n°4)", texte: "Découpe la carte de haut en bas, le long des 3 pointillés (prolonge-les sur toute la hauteur de la carte) : tu obtiens 4 morceaux, avec 2, 1, 2 et 1 baobabs. Glisse-les dans une feuille pliée en deux, puis cache le tout.", materiel: ["feuilles", "ciseaux"], cachette: "c4", imprimable: "carte4" },
      { id: "p8", titre: "Prêts à partir !", texte: "Pose le téléphone ou la tablette dans la pièce de départ, monte le son, garde le scotch et un crayon à portée de main (pour le puzzle et le carnet du code), appelle les voyageurs et appuie sur « On joue ! »." }
    ],
    imprimables: [
      { id: "carte1", titre: "Carte postale n°1 : Salama ! (et le carnet du code)", html: carte1, aLaMain: "Sur une feuille, écris un grand 1. Dessine 3 cases avec, dans l’ordre : un maki (un petit singe gris à la queue rayée noir et blanc), un caméléon vert, un baobab (un gros tronc en forme de bouteille avec un petit chapeau de feuilles). Numérote-les 1, 2, 3. En bas, dessine 3 grandes cases vides avec un petit maki, un petit caméléon et un petit baobab dans le coin : c’est le carnet du code." },
      { id: "carte2", titre: "Carte postale n°2 : la forêt des makis", html: carte2, aLaMain: "Écris un grand 2. Dessine une forêt avec exactement 4 makis (rond gris, gros yeux, queue rayée noir et blanc), 3 grenouilles vertes et 2 papillons bleus." },
      { id: "carte3", titre: "Carte postale n°3 : le caméléon magique", html: carte3, aLaMain: "Écris un grand 3. Dessine un caméléon vert avec sa queue enroulée, et à côté un grand rond vide. Dans le rond, écris à l’encre invisible un grand 7 et 7 petits points." },
      { id: "carte4", titre: "Carte postale n°4 : l’allée des baobabs (puzzle)", html: carte4, aLaMain: "Écris un grand 4. Dessine un coucher de soleil orange, une route, et 6 baobabs bien espacés. Découpe le dessin en 4 bandes, entre les arbres (2 arbres, puis 1, puis 2, puis 1)." },
      { id: "carte5", titre: "Carte postale n°5 : le secret de la vanille", html: carte5, aLaMain: "Écris un grand 5 et « Le secret de la vanille ». Dessine un grand rond vide. Dedans, à l’encre invisible : un gros cœur et le mot MISAOTRA." },
      { id: "etiquette", titre: "Étiquette du coffre", html: etiquette, aLaMain: "Sur un morceau de feuille, écris « Coffre de Pépin ». Dessine un petit maki, puis un caméléon, puis un baobab, avec une flèche entre chaque. Scotche l’étiquette sur le coffre." }
    ],
    intro: {
      titre: "Salama !",
      texte: "Salama ! Ça veut dire « bonjour » à Madagascar. C’est moi, Pépin le hérisson ! Après le Japon, j’ai traversé la mer avec mon vélo jusqu’à Madagascar, la grande île toute proche de La Réunion. Ici vivent des lémuriens, des caméléons et des arbres géants. Je t’ai caché un coffre fermé par un cadenas. Pour l’ouvrir, il te faut 3 chiffres secrets : mes amis vont te les donner. En route !",
      audio: null
    },
    etapes: [
      { id: "e1", titre: "Salama !", visuel: "💌", cachette: "c1",
        recit: "Ma première carte postale est cachée dans ta maison, avec un stylo magique. Sur la carte, il y a mes trois amis de Madagascar. Trouve-la, puis tape mes trois amis dans le même ordre !",
        consigne: "Trouve la carte n°1 et tape ses 3 dessins.",
        type: "symboles", options: ["🐒", "🦎", "🌳", "🐸", "🦋"], reponse: ["🐒", "🦎", "🌳"],
        indices: ["{cachette}", "Regarde les dessins de gauche à droite : le premier a une longue queue rayée.", "Le code, c’est : le maki, puis le caméléon, puis le baobab."],
        bravo: "Bravo ! Garde bien la carte : en bas, c’est ton carnet du code. Et le stylo magique aussi !",
        savais: "Le savais-tu ? Madagascar est une très grande île, juste à côté de La Réunion. C’est la quatrième plus grande île du monde !" },
      { id: "e2", titre: "La forêt des makis", visuel: "🐒", cachette: "c2",
        recit: "Dans la forêt, je rencontre des makis, des lémuriens à la longue queue rayée noir et blanc. Trouve ma deuxième carte et compte les makis. Attention, des grenouilles et des papillons jouent à cache-cache avec eux !",
        consigne: "Compte les makis de la carte n°2.",
        type: "chiffres", reponse: "4",
        indices: ["{cachette}", "Pose ton doigt sur chaque maki, celui avec la queue rayée, et compte tout haut.", "Il y a 4 makis : tape 4, et écris 4 dans la case du maki de ton carnet."],
        bravo: "Super ! Écris vite 4 dans la case du maki, sur ton carnet du code !",
        savais: "Le savais-tu ? Tous les lémuriens viennent de Madagascar : c’est leur île à eux ! Le matin, les makis s’assoient au soleil, les bras ouverts, pour se réchauffer." },
      { id: "e3", titre: "La danse du propithèque", visuel: "💃",
        recit: "Oh, regarde ! Voici un propithèque, un lémurien tout blanc. Quand il marche par terre, il saute de côté sur ses deux pattes, comme s’il dansait ! Debout ! Saute de côté comme lui, dix fois, en levant les bras. Puis montre ta danse au maître du jeu.",
        consigne: "Saute de côté 10 fois, les bras en l’air !",
        type: "mj",
        indices: ["Mets-toi de profil, les bras en l’air, et saute sur le côté avec les deux pieds.", "Compte tes sauts tout haut, avec le maître du jeu : un, deux, trois… jusqu’à dix.", "Danse avec le maître du jeu : à deux, c’est encore plus drôle !"],
        bravo: "Quelle danse ! Tu sautes comme un vrai propithèque !",
        savais: "Le savais-tu ? Dans les arbres, les propithèques font des bonds immenses, de près de dix mètres. Et par terre, ils avancent en sautillant de côté : on dirait une danse !" },
      { id: "e4", titre: "Le caméléon magique", visuel: "🦎", cachette: "c3",
        recit: "Un caméléon se cache dans ta maison ! Trouve ma troisième carte. À côté du caméléon, il y a un grand rond tout blanc. Va dans un coin un peu sombre et allume la lampe du stylo magique sur le rond : un chiffre secret va apparaître !",
        consigne: "Allume la lampe magique sur le rond. Quel chiffre brille ?",
        type: "chiffres", reponse: "7",
        indices: ["{cachette}", "Retourne le stylo : la lampe est dans le capuchon. Appuie dessus et éclaire tout près du rond, dans un coin sombre.", "Le chiffre qui brille, c’est 7 : tape 7, et écris 7 dans la case du caméléon."],
        bravo: "Magique ! Écris 7 dans la case du caméléon, sur ton carnet du code !",
        savais: "Le savais-tu ? Environ la moitié des caméléons du monde vivent à Madagascar. Et chez certains, de petites bosses sur la tête brillent en bleu sous une lampe UV, comme ton message secret !" },
      { id: "e5", titre: "L’allée des baobabs", visuel: "🌳", cachette: "c4",
        recit: "Le soir, je pédale sur une route bordée d’arbres géants : les baobabs ! Ma quatrième carte est arrivée en quatre morceaux. Trouve-les, assemble le paysage avec du scotch, puis compte les baobabs.",
        consigne: "Assemble le puzzle, puis compte les baobabs.",
        type: "chiffres", reponse: "6",
        indices: ["{cachette}", "Pose les morceaux bien en ligne : le soleil orange va au milieu, et la route en bas reste bien droite.", "Il y a 6 baobabs : tape 6, et écris 6 dans la case du baobab."],
        bravo: "Bravo ! Écris 6 dans la case du baobab : ton carnet du code est complet !",
        savais: "Le savais-tu ? Le baobab garde de l’eau dans son gros tronc, comme une gourde géante. La plupart des sortes de baobabs du monde poussent seulement à Madagascar !" },
      { id: "e6", titre: "Le coffre de Pépin", visuel: "🔒", cachette: "c5",
        recit: "Ton carnet du code est complet ! Maintenant, cherche mon coffre fermé par le cadenas. Lis les trois chiffres de ton carnet, dans l’ordre : le maki, le caméléon, le baobab. Tape-les ici, puis tourne les molettes du cadenas pour l’ouvrir !",
        consigne: "Trouve le coffre et tape le code de ton carnet.",
        type: "trouve", objet: "le coffre", reponse: "476",
        indices: ["{cachette}", "Regarde ton carnet : le chiffre du maki d’abord, puis celui du caméléon, puis celui du baobab.", "Le code, c’est 4, puis 7, puis 6. Tourne chaque molette du cadenas, puis tire doucement."],
        bravo: "Clic ! Le cadenas s’ouvre ! Regarde vite dans le coffre !",
        savais: "Le savais-tu ? À Madagascar, on joue de la valiha : un instrument fait d’un long tube de bambou, avec des cordes tout autour." },
      { id: "e7", titre: "Le secret de la vanille", visuel: "🌼",
        recit: "Dans le coffre, il y a ma dernière carte, avec une fleur de vanille. Elle cache un message secret ! Allume la lampe magique sur le grand rond. Quel dessin apparaît ?",
        consigne: "Allume la lampe magique. Quel dessin brille ?",
        type: "choix", options: ["⭐", "❤️", "🌙", "🌸"], reponse: "❤️",
        indices: ["Va dans un coin un peu sombre et éclaire le rond tout près, avec la lampe du capuchon.", "Le dessin qui brille, on le fait avec ses deux mains quand on aime très fort.", "C’est un cœur : choisis le cœur."],
        bravo: "Un cœur ! Et dessous, c’est écrit MISAOTRA !",
        savais: "Le savais-tu ? Madagascar est le pays qui produit le plus de vanille au monde. Et c’est à La Réunion, en 1841, qu’un garçon de 12 ans, Edmond Albius, a trouvé comment aider la fleur de vanille à donner ses gousses, avec un petit bâton !" }
    ],
    fin: {
      titre: "Misaotra, voyageur !",
      texte: "« Misaotra », ça veut dire « merci » en malgache ! Merci pour ce beau voyage. Le trésor du coffre est pour toi. Et voici le tampon de Madagascar pour ton passeport ! La vanille, elle, a voyagé de Madagascar et de La Réunion jusqu’aux gâteaux du monde entier. Et mon voyage continue : de nouvelles aventures arrivent bientôt. Papa te dira quand elles sont prêtes. À très vite, grand voyageur !",
      tampon: { texte: "MADAGASCAR", couleur: ORANGE, emoji: "🦎" }
    }
  });
})();
