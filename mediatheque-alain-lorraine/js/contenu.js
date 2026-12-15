/* ============================================================
   CONTENU.JS — « Le Souvenir caché » · bibliothèque intercommunale Alain Lorraine (BIAL)
   Faits sourcés (consultés le 15/12/2026) :
   - Portail lecture publique CINOR, page d'accueil de la BIAL :
     quartier de la Source, 2 niveaux, 460 m², plus de 32 028 livres (documentaires,
     romans, BD, adultes et jeune public), salle aménagée pour les contes et animations,
     salle d'étude-atelier, ouverte du mardi au samedi, 1 allée des Pierres de Lune.
   - nuitsdelalecture.fr / centrenationaldulivre.fr : 11e édition, du 20 au 24 janvier 2027, thème « L'enfance ».
   - Agenda en ligne (unidivers.fr, fiches décembre 2026) : Bébés lecteurs, Contes,
     Kafé kozé à la BIAL.
   Tout le reste (plan, cotes, albums, conte, phrases créoles) = exemple, à co-écrire.
   ============================================================ */
window.CONTENU = {
  slug: "mediatheque-alain-lorraine",
  lieu: "Bibliothèque Alain Lorraine",
  commune: "La Source, Saint-Denis",
  titre: "Le Souvenir caché",
  perso: "Ti Zistwar",

  projet: {
    pour: "Proposition pour la bibliothèque intercommunale Alain Lorraine",
    titre: "Le Souvenir caché",
    sous: "Une enquête-lecture à jouer sur téléphone, dans vos rayons. Les familles aident Ti Zistwar, petit gardien des histoires, à retrouver un souvenir d'enfance glissé entre les pages.",
    puces: [
      ["🌙", "Prête pour les Nuits de la lecture, du 20 au 24 janvier 2027, thème « L'enfance »"],
      ["📱", "Un QR code à l'accueil, et l'aventure s'ouvre dans le navigateur, même hors connexion"],
      ["📚", "Les albums, la salle des contes et l'atelier deviennent des énigmes"],
      ["🗣️", "En français, avec la voix et les mots créoles de Ti Zistwar"]
    ],
    idee: [
      "La famille scanne le QR code à l'accueil : Ti Zistwar apparaît et raconte que son plus beau souvenir d'enfance s'est envolé en quatre éclats, cachés dans la bibliothèque.",
      "À chaque espace, une énigme à résoudre en observant pour de vrai : la cote d'un album, un conte à écouter dans la salle des contes, un mot à l'étage, un dessin à l'atelier.",
      "Chaque éclat retrouvé redonne une couleur au souvenir. À la fin, l'enfant reçoit sa carte-souvenir à son prénom, à montrer et à partager."
    ],
    apports: [
      ["👨‍👩‍👧", "Des familles qui viennent jusqu'à La Source", "Les enfants guident leurs parents d'un rayon à l'autre : la visite devient un moment partagé, du rayon albums à la salle des contes."],
      ["📖", "Votre fonds jeunesse et créole mis en lumière", "Chaque étape s'appuie sur un livre de vos rayons : l'album de l'énigme est à portée de main, prêt à être emprunté."],
      ["🏫", "Une animation pour les classes et les vacances", "Le même parcours sert toute l'année : accueils de classes, mercredis, vacances scolaires."],
      ["🎭", "La salle des contes au cœur du jeu", "L'étape du conte se joue sur les coussins, et s'accorde avec vos rendez-vous contes du mercredi."],
      ["📶", "Elle tourne hors connexion", "Une fois ouverte, l'aventure fonctionne sur le téléphone, à l'étage comme au fond de la salle."],
      ["💌", "Un souvenir qui voyage", "La carte-souvenir au prénom de l'enfant se montre, se photographie et se partage : elle porte le nom de la bibliothèque."]
    ],
    ndl: {
      titre: "Un programme prêt pour les Nuits de la lecture 2027",
      texte: "Du mercredi 20 au dimanche 24 janvier 2027, sur le thème national « L'enfance » : une enquête qui parle de souvenirs d'enfance, à vivre en famille.",
      points: [
        ["Soirée d'ouverture", "Ti Zistwar en chair et en os dans la salle des contes : conte, jonglage et beatbox, puis départ de l'enquête."],
        ["Les 5 jours", "L'enquête est en libre accès aux heures d'ouverture : chaque famille joue à son rythme, en 20 minutes environ."],
        ["Soirée de clôture", "Remise des cartes-souvenirs et lecture à voix haute des souvenirs écrits par les enfants à l'atelier."]
      ],
      note: "Exemple de programme, à construire avec votre équipe selon vos horaires et vos autres rendez-vous."
    },
    parcours: [
      ["L'étagère des albums", "Espace jeunesse : remettre les albums dans l'ordre des cotes", true],
      ["Le conte de la salle des contes", "Un conte créole à écouter, l'objet du souvenir à retrouver", true],
      ["Le mot de l'étage", "Documentaires : un mot secret caché dans les cotes", false],
      ["L'atelier des souvenirs", "Salle d'étude-atelier : chaque enfant dessine son propre souvenir", false]
    ],
    classe: {
      titre: "Version classe : 20 minutes avec l'enseignant",
      texte: "Le même parcours, en version resserrée pour vos accueils de classes (cycles 2 et 3).",
      points: [
        "Des équipes de 4 ou 5 élèves, une tablette ou un téléphone par équipe, l'enseignant en maître du jeu",
        "Un parcours de 20 minutes, puis un temps de lecture à voix haute dans la salle des contes",
        "Une fiche enseignant (avant, pendant, après) et des énigmes adaptées par niveau, à co-construire avec vos bibliothécaires"
      ]
    },
    jonathan: "Je suis Jonathan Bou, artiste de spectacle à La Réunion (jonglage, danse, beatbox) et développeur : je conçois et je code ces aventures. Pour les soirées fortes, je viens en personnage : Ti Zistwar sort des livres, accueille les familles dans la salle des contes et lance l'enquête en musique.",
    livres: [
      ["« Ti kar zarlor – Souvnans lanfans »", "fonnkèr, album jeunesse 2025", "la-reunion-des-livres.re"],
      ["« Zistwar lé o La Rényon »", "Orphie Jeunesse, 2025", "la-reunion-des-livres.re"],
      ["Les albums bilingues créole-français", "Zébulo Éditions", "zebuloeditions.com"]
    ],
    verifies: [
      ["Bibliothèque intercommunale dans le quartier de la Source, à Saint-Denis : 2 niveaux, 460 m², plus de 32 028 livres (documentaires, romans, BD) pour les adultes et le jeune public", "portail lecture publique CINOR"],
      ["Une salle aménagée pour les contes et les animations, et une salle d'étude-atelier", "portail lecture publique CINOR"],
      ["Ouverte du mardi au samedi, 1 allée des Pierres de Lune", "portail lecture publique CINOR et cinor.re"],
      ["Rendez-vous déjà au programme : Bébés lecteurs, Contes, Kafé kozé", "agenda en ligne, décembre 2026"],
      ["La bibliothèque a accueilli une exposition pendant les Nuits de la lecture 2026", "DAC La Réunion, bilan de la 10e édition"],
      ["Nuits de la lecture 2027 : 11e édition, du 20 au 24 janvier, thème « L'enfance »", "nuitsdelalecture.fr"]
    ],
    acoecrire: [
      "Le plan des espaces et l'emplacement des QR codes",
      "Les albums de l'étape 1 et leurs cotes (ceux de la démo sont inventés)",
      "Le conte de l'étape 2 : texte original de démo, ou album partenaire avec accord",
      "Les phrases créoles de Ti Zistwar, à faire relire par un locuteur ou une conteuse",
      "Les étapes 3 et 4, et le programme des Nuits de la lecture"
    ],
    sources: [
      "lecturepublique.cinor.org (accueil de la bibliothèque Alain Lorraine)",
      "cinor.re/loisirs-et-culture",
      "nuitsdelalecture.fr (édition 2027)",
      "unidivers.fr (agenda de la bibliothèque, décembre 2026)",
      "centrenationaldulivre.fr (Nuits de la lecture 2027)",
      "culture.gouv.fr (bilan des 10e Nuits de la lecture à La Réunion)",
      "la-reunion-des-livres.re · zebuloeditions.com"
    ]
  },

  accueil: {
    phrase: "Bonjour ! Je suis Ti Zistwar, le gardien des histoires. Mon plus beau souvenir d'enfance s'est envolé entre les pages… Tu m'aides à le retrouver ?",
    kreol: "Bonzour ! Mwin lé Ti Zistwar, gardien bann zistwar. Mon pli zoli souvnir lanfans la anvol dann bann paj… Ou i èd amwin rotrouv ali ?"
  },

  intro: [
    ["Ici, chaque livre garde une histoire. Et moi, je garde les histoires des livres !", "Isi, sak liv i gard in zistwar. É mwin, mi gard zistwar bann liv !"],
    ["Hier soir, un grand coup de vent a soufflé dans les rayons : mon souvenir d'enfance s'est cassé en 4 éclats de lumière.", "Yèr oswar, in gro van la soufl dann bann ranzé : mon souvnir lanfans la kas an 4 morso lalimyèr."],
    ["Ils se sont cachés dans la bibliothèque. Ouvre l'œil, résous les énigmes, et rends-lui ses couleurs !", "Zot la kaz azot dann bibliotèk. Ouv out zyé, trouv bann zénigm, é rann ali son koulèr !"]
  ],

  etapes: {
    rayon: {
      n: 1, titre: "L'étagère des albums", court: "Espace jeunesse · rayon des albums",
      lieu: "Espace jeunesse · rayon des albums",
      mission: "Le premier éclat dort dans un album. Sur le rayon, chaque album porte une <b>cote</b> sur son dos et se range de A à Z. Touche les albums dans le bon ordre : l'éclat glissera du bon livre !",
      missionKr: "Premié morso i dor dann in albom. Sak albom néna in <b>kot</b> dann son do, li rann de A ziska Z. Tous bann albom dann bon lord : morso va glis déor !",
      livres: [
        { cote: "LAN", titre: "La lanterne de Noa", c: "#2F5D7C" },
        { cote: "BEL", titre: "Bonsoir, belle lune", c: "#8E2F3C" },
        { cote: "ZEB", titre: "Zébu et le cerf-volant", c: "#4F7A4A" },
        { cote: "COR", titre: "Le corail qui chantait", c: "#C27A2C" },
        { cote: "RIV", titre: "La rivière aux tangues", c: "#5B4A7A" }
      ],
      ordre: ["BEL", "COR", "LAN", "RIV", "ZEB"],
      cache: "LAN",
      essai: "Ce livre attend son tour : regarde bien la première lettre de la cote.",
      indices: [
        "La cote, c'est les 3 lettres en grand sur le dos du livre. On range comme dans l'alphabet.",
        "Commence par BEL, puis cherche la lettre qui vient juste après le B."
      ],
      bravo: "Bien rangé !",
      eclat: "Le 1er éclat glisse de « La lanterne de Noa » : une lumière douce, comme une lampe de chevet…",
      savais: ["Le savais-tu ?", "Dans une bibliothèque, la cote est l'adresse du livre : grâce à elle, chaque livre retrouve sa place, et chaque lecteur retrouve son livre.", "Principe général des bibliothèques · cotes de la démo inventées, à remplacer par celles de vos rayons"]
    },
    contes: {
      n: 2, titre: "Le conte de la salle des contes", court: "Salle des contes · un conte à écouter",
      lieu: "Salle des contes",
      mission: "Installe-toi sur un coussin. Lis (ou écoute) le conte de Gramoun Lisa, puis retrouve l'objet qu'elle garde dans son livre.",
      missionKr: "Asiz aou si in kousin. Lir (ou ékout) zistwar Gramoun Lisa, apré rotrouv kosa li gard dann son liv.",
      conte: [
        "Quand Lisa était petite, le soir, sa gramoun l'emmenait sous le grand pied de letchi.",
        "Là, elle ouvrait un vieux livre et lisait à voix douce, pendant que les tangues filaient dans l'herbe et que la lune montait sur la mer.",
        "Un soir, une plume grise est tombée du ciel : celle d'un papangue qui rentrait au nid.",
        "Gramoun l'a ramassée, l'a tendue à Lisa et lui a dit : <em class=\"kr\">« Mèt sa dann out liv, sa i gard out souvnir. »</em>",
        "Lisa a grandi. Aujourd'hui, elle ouvre le vieux livre pour ses petits-enfants… et l'objet du souvenir est toujours là, entre les pages."
      ],
      lexique: [["mèt", "mets"], ["sa", "ça"], ["dann out liv", "dans ton livre"], ["i gard", "garde"], ["souvnir", "souvenir"]],
      question: "Qu'est-ce que Lisa garde entre les pages de son livre ?",
      choix: [
        { id: "feuille", nom: "Une feuille de letchi" },
        { id: "plume", nom: "Une plume de papangue" },
        { id: "lune", nom: "Un rayon de lune" },
        { id: "galet", nom: "Un petit galet" }
      ],
      bonne: "plume",
      essai: "Joli choix… mais relis la phrase de Gramoun, en créole.",
      indices: [
        "Gramoun parle en créole : « Mèt sa dann out liv » veut dire « Mets ça dans ton livre ».",
        "« Ça », c'est ce qui est tombé du ciel juste avant."
      ],
      bravo: "Kler ! La plume du souvenir !",
      eclat: "Le 2e éclat sort de la plume : un grand pied de letchi, la nuit, et une voix douce qui lit…",
      savais: ["Le savais-tu ?", "Le papangue est le seul rapace qui niche à La Réunion, et il vit uniquement ici : un trésor de l'île.", "Parc national de La Réunion · conte de la démo : texte original écrit pour cette maquette"]
    },
    etage: { n: 3, titre: "Le mot de l'étage", court: "Documentaires · un mot secret dans les cotes" },
    atelier: { n: 4, titre: "L'atelier des souvenirs", court: "Salle d'étude-atelier · dessine ton souvenir" }
  },

  victoire: {
    titre: "Le souvenir reprend ses couleurs !",
    texte: "Merci ! Je m'en souviens : c'était moi, tout petit, sur les genoux de ma gramoun, sous le letchi… le soir où j'ai appris à aimer les histoires.",
    kreol: "Mersi ! Mi rapèl : sé té mwin, tou piti, si zgenou mon gramoun, anba pyé letchi… lo soir mwin la apran kontan bann zistwar.",
    carte: "Carte-souvenir"
  }
};
