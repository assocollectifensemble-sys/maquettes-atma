/* Pépin le hérisson voyageur — illustrations SVG originales (aplats, formes rondes).
   Aucune image externe : tout est dessiné ici, réutilisé par l'appli et la page d'impression. */
(function () {
  var C = {
    piquants: "#7a4b2a", corps: "#9b6a43", visage: "#f6dcb8", encre: "#2f3e5c",
    joue: "#f29a8e", echarpe: "#e0533d", cadre: "#e07a5f", moutarde: "#f2b84b",
    sauge: "#81b29a", ciel: "#a8d5e2", rose: "#e8738a", creme: "#fbf3e4"
  };

  function piquants(cx, cy, rIn, rOut, a0, a1, n) {
    var p = [];
    for (var i = 0; i <= 2 * n; i++) {
      var a = (a0 + (a1 - a0) * i / (2 * n)) * Math.PI / 180;
      var r = i % 2 ? rOut : rIn;
      p.push((cx + r * Math.cos(a)).toFixed(1) + "," + (cy - r * Math.sin(a)).toFixed(1));
    }
    return '<polygon points="' + p.join(" ") + '" fill="' + C.piquants + '" stroke="' + C.piquants + '" stroke-width="2" stroke-linejoin="round"/>';
  }

  /* Hérisson assis, tourné vers la droite, centre du corps (cx, cy). */
  function herisson(cx, cy, opts) {
    opts = opts || {};
    var s = "";
    // écharpe qui flotte derrière
    s += '<path d="M' + (cx + 4) + ' ' + (cy + 12) + ' C ' + (cx - 14) + ' ' + (cy + 6) + ', ' + (cx - 28) + ' ' + (cy + 18) + ', ' + (cx - 44) + ' ' + (cy + 8) +
      ' L ' + (cx - 40) + ' ' + (cy + 18) + ' C ' + (cx - 26) + ' ' + (cy + 26) + ', ' + (cx - 12) + ' ' + (cy + 16) + ', ' + (cx + 6) + ' ' + (cy + 20) + ' Z" fill="' + C.echarpe + '"/>';
    s += piquants(cx, cy, 24, 36, 210, 22, 17);
    s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="25" ry="24" fill="' + C.corps + '"/>';
    // visage en forme de goutte (museau pointu)
    s += '<path d="M' + (cx + 10) + ' ' + (cy - 20) + ' C ' + (cx + 30) + ' ' + (cy - 18) + ', ' + (cx + 44) + ' ' + (cy - 4) + ', ' + (cx + 53) + ' ' + (cy + 1) +
      ' C ' + (cx + 50) + ' ' + (cy + 12) + ', ' + (cx + 30) + ' ' + (cy + 24) + ', ' + (cx + 4) + ' ' + (cy + 24) + ' C ' + (cx - 6) + ' ' + (cy + 10) + ', ' + (cx - 2) + ' ' + (cy - 14) + ', ' + (cx + 10) + ' ' + (cy - 20) + ' Z" fill="' + C.visage + '"/>';
    // oreille
    s += '<circle cx="' + (cx + 12) + '" cy="' + (cy - 20) + '" r="6" fill="' + C.visage + '"/><circle cx="' + (cx + 12) + '" cy="' + (cy - 20) + '" r="3" fill="' + C.joue + '"/>';
    // nez, œil, joue, sourire
    s += '<circle cx="' + (cx + 53) + '" cy="' + (cy + 1) + '" r="5" fill="' + C.encre + '"/>';
    s += '<circle cx="' + (cx + 30) + '" cy="' + (cy - 5) + '" r="4" fill="' + C.encre + '"/><circle cx="' + (cx + 31.5) + '" cy="' + (cy - 6.5) + '" r="1.4" fill="#fff"/>';
    s += '<circle cx="' + (cx + 24) + '" cy="' + (cy + 8) + '" r="5" fill="' + C.joue + '" opacity=".75"/>';
    s += '<path d="M' + (cx + 38) + ' ' + (cy + 10) + ' q 5 4 10 -1" stroke="' + C.encre + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
    // nœud de l'écharpe
    s += '<path d="M' + (cx - 2) + ' ' + (cy + 14) + ' q 12 6 24 0 l 0 7 q -12 6 -24 0 z" fill="' + C.echarpe + '"/>';
    if (opts.bras) s += opts.bras;
    return s;
  }

  function roue(x, y, r) {
    var s = '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + C.encre + '" stroke-width="5"/>';
    for (var i = 0; i < 6; i++) {
      var a = i * Math.PI / 3;
      s += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + (r - 3) * Math.cos(a)).toFixed(1) + '" y2="' + (y + (r - 3) * Math.sin(a)).toFixed(1) + '" stroke="' + C.encre + '" stroke-width="1.4" opacity=".55"/>';
    }
    return s + '<circle cx="' + x + '" cy="' + y + '" r="3.5" fill="' + C.encre + '"/>';
  }

  /* Scène complète : Pépin à vélo avec sa remorque-cabane. */
  function velo(opts) {
    opts = opts || {};
    var cls = opts.classe ? ' class="' + opts.classe + '"' : "";
    var s = '<svg' + cls + ' viewBox="0 0 250 196" role="img" aria-label="Pépin le hérisson à vélo avec sa remorque-cabane" xmlns="http://www.w3.org/2000/svg">';
    s += '<ellipse cx="125" cy="186" rx="118" ry="7" fill="' + C.encre + '" opacity=".08"/>';
    // remorque-cabane
    s += '<line x1="95" y1="158" x2="58" y2="150" stroke="' + C.encre + '" stroke-width="4" stroke-linecap="round"/>';
    s += '<circle cx="52" cy="62" r="4" fill="#fff" opacity=".9"/><circle cx="58" cy="52" r="6" fill="#fff" opacity=".8"/><circle cx="66" cy="40" r="8" fill="#fff" opacity=".7"/>';
    s += '<rect x="44" y="70" width="8" height="18" rx="2" fill="' + C.sauge + '"/>';
    s += '<rect x="8" y="104" width="52" height="48" rx="8" fill="' + C.moutarde + '"/>';
    s += '<path d="M2 110 Q 34 70 66 110 Z" fill="' + C.cadre + '"/>';
    s += '<line x1="34" y1="84" x2="34" y2="62" stroke="' + C.encre + '" stroke-width="2.5" stroke-linecap="round"/><path d="M34 62 L 50 67 L 34 73 Z" fill="' + C.rose + '"/>';
    s += '<circle cx="23" cy="126" r="8" fill="' + C.ciel + '" stroke="' + C.creme + '" stroke-width="2.5"/>';
    s += '<rect x="39" y="120" width="13" height="32" rx="6.5" fill="' + C.sauge + '"/><circle cx="48" cy="137" r="1.6" fill="' + C.encre + '"/>';
    s += '<path d="M12 152 h44" stroke="' + C.encre + '" stroke-width="3" stroke-linecap="round" opacity=".25"/>';
    s += roue(32, 164, 14);
    // vélo
    s += roue(95, 158, 28) + roue(205, 158, 28);
    s += '<g stroke="' + C.cadre + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none">' +
      '<path d="M95 158 L140 158 L124 114 Z"/><path d="M126 118 L186 112 L140 158"/><path d="M186 112 L205 158"/></g>';
    s += '<path d="M186 112 L184 100" stroke="' + C.encre + '" stroke-width="4" stroke-linecap="round"/><path d="M176 99 Q 186 96 196 99" stroke="' + C.encre + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
    s += '<ellipse cx="121" cy="112" rx="11" ry="4" fill="' + C.encre + '"/>';
    s += '<circle cx="140" cy="158" r="6" fill="none" stroke="' + C.encre + '" stroke-width="3"/>';
    // jambe et pied
    s += '<path d="M130 106 L 146 148" stroke="' + C.piquants + '" stroke-width="9" stroke-linecap="round"/><ellipse cx="150" cy="150" rx="7" ry="4" fill="' + C.encre + '"/>';
    s += herisson(121, 87, { bras: '<path d="M140 101 Q 162 108 180 99" stroke="' + C.visage + '" stroke-width="7" fill="none" stroke-linecap="round"/>' });
    s += '</svg>';
    return s;
  }

  /* Pépin debout qui fait coucou (pour les messages et la fin). */
  function coucou(opts) {
    opts = opts || {};
    var cls = opts.classe ? ' class="' + opts.classe + '"' : "";
    var s = '<svg' + cls + ' viewBox="40 20 140 130" role="img" aria-label="Pépin le hérisson fait coucou" xmlns="http://www.w3.org/2000/svg">';
    s += '<ellipse cx="110" cy="142" rx="44" ry="6" fill="' + C.encre + '" opacity=".1"/>';
    s += '<ellipse cx="96" cy="136" rx="10" ry="6" fill="' + C.encre + '"/><ellipse cx="124" cy="136" rx="10" ry="6" fill="' + C.encre + '"/>';
    s += '<path d="M98 110 L 96 132 M122 110 L 124 132" stroke="' + C.corps + '" stroke-width="9" stroke-linecap="round"/>';
    s += herisson(100, 92, { bras: '<path d="M126 104 Q 142 92 146 70" stroke="' + C.visage + '" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="146" cy="66" r="6" fill="' + C.visage + '"/>' });
    s += '</svg>';
    return s;
  }

  /* Tête seule, pour les icônes et les petits badges. */
  function tete(opts) {
    opts = opts || {};
    var cls = opts.classe ? ' class="' + opts.classe + '"' : "";
    return '<svg' + cls + ' viewBox="70 44 100 90" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + herisson(110, 92, {}) + '</svg>';
  }

  window.PEPIN = { velo: velo, coucou: coucou, tete: tete, couleurs: C };
})();
