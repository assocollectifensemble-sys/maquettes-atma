// Reconnaître un souffle au micro. Le son est lu en mémoire, image par image : aucun enregistrement, aucun envoi.
//
// Un souffle dans un micro = un bruit fort, riche en graves, étalé (spectre « plat ») et irrégulier.
// Une voix = des harmoniques régulières. On mesure donc trois choses :
//   1. le niveau au-dessus du calme de la pièce (calibré à l'ouverture, puis suivi lentement) ;
//   2. la platitude du spectre (1 = bruit, 0 = note) ;
//   3. la périodicité, par autocorrélation entre 75 et 420 Hz (voix proche de 1, souffle proche de 0).
const borne = x => Math.min(1, Math.max(0, x)), rampe = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export class Detecteur {
  constructor(freq) { this.f = freq; this.calme = []; this.sol = null; this.force = 0; this.tenue = 0; this.crete = 26; }
  // onde : échantillons (Float32Array de 2048) ; spectre : décibels par bande ; dt : secondes depuis la mesure précédente.
  mesurer(onde, spectre, dt) {
    const pas = this.f / (spectre.length * 2), bande = (a, b) => { let s = 0, l = 0, n = 0; for (let i = Math.max(1, Math.round(a / pas)); i <= b / pas; i++) { const p = 10 ** (Math.max(-140, spectre[i]) / 10); s += p; l += Math.log(p); n++; } return { db: 10 * Math.log10(s + 1e-14), plat: Math.exp(l / n) / (s / n + 1e-20) }; };
    const grave = bande(60, 500), large = bande(300, 5000), niveau = Math.max(grave.db, large.db);
    if (this.sol === null) { // calibration : la médiane résiste à un bruit bref
      this.calme.push(niveau); this.duree = (this.duree || 0) + dt;
      if (this.duree > .8 && this.calme.length > 7) this.sol = Math.max(-95, this.calme.sort((a, b) => a - b)[this.calme.length >> 1]);
      return { pret: false, force: 0 };
    }
    const ecart = niveau - this.sol, per = this.periodicite(onde);
    // 0,56 : platitude théorique d'un bruit pur mesuré sur une seule fenêtre.
    const souffle = rampe(.10, .30, large.plat) * (1 - rampe(.45, .72, per));
    const vise = ecart > 9 ? souffle * rampe(9, this.crete, ecart) : 0;
    // Tenue : un claquement bref s'efface, un souffle s'installe en un dixième de seconde.
    this.tenue = vise > .12 ? Math.min(.3, this.tenue + dt) : Math.max(0, this.tenue - dt * 2);
    const cible = this.tenue > .1 ? vise : 0;
    this.force += (cible - this.force) * (1 - Math.exp(-dt / (cible > this.force ? .07 : .16)));
    if (cible > .5) this.crete += (Math.min(52, Math.max(20, ecart * 1.12)) - this.crete) * dt * .5; // s'adapte au micro et à la distance
    if (ecart < 6) this.sol += (niveau - this.sol) * dt * .4;
    return { pret: true, force: this.force < .03 ? 0 : this.force, ecart, plat: large.plat, per };
  }
  periodicite(x) {
    // Signal réduit à ~8 kHz (moyenne), filtré des grondements, puis autocorrélation normalisée.
    const k = Math.max(1, Math.round(this.f / 8000)), n = Math.floor(x.length / k), y = new Float32Array(n), fe = this.f / k; let lent = 0;
    for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < k; j++) s += x[i * k + j]; s /= k; lent += (s - lent) * .12; y[i] = s - lent; }
    let max = 0; const m = Math.min(n >> 1, Math.floor(fe / 75));
    for (let d = Math.floor(fe / 420); d <= m; d++) { let a = 0, b = 1e-12, c = 1e-12; for (let i = 0; i < n - d; i++) { a += y[i] * y[i + d]; b += y[i] * y[i]; c += y[i + d] * y[i + d]; } max = Math.max(max, a / Math.sqrt(b * c)); }
    return max;
  }
}

// Ouvre le micro (à appeler dans le geste du visiteur) et transmet chaque mesure à suivi(mesure, dt).
export async function ecouter(suivi) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('micro indisponible');
  const ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
  let flux;
  try { flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { ctx.close(); throw e; }
  await ctx.resume();
  const an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0; an.minDecibels = -140;
  const source = ctx.createMediaStreamSource(flux); source.connect(an);
  const det = new Detecteur(ctx.sampleRate), onde = new Float32Array(2048), spectre = new Float32Array(1024);
  let av = performance.now();
  const id = setInterval(() => {
    const m = performance.now(), dt = Math.min(.5, (m - av) / 1000); av = m;
    an.getFloatTimeDomainData(onde); an.getFloatFrequencyData(spectre);
    if (spectre[4] === -Infinity && spectre[40] === -Infinity) spectre.fill(-140);
    suivi(det.mesurer(onde, spectre, dt), dt);
  }, 33);
  let ouvert = true;
  return { get ouvert() { return ouvert; }, fermer() { if (!ouvert) return; ouvert = false; clearInterval(id); flux.getTracks().forEach(t => t.stop()); source.disconnect(); ctx.close(); } };
}
