/* Aventure science 2 — Pépin et le grand tourbillon (le cyclone)
   Collection « science » : Waouh ! → Pourquoi ? → Défi ! → Dans la vraie vie.
   Niveau 1 (🟢) : tout le matériel est déjà à la maison. Gratuite.
   Faits vérifiés : voir aventures/SOURCES-SCIENCE.md (Météo-France, OMM, Géorisques). */
(function () {
  var BLEU = "#3d7fd9";
  var ENCRE = "#2f3e5c";

  // Fiche « carnet d'ingénieur » : dessiner sa case avant de la construire (facultative)
  var carnet = '<div class="ep-carte" style="--c:' + BLEU + '">' +
    '<div class="ep-entete"><span class="ep-num">🌀</span><span class="ep-titre">Mon carnet d’ingénieur</span><span class="ep-timbre">🏠</span></div>' +
    '<div class="ep-corps"><p class="ep-texte">Dessine ta case avant de la construire. Puis note combien de secondes elle a tenu dans le vent !</p>' +
    '<svg viewBox="0 0 600 380" class="ep-svg">' +
    '<rect x="5" y="5" width="380" height="370" rx="24" fill="#ffffff" stroke="' + ENCRE + '" stroke-width="3"/>' +
    '<text x="195" y="44" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="26" fill="' + ENCRE + '" text-anchor="middle">Ma case</text>' +
    [0, 1, 2].map(function (i) {
      var y = 20 + i * 120;
      return '<rect x="405" y="' + y + '" width="190" height="105" rx="20" fill="#e8f4f8" stroke="' + BLEU + '" stroke-width="4"/>' +
        '<text x="500" y="' + (y + 34) + '" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="22" fill="' + ENCRE + '" text-anchor="middle">Essai ' + (i + 1) + '</text>' +
        '<text x="500" y="' + (y + 84) + '" font-family="Fredoka, Nunito, sans-serif" font-size="22" fill="' + ENCRE + '" text-anchor="middle">… secondes</text>';
    }).join("") +
    '</svg></div><div class="ep-pied">Petit scientifique réunionnais · La Réunion 🇷🇪</div></div>';

  window.AVENTURES = window.AVENTURES || [];
  window.AVENTURES.push({
    id: "science-cyclone", version: 1, collection: "science",
    titre: "Pépin et le grand tourbillon",
    surnom: "le grand tourbillon",            // nom court dit par Pépin sur le chemin (« Finissons d’abord … »)
    pays: "La Réunion", drapeau: "🇷🇪", couleur: BLEU, emoji: "🌀",
    age: "5-8 ans", dureeJeu: "30-45 min", dureePrep: "10 min", joueurs: "1 à 4 enfants",
    niveau: 1, gratuit: true,
    resume: "À La Réunion, l’été, il arrive qu’un cyclone passe : un tourbillon de vent et de nuages bien plus grand que l’île entière ! Pépin te montre un tourbillon dans une bouteille d’eau. Tu devines pourquoi il se forme, puis tu construis une petite case qui tient bon sous le vent du sèche-cheveux. À la fin : ton diplôme de petit scientifique.",
    apprentissages: [
      "Observer un tourbillon et comprendre que ce qui tourne part vers les bords",
      "Savoir qu’un cyclone est un énorme tourbillon, avec un œil calme au milieu",
      "Construire une case solide, la tester, l’améliorer, puis mesurer en secondes",
      "Découvrir la saison des cyclones à La Réunion et le record de pluie de l’île"
    ],
    materiel: [
      { id: "bouteille", nom: "Une bouteille en plastique transparente de 1,5 L, avec son bouchon", aAcheter: false, reutilisable: true, recup: "Une bouteille d’eau vide de la maison, rincée" },
      { id: "eau", nom: "De l’eau du robinet", aAcheter: false, reutilisable: false },
      { id: "vaisselle", nom: "Du liquide vaisselle : 1 goutte", aAcheter: false, reutilisable: false },
      { id: "paillettes", nom: "Des paillettes, des confettis ou une pincée de poivre (pour bien voir l’eau tourner)", aAcheter: false, reutilisable: false },
      { id: "colorant", nom: "Du colorant alimentaire bleu, en option", aAcheter: false, facultatif: true, reutilisable: false },
      { id: "papier", nom: "Des feuilles de papier, un crayon et un morceau de carton (une boîte de céréales)", aAcheter: false, reutilisable: false, groupe: "feuilles", recup: "Le carton : une boîte de céréales vide" },
      { id: "scotch", nom: "Du scotch", aAcheter: false, reutilisable: false },
      { id: "pailles", nom: "Des pailles, des cure-dents ou des bâtonnets de glace", aAcheter: false, reutilisable: true },
      { id: "pate", nom: "Un peu de pâte à modeler ou quelques pièces de monnaie (pour lester la case)", aAcheter: false, reutilisable: true },
      { id: "ciseaux", nom: "Des ciseaux (pour le parent)", aAcheter: false, reutilisable: true },
      { id: "sechecheveux", nom: "Un sèche-cheveux réglé sur l’air froid (ou un éventail, ou ton souffle)", aAcheter: false, reutilisable: true },
      { id: "metre", nom: "Un mètre ou une règle pour placer le sèche-cheveux à 50 centimètres, en option", aAcheter: false, facultatif: true, reutilisable: true }
    ],
    securite: "Le sèche-cheveux reste dans les mains du parent, réglé sur l’air froid, loin de l’eau et de l’évier. Le bouchon de la bouteille est bien vissé avant de la faire tourner. Les ciseaux restent dans les mains du parent.",
    tresors: [],
    cachettes: [],
    preparation: [
      { id: "p1", titre: "Prépare la bouteille-tourbillon (4 min)", texte: "Remplis la bouteille d’eau aux trois quarts. Ajoute 1 goutte de liquide vaisselle, des paillettes ou une pincée de poivre, et du colorant si tu en as. Visse le bouchon bien serré. Essaie une fois : fais tourner la bouteille en rond pendant 5 secondes, arrête-toi, et regarde le tourbillon apparaître.", materiel: ["bouteille", "eau", "vaisselle", "paillettes", "colorant"] },
      { id: "p2", titre: "Prépare l’atelier de construction (3 min)", texte: "Sur la table, pose le papier, le carton, le scotch, les pailles et la pâte à modeler. Découpe à l’avance quelques bandes de carton, de la largeur de deux doigts.", materiel: ["papier", "scotch", "pailles", "pate", "ciseaux"], imprimable: "carnet" },
      { id: "p3", titre: "Prépare la soufflerie (2 min)", texte: "Branche le sèche-cheveux sur une prise loin de l’eau et règle-le sur l’air froid. Pose la bouteille-tourbillon dans une autre pièce ou sur l’évier, loin de la soufflerie. Fais un essai à 50 centimètres de la table.", materiel: ["sechecheveux", "metre"] },
      { id: "p4", titre: "Prêts pour l’expérience !", texte: "Pose le téléphone ou la tablette près de la table, monte le son, appelle les petits scientifiques et appuie sur « On joue ! »." }
    ],
    imprimables: [
      { id: "carnet", titre: "Mon carnet d’ingénieur (facultatif)", html: carnet, aLaMain: "Sur une feuille, dessine un grand cadre « Ma case » à gauche. À droite, dessine 3 cases « Essai 1, Essai 2, Essai 3 » pour noter les secondes." }
    ],
    intro: {
      titre: "Le voyage commence !",
      texte: "Coucou, c’est moi, Pépin, le petit hérisson voyageur ! Les grands vents de l’océan m’ont porté jusqu’à La Réunion, chez toi. Ils tournaient comme une immense toupie de nuages : un cyclone ! Pendant un cyclone, tout le monde reste bien à l’abri dans sa maison. Aujourd’hui, tu deviens un petit scientifique ! On va fabriquer un tourbillon dans une bouteille, comprendre comment il marche, et construire une case qui tient bon dans le vent. Prêt ?",
      audio: null
    },
    etapes: [
      { id: "e1", type: "waouh", titre: "Le tourbillon dans la bouteille", visuel: "🌀", animation: "tourbillon",
        recit: "Regarde bien la bouteille. Le grand la fait tourner en rond, très vite, puis s’arrête d’un coup… Oh ! Un tourbillon apparaît au milieu de l’eau, comme un entonnoir ! Les paillettes dansent tout autour.",
        consigne: "Regarde le trou au milieu du tourbillon.",
        materiel: ["bouteille", "eau", "vaisselle", "paillettes"],
        securite: "Le bouchon est bien vissé. Le parent tient la bouteille à deux mains, au-dessus de la table.",
        gestes: [
          "Vérifie que le bouchon est bien vissé.",
          "Tiens la bouteille droite, bouchon en haut, à deux mains.",
          "Fais-la tourner en petits cercles rapides pendant 5 à 10 secondes, comme pour mélanger.",
          "Arrête-toi d’un coup et pose la bouteille : le tourbillon apparaît !",
          "Laisse l’enfant essayer à son tour, assis à table, la bouteille tenue à deux mains."
        ],
        bouton: "🤩 Waouh ! On a vu le tourbillon !",
        indices: ["Si le tourbillon est petit, fais tourner la bouteille un peu plus longtemps et un peu plus vite.", "Astuce : retourne la bouteille, bouchon en bas, et fais-la tourner de la même façon : le tourbillon devient plus grand."],
        bravo: "Quel tourbillon !",
        savais: "Le savais-tu ? Un vrai cyclone est un tourbillon si grand qu’il peut couvrir La Réunion entière, et bien plus encore : de 500 à 1 000 kilomètres de large !" },
      { id: "e2", type: "pourquoi", titre: "Pourquoi un trou au milieu ?", visuel: "🤔",
        recit: "Quand l’eau tourne très vite, un trou se forme au milieu. Ça te fait penser à quoi ? Quand tu tournes très vite sur un manège, ton corps part vers…",
        consigne: "Choisis la bonne image.",
        options: [
          { valeur: "bords", visuel: "🎠", label: "Vers le bord du manège" },
          { valeur: "centre", visuel: "🎯", label: "Vers le milieu" },
          { valeur: "ciel", visuel: "☁️", label: "Vers le ciel" },
          { valeur: "dodo", visuel: "😴", label: "Vers ton lit" }
        ],
        reponse: "bords",
        encouragement: "Bonne idée ! Pense au manège qui tourne vite : tu te sens tiré vers où ? Essaie une autre image !",
        indices: ["Sur un manège, tu tiens bien la barre pour rester assis.", "Quand le manège tourne vite, ton corps est tiré vers l’extérieur.", "C’est l’image du manège : vers le bord !"],
        bravo: "Oui, vers le bord !",
        explication: "Quand l’eau tourne, elle est poussée vers les bords de la bouteille, comme toi sur le manège. Il reste alors un trou au milieu : c’est le tourbillon. Un cyclone, c’est pareil, en géant : le vent et les nuages tournent très fort, et au milieu il y a un rond tout calme. On l’appelle l’œil du cyclone.",
        savais: "Le savais-tu ? Dans l’œil du cyclone, le vent est faible et il pleut très peu. Tout autour, le vent souffle très fort !" },
      { id: "e3", type: "defi", titre: "La case qui tient bon", visuel: "🏠", animation: "case",
        recit: "Maintenant, à toi d’être ingénieur ! Construis une petite case en papier, en carton et en pailles. Puis le grand fait souffler le vent du sèche-cheveux en air froid. Ta case va-t-elle rester debout, avec son toit ?",
        consigne: "Construis ta case, puis on la teste au vent pendant 10 secondes.",
        materiel: ["papier", "scotch", "pailles", "pate", "sechecheveux"],
        critere: "La case reste debout et garde son toit pendant 10 secondes de vent, avec le sèche-cheveux à 50 centimètres.",
        plusFacile: "Le parent souffle avec sa bouche ou avec un éventail, et 5 secondes suffisent.",
        plusDur: "20 secondes de vent, avec le sèche-cheveux à 25 centimètres de la case.",
        mesure: { type: "chrono", label: "Combien de secondes ta case a tenu ?", unite: "secondes", max: 60 },
        indices: ["Une case large et basse tient mieux qu’une tour haute et fine.", "Colle bien le bas de ta case sur la table avec du scotch, ou pose de la pâte à modeler dans les coins.", "Attache le toit avec du scotch des deux côtés, et fais-le bien plat."],
        bravo: "Ta case a tenu bon !",
        explication: "Ta case tient parce qu’elle est bien attachée au sol, que son toit est bien fixé et qu’elle est large en bas. À La Réunion, on construit les maisons pour résister au vent des cyclones : bien ancrées dans le sol, avec un toit solidement attaché.",
        savais: "Le savais-tu ? Les ingénieurs testent eux aussi leurs maquettes avec de gros ventilateurs, dans des tunnels à vent. Toi, tu as fait la même chose !" },
      { id: "e4", type: "vraievie", titre: "Les cyclones de La Réunion", visuel: "🛰️", animation: "cyclone",
        recit: "Les cyclones naissent au-dessus d’une mer très chaude. Près de La Réunion, ils arrivent surtout en été, de novembre à avril. Chez nous, dans le sud de la Terre, ils tournent toujours dans le même sens que les aiguilles d’une montre. Les météorologues de Météo-France les suivent grâce aux satellites, et préviennent tout le monde pour que chacun se prépare à la maison.",
        consigne: "Écoute l’histoire, puis appuie sur le gros bouton.",
        bouton: "🌴 Je m’en souviendrai !",
        bravo: "Tu connais les cyclones !",
        savais: "Le savais-tu ? En 1966, pendant le cyclone Denise, il est tombé à La Réunion 1 825 millimètres de pluie en un seul jour. C’est le record du monde ! Si toute cette pluie restait au sol, l’eau monterait aussi haut qu’un grand adulte !" }
    ],
    fin: {
      titre: "Bravo, petit météorologue !",
      texte: "Tu as fait un tourbillon, compris l’œil du cyclone et construit une case qui tient bon dans le vent. Tu mérites ton diplôme de petit scientifique, et voici ton premier tampon ! Pendant un cyclone, on reste bien à l’abri à la maison, et on écoute les conseils de Météo-France. Maintenant que le vent est calme, je vais voir le grand volcan de La Réunion. Papa te dira quand on repart : à très vite !",
      tampon: { texte: "CYCLONE", couleur: BLEU, emoji: "🌀" }
    }
  });
})();
