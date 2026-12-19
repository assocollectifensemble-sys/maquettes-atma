/* Chargement des fichiers d'aventure listés dans config.js (window.AVENTURES_FICHIERS). */
(function () {
  window.AVENTURES = window.AVENTURES || [];
  window.chargerAventures = function (base) {
    base = base || "aventures/";
    var fichiers = (window.AVENTURES_FICHIERS || []).slice();
    return new Promise(function (resolve) {
      var i = 0;
      (function suivant() {
        if (i >= fichiers.length) { resolve(window.AVENTURES); return; }
        var s = document.createElement("script");
        s.src = base + fichiers[i++] + "?v=" + (window.APP_VERSION || "1");
        s.onload = suivant;
        s.onerror = function () { console.warn("Aventure à vérifier : " + s.src); suivant(); };
        document.head.appendChild(s);
      })();
    });
  };
})();
