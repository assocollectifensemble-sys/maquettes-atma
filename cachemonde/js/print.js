/* Page imprimable A4, générée entièrement depuis le fichier d'aventure. */
(function () {
  var q = new URLSearchParams(location.search);
  var id = q.get("id");
  var mode = q.get("mode") === "main" ? "main" : "imprimer";
  var zone = document.getElementById("fiches");

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function etat() { try { return JSON.parse(localStorage.getItem("escapehome.v1")) || {}; } catch (e) { return {}; } }
  function lieu(av, cid) {
    var c = (av.cachettes || []).filter(function (x) { return x.id === cid; })[0];
    if (!c) return "";
    var e = (etat().av || {})[av.id] || {};
    var ch = (e.cachettes || {})[cid];
    if (ch && ch.type === "perso" && ch.lieu) return ch.lieu;
    var s = (c.suggestions || [])[ch && ch.type === "suggestion" ? ch.index : 0];
    return s ? s.lieu : "";
  }

  window.chargerAventures().then(function (liste) {
    var av = liste.filter(function (a) { return a.id === id; })[0] || liste[0];
    if (!av) { zone.innerHTML = '<p class="charge">Choisis une aventure depuis l’appli 🙂</p>'; return; }
    document.title = "Fiches · " + av.titre;
    document.documentElement.style.setProperty("--c", av.couleur || "#e07a5f");
    document.getElementById("lien-imprimer").href = "print.html?id=" + encodeURIComponent(av.id);
    document.getElementById("lien-main").href = "print.html?id=" + encodeURIComponent(av.id) + "&mode=main";
    document.getElementById(mode === "main" ? "lien-main" : "lien-imprimer").classList.add("o-actif");

    var prepParImp = {};
    (av.preparation || []).forEach(function (p) { if (p.imprimable) prepParImp[p.imprimable] = p; });

    // Page de garde : matériel, préparation, cachettes
    var garde = '<section class="page garde"><div class="garde-tete"><div class="garde-pepin">' + PEPIN.velo() + '</div><div>' +
      '<div class="garde-app">' + esc(window.APP_NOM || "Escape Home") + ' · ' + esc(mode === "main" ? "version à recopier à la main" : "fiches à imprimer") + '</div>' +
      '<h1>' + esc(av.drapeau || "") + ' ' + esc(av.titre) + '</h1>' +
      '<p class="garde-infos">' + esc(av.age) + ' · jeu ' + esc(av.dureeJeu) + ' · préparation ' + esc(av.dureePrep) + ' · ' + esc(av.joueurs) + '</p></div></div>' +
      '<div class="colonnes"><div><h2>🧺 Matériel</h2><ul class="cases-liste">' + (av.materiel || []).map(function (m) {
        return '<li>' + esc(m.nom) + (m.aAcheter ? ' <em>(à acheter' + (m.prix ? ", " + esc(m.prix) : "") + ')</em>' : "") + '</li>';
      }).join("") + '</ul>' +
      ((av.tresors || []).length ? '<h2>🎁 Idées de trésor</h2><ul>' + av.tresors.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>' : "") +
      '</div><div><h2>✅ Préparation</h2><ol class="cases-liste">' + (av.preparation || []).map(function (p) {
        var l = p.cachette ? lieu(av, p.cachette) : "";
        return '<li><b>' + esc(p.titre) + '.</b> ' + esc(p.texte) + (l ? '<br><span class="lieu">📍 ' + esc(l) + '</span>' : "") + '</li>';
      }).join("") + '</ol>' +
      (av.conseilCachettes ? '<p class="conseil">💡 ' + esc(av.conseilCachettes) + '</p>' : "") + '</div></div></section>';

    var fiches = (av.imprimables || []).map(function (imp, i) {
      var p = prepParImp[imp.id];
      var l = p && p.cachette ? lieu(av, p.cachette) : "";
      var bandeau = '<div class="fiche-bandeau"><span>' + esc(imp.titre) + '</span>' + (l ? '<span class="lieu">📍 à cacher : ' + esc(l) + '</span>' : "") + '</div>';
      if (mode === "main") {
        return '<section class="fiche main">' + bandeau +
          '<div class="main-grille"><div class="main-consigne"><h3>✏️ À recopier</h3><p>' + esc(imp.aLaMain || "") + '</p></div>' +
          '<div class="main-modele"><div class="main-modele-titre">Modèle</div><div class="mini">' + imp.html + '</div></div></div></section>';
      }
      return '<section class="fiche">' + bandeau + '<div class="fiche-contenu">' + imp.html + '</div></section>';
    }).join("");
    zone.innerHTML = garde + fiches;
  });
})();
