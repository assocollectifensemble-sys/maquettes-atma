// Labo RA — audio : sons générés (Web Audio), micro (souffle, hauteur, claquements), haptique
let ac = null;
let sortie = null;
let muet = localStorage.getItem("labo-muet") === "1";

export function contexteAudio() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
    sortie = ac.createGain();
    sortie.gain.value = muet ? 0 : 0.9;
    const comp = ac.createDynamicsCompressor();
    sortie.connect(comp).connect(ac.destination);
  }
  if (ac.state === "suspended") ac.resume().catch(() => {});
  return ac;
}
export const estMuet = () => muet;
export function basculerMuet() {
  muet = !muet;
  localStorage.setItem("labo-muet", muet ? "1" : "0");
  if (sortie) sortie.gain.setTargetAtTime(muet ? 0 : 0.9, ac.currentTime, 0.05);
  return muet;
}

// Haptique : Vibration API (Android). Sur iPhone (API absente), petit « tic » via l'interrupteur HTML
// <input type=checkbox switch> de Safari 18+, uniquement pendant un vrai toucher de l'utilisateur
// (WebKit l'exige) et au plus une fois toutes les 120 ms. Ailleurs, la fonction reste neutre.
let interrupteur = null, dernierTic = 0;
function ticIPhone() {
  const ua = navigator.userActivation;
  if (!ua || !ua.isActive) return;
  const t = performance.now(); if (t - dernierTic < 120) return; dernierTic = t;
  if (!interrupteur) {
    const lab = document.createElement("label");
    lab.setAttribute("aria-hidden", "true");
    lab.style.cssText = "position:fixed;left:-200px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none";
    const inp = document.createElement("input"); inp.type = "checkbox"; inp.setAttribute("switch", ""); inp.tabIndex = -1;
    lab.append(inp); document.body.append(lab); interrupteur = lab;
  }
  interrupteur.click();
}
export function vibrer(motif) {
  try {
    if (typeof navigator.vibrate === "function") navigator.vibrate(motif);
    else ticIPhone();
  } catch (e) { /* facultatif */ }
}

// ---------------------------------------------------------------- synthèse
function env(g, t, a, d, v = 0.5) {
  g.gain.cancelScheduledValues(t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}
function osc(type, f, t, a, d, v, dest) {
  const c = contexteAudio(); if (!c) return null;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  env(g, t, a, d, v);
  o.connect(g).connect(dest || sortie);
  o.start(t); o.stop(t + a + d + 0.05);
  return o;
}
let tamponBruit = null;
function bruit() {
  const c = contexteAudio();
  if (!tamponBruit) {
    tamponBruit = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = tamponBruit.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = c.createBufferSource(); s.buffer = tamponBruit; s.loop = true;
  return s;
}

export const son = {
  tic(f = 1800) { const c = contexteAudio(); if (!c) return; osc("sine", f, c.currentTime, 0.002, 0.05, 0.15); },
  pop(f = 600) {
    const c = contexteAudio(); if (!c) return; const t = c.currentTime;
    const o = osc("sine", f, t, 0.005, 0.12, 0.35); if (o) o.frequency.exponentialRampToValueAtTime(f * 2.2, t + 0.1);
  },
  carillon(base = 880) {
    const c = contexteAudio(); if (!c) return; const t = c.currentTime;
    [1, 1.25, 1.5, 2].forEach((k, i) => { osc("sine", base * k, t + i * 0.07, 0.005, 0.9, 0.18); osc("triangle", base * k * 2, t + i * 0.07, 0.005, 0.4, 0.04); });
  },
  reussite() {
    const c = contexteAudio(); if (!c) return; const t = c.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => { osc("triangle", f, t + i * 0.09, 0.01, 0.7, 0.22); osc("sine", f / 2, t + i * 0.09, 0.01, 0.9, 0.12); });
    osc("sine", 2093, t + 0.5, 0.01, 1.4, 0.08);
  },
  grave(f = 90, d = 0.6) { const c = contexteAudio(); if (!c) return; const o = osc("sine", f, c.currentTime, 0.01, d, 0.45); if (o) o.frequency.exponentialRampToValueAtTime(f * 0.5, c.currentTime + d); },
  erreur() { const c = contexteAudio(); if (!c) return; const t = c.currentTime; osc("square", 220, t, 0.005, 0.12, 0.06); osc("square", 196, t + 0.13, 0.005, 0.18, 0.06); },
  souffle(d = 0.6, v = 0.25) {
    const c = contexteAudio(); if (!c) return; const t = c.currentTime;
    const s = bruit(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = "bandpass"; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2400, t + d); f.Q.value = 0.8;
    env(g, t, d * 0.3, d * 0.7, v);
    s.connect(f).connect(g).connect(sortie); s.start(t); s.stop(t + d + 0.1);
  },
  gratte(v = 0.12) {
    const c = contexteAudio(); if (!c) return; const t = c.currentTime;
    const s = bruit(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = "highpass"; f.frequency.value = 2500 + Math.random() * 2500;
    env(g, t, 0.005, 0.06, v);
    s.connect(f).connect(g).connect(sortie); s.start(t, Math.random()); s.stop(t + 0.1);
  },
  note(f, d = 0.5, type = "triangle", v = 0.25) { const c = contexteAudio(); if (!c) return; osc(type, f, c.currentTime, 0.01, d, v); },
  // son continu réglable : renvoie { regler(freq, volume), arreter() }
  continu(type = "sine", f = 220, filtre = 0) {
    const c = contexteAudio(); if (!c) return { regler() {}, arreter() {} };
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.value = 0;
    let n = o;
    if (filtre) { const fi = c.createBiquadFilter(); fi.type = "lowpass"; fi.frequency.value = filtre; o.connect(fi); n = fi; }
    n.connect(g).connect(sortie); o.start();
    return {
      regler(freq, vol) { const t = c.currentTime; if (freq) o.frequency.setTargetAtTime(freq, t, 0.05); if (vol !== undefined) g.gain.setTargetAtTime(vol, t, 0.06); },
      arreter() { const t = c.currentTime; g.gain.setTargetAtTime(0, t, 0.05); o.stop(t + 0.4); }
    };
  },
  vent() {
    const c = contexteAudio(); if (!c) return { regler() {}, arreter() {} };
    const s = bruit(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = "bandpass"; f.frequency.value = 600; f.Q.value = 0.7; g.gain.value = 0;
    s.connect(f).connect(g).connect(sortie); s.start();
    return {
      regler(force) { const t = c.currentTime; g.gain.setTargetAtTime(Math.min(0.5, force * 0.5), t, 0.08); f.frequency.setTargetAtTime(400 + force * 1800, t, 0.1); },
      arreter() { g.gain.setTargetAtTime(0, c.currentTime, 0.05); s.stop(c.currentTime + 0.4); }
    };
  }
};

// ---------------------------------------------------------------- micro
export class Micro {
  constructor(stream) {
    const c = contexteAudio();
    this.stream = stream;
    this.src = c.createMediaStreamSource(stream);
    this.an = c.createAnalyser();
    this.an.fftSize = 2048;
    this.an.smoothingTimeConstant = 0;
    this.src.connect(this.an);
    this.temps = new Float32Array(this.an.fftSize);
    this.freq = new Float32Array(this.an.frequencyBinCount);
    this.hzParBin = c.sampleRate / this.an.fftSize;
    this.bruitRms = 0.01;
    this.bruitBas = -80;
    this.lisse = 0;
    this.dernierPic = 0;
    this.rmsPrec = 0;
  }
  lire() {
    this.an.getFloatTimeDomainData(this.temps);
    this.an.getFloatFrequencyData(this.freq);
    let s = 0; for (let i = 0; i < this.temps.length; i++) s += this.temps[i] * this.temps[i];
    this.rms = Math.sqrt(s / this.temps.length);
    // énergie moyenne (dB) des basses 40-500 Hz et des aigus 2-6 kHz
    this.bas = this.bande(40, 500);
    this.aigu = this.bande(2000, 6000);
    // planéité spectrale 300-4000 Hz (souffle = bruit large bande → proche de 1)
    const i0 = Math.round(300 / this.hzParBin), i1 = Math.round(4000 / this.hzParBin);
    let lg = 0, ar = 0, n = 0;
    for (let i = i0; i < i1; i++) { const p = Math.pow(10, this.freq[i] / 10) + 1e-12; lg += Math.log(p); ar += p; n++; }
    this.planeite = Math.exp(lg / n) / (ar / n);
    return this;
  }
  bande(f0, f1) {
    const i0 = Math.max(1, Math.round(f0 / this.hzParBin)), i1 = Math.round(f1 / this.hzParBin);
    let s = 0; for (let i = i0; i < i1; i++) s += this.freq[i];
    return s / (i1 - i0);
  }
  async calibrer(ms = 1200, surProgres) {
    const t0 = performance.now(); const rms = [], bas = [];
    while (performance.now() - t0 < ms) {
      this.lire(); rms.push(this.rms); bas.push(this.bas);
      surProgres && surProgres((performance.now() - t0) / ms);
      await new Promise(r => setTimeout(r, 30));
    }
    rms.sort((a, b) => a - b); bas.sort((a, b) => a - b);
    this.bruitRms = Math.max(0.003, rms[Math.floor(rms.length * 0.6)] || 0.01);
    this.bruitBas = bas[Math.floor(bas.length * 0.6)] || -80;
  }
  // force de souffle 0..1 : niveau au-dessus du bruit ambiant + basses fortes + spectre plat
  souffle() {
    this.lire();
    const audessus = Math.max(0, this.rms - this.bruitRms * 1.6);
    const niveau = Math.min(1, audessus / 0.06);
    const basses = Math.min(1, Math.max(0, (this.bas - this.bruitBas - 6) / 18));
    const plat = Math.min(1, this.planeite * 4);
    let f = niveau * (0.45 + 0.35 * basses + 0.2 * plat);
    if (this.rms < this.bruitRms * 1.4) f = 0;
    this.lisse += (f - this.lisse) * (f > this.lisse ? 0.5 : 0.12);
    return this.lisse;
  }
  // hauteur par autocorrélation (méthode ACF2+ avec interpolation parabolique)
  hauteur() {
    this.an.getFloatTimeDomainData(this.temps);
    const buf = this.temps; const N = buf.length;
    let rms = 0; for (let i = 0; i < N; i++) rms += buf[i] * buf[i]; rms = Math.sqrt(rms / N);
    if (rms < Math.max(0.01, this.bruitRms * 1.5)) return null;
    let a = 0, b = N - 1; const seuil = 0.2;
    for (let i = 0; i < N / 2; i++) if (Math.abs(buf[i]) < seuil * rms * 3) { a = i; break; }
    for (let i = 1; i < N / 2; i++) if (Math.abs(buf[N - i]) < seuil * rms * 3) { b = N - i; break; }
    const x = buf.slice(a, b); const n = x.length;
    const c = new Float32Array(n);
    const maxLag = Math.min(n, Math.round(contexteAudio().sampleRate / 70));
    for (let l = 0; l < maxLag; l++) { let s = 0; for (let i = 0; i < n - l; i++) s += x[i] * x[i + l]; c[l] = s; }
    let d = 0; while (d < maxLag - 1 && c[d] > c[d + 1]) d++;
    let mx = -1, pos = -1;
    for (let i = d; i < maxLag; i++) if (c[i] > mx) { mx = c[i]; pos = i; }
    if (pos <= 0) return null;
    const clarte = mx / (c[0] || 1);
    if (clarte < 0.6) return null;
    let T = pos;
    const x1 = c[pos - 1], x2 = c[pos], x3 = c[pos + 1] || x2;
    const aa = (x1 + x3 - 2 * x2) / 2, bb = (x3 - x1) / 2;
    if (aa) T = pos - bb / (2 * aa);
    return { f: contexteAudio().sampleRate / T, clarte, rms };
  }
  // claquement de mains : attaque brusque, riche en aigus
  claquement() {
    this.lire();
    const now = performance.now();
    const saut = this.rms > Math.max(0.06, this.bruitRms * 5) && this.rms > this.rmsPrec * 2.2;
    const riche = this.aigu > this.bas - 25;
    this.rmsPrec = this.rmsPrec * 0.6 + this.rms * 0.4;
    if (saut && riche && now - this.dernierPic > 220) { this.dernierPic = now; return true; }
    return false;
  }
  fermer() { try { this.src.disconnect(); } catch (e) { /* déjà déconnecté */ } this.stream.getTracks().forEach(t => t.stop()); }
}

export const NOMS_NOTES = ["Do", "Do♯", "Ré", "Ré♯", "Mi", "Fa", "Fa♯", "Sol", "Sol♯", "La", "La♯", "Si"];
export function freqVersNote(f) {
  const m = 69 + 12 * Math.log2(f / 440);
  const r = Math.round(m);
  return { midi: r, classe: ((r % 12) + 12) % 12, cents: (m - r) * 100, nom: NOMS_NOTES[((r % 12) + 12) % 12], octave: Math.floor(r / 12) - 1 };
}
export const noteVersFreq = midi => 440 * Math.pow(2, (midi - 69) / 12);
