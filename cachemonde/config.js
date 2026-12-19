/* Réglages généraux — une seule variable à changer pour renommer l'appli. */
window.APP_NOM = "Cachemonde";
window.APP_SOUS_TITRE = "Les voyages de Pépin";
window.APP_VERSION = "0.1.0";

/* Fichiers d'aventure chargés par l'appli (dossier aventures/).
   Pour ajouter une aventure : déposer aventures/<id>.js puis ajouter son nom ici. */
window.AVENTURES_FICHIERS = [
  "japon-cerisier.js",
  "madagascar-vanille.js"
];

/* Aventures à venir, affichées « bientôt » dans le catalogue (teasers seulement). */
window.TEASERS = [
  { titre: "Le carnaval des perroquets", pays: "Brésil", drapeau: "🇧🇷", emoji: "🦜", couleur: "#81b29a" },
  { titre: "La nuit des lumières du Nord", pays: "Finlande", drapeau: "🇫🇮", emoji: "🌌", couleur: "#6a8fc7" },
  { titre: "Le grand safari des girafes", pays: "Kenya", drapeau: "🇰🇪", emoji: "🦒", couleur: "#f2b84b" }
];

/* Écran d'abonnement de démonstration (aucun paiement dans cette version). */
window.ABONNEMENT_DEMO = { prix: "6,99 €", periode: "par mois" };
