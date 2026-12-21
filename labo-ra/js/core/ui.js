// Labo RA — outils d'interface partagés par les démos
export const $ = (s, r = document) => r.querySelector(s);
export function el(tag, attrs = {}, ...enfants) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "class") e.className = v;
    else if (k === "html") e.innerHTML = v;
    else if (k === "style" && typeof v === "object") Object.assign(e.style, v);
    else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
    else if (v !== false && v !== null && v !== undefined) e.setAttribute(k, v === true ? "" : v);
  }
  for (const c of enfants.flat()) if (c !== null && c !== undefined) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const alea = (a, b) => a + Math.random() * (b - a);

// Canvas plein écran net (devicePixelRatio) qui suit le redimensionnement
export function canvasPlein(parent, { dprMax = 2, alpha = true, contexte = "2d" } = {}) {
  const cv = el("canvas", { class: "plein" });
  parent.append(cv);
  const o = { cv, g: contexte === "2d" ? cv.getContext("2d", { alpha }) : null, w: 0, h: 0, dpr: 1, surTaille: null };
  const taille = () => {
    const r = parent.getBoundingClientRect();
    o.dpr = Math.min(dprMax, window.devicePixelRatio || 1);
    o.w = Math.max(1, r.width); o.h = Math.max(1, r.height);
    cv.width = Math.round(o.w * o.dpr); cv.height = Math.round(o.h * o.dpr);
    if (o.g) o.g.setTransform(o.dpr, 0, 0, o.dpr, 0, 0);
    o.surTaille && o.surTaille(o);
  };
  taille();
  const ro = new ResizeObserver(taille); ro.observe(parent);
  o.detruire = () => ro.disconnect();
  return o;
}

// Confettis dorés de réussite
export function confettis(parent, duree = 3500) {
  const cv = el("canvas", { class: "confettis" }); parent.append(cv);
  const dpr = Math.min(2, devicePixelRatio || 1);
  const W = cv.width = parent.clientWidth * dpr, H = cv.height = parent.clientHeight * dpr;
  const g = cv.getContext("2d");
  const cols = ["#f6d88f", "#ffe7a8", "#ff6fb5", "#8a5cff", "#5ee7ff", "#5effb1", "#ffffff"];
  const P = Array.from({ length: 170 }, () => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.2, y: H * 0.42, vx: (Math.random() - 0.5) * 26 * dpr, vy: (-Math.random() * 22 - 8) * dpr,
    r: (4 + Math.random() * 6) * dpr, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, c: cols[(Math.random() * cols.length) | 0], forme: Math.random() < 0.3 ? 1 : 0
  }));
  const t0 = performance.now();
  const pas = t => {
    const age = t - t0; g.clearRect(0, 0, W, H);
    for (const p of P) {
      p.vy += 0.55 * dpr; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.a += p.va;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = Math.max(0, 1 - age / duree);
      g.fillStyle = p.c;
      if (p.forme) { g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? p.r * 0.45 : p.r; g.lineTo(rr * Math.cos(i * Math.PI / 5), rr * Math.sin(i * Math.PI / 5)); } g.fill(); }
      else g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
      g.restore();
    }
    if (age < duree) requestAnimationFrame(pas); else cv.remove();
  };
  requestAnimationFrame(pas);
}

// Étincelles qui suivent un point (utilisé par plusieurs démos)
export class Etincelles {
  constructor() { this.p = []; }
  emettre(x, y, n = 10, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = o.angle !== undefined ? o.angle + (Math.random() - 0.5) * (o.ecart || 1) : Math.random() * Math.PI * 2;
      const v = (o.vitesse || 3) * (0.4 + Math.random());
      this.p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 1, d: 0.012 + Math.random() * 0.02, r: (o.taille || 2.5) * (0.5 + Math.random()), h: o.teinte !== undefined ? o.teinte + (Math.random() - 0.5) * 30 : 45 + Math.random() * 20, g: o.gravite || 0 });
    }
  }
  dessiner(g) {
    g.save(); g.globalCompositeOperation = "lighter";
    for (let i = this.p.length - 1; i >= 0; i--) {
      const p = this.p[i]; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.97; p.vy *= 0.97; p.vie -= p.d;
      if (p.vie <= 0) { this.p.splice(i, 1); continue; }
      const r = p.r * (0.5 + p.vie);
      const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3);
      gr.addColorStop(0, `hsla(${p.h},100%,85%,${p.vie})`); gr.addColorStop(1, `hsla(${p.h},100%,60%,0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, r * 3, 0, 7); g.fill();
    }
    g.restore();
  }
}

// Bouton « à maintenir » (repli tactile pour souffle, couvrir, etc.)
export function boutonAppui(texte, cls = "btn verre appui") {
  const b = el("button", { class: cls, type: "button" }, texte);
  b.enfonce = false;
  const on = e => { e.preventDefault(); b.enfonce = true; b.classList.add("enfonce"); };
  const off = () => { b.enfonce = false; b.classList.remove("enfonce"); };
  b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off);
  b.addEventListener("contextmenu", e => e.preventDefault());
  return b;
}

// Petite voix de narration (synthèse vocale si disponible)
export function dire(texte) {
  try {
    if (!("speechSynthesis" in window) || localStorage.getItem("labo-muet") === "1") return;
    const u = new SpeechSynthesisUtterance(texte); u.lang = "fr-FR"; u.rate = 1.02; u.pitch = 0.95;
    const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.startsWith("fr")); if (v) u.voice = v;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) { /* narration facultative */ }
}

export function distanceTexte(a, b) {
  a = a.toLowerCase(); b = b.toLowerCase();
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
export const sansAccents = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
