/* Phrases de Pépin propres à l'interface (hors fichiers d'aventure).
   Partagées entre l'appli et outils/exporter-textes.js : chaque phrase dite a ainsi sa clé audio stable. */
(function (racine) {
  function surnom(av) { return av ? String(av.surnom || av.titre || "") : ""; }

  /* Retire les émojis d'un texte destiné à la voix (même règle partout). */
  function sansEmoji(t) {
    return String(t == null ? "" : t)
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{1F1E6}-\u{1F1FF}]/gu, "")
      .replace(/\s+/g, " ").trim();
  }

  var P = {
    surnom: surnom,
    sansEmoji: sansEmoji,

    /* Accueil (chemin) : bulle de Pépin selon l'avancée du parcours. */
    accueilDebut: function (av) {
      return "Coucou, c’est Pépin ! Notre grand voyage commence ici, avec " + surnom(av) + ". Touche la grande carte, et en route !";
    },
    accueilSuite: function (av) {
      if (av && av.derniere) return "Bravo, tu as un nouveau tampon ! Voici la toute dernière étape de mon voyage, la plus magique : " + surnom(av) + ". Invite tes amis, touche la grande carte, et en route !";
      return "Bravo, tu as un nouveau tampon ! Notre prochaine aventure : " + surnom(av) + ". Touche la grande carte, et en route !";
    },
    accueilTout: "Bravo, grand voyageur et petit magicien ! Tu as tous les tampons de mon voyage, du cyclone jusqu’à l’école de magie. Merci d’avoir pédalé avec moi ! D’autres aventures se préparent : Papa te dira quand elles sont prêtes.",

    /* Toucher une étape grisée du chemin. */
    verrouJusteApres: function (prochaine) {
      return "Celle-là arrive juste après ! Finissons d’abord " + surnom(prochaine) + ".";
    },
    verrouPlusTard: function (prochaine) {
      return "Celle-là arrive un peu plus tard ! Finissons d’abord " + surnom(prochaine) + ".";
    },
    bientot: function (prochaine) {
      return prochaine
        ? "Celle-là arrive bientôt ! Finissons d’abord " + surnom(prochaine) + "."
        : "Celle-là arrive bientôt ! Papa te dira quand elle est prête.";
    },

    /* Pendant le jeu. */
    encouragements: ["Presque ! Essaie encore 💪", "Tu y es presque ! Regarde bien et réessaie.", "Bien essayé ! Encore une fois ?", "Ça chauffe ! Essaie encore 🔥"],
    trouveCode: "Super ! Maintenant, tape le code.",
    bravoDefaut: "Bravo !"
  };

  racine.PHRASES = P;
  if (typeof module !== "undefined" && module.exports) module.exports = P;
})(typeof window !== "undefined" ? window : globalThis);
