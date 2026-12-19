/* ============================================================
   ART.JS — Tous les dessins de l'aventure, en SVG maison (aucune image
   à télécharger, aucun logo officiel : visuel neutre Atma Digital).
   ============================================================ */
(function () {
  "use strict";
  const S = (vb, body, cls, label) => '<svg class="' + (cls || "") + '" viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + (label || "") + '">' + body + '</svg>';

  // ---------- Ti Papang : jeune papangue (busard de Maillard) coiffé d'un petit casque ----------
  function papang(humeur) {
    const bec = '<path d="M62 49 q8 -1 11 4 q2 4 -1 9 q-1 -4 -4 -4 l-6 2z" fill="#3a3f4a" stroke="#22252c" stroke-width="1"/><path d="M61 49 q4 -1.5 6 .5 l-1 4 -5 .5z" fill="#ffc93c"/>'; // bec crochu de rapace + cire jaune
    const yeux = humeur === "joie"
      ? '<path d="M52 47 q4 -4 8 0" stroke="#2b1a08" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
      : '<circle cx="56" cy="47" r="4.2" fill="#fff8dc"/><circle cx="57" cy="47.5" r="2.4" fill="#2b1a08"/>';
    return S("0 0 120 120",
      '<ellipse cx="60" cy="112" rx="30" ry="5" fill="#0002"/>' +
      // ailes
      '<path d="M30 70 Q6 62 4 88 Q22 80 34 88z" fill="#7a5530"/><path d="M90 70 Q114 62 116 88 Q98 80 86 88z" fill="#7a5530"/>' +
      '<path d="M10 82 l6 -4 M16 86 l6 -5 M104 82 l-6 -4 M110 86 l-6 -5" stroke="#4e3418" stroke-width="2"/>' +
      // corps
      '<ellipse cx="60" cy="78" rx="27" ry="30" fill="#9c6c3c"/><ellipse cx="60" cy="86" rx="17" ry="20" fill="#e9d3a8"/>' +
      '<path d="M50 80 q3 3 6 0 M60 86 q3 3 6 0 M52 94 q3 3 6 0 M62 100 q3 3 6 0" stroke="#9c6c3c" stroke-width="2" fill="none"/>' +
      // pattes
      '<path d="M50 106 v6 M46 112 h9 M70 106 v6 M66 112 h9" stroke="#f2b630" stroke-width="3" stroke-linecap="round"/>' +
      // tête
      '<circle cx="60" cy="50" r="19" fill="#b07c46"/><path d="M44 54 q16 10 32 0 q-4 12 -16 12 q-12 0 -16 -12z" fill="#e9d3a8"/>' +
      yeux + '<g transform="translate(-8 0)">' + yeux.replace(/cx="56"/g, 'cx="48"').replace(/cx="57"/g, 'cx="49"').replace(/M52 47/g, "M44 47") + '</g>' + bec +
      // casque
      '<path d="M40 40 Q42 22 60 21 Q78 22 80 40 Q60 34 40 40z" fill="#d63a1f"/><path d="M36 41 Q60 33 84 41 Q60 38 36 41z" fill="#a82a14"/>' +
      '<rect x="57" y="23" width="6" height="12" rx="2" fill="#ffc93c"/>', "papang", "Ti Papang, un jeune papangue avec un petit casque rouge");
  }

  // ---------- Petit engin (décor, progression de l'appel) ----------
  function engin(couleur) {
    return S("0 0 80 40",
      '<rect x="2" y="10" width="54" height="20" rx="3" fill="' + (couleur || "#d63a1f") + '"/><path d="M56 14 h12 l8 9 v7 h-20z" fill="' + (couleur || "#d63a1f") + '"/>' +
      '<path d="M59 16 h8 l5 6 h-13z" fill="#cfe8ff"/><rect x="6" y="14" width="46" height="3" fill="#ffc93c"/>' +
      '<rect x="20" y="6" width="12" height="4" rx="1" fill="#3d7bff"/><circle cx="16" cy="31" r="6" fill="#222"/><circle cx="16" cy="31" r="2.5" fill="#bbb"/>' +
      '<circle cx="64" cy="31" r="6" fill="#222"/><circle cx="64" cy="31" r="2.5" fill="#bbb"/>', "engin", "Un engin de sapeurs-pompiers");
  }

  // ---------- Scène du témoin (étape 1) ----------
  function sceneTemoin() {
    return S("0 0 360 270",
      '<rect width="360" height="270" fill="#bfe3ff"/><circle cx="318" cy="38" r="18" fill="#ffe27a"/>' +
      '<path d="M0 170 Q90 150 180 168 T360 160 V270 H0z" fill="#7cc36a"/><rect x="0" y="232" width="360" height="38" fill="#b9a58a"/>' +
      // panneau du chemin
      '<rect x="14" y="150" width="6" height="82" fill="#6d5a45"/><rect x="4" y="128" width="140" height="28" rx="4" fill="#1f5fae" stroke="#fff" stroke-width="2.5"/>' +
      '<text x="74" y="147" textLength="126" lengthAdjust="spacingAndGlyphs" font-family="Arial,sans-serif" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">Chemin des Letchis</text>' +
      // case créole
      '<rect x="150" y="116" width="150" height="96" fill="#f7efd8" stroke="#7a6a4e" stroke-width="2"/>' +
      '<path d="M140 118 L225 70 L310 118z" fill="#c0392b" stroke="#7a2318" stroke-width="2"/>' +
      '<path d="M150 118 ' + Array.from({ length: 15 }, (_, i) => "q5 8 10 0").join(" ") + '" fill="none" stroke="#2f8f6b" stroke-width="3"/>' +
      '<rect x="210" y="160" width="30" height="52" fill="#2f8f6b"/><rect x="168" y="140" width="28" height="26" fill="#2f8f6b"/>' +
      // fenêtre en feu
      '<rect x="256" y="140" width="30" height="26" fill="#3b2a20"/><path d="M262 166 q-3 -12 6 -18 q-1 8 6 10 q3 -9 8 -12 q4 10 -2 20z" fill="#ff8a1e"/><path d="M267 166 q0 -7 5 -10 q1 5 4 6 q2 -3 3 -5 q2 6 -2 9z" fill="#ffd34d"/>' +
      // fumée
      '<g fill="#6f6f78" opacity=".85"><circle cx="276" cy="126" r="12"/><circle cx="290" cy="104" r="16"/><circle cx="270" cy="88" r="14"/><circle cx="296" cy="70" r="20"/><circle cx="280" cy="44" r="16"/></g>' +
      // portail + numéro 7
      '<rect x="96" y="184" width="40" height="48" fill="none" stroke="#5a5a5a" stroke-width="3"/><path d="M106 184 v48 M116 184 v48 M126 184 v48" stroke="#5a5a5a" stroke-width="2"/>' +
      '<rect x="98" y="160" width="36" height="24" rx="3" fill="#fff" stroke="#1f5fae" stroke-width="2.5"/><text x="116" y="179" font-family="Arial,sans-serif" font-size="20" font-weight="700" fill="#1f5fae" text-anchor="middle">7</text>' +
      // la dame assise qui tousse
      '<g transform="translate(40 196)"><ellipse cx="14" cy="30" rx="20" ry="7" fill="#0002"/><rect x="0" y="12" width="26" height="20" rx="8" fill="#8e44ad"/>' +
      '<circle cx="13" cy="4" r="10" fill="#8d5a3b"/><path d="M4 -2 q9 -12 18 0" fill="#ddd"/><circle cx="20" cy="-6" r="4" fill="#ddd"/>' +
      '<path d="M26 4 q6 -2 8 2 M27 9 q7 0 9 4" stroke="#444" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="-4" y="26" width="34" height="6" rx="3" fill="#5b2c6f"/></g>' +
      // l'enfant debout
      '<g transform="translate(150 188)"><circle cx="0" cy="0" r="8" fill="#c68642"/><path d="M-8 -3 q8 -10 16 0" fill="#2b1a08"/><rect x="-7" y="8" width="14" height="22" rx="5" fill="#f39c12"/>' +
      '<path d="M-7 12 l-9 -10 M7 12 l9 -6" stroke="#c68642" stroke-width="4" stroke-linecap="round"/><path d="M-4 30 v14 M4 30 v14" stroke="#34495e" stroke-width="5" stroke-linecap="round"/></g>',
      "scene", "La scène : au 7 chemin des Letchis, de la fumée sort de la fenêtre d'une case ; une dame assise tousse, un enfant est à côté d'elle");
  }

  // ---------- Dessins de mission (étape 2) ----------
  function mission(n) {
    const fond = '<rect width="240" height="150" rx="14" fill="#e8f4ff"/>';
    if (n === "vsav") return S("0 0 240 150", fond +
      '<rect x="0" y="110" width="240" height="40" fill="#c9c2b6"/><rect x="0" y="126" width="240" height="4" fill="#fff" opacity=".6"/>' +
      '<g transform="translate(70 104)"><rect x="0" y="-8" width="58" height="14" rx="7" fill="#2e86de"/><circle cx="66" cy="-2" r="9" fill="#a5694f"/><path d="M58 -6 h-2" stroke="#000"/></g>' +
      '<g transform="translate(170 64)"><circle r="10" fill="#e0ac69"/><rect x="-9" y="10" width="18" height="30" rx="6" fill="#27ae60"/><path d="M-9 18 l-16 14" stroke="#e0ac69" stroke-width="5" stroke-linecap="round"/><path d="M-4 40 v14 M4 40 v14" stroke="#34495e" stroke-width="5"/></g>' +
      '<text x="120" y="36" font-family="Arial,sans-serif" font-size="30" text-anchor="middle" fill="#c0392b" font-weight="700">!</text>', "dessin", "Une personne allongée par terre dans la rue, quelqu'un lui parle");
    if (n === "fpt") return S("0 0 240 150", fond +
      '<rect x="0" y="118" width="240" height="32" fill="#7cc36a"/><rect x="70" y="58" width="100" height="62" fill="#f7efd8" stroke="#7a6a4e" stroke-width="2"/><path d="M60 60 L120 24 L180 60z" fill="#c0392b"/>' +
      '<rect x="84" y="74" width="24" height="20" fill="#3b2a20"/><path d="M88 94 q-2 -12 6 -16 q0 6 5 8 q2 -7 6 -10 q3 9 -1 18z" fill="#ff8a1e"/>' +
      '<g fill="#6f6f78" opacity=".85"><circle cx="100" cy="50" r="10"/><circle cx="110" cy="30" r="13"/><circle cx="96" cy="14" r="11"/></g>' +
      '<rect x="128" y="88" width="22" height="32" fill="#2f8f6b"/>', "dessin", "Une maison dont la fenêtre est en feu, de la fumée sort");
    return S("0 0 240 150", fond +
      '<path d="M0 150 L0 96 Q70 50 150 70 T240 40 V150z" fill="#8bbf5a"/><path d="M0 150 L0 120 Q80 90 240 96 V150z" fill="#6aa043"/>' +
      [[60, 82], [92, 74], [124, 72], [158, 66]].map(p => '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><path d="M-10 6 q-2 -14 6 -18 q0 6 4 8 q2 -8 7 -10 q4 10 0 20z" fill="#ff8a1e"/><path d="M-5 6 q0 -7 4 -9 q1 4 3 5 q2 -3 3 -5 q2 6 -2 9z" fill="#ffd34d"/></g>').join("") +
      '<g fill="#8a8a93" opacity=".75"><circle cx="100" cy="44" r="12"/><circle cx="130" cy="30" r="15"/><circle cx="160" cy="22" r="12"/></g>' +
      '<path d="M190 100 l8 -30 l8 30z M200 104 l6 -22 l6 22z" fill="#2e6b2a"/>', "dessin", "Des broussailles en feu sur une pente, loin des maisons");
  }

  // ---------- Équipements (étape 2) ----------
  const ITEMS = {
    casque: '<path d="M10 34 Q12 10 32 9 Q52 10 54 34z" fill="#f4f4f4" stroke="#555" stroke-width="2"/><path d="M6 35 h52 v5 h-52z" fill="#888"/><path d="M14 36 q18 12 36 0 v4 q-18 10 -36 0z" fill="#ffd34d" opacity=".9"/>',
    cagoule: '<path d="M14 54 Q12 12 32 10 Q52 12 50 54z" fill="#e5e0d5" stroke="#777" stroke-width="2"/><ellipse cx="32" cy="30" rx="12" ry="8" fill="#c68642"/><circle cx="27" cy="29" r="2" fill="#222"/><circle cx="37" cy="29" r="2" fill="#222"/>',
    veste: '<path d="M18 12 L32 18 L46 12 L58 20 L52 34 L48 30 V56 H16 V30 L12 34 L6 20z" fill="#24324d" stroke="#111" stroke-width="1.5"/><rect x="16" y="40" width="32" height="5" fill="#ffd34d"/><rect x="16" y="47" width="32" height="2" fill="#ddd"/><path d="M32 18 V56" stroke="#111"/>',
    gants: '<path d="M14 54 V30 q0 -6 4 -6 v-8 q0 -4 3 -4 t3 4 v-4 q0 -4 3 -4 t3 4 v4 q0 -4 3 -4 t3 4 v10 q3 -6 6 -4 q3 2 0 10 l-6 12 v10z" fill="#3b3b3b"/><rect x="14" y="48" width="24" height="6" fill="#ffd34d"/>',
    pantalon: '<path d="M16 8 H48 L52 56 H36 L32 28 L28 56 H12z" fill="#24324d" stroke="#111" stroke-width="1.5"/><rect x="13" y="44" width="14" height="4" fill="#ffd34d"/><rect x="37" y="44" width="14" height="4" fill="#ffd34d"/>',
    bottes: '<path d="M8 12 h14 v34 h12 v10 h-26z" fill="#111"/><path d="M34 12 h14 v34 h12 v10 h-26z" fill="#111"/><rect x="8" y="22" width="14" height="3" fill="#ffd34d"/><rect x="34" y="22" width="14" height="3" fill="#ffd34d"/>',
    ari: '<rect x="20" y="8" width="16" height="44" rx="8" fill="#e7e7e7" stroke="#666" stroke-width="2"/><rect x="24" y="4" width="8" height="6" fill="#666"/><path d="M36 14 q14 4 12 20 q-1 10 -8 12" stroke="#222" stroke-width="3" fill="none"/><circle cx="40" cy="48" r="7" fill="#444"/><rect x="18" y="20" width="20" height="4" fill="#d63a1f"/>',
    tongs: '<ellipse cx="22" cy="34" rx="10" ry="20" fill="#3fb6e0"/><ellipse cx="44" cy="34" rx="10" ry="20" fill="#3fb6e0"/><path d="M22 22 l-7 12 M22 22 l7 12 M44 22 l-7 12 M44 22 l7 12" stroke="#f39c12" stroke-width="3"/>',
    casquette: '<path d="M10 36 Q12 14 32 14 Q50 14 52 36z" fill="#e74c3c"/><path d="M50 34 q10 0 12 6 h-14z" fill="#c0392b"/><circle cx="32" cy="15" r="3" fill="#c0392b"/>',
    lunettes: '<circle cx="20" cy="34" r="11" fill="#222"/><circle cx="44" cy="34" r="11" fill="#222"/><path d="M31 32 q1 -3 2 0 M9 32 l-6 -6 M55 32 l6 -6" stroke="#222" stroke-width="3" fill="none"/><path d="M14 30 l6 -3" stroke="#888" stroke-width="2"/>'
  };
  function item(id, label) { return S("0 0 64 64", ITEMS[id] || "", "item", label); }

  // Silhouette du sapeur-pompier : chaque pièce gagnée apparaît sur lui
  function pompier(portes) {
    const p = new Set(portes || []), g = (id, s) => p.has(id) ? s : "";
    return S("0 0 120 200",
      '<ellipse cx="60" cy="194" rx="34" ry="5" fill="#0002"/>' +
      // base : silhouette en pointillés
      '<g fill="none" stroke="#9aa6b8" stroke-width="2" stroke-dasharray="4 4"><circle cx="60" cy="34" r="16"/><path d="M36 58 h48 l10 54 h-12 l-4 -30 v40 h-36 v-40 l-4 30 h-12z"/><path d="M42 122 h36 l2 64 h-16 l-4 -46 l-4 46 h-16z"/></g>' +
      '<circle cx="60" cy="36" r="14" fill="#c68642"/>' +
      g("cagoule", '<path d="M44 44 Q42 18 60 18 Q78 18 76 44 q-2 10 -16 12 q-14 -2 -16 -12z" fill="#e5e0d5"/><ellipse cx="60" cy="36" rx="10" ry="7" fill="#c68642"/>') +
      '<circle cx="56" cy="35" r="1.8" fill="#222"/><circle cx="64" cy="35" r="1.8" fill="#222"/>' +
      g("pantalon", '<path d="M42 120 h36 l2 60 h-16 l-4 -44 l-4 44 h-16z" fill="#24324d"/><rect x="42" y="160" width="14" height="4" fill="#ffd34d"/><rect x="64" y="160" width="15" height="4" fill="#ffd34d"/>') +
      g("bottes", '<path d="M40 176 h18 v14 h-22 z M62 176 h18 l4 14 h-22z" fill="#111"/>') +
      g("veste", '<path d="M36 58 h48 l10 54 h-12 l-4 -30 v42 h-36 v-42 l-4 30 h-12z" fill="#24324d"/><rect x="40" y="104" width="40" height="5" fill="#ffd34d"/><rect x="28" y="98" width="10" height="4" fill="#ffd34d"/><rect x="82" y="98" width="10" height="4" fill="#ffd34d"/>') +
      g("ari", '<rect x="82" y="60" width="12" height="40" rx="6" fill="#e7e7e7" stroke="#666"/><path d="M82 64 q-10 -6 -14 -20" stroke="#222" stroke-width="3" fill="none"/><ellipse cx="60" cy="38" rx="9" ry="8" fill="#9fd0ff" opacity=".7" stroke="#333"/>') +
      g("gants", '<circle cx="30" cy="114" r="6" fill="#3b3b3b"/><circle cx="90" cy="114" r="6" fill="#3b3b3b"/>') +
      g("casque", '<path d="M42 30 Q44 12 60 11 Q76 12 78 30z" fill="#f4f4f4" stroke="#555" stroke-width="1.5"/><path d="M40 30 h40 v3 h-40z" fill="#888"/>'),
      "pompier", "Le sapeur-pompier à équiper");
  }

  // ---------- Écusson en 6 pièces (une pièce par étape) ----------
  const COULEURS = ["#d63a1f", "#1f5fae", "#2f8f6b", "#f39c12", "#8e44ad", "#c0392b"];
  function ecusson(pieces, taille) {
    const p = new Set(pieces || []), cx = 60, cy = 60, r = 54;
    let d = "";
    for (let i = 0; i < 6; i++) {
      const a0 = (i * 60 - 90) * Math.PI / 180, a1 = ((i + 1) * 60 - 90) * Math.PI / 180;
      const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const on = p.has(i + 1);
      d += '<path d="M' + cx + ' ' + cy + ' L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' L' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'z" fill="' + (on ? COULEURS[i] : "#e3e7ee") + '" stroke="#fff" stroke-width="3"/>';
      if (!on) { const mx = cx + r * .55 * Math.cos((a0 + a1) / 2), my = cy + r * .55 * Math.sin((a0 + a1) / 2); d += '<text x="' + mx.toFixed(1) + '" y="' + (my + 5).toFixed(1) + '" font-family="Arial,sans-serif" font-size="14" text-anchor="middle" fill="#9aa6b8">' + (i + 1) + '</text>'; }
    }
    d += '<circle cx="60" cy="60" r="16" fill="#fff"/><text x="60" y="66" font-family="Arial,sans-serif" font-size="16" font-weight="700" text-anchor="middle" fill="#13233f">18</text>';
    return S("0 0 120 120", d, "ecusson", "Écusson : " + p.size + " pièce(s) sur 6").replace("<svg ", '<svg width="' + (taille || 120) + '" height="' + (taille || 120) + '" ');
  }
  function cadenas() { return S("0 0 24 24", '<rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor"/><path d="M8 10 V7 a4 4 0 0 1 8 0 v3" stroke="currentColor" stroke-width="2.2" fill="none"/>', "ico", "Verrouillé"); }
  function picto(n) { // pictos des étapes (simples, lisibles en petit)
    const P = {
      1: '<rect x="7" y="2" width="10" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><text x="12" y="15" font-size="7" font-family="Arial" font-weight="700" text-anchor="middle" fill="currentColor">18</text>',
      2: '<path d="M2 8 h12 v8 h-12z M14 10 h4 l3 3 v3 h-7z" fill="currentColor"/><circle cx="6" cy="18" r="2" fill="currentColor"/><circle cx="17" cy="18" r="2" fill="currentColor"/>',
      3: '<rect x="9" y="3" width="6" height="18" fill="currentColor"/><rect x="3" y="9" width="18" height="6" fill="currentColor"/>',
      4: '<path d="M6 22 V2 h12 v20 M6 8 h12 M6 14 h12" stroke="currentColor" stroke-width="2" fill="none"/>',
      5: '<path d="M12 3 a9 9 0 1 0 9 9 a5 5 0 1 1 -9 -9z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/>',
      6: '<circle cx="8" cy="8" r="3" fill="currentColor"/><circle cx="16" cy="8" r="3" fill="currentColor"/><path d="M3 20 q5 -9 10 0 M11 20 q5 -9 10 0" stroke="currentColor" stroke-width="2" fill="none"/>',
      7: '<path d="M12 2 l3 6 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="currentColor"/>'
    };
    return S("0 0 24 24", P[n] || "", "ico", "");
  }
  window.Art = { papang, engin, sceneTemoin, mission, item, pompier, ecusson, cadenas, picto, COULEURS };
})();
