/* ============================================================
   ART.JS — dessins SVG maison (aucune image externe)
   Ti Zistwar : petit livre vivant, marque-page en guise de mèche.
   ============================================================ */
(function () {
  "use strict";
  const NUIT = "#1F3A5F", NUITF = "#142740", LUNE = "#F2C14E", CORAIL = "#E0694F", LAGON = "#3FA7A0", PAPIER = "#FBF6EC";

  function tizistwar(o) {
    o = o || {}; const h = o.humeur || "joie";
    const bouche = h === "bravo" ? '<path d="M84 122 Q100 142 116 122 Z" fill="#7a2b22"/>'
      : h === "malice" ? '<path d="M86 124 Q102 134 116 120" stroke="#3a2a1a" stroke-width="4" fill="none" stroke-linecap="round"/>'
      : '<path d="M86 122 Q100 134 114 122" stroke="#3a2a1a" stroke-width="4" fill="none" stroke-linecap="round"/>';
    return `<svg viewBox="0 0 200 200" role="img" aria-label="Ti Zistwar, le gardien des histoires">
      <ellipse cx="100" cy="186" rx="52" ry="8" fill="rgba(0,0,0,.12)"/>
      <g class="flotte">
        <path d="M128 20 L140 20 L140 70 L134 62 L128 70 Z" fill="${CORAIL}"/>
        <rect x="42" y="36" width="116" height="134" rx="14" fill="${NUIT}"/>
        <rect x="50" y="44" width="100" height="118" rx="8" fill="${PAPIER}"/>
        <path d="M100 44 V162" stroke="#e5dcc8" stroke-width="3"/>
        <g class="cligne"><circle cx="80" cy="96" r="9" fill="#2b2620"/><circle cx="120" cy="96" r="9" fill="#2b2620"/>
          <circle cx="83" cy="93" r="3" fill="#fff"/><circle cx="123" cy="93" r="3" fill="#fff"/></g>
        <circle cx="68" cy="114" r="7" fill="${CORAIL}" opacity=".35"/><circle cx="132" cy="114" r="7" fill="${CORAIL}" opacity=".35"/>
        ${bouche}
        <path d="M42 110 Q20 ${h === "bravo" ? 70 : 118} 26 ${h === "bravo" ? 60 : 130}" stroke="${NUIT}" stroke-width="9" fill="none" stroke-linecap="round"/>
        <path d="M158 110 Q180 ${h === "bravo" ? 70 : 118} 174 ${h === "bravo" ? 60 : 130}" stroke="${NUIT}" stroke-width="9" fill="none" stroke-linecap="round"/>
        <text x="100" y="158" text-anchor="middle" font-size="11" fill="${NUIT}" font-weight="700">✦ ✦ ✦</text>
      </g></svg>`;
  }

  function biblio() {
    return `<svg viewBox="0 0 400 240" role="img" aria-label="La bibliothèque la nuit, des livres qui s'envolent">
      <defs><linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${NUITF}"/><stop offset="1" stop-color="#2d5a85"/></linearGradient></defs>
      <rect width="400" height="240" fill="url(#ciel)"/>
      <circle cx="330" cy="52" r="26" fill="${LUNE}" class="lueur"/>
      ${[[40, 30], [90, 60], [150, 22], [220, 48], [270, 20], [370, 110], [20, 90]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2" fill="#fff" opacity=".8"/>`).join("")}
      <path d="M0 190 Q100 170 200 186 T400 180 V240 H0Z" fill="#26486c"/>
      <rect x="90" y="96" width="220" height="110" rx="6" fill="#f3e9d6"/>
      <rect x="90" y="96" width="220" height="16" fill="${CORAIL}"/>
      <rect x="110" y="124" width="50" height="40" rx="4" fill="${LUNE}" opacity=".85"/>
      <rect x="175" y="124" width="50" height="40" rx="4" fill="${LUNE}" opacity=".85"/>
      <rect x="240" y="124" width="50" height="40" rx="4" fill="${LUNE}" opacity=".85"/>
      <rect x="182" y="170" width="36" height="36" rx="3" fill="${NUIT}"/>
      ${[0, 1, 2, 3, 4].map(i => `<rect x="${114 + i * 9}" y="${140 - (i % 2) * 6}" width="7" height="${24 + (i % 2) * 6}" fill="${[NUIT, CORAIL, LAGON, "#8E2F3C", "#5B4A7A"][i]}"/>`).join("")}
      <text x="200" y="108" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" letter-spacing="1">BIBLIOTHÈQUE</text>
      <g class="page-vole"><path d="M60 70 l22 -8 l4 14 l-22 8z" fill="${PAPIER}"/><path d="M62 72 l18 -6" stroke="#cbbfa6"/></g>
      <g class="page-vole" style="animation-delay:-3s"><path d="M300 100 l20 6 l-5 14 l-20 -6z" fill="${PAPIER}"/></g>
      <g class="lueur"><circle cx="250" cy="78" r="5" fill="${LUNE}"/><circle cx="150" cy="70" r="4" fill="${LUNE}"/></g>
      <path d="M10 220 Q30 190 50 220" stroke="#3f6b49" stroke-width="6" fill="none"/>
      <path d="M350 222 Q370 186 392 222" stroke="#3f6b49" stroke-width="6" fill="none"/>
    </svg>`;
  }

  // plan stylisé : 4 espaces sur 2 niveaux
  function carte(etat) {
    const P = { rayon: [100, 160], contes: [300, 160], etage: [100, 60], atelier: [300, 60] };
    const nom = { rayon: "Albums", contes: "Salle des contes", etage: "Documentaires", atelier: "Atelier" };
    return `<svg viewBox="0 0 400 220" role="img" aria-label="Plan stylisé de la bibliothèque sur 2 niveaux">
      <rect width="400" height="220" fill="#f3e9d6"/>
      <rect x="14" y="14" width="372" height="92" rx="12" fill="#e7dcc4" stroke="${NUIT}" stroke-width="2" stroke-dasharray="6 5"/>
      <rect x="14" y="116" width="372" height="92" rx="12" fill="#efe5d0" stroke="${NUIT}" stroke-width="2"/>
      <text x="26" y="32" font-size="11" font-weight="800" fill="${NUIT}">ÉTAGE</text>
      <text x="26" y="134" font-size="11" font-weight="800" fill="${NUIT}">REZ-DE-CHAUSSÉE</text>
      <path d="M100 160 C180 200 220 200 300 160 C340 120 340 100 300 60 C220 30 180 30 100 60" stroke="${CORAIL}" stroke-width="3" fill="none" stroke-dasharray="7 6"/>
      ${Object.keys(P).map((id, i) => {
        const e = etat[id], c = e === "fait" ? "#3f8f4f" : e === "jouable" ? CORAIL : "#a39a8c";
        return `<g class="pin" data-etape="${id}">${e === "jouable" ? `<circle class="halo" cx="${P[id][0]}" cy="${P[id][1]}" r="18" fill="${CORAIL}" opacity=".5"/>` : ""}
          <circle cx="${P[id][0]}" cy="${P[id][1]}" r="17" fill="${c}" stroke="#fff" stroke-width="3"/>
          <text x="${P[id][0]}" y="${P[id][1] + 5}" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">${e === "fait" ? "✓" : e === "verrou" ? "🔒" : i + 1}</text>
          <text x="${P[id][0]}" y="${P[id][1] + 34}" text-anchor="middle" font-size="11" font-weight="700" fill="${NUIT}">${nom[id]}</text></g>`;
      }).join("")}
    </svg>`;
  }

  // dos d'album pour le jeu de rangement
  function dos(l) {
    return `<svg viewBox="0 0 60 150" aria-hidden="true"><rect x="4" y="4" width="52" height="142" rx="5" fill="${l.c}"/>
      <rect x="4" y="18" width="52" height="4" fill="rgba(255,255,255,.35)"/><rect x="4" y="128" width="52" height="4" fill="rgba(255,255,255,.35)"/>
      <rect x="10" y="98" width="40" height="22" rx="3" fill="#fff"/><text x="30" y="114" text-anchor="middle" font-size="13" font-weight="900" fill="#222">${l.cote}</text>
      <text transform="translate(34 92) rotate(-90)" font-size="9" fill="#fff" font-weight="700">${l.titre.length > 20 ? l.titre.slice(0, 19) + "…" : l.titre}</text></svg>`;
  }

  // l'image-souvenir, qui reprend ses couleurs éclat après éclat (n sur 4)
  function souvenir(n) {
    const g = i => n > i ? "" : ' style="filter:grayscale(1);opacity:.45"';
    return `<svg class="souvenir" viewBox="0 0 320 220" role="img" aria-label="Le souvenir de Ti Zistwar, ${n} éclat${n > 1 ? "s" : ""} sur 4">
      <rect x="6" y="6" width="308" height="208" rx="14" fill="#fff" stroke="${NUIT}" stroke-width="4"/>
      <g${g(0)}><rect x="16" y="16" width="288" height="188" rx="8" fill="${NUITF}"/><circle cx="250" cy="56" r="22" fill="${LUNE}"/></g>
      <g${g(1)}><rect x="70" y="40" width="20" height="120" fill="#6b4a2e"/><circle cx="80" cy="56" r="50" fill="#2f6a3e"/>
        ${[[60, 40], [96, 50], [74, 72], [104, 30]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#c9343d"/>`).join("")}</g>
      <g${g(2)}><path d="M16 170 Q160 150 304 172 V204 H16Z" fill="#4c7a3f"/>
        <circle cx="150" cy="150" r="20" fill="#8B5E3C"/><circle cx="150" cy="118" r="16" fill="#8B5E3C"/><path d="M136 112 Q150 96 164 112" fill="#eee"/>
        <circle cx="178" cy="154" r="12" fill="#c58d5d"/><circle cx="178" cy="134" r="10" fill="#c58d5d"/></g>
      <g${g(3)}><rect x="150" y="150" width="30" height="20" fill="${PAPIER}" stroke="${CORAIL}" stroke-width="2"/>
        <path d="M200 100 q16 -26 30 -4" stroke="#bbb" stroke-width="3" fill="none"/>${[0, 1, 2].map(i => `<circle cx="${210 + i * 30}" cy="${180 - i * 8}" r="3" fill="${LUNE}" class="lueur"/>`).join("")}</g>
    </svg>`;
  }

  function eclats(n) {
    return [0, 1, 2, 3].map(i => `<span class="${i < n ? "on" : ""}" aria-hidden="true">${i < n ? "✨" : ""}</span>`).join("");
  }

  function sceau() {
    return `<svg class="d-sceau" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" fill="${CORAIL}"/><circle cx="40" cy="40" r="27" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/><text x="40" y="47" text-anchor="middle" font-size="22" fill="#fff">📖</text></svg>`;
  }

  window.Art = { tizistwar, biblio, carte, dos, souvenir, eclats, sceau };
})();
