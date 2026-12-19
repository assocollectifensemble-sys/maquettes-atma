/* Animations SVG/CSS originales de la collection « Petit scientifique réunionnais ».
   Une aventure science choisit son animation par son nom : etape.animation = "volcan" | "digue" | "tourbillon" | "cyclone" | "case".
   Aucune image externe : tout est dessiné ici, en aplats, dans le style « carnet de voyage ». */
(function () {
  "use strict";
  var ENCRE = "#2f3e5c";

  function cadre(nom, contenu, titre) {
    return '<svg class="anim anim-' + nom + '" viewBox="0 0 320 200" role="img" aria-label="' + titre + '">' + contenu + "</svg>";
  }
  function maison(x, y, c) {
    return '<g class="maison"><rect x="' + x + '" y="' + y + '" width="22" height="18" rx="2" fill="' + c + '" stroke="' + ENCRE + '" stroke-width="2"/>' +
      '<path d="M' + (x - 4) + " " + (y + 1) + " L" + (x + 11) + " " + (y - 12) + " L" + (x + 26) + " " + (y + 1) + ' Z" fill="#d9653f" stroke="' + ENCRE + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<rect x="' + (x + 8) + '" y="' + (y + 8) + '" width="6" height="10" fill="' + ENCRE + '"/></g>';
  }
  function bulles(n, x0, larg) {
    var s = "";
    for (var i = 0; i < n; i++) {
      var x = x0 + (i * 37 % larg), r = 4 + (i % 3) * 2;
      s += '<circle class="bulle-anim" cx="' + x + '" cy="66" r="' + r + '" fill="' + (i % 2 ? "#f2b84b" : "#ffd7a1") + '" style="animation-delay:' + (i * 0.23).toFixed(2) + 's"/>';
    }
    return s;
  }

  var A = {
    /* L'éruption de mousse : bulles qui montent, coulées qui descendent. */
    volcan: function () {
      return cadre("volcan",
        '<rect width="320" height="200" fill="#a8d5e2"/>' +
        '<circle cx="270" cy="40" r="22" fill="#f2b84b"/>' +
        '<path d="M0 170 Q80 150 160 168 T320 160 L320 200 L0 200 Z" fill="#81b29a"/>' +
        '<path d="M70 178 L136 72 L184 72 L250 178 Z" fill="#8b5a2b" stroke="' + ENCRE + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M96 178 L140 100 L150 120 L162 96 L176 118 L224 178 Z" fill="#a06a3a" opacity=".6"/>' +
        '<ellipse cx="160" cy="72" rx="24" ry="7" fill="#5c3a1c" stroke="' + ENCRE + '" stroke-width="3"/>' +
        '<g class="mousse"><ellipse cx="160" cy="68" rx="26" ry="12" fill="#e04b3c"/><ellipse cx="150" cy="62" rx="12" ry="9" fill="#f08a2c"/><ellipse cx="170" cy="60" rx="10" ry="8" fill="#f2b84b"/></g>' +
        '<path class="coulee c1" d="M146 76 C138 100 124 120 118 150 C116 160 112 168 108 176" stroke="#e04b3c" stroke-width="12" stroke-linecap="round" fill="none"/>' +
        '<path class="coulee c2" d="M174 76 C184 104 194 124 204 148 C208 160 214 168 220 176" stroke="#f08a2c" stroke-width="10" stroke-linecap="round" fill="none"/>' +
        bulles(7, 140, 40) +
        maison(22, 158, "#fff8e8") + maison(276, 156, "#fde3a6"),
        "Un volcan qui fait déborder une mousse rouge et orange");
    },
    /* La digue qui guide la lave autour du village. */
    digue: function () {
      return cadre("digue",
        '<rect width="320" height="200" fill="#cfe3c4"/>' +
        '<path d="M0 0 L320 0 L320 40 Q160 64 0 40 Z" fill="#8b5a2b"/>' +
        '<path class="coulee c1" d="M160 30 C160 70 150 90 130 110 C110 130 70 140 40 190" stroke="#e04b3c" stroke-width="16" stroke-linecap="round" fill="none"/>' +
        '<path class="coulee c2" d="M162 30 C166 80 190 100 220 120 C250 140 270 160 290 190" stroke="#f08a2c" stroke-width="14" stroke-linecap="round" fill="none"/>' +
        '<path d="M120 96 Q160 120 204 104" stroke="#9e9e9e" stroke-width="14" stroke-linecap="round" fill="none"/>' +
        '<path d="M120 96 Q160 120 204 104" stroke="' + ENCRE + '" stroke-width="3" stroke-dasharray="4 8" fill="none"/>' +
        maison(130, 150, "#fff8e8") + maison(166, 156, "#fde3a6") + maison(150, 176, "#a8d5e2") +
        '<g class="etoile-digue"><path d="M160 126 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 Z" fill="#f2b84b" stroke="' + ENCRE + '" stroke-width="1.5"/></g>',
        "Une digue grise qui fait passer la lave à côté des maisons");
    },
    /* Le tourbillon dans la bouteille. */
    tourbillon: function () {
      var anneaux = "";
      for (var i = 0; i < 7; i++) {
        var y = 70 + i * 14, rx = 34 - i * 4.4;
        anneaux += '<ellipse class="anneau" cx="160" cy="' + y + '" rx="' + rx.toFixed(1) + '" ry="5" fill="none" stroke="#ffffff" stroke-width="3" style="animation-delay:' + (i * 0.09).toFixed(2) + 's"/>';
      }
      var paillettes = "";
      for (var k = 0; k < 8; k++) {
        paillettes += '<circle class="paillette" cx="160" cy="' + (78 + k * 10) + '" r="3" fill="' + (k % 2 ? "#f2b84b" : "#e8738a") + '" style="animation-delay:-' + (k * 0.17).toFixed(2) + 's;--rx:' + (30 - k * 3) + 'px"/>';
      }
      return cadre("tourbillon",
        '<rect width="320" height="200" fill="#fbf3e4"/>' +
        '<path d="M140 18 h40 v20 q30 14 30 40 v104 q0 12 -12 12 h-76 q-12 0 -12 -12 v-104 q0 -26 30 -40 Z" fill="#e8f4f8" stroke="' + ENCRE + '" stroke-width="3"/>' +
        '<rect x="136" y="8" width="48" height="16" rx="4" fill="#e8738a" stroke="' + ENCRE + '" stroke-width="3"/>' +
        '<path d="M113 62 q47 -8 94 0 v116 q0 10 -10 10 h-74 q-10 0 -10 -10 Z" fill="#3d7fd9" opacity=".75"/>' +
        anneaux + paillettes +
        '<g class="fleche-tourne"><path d="M232 70 a40 40 0 0 1 0 60" stroke="' + ENCRE + '" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M224 126 l8 6 4 -10" stroke="' + ENCRE + '" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>',
        "Un tourbillon blanc en forme d’entonnoir dans une bouteille d’eau bleue");
    },
    /* Le cyclone vu d'en haut : il tourne dans le sens des aiguilles d'une montre (hémisphère Sud). */
    cyclone: function () {
      var bras = "";
      for (var i = 0; i < 4; i++) {
        bras += '<path d="M160 100 C' + "190 96 214 74 210 46" + '" stroke="#ffffff" stroke-width="22" stroke-linecap="round" fill="none" opacity=".92" transform="rotate(' + (i * 90) + ' 160 100)"/>';
      }
      return cadre("cyclone",
        '<rect width="320" height="200" fill="#2f5d6e"/>' +
        '<path d="M40 150 q10 -16 26 -8 q12 -14 24 0 q8 14 -8 20 q-26 8 -42 -12 Z" fill="#81b29a" stroke="' + ENCRE + '" stroke-width="2"/>' +
        '<text x="66" y="184" font-size="13" font-family="Nunito, sans-serif" font-weight="800" fill="#fff8e8" text-anchor="middle">La Réunion</text>' +
        '<g class="spirale">' + bras + '<circle cx="160" cy="100" r="44" fill="#ffffff" opacity=".5"/></g>' +
        '<circle cx="160" cy="100" r="10" fill="#2f5d6e" stroke="#a8d5e2" stroke-width="3"/>' +
        '<g class="fleche-sens"><path d="M262 66 a52 52 0 0 1 0 72" stroke="#f2b84b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M252 134 l10 6 5 -12" stroke="#f2b84b" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
        '<text x="160" y="22" font-size="13" font-family="Nunito, sans-serif" font-weight="800" fill="#fff8e8" text-anchor="middle">L’œil, au centre, est calme</text>',
        "Un cyclone vu du ciel qui tourne comme les aiguilles d’une montre");
    },
    /* La petite case qui tient bon dans le vent. */
    "case": function () {
      var vents = "";
      for (var i = 0; i < 4; i++) {
        vents += '<path class="vent" d="M10 ' + (60 + i * 26) + ' q30 -10 60 0 t60 0" stroke="#a8d5e2" stroke-width="5" stroke-linecap="round" fill="none" style="animation-delay:' + (i * 0.3) + 's"/>';
      }
      return cadre("case",
        '<rect width="320" height="200" fill="#fbf3e4"/>' +
        '<path d="M0 170 H320 V200 H0 Z" fill="#81b29a"/>' + vents +
        '<g class="case-tient"><rect x="190" y="104" width="80" height="66" rx="4" fill="#f2b84b" stroke="' + ENCRE + '" stroke-width="3"/>' +
        '<path d="M180 108 L230 66 L280 108 Z" fill="#e04b3c" stroke="' + ENCRE + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<rect x="222" y="132" width="16" height="38" fill="' + ENCRE + '"/><rect x="198" y="118" width="16" height="14" fill="#a8d5e2" stroke="' + ENCRE + '" stroke-width="2"/>' +
        '<rect x="246" y="118" width="16" height="14" fill="#a8d5e2" stroke="' + ENCRE + '" stroke-width="2"/>' +
        '<path d="M186 106 L180 172 M274 106 L280 172" stroke="#8b5a2b" stroke-width="4" stroke-linecap="round"/></g>' +
        '<g class="etoile-case"><path d="M292 60 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 Z" fill="#f2b84b" stroke="' + ENCRE + '" stroke-width="1.5"/></g>',
        "Une petite case au toit rouge qui reste debout dans le vent");
    }
  };

  window.SCIENCE = {
    anim: function (nom) { return A[nom] ? A[nom]() : ""; },
    dessins: A,
    noms: Object.keys(A)
  };
})();
