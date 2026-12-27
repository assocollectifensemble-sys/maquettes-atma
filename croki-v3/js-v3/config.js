/* ============================================================
   CONFIG.JS — Croki v3 : tout le contenu de l'aventure
   ============================================================
   Principe v3 : une idée par écran, lisible par un parent en marchant.
   Une étape = CARTE → QUESTION → DÉFI, puis la récompense se range
   toute seule pendant que la carte suivante arrive.

   Gardé des versions précédentes :
   - 7 étapes dans l'ordre du plan numéroté 1 → 7, bonnes réponses, mot PARADIS ;
   - l'enfant appuie lui-même sur « Je suis arrivé(e) ! » devant le panneau ;
   - voix = fichiers enregistrés assets/audio/voix/<clé>.mp3 listés dans
     CONFIG.voix (bouton masqué tant que la clé est absente de la liste) ;
   - Croki tutoie « Super Marmaille », français + touches de créole ;
   - MESSAGE SECRET en gras (**…**) dans les accroches, lu dans l'ordre :
     « Combien il y a de trous dans le mini golf ? »
   Faits animaliers : tous repris de la v2, simplement raccourcis.
   ============================================================ */

const CONFIG = {
  versionComplete: true,
  version: "crokiv3-1",
  // Même collecteur et mêmes champs que la v28 et la v2 ; seul « version » change.
  // hote : seul nom de domaine qui envoie des statistiques.
  stats: { url: "https://app.croc-parc.re/stats/collect.php", version: "v3", hote: "app.croc-parc.re" },
  parc: { nom: "Croc Parc", lieu: "Étang-Salé, La Réunion" },
  motCible: "PARADIS",

  // Voix enregistrées présentes dans assets/audio/voix/ (ex. "accueil").
  voix: [],

  textes: {
    accueil: "Moin lé Croki ! Aide-moi à préparer ma fête surprise : 7 panneaux, 7 défis, 7 lettres.",
    choixJoueurs: "Vous jouez à combien ?",
    enigme: "L'endroit où l'on est heureux, entouré de ceux qu'on aime… Range tes 7 lettres !",
    motTrouve: "Nou lé arrivé ! Grâce à toi, tous mes amis sont là pour la fête !",
    photoFete: "Tout le monde se serre dans le cadre… et grand sourire !",
    diplome: "Te voilà officiellement Super Marmaille de Croc Parc !",
    secretBonus: "Lis mon message secret avec ta famille !",
    finale: "Merci du fond du cœur ! Retrouve-moi aux jeux gonflables."
  },

  // Mots du message secret, dans l'ordre des étapes (= les **…** des accroches)
  secret: ["Combien", "il y a", "de", "trous", "dans le", "mini", "golf"],

  roles: {
    grand: { nom: "Le Grand" },
    petit: { nom: "Le Petit" }
  },

  /* pos : position du numéro sur le plan, en % (largeur, hauteur) */
  stages: [
    {
      id: "crocos", num: 1, lettre: "P", pos: [40.2, 74.8], vueX: 52, // vueX : cadre le mini-plan à droite de la légende
      nom: "Bassin des Crocodiles", court: "Crocodiles", emoji: "🐊",
      couleur: "#0f7466",
      accessoire: "Paillettes", accessoireEmoji: "🎊",
      crokiImage: "croki-reflechit-pilier",
      accroche: "**Combien** de secrets cache mon cousin ? Regarde son panneau !",
      question: {
        texte: "Quel est le super-pouvoir du crocodile du Nil ?",
        options: ["Il peut voler sur de courtes distances 🦅", "Il peut rester près d'une heure sous l'eau en retenant son souffle 🫧", "Il change de couleur comme un caméléon 🦎", "Il peut courir aussi vite qu'une gazelle 🐆"],
        bonne: 1,
        fait: "Presque une heure sous l'eau : quel champion d'apnée !"
      },
      defi: {
        type: "oeil", capteur: "camera",
        titre: "L'œil du croco",
        role: { tient: "grand", geste: "petit", texteGeste: "montre le croco" },
        consigne: "Cadre le croco et clic-clac !",
        consigneTouch: "Touche les 3 paires d'yeux !",
        bravo: "Clic-clac, dans le sac !"
      }
    },
    {
      id: "paon", num: 2, lettre: "A", pos: [71.8, 90.0],
      nom: "Clairière des Paons", court: "Paons", emoji: "🦚",
      couleur: "#5b3fa0",
      accessoire: "Assiettes", accessoireEmoji: "🍽️",
      crokiImage: "croki-appuye-malin",
      accroche: "Dans sa traîne, **il y a** des centaines de plumes ! Et son secret ?",
      question: {
        texte: "Quel est le super-pouvoir du paon ?",
        options: ["Il peut sauter à plus de 1m70 de haut 🦵", "Il peut nager sous l'eau comme un poisson 🐟", "Il change la couleur de ses plumes selon la météo 🌦️", "Il peut voler à plus de 200 km/h 🚀"],
        bonne: 0,
        fait: "Plus d'1m70 d'un seul bond, pour rejoindre les branches !"
      },
      defi: {
        type: "roue", capteur: "mouvement",
        titre: "Fais la roue !",
        role: { tient: "petit", geste: "grand", texteGeste: "compte avec lui" },
        consigne: "Penche le téléphone à gauche, à droite !",
        consigneTouch: "Glisse ton doigt à gauche, à droite !",
        compte: "Combien d'yeux sur ma roue ?",
        bravo: "Quelle roue magnifique !"
      }
    },
    {
      id: "makis", num: 3, lettre: "R", pos: [75.4, 74.6],
      nom: "Île des Makis Catta", court: "Makis catta", emoji: "🐒",
      couleur: "#94590c",
      accessoire: "Rubans", accessoireEmoji: "🎀",
      crokiImage: "croki-duo-pense",
      accroche: "Leur queue est pleine **de** rayures ! Cherche leur photo sur le panneau.",
      question: {
        texte: "Comment s'appelle le dernier maki catta né au CrocParc en 2020 ?",
        options: ["Scarlette", "Bijou", "Nala", "Praline"],
        bonne: 0,
        fait: "Scarlette ! Et chez les makis, la cheffe est une femelle."
      },
      defi: {
        type: "beatbox", capteur: "toucher",
        titre: "Le beatbox du maki",
        role: { tient: "petit", geste: "grand", texteGeste: "fait boum, tchak, tss" },
        consigne: "Écoute… puis rejoue le rythme !",
        pose: "Bras ouverts, ventre au soleil, comme le maki !",
        bravo: "Wouah, quel groove !"
      }
    },
    {
      id: "inseparables", num: 4, lettre: "A", pos: [76.3, 58.8],
      nom: "Volière des Inséparables", court: "Inséparables", emoji: "🦜",
      couleur: "#b8325a",
      accessoire: "Ananas", accessoireEmoji: "🍍",
      crokiImage: "croki-salut-4pattes",
      accroche: "Regarde aussi dans les **trous** des nids ! Un oiseau vu = un toucher.",
      question: {
        texte: "Combien d'inséparables en tout dans la volière : les VERTS 💚 + les BLEUS 💙 ?",
        options: ["Moins de 10", "Entre 10 et 19", "Entre 20 et 29", "30 ou plus"],
        bonne: 1,
        compteur: true, // aide au comptage : un toucher par oiseau, total affiché
        indices: [
          "Presque ! Regarde dans les nids : d'autres oiseaux s'y cachent.",
          "Compte d'abord les verts 💚, puis les bleus 💙, et additionne !"
        ],
        indiceTrop: "Oh là, c'est beaucoup ! Chaque oiseau compte une seule fois.",
        fait: "19 en tout ! Les inséparables forment des couples pour la vie."
      },
      defi: {
        type: "jumelles", capteur: "camera",
        titre: "Les jumelles",
        role: { tient: "grand", geste: "petit", texteGeste: "compte à voix haute" },
        consigne: "Un oiseau vu = un toucher !",
        consigneTouch: "Touche 3 verts et 3 bleus !",
        bravo: "Super coup d'œil !"
      }
    },
    {
      id: "oies", num: 5, lettre: "D", pos: [80.9, 50.6],
      nom: "Mare aux Oies", court: "Oies", emoji: "🪿",
      couleur: "#17658f",
      accessoire: "Diadèmes", accessoireEmoji: "👑",
      crokiImage: "croki-court",
      accroche: "Ça cacarde **dans le** coin ! Que raconte leur panneau ?",
      question: {
        texte: "Jusqu'à quel âge peut vivre une oie ?",
        options: ["10 ans", "20 ans", "40 ans", "80 ans"],
        bonne: 2,
        fait: "Jusqu'à 40 ans, lontan sa !"
      },
      defi: {
        type: "cacardage", capteur: "micro",
        titre: "Le grand cacardage",
        role: { tient: "grand", geste: "petit", texteGeste: "crie « Couac ! »" },
        consigne: "Criez « Couac ! » pour faire décoller l'oie !",
        consigneTouch: "Tapote vite pour faire décoller l'oie !",
        bravo: "Décollage réussi !"
      }
    },
    {
      id: "chevres", num: 6, lettre: "I", pos: [72.4, 40.0],
      nom: "Oasis des Chèvres", court: "Chèvres", emoji: "🐐",
      couleur: "#855719",
      accessoire: "Illuminations", accessoireEmoji: "✨",
      crokiImage: "croki-court",
      accroche: "Toutes **mini** à côté de moi, mais quel appétit !",
      question: {
        texte: "Combien d'estomacs possède une chèvre ?",
        options: ["1 seul estomac", "2 estomacs", "3 estomacs", "4 estomacs"],
        bonne: 3,
        indices: ["Presque ! Un indice : elle en a autant que de pattes."],
        fait: "4 estomacs, pour digérer même l'herbe la plus coriace !"
      },
      defi: {
        type: "seau", capteur: "mouvement",
        titre: "Secoue le seau",
        role: { tient: "petit", geste: "grand", texteGeste: "l'aide à trier" },
        consigne: "Secoue le téléphone pour servir le repas !",
        consigneTouch: "Tapote le seau pour servir le repas !",
        tri: "Pour les chèvres ou pour les humains ?",
        bravo: "Miam, les chèvres se régalent !"
      }
    },
    {
      id: "iguane", num: 7, lettre: "S", pos: [30.7, 33.1],
      nom: "Rocher de l'Iguane Vert", court: "Iguane vert", emoji: "🦎",
      couleur: "#22713f",
      accessoire: "Serpentins", accessoireEmoji: "🎉",
      crokiImage: "croki-salut-4pattes",
      accroche: "Il adore se dorer du côté du **golf** ! Dernier secret avant la fête.",
      question: {
        texte: "Combien d'œufs maximum une iguane peut-elle pondre par portée ?",
        options: ["10 œufs", "25 œufs", "60 œufs", "5 œufs"],
        bonne: 2,
        fait: "Assiz aou : jusqu'à 60 œufs d'un coup !"
      },
      defi: {
        type: "chasseVert", capteur: "camera",
        titre: "Chasse au vert",
        role: { tient: "grand", geste: "petit", texteGeste: "montre du vert" },
        consigne: "Vise une feuille bien verte !",
        consigneTouch: "Touche les 3 bébés iguanes cachés !",
        bravo: "Tu as l'œil d'un iguane !"
      }
    }
  ]
};
