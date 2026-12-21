// Démo 9 — Longue-vue : bouger le téléphone pour explorer un panorama (gyroscope + parallaxe)
import { canvasPlein, Etincelles } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";
import { orientation } from "../core/mouvement.js";

// panorama procédural 360° : 3 plans (montagnes, jungle, premier plan) + 4 animaux cachés
const ANIMAUX = [
  { ico: "🐊", az: 40, el: -8, nom: "le crocodile" },
  { ico: "🦜", az: 130, el: 14, nom: "le perroquet" },
  { ico: "🐢", az: 220, el: -14, nom: "la tortue" },
  { ico: "🦎", az: 305, el: 4, nom: "le caméléon" },
];

export async function lancer(ctx) {
  const C = canvasPlein(ctx.scene); const g = C.g;
  const et = new Etincelles();
  let vise = { az: 0, el: 0 }, aff = { az: 0, el: 0 };
  const trouves = new Set();
  let tps = 0, fini = false;
  const o = await orientation(ctx, C.cv, e => {
    // alpha = rotation autour de la verticale ; beta 90 = téléphone vertical
    vise.az = (360 - (e.alpha || 0)) % 360;
    vise.el = Math.max(-40, Math.min(40, (e.beta || 90) - 90));
  });
  ctx.consigne(o.reel ? "Lève le téléphone et <b>tourne-toi</b> comme avec une longue-vue 🔭" : "Fais glisser pour regarder autour de toi");
  ctx.etat(`Animaux repérés : 0 / ${ANIMAUX.length}`);
  // collines pré-calculées
  const couche = (graine, amp, base) => Array.from({ length: 361 }, (_, i) => base + amp * (Math.sin(i * 0.05 + graine) * 0.5 + Math.sin(i * 0.13 + graine * 2) * 0.3 + Math.sin(i * 0.31 + graine * 3) * 0.2));
  const montagnes = couche(1, 18, 10), foret = couche(4, 8, -4), herbes = couche(7, 5, -18);
  const lucioles = Array.from({ length: 60 }, () => ({ az: Math.random() * 360, el: -20 + Math.random() * 40, p: Math.random() * 6 }));
  ctx.boucle((dt, t) => {
    tps += dt;
    let d = vise.az - aff.az; d = ((d + 540) % 360) - 180;
    aff.az = (aff.az + d * Math.min(1, dt * 10) + 360) % 360; aff.el += (vise.el - aff.el) * Math.min(1, dt * 10);
    const W = C.w, H = C.h;
    const fov = 70, ppd = W / fov; // pixels par degré
    const X = (az, prof = 1) => { let dd = ((az - aff.az * prof + 540) % 360) - 180; return W / 2 + dd * ppd; };
    const Y = el => H / 2 - (el - aff.el) * ppd;
    // ciel
    const ciel = g.createLinearGradient(0, Y(60), 0, Y(-30)); ciel.addColorStop(0, "#120a35"); ciel.addColorStop(0.55, "#5a2d82"); ciel.addColorStop(0.8, "#ff8c6b"); ciel.addColorStop(1, "#ffcf7a");
    g.fillStyle = ciel; g.fillRect(0, 0, W, H);
    // lune
    const lx = X(170); if (lx > -100 && lx < W + 100) { g.fillStyle = "#fff6d8"; g.shadowColor = "#fff6d8"; g.shadowBlur = 40; g.beginPath(); g.arc(lx, Y(32), 34, 0, 7); g.fill(); g.shadowBlur = 0; }
    // étoiles
    g.fillStyle = "#fff";
    for (let i = 0; i < 80; i++) { const x = X(i * 37 % 360), y = Y(20 + (i * 13 % 40)); if (x > 0 && x < W) { g.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(tps + i)); g.fillRect(x, y, 2, 2); } }
    g.globalAlpha = 1;
    // couches avec parallaxe (profondeur différente)
    const dessinerCouche = (pts, coul, prof) => {
      g.fillStyle = coul; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 6) { const az = ((aff.az * prof + (x - W / 2) / ppd) % 360 + 360) % 360; const i = Math.floor(az); g.lineTo(x, Y(pts[i])); }
      g.lineTo(W, H); g.fill();
    };
    dessinerCouche(montagnes, "#3a1f5e", 1);
    dessinerCouche(foret, "#1b2f3a", 1);
    // animaux
    for (const a of ANIMAUX) {
      const x = X(a.az), y = Y(a.el);
      if (x < -60 || x > W + 60) continue;
      const vu = trouves.has(a.ico);
      g.font = "48px serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.globalAlpha = vu ? 1 : 0.85; g.fillText(a.ico, x, y + Math.sin(tps * 2 + a.az) * 3); g.globalAlpha = 1;
      if (vu) { g.strokeStyle = "#5effb1"; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 34, 0, 7); g.stroke(); }
      const centre = Math.hypot(x - W / 2, y - H / 2);
      if (!vu && centre < 60) {
        a.tenue = (a.tenue || 0) + dt;
        g.strokeStyle = "#f6d88f"; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 38, -Math.PI / 2, -Math.PI / 2 + a.tenue / 0.8 * Math.PI * 2); g.stroke();
        if (a.tenue > 0.8) { trouves.add(a.ico); son.carillon(880 + trouves.size * 110); vibrer(40); et.emettre(x, y, 30, { teinte: 140 }); ctx.toast(`Tu as repéré ${a.nom} !`); ctx.etat(`Animaux repérés : ${trouves.size} / ${ANIMAUX.length}`); }
      } else a.tenue = 0;
    }
    dessinerCouche(herbes, "#0b1a14", 1);
    // lucioles
    for (const l of lucioles) { const x = X(l.az), y = Y(l.el + Math.sin(tps + l.p) * 2); if (x > 0 && x < W) { g.fillStyle = `rgba(220,255,140,${0.3 + 0.7 * Math.abs(Math.sin(tps * 2 + l.p))})`; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); } }
    et.dessiner(g);
    // vignette ronde de longue-vue
    const r = Math.min(W, H) * 0.46;
    const vg = g.createRadialGradient(W / 2, H / 2, r * 0.82, W / 2, H / 2, r * 1.05);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(5,2,12,1)");
    g.fillStyle = vg; g.fillRect(0, 0, W, H);
    g.fillStyle = "#05020c"; g.beginPath(); g.rect(0, 0, W, H); g.arc(W / 2, H / 2, r * 1.04, 0, 7, true); g.fill("evenodd");
    g.strokeStyle = "rgba(246,216,143,.5)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(W / 2 - 14, H / 2); g.lineTo(W / 2 + 14, H / 2); g.moveTo(W / 2, H / 2 - 14); g.lineTo(W / 2, H / 2 + 14); g.stroke();
    // mini-boussole
    g.fillStyle = "rgba(246,216,143,.8)"; g.font = "700 13px Outfit"; g.textAlign = "center"; g.fillText(`${Math.round(aff.az)}°`, W / 2, H / 2 + r + 6);
    ctx.jauge(trouves.size / ANIMAUX.length);
    window.__laboSonde = { az: Math.round(aff.az), el: Math.round(aff.el), trouves: trouves.size };
    if (!fini && trouves.size === ANIMAUX.length) { fini = true; ctx.reussir({ titre: "Safari réussi !", ico: "🔭", texte: "Les 4 animaux sont repérés.<br>Idéal pour un parc animalier ou un belvédère." }); }
  });
  window.__laboViser = i => { vise.az = ANIMAUX[i].az; vise.el = ANIMAUX[i].el; };
  ctx.surNettoyage(() => { delete window.__laboViser; });
}
