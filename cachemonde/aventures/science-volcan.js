/* Aventure science 1 — Pépin et le volcan de La Réunion (Piton de la Fournaise)
   Collection « science » : Waouh ! → Pourquoi ? → Défi ! → Dans la vraie vie.
   Niveau 1 (🟢) : tout le matériel est déjà à la maison. Gratuite.
   Faits vérifiés : voir aventures/SOURCES-SCIENCE.md (OVPF-IPGP, Université de La Réunion). */
(function () {
  var ROUGE = "#d9653f";
  var ENCRE = "#2f3e5c";

  // Fiche à poser sur la table : le plan du « village » sous le volcan (facultative)
  var plan = '<div class="ep-carte" style="--c:' + ROUGE + '">' +
    '<div class="ep-entete"><span class="ep-num">🌋</span><span class="ep-titre">Le village sous le volcan</span><span class="ep-timbre">🏠</span></div>' +
    '<div class="ep-corps"><p class="ep-texte">Pose ton volcan sur le rond. Pose une petite maison sur chaque carré. Construis ta digue entre les deux !</p>' +
    '<svg viewBox="0 0 600 420" class="ep-svg">' +
    '<rect x="5" y="5" width="590" height="410" rx="26" fill="#fff8ec" stroke="' + ENCRE + '" stroke-width="3"/>' +
    '<circle cx="300" cy="120" r="80" fill="#f6d5c8" stroke="' + ROUGE + '" stroke-width="5" stroke-dasharray="14 10"/>' +
    '<text x="300" y="130" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="30" fill="' + ENCRE + '" text-anchor="middle">Volcan</text>' +
    [140, 260, 380].map(function (x, i) {
      return '<rect x="' + (x - 6) + '" y="300" width="90" height="90" rx="14" fill="#ffffff" stroke="' + ENCRE + '" stroke-width="4"/>' +
        '<text x="' + (x + 39) + '" y="358" font-size="40" text-anchor="middle">' + ["🏠", "⛪", "🏡"][i] + '</text>';
    }).join("") +
    '<path d="M110 250 Q300 290 490 250" stroke="#9e9e9e" stroke-width="10" stroke-dasharray="4 16" stroke-linecap="round" fill="none"/>' +
    '<text x="300" y="242" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="22" fill="' + ENCRE + '" text-anchor="middle">Ta digue ici</text>' +
    '</svg></div><div class="ep-pied">Petit scientifique réunionnais · La Réunion 🇷🇪</div></div>';

  window.AVENTURES = window.AVENTURES || [];
  window.AVENTURES.push({
    id: "science-volcan", version: 1, collection: "science",
    titre: "Pépin et le volcan qui fait des bulles",
    surnom: "le volcan qui fait des bulles",            // nom court dit par Pépin sur le chemin (« Finissons d’abord … »)
    pays: "La Réunion", drapeau: "🇷🇪", couleur: ROUGE, emoji: "🌋",
    age: "5-8 ans", dureeJeu: "30-45 min", dureePrep: "10 min", joueurs: "1 à 4 enfants",
    niveau: 1, gratuit: true,
    resume: "Pépin le hérisson pédale jusqu’au Piton de la Fournaise, le volcan de La Réunion. Avec toi, il fait jaillir une éruption de mousse rouge dans la cuisine ! Puis tu devines d’où viennent les bulles, tu construis une digue pour protéger le village, et tu découvres les vrais volcanologues de l’île. À la fin : ton diplôme de petit scientifique.",
    apprentissages: [
      "Observer une réaction : le bicarbonate et le vinaigre fabriquent des bulles de gaz",
      "Comprendre que ce sont des gaz qui poussent la lave hors du volcan",
      "Construire une digue, tester, améliorer, puis compter les maisons protégées",
      "Découvrir le Piton de la Fournaise et les scientifiques qui le surveillent"
    ],
    materiel: [
      { id: "plat", nom: "Un grand plat à four ou une bassine (pour garder la mousse dedans)", aAcheter: false, reutilisable: true },
      { id: "pot", nom: "Un petit verre ou un pot de yaourt vide (le cratère)", aAcheter: false, reutilisable: true, recup: "Un pot de yaourt vide, rincé" },
      { id: "montagne", nom: "Du papier aluminium ou du papier journal froissé (la montagne autour du pot)", aAcheter: false, reutilisable: false, recup: "Du papier journal ou un prospectus de la boîte aux lettres" },
      { id: "bicarbonate", nom: "Du bicarbonate de soude : environ 8 cuillères à soupe (3 par éruption, plus une réserve pour relancer la mousse)", aAcheter: false, reutilisable: false, reutiliseDans: ["ecole-magie"] },
      { id: "vinaigre", nom: "Du vinaigre blanc de cuisine (vinaigre d’alcool) : environ un demi-litre (un verre par éruption, plus une réserve pour les essais de digue en plus)", aAcheter: false, reutilisable: false, reutiliseDans: ["ecole-magie"] },
      { id: "vaisselle", nom: "Du liquide vaisselle : quelques gouttes", aAcheter: false, reutilisable: false },
      { id: "colorant", nom: "Du colorant alimentaire rouge ou orange (ou un peu de jus de betterave)", aAcheter: false, reutilisable: false, reutiliseDans: ["ecole-magie"] },
      { id: "cuillere", nom: "Une cuillère à soupe et un verre doseur", aAcheter: false, reutilisable: true },
      { id: "digue", nom: "Pour la digue : pâte à modeler, papier aluminium, briques de construction ou petits cailloux", aAcheter: false, reutilisable: true },
      { id: "maisons", nom: "3 petites « maisons » (5 pour la version plus dure) : briques de construction, bouchons ou petites figurines", aAcheter: false, reutilisable: true },
      { id: "torchon", nom: "Un torchon ou de l’essuie-tout pour nettoyer, et un peu d’eau pour rincer le pot entre les deux éruptions", aAcheter: false, reutilisable: true },
      { id: "bol", nom: "Un petit bol (la mer, pour la version plus dure du défi), en option", aAcheter: false, facultatif: true, reutilisable: true },
      { id: "feutre", nom: "Une feuille et un feutre pour le plan du village, en option", aAcheter: false, facultatif: true, reutilisable: true, groupe: "crayons" },
      { id: "lunettes", nom: "Des lunettes (de soleil ou de piscine) pour l’enfant, en option", aAcheter: false, facultatif: true, reutilisable: true }
    ],
    securite: "On fait les éruptions dans le plat, sur une table protégée. Le parent verse le vinaigre ; l’enfant regarde à un bras de distance, avec des lunettes s’il en a. Le vinaigre reste loin des yeux et de la bouche : une goutte dans l’œil, on rince tout de suite à l’eau claire pendant quelques minutes. Après l’expérience, tout le monde se lave les mains.",
    tresors: [],
    cachettes: [],
    preparation: [
      { id: "p1", titre: "Monte le volcan (5 min)", texte: "Pose le pot au milieu du plat. Autour, froisse du papier aluminium ou du journal pour faire une montagne : le haut du pot reste ouvert, c’est le cratère.", materiel: ["plat", "pot", "montagne"] },
      { id: "p2", titre: "Prépare le mélange magique (2 min)", texte: "Dans le pot, mets 3 cuillères à soupe de bicarbonate, 5 gouttes de liquide vaisselle et quelques gouttes de colorant. Remplis un verre de vinaigre et garde-le à côté de toi.", materiel: ["bicarbonate", "vaisselle", "colorant", "cuillere", "vinaigre"] },
      { id: "p3", titre: "Rassemble le matériel du défi (3 min)", texte: "Pose à côté du plat la pâte à modeler (ou l’aluminium, les briques, les cailloux) et 3 petites maisons. Garde le reste du bicarbonate et du vinaigre pour la deuxième éruption.", materiel: ["digue", "maisons", "torchon", "bol", "feutre"], imprimable: "plan" },
      { id: "p4", titre: "Prêts pour l’expérience !", texte: "Pose le téléphone ou la tablette près du plat, monte le son, appelle les petits scientifiques et appuie sur « On joue ! »." }
    ],
    imprimables: [
      { id: "plan", titre: "Le plan du village (facultatif)", html: plan, aLaMain: "Sur une feuille, dessine un grand rond en haut (le volcan) et 3 carrés en bas (les maisons). Entre les deux, écris « Ta digue ici »." }
    ],
    intro: {
      titre: "Bonjour de La Réunion !",
      texte: "Coucou, c’est Pépin ! Après les grands vents, j’ai pédalé jusqu’au pied d’un vrai volcan : le Piton de la Fournaise ! Aujourd’hui, tu deviens un petit scientifique. On va faire une éruption dans la cuisine, chercher pourquoi ça marche, et construire une digue pour protéger un village. Prêt ?",
      audio: null
    },
    etapes: [
      { id: "e1", type: "waouh", titre: "L’éruption de mousse", visuel: "🌋", animation: "volcan",
        recit: "Regarde bien le cratère de ton volcan. Le grand va verser le vinaigre… Trois, deux, un : éruption ! Une mousse rouge monte, monte, et coule sur la montagne, comme de la lave !",
        consigne: "Regarde de près, à un bras de distance, et écoute les bulles.",
        materiel: ["plat", "pot", "bicarbonate", "vinaigre", "vaisselle", "colorant"],
        securite: "L’enfant regarde à un bras de distance, avec des lunettes s’il en a. Le parent verse le vinaigre d’un seul geste, le verre tenu tout près du cratère.",
        gestes: [
          "Vérifie le pot : 3 cuillères de bicarbonate, 5 gouttes de liquide vaisselle, du colorant.",
          "Fais reculer l’enfant d’une grande enjambée et comptez ensemble : trois, deux, un…",
          "Tiens le verre tout près du cratère et verse le vinaigre d’un seul geste.",
          "Admirez ! Écoutez le petit « pschhh » des bulles.",
          "Laisse l’enfant toucher la mousse du bout du doigt, puis lavez-vous les mains."
        ],
        bouton: "🤩 Waouh ! On a vu l’éruption !",
        indices: ["Si la mousse reste petite, ajoute une cuillère de bicarbonate et verse encore un peu de vinaigre."],
        bravo: "Quelle éruption !",
        savais: "Le savais-tu ? La vraie lave du Piton de la Fournaise sort à environ 1 150 degrés. C’est bien plus chaud qu’un four de cuisine ! Ta mousse, elle, est toute froide." },
      { id: "e2", type: "pourquoi", titre: "D’où viennent les bulles ?", visuel: "🤔",
        recit: "Ta mousse a monté toute seule, comme par magie ! Qu’est-ce qui l’a fait monter, à ton avis ?",
        consigne: "Choisis la bonne image.",
        options: [
          { valeur: "gaz", visuel: "🫧", label: "Des petites bulles de gaz" },
          { valeur: "feu", visuel: "🔥", label: "Du feu" },
          { valeur: "glace", visuel: "🧊", label: "De la glace" },
          { valeur: "magie", visuel: "🪄", label: "Une baguette magique" }
        ],
        reponse: "gaz",
        encouragement: "Bonne idée ! Regarde encore la mousse de tout près : elle est pleine de petits ronds. Essaie une autre image !",
        indices: ["Approche-toi de la mousse : tu vois tous ces petits ronds ?", "Ces petits ronds sont pleins de gaz, comme dans la limonade. Comment on les appelle ?", "C’est l’image des bulles !"],
        bravo: "Oui ! Ce sont des bulles !",
        explication: "Le bicarbonate et le vinaigre, quand ils se mélangent, fabriquent un gaz. Ce gaz fait des milliers de petites bulles. Le liquide vaisselle les attrape et en fait de la mousse, qui gonfle et déborde. Dans un vrai volcan aussi, des gaz aident à pousser la lave vers le haut !",
        savais: "Le savais-tu ? Le gaz de ton éruption, c’est le même que celui des bulles dans l’eau gazeuse." },
      { id: "e3", type: "defi", titre: "La digue du village", visuel: "🧱", animation: "digue",
        recit: "Au pied du volcan, il y a un petit village. À toi de jouer, ingénieur ! Pose tes 3 maisons en bas du volcan, puis construis une digue pour guider la lave à côté des maisons. Le grand essuie le plat, vide et rince le pot, remet 3 cuillères de bicarbonate, du liquide vaisselle et du colorant, puis refait une éruption pour tester !",
        consigne: "Construis ta digue, puis on teste avec une nouvelle éruption.",
        materiel: ["digue", "maisons", "bicarbonate", "vinaigre"],
        critere: "Après l’éruption, les 3 maisons restent bien propres : la lave rouge passe à côté.",
        plusFacile: "Une seule maison à protéger, et le parent t’aide à modeler la digue.",
        plusDur: "5 maisons à protéger, et la lave doit arriver jusqu’à la mer : un bol posé au bord du plat.",
        mesure: { type: "compteur", label: "Combien de maisons sont restées propres ?", unite: "maisons", max: 5 },
        indices: ["Une digue, c’est un petit mur. Pose-la entre le volcan et les maisons.", "Fais un mur un peu en biais, comme un toboggan : la lave glisse le long et part sur le côté.", "Bouche bien les trous du mur en appuyant fort avec tes doigts."],
        bravo: "Le village est protégé !",
        explication: "Ta digue fait comme un toboggan : la lave suit le mur et part sur le côté. Les ingénieurs font pareil avec les rivières : ils construisent des digues pour guider l’eau.",
        savais: "Le savais-tu ? Si tu as recommencé pour faire mieux, tu as travaillé comme un vrai ingénieur : on essaie, on regarde, on améliore !" },
      { id: "e4", type: "vraievie", titre: "Les gardiens du volcan", visuel: "🔭", animation: "volcan",
        recit: "Le Piton de la Fournaise est l’un des volcans les plus actifs du monde : il fait une éruption environ tous les huit mois ! Des scientifiques le surveillent jour et nuit, à l’observatoire du volcan. Ils posent des capteurs tout autour, qui sentent la montagne trembler et gonfler. Comme ça, ils peuvent prévenir tout le monde quand une éruption se prépare.",
        consigne: "Écoute l’histoire, puis appuie sur le gros bouton.",
        bouton: "🌴 Je m’en souviendrai !",
        bravo: "Tu connais les gardiens du volcan !",
        savais: "Le savais-tu ? En 1977, une coulée de lave est arrivée au village de Piton Sainte-Rose. Elle a fait le tour de la petite église, qui est toujours debout. On l’appelle maintenant Notre-Dame-des-Laves. Et en 2007, la lave est allée jusqu’à la mer : elle a fabriqué de la nouvelle terre : depuis, l’île est un tout petit peu plus grande !" }
    ],
    fin: {
      titre: "Bravo, petit volcanologue !",
      texte: "Tu as fait jaillir une éruption, trouvé le secret des bulles et protégé le village avec ta digue. Tu mérites ton diplôme de petit scientifique, et voici ton tampon du volcan ! Le volcan, on l’admire de loin, avec les gardiens qui le surveillent. Et maintenant, je t’emmène de l’autre côté de la Terre : au Japon, le pays des cerisiers en fleurs ! Papa préparera le voyage. À très vite !",
      tampon: { texte: "VOLCAN", couleur: ROUGE, emoji: "🌋" }
    }
  });
})();
