// Démo 5 — La boule à neige : secouer pour dissiper la tempête et révéler l'indice
import { canvasPlein, el } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";
import { secousses } from "../core/mouvement.js";

export async function lancer(ctx) {
  const C = canvasPlein(ctx.scene); const g = C.g;
  const N = 900;
  const flocons = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), vx: 0, vy: 0, r: 0.6 + Math.random() * 2.6, p: Math.random() * 6 }));
  let givre = 1, agitation = 0, tps = 0, fini = false, total = 0;
  const vent = son.vent(); ctx.surNettoyage(() => vent.arreter());
  // givre : texture de cristaux pré-dessinée
  const tex = document.createElement("canvas"); const gt = tex.getContext("2d");
  const dessinerGivre = () => {
    tex.width = C.w; tex.height = C.h;
    gt.fillStyle = "rgba(220,236,255,1)"; gt.fillRect(0, 0, C.w, C.h);
    gt.strokeStyle = "rgba(150,190,240,.55)"; gt.lineWidth = 1.2;
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * C.w, y = Math.random() * C.h, R = 20 + Math.random() * 60;
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + i;
        gt.beginPath(); gt.moveTo(x, y); gt.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); gt.stroke();
        for (let j = 1; j < 4; j++) { const bx = x + Math.cos(a) * R * j / 4, by = y + Math.sin(a) * R * j / 4, l = R * 0.25 * (1 - j / 5); gt.beginPath(); gt.moveTo(bx, by); gt.lineTo(bx + Math.cos(a + .6) * l, by + Math.sin(a + .6) * l); gt.moveTo(bx, by); gt.lineTo(bx + Math.cos(a - .6) * l, by + Math.sin(a - .6) * l); gt.stroke(); }
      }
    }
  };
  C.surTaille = dessinerGivre; dessinerGivre();
  const surS = f => {
    agitation = Math.min(1.5, agitation + f * 0.9);
    total += f;
    for (const p of flocons) { p.vx += (Math.random() - 0.5) * f * 0.08; p.vy += (Math.random() - 0.7) * f * 0.08; }
    if (Math.random() < 0.4) vibrer(15);
  };
  const s = await secousses(ctx, surS);
  ctx.consigne(s.reel ? "<b>Secoue</b> le téléphone pour chasser la tempête ❄️" : "Agite la souris de gauche à droite, ou touche « Secouer »");
  if (s.btn) ctx.repli(s.btn);
  ctx.etat("L'indice dort sous le givre");
  ctx.boucle((dt, t) => {
    tps += dt;
    agitation *= Math.pow(0.4, dt);
    vent.regler(Math.min(1, agitation * 0.6));
    // le givre fond quand on secoue, et pas tout seul
    if (agitation > 0.15) givre = Math.max(0, givre - dt * agitation * 0.22);
    const W = C.w, H = C.h;
    // fond : nuit d'hiver + indice
    const fd = g.createLinearGradient(0, 0, 0, H); fd.addColorStop(0, "#0d2350"); fd.addColorStop(1, "#1d3a64");
    g.fillStyle = fd; g.fillRect(0, 0, W, H);
    // maison en pain d'épices et indice
    g.save(); g.translate(W / 2, H * 0.47);
    const s2 = Math.min(W / 400, H / 760);
    g.scale(s2, s2);
    g.fillStyle = "#e7f2ff"; g.beginPath(); g.ellipse(0, 150, 200, 40, 0, 0, 7); g.fill();
    g.fillStyle = "#7a3b1d"; g.fillRect(-90, 20, 180, 130);
    g.fillStyle = "#b84a2a"; g.beginPath(); g.moveTo(-115, 30); g.lineTo(0, -70); g.lineTo(115, 30); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.moveTo(-115, 30); g.lineTo(0, -70); g.lineTo(115, 30); g.lineTo(100, 38); g.lineTo(0, -52); g.lineTo(-100, 38); g.fill();
    g.fillStyle = "#ffd36b"; g.shadowColor = "#ffb000"; g.shadowBlur = 25 + Math.sin(tps * 3) * 8;
    g.fillRect(-60, 55, 40, 40); g.fillRect(20, 55, 40, 40); g.shadowBlur = 0;
    g.fillStyle = "#3a1a0a"; g.fillRect(-18, 90, 36, 60);
    g.font = "900 34px Cinzel, serif"; g.textAlign = "center"; g.fillStyle = "#ffe7a8"; g.shadowColor = "#000"; g.shadowBlur = 10;
    g.fillText("Indice :", 0, -150);
    g.font = "800 30px Outfit, sans-serif"; g.fillText("sous le 3e sapin", 0, -110);
    g.shadowBlur = 0;
    for (let i = -1; i <= 1; i += 2) { g.fillStyle = "#1f6a44"; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(i * 165, 60 - k * 40 - 30); g.lineTo(i * 165 - 40 + k * 8, 110 - k * 40); g.lineTo(i * 165 + 40 - k * 8, 110 - k * 40); g.fill(); } }
    g.restore();
    // givre par-dessus
    g.globalAlpha = Math.min(1, givre * 1.1); g.drawImage(tex, 0, 0, W, H); g.globalAlpha = 1;
    // neige
    g.fillStyle = "#fff";
    for (const p of flocons) {
      p.vy += (0.00012 + 0.0001 * p.r) * (1 - Math.min(1, agitation)) ; p.vx *= 0.96; p.vy *= 0.96;
      p.x += p.vx + Math.sin(tps + p.p) * 0.0004; p.y += p.vy + 0.0007 * p.r * 0.3;
      if (p.y > 1) { p.y = 0; p.x = Math.random(); } if (p.y < 0) p.y = 1; if (p.x < 0) p.x += 1; if (p.x > 1) p.x -= 1;
      g.globalAlpha = 0.5 + p.r / 6; g.beginPath(); g.arc(p.x * W, p.y * H, p.r, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    // reflet de verre (boule)
    const rv = g.createRadialGradient(W * 0.3, H * 0.25, 10, W * 0.3, H * 0.25, W * 0.6); rv.addColorStop(0, "rgba(255,255,255,.12)"); rv.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = rv; g.fillRect(0, 0, W, H);
    ctx.jauge(1 - givre);
    window.__laboSonde = { givre: +givre.toFixed(2), agitation: +agitation.toFixed(2) };
    if (!fini && givre <= 0.02) {
      fini = true; son.carillon(1175);
      ctx.consigne("La tempête s'est calmée : lis l'indice !");
      ctx.minuterie(() => ctx.reussir({ titre: "Indice révélé", ico: "❄️", texte: "« Sous le 3<sup>e</sup> sapin ».<br>Un geste énergique, parfait en extérieur." }), 2200);
    }
  });
}
