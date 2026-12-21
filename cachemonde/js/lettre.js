/* La lettre de Noël de Pépin, dans l'ordre du parcours.
   Source unique : page app/noel/ (animation + audio) et outils/exporter-textes.js (clé audio).
   Le texte lu = tous les segments, joints par une espace. Chaque segment peut allumer
   une étape de la carte (etape = rang dans ETAPES de la page noel) ou une bulle (moment). */
(function (racine) {
  var LETTRE = {
    segments: [
      { texte: "Coucou Éloha ! C’est moi, Pépin, le petit hérisson voyageur. Joyeux Noël !" },
      { texte: "Je fais le tour du monde à vélo, avec ma remorque-cabane. Et j’ai une grande nouvelle : mon voyage passe par chez toi !" },
      { texte: "Les grands vents de l’océan m’ont soulevé, tout doucement, comme une plume. Ils tournaient comme une immense toupie de nuages : un cyclone ! Et ils m’ont posé ici, à La Réunion, chez toi.", etape: 0 },
      { texte: "Ensuite, avec toi, je découvrirai le volcan, et sa lave toute rouge et brillante.", etape: 1 },
      { texte: "Puis je t’emmènerai au Japon, voir les cerisiers tout roses et le mont Fuji, avec son chapeau de neige.", etape: 2 },
      { texte: "Après, on traversera la mer jusqu’à Madagascar, pour respirer le doux parfum de la vanille et rencontrer les makis, qui sautent d’arbre en arbre.", etape: 3 },
      { texte: "Et pour finir ce grand voyage, la plus magique des étapes : un oiseau blanc m’apportera une lettre scellée, et avec tes amis, on entrera à l’École des Petits Magiciens, cachée dans les nuages du Piton des Neiges !", etape: 4 },
      { texte: "Et mon voyage continue !" },
      { texte: "Au Brésil, les perroquets font la fête au carnaval.", etape: 5 },
      { texte: "En Finlande, des lumières vertes dansent dans le ciel de la nuit.", etape: 6 },
      { texte: "Au Kenya, les girafes tendent leur très long cou vers le haut des arbres.", etape: 7 },
      { texte: "Dans le lagon, on nagera avec des poissons de toutes les couleurs.", etape: 8 },
      { texte: "Avec l’eau d’une cascade, on fera tourner une roue.", etape: 9 },
      { texte: "Et on suivra les tortues de mer, qui savent retrouver leur plage.", etape: 10 },
      { texte: "Ton papa sera mon complice : c’est lui, le maître du jeu ! Il préparera chaque aventure dans ta maison, avec des cartes postales et des trésors cachés.", moment: "papa" },
      { texte: "On vivra les aventures une par une, dans l’ordre de mon voyage.", moment: "choix" },
      { texte: "Et à chaque aventure réussie, tu gagneras un tampon dans ton passeport de voyageur !", moment: "tampon" },
      { texte: "Alors, Éloha, tu es prêt ? En selle… c’est parti ! Gros bisous tout piquants, ton ami Pépin.", moment: "partir" }
    ]
  };
  LETTRE.texte = LETTRE.segments.map(function (s) { return s.texte; }).join(" ");
  /* Part du texte lue avant chaque segment (0 → 1) : sert à caler l'animation sur n'importe quel enregistrement. */
  var total = LETTRE.texte.length, cumul = 0;
  LETTRE.segments.forEach(function (s) { s.part = cumul / total; cumul += s.texte.length + 1; });

  racine.LETTRE = LETTRE;
  if (typeof module !== "undefined" && module.exports) module.exports = LETTRE;
})(typeof window !== "undefined" ? window : globalThis);
