/* ============================================================
   CONTENT.JS — Tous les textes de l'aventure (FR + propositions en kréol).
   Kréol : PROPOSITION À FAIRE RELIRE par un locuteur ; quand une phrase
   kréol manque, le français s'affiche.
   Faits métier : voir SOURCES.md (une URL par fait). Ce qui dépend du
   SDIS 974 est marqué « à valider avec le SDIS » dans REVUE.md.
   ============================================================ */
(function () {
  "use strict";
  const CONFIG = {
    versionComplete: false,          // ← UN SEUL drapeau : true = toutes les étapes ouvertes
    jouables: [1, 2],                // étapes jouables dans la démo
    titre: "Ti Papang, apprenti pompier",
    version: "maquette 0.1 · 19/12/2026"
  };

  const guide = {
    nom: "Ti Papang",
    qui: { fr: "Un jeune papangue (busard de Maillard, le rapace de La Réunion) qui rêve d'aider les pompiers." },
    classe: { fr: "Ti Papang est un personnage inventé : un vrai papangue est un rapace protégé qui vit dans la nature de La Réunion." }
  };

  const projet = {
    kicker: "Maquette de démonstration · Atma Digital",
    sous: "Une aventure sur téléphone pour les journées portes ouvertes, jouable à l'identique dans chaque caserne de l'île.",
    points: [
      ["30 à 40 min en famille", "de stand en stand, dans toute caserne."],
      ["Un vrai geste à chaque stand", "appeler le 18 ou le 112, la position latérale de sécurité, se préparer au cyclone… et une valeur du métier gagnée en badge."],
      ["Une cérémonie pour finir", "le brevet de petit sapeur-pompier au prénom de l'enfant, puis l'invitation aux JSP et au volontariat."],
      ["Une appli pour toutes les casernes", "chaque caserne met son nom et choisit ses stands : le contenu est écrit une fois, pour toutes."]
    ],
    demo: "Dans cette démo, 2 étapes se jouent en entier : « Allô, le 18 ! » et « L'engin et la tenue ». Les autres sont visibles, avec un cadenas."
  };

  const accueil = {
    titre: { fr: "Bienvenue à la caserne !", kr: "Byinvni la kazèrn !" },
    caserne: { fr: "Caserne", kr: "Kazèrn" },
    prenom: { fr: "Prénom de l'enfant (pour son brevet, il reste sur ce téléphone)", kr: "Lo non lanfan (pou son brevè)" },
    langue: { fr: "Langue", kr: "Lang" },
    go: { fr: "C'est parti !", kr: "Alé, nou lé paré !" }
  };

  const intro = [
    { fr: "Bonjour ! Moi, c'est Ti Papang, un jeune papangue. Du haut du ciel, je vois tout : les ravines, les cases, la mer… et parfois de la fumée.",
      kr: "Bonzour ! Mwin sé Ti Papang, in zenn papang. Dopi lo syèl, mi wa tout : bann ravine, bann kaz, la mèr… é la fimé osi." },
    { fr: "Mon rêve : aider les pompiers. Pour ça, j'ai tout à apprendre… et j'ai besoin de vous !",
      kr: "Mon rèv : èd bann pompyé. Pou sa, mi ap aprann tout… é mi bezoin zot !" },
    { fr: "À chaque stand, un défi pour toute la famille : le plus jeune regarde, le plus grand lit. Ensemble, vous gagnez les valeurs des pompiers… et un brevet !",
      kr: "Shak stand, in défi pou tout la famiy : lo pli zenn i gard, lo pli gran i li. Ansanm, zot i gagn bann valèr pompyé… épi in brevè !" }
  ];

  // Les étapes : génériques, posées sur ce qu'on trouve dans chaque centre de secours.
  const etapes = [
    { id: 1, titre: { fr: "Allô, le 18 !", kr: "Alo, lo 18 !" }, stand: "la salle d'alerte (ou la table du standard 18-112)",
      valeur: { fr: "Entraide", kr: "Lantréd" }, accroche: "Le plus jeune voit la scène, le plus grand appelle : les secours partent grâce à vous deux.", duree: 6 },
    { id: 2, titre: { fr: "L'engin et la tenue", kr: "Lo kamion èk la tini" }, stand: "l'engin exposé devant la remise",
      valeur: { fr: "Esprit d'équipe", kr: "Lespri lékip" }, accroche: "Quel engin part pour quelle mission ? Équipe le sapeur-pompier pour le feu.", duree: 6 },
    { id: 3, titre: { fr: "Les gestes qui sauvent" }, stand: "le poste de secours",
      valeur: { fr: "Dévouement" }, accroche: "Protéger, alerter, secourir : place ton grand en position latérale de sécurité, en vrai, sur le tapis.", duree: 7 },
    { id: 4, titre: { fr: "La tour d'entraînement" }, stand: "la tour ou le mur d'entraînement",
      valeur: { fr: "Courage" }, accroche: "Les pompiers s'entraînent toute l'année : relève le défi du stand, avec l'équipe.", duree: 5 },
    { id: 5, titre: { fr: "Paré pour la saison" }, stand: "le stand prévention",
      valeur: { fr: "Vigilance" }, accroche: "Cyclone, feux de forêt, baignade : prépare le kit de la famille et choisis les bons réflexes.", duree: 6 },
    { id: 6, titre: { fr: "Les jeunes sapeurs-pompiers" }, stand: "l'espace JSP et volontariat",
      valeur: { fr: "Engagement citoyen" }, accroche: "Rencontre les JSP de la caserne : des ados qui se forment chaque semaine au sport, aux gestes qui sauvent et à l'esprit d'équipe.", duree: 5 }
  ];
  const ceremonie = { titre: "La cérémonie du brevet", accroche: "L'enfant pose les 6 pièces de l'écusson dans l'ordre vécu, la famille lit la promesse, le brevet s'affiche à son prénom." };

  // ---------- ÉTAPE 1 · Allô, le 18 ! ----------
  const st1 = {
    brief: [
      { fr: "Du ciel, j'ai vu de la fumée sortir d'une case ! Il faut appeler les pompiers… mais avec mes plumes, je compose mal les numéros. Vous m'aidez ?",
        kr: "Dopi lo syèl, mi la wa la fimé sort dann in kaz ! Fo apèl bann pompyé… mé èk mon plim, mi kompoz mal lo numéro. Zot i èd amoin ?" },
      { fr: "Le plus jeune est le TÉMOIN : lui seul regarde la scène, puis il raconte. L'adulte est l'APPELANT : il parle aux secours et pose ses questions au témoin.",
        kr: "Lo pli zenn lé TÉMOIN : li tousèl i gard la sène, apré li rakont. Lo gran lé SA I APÈL : li koz èk bann sekour é li domann lo témoin." }
    ],
    relaisTemoin: { fr: "Passe le téléphone au témoin, le plus jeune. L'adulte se retourne et attend la suite !", kr: "Donn lo téléfone lo témoin. Lo gran i tourn lo do é i atann !" },
    consigneTemoin: { fr: "Regarde bien : le numéro sur le portail, le nom du chemin, ce qui se passe, combien de personnes. Puis rends le téléphone et raconte tout !",
      kr: "Gard bien : lo numéro si lo portay, lo non lo shemin, sak i pass, konbien d'moun. Apré rann lo téléfone é rakont tout !" },
    relaisAppelant: { fr: "Rends le téléphone à l'adulte. C'est toi qui sais tout : il va te poser des questions !", kr: "Rann lo téléfone lo gran. Sé ou i koné : li sar domann aou !" },
    numero: "Composez le numéro des secours",
    numeros: {
      18: { ok: true, t: "Le 18 : les sapeurs-pompiers. Bon choix !" },
      112: { ok: true, t: "Le 112 : le numéro d'urgence européen, il fonctionne aussi. Bon choix !" },
      15: { ok: false, t: "Le 15, c'est le SAMU, pour un problème de santé. Pour une case qui fume, choisissez le 18 ou le 112." },
      17: { ok: false, t: "Le 17, c'est la police ou la gendarmerie. Pour une case qui fume, choisissez le 18 ou le 112." },
      114: { ok: false, t: "Le 114, c'est l'urgence par SMS ou appli, pour les personnes sourdes ou malentendantes. Ici, vous pouvez parler : le 18 ou le 112." }
    },
    decroche: "Sapeurs-pompiers, j'écoute.",
    questions: [
      { q: "Où êtes-vous exactement ? Donnez-moi l'adresse.", info: "OÙ",
        r: [["Au 7, chemin des Letchis", true], ["Au 17, chemin des Lilas", false], ["Près d'une case avec un arbre", false]],
        bravo: "Parfait : avec le numéro et le nom du chemin, l'engin sait où aller. Il démarre !" },
      { q: "Que se passe-t-il ?", info: "QUOI",
        r: [["Un accident de voiture", false], ["De la fumée sort de la fenêtre d'une case", true], ["Un chat est coincé dans un arbre", false]],
        bravo: "Bien reçu : un feu dans une maison. J'envoie l'engin qu'il faut pour un incendie." },
      { q: "Combien de personnes sont là ? Comment vont-elles ?", info: "COMBIEN",
        r: [["Une seule personne, endormie", false], ["Deux personnes dehors : une dame qui tousse et qui parle, et un enfant", true], ["Une dizaine de personnes", false]],
        bravo: "Merci : j'ajoute une équipe pour s'occuper de la dame qui tousse." },
      { q: "Restez en ligne, je vous donne des conseils. À votre avis, quand raccrocher ?", info: "ÉCOUTER",
        r: [["Tout de suite, les pompiers arrivent", false], ["Quand l'opérateur me le dit", true]],
        bravo: "Exactement. Éloignez-vous de la fumée et gardez le téléphone près de vous : on peut vous rappeler." }
    ],
    encore: "Le témoin sait la réponse : demandez-lui de raconter encore ce qu'il a vu.",
    revoir: "Revoir la scène (témoin)",
    enRoute: "Les secours arrivent !",
    savoir: {
      titre: "Le bon appel, en 4 infos",
      infos: [["OÙ", "la commune et l'adresse précise (numéro, nom de la rue ou du chemin)"], ["QUOI", "ce qui se passe : feu, malaise, accident…"], ["COMBIEN", "le nombre de personnes et comment elles vont"], ["ÉCOUTER", "suivre les conseils et raccrocher quand l'opérateur le dit"]],
      twist: "Le saviez-vous ? Chaque info précise fait gagner du temps aux secours. Restez en ligne jusqu'à ce que l'opérateur vous dise de raccrocher.",
      numeros: [["18", "Sapeurs-pompiers"], ["112", "Urgence européenne, dans toute l'Union européenne"], ["15", "SAMU, urgence médicale"], ["17", "Police, gendarmerie"], ["114", "Par SMS ou appli, pour les personnes sourdes ou malentendantes"]],
      gratuit: "Ces numéros sont gratuits, 24 h/24 et 7 j/7, depuis un mobile, un fixe ou une borne d'appel.",
      rappel: "Après l'appel, restez près du téléphone : l'opérateur ou les sapeurs-pompiers peuvent vous rappeler pour une précision."
    },
    defiEnfant: { fr: "Et toi, ton adresse, tu la connais par cœur ? Dis-la à voix haute à ton grand !", kr: "É ou, ou koné out adrès par kèr ? Di ali for pou out gran !" },
    defiOui: "Je l'ai dite !", defiApprendre: "On l'apprend ce soir",
    questionStand: "Question pour le sapeur-pompier du stand : « Qui décroche quand on appelle le 18 ici ? »",
    valeurTxt: "Alerter, c'est déjà aider : les secours démarrent grâce à vous deux."
  };

  // ---------- ÉTAPE 2 · L'engin et la tenue ----------
  const st2 = {
    brief: [
      { fr: "Waouh, ces engins ! Moi, je les confonds tous… Lequel part pour quoi ?", kr: "Wayo, bann kamion-la ! Mwin, mi mélanz azot tout… Lékèl i par pou kosa ?" },
      { fr: "Le plus jeune regarde le dessin et dit ce qu'il voit. L'adulte lit les fiches des engins et choisit le bon. Ensuite, on équipe le sapeur-pompier !",
        kr: "Lo pli zenn i gard lo dési é li di sak li wa. Lo gran i li bann fis kamion é li swazi. Apré, nou abiy lo pompyé !" }
    ],
    engins: {
      vsav: { sigle: "VSAV", nom: "Véhicule de secours et d'assistance aux victimes", txt: "Une équipe et du matériel pour s'occuper d'une personne blessée ou malade, et l'emmener à l'hôpital si besoin." },
      fpt: { sigle: "FPT", nom: "Fourgon pompe-tonne", txt: "De l'eau, une pompe et des tuyaux pour les feux de maison ou de voiture." },
      ccf: { sigle: "CCF", nom: "Camion-citerne feux de forêt", txt: "Il roule sur les pistes et les pentes pour les feux de broussailles et de forêt." }
    },
    missions: ["fpt", "vsav", "ccf"],
    missionConsigne: { fr: "Le plus jeune : raconte ce que tu vois sur le dessin !", kr: "Lo pli zenn : rakont sak ou wa si lo dési !" },
    missionQuestion: "L'adulte : quel engin part pour cette mission ?",
    missionEncore: "Regardez encore le dessin ensemble : que voit le plus jeune ?",
    missionBravo: { vsav: "Oui : une personne à terre, c'est le VSAV et son équipe de secours.", fpt: "Oui : un feu de maison, c'est le fourgon pompe-tonne et son eau.", ccf: "Oui : un feu de broussailles sur la pente, c'est le camion-citerne feux de forêt." },
    varie: "Chaque caserne a ses propres engins : le sapeur-pompier du stand vous montre les siens.",
    tenueTitre: "Équipe le sapeur-pompier pour un feu de maison",
    tenueConsigne: { fr: "Le plus jeune : touche tout ce qu'il faut pour le feu. Il y a 7 bonnes pièces !", kr: "Lo pli zenn : tous tout sak i fo pou lo fé. Néna 7 bon pyès !" },
    items: [["casque", "Le casque", true], ["tongs", "Les tongs", false], ["veste", "La veste de protection", true], ["cagoule", "La cagoule", true], ["lunettes", "Les lunettes de soleil", false],
      ["gants", "Les gants", true], ["pantalon", "Le sur-pantalon", true], ["casquette", "La casquette", false], ["bottes", "Les bottes", true], ["ari", "L'appareil respiratoire", true]],
    itemNon: { tongs: "Les tongs, c'est pour la plage ! Pour le feu, il faut des bottes.", lunettes: "Pour les yeux, le sapeur-pompier a mieux : le masque de l'appareil respiratoire.", casquette: "La casquette protège du soleil. Pour le feu, il faut le casque !" },
    questionAdulte: "L'adulte : à quoi sert la bouteille dans le dos ?",
    reponsesAri: [["À arroser le feu", false], ["À respirer de l'air sain dans la fumée", true], ["À boire de l'eau fraîche", false]],
    ariBravo: "Oui : c'est l'appareil respiratoire isolant, de l'air comprimé dans une bouteille. La fumée est le grand danger d'un incendie.",
    ariEncore: "Indice : dans un feu, qu'est-ce qui pique les yeux et la gorge ?",
    savoir: {
      titre: "La tenue de feu",
      txt: "La tenue de feu : casque, cagoule, veste de protection, gants, sur-pantalon et bottes. Pour respirer dans la fumée : l'appareil respiratoire isolant, une bouteille d'air comprimé portée sur le dos.",
      plus: "Une tenue pour chaque mission : intervention, secours, sport, cérémonie… Et la mission la plus fréquente des pompiers, c'est le secours aux personnes."
    },
    defiStand: "Demandez au sapeur-pompier du stand : combien de sapeurs-pompiers partent dans cet engin ?",
    defiValider: "Le pompier nous l'a dit",
    defiBravo: n => n + " sapeurs-pompiers : un engin, c'est une équipe. Chacun a son rôle, et tout le monde rentre ensemble.",
    valeurTxt: "Un engin, c'est une équipe : on part ensemble, on rentre ensemble."
  };

  const marche = {
    titre: { fr: "Rejoins le prochain stand", kr: "Alé o stand apré" },
    arrive: { fr: "Je suis arrivé·e", kr: "Mi lé arivé" },
    aide: "Devant le stand, un appui sur « Je suis arrivé·e » suffit : le scan du QR reste en option. Un engin sort ? On se range sur le côté, on admire, et on reprend après."
  };

  const fin = {
    kicker: "Fin de la démo",
    titre: "Bravo, l'équipe !",
    sous: "Dans l'application complète, la dernière étape est une cérémonie : l'enfant pose les 6 pièces de l'écusson, la famille lit la promesse, et le brevet s'affiche.",
    brevet: "Brevet de petit sapeur-pompier",
    decerne: "décerné à",
    promesseTitre: "La promesse (à lire ensemble, main levée)",
    promesses: ["Je connais mon adresse par cœur", "Je sais appeler le 18 ou le 112", "J'aide les autres quand ils en ont besoin"],
    promesseOk: "Promesse lue ! Ti Papang est fier de vous.",
    jsp: "Tu as 13 ans ou bientôt ? À La Réunion, la formation des jeunes sapeurs-pompiers s'ouvre vers 13-14 ans, le plus souvent le samedi : du sport, les gestes qui sauvent et l'esprit d'équipe.",
    spv: "Pour les adultes : on peut devenir sapeur-pompier volontaire dès 16 ans, à côté de son métier ou de ses études.",
    contact: "Contact recrutement de la caserne : à compléter par le SDIS.",
    jspBouton: "Je veux en savoir plus"
  };

  const UI = {
    suivant: { fr: "Suivant", kr: "Apré" }, retour: { fr: "Retour", kr: "Arièr" }, ok: { fr: "C'est compris", kr: "Lé konpri" },
    verrou: "Application complète", jouable: "Jouable dans la démo", badgeGagne: "Badge gagné", piece: "Pièce de l'écusson",
    etape: "Étape", minutes: "min", kreol: "Kréol (proposition à relire)"
  };

  window.Content = { CONFIG, guide, projet, accueil, intro, etapes, ceremonie, st1, st2, marche, fin, UI };
})();
