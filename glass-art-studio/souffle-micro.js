// Reconnaître un souffle au micro. Le son est lu en mémoire, image par image : aucun enregistrement, aucun envoi.
//
// Un vrai souffle dans un téléphone est un grondement de vent : graves massifs, micro saturé, spectre très penché,
// parfois raboté par la réduction de bruit du système après une fraction de seconde. On se fonde donc sur le NIVEAU :
//   1. le plancher est le bas (10 %) des dix dernières secondes : un souffle de quelques secondes le laisse en place ;
//   2. une attaque nette ouvre le souffle, un seuil plus bas le maintient, et la force retombe lentement ;
//   3. une voix ou une musique se trahit par des raies fines qui tiennent d'une image à l'autre et par une hauteur nette :
//      le doute monte vite, retombe en quelques secondes, et freine la force ; un souffle qui dure sans reprise s'épuise ;
//   4. une porte absolue (PORTE, en décibels pleine échelle) garde une pièce calme au repos ;
//   5. si le niveau bouge pendant trois secondes au-dessous du seuil, le seuil s'abaisse.
const borne = x => Math.min(1, Math.max(0, x)), rampe = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const dB = p => 10 * Math.log10(p + 1e-14);
const FENETRE = 10, SOL_BAS = -62, SOL_OUVERTURE = -42, SEUIL = 9, SEUIL_FIN = 5.5, PORTE = -44, M0 = 4, M1 = 5.5;

export class Detecteur {
  constructor(freq) {
    this.f = freq; this.t = 0; this.passe = []; this.sol = null; this.seuil = SEUIL; this.crete = 24;
    this.force = 0; this.tenue = 0; this.tenu = 0; this.souffle = false; this.voix = 0; this.attente = 0; this.vide = 0;
    this.raies = []; this.tenues = 0; this.nbRaies = 0; this.fond = 0; this.chant = 0; this.timbre = 0; this.monte = 0; this.bandes = null; this.doute = 0; this.long = 0;
  }
  // onde : échantillons (Float32Array de 2048) ; spectre : décibels par bande ; dt : secondes depuis la mesure précédente.
  mesurer(onde, spectre, dt) {
    this.t += dt; let max = 0; for (const v of onde) { const a = Math.abs(v); if (a > max) max = a; }
    this.vide = max < 1e-5 ? this.vide + dt : 0;
    const pas = this.f / (spectre.length * 2), somme = (a, b) => { let s = 0; for (let i = Math.max(1, Math.round(a / pas)); i <= b / pas && i < spectre.length; i++) s += 10 ** (Math.max(-140, spectre[i]) / 10); return s; };
    // +8,2 dB : gain de la fenêtre d'analyse, pour lire des décibels pleine échelle.
    const profond = somme(20, 75), reste = somme(75, 8000), niveau = Math.max(-100, dB(profond + reste) + 8.2);
    const brut = borne((niveau + 62) / 50);
    this.plancher(niveau);
    const ecart = niveau - this.sol, pret = this.t > .3, per = ecart > 4 ? this.hauteur(onde) : 0;
    // Frein : hauteur nette ET peu d'énergie sous 75 Hz (le vent en déborde, une voix en est dépourvue).
    const note = rampe(.55, .8, per) * rampe(-3, -12, dB(profond) - dB(reste));
    this.voix += (note - this.voix) * (1 - Math.exp(-dt / (note > this.voix ? .06 : .5)));
    this.syllabes([somme(150, 400), somme(400, 1000), somme(1000, 2500), somme(2500, 6000)].map(dB), dt); this.douter(spectre, pas, ecart, per, dB(profond) - dB(reste), dt);
    const frein = (1 - .9 * rampe(.25, .7, this.voix)) * (1 - .97 * rampe(.2, .55, this.doute)) * (1 - .9 * rampe(7, 9.5, this.long));

    const net = ecart > this.seuil && niveau > PORTE; this.tenue = net ? this.tenue + dt : Math.max(0, this.tenue - dt * 2);
    if (!this.souffle && this.tenue > .14) this.souffle = true;
    if (this.souffle && (ecart < Math.min(SEUIL_FIN, this.seuil * .7) || niveau < PORTE - 5)) { this.fin = (this.fin || 0) + dt; if (this.fin > .22) this.souffle = false; } else this.fin = 0;
    this.long = this.souffle ? this.long + dt : Math.max(0, this.long - dt * 8); // une expiration tient quelques secondes, une radio joue sans reprendre son souffle
    const vise = this.souffle ? .45 + .55 * rampe(this.seuil, this.crete, ecart) : 0;
    // Tenue : la réduction de bruit du téléphone rabote un souffle continu ; la force suit la baisse avec retard.
    this.tenu = vise > this.tenu ? vise : this.tenu + (vise - this.tenu) * (1 - Math.exp(-dt / (this.souffle ? 1.6 : .22)));
    const cible = pret ? this.tenu * frein : 0;
    this.force += (cible - this.force) * (1 - Math.exp(-dt / (cible > this.force ? .06 : .12)));
    if (this.souffle) this.crete += (Math.min(40, Math.max(14, ecart * .9)) - this.crete) * (1 - Math.exp(-dt / 1.2));
    const force = this.force < .04 ? 0 : borne(this.force), actif = force > .12;
    this.attente = actif ? 0 : this.attente + dt;
    this.sensibilite(actif, niveau, dt);
    return { pret, force, niveau: brut, etat: this.vide > 2.5 ? 'muet' : !pret ? 'ouverture' : actif ? 'souffle' : 'ecoute', attente: this.attente, db: niveau, sol: this.sol, ecart, seuil: this.seuil, per, voix: this.voix, doute: this.doute, soupcon: rampe(.5, .85, this.tenues) * rampe(2.8, 3.6, this.nbRaies) };
  }
  // Syllabes et percussions : le niveau de chaque bande bondit sans cesse ; un souffle monte une fois, puis tient.
  syllabes(b, dt) {
    const a = this.bandes; let m = 0; if (a) for (let i = 0; i < 4; i++) m += Math.min(12, Math.max(0, b[i] - Math.max(-85, a[i]) - 5));
    this.bandes = b; this.monte += (m * .033 / dt - this.monte) * (1 - Math.exp(-dt / .9));
  }
  // Raies fines (150 à 3500 Hz) : une corde vocale ou un instrument en tient plusieurs pendant un dixième de seconde, un souffle en sème au hasard.
  douter(S, pas, ecart, per, grave, dt) {
    if (ecart > 6) {
      const p = new Set(); for (let i = Math.max(5, Math.round(150 / pas)); i < 3500 / pas; i++) if (S[i] >= S[i - 1] && S[i] >= S[i + 1] && S[i] > (S[i - 4] + S[i + 4] + S[i - 5] + S[i + 5]) / 4 + 10) p.add(i);
      this.raies.push(p); const o = this.raies.length > 4 ? this.raies.shift() : null; let c = 0; if (o) for (const i of p) if (o.has(i) || o.has(i - 1) || o.has(i + 1)) c++;
      const k = 1 - Math.exp(-dt / .7); this.tenues += (c - this.tenues) * k; this.nbRaies += (p.size - this.nbRaies) * k; this.chant += ((per > .7 && grave < -5 ? 1 : 0) - this.chant) * k;
      this.fond += (p.size - this.fond) * (1 - Math.exp(-dt / 2)); this.timbre = Math.max(this.chant, this.timbre - dt * .03);
    } else this.raies.length = 0;
    const note = Math.max(rampe(4.6, 6.4, this.nbRaies) * rampe(.8, 1.7, this.tenues), rampe(5.8, 6.8, this.nbRaies) * rampe(.15, .5, this.tenues), rampe(.4, .75, this.chant) * rampe(3.4, 5, this.nbRaies), rampe(4.9, 5.7, this.fond) * rampe(.1, .4, this.tenues), rampe(M0, M1, this.monte) * rampe(.03, .09, this.timbre)) * (ecart > 6 ? 1 : 0);
    this.doute += (note - this.doute) * (1 - Math.exp(-dt / (note > this.doute ? .25 : 3.5)));
  }
  plancher(niveau) {
    const p = this.passe; if (niveau > -99) p.push([this.t, niveau]); while (p.length && p[0][0] < this.t - FENETRE) p.shift();
    if (!p.length) { this.sol = SOL_BAS; return; }
    const v = p.map(x => x[1]).sort((a, b) => a - b), bas = v[Math.floor(v.length * .1)];
    // Un souffle lancé dès l'ouverture est jugé sur un plancher plafonné ; une pièce bruyante est admise après une fenêtre complète.
    this.sol = Math.max(SOL_BAS, this.t < FENETRE * .9 ? Math.min(bas, SOL_OUVERTURE) : bas);
  }
  // Le niveau bouge mais tout reste sous le seuil : le seuil descend doucement ; il remonte quand un souffle franc arrive.
  sensibilite(actif, niveau, dt) {
    if (actif) { if (niveau - this.sol > SEUIL + 6) this.seuil += (SEUIL - this.seuil) * dt * .3; return; }
    if (this.attente < 3) return;
    const r = this.passe.filter(x => x[0] > this.t - 3).map(x => x[1]).sort((a, b) => a - b); if (r.length < 20) return;
    const haut = r[Math.floor(r.length * .85)];
    if (haut - this.sol > 5 && haut > PORTE && this.voix < .3) this.seuil = Math.max(5.5, this.seuil - dt * 1.5);
  }
  // Hauteur d'une voix : pic d'autocorrélation entre 75 et 420 Hz, précédé d'un vrai creux (un grondement décroît d'un seul tenant).
  hauteur(x) {
    const k = Math.max(1, Math.round(this.f / 8000)), n = Math.floor(x.length / k), y = new Float32Array(n), fe = this.f / k; let lent = 0;
    for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < k; j++) s += x[i * k + j]; s /= k; lent += (s - lent) * .12; y[i] = s - lent; }
    let max = 0, creux = 1; const m = Math.min(n >> 1, Math.floor(fe / 75)), d0 = Math.floor(fe / 420);
    for (let d = 2; d <= m; d++) {
      let a = 0, b = 1e-12, c = 1e-12; for (let i = 0; i < n - d; i++) { a += y[i] * y[i + d]; b += y[i] * y[i]; c += y[i + d] * y[i + d]; }
      const r = a / Math.sqrt(b * c); if (r < creux) creux = r; if (d >= d0 && creux < .35 && r > max) max = r;
    }
    return max;
  }
}

// ---------- Rattrapage : sur un appareil chargé, le son manqué entre deux images est relu par pas de 33 ms ----------
const N = 2048, PAS = .033, FEN = Float64Array.from({ length: N }, (_, i) => .42 - .5 * Math.cos(2 * Math.PI * i / N) + .08 * Math.cos(4 * Math.PI * i / N)), re = new Float64Array(N), im = new Float64Array(N);
// Le même spectre que celui du navigateur (fenêtre de Blackman, décibels), calculé sur un extrait choisi.
export function analyser(onde, sortie) {
  for (let i = 0; i < N; i++) { re[i] = onde[i] * FEN[i]; im[i] = 0; }
  for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const x = re[i]; re[i] = re[j]; re[j] = x; } }
  for (let l = 2; l <= N; l <<= 1) for (let k = 0; k < l / 2; k++) { const a = -2 * Math.PI * k / l, c = Math.cos(a), s = Math.sin(a); for (let u = k; u < N; u += l) { const v = u + l / 2, x = re[v] * c - im[v] * s, y = re[v] * s + im[v] * c; re[v] = re[u] - x; im[v] = im[u] - y; re[u] += x; im[u] += y; } }
  for (let i = 0; i < N / 2; i++) sortie[i] = 20 * Math.log10(Math.hypot(re[i], im[i]) / N + 1e-9);
}
// long : les derniers échantillons entendus ; dt : secondes à relire. Rend la dernière mesure.
export function rattraper(det, long, freq, dt, spectre) {
  const pas = Math.round(freq * PAS), n = Math.max(1, Math.min(Math.floor((long.length - N) / pas) + 1, Math.round(dt / PAS))); let m;
  for (let i = n - 1; i >= 0; i--) { const fin = long.length - i * pas, onde = long.subarray(fin - N, fin); analyser(onde, spectre); m = det.mesurer(onde, spectre, dt / n); }
  return m;
}

// ---------- Micro refusé ou absent : une erreur lisible ----------
const CADENAS = 'Autorisez le micro pour souffler : touchez le cadenas à gauche de l’adresse, puis Autorisations, Micro.';
export class ErreurMicro extends Error {
  constructor(name, cause, infos = {}) {
    super(infos.detail || name); this.name = name; this.cause = cause;
    Object.assign(this, { autorisation: 'inconnue', delai: 0, sansInvite: false, detail: '' }, infos);
    const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent, appli = /Ecosia/i.test(ua) ? 'Ecosia' : 'votre navigateur';
    const reglages = /Android/i.test(ua) ? `Dans les réglages du téléphone : Applications, ${appli}, Autorisations, Micro, puis Autoriser.`
      : /iPhone|iPad/i.test(ua) ? `Dans Réglages, ouvrez ${appli === 'Ecosia' ? 'Ecosia' : 'Safari'}, puis Micro, et choisissez Autoriser.` : 'Vérifiez aussi l’accès au micro dans les réglages de votre ordinateur.';
    this.conseil = { absent: /Android|iPhone|iPad/i.test(ua) ? CADENAS : 'Branchez un micro pour souffler, ou continuez avec le doigt.', occupe: 'Le micro est pris par une autre application : fermez-la, puis touchez Réessayer.',
      indisponible: 'Ouvrez cette page dans Chrome ou Safari pour souffler avec votre bouche.', politique: 'Ouvrez cette page dans Chrome ou Safari pour souffler avec votre bouche.' }[cause] || CADENAS;
    this.precision = ['site', 'systeme', 'refus', 'absent', 'occupe', 'autre'].includes(cause) ? reglages : '';
  }
}
export const politiqueMicro = () => { try { const p = document.permissionsPolicy || document.featurePolicy; return p ? p.allowsFeature('microphone') : null; } catch (e) { return null; } };
// État de l'accord : granted, prompt, denied ; « inconnue » quand le navigateur garde l'information pour lui.
export async function autorisationMicro() {
  try { return await Promise.race([navigator.permissions.query({ name: 'microphone' }).then(r => r.state), new Promise(f => setTimeout(f, 400, 'inconnue'))]); } catch (e) { return 'inconnue'; }
}
export function causeMicro({ name, detail = '', autorisation, delai, politique }) {
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return autorisation === 'denied' ? 'site' : 'absent';
  if (name === 'NotReadableError' || name === 'AbortError' || name === 'TrackStartError') return 'occupe';
  if (name !== 'NotAllowedError' && name !== 'SecurityError' && name !== 'PermissionDeniedError') return 'autre';
  if (politique === false) return 'politique';
  if (/system/i.test(detail)) return 'systeme';
  if (autorisation === 'denied' && delai < 300) return 'site';
  return delai < 300 ? 'systeme' : 'refus'; // refus éclair : le navigateur ou le système a répondu à la place de la personne
}

// Ouvre le micro (à appeler dans le geste du visiteur) et transmet chaque mesure à suivi(mesure, dt).
// Rejette une ErreurMicro ; pendant la demande d'accord, suivi reçoit etat 'accord'.
export async function ecouter(suivi) {
  const politique = politiqueMicro();
  if (!navigator.mediaDevices?.getUserMedia) throw new ErreurMicro(window.isSecureContext === false ? 'SecurityError' : 'NotSupportedError', 'indisponible', { detail: window.isSecureContext === false ? 'page hors https' : 'getUserMedia absent' });
  // La demande part en premier, dans le geste même.
  const debut = performance.now(), demande = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  let ctx = null; try { ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume().catch(() => 0); } catch (e) { /* nouvel essai après l'accord */ }
  const avant = autorisationMicro();
  const patience = setInterval(() => suivi({ pret: false, force: 0, niveau: 0, etat: 'accord', attente: (performance.now() - debut) / 1000 }, .25), 250);
  let flux;
  try {
    flux = await demande.catch(e => { if (['OverconstrainedError', 'NotReadableError', 'AbortError'].includes(e.name)) return navigator.mediaDevices.getUserMedia({ audio: true }); throw e; });
  } catch (e) {
    const delai = Math.round(performance.now() - debut), autorisation = await autorisationMicro(), infos = { detail: e.message || '', autorisation, avant: await avant, delai, politique };
    ctx?.close(); throw new ErreurMicro(e.name || 'Error', causeMicro({ name: e.name, ...infos }), { ...infos, sansInvite: delai < 300 });
  } finally { clearInterval(patience); }
  const piste = flux.getAudioTracks()[0]; let source, an, memoire;
  try {
    if (!ctx || ctx.state === 'closed') ctx = new (window.AudioContext || window.webkitAudioContext)();
    await Promise.race([ctx.resume(), new Promise(f => setTimeout(f, 600))]); // Safari peut laisser cette promesse en suspens
    an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0; an.minDecibels = -140;
    source = ctx.createMediaStreamSource(flux); source.connect(an); memoire = ctx.createAnalyser(); memoire.fftSize = 32768; source.connect(memoire);
  } catch (e) { flux.getTracks().forEach(t => t.stop()); ctx?.close(); throw new ErreurMicro(e.name || 'Error', 'autre', { detail: e.message, autorisation: 'granted' }); }
  const det = new Detecteur(ctx.sampleRate), onde = new Float32Array(2048), spectre = new Float32Array(1024), long = new Float32Array(32768);
  let av = performance.now(), son = ctx.currentTime, ouvert = true;
  const id = setInterval(() => {
    // Le temps se compte à l'horloge du son : chaque instant est lu une seule fois, même quand l'appareil prend du retard.
    const m = performance.now(), s = ctx.currentTime, neuf = s - son; if (neuf < .02 && m - av < 250) return;
    const dt = Math.min(.68, neuf < .02 ? (m - av) / 1000 : neuf); av = m; son = s;
    if (ctx.state !== 'running') ctx.resume().catch(() => 0);
    if (dt > .05) { memoire.getFloatTimeDomainData(long); suivi(rattraper(det, long, ctx.sampleRate, dt, spectre), dt); return; }
    an.getFloatTimeDomainData(onde); an.getFloatFrequencyData(spectre);
    suivi(det.mesurer(onde, spectre, dt), dt);
  }, 33);
  return { get ouvert() { return ouvert; }, piste, freq: ctx.sampleRate, delai: Math.round(av - debut), fermer() { if (!ouvert) return; ouvert = false; clearInterval(id); flux.getTracks().forEach(t => t.stop()); source.disconnect(); ctx.close(); } };
}
