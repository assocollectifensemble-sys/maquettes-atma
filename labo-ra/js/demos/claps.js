// Démo 4 — Réveille le dragon : trois claquements de mains
import { canvasPlein, Etincelles } from "../core/ui.js";
import { Micro, son, vibrer } from "../core/audio.js";

export async function lancer(ctx) {
  const C = canvasPlein(ctx.scene); const g = C.g;
  const et = new Etincelles();
  let claps = 0, eveil = 0, secousse = 0, fini = false, tps = 0, micro = null, dernier = 0;
  const zzz = [];
  const clap = () => {
    if (fini) return;
    const now = performance.now();
    if (now - dernier > 2500 && claps < 3) claps = 0; // série à faire d'affilée
    dernier = now;
    claps++; secousse = 1; vibrer(30); son.pop(300 + claps * 120);
    for (let i = 0; i < 20; i++) et.emettre(C.w / 2, C.h * 0.45, 1, { teinte: 20 + claps * 15, vitesse: 4 });
    ctx.etat(`${"👏".repeat(claps)}${"·".repeat(Math.max(0, 3 - claps))}`);
    if (claps >= 3) {
      fini = true; son.grave(60, 1.4);
      ctx.consigne("Le dragon se réveille ! 🔥");
      ctx.minuterie(() => ctx.reussir({ titre: "Dragon réveillé", ico: "🐉", texte: "Trois claquements bien francs ont suffi.<br>Parfait pour lancer un spectacle ou un goûter." }), 2600);
    }
  };
  ctx.ecouter(C.cv, "pointerdown", clap);
  if (ctx.acces.micro) {
    micro = new Micro(ctx.acces.micro);
    ctx.surNettoyage(() => micro.fermer());
    ctx.consigne("Chut, il dort… (j'écoute la pièce)");
    await micro.calibrer(1000);
    ctx.consigne("Tape <b>trois fois</b> dans tes mains 👏");
  } else ctx.consigne("Tape trois fois sur l'écran 👏");
  ctx.etat("···");
  ctx.boucle((dt, t) => {
    tps += dt;
    if (micro && micro.claquement()) clap();
    if (claps && !fini && performance.now() - dernier > 2500) { claps = 0; ctx.etat("···"); }
    eveil += ((fini ? 1 : claps / 4) - eveil) * dt * 3;
    secousse *= 0.9;
    const cx = C.w / 2 + Math.sin(tps * 60) * secousse * 6, cy = C.h * 0.47, s = Math.min(C.w / 400, C.h / 760);
    // grotte
    const fond = g.createRadialGradient(C.w / 2, cy, 30, C.w / 2, cy, C.h * 0.8);
    fond.addColorStop(0, `rgb(${60 + eveil * 70},${20 + eveil * 20},${50})`); fond.addColorStop(1, "#08030c");
    g.fillStyle = fond; g.fillRect(0, 0, C.w, C.h);
    // tas d'or
    g.fillStyle = "#c48a20";
    g.beginPath(); g.ellipse(C.w / 2, cy + 150 * s, 190 * s, 50 * s, 0, 0, 7); g.fill();
    for (let i = 0; i < 40; i++) { const a = i * 2.4, r = (i % 7) * 26 * s; g.fillStyle = i % 2 ? "#ffd86b" : "#e9ae45"; g.beginPath(); g.ellipse(C.w / 2 + Math.cos(a) * r, cy + 140 * s + Math.sin(a) * r * 0.22, 10 * s, 5 * s, 0, 0, 7); g.fill(); }
    g.save(); g.translate(cx, cy); g.scale(s, s);
    const resp = Math.sin(tps * (fini ? 4 : 1.4)) * (fini ? 6 : 4);
    // queue
    g.strokeStyle = "#3f9a6a"; g.lineWidth = 30; g.lineCap = "round";
    g.beginPath(); g.moveTo(80, 80); g.quadraticCurveTo(190, 120, 160, 40 + resp); g.stroke();
    // ailes (s'ouvrent au réveil)
    const ail = eveil;
    g.fillStyle = "#2f7a55";
    for (const sx of [-1, 1]) { g.save(); g.scale(sx, 1); g.rotate(-0.3 - ail * 0.7 + Math.sin(tps * 6) * 0.15 * ail); g.beginPath(); g.moveTo(20, -20); g.lineTo(150, -120); g.lineTo(130, -40); g.lineTo(170, -60); g.lineTo(120, 20); g.closePath(); g.fill(); g.restore(); }
    // corps
    const cg = g.createRadialGradient(-20, -10, 10, 0, 20, 140); cg.addColorStop(0, "#6fe0a0"); cg.addColorStop(1, "#1f6a44");
    g.fillStyle = cg; g.beginPath(); g.ellipse(0, 40 + resp * 0.3, 120, 80 + resp, 0, 0, 7); g.fill();
    g.fillStyle = "#cdeea0"; g.beginPath(); g.ellipse(0, 60, 70, 45, 0, 0, 7); g.fill();
    // tête (se relève)
    g.save(); g.translate(0, -40 - eveil * 50); g.rotate(-0.1 + eveil * 0.1);
    g.fillStyle = "#4fc488"; g.beginPath(); g.ellipse(0, 0, 80, 60, 0, 0, 7); g.fill();
    g.fillStyle = "#3aa06c"; g.beginPath(); g.ellipse(0, 30, 55, 32, 0, 0, 7); g.fill();
    // cornes
    g.fillStyle = "#f4e3b8"; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 40, -40); g.lineTo(sx * 70, -95); g.lineTo(sx * 58, -36); g.fill(); }
    // yeux
    for (const sx of [-1, 1]) {
      const ouv = Math.max(0.06, eveil);
      g.fillStyle = "#fff9d6"; g.beginPath(); g.ellipse(sx * 32, -8, 18, 18 * ouv, 0, 0, 7); g.fill();
      if (ouv > 0.3) { g.fillStyle = "#ff8a00"; g.beginPath(); g.ellipse(sx * 32, -8, 6, 15 * ouv, 0, 0, 7); g.fill(); }
      else { g.strokeStyle = "#1c4d33"; g.lineWidth = 4; g.beginPath(); g.arc(sx * 32, -10, 14, 0.2, Math.PI - 0.2); g.stroke(); }
    }
    g.fillStyle = "#1c4d33"; g.beginPath(); g.arc(-14, 30, 4, 0, 7); g.arc(14, 30, 4, 0, 7); g.fill();
    g.restore(); g.restore();
    // Zzz pendant le sommeil, flammes au réveil
    if (!fini && Math.random() < dt * 1.2) zzz.push({ x: cx + 60 * s, y: cy - 90 * s, v: 0, a: 1, t: 16 + Math.random() * 12 });
    for (let i = zzz.length - 1; i >= 0; i--) { const z = zzz[i]; z.y -= 30 * dt; z.x += Math.sin(tps * 2 + i) * 0.5; z.a -= dt * 0.4; if (z.a <= 0) { zzz.splice(i, 1); continue; } g.fillStyle = `rgba(200,220,255,${z.a})`; g.font = `800 ${z.t}px Outfit`; g.fillText("Z", z.x, z.y); }
    if (fini) et.emettre(cx, cy - 40 * s + 50 * s, 6, { angle: -Math.PI / 2, ecart: 0.7, vitesse: 7, teinte: 25, taille: 4 });
    et.dessiner(g);
  });
}
