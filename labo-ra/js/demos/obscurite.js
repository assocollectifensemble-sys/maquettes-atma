// Démo 17 — La nuit des lucioles : couvrir la caméra fait tomber la nuit ; torche Android en bonus
import { canvasPlein, el, boutonAppui } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";
import { echantillonneur } from "../core/camera.js";
import { brancherVideo } from "../core/capteurs.js";

export async function lancer(ctx) {
  const C = canvasPlein(ctx.scene); const g = C.g;
  const stream = ctx.acces.camera;
  let video = null, lire = null, ref = null;
  if (stream) { video = el("video", { playsinline: "", muted: "" }); await brancherVideo(video, stream); lire = echantillonneur(24); }
  const appui = boutonAppui("🤚 Maintenir = caméra couverte");
  const reperes = [appui];
  // torche (Android Chrome, caméra arrière)
  const piste = stream && stream.getVideoTracks()[0];
  const caps = piste && piste.getCapabilities ? piste.getCapabilities() : {};
  let torche = false;
  if (caps.torch) {
    const bt = el("button", { class: "btn verre petit", type: "button" }, "🔦 Torche");
    bt.onclick = async () => { torche = !torche; try { await piste.applyConstraints({ advanced: [{ torch: torche }] }); } catch (e) { torche = false; } bt.classList.toggle("enfonce", torche); son.tic(torche ? 1500 : 900); };
    reperes.push(bt);
  }
  ctx.repli(...reperes);
  if (video) {
    ctx.consigne("Un instant, je mesure la lumière…");
    const mesures = [];
    for (let i = 0; i < 10; i++) { await ctx.attendre(80); const m = lire(video); if (m) mesures.push(m.lum); }
    ref = mesures.length ? mesures.reduce((a, b) => a + b) / mesures.length : 120;
  }
  ctx.consigne(video ? "<b>Pose ta main sur la caméra</b> pour faire tomber la nuit 🌙" : "Maintiens le bouton pour faire tomber la nuit");
  ctx.etat("Les lucioles adorent le noir complet");
  const lucioles = [];
  let nuit = 0, fini = false, tps = 0, derMesure = 0, sombre = false, lum = 0;
  const grillons = son.continu("sine", 4200, 0); ctx.surNettoyage(() => grillons.arreter());
  ctx.boucle((dt, t) => {
    tps += dt;
    if (video && t - derMesure > 120) {
      derMesure = t; const m = lire(video, 0.8);
      if (m) { lum = m.lum; sombre = m.lum < Math.max(18, (ref || 120) * 0.28); }
    }
    const nuitVisee = (sombre || appui.enfonce) ? 1 : 0;
    nuit += (nuitVisee - nuit) * Math.min(1, dt * 1.8);
    grillons.regler(4000 + Math.sin(tps * 40) * 300, nuit > 0.6 && Math.sin(tps * 9) > 0.3 ? 0.015 : 0);
    if (nuit > 0.6 && lucioles.length < 40 && Math.random() < dt * 6) { lucioles.push({ x: Math.random(), y: 0.45 + Math.random() * 0.45, vx: 0, vy: 0, p: Math.random() * 6, a: 0 }); if (lucioles.length % 5 === 0) { son.tic(2200); vibrer(8); } }
    const W = C.w, H = C.h;
    // paysage : jour → nuit
    const j = 1 - nuit;
    const ciel = g.createLinearGradient(0, 0, 0, H);
    ciel.addColorStop(0, `rgb(${20 + j * 90},${10 + j * 170},${40 + j * 200})`); ciel.addColorStop(1, `rgb(${30 + j * 220},${20 + j * 170},${60 + j * 100})`);
    g.fillStyle = ciel; g.fillRect(0, 0, W, H);
    // soleil / lune
    const sy = H * (0.18 + nuit * 0.6);
    g.fillStyle = `rgba(255,220,120,${j})`; g.beginPath(); g.arc(W * 0.7, sy, 40, 0, 7); g.fill();
    g.fillStyle = `rgba(255,248,220,${nuit})`; g.shadowColor = "#fff8dc"; g.shadowBlur = 30 * nuit; g.beginPath(); g.arc(W * 0.25, H * (0.8 - nuit * 0.62), 30, 0, 7); g.fill(); g.shadowBlur = 0;
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${nuit * (0.3 + 0.7 * Math.abs(Math.sin(tps * 0.8 + i)))})`; g.fillRect((i * 97) % W, (i * 53) % (H * 0.5), 2, 2); }
    // collines et arbres
    g.fillStyle = `rgb(${10 + j * 40},${20 + j * 90},${20 + j * 40})`;
    g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 10) g.lineTo(x, H * 0.62 + Math.sin(x * 0.012) * 30 + Math.sin(x * 0.03) * 10); g.lineTo(W, H); g.fill();
    g.fillStyle = `rgb(${5 + j * 20},${12 + j * 50},${15 + j * 30})`;
    for (let i = 0; i < 7; i++) { const x = (i + 0.5) * W / 7, y = H * 0.66 + (i % 2) * 20; g.beginPath(); g.moveTo(x, y - 110); g.lineTo(x - 34, y); g.lineTo(x + 34, y); g.fill(); }
    // lucioles
    for (const l of lucioles) {
      l.vx += (Math.random() - 0.5) * 0.0004; l.vy += (Math.random() - 0.5) * 0.0004; l.vx *= 0.97; l.vy *= 0.97;
      l.x = (l.x + l.vx + 1) % 1; l.y = Math.max(0.2, Math.min(0.95, l.y + l.vy));
      l.a = Math.min(1, l.a + dt);
      const br = l.a * nuit * (0.35 + 0.65 * Math.max(0, Math.sin(tps * 3 + l.p)));
      const x = l.x * W, y = l.y * H;
      const gr = g.createRadialGradient(x, y, 0, x, y, 16); gr.addColorStop(0, `rgba(230,255,140,${br})`); gr.addColorStop(1, "rgba(180,255,80,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill();
    }
    if (nuit < 0.3) for (const l of lucioles) l.a = Math.max(0, l.a - dt * 2);
    ctx.jauge(lucioles.length / 40);
    window.__laboSonde = { nuit: +nuit.toFixed(2), lum: Math.round(lum), ref: Math.round(ref || 0), lucioles: lucioles.length };
    if (!fini && lucioles.length >= 40) {
      fini = true; son.reussite();
      ctx.consigne("Quelle nuit étoilée ✨");
      ctx.minuterie(() => ctx.reussir({ titre: "Nuit magique", ico: "🌙", texte: "Couvrir la caméra a fait tomber la nuit et réveillé 40 lucioles.<br>Effet bluffant pour une veillée ou une chambre d'enfant." }), 1500);
    }
  });
}
