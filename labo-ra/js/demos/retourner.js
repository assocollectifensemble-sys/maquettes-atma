// Démo 8 — Le sort à charger : poser le téléphone écran contre la table, puis le relever
import { canvasPlein, el, Etincelles } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";
import { mouvementVivant } from "../core/capteurs.js";

export async function lancer(ctx) {
  const C = canvasPlein(ctx.scene); const g = C.g;
  const et = new Etincelles();
  let face = "haut", charge = 0, fini = false, tps = 0, lance = 0;
  const bourdon = son.continu("sawtooth", 55, 300); ctx.surNettoyage(() => bourdon.arreter());
  const reel = ctx.acces.mouvement !== false && await mouvementVivant();
  if (reel) {
    // indicateur principal : inclinaison beta (même convention sur iOS et Android), face cachée ≈ ±180°
    let parBeta = false;
    ctx.ecouter(window, "deviceorientation", e => {
      if (e.beta === null || e.beta === undefined) return;
      parBeta = true;
      const b = Math.abs(e.beta);
      if (b > 145 && Math.abs(e.gamma || 0) < 40) face = "bas"; else if (b < 110) face = "haut";
    });
    ctx.ecouter(window, "devicemotion", e => {
      if (parBeta) return;
      const gz = e.accelerationIncludingGravity && e.accelerationIncludingGravity.z;
      if (gz === null || gz === undefined) return;
      // iOS : écran vers le haut → z ≈ -9.8 ; Android : z ≈ +9.8
      const z = /Android/i.test(navigator.userAgent) ? gz : -gz;
      if (z < -7) face = "bas"; else if (z > 5) face = "haut";
    });
  }
  const appui = el("button", { class: "btn verre appui", type: "button" }, "🔮 Maintenir = téléphone retourné");
  appui.addEventListener("pointerdown", e => { e.preventDefault(); face = "bas"; appui.classList.add("enfonce"); });
  for (const ev of ["pointerup", "pointerleave", "pointercancel"]) appui.addEventListener(ev, () => { if (!reel || face === "bas") face = "haut"; appui.classList.remove("enfonce"); });
  ctx.repli(appui);
  ctx.consigne(reel ? "<b>Pose le téléphone écran contre la table</b>, écoute-le se charger…" : "Maintiens le bouton pour simuler le téléphone retourné");
  ctx.etat("Puis relève-le après la grande vibration finale");
  let derV = 0;
  ctx.boucle((dt, t) => {
    tps += dt;
    if (!fini) {
      if (face === "bas") charge = Math.min(1, charge + dt / 4);
      else if (charge >= 1) { fini = true; lance = 1; son.reussite(); vibrer([80, 40, 200]); et.emettre(C.w / 2, C.h * 0.45, 120, { vitesse: 9, teinte: 280, taille: 4 });
        ctx.minuterie(() => ctx.reussir({ titre: "Sort lancé !", ico: "🔮", texte: "Charge complète, puis relevé : le sort jaillit.<br>Le joueur ne voit pas l'écran pendant la charge : le son et la vibration le guident." }), 1500); }
      else charge = Math.max(0, charge - dt / 6);
    }
    // retour sensoriel pendant la charge (écran caché) : vibrations de plus en plus rapides
    if (face === "bas" && !fini && charge < 1 && t - derV > 700 - charge * 550) { derV = t; vibrer(25 + charge * 40); }
    if (face === "bas" && charge >= 1 && !fini && t - derV > 900) { derV = t; vibrer([40, 60, 40]); son.carillon(1320); }
    bourdon.regler(55 + charge * 220, face === "bas" && !fini ? 0.04 + charge * 0.08 : 0);
    lance *= 0.97;
    const W = C.w, H = C.h, cx = W / 2, cy = H * 0.45;
    g.fillStyle = "#07030f"; g.fillRect(0, 0, W, H);
    const R = Math.min(W, H) * 0.3;
    // cercle runique
    g.save(); g.translate(cx, cy);
    for (let i = 0; i < 3; i++) {
      g.rotate(tps * (0.2 + i * 0.15) * (i % 2 ? -1 : 1) * (1 + charge * 4));
      g.strokeStyle = `hsla(${270 + i * 25},100%,${55 + charge * 25}%,${0.3 + charge * 0.6})`; g.lineWidth = 2 + i;
      g.beginPath(); g.arc(0, 0, R * (0.6 + i * 0.22), 0, 7); g.stroke();
      g.fillStyle = g.strokeStyle; g.font = `${14 + i * 4}px serif`; g.textAlign = "center";
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.fillText("ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ"[k], Math.cos(a) * R * (0.6 + i * 0.22 - 0.06), Math.sin(a) * R * (0.6 + i * 0.22 - 0.06)); }
    }
    g.restore();
    // orbe central
    const r = R * (0.25 + charge * 0.25 + lance * 1.5);
    const go = g.createRadialGradient(cx, cy, 2, cx, cy, r);
    go.addColorStop(0, "#fff"); go.addColorStop(0.3, `hsla(${290 - charge * 40},100%,75%,1)`); go.addColorStop(1, "hsla(270,100%,50%,0)");
    g.fillStyle = go; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    if (face === "bas" && Math.random() < 0.5) et.emettre(cx + (Math.random() - 0.5) * R * 2, cy + (Math.random() - 0.5) * R * 2, 1, { teinte: 280, vitesse: 1 });
    et.dessiner(g);
    // anneau de charge
    g.strokeStyle = "#f6d88f"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.arc(cx, cy, R * 1.12, -Math.PI / 2, -Math.PI / 2 + charge * Math.PI * 2); g.stroke();
    g.fillStyle = "#fff"; g.font = "900 22px Cinzel"; g.textAlign = "center"; g.fillText(`${Math.round(charge * 100)} %`, cx, cy + R * 1.12 + 40);
    ctx.etat(face === "bas" ? (charge >= 1 ? "Chargé ! Relève le téléphone ✨" : "Charge en cours… garde-le retourné") : (charge > 0 && !fini ? "Repose-le face cachée pour finir la charge" : "Puis relève-le après la grande vibration finale"));
    window.__laboSonde = { face, charge: +charge.toFixed(2) };
  });
}
