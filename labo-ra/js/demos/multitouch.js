// Démo 11 — Le sceau à cinq doigts : multi-touch simultané
import { canvasPlein, Etincelles } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";

export async function lancer(ctx) {
  const C = canvasPlein(ctx.scene); const g = C.g;
  C.cv.style.touchAction = "none";
  const et = new Etincelles();
  const doigts = new Map();
  const BUT = 4;
  let tenue = 0, fini = false, tps = 0, virtuels = 0, derN = 0;
  const notes = [523, 659, 784, 988, 1175];
  ctx.ecouter(C.cv, "pointerdown", e => { doigts.set(e.pointerId, { x: e.offsetX, y: e.offsetY, t: 0 }); C.cv.setPointerCapture(e.pointerId); son.note(notes[Math.min(4, doigts.size - 1)], 0.4, "sine", 0.2); vibrer(15); });
  ctx.ecouter(C.cv, "pointermove", e => { const d = doigts.get(e.pointerId); if (d) { d.x = e.offsetX; d.y = e.offsetY; } });
  for (const t of ["pointerup", "pointercancel"]) ctx.ecouter(C.cv, t, e => doigts.delete(e.pointerId));
  ctx.ecouter(C.cv, "contextmenu", e => e.preventDefault());
  // repli ordinateur : chaque clic sur le bouton ajoute un doigt « fantôme » pendant 4 s
  const btn = document.createElement("button"); btn.className = "btn verre"; btn.type = "button"; btn.textContent = "🖐️ Ajouter un doigt fantôme";
  btn.onclick = () => { virtuels = Math.min(BUT, virtuels + 1); son.note(notes[virtuels - 1], 0.4, "sine", 0.2); ctx.minuterie(() => { virtuels = Math.max(0, virtuels - 1); }, 4000); };
  ctx.repli(btn);
  ctx.consigne(`Pose <b>${BUT} doigts</b> en même temps sur les runes ✋`);
  ctx.etat("Plusieurs joueurs peuvent poser un doigt chacun");
  const runes = "ᚠᚱᛟᚲᛉ";
  ctx.boucle((dt, t) => {
    tps += dt;
    const W = C.w, H = C.h, cx = W / 2, cy = H * 0.44, R = Math.min(W, H) * 0.32;
    const n = Math.min(BUT, doigts.size + virtuels);
    if (n !== derN) { derN = n; ctx.etat(`${n} / ${BUT} doigts`); }
    if (n >= BUT) tenue += dt; else tenue = Math.max(0, tenue - dt * 2);
    g.fillStyle = "#07030f"; g.fillRect(0, 0, W, H);
    // sceau
    g.save(); g.translate(cx, cy); g.rotate(tps * 0.1 + tenue * 2);
    g.strokeStyle = `rgba(246,216,143,${0.3 + n / BUT * 0.6})`; g.lineWidth = 3;
    g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
    g.beginPath(); g.arc(0, 0, R * 0.8, 0, 7); g.stroke();
    g.beginPath();
    for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 4 / 5; i ? g.lineTo(Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8) : g.moveTo(Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8); }
    g.stroke();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 5, on = i < n;
      g.save(); g.translate(Math.cos(a) * R, Math.sin(a) * R); g.rotate(-(tps * 0.1 + tenue * 2));
      g.fillStyle = on ? "#f6d88f" : "#2a1d5c"; g.shadowColor = "#f6d88f"; g.shadowBlur = on ? 25 : 0;
      g.beginPath(); g.arc(0, 0, 26, 0, 7); g.fill(); g.shadowBlur = 0;
      g.fillStyle = on ? "#2a1406" : "#8a7cc0"; g.font = "24px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(runes[i], 0, 1);
      g.restore();
    }
    g.restore();
    // halo de charge
    if (tenue > 0) { const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R * (0.4 + tenue)); gr.addColorStop(0, `rgba(255,240,180,${Math.min(0.8, tenue)})`); gr.addColorStop(1, "rgba(255,200,80,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    // doigts : anneaux + liens entre eux
    const pts = [...doigts.values()];
    g.strokeStyle = "rgba(94,231,255,.6)"; g.lineWidth = 2;
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { g.beginPath(); g.moveTo(pts[i].x, pts[i].y); g.lineTo(pts[j].x, pts[j].y); g.stroke(); }
    for (const p of pts) {
      g.strokeStyle = "#5ee7ff"; g.lineWidth = 3; g.beginPath(); g.arc(p.x, p.y, 40 + Math.sin(tps * 6) * 4, 0, 7); g.stroke();
      if (Math.random() < 0.3) et.emettre(p.x, p.y, 1, { teinte: 190, vitesse: 2 });
    }
    et.dessiner(g);
    ctx.jauge(Math.min(1, tenue / 1.2));
    window.__laboSonde = { doigts: n, tenue: +tenue.toFixed(2) };
    if (!fini && tenue > 1.2) {
      fini = true; son.grave(80, 1); vibrer([50, 30, 150]);
      et.emettre(cx, cy, 90, { teinte: 45, vitesse: 7, taille: 3 });
      ctx.reussir({ titre: "Sceau activé !", ico: "✋", texte: "Quatre doigts posés ensemble ont brisé le sceau.<br>Parfait pour obliger une équipe à coopérer." });
    }
  });
}
