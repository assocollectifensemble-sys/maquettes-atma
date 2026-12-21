// Démo 16 — Mains magiques : attraper une orbe par pincement, puis montrer un code avec les doigts
import { canvasPlein, el, Etincelles } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";
import { fondCamera, mediapipe, creerTache } from "../core/camera.js";

const LIENS = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
const CODE = [3, 1, 5];

function compterDoigts(m) {
  // doigt levé si la pointe est plus loin du poignet que l'articulation centrale
  const d = (a, b) => Math.hypot(m[a].x - m[b].x, m[a].y - m[b].y);
  let n = 0;
  for (const [pointe, art] of [[8, 6], [12, 10], [16, 14], [20, 18]]) if (d(pointe, 0) > d(art, 0) * 1.12) n++;
  if (d(4, 17) > d(3, 17) * 1.08 && d(4, 5) > d(2, 5) * 0.9) n++;
  return n;
}

export async function lancer(ctx) {
  const s = ctx.scene; s.style.background = "radial-gradient(circle at 50% 40%, #241450, #07030f 75%)";
  const cam = await fondCamera(ctx);
  const C = canvasPlein(s); const g = C.g;
  const et = new Etincelles();
  const orbe = { x: 0.3, y: 0.3, tenue: false };
  const chaudron = { x: 0.5, y: 0.72 };
  let phase = "orbe", saisie = [], doigts = 0, stable = 0, derDoigts = -1, fini = false, tps = 0;
  let mains = [];
  let tache = null;
  if (cam) {
    const voile = el("div", { class: "voile" }, el("div", {}, el("div", { class: "anneau" }), el("p", {}, "Chargement de la reconnaissance des mains…")));
    s.append(voile);
    try {
      const { vision, fichiers } = await mediapipe();
      tache = await creerTache(vision.HandLandmarker, fichiers, "modeles/hand_landmarker.task", { numHands: 2 });
      ctx.surNettoyage(() => tache.close());
      window.__laboModele = "mains-pret";
    } catch (e) { console.warn("mains", e); tache = null; }
    voile.remove();
  }
  // repli souris : glisser l'orbe ; boutons de doigts
  let tireSouris = false;
  ctx.ecouter(C.cv, "pointerdown", e => { if (Math.hypot(e.offsetX - orbe.x * C.w, e.offsetY - orbe.y * C.h) < 60) { tireSouris = true; orbe.tenue = true; son.pop(500); } });
  ctx.ecouter(C.cv, "pointermove", e => { if (tireSouris) { orbe.x = e.offsetX / C.w; orbe.y = e.offsetY / C.h; } });
  ctx.ecouter(window, "pointerup", () => { if (tireSouris) { tireSouris = false; orbe.tenue = false; } });
  const clavier = el("div", { style: { display: "flex", gap: "6px", justifyContent: "center" } });
  for (let n = 1; n <= 5; n++) { const b = el("button", { class: "btn verre petit", type: "button", style: { minWidth: "48px" } }, `${"✋"} ${n}`); b.onclick = () => entrerChiffre(n); clavier.append(b); }
  const entrerChiffre = n => {
    if (phase !== "code" || fini) return;
    saisie.push(n); son.note(440 + n * 110, 0.3); vibrer(20);
    const ok = CODE.slice(0, saisie.length).every((v, i) => v === saisie[i]);
    if (!ok) { saisie = []; son.erreur(); ctx.toast("Recommence la séquence depuis le début"); }
    majEtat();
    if (saisie.length === CODE.length && ok) { fini = true; son.reussite(); et.emettre(C.w / 2, C.h * 0.45, 80, { teinte: 280, vitesse: 6 }); ctx.minuterie(() => ctx.reussir({ titre: "Code gestuel accepté", ico: "🖐️", texte: "Orbe attrapée par pincement, puis code 3 · 1 · 5 montré avec les doigts.<br>Sans contact : idéal sur un écran public ou une vitrine." }), 1200); }
  };
  const majEtat = () => ctx.etat(phase === "orbe" ? "Pince l'orbe (pouce + index), puis lâche-la dans le chaudron" : `Code : ${CODE.map((c, i) => i < saisie.length ? `<b>${c}</b>` : "?").join(" · ")}`);
  const consignes = () => ctx.consigne(phase === "orbe"
    ? (tache ? "<b>Pince</b> l'orbe lumineuse entre pouce et index 🤏" : "Fais glisser l'orbe jusqu'au chaudron")
    : (tache ? "Montre le code avec tes doigts : <b>3</b>, puis <b>1</b>, puis <b>5</b> ✋" : "Tape le code 3 · 1 · 5"));
  consignes(); majEtat();
  let derTemps = -1;
  ctx.boucle((dt, t) => {
    tps += dt;
    const W = C.w, H = C.h;
    g.clearRect(0, 0, W, H);
    if (tache && cam && cam.video.readyState >= 2 && cam.video.currentTime !== derTemps) {
      derTemps = cam.video.currentTime;
      const r = tache.detectForVideo(cam.video, performance.now());
      const vw = cam.video.videoWidth, vh = cam.video.videoHeight, k = Math.max(W / vw, H / vh);
      const ox = (W - vw * k) / 2, oy = (H - vh * k) / 2;
      mains = (r.landmarks || []).map(m => m.map(p => ({ x: cam.miroir ? W - (ox + p.x * vw * k) : ox + p.x * vw * k, y: oy + p.y * vh * k })));
      window.__laboSonde = { mains: mains.length, phase };
    }
    // squelettes lumineux
    for (const m of mains) {
      g.strokeStyle = "rgba(94,231,255,.85)"; g.lineWidth = 4; g.lineCap = "round"; g.shadowColor = "#5ee7ff"; g.shadowBlur = 14;
      g.beginPath(); for (const [a, b] of LIENS) { g.moveTo(m[a].x, m[a].y); g.lineTo(m[b].x, m[b].y); } g.stroke();
      g.shadowBlur = 0; g.fillStyle = "#fff"; for (const p of m) { g.beginPath(); g.arc(p.x, p.y, 3.5, 0, 7); g.fill(); }
      if (Math.random() < 0.4) et.emettre(m[8].x, m[8].y, 1, { teinte: 190, vitesse: 1 });
    }
    if (phase === "orbe") {
      // pincement
      if (tache && mains.length) {
        const m = mains[0];
        const taille = Math.hypot(m[5].x - m[0].x, m[5].y - m[0].y);
        const pince = Math.hypot(m[4].x - m[8].x, m[4].y - m[8].y) < taille * 0.35;
        const px = (m[4].x + m[8].x) / 2, py = (m[4].y + m[8].y) / 2;
        if (pince && (orbe.tenue || Math.hypot(px - orbe.x * W, py - orbe.y * H) < 70)) { if (!orbe.tenue) { son.pop(500); vibrer(20); } orbe.tenue = true; orbe.x += (px / W - orbe.x) * 0.5; orbe.y += (py / H - orbe.y) * 0.5; }
        else orbe.tenue = false;
      }
      if (!orbe.tenue && !tireSouris) { orbe.y += Math.sin(tps * 2) * 0.0006; }
      // chaudron
      const cx = chaudron.x * W, cy = chaudron.y * H;
      g.fillStyle = "#1a1030"; g.beginPath(); g.ellipse(cx, cy + 20, 80, 55, 0, 0, Math.PI); g.fill();
      g.fillStyle = "#5effb1"; g.globalAlpha = 0.6 + Math.sin(tps * 3) * 0.2; g.beginPath(); g.ellipse(cx, cy + 20, 76, 16, 0, 0, 7); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = "#8a7cc0"; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, cy + 20, 80, 18, 0, 0, 7); g.stroke();
      if (Math.random() < 0.3) et.emettre(cx + (Math.random() - .5) * 120, cy + 15, 1, { angle: -Math.PI / 2, ecart: 0.4, vitesse: 1.5, teinte: 150 });
      // orbe
      const ox = orbe.x * W, oy = orbe.y * H, R = 34 + Math.sin(tps * 4) * 3;
      const gr = g.createRadialGradient(ox, oy, 2, ox, oy, R * 2); gr.addColorStop(0, "#fff"); gr.addColorStop(0.25, "#c9a8ff"); gr.addColorStop(1, "rgba(138,92,255,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(ox, oy, R * 2, 0, 7); g.fill();
      if (orbe.tenue) { g.strokeStyle = "#f6d88f"; g.lineWidth = 3; g.beginPath(); g.arc(ox, oy, R + 6, 0, 7); g.stroke(); }
      if (!orbe.tenue && Math.hypot(ox - cx, oy - cy) < 70) {
        phase = "code"; son.grave(90, 0.8); son.carillon(1047); vibrer([30, 50, 30]);
        et.emettre(cx, cy, 70, { teinte: 150, vitesse: 6 });
        ctx.repli(clavier); consignes(); majEtat();
      }
    } else if (tache && mains.length && !fini) {
      const n = compterDoigts(mains[0].map((p, i) => p));
      if (n === derDoigts) stable += dt; else { stable = 0; derDoigts = n; }
      doigts = n;
      g.fillStyle = "#f6d88f"; g.font = "900 64px Cinzel"; g.textAlign = "center"; g.fillText(String(n), W / 2, H * 0.3);
      g.strokeStyle = "#f6d88f"; g.lineWidth = 5; g.beginPath(); g.arc(W / 2, H * 0.3 - 22, 52, -Math.PI / 2, -Math.PI / 2 + Math.min(1, stable / 0.8) * Math.PI * 2); g.stroke();
      if (stable > 0.8) { stable = -0.6; entrerChiffre(n); }
    }
    et.dessiner(g);
  });
  ctx.surNettoyage(() => { delete window.__laboCode; });
  window.__laboCode = n => { if (phase === "orbe") { orbe.x = chaudron.x; orbe.y = chaudron.y; orbe.tenue = false; } else entrerChiffre(n); };
  if (!tache) ctx.repli(el("span", { class: "petit-texte" }, "Glisse l'orbe avec le doigt"));
}
