// Le modèle d'une pièce : formes, couleurs, décors, profil de révolution, code de création.
// Module pur (navigateur et Node) : la scène 3D, les vignettes et le dessin de repli lisent les mêmes profils.

// Profils extérieurs [rayon, hauteur], du centre de la base jusqu'à la lèvre.
// cm : tailles plausibles, à confirmer avec Mikaël (chantier-v2/A-VALIDER-MIKAEL.md).
// flamme : pièce travaillée au chalumeau ; les autres se soufflent à la canne. onde : part du souffle qui marque la silhouette.
const SPHERE = Array.from({ length: 15 }, (_, i) => { const a = i / 14 * 2.985; return [.76 * Math.sin(a), .76 - .76 * Math.cos(a)]; }); // une vraie sphère, jusqu'au col
export const FORMES = [
  { id: 'boule', n: 'Boule à suspendre', dim: 'de diamètre', cm: [7, 14], larg: 1, pend: 1, ronde: 1, ep: .036, noms: ['Lune', 'Perle'],
    flamme: 1, onde: 0, p: [...SPHERE, [.098, 1.545], [.088, 1.585]] },
  { id: 'goutte', n: 'Vase goutte', dim: 'de haut', cm: [14, 28], ep: .044, noms: ['Goutte', 'Pluie'],
    p: [[0, 0], [.28, 0], [.42, .03], [.58, .22], [.66, .50], [.60, .82], [.43, 1.14], [.26, 1.42], [.165, 1.68], [.15, 1.86], [.21, 2]] },
  { id: 'flacon', n: 'Flacon', dim: 'de haut', cm: [10, 20], ep: .048, noms: ['Secret', 'Élixir'],
    p: [[0, 0], [.38, 0], [.52, .035], [.60, .18], [.62, .45], [.60, .72], [.48, .92], [.26, 1.05], [.155, 1.17], [.14, 1.36], [.15, 1.5], [.24, 1.57]] },
  { id: 'gobelet', n: 'Gobelet', dim: 'de haut', cm: [8, 12], ouvre: 1, ep: .046, noms: ['Marée', 'Gorgée'],
    p: [[0, 0], [.34, 0], [.45, .035], [.50, .2], [.53, .5], [.56, .85], [.60, 1.2], [.63, 1.42]] },
  { id: 'coupe', n: 'Coupe', dim: 'de diamètre', cm: [14, 26], larg: 1, ouvre: 1, ep: .046, noms: ['Corolle', 'Vague'],
    p: [[0, 0], [.26, 0], [.36, .025], [.50, .09], [.75, .24], [.97, .46], [1.09, .72], [1.15, .92]] },
  { id: 'photophore', n: 'Photophore', dim: 'de haut', cm: [9, 16], ouvre: 1, lum: 1, ep: .044, noms: ['Lueur', 'Veillée'],
    p: [[0, 0], [.32, 0], [.44, .035], [.60, .22], [.68, .5], [.66, .8], [.56, 1.05], [.49, 1.22], [.52, 1.34]] },
  { id: 'suspension', n: 'Suspension lumineuse', dim: 'de diamètre', cm: [16, 30], larg: 1, ouvre: 1, pend: 1, lum: 2, bas: 1, ep: .04, noms: ['Méduse', 'Cloche'],
    p: [[.92, 0], [.935, .06], [.90, .25], [.80, .52], [.62, .80], [.40, 1.02], [.22, 1.15], [.13, 1.27], [.12, 1.42]] },
  { id: 'larme', n: 'Goutte à suspendre', dim: 'de haut', cm: [4, 8], pend: 1, flamme: 1, onde: .3, ep: .05, noms: ['Rosée', 'Larme'],
    p: [[0, 0], [.17, .022], [.34, .10], [.47, .25], [.52, .44], [.49, .65], [.39, .88], [.27, 1.10], [.175, 1.29], [.115, 1.45], [.088, 1.56]] },
];
export const ORDRE = [0, 7, 1, 2, 3, 4, 5, 6]; // ordre d'affichage ; l'indice, lui, reste celui des codes déjà partagés
// c : teinte transmise par une paroi ; d : densité ; s : pastille de l'interface.
export const COULEURS = [
  { n: 'Bleu lagon', de: 'du lagon', c: [.11, .60, .78], d: 2, s: '#30a9c6' },
  { n: 'Bleu nuit', de: 'de nuit australe', c: [.11, .11, .64], d: 1, s: '#3a4eb8' },
  { n: 'Vert fougère', de: 'des fougères', c: [.11, .52, .17], d: 2, s: '#3a9b52' },
  { n: 'Ambre', de: "d'ambre", c: [.91, .44, .11], d: 2, s: '#d68841' },
  { n: 'Rouge lave', de: 'de lave', c: [.84, .11, .11], d: 1.8, s: '#cc4544' },
  { n: 'Rose héliconia', de: "d'héliconia", c: [.98, .13, .34], d: 1.7, s: '#e4547f' },
  { n: 'Violet jacaranda', de: 'de jacaranda', c: [.24, .11, .68], d: 1.24, s: '#7e5dc8' },
  { n: 'Cristal', de: 'de cristal', c: [.80, .92, .90], d: .5, s: '#dcefed' },
];
export const DECORS = [
  { n: 'Uni', t: 'uni' }, { n: 'Torsade', t: 'torsade ivoire' }, { n: 'Mouchetis', t: 'mouchetis de fritte' },
  { n: 'Bulles', t: 'bulles prises dans la masse' }, { n: "Feuille d'or", t: "feuille d'or" }, { n: "Feuille d'argent", t: "feuille d'argent" },
];

export const SEUIL = .35; // part de souffle qui mène la paraison à la plus petite taille de la forme
// La croissance, partagée avec le banc d'essai : un départ franc compte davantage, pour qu'un souffle bref se voie autant qu'un long.
export function croitre(j, dt) {
  const elan = 1 + 3 * Math.exp(-j.duree / .5), chaleur = .45 + .55 * borne((j.chaud - .35) / .4);
  j.g = Math.min(1, j.g + dt * .13 * elan * j.force * chaleur * (1 - .55 * borne((j.g - .7) / .3))); j.duree += dt; j.chaud = Math.max(.42, j.chaud - dt * .15);
}
// Au micro, la première seconde (1,3 s) pousse à un tiers ; le reste attend en réserve et arrive dès que le souffle est confirmé (doute bas).
export function croitreMicro(j, doute, dt) {
  if (!j.duree) j.reserve = 0; const av = j.g; croitre(j, dt); const gain = j.g - av;
  if (doute > .3) j.connu = false; // un souffle déjà reconnu dispense les bouffées suivantes de l'attente
  if ((j.duree < 1.3 && !j.connu) || doute > .15 || (j.soupcon || 0) > .3) { j.g = av + gain * .33; if (doute < .3) j.reserve += gain * .67; else j.reserve = 0; }
  else { j.connu = true; verser(j, dt); }
}
export function verser(j, dt) { if (j.reserve > 0) j.connu = true; const v = Math.min(j.reserve || 0, dt * .7); j.reserve = (j.reserve || 0) - v; j.g = Math.min(1, j.g + v); }
// Voix ou musique reconnue après coup : le verre revient doucement à sa dernière taille sûre (celle d'avant ce son).
export function reprendre(j, doute, souffle, dt) {
  if (j.sur === undefined || (!souffle && doute < .1)) j.sur = j.g;
  if (doute > .5 && j.g < 1) j.g = Math.max(j.sur, j.g - dt * .12);
}
const N = 56, NI = 40, NL = 5;
export const NPOINTS = N + NI + 2 * NL;
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
export const doux = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// Courbe lisse (Catmull-Rom centripète) échantillonnée à pas régulier le long de l'arc.
function courbe(pts, n) {
  const P = [pts[0].map((v, k) => 2 * v - pts[1][k]), ...pts, pts.at(-1).map((v, k) => 2 * v - pts.at(-2)[k])], fin = [];
  for (let i = 1; i < P.length - 2; i++) {
    const [a, b, c, d] = P.slice(i - 1, i + 3), pas = (u, v) => Math.sqrt(Math.hypot(v[0] - u[0], v[1] - u[1])) || 1e-4;
    const t1 = pas(a, b), t2 = t1 + pas(b, c), t3 = t2 + pas(c, d);
    for (let j = 0; j < 24; j++) {
      const t = mix(t1, t2, j / 24);
      fin.push([0, 1].map(k => {
        const A = (a[k] * (t1 - t) + b[k] * t) / t1, B = (b[k] * (t2 - t) + c[k] * (t - t1)) / (t2 - t1), C = (c[k] * (t3 - t) + d[k] * (t - t2)) / (t3 - t2);
        const D = (A * (t2 - t) + B * t) / t2, E = (B * (t3 - t) + C * (t - t1)) / (t3 - t1);
        return (D * (t2 - t) + E * (t - t1)) / (t2 - t1);
      }));
    }
  }
  fin.push(pts.at(-1));
  const L = [0]; for (let i = 1; i < fin.length; i++) L.push(L[i - 1] + Math.hypot(fin[i][0] - fin[i - 1][0], fin[i][1] - fin[i - 1][1]));
  const s = []; let j = 0;
  for (let i = 0; i < n; i++) {
    const l = L.at(-1) * i / (n - 1); while (j < L.length - 2 && L[j + 1] < l) j++;
    const t = borne((l - L[j]) / (L[j + 1] - L[j] || 1));
    s.push([Math.max(0, mix(fin[j][0], fin[j + 1][0], t)), mix(fin[j][1], fin[j + 1][1], t)]);
  }
  return s;
}
const GOUTTE = courbe([[0, 0], [.15, .014], [.275, .11], [.335, .29], [.315, .49], [.24, .68], [.165, .84], [.128, .97], [.118, 1.08]], N);
for (const f of FORMES) {
  f.final = courbe(f.p, N); f.H = f.p.at(-1)[1]; f.R = Math.max(...f.p.map(q => q[0]));
  // La bulle fermée, au bout de la canne, avant l'ouverture du col.
  const h = Math.max(f.H, f.R * 1.35), r = f.R * .94;
  f.bulle = courbe([[0, 0], [.42, .045], [.76, .19], [.96, .42], [.97, .60], [.74, .82], [.40, .93]].map(([a, b]) => [a * r, b * h]).concat([[.12, h * .985], [.10, h * 1.05]]), N);
  if (f.flamme) f.bulle = f.final; // au chalumeau, la boule est ronde dès le premier souffle
}

// p = {forme, couleur, decor, g: souffle reçu 0..1, emp: 6 valeurs 0..7, ouv: ouverture du col 0..1}
// Renvoie la section fermée du verre : extérieur, lèvre, intérieur, base. Quatre nombres par point : r, y, normale r, normale y.
export function profil(p, sortie = new Float32Array(NPOINTS * 4)) {
  const f = FORMES[p.forme], g = borne(p.g), ouv = p.ouv ?? 1, k1 = doux(0, SEUIL, g);
  const k2 = f.ouvre ? mix(.25 * doux(SEUIL, 1, g), 1, ouv) : mix(doux(.12, .75, g), 1, ouv);
  const taille = echelle(p), moy = p.emp.reduce((a, b) => a + b, 0) / 6, ext = [];
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1), e = u * 5, a = Math.floor(e), t = doux(0, 1, e - a);
    // L'empreinte : chaque sixième du souffle gonfle ou affine un anneau de la pièce.
    const onde = (mix(p.emp[a], p.emp[Math.min(5, a + 1)], t) - moy) / 7 * .14 * (f.onde ?? 1) * Math.sin(Math.PI * borne(u * 1.06)) * k1;
    const s = [0, 1].map(k => mix(GOUTTE[i][k], mix(f.bulle[i][k], f.final[i][k], k2) * taille, k1));
    ext.push([s[0] * (1 + onde), s[1]]);
  }
  const nor = (T, i) => { const a = T[Math.max(0, i - 1)], b = T[Math.min(T.length - 1, i + 1)], x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const epais = f.ep * mix(2.4, 1, doux(0, .9, g)), inte = [];
  const basOuvert = f.bas ? doux(.25, .6, ouv) : 0;
  for (let i = 0; i < NI; i++) {
    const u = 1 - i / (NI - 1), x = u * (N - 1), a = Math.min(N - 2, Math.floor(x)), t = x - a, n = nor(ext, Math.round(x));
    if (u === 0 && !basOuvert) { n[0] = 0; n[1] = -1; }
    const e = epais * (1 + 1.9 * Math.exp(-u * 8) * (1 - basOuvert)) * (1 + .5 * (1 - k1));
    const r = mix(ext[a][0], ext[a + 1][0], t), y = mix(ext[a][1], ext[a + 1][1], t);
    // Le vide intérieur reste dans la matière : largeur bornée près de l'axe.
    inte.push([Math.max(u === 0 && !basOuvert ? 0 : .004, r - n[0] * Math.min(e, r * .72)), y - n[1] * e]);
  }
  const arrondi = (a, b, q) => { // demi-cercle de a vers b, bombé dans le sens q
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], R = Math.hypot(a[0] - b[0], a[1] - b[1]) / 2, o = [];
    for (let i = 1; i <= NL; i++) { const w = Math.PI * i / (NL + 1); o.push([Math.max(0, m[0] + (a[0] - m[0]) * Math.cos(w)), m[1] + (a[1] - m[1]) * Math.cos(w) + q * R * Math.sin(w)]); }
    return o;
  };
  const tout = [...ext, ...arrondi(ext[N - 1], inte[0], 1), ...inte, ...arrondi(inte[NI - 1], ext[0], -basOuvert)];
  for (let i = 0; i < NPOINTS; i++) {
    const a = tout[(i + NPOINTS - 1) % NPOINTS], b = tout[(i + 1) % NPOINTS]; let x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y) || 1;
    if (!basOuvert && i === 0) { x = 0; y = -1; l = 1; }
    if (!basOuvert && i === N + NL + NI - 1) { x = 0; y = 1; l = 1; }
    sortie.set([tout[i][0], tout[i][1], x / l, y / l], i * 4);
  }
  return { points: sortie, haut: ext[N - 1][1], rayon: Math.max(...ext.map(q => q[0])), col: ext[N - 1][0], gorge: Math.min(...inte.filter(q => q[1] > ext[N - 1][1] - .15 && q[1] > inte[0][1] - .13).map(q => q[0])), base: ext[8][0], bas: Math.min(...ext.map(q => q[1])) };
}
const echelle = p => { const f = FORMES[p.forme]; return mix(f.cm[0] / f.cm[1], 1, borne((p.g - SEUIL) / (1 - SEUIL))); };
export const taille = p => { const [a, b] = FORMES[p.forme].cm; return Math.round(mix(a, b, borne((p.g - SEUIL) / (1 - SEUIL)))); };
export function dimensions(p) { // hauteur et diamètre estimés, en cm
  const f = FORMES[p.forme], q = profil({ ...p, ouv: 1 }), h = q.haut - q.bas, d = 2 * q.rayon, c = taille(p);
  return f.larg ? { h: Math.round(c * h / d), d: c } : { h: c, d: Math.round(c * d / h) };
}

// ---- Code de création : 33 bits utiles + 2 de version, puis une lettre de contrôle. ----
const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export function coder(p) {
  let n = 0n; const met = (v, b) => { n = (n << BigInt(b)) | BigInt(v); };
  met(0, 2); met(p.forme, 3); met(p.couleur, 3); met(p.decor, 3); met(Math.round(borne(p.g) * 63), 6); p.emp.forEach(e => met(e, 3));
  let s = ''; for (let i = 0; i < 7; i++) { s = ALPHA[Number(n & 31n)] + s; n >>= 5n; }
  return s + controle(s);
}
const controle = s => ALPHA[[...s].reduce((a, c, i) => (a * 7 + ALPHA.indexOf(c) * (2 * i + 3)) % 32, 11)];
export function decoder(texte) {
  const s = String(texte || '').toUpperCase().replace(/^GAS/, '').replace(/[^0-9A-Z]/g, '');
  if (s.length !== 8 || [...s].some(c => !ALPHA.includes(c)) || controle(s.slice(0, 7)) !== s[7]) return null;
  let n = 0n; for (const c of s.slice(0, 7)) n = (n << 5n) | BigInt(ALPHA.indexOf(c));
  const prend = b => { const v = Number(n & ((1n << BigInt(b)) - 1n)); n >>= BigInt(b); return v; };
  const emp = Array.from({ length: 6 }, () => prend(3)).reverse(), g = prend(6) / 63, decor = prend(3), couleur = prend(3), forme = prend(3);
  return FORMES[forme] && COULEURS[couleur] && DECORS[decor] && g >= SEUIL - .01 && !prend(2) ? { forme, couleur, decor, g, emp, ouv: 1 } : null;
}
export const afficher = c => `GAS-${c.slice(0, 4)}-${c.slice(4)}`;
export const nommer = p => `${FORMES[p.forme].noms[p.emp.reduce((a, b) => a + b, 0) % 2]} ${COULEURS[p.couleur].de}`;
export const mesures = p => { const d = dimensions(p); return FORMES[p.forme].ronde ? `${d.d} cm de diamètre` : `${d.h} × ${d.d} cm`; }; // une sphère se dit par son seul diamètre
export function decrire(p) {
  const f = FORMES[p.forme], d = dimensions(p);
  return `${f.n}, ${COULEURS[p.couleur].n.toLowerCase()}, ${DECORS[p.decor].t}, environ ${f.ronde ? '' : `${d.h} cm de haut et `}${d.d} cm de diamètre`;
}

// Silhouette SVG : vignettes des formes et dessin de repli.
export function silhouette(p) {
  const { points: q, haut, rayon, bas } = profil(p), g = [], d = [];
  for (let i = 0; i < N; i++) { g.push(`${(-q[i * 4]).toFixed(3)} ${(haut - q[i * 4 + 1]).toFixed(3)}`); d.unshift(`${q[i * 4].toFixed(3)} ${(haut - q[i * 4 + 1]).toFixed(3)}`); }
  return { d: `M${g.join('L')}L${d.join('L')}Z`, boite: `${(-rayon - .06).toFixed(3)} -.06 ${(2 * rayon + .12).toFixed(3)} ${(haut - bas + .12).toFixed(3)}` };
}
