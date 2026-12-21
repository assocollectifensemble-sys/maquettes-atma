// Labo RA — sources de mouvement avec repli souris/clavier/tactile pour ordinateur
import { el } from "./ui.js";
import { mouvementVivant, orientationVivante } from "./capteurs.js";

// Inclinaison : renvoie un objet { x, y } (-1..1, gravité vue dans le plan de l'écran) et .reel
export async function inclinaison(ctx, zone) {
  const s = { x: 0, y: 0, reel: false };
  const ok = ctx.acces.mouvement !== false && await mouvementVivant();
  if (ok) {
    s.reel = true;
    const signe = /Android/i.test(navigator.userAgent) ? -1 : 1; // Android et iOS ont des axes de gravité opposés
    ctx.ecouter(window, "devicemotion", e => {
      const g = e.accelerationIncludingGravity; if (!g || g.x === null) return;
      let gx = signe * g.x / 9.81, gy = -signe * g.y / 9.81;
      const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      if (ang === 90) [gx, gy] = [-gy, gx]; else if (ang === -90 || ang === 270) [gx, gy] = [gy, -gx];
      s.x += (Math.max(-1, Math.min(1, gx)) - s.x) * 0.35;
      s.y += (Math.max(-1, Math.min(1, gy)) - s.y) * 0.35;
    });
    return s;
  }
  // repli : glisser le doigt/la souris depuis le point d'appui = inclinaison ; flèches du clavier
  let dep = null;
  ctx.ecouter(zone, "pointerdown", e => { dep = { x: e.clientX, y: e.clientY }; zone.setPointerCapture && zone.setPointerCapture(e.pointerId); });
  ctx.ecouter(zone, "pointermove", e => { if (!dep) return; s.x = Math.max(-1, Math.min(1, (e.clientX - dep.x) / 90)); s.y = Math.max(-1, Math.min(1, (e.clientY - dep.y) / 90)); });
  const fin = () => { dep = null; s.x = 0; s.y = 0; };
  ctx.ecouter(zone, "pointerup", fin); ctx.ecouter(zone, "pointercancel", fin);
  const touches = {};
  ctx.ecouter(window, "keydown", e => { touches[e.key] = 1; maj(); });
  ctx.ecouter(window, "keyup", e => { touches[e.key] = 0; maj(); });
  const maj = () => {
    if (dep) return;
    s.x = (touches.ArrowRight ? 0.7 : 0) - (touches.ArrowLeft ? 0.7 : 0);
    s.y = (touches.ArrowDown ? 0.7 : 0) - (touches.ArrowUp ? 0.7 : 0);
  };
  return s;
}

// Secousses : appelle surSecousse(intensité 0..1) ; repli bouton + agitation de souris
export async function secousses(ctx, surSecousse, { bouton = true } = {}) {
  const ok = ctx.acces.mouvement !== false && await mouvementVivant();
  let prec = null;
  if (ok) {
    ctx.ecouter(window, "devicemotion", e => {
      const a = e.acceleration && e.acceleration.x !== null ? e.acceleration : null;
      if (a) { const m = Math.hypot(a.x, a.y, a.z); if (m > 6) surSecousse(Math.min(1, (m - 6) / 20)); return; }
      const g = e.accelerationIncludingGravity; if (!g || g.x === null) return;
      if (prec) { const d = Math.hypot(g.x - prec.x, g.y - prec.y, g.z - prec.z); if (d > 8) surSecousse(Math.min(1, (d - 8) / 25)); }
      prec = { x: g.x, y: g.y, z: g.z };
    });
    return { reel: true };
  }
  let derX = 0, derDir = 0, derT = 0;
  ctx.ecouter(window, "pointermove", e => {
    const dx = e.clientX - derX; derX = e.clientX;
    const dir = Math.sign(dx);
    if (Math.abs(dx) > 14 && dir !== derDir) { derDir = dir; const t = performance.now(); if (t - derT < 260) surSecousse(0.45); derT = t; }
  });
  let btn = null;
  if (bouton) {
    btn = el("button", { class: "btn verre", type: "button" }, "🫨 Secouer");
    btn.onclick = () => { for (let i = 0; i < 4; i++) ctx.minuterie(() => surSecousse(0.7), i * 70); };
  }
  return { reel: false, btn };
}

// Orientation absolue de l'appareil (alpha, beta, gamma) ; repli : glisser pour tourner
export async function orientation(ctx, zone, surOr) {
  const ok = ctx.acces.mouvement !== false && await orientationVivante();
  if (ok) {
    ctx.ecouter(window, "deviceorientation", e => { if (e.alpha === null && e.beta === null) return; surOr({ alpha: e.alpha || 0, beta: e.beta || 0, gamma: e.gamma || 0, cap: e.webkitCompassHeading }); });
    return { reel: true };
  }
  const o = { alpha: 0, beta: 80, gamma: 0 };
  let dep = null;
  ctx.ecouter(zone, "pointerdown", e => { dep = { x: e.clientX, y: e.clientY, a: o.alpha, b: o.beta }; });
  ctx.ecouter(zone, "pointermove", e => {
    if (!dep) return;
    o.alpha = ((dep.a + (e.clientX - dep.x) * 0.35) % 360 + 360) % 360;
    o.beta = Math.max(0, Math.min(170, dep.b - (e.clientY - dep.y) * 0.3));
    surOr({ ...o });
  });
  ctx.ecouter(window, "pointerup", () => { dep = null; });
  ctx.ecouter(window, "keydown", e => {
    if (e.key === "ArrowLeft") o.alpha = (o.alpha + 8) % 360; else if (e.key === "ArrowRight") o.alpha = (o.alpha + 352) % 360;
    else if (e.key === "ArrowUp") o.beta = Math.min(170, o.beta + 6); else if (e.key === "ArrowDown") o.beta = Math.max(0, o.beta - 6); else return;
    surOr({ ...o });
  });
  surOr({ ...o });
  return { reel: false };
}
