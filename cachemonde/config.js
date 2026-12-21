/* Réglages généraux — une seule variable à changer pour renommer l'appli. */
window.APP_NOM = "Kazaventure";
window.APP_SOUS_TITRE = "Les aventures de Pépin";
window.APP_VERSION = "0.4.0";

/* Mode de l'appli.
   MODE_VENTE : false = mode famille (chemin d'aventures dans l'ordre, interface 100 % enfant).
                true  = mode catalogue (filtres, badges gratuit / abonnement, écran d'abonnement de démonstration).
   Le code du mode catalogue reste en place : il suffit de repasser ce drapeau à true. */
window.MODE_VENTE = false;
window.FILTRES_CATALOGUE = false;   /* filtres du catalogue : visibles seulement avec MODE_VENTE ET ce drapeau à true */

/* Le parcours de Pépin, dans l'ordre du récit (lettre de Noël).
   Une aventure s'ouvre quand la précédente a son tampon. Les teasers « bientôt » suivent. */
window.PARCOURS = [
  "science-cyclone",
  "science-volcan",
  "japon-cerisier",
  "madagascar-vanille",
  "ecole-magie"
];

/* Fichiers d'aventure chargés par l'appli (dossier aventures/).
   Pour ajouter une aventure : déposer aventures/<id>.js, ajouter son nom ici, puis son id dans PARCOURS. */
window.AVENTURES_FICHIERS = [
  "science-cyclone.js",
  "science-volcan.js",
  "japon-cerisier.js",
  "madagascar-vanille.js",
  "ecole-magie.js"
];

/* Aventures à venir, affichées « bientôt » au bout du chemin (teasers seulement), dans l'ordre de la lettre.
   Champs optionnels : collection ("voyage" par défaut | "science"), niveau (1 | 2), dureeJeu ("30-40 min"). */
window.TEASERS = [
  { titre: "Le carnaval des perroquets", pays: "Brésil", drapeau: "🇧🇷", emoji: "🦜", couleur: "#81b29a", niveau: 2, dureeJeu: "30-40 min" },
  { titre: "La nuit des lumières du Nord", pays: "Finlande", drapeau: "🇫🇮", emoji: "🌌", couleur: "#6a8fc7", niveau: 2, dureeJeu: "40-50 min" },
  { titre: "Le grand safari des girafes", pays: "Kenya", drapeau: "🇰🇪", emoji: "🦒", couleur: "#f2b84b", niveau: 1, dureeJeu: "30-40 min" },
  { titre: "Le lagon et son récif de corail", pays: "La Réunion", drapeau: "🇷🇪", emoji: "🐠", couleur: "#2bb3b1", collection: "science", niveau: 1, dureeJeu: "30-40 min" },
  { titre: "La cascade qui fait tourner la roue", pays: "La Réunion", drapeau: "🇷🇪", emoji: "💧", couleur: "#3d7fd9", collection: "science", niveau: 1, dureeJeu: "40-50 min" },
  { titre: "Les tortues qui retrouvent leur plage", pays: "La Réunion", drapeau: "🇷🇪", emoji: "🐢", couleur: "#81b29a", collection: "science", niveau: 2, dureeJeu: "30-40 min" }
];

/* Écran d'abonnement de démonstration (mode catalogue seulement, aucun paiement dans cette version). */
window.ABONNEMENT_DEMO = { prix: "6,99 €", periode: "par mois" };

/* Audio pré-enregistré : audio/<clé>.mp3, joué si la clé figure dans audio/manifest.json.
   Clé = sha1 du texte normalisé (voir js/voix.js et outils/exporter-textes.js). */
window.AUDIO_DOSSIER = "audio/";
