# Format d'une aventure Escape Home

Une aventure = un fichier `aventures/<id>.js`, ajouté à la liste `AVENTURES_FICHIERS` de `config.js` (et à `FICHIERS` dans `sw.js` pour le hors-ligne). Le moteur (`js/app.js`) ne contient aucun texte d'aventure : tout vient de ce fichier.

**Contrat commun :** on peut AJOUTER des champs optionnels ; on garde tous les champs existants avec leur nom.

```js
window.AVENTURES = window.AVENTURES || [];
window.AVENTURES.push({
  id: "japon-cerisier", version: 1,          // id unique, en minuscules avec tirets
  titre: "…", pays: "Japon", drapeau: "🇯🇵", couleur: "#e8738a",
  emoji: "🌸",                               // (optionnel) grand picto de la carte du catalogue
  age: "5-8 ans", dureeJeu: "30-40 min", dureePrep: "15 min", joueurs: "1 à 4 enfants",
  niveau: 1,                                 // 1 = 🟢 tout à la maison · 2 = 🟡 petits achats · 3 = 🔴 bricolage
  gratuit: true,                             // false = « avec l'abonnement »
  resume: "…", apprentissages: ["…"],
  materiel: [ { id: "boite", nom: "Une petite boîte", aAcheter: false },
              { id: "cadenas", nom: "Cadenas à code", aAcheter: true, prix: "≈ 6 €", ou: "…" },
              { id: "imprimante", nom: "…", aAcheter: false, facultatif: true } ],   // facultatif : optionnel
  tresors: ["Idée de trésor 1", "…"],        // (optionnel) idées proposées au MJ, choix par bouton radio
  conseilCachettes: "…",                     // (optionnel) conseil affiché au MJ au-dessus des cachettes
  cachettes: [ { id: "c1", objet: "la carte postale n°1",
                 suggestions: [ { lieu: "Sous un coussin", indice: "Cherche là où on s'assoit tout doux." } ] } ],
  preparation: [ { id: "p1", titre: "…", texte: "…", materiel: ["boite"], cachette: "c1", imprimable: "carte1" } ],
  imprimables: [ { id: "carte1", titre: "Carte postale n°1", html: "<div class=\"ep-carte\">…</div>",
                   aLaMain: "Consigne pour recopier la fiche à la main" } ],
  intro: { titre: "…", texte: "…", audio: null },
  etapes: [ { id: "e1", titre: "…", recit: "lu à voix haute", consigne: "phrase courte",
              visuel: "🌸", cachette: "c1", type: "symboles",
              options: ["🌸", "⭐", "🐟"], reponse: ["🌸", "🐟", "🐟"],
              indices: ["{cachette}", "…", "…"], bravo: "…", savais: "Le savais-tu ? …",
              audio: "audio/e1.mp3" } ],      // (optionnel) mp3 prioritaire sur la synthèse vocale
  fin: { titre: "…", texte: "…", tampon: { texte: "JAPON", couleur: "#e8738a", emoji: "🗻" }, audio: null }
});
```

## Types d'étape

| type | saisie de l'enfant | `options` | `reponse` |
|---|---|---|---|
| `symboles` | taper une suite de pictos | liste de pictos (texte ou emoji) | tableau ordonné de pictos |
| `couleurs` | taper une suite de pastilles | noms de couleurs (`rouge`, `bleu`, `jaune`, `vert`, `orange`, `violet`, `rose`, `noir`, `blanc`, `marron`, `gris`, `turquoise`) ou `{valeur, hex, label}` | tableau ordonné de noms |
| `chiffres` | clavier géant 0-9 | — | chaîne de 1 à 4 chiffres, ex. `"7"`, `"476"` |
| `choix` | toucher la bonne image parmi 3-4 | pictos (ou `{valeur, visuel, label}`) | une valeur de `options` |
| `trouve` | gros bouton « J'ai trouvé `objet` ! », puis code | (facultatif, pour un code en pictos + `saisie`) | code en chiffres ; vide = le bouton suffit |
| `mj` | le maître du jeu appuie 1,2 s sur le bouton vert | — | — |

## Indices
- 3 coups de pouce gratuits par étape, affichés un par un.
- `{cachette}` est remplacé par l'indice du lieu choisi par le MJ (suggestion ou lieu saisi), `{lieu}` par le nom du lieu.

## Fiches imprimables
- `print.html?id=<id>` : page de garde (matériel, préparation, cachettes choisies) + une page A4 par fiche.
- `print.html?id=<id>&mode=main` : consigne `aLaMain` + le modèle dessiné à recopier.
- Classes prêtes à l'emploi (définies dans `print.css`) : `ep-carte`, `ep-entete`, `ep-num`, `ep-titre`, `ep-timbre`, `ep-corps`, `ep-texte`, `ep-petit`, `ep-svg`, `ep-pied`, `ep-decoupe`, `ep-carre`, `ep-etiquette`, `ep-code`, `ep-groupe`, `ep-point`. La couleur `--c` vaut la `couleur` de l'aventure.

## Écriture
- Formulation positive partout (« Presque ! Essaie encore »), phrases courtes, un fait « Le savais-tu ? » vrai et vérifiable.
- Vérifier : `python3 /opt/data/skills/productivity/formulation-positive/scripts/check_positif.py <texte.txt>` et `node tests/test.js` (contrôle de cohérence de toutes les aventures).
