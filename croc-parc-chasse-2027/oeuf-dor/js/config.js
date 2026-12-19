/* ============================================================
   CONFIG.JS — Opération Œuf d'Or (niveau 3, Croc Parc 2027)
   ------------------------------------------------------------
   TOUS les textes visibles de l'aventure sont ici (contrôle de
   formulation positive : tests/textes.js les extrait).
   - stations : 8 balises jouables dans l'ordre choisi par l'équipe ;
   - especes : carte 42 (tableau des pondeuses, faits sourcés) ;
   - calendrier : l'œuf mystère et les chiffres de chaque mois
     → le code du coffre change tout seul le 1er du mois ;
   - ra : interrupteur réalité augmentée (niveau A / niveau B).
   Les numéros [S#] renvoient à SOURCES.md.
   ============================================================ */

const CONFIG = {
  version: "oeufdor-1.0.0",
  titre: "Opération Œuf d'Or",
  sousTitre: "Niveau 3 · Croc Parc · 8 ans et plus",
  voix: [],

  // Chrono : affichage discret, purement indicatif.
  dureeMin: 45,
  penaliteSec: 60,

  // Écran « équipe du parc » (?parc=1) : code d'accès à personnaliser.
  parcPin: "2027",
  lieuCoffre: "au pôle animation",

  // Réalité augmentée. niveau "A" = « vise l'affiche » (caméra + superposition).
  // niveau "B" = suivi d'image MindAR (activer quand les affiches sont imprimées
  // et que ra/cibles/affiches.mind est compilé : voir RA-NIVEAU-B.md).
  ra: {
    niveau: "A",
    fichierCibles: "ra/cibles/affiches.mind",
    // ordre des images dans le fichier .mind → station
    cibles: ["croco", "paon", "iguane"],
    librairie: "vendor/mindar/mindar-image.prod.js"
  },

  // Sélecteur d'aventure (accueil)
  aventures: [
    { id: "oeufdor", nom: "Opération Œuf d'Or", niveau: "Niveau 3", detail: "Téléphone, réalité augmentée et vrai coffre · 8 ans et plus · 45 min", jouable: true },
    { id: "papier1", nom: "Les aventures carnet", niveau: "Niveaux 1 et 2", detail: "Des aventures sur carnet papier : demande ton carnet à l'accueil du parc.", jouable: false }
  ],

  textes: {
    accueilTitre: "Opération Œuf d'Or",
    accueilAccroche: "Ce matin, un œuf tout doré est apparu près du bassin. Croki a besoin de ton équipe pour le garder au chaud et retrouver sa maman !",
    choisir: "Choisis ton aventure",
    lancer: "Lancer l'enquête",
    reprendre: "Reprendre ma partie",
    nouvelle: "Commencer une nouvelle partie",
    histoire: [
      "Ce matin, près du bassin, Croki a trouvé un œuf tout doré, brillant comme un soleil.",
      "Pour qu'il éclose bien au chaud, il faut le ranger dans la couveuse du parc. Elle s'ouvre avec un code à 4 chiffres.",
      "Une autre question trotte dans la tête de Croki : quel animal du parc est la maman de cet œuf ?",
      "Visite les 8 balises dans l'ordre de ton choix, gagne des objets et des chiffres, puis résous l'énigme finale. Ton équipe a 45 minutes : en route !"
    ],
    equipeTitre: "Votre équipe",
    equipeTexte: "Vous jouez à plusieurs téléphones ? Partagez votre code d'équipe : chaque téléphone ajoute ses découvertes à celles des autres.",
    seul: "On joue sur ce téléphone",
    rejoindre: "Rejoindre mon équipe avec un code",
    hubTitre: "Le carnet d'enquête",
    hubAide: "Rends-toi devant une affiche, scanne son QR code ou touche sa balise ici.",
    stationArrive: "Je suis devant l'affiche",
    retourCarnet: "Retour au carnet",
    finaleTitre: "La couveuse",
    finalePret: "Tous les indices sont dans ton sac : direction la couveuse !",
    bravoStation: "Bravo, balise réussie !",
    chronoBonus: "Temps bonus",
    penalite: "+1 minute au chrono : c'est le prix d'un essai. Relis tes indices et retente !",
    diplomeTitre: "Gardien de l'Œuf d'Or",
    diplomeTexte: "a protégé l'Œuf d'Or et retrouvé sa maman au Croc Parc.",
    diplomeAccueil: "Montre ce diplôme à l'accueil du parc !",
    coffre: "Va au coffre-couveuse {lieu} et tape le code {code} sur le cadenas : une surprise dorée attend chaque enfant !",
    etoiles: {
      3: "Trois étoiles : enquête éclair et esprit d'équipe de champion !",
      2: "Deux étoiles : une belle enquête, menée avec soin !",
      1: "Une étoile brillante : l'Œuf d'Or est bien au chaud grâce à vous !"
    },
    noteRepli: "Ton doigt prend le relais : ça marche aussi bien !"
  },

  // ---------------- Objets (inventaire Unlock) ----------------
  objets: {
    loupe: { nom: "La loupe", desc: "Elle révèle les tout petits détails. Elle servira sur l'Œuf d'Or." },
    cleRouge: { nom: "Clé rouge n°12", desc: "Une clé rouge gravée du nombre 12. Les clés se combinent : additionne leurs numéros !" },
    cleBleue: { nom: "Clé bleue n°30", desc: "Une clé bleue gravée du nombre 30. Les clés se combinent : additionne leurs numéros !" },
    carte42: { nom: "Carte 42 · Le carnet des pondeuses", desc: "Le tableau des 6 animaux du parc qui pondent des œufs, avec le chiffre secret de chacun." },
    motPasse: { nom: "Mot de passe de la couveuse", desc: "Les lettres cachées dans la roue du paon." },
    nid: { nom: "Fiche du nid", desc: "Ce que la tortue a vu dans la couveuse : le lieu de vie de la maman." },
    chiffreCroco: { nom: "Chiffre du croco", desc: "Gravé sur la pierre dans le ventre du croco." },
    chiffreOie: { nom: "Chiffre de l'oie", desc: "Dessiné par l'oie dans le ciel." },
    chiffreIguane: { nom: "Chiffre de l'iguane", desc: "Écrit à l'encre invisible, révélé par le 3e œil." }
  },
  // Règle Unlock : deux objets numérotés s'additionnent → la carte de ce numéro s'ouvre.
  combinaisons: [{ a: "cleRouge", b: "cleBleue", donne: "carte42", texte: "12 + 30 = 42 : la carte 42 s'ouvre dans ton sac !" }],

  // Mot de passe porté par 3 ocelles de la roue du paon
  motDePasse: "NID",

  // ---------------- Les 8 balises ----------------
  // b = numéro de l'affiche (QR ?b=N). Couleurs vives du parc.
  // 8 balises en ordre libre (1 à 8), puis la couveuse (9) quand les 8 sont réussies.
  stations: [
    {
      id: "croco", b: 1, num: 1, nom: "Vision rayons X", animal: "Les crocodiles du Nil", couleur: "#1f9d55",
      plan: [30, 70],
      intro: "Le croco du bassin a l'air très content de lui… Il aurait avalé une pierre gravée ! Active la vision rayons X et regarde dans son ventre.",
      consigne: "Vise l'affiche du crocodile, place-la dans le cadre, puis touche « Rayons X ».",
      consigneRepli: "Voici l'affiche du croco à l'écran : touche « Rayons X » pour voir à travers lui.",
      question: "Quel chiffre est gravé sur la pierre ?",
      recompense: ["loupe", "chiffreCroco"],
      bravo: "La pierre porte un chiffre, et le croco te confie sa loupe !",
      fait: { texte: "Les œufs des crocodiles sont protégés par une solide coquille de calcaire (carbonate de calcium).", source: "S2" },
      indices: [
        "Tiens le téléphone à 30 cm de l'affiche, bien droit, puis touche le gros bouton « Rayons X ».",
        "La pierre brille au milieu du ventre, entre les pattes. Regarde le gros chiffre doré.",
        "Le chiffre à retenir est {chiffre}."
      ]
    },
    {
      id: "paon", b: 2, num: 2, nom: "La roue du paon", animal: "Les paons", couleur: "#2a6cdc",
      plan: [62, 22],
      intro: "Le paon garde un secret dans sa roue : quelques ocelles portent une lettre. Ensemble, elles forment le mot de passe de la couveuse.",
      consigne: "Vise l'affiche du paon, puis penche le téléphone à gauche, à droite, à gauche… pour ouvrir la roue.",
      consigneTouch: "Glisse ton doigt de gauche à droite sur la roue, comme un éventail, pour l'ouvrir en grand.",
      lettres: "Touche les ocelles qui brillent pour lire les lettres dans l'ordre.",
      recompense: ["motPasse"],
      bravo: "Mot de passe trouvé : la couveuse le reconnaîtra !",
      fait: { texte: "Pendant la parade, le paon déploie sa traîne en immense éventail parsemé d'ocelles : c'est la « roue du paon ».", source: "S3" },
      indices: [
        "Penche le téléphone franchement d'un côté puis de l'autre, plusieurs fois. Le doigt marche aussi : glisse-le sur la roue.",
        "Quand la roue est grande ouverte, trois ocelles brillent. Touche-les de gauche à droite.",
        "Le mot de passe est {mot}."
      ]
    },
    {
      id: "maki", b: 3, num: 3, nom: "Le rythme de la cheffe", animal: "Les makis catta", couleur: "#f07c13",
      plan: [84, 44],
      intro: "Chez les makis catta, c'est une femelle qui dirige la troupe. La cheffe joue un rythme : rejoue-le pour gagner sa confiance… et la clé rouge !",
      consigne: "Écoute le rythme, puis rejoue-le sur les trois tam-tams.",
      recompense: ["cleRouge"],
      bravo: "La cheffe te confie la clé rouge n°12 !",
      fait: { texte: "Chez les makis catta, ce sont les femelles qui dirigent la troupe.", source: "S4" },
      indices: [
        "Touche « Écouter le rythme », puis tape les tam-tams dans le même ordre.",
        "Réécoute autant de fois que tu veux : le bouton « Réécouter » rejoue le rythme plus lentement.",
        "Après deux essais, le tam-tam à taper s'allume : suis la lumière !"
      ]
    },
    {
      id: "voliere", b: 4, num: 4, nom: "Les jumelles magiques", animal: "La grande volière des inséparables", couleur: "#1aa38a",
      plan: [52, 46],
      intro: "La clé bleue est cachée dans la grande volière. Les inséparables la gardent : repère-les avec tes jumelles magiques !",
      consigne: "Repère 3 inséparables verts et 3 inséparables bleus dans la volière.",
      recompense: ["cleBleue"],
      bravo: "Un inséparable dépose la clé bleue n°30 dans ta main !",
      fait: { texte: "L'inséparable rosegorge pond de 4 à 6 œufs, souvent dans le creux d'un arbre. (Espèce de la volière : à confirmer avec le parc.)", source: "S6" },
      indices: [
        "Avec la caméra, cherche les oiseaux, puis touche le bouton de leur couleur. Le doigt marche aussi avec la volière dessinée.",
        "Promène les jumelles partout : en haut, en bas, dans les coins.",
        "Il te faut 3 verts et 3 bleus : les compteurs se remplissent à chaque oiseau repéré."
      ]
    },
    {
      id: "oie", b: 5, num: 5, nom: "Le grand cacardement", animal: "Les oies", couleur: "#58b6e8",
      plan: [18, 40],
      intro: "L'oie sait écrire dans le ciel ! Pour la faire décoller, toute l'équipe cacarde très fort : « Couac ! Couac ! »",
      consigne: "Allume le micro et cacardez tous ensemble pour faire monter l'oie jusqu'au drapeau.",
      consigneTouch: "Tapote le bouton « Couac ! » très vite pour faire monter l'oie.",
      question: "Quel chiffre l'oie a-t-elle dessiné dans le ciel ?",
      recompense: ["chiffreOie"],
      bravo: "L'oie a signé un chiffre dans le ciel !",
      fait: { texte: "Quand l'oie crie, on dit qu'elle cacarde : c'est le cacardement.", source: "S10" },
      indices: [
        "Cacardez fort et longtemps : l'oie monte tant que le son dure.",
        "Le bouton « Jouer au toucher » marche aussi : tapote vite « Couac ! ».",
        "Le chiffre dessiné par l'oie est {chiffre}."
      ]
    },
    {
      id: "chevres", b: 6, num: 6, nom: "Le seau de la mini-ferme", animal: "Les chèvres naines", couleur: "#e2a31b",
      plan: [24, 22],
      intro: "Les chèvres naines ont faim ! Remplis leur seau de foin : en échange, elles t'offrent du temps bonus pour l'enquête.",
      consigne: "Secoue le téléphone comme un seau pour faire tomber le foin jusqu'en haut de la jauge.",
      consigneTouch: "Tapote le bouton « Foin ! » pour remplir le seau jusqu'en haut.",
      recompense: [],
      bonusSec: 120,
      bravo: "Seau rempli ! Les chèvres t'offrent 2 minutes de temps bonus.",
      fait: { texte: "Les chèvres naines sont des herbivores ruminants.", source: "S9" },
      indices: [
        "Secoue le téléphone de haut en bas, bien franchement, en le tenant à deux mains.",
        "Le bouton « Jouer au toucher » marche aussi : tapote vite « Foin ! ».",
        "La jauge garde tout ce qu'elle a gagné : continue tranquillement jusqu'en haut."
      ]
    },
    {
      id: "iguane", b: 7, num: 7, nom: "Le 3e œil", animal: "L'iguane vert", couleur: "#7cc243",
      plan: [72, 72],
      intro: "L'iguane vert a un 3e œil sur le dessus de la tête : il capte la lumière. Ton téléphone devient ce 3e œil pour lire l'encre invisible de l'affiche !",
      consigne: "Vise l'affiche de l'iguane et promène la lumière du 3e œil partout jusqu'à révéler le chiffre caché.",
      consigneTouch: "Promène ton doigt sur l'affiche pour l'éclairer avec le 3e œil.",
      question: "Quel chiffre l'encre invisible a-t-elle révélé ?",
      recompense: ["chiffreIguane"],
      bravo: "L'encre invisible a parlé : un chiffre de plus pour le code !",
      fait: { texte: "L'iguane vert se sert de son « œil pinéal », un 3e œil, pour rester à la bonne température, entre 29 et 39 °C.", source: "S7" },
      indices: [
        "Penche doucement le téléphone pour déplacer la lumière, ou glisse ton doigt sur l'image.",
        "Éclaire chaque coin de l'affiche : la jauge se remplit au fur et à mesure.",
        "Le chiffre à l'encre invisible est {chiffre}."
      ]
    },
    {
      id: "tortue", b: 8, num: 8, nom: "La couveuse des tortues", animal: "Les tortues", couleur: "#c98a2b",
      plan: [44, 82],
      intro: "Les tortues savent bien que les œufs aiment la douce chaleur. Aide-les à régler la couveuse : la tortue te racontera ensuite comment l'Œuf d'Or est arrivé.",
      consigne: "Garde l'aiguille du thermomètre dans la zone verte jusqu'à remplir la jauge. Penche le téléphone vers toi pour approcher la lampe.",
      consigneTouch: "Touche « Plus chaud » ou « Plus frais » pour garder l'aiguille dans la zone verte.",
      recompense: ["nid"],
      bravo: "La couveuse est à la bonne température, et la tortue te donne la fiche du nid !",
      fait: { texte: "Les tortues portent une carapace et enterrent leurs œufs dans la terre. (À confirmer sur le panneau du parc.)", source: "S8" },
      indices: [
        "L'aiguille bouge toute seule : corrige-la doucement, petit à petit.",
        "La zone verte est au milieu du thermomètre. Dès que l'aiguille y reste, la jauge se remplit.",
        "Prends ton temps : la jauge garde ce qu'elle a gagné."
      ]
    },
    {
      id: "finale", b: 9, num: 9, nom: "L'énigme de la couveuse", animal: "Le coffre-couveuse", couleur: "#d4a017",
      plan: [86, 84], finale: true,
      intro: "Tu as rassemblé tes objets ? Ouvre la couveuse, examine l'Œuf d'Or avec la loupe et retrouve sa maman grâce à la carte 42.",
      indices: [
        "Ouvre d'abord la couveuse avec le mot de passe du paon. Ensuite, utilise la loupe sur l'Œuf d'Or.",
        "Croise deux indices : la loupe dit comment est le corps de la maman, la fiche du nid dit où elle vit. Un seul animal de la carte 42 coche les deux.",
        "Pour cet œuf, la maman est : {mere}. Le code se lit dans l'ordre 🐊 croco, 🪿 oie, 🦎 iguane, puis le chiffre secret de la maman."
      ]
    }
  ],


  // ---------------- Carte 42 : les animaux qui pondent ----------------
  // Les deux colonnes de l'énigme (corps, lieu) reposent sur des faits sûrs,
  // donnés DANS le jeu. Les autres colonnes sont informatives (comparaison).
  especes: [
    { id: "croc", nom: "Crocodile du Nil", corps: "ecailles", lieu: "eau", secret: 4,
      ponte: { t: "10 à 90 œufs selon l'espèce de crocodilien", s: "S2" }, taille: { t: "à confirmer", s: null },
      couleur: { t: "à confirmer", s: null }, plus: { t: "coquille solide en carbonate de calcium (du calcaire)", s: "S2" } },
    { id: "paon", nom: "Paon bleu", corps: "plumes", lieu: "sol", secret: 7,
      ponte: { t: "à confirmer", s: null }, taille: { t: "à confirmer", s: null },
      couleur: { t: "à confirmer", s: null }, plus: { t: "marche au sol ; les herbes cachent ses nids ; 28 à 30 jours de couvaison", s: "S3" } },
    { id: "oie", nom: "Oie cendrée", corps: "plumes", lieu: "eau", secret: 2,
      ponte: { t: "4 à 6 œufs le plus souvent", s: "S5" }, taille: { t: "8,6 cm de long en moyenne (86 × 58 mm)", s: "S5" },
      couleur: { t: "blanc crème", s: "S5" }, plus: { t: "se nourrit de plantes aquatiques ; la femelle siffle pour défendre son nid", s: "S5" } },
    { id: "insep", nom: "Inséparable", corps: "plumes", lieu: "hauteur", secret: 5,
      ponte: { t: "4 à 6 œufs", s: "S6" }, taille: { t: "à confirmer", s: null },
      couleur: { t: "à confirmer", s: null }, plus: { t: "nid dans le creux d'un arbre", s: "S6" } },
    { id: "iguane", nom: "Iguane vert", corps: "ecailles", lieu: "hauteur", secret: 8,
      ponte: { t: "20 à 71 œufs, une fois par an", s: "S7" }, taille: { t: "à confirmer", s: null },
      couleur: { t: "à confirmer", s: null }, plus: { t: "vit perché dans les arbres ; pond dans un terrier creusé au soleil", s: "S7" } },
    { id: "tortue", nom: "Tortue", corps: "carapace", lieu: "sol", secret: 3,
      ponte: { t: "à confirmer sur le panneau", s: null }, taille: { t: "à confirmer sur le panneau", s: null },
      couleur: { t: "du blanc au jaunâtre", s: "S8" }, plus: { t: "creuse un trou pour enterrer ses œufs", s: "S8" } }
  ],
  // Libellés lus sur la carte 42 (colonnes de l'énigme)
  corps: { plumes: "Plumes", ecailles: "Écailles", carapace: "Carapace" },
  lieux: { eau: "Près de l'eau", hauteur: "En hauteur (arbres, rochers, perchoirs)", sol: "Au sol" },
  sourcesCorpsLieu: "Corps et lieu de vie : sources S1, S2, S3, S5, S6, S7, S8 (Wikipédia, voir SOURCES.md).",

  // Ce que révèle la loupe (selon le corps de la maman du mois)
  indicesLoupe: {
    plumes: "Sous la loupe, un petit duvet tout doux est resté collé à la coquille : la maman porte des plumes.",
    ecailles: "Sous la loupe, la coquille garde l'empreinte d'une petite écaille : la maman a des écailles.",
    carapace: "Sous la loupe, une fine poussière de carapace brille sur la coquille : la maman porte une carapace."
  },
  // Ce que raconte la tortue (fiche du nid, selon le lieu de vie de la maman)
  indicesNid: {
    eau: "L'Œuf d'Or est arrivé enveloppé de roseaux mouillés du bord de l'eau : sa maman vit près de l'eau.",
    hauteur: "L'Œuf d'Or est arrivé avec des brindilles tombées d'une branche : sa maman vit en hauteur.",
    sol: "L'Œuf d'Or est arrivé posé sur de l'herbe sèche de la pelouse : sa maman vit au sol."
  },

  // ---------------- Calendrier : l'œuf mystère change chaque mois ----------------
  // Code du coffre = chiffre croco, chiffre oie, chiffre iguane, chiffre secret de la maman.
  calendrier: {
    1: { croco: 7, oie: 3, iguane: 5, mere: "oie" },
    2: { croco: 2, oie: 8, iguane: 6, mere: "croc" },
    3: { croco: 9, oie: 1, iguane: 4, mere: "insep" },
    4: { croco: 5, oie: 6, iguane: 2, mere: "paon" },
    5: { croco: 3, oie: 9, iguane: 1, mere: "iguane" },
    6: { croco: 8, oie: 4, iguane: 7, mere: "oie" },
    7: { croco: 6, oie: 2, iguane: 9, mere: "croc" },
    8: { croco: 1, oie: 7, iguane: 3, mere: "insep" },
    9: { croco: 4, oie: 5, iguane: 8, mere: "paon" },
    10: { croco: 7, oie: 9, iguane: 2, mere: "iguane" },
    11: { croco: 2, oie: 3, iguane: 6, mere: "oie" },
    12: { croco: 9, oie: 6, iguane: 1, mere: "croc" }
  },

  // Plan schématique : positions indicatives des affiches (à caler avec le parc)
  planNote: "Plan schématique : suis les panneaux du parc et les numéros des affiches.",

  // Réglages des étoiles
  etoiles: { indicesMax: 4, fauxCodesMax: 2 }
};

if (typeof module !== "undefined") module.exports = CONFIG;
