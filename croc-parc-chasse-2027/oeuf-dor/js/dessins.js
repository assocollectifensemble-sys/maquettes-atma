/* ============================================================
   DESSINS.JS — SVG maison de l'Opération Œuf d'Or
   Œuf doré animé, couveuse, objets d'inventaire, superpositions RA
   (rayons X du croco, ocelles, 3e œil), plan schématique.
   ============================================================ */

const Dessins = (() => {
  let uid = 0;
  const id = p => `${p}${++uid}`;

  // ---------- L'Œuf d'Or (animé en CSS : .oeuf-or) ----------
  function oeufOr(opts = {}) {
    const g = id("og"), r = id("or"), b = id("ob");
    return `<svg class="oeuf-or ${opts.classe || ""}" viewBox="0 0 200 250" role="img" aria-label="L'Œuf d'Or">
      <defs>
        <radialGradient id="${g}" cx="38%" cy="30%" r="75%">
          <stop offset="0" stop-color="#fff7c2"/><stop offset=".25" stop-color="#ffd84a"/>
          <stop offset=".65" stop-color="#e0a412"/><stop offset="1" stop-color="#9a6a05"/>
        </radialGradient>
        <linearGradient id="${r}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <clipPath id="${b}"><path d="M100 12 C 152 12 186 96 186 150 C 186 206 148 240 100 240 C 52 240 14 206 14 150 C 14 96 48 12 100 12 Z"/></clipPath>
      </defs>
      <ellipse class="oeuf-ombre" cx="100" cy="244" rx="64" ry="7" fill="rgba(80,50,0,.22)"/>
      <g class="oeuf-corps">
        <path d="M100 12 C 152 12 186 96 186 150 C 186 206 148 240 100 240 C 52 240 14 206 14 150 C 14 96 48 12 100 12 Z" fill="url(#${g})" stroke="#b07d0a" stroke-width="3"/>
        <g clip-path="url(#${b})">
          <path d="M14 128 q 21 -16 43 0 t 43 0 t 43 0 t 43 0" stroke="#fff3b0" stroke-width="7" fill="none" opacity=".75"/>
          <path d="M14 172 q 21 14 43 0 t 43 0 t 43 0 t 43 0" stroke="#c98d0c" stroke-width="5" fill="none" opacity=".6"/>
          ${[[60, 96], [140, 100], [100, 150], [56, 200], [146, 196]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#fff0a0" opacity=".55"/>`).join("")}
          <rect class="oeuf-reflet" x="-80" y="0" width="60" height="260" fill="url(#${r})" transform="skewX(-18)"/>
        </g>
        <ellipse cx="70" cy="62" rx="16" ry="26" fill="#fff" opacity=".55" transform="rotate(-24 70 62)"/>
      </g>
      ${[[24, 40], [178, 60], [186, 200], [18, 214]].map(([x, y], i) => `<path class="etincelle" style="--d:${i * .45}s" d="M${x} ${y - 10} L ${x + 3} ${y - 3} L ${x + 10} ${y} L ${x + 3} ${y + 3} L ${x} ${y + 10} L ${x - 3} ${y + 3} L ${x - 10} ${y} L ${x - 3} ${y - 3} Z" fill="#fff6b8"/>`).join("")}
    </svg>`;
  }

  // ---------- La couveuse (s'ouvre avec la classe .ouverte) ----------
  function couveuse() {
    const v = id("cv"), l = id("cl");
    return `<svg class="couveuse-svg" viewBox="0 0 300 250" role="img" aria-label="La couveuse du parc">
      <defs>
        <linearGradient id="${v}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9f4ff" stop-opacity=".9"/><stop offset="1" stop-color="#9fd8f0" stop-opacity=".55"/></linearGradient>
        <radialGradient id="${l}" cx="50%" cy="0%" r="90%"><stop offset="0" stop-color="#ffe08a" stop-opacity=".95"/><stop offset="1" stop-color="#ffb627" stop-opacity="0"/></radialGradient>
      </defs>
      <rect x="20" y="196" width="260" height="40" rx="14" fill="#2f8f4e"/>
      <rect x="20" y="196" width="260" height="12" rx="6" fill="#43b36a"/>
      <circle cx="58" cy="216" r="9" fill="#ffd166"/><circle cx="84" cy="216" r="9" fill="#ff8a5c"/>
      <rect x="210" y="206" width="54" height="20" rx="6" fill="#163d24"/>
      <text x="237" y="221" text-anchor="middle" font-size="14" font-weight="800" fill="#7dffa8">37,5°</text>
      <rect x="40" y="96" width="220" height="104" rx="10" fill="#fff6dc"/>
      <path d="M60 196 q 30 -24 60 -6 q 30 -22 60 -4 q 30 -20 60 4 Z" fill="#e8c27a"/>
      <path d="M60 196 q 20 -14 40 -4 M150 194 q 26 -16 50 0" stroke="#c99a46" stroke-width="3" fill="none"/>
      <rect x="40" y="96" width="220" height="104" rx="10" fill="url(#${l})"/>
      <g class="couveuse-couvercle">
        <path d="M30 100 C 30 30 270 30 270 100 Z" fill="url(#${v})" stroke="#4fa8c9" stroke-width="5"/>
        <path d="M70 82 C 80 56 120 46 150 46" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>
        <rect x="132" y="30" width="36" height="16" rx="8" fill="#2f8f4e"/>
        <circle cx="150" cy="38" r="5" fill="#ffd166"/>
      </g>
      <rect x="26" y="94" width="248" height="10" rx="5" fill="#2f8f4e"/>
    </svg>`;
  }

  // ---------- Objets d'inventaire ----------
  function cle(c1, c2, n) {
    const g = id("k");
    return `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
      <circle cx="38" cy="44" r="28" fill="url(#${g})" stroke="#fff" stroke-width="4"/>
      <circle cx="38" cy="44" r="11" fill="#fff8e6"/>
      <path d="M60 60 L 104 104" stroke="url(#${g})" stroke-width="14" stroke-linecap="round"/>
      <path d="M86 86 l 12 -12 M 96 96 l 10 -10" stroke="url(#${g})" stroke-width="10" stroke-linecap="round"/>
      <text x="38" y="100" text-anchor="middle" font-size="26" font-weight="900" fill="${c2}" stroke="#fff" stroke-width="5" paint-order="stroke">${n}</text>
    </svg>`;
  }
  const objets = {
    loupe: () => `<svg viewBox="0 0 120 120" aria-hidden="true">
      <path d="M70 70 L 106 106" stroke="#8a4b1c" stroke-width="16" stroke-linecap="round"/>
      <path d="M70 70 L 106 106" stroke="#c07a3e" stroke-width="8" stroke-linecap="round"/>
      <circle cx="48" cy="48" r="36" fill="#cfeeff" stroke="#d4a017" stroke-width="9"/>
      <path d="M28 40 q 8 -16 24 -16" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/></svg>`,
    cleRouge: () => cle("#ff7a6b", "#c8221a", 12),
    cleBleue: () => cle("#6fc2ff", "#1d5fc4", 30),
    carte42: () => `<svg viewBox="0 0 120 120" aria-hidden="true">
      <rect x="14" y="16" width="92" height="90" rx="12" fill="#fff6dc" stroke="#d4a017" stroke-width="5"/>
      <path d="M14 40 h 92" stroke="#d4a017" stroke-width="4"/>
      ${[56, 72, 88].map(y => `<path d="M26 ${y} h 68" stroke="#e5c780" stroke-width="5" stroke-linecap="round"/>`).join("")}
      <ellipse cx="30" cy="28" rx="7" ry="9" fill="#ffcd3c"/>
      <text x="74" y="35" text-anchor="middle" font-size="20" font-weight="900" fill="#9a6a05">42</text></svg>`,
    motPasse: () => `<svg viewBox="0 0 120 120" aria-hidden="true">
      <path d="M60 108 C 40 84 16 62 16 36 a 44 30 0 0 1 88 0 C 104 62 80 84 60 108 Z" fill="#2f7d4a"/>
      <ellipse cx="60" cy="42" rx="28" ry="30" fill="#e8c547"/><ellipse cx="60" cy="44" rx="21" ry="23" fill="#1aa38a"/>
      <ellipse cx="60" cy="47" rx="14" ry="15" fill="#1d4fa8"/>
      <text x="60" y="55" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">A B C</text></svg>`,
    nid: () => `<svg viewBox="0 0 120 120" aria-hidden="true">
      <ellipse cx="60" cy="58" rx="22" ry="28" fill="#ffd84a" stroke="#b07d0a" stroke-width="3"/>
      <path d="M12 74 C 30 104 90 104 108 74 C 90 84 30 84 12 74 Z" fill="#a8743a"/>
      <path d="M14 76 q 20 10 46 4 t 46 -4 M 22 88 q 18 8 38 2 t 40 -2" stroke="#7a4f22" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M20 70 l 18 6 M 100 70 l -20 8 M 50 84 l 20 -6" stroke="#d8a45a" stroke-width="3" stroke-linecap="round"/></svg>`,
    chiffre: (n, c) => `<svg viewBox="0 0 120 120" aria-hidden="true">
      <path d="M60 10 L 104 34 L 104 86 L 60 110 L 16 86 L 16 34 Z" fill="${c}" stroke="#fff" stroke-width="5"/>
      <text x="60" y="78" text-anchor="middle" font-size="54" font-weight="900" fill="#fff" stroke="rgba(0,0,0,.25)" stroke-width="3" paint-order="stroke">${n}</text></svg>`
  };

  // ---------- RA : rayons X du croco (superposition) ----------
  function rayonsX(chiffre) {
    const ct = Array.from({ length: 9 }, (_, i) => `<path d="M${-104 + i * 26} -26 q 6 26 0 52" stroke-width="5"/>`).join("");
    return `<svg class="rx-svg" viewBox="-160 -110 320 220" aria-hidden="true">
      <g class="rx-squelette" stroke="#bff6ff" fill="none" stroke-linecap="round">
        <path d="M-150 0 C -120 -10 -90 -8 -60 -6 L 110 -4 C 130 -4 146 -2 156 6" stroke-width="7"/>
        ${ct}
        <path d="M110 -4 l 36 -16 l 10 12 l -34 14 z M110 4 l 40 10" stroke-width="5"/>
        <circle cx="128" cy="-10" r="6" stroke-width="4"/>
        <path d="M-50 26 l -14 40 l -14 6 M 60 26 l 12 40 l 14 6 M -40 -30 l -16 -36 M 70 -30 l 16 -36" stroke-width="6"/>
      </g>
      <g class="rx-pierre">
        <ellipse cx="0" cy="8" rx="44" ry="34" fill="#9aa6b2" stroke="#fff" stroke-width="4"/>
        <ellipse cx="-12" cy="-4" rx="14" ry="8" fill="#c3ccd5"/>
        <text x="0" y="28" text-anchor="middle" font-size="52" font-weight="900" fill="#ffd84a" stroke="#6b4a00" stroke-width="3" paint-order="stroke">${chiffre}</text>
      </g>
    </svg>`;
  }

  // ---------- RA : ocelle à lettre (roue du paon) ----------
  function ocelle(lettre) {
    return `<svg viewBox="-30 -36 60 72" aria-hidden="true">
      <ellipse rx="26" ry="32" fill="#e8c547"/><ellipse rx="20" ry="25" fill="#1aa38a"/>
      <ellipse rx="13" ry="17" cy="2" fill="#1d4fa8"/>
      <text y="11" text-anchor="middle" font-size="26" font-weight="900" fill="#fff">${lettre}</text></svg>`;
  }

  // ---------- L'oie dessine un chiffre dans le ciel ----------
  function chiffreCiel(n) {
    return `<svg class="ciel-chiffre" viewBox="0 0 120 140" aria-hidden="true">
      <text x="60" y="118" text-anchor="middle" font-size="130" font-weight="900" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="6 9" stroke-linecap="round">${n}</text></svg>`;
  }

  // ---------- Thermomètre de la couveuse ----------
  function thermometre() {
    return `<svg class="thermo-svg" viewBox="0 0 300 74" aria-hidden="true">
      <rect x="10" y="22" width="280" height="26" rx="13" fill="#e9eef2"/>
      <rect x="10" y="22" width="102" height="26" rx="13" fill="#7cc7ff"/>
      <rect x="112" y="22" width="76" height="26" fill="#4cc38a"/>
      <rect x="188" y="22" width="102" height="26" rx="13" fill="#ff8a5c"/>
      <text x="56" y="16" font-size="14" font-weight="800" fill="#1d5fc4" text-anchor="middle">frais</text>
      <text x="150" y="16" font-size="14" font-weight="800" fill="#1f8a57" text-anchor="middle">parfait</text>
      <text x="244" y="16" font-size="14" font-weight="800" fill="#c8411a" text-anchor="middle">chaud</text>
      <g class="thermo-aiguille"><path d="M0 14 L 0 56" stroke="#2a2622" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="62" r="8" fill="#2a2622"/></g>
    </svg>`;
  }

  // ---------- Plan schématique ----------
  function plan(stations, faites, cible) {
    return `<svg class="plan-svg" viewBox="0 0 100 100" role="img" aria-label="Plan schématique du parc avec les balises">
      <rect x="0" y="0" width="100" height="100" rx="6" fill="#bfe8a8"/>
      <path d="M4 30 C 20 26 30 50 18 64 C 10 74 4 70 4 60 Z" fill="#7cc7ff"/>
      <path d="M20 66 C 34 60 40 76 30 84 C 22 90 12 84 20 66 Z" fill="#7cc7ff"/>
      <path d="M8 96 C 30 60 60 70 70 40 S 90 10 96 6" stroke="#f3dfae" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M30 70 C 40 60 60 56 84 44" stroke="#f3dfae" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${[[12, 12], [40, 10], [90, 24], [70, 92], [6, 84], [94, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#5aa84a"/><circle cx="${x + 3}" cy="${y - 2}" r="4" fill="#78c25e"/>`).join("")}
      <rect x="2" y="88" width="16" height="10" rx="2" fill="#fff6dc"/><text x="10" y="95" font-size="4" text-anchor="middle" font-weight="800" fill="#7a4f22">Accueil</text>
      ${stations.map(s => {
        const fait = faites.includes(s.id), ici = cible === s.id;
        return `<g class="plan-balise${fait ? " faite" : ""}${ici ? " ici" : ""}" transform="translate(${s.plan[0]} ${s.plan[1]})">
          <circle r="${ici ? 6.5 : 5.2}" fill="${fait ? "#fff" : s.couleur}" stroke="${s.couleur}" stroke-width="1.6"/>
          <text y="2" font-size="5.6" text-anchor="middle" font-weight="900" fill="${fait ? s.couleur : "#fff"}">${fait ? "✓" : s.b}</text></g>`;
      }).join("")}
    </svg>`;
  }

  function etoile(pleine) {
    return `<svg viewBox="0 0 60 60" class="etoile${pleine ? " pleine" : ""}" aria-hidden="true"><path d="M30 4 L 37.6 21.6 L 56.6 23 L 42.2 35.6 L 46.4 54.4 L 30 44.4 L 13.6 54.4 L 17.8 35.6 L 3.4 23 L 22.4 21.6 Z" fill="${pleine ? "#ffcd3c" : "#efe6cf"}" stroke="${pleine ? "#c98d0c" : "#d9ccb0"}" stroke-width="3" stroke-linejoin="round"/></svg>`;
  }

  return { oeufOr, couveuse, objets, rayonsX, ocelle, chiffreCiel, thermometre, plan, etoile };
})();
