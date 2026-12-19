/* Réglages généraux — une seule variable à changer pour renommer l'appli. */
window.APP_NOM = "Les aventures de Pépin";   /* nom provisoire */
window.APP_SOUS_TITRE = "Voyages et petites expériences à vivre en famille";
window.APP_VERSION = "0.2.0";

/* Fichiers d'aventure chargés par l'appli (dossier aventures/).
   Pour ajouter une aventure : déposer aventures/<id>.js puis ajouter son nom ici. */
window.AVENTURES_FICHIERS = [
  "japon-cerisier.js",
  "madagascar-vanille.js",
  "science-volcan.js",
  "science-cyclone.js"
];

/* Aventures à venir, affichées « bientôt » dans le catalogue (teasers seulement).
   Champs optionnels : collection ("voyage" par défaut | "science"), niveau (1 | 2), dureeJeu ("30-40 min"). */
window.TEASERS = [
  { titre: "Le carnaval des perroquets", pays: "Brésil", drapeau: "🇧🇷", emoji: "🦜", couleur: "#81b29a", niveau: 2, dureeJeu: "30-40 min" },
  { titre: "La nuit des lumières du Nord", pays: "Finlande", drapeau: "🇫🇮", emoji: "🌌", couleur: "#6a8fc7", niveau: 2, dureeJeu: "40-50 min" },
  { titre: "Le grand safari des girafes", pays: "Kenya", drapeau: "🇰🇪", emoji: "🦒", couleur: "#f2b84b", niveau: 1, dureeJeu: "30-40 min" },
  { titre: "Le lagon et son récif de corail", pays: "La Réunion", drapeau: "🇷🇪", emoji: "🐠", couleur: "#2bb3b1", collection: "science", niveau: 1, dureeJeu: "30-40 min" },
  { titre: "La cascade qui fait tourner la roue", pays: "La Réunion", drapeau: "🇷🇪", emoji: "💧", couleur: "#3d7fd9", collection: "science", niveau: 1, dureeJeu: "40-50 min" },
  { titre: "Les tortues qui retrouvent leur plage", pays: "La Réunion", drapeau: "🇷🇪", emoji: "🐢", couleur: "#81b29a", collection: "science", niveau: 2, dureeJeu: "30-40 min" }
];

/* Écran d'abonnement de démonstration (aucun paiement dans cette version). */
window.ABONNEMENT_DEMO = { prix: "6,99 €", periode: "par mois" };
