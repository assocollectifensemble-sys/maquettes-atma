// Démo 15 — Masque magique : MediaPipe Face Landmarker, bouche ouverte et clin d'œil comme commandes
import { canvasPlein, el, Etincelles } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";
import { fondCamera, mediapipe, creerTache } from "../core/camera.js";

const MASQUES = ["renard", "couronne", "papillon"];

export async function lancer(ctx) {
  const s = ctx.scene; s.style.background = "#0a0616";
  const cam = await fondCamera(ctx);
  const C = canvasPlein(s); const g = C.g;
  const et = new Etincelles();
  let masque = 0, souffles = 0, bouche = 0, cligne = 0, derBouche = false, derCligne = 0, fini = false, tps = 0;
  let pts = null; // repères visage en coordonnées écran
  const changer = () => { masque = (masque + 1) % MASQUES.length; son.pop(700); vibrer(20); ctx.toast(`Masque : ${MASQUES[masque]}`); };
  const cracher = () => { souffles++; son.souffle(0.5, 0.3); vibrer(30); ctx.etat(`Flammes : ${souffles} / 3 · clin d'œil = changer de masque`); if (souffles >= 3 && !fini) { fini = true; ctx.minuterie(() => ctx.reussir({ titre: "Dragon facial !", ico: "🎭", texte: "Bouche ouverte = flammes, clin d'œil = autre masque.<br>Un photomaton magique pour un anniversaire ou un événement." }), 1200); } };
  const btnB = el("button", { class: "btn verre petit", type: "button" }, "😮 Ouvrir la bouche");
  const btnC = el("button", { class: "btn verre petit", type: "button" }, "😉 Cligner");
  btnB.onclick = () => { bouche = 1; ctx.minuterie(() => { bouche = 0; }, 600); };
  btnC.onclick = changer;
  ctx.repli(btnB, btnC);
  let land = null;
  if (cam) {
    const voile = el("div", { class: "voile" }, el("div", {}, el("div", { class: "anneau" }), el("p", {}, "Chargement de la reconnaissance du visage…")));
    s.append(voile);
    try {
      const { vision, fichiers } = await mediapipe();
      land = await creerTache(vision.FaceLandmarker, fichiers, "modeles/face_landmarker.task", { numFaces: 1, outputFaceBlendshapes: true });
      ctx.surNettoyage(() => land.close());
      window.__laboModele = "visage-pret";
    } catch (e) { console.warn("visage", e); land = null; }
    voile.remove();
  }
  ctx.consigne(land ? "<b>Ouvre grand la bouche</b> pour cracher du feu 🔥, cligne des yeux pour changer de masque" : "Mode démo : utilise les boutons sur ce visage de démonstration");
  ctx.etat("Flammes : 0 / 3 · clin d'œil = changer de masque");
  let derTemps = -1;
  ctx.boucle((dt, t) => {
    tps += dt;
    const W = C.w, H = C.h;
    g.clearRect(0, 0, W, H);
    if (land && cam && cam.video.readyState >= 2 && cam.video.currentTime !== derTemps) {
      derTemps = cam.video.currentTime;
      const r = land.detectForVideo(cam.video, performance.now());
      if (r.faceLandmarks && r.faceLandmarks[0]) {
        const vw = cam.video.videoWidth, vh = cam.video.videoHeight, k = Math.max(W / vw, H / vh);
        const ox = (W - vw * k) / 2, oy = (H - vh * k) / 2;
        pts = r.faceLandmarks[0].map(p => ({ x: cam.miroir ? W - (ox + p.x * vw * k) : ox + p.x * vw * k, y: oy + p.y * vh * k }));
        const bs = {}; (r.faceBlendshapes[0] ? r.faceBlendshapes[0].categories : []).forEach(c => { bs[c.categoryName] = c.score; });
        bouche = bs.jawOpen || 0;
        cligne = Math.min(bs.eyeBlinkLeft || 0, bs.eyeBlinkRight || 0);
        window.__laboSonde = { visage: true, bouche: +bouche.toFixed(2), cligne: +cligne.toFixed(2) };
      } else pts = null;
    }
    if (!land) {
      // visage de démonstration dessiné (repli)
      const cx = W / 2, cy = H * 0.42, R = Math.min(W, H) * 0.22;
      g.fillStyle = "#f3c9a6"; g.beginPath(); g.ellipse(cx, cy, R * 0.8, R, 0, 0, 7); g.fill();
      const fakePts = [];
      fakePts[10] = { x: cx, y: cy - R }; fakePts[152] = { x: cx, y: cy + R }; fakePts[1] = { x: cx, y: cy + R * 0.1 };
      fakePts[33] = { x: cx - R * 0.45, y: cy - R * 0.2 }; fakePts[263] = { x: cx + R * 0.45, y: cy - R * 0.2 };
      fakePts[13] = { x: cx, y: cy + R * 0.45 }; fakePts[14] = { x: cx, y: cy + R * (0.5 + bouche * 0.3) };
      fakePts[234] = { x: cx - R * 0.8, y: cy }; fakePts[454] = { x: cx + R * 0.8, y: cy };
      g.fillStyle = "#3a2010"; for (const p of [fakePts[33], fakePts[263]]) { g.beginPath(); g.ellipse(p.x, p.y, 10, 10, 0, 0, 7); g.fill(); }
      g.fillStyle = "#7a1d2a"; g.beginPath(); g.ellipse(cx, cy + R * 0.5, R * 0.25, 6 + bouche * R * 0.3, 0, 0, 7); g.fill();
      pts = fakePts;
    }
    if (pts) dessinerMasque(g, pts, MASQUES[masque], tps);
    // commandes
    const ouverte = bouche > 0.45;
    if (ouverte && pts) {
      const m = { x: (pts[13].x + pts[14].x) / 2, y: (pts[13].y + pts[14].y) / 2 };
      const dir = Math.atan2(pts[152].y - pts[10].y, pts[152].x - pts[10].x);
      et.emettre(m.x, m.y, 5, { angle: dir, ecart: 0.6, vitesse: 8, teinte: 25, taille: 4 });
    }
    if (ouverte && !derBouche) cracher();
    derBouche = ouverte;
    if (cligne > 0.55 && t - derCligne > 900) { derCligne = t; changer(); }
    et.dessiner(g);
    if (land && !pts) ctx.consigne("Place ton visage face à l'écran 🙂");
  });
}

function dessinerMasque(g, p, type, t) {
  const front = p[10], menton = p[152], gO = p[234], dO = p[454], nez = p[1];
  const larg = Math.hypot(dO.x - gO.x, dO.y - gO.y), haut = Math.hypot(menton.x - front.x, menton.y - front.y);
  const ang = Math.atan2(dO.y - gO.y, dO.x - gO.x);
  g.save(); g.translate(front.x, front.y); g.rotate(ang);
  if (type === "renard") {
    for (const sx of [-1, 1]) {
      g.fillStyle = "#ff8a2a"; g.beginPath(); g.moveTo(sx * larg * 0.15, -haut * 0.05); g.lineTo(sx * larg * 0.45, -haut * 0.55); g.lineTo(sx * larg * 0.5, 0); g.fill();
      g.fillStyle = "#3a1a0a"; g.beginPath(); g.moveTo(sx * larg * 0.25, -haut * 0.08); g.lineTo(sx * larg * 0.43, -haut * 0.42); g.lineTo(sx * larg * 0.45, -haut * 0.05); g.fill();
    }
  } else if (type === "couronne") {
    const w = larg * 0.8, h = haut * 0.3;
    const gr = g.createLinearGradient(0, -h * 1.4, 0, 0); gr.addColorStop(0, "#fff3c4"); gr.addColorStop(1, "#e9ae45");
    g.fillStyle = gr; g.beginPath(); g.moveTo(-w / 2, -h * 0.1);
    for (let i = 0; i <= 4; i++) { g.lineTo(-w / 2 + i * w / 4, -h * (i % 2 ? 0.7 : 1.4)); }
    g.lineTo(w / 2, -h * 0.1); g.closePath(); g.fill();
    ["#ff4f7a", "#5ee7ff", "#5effb1"].forEach((c, i) => { g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 15; g.beginPath(); g.arc(-w / 4 + i * w / 4, -h * 0.45, h * 0.12, 0, 7); g.fill(); });
    g.shadowBlur = 0;
  }
  g.restore();
  if (type === "renard") {
    // museau et moustaches
    g.save(); g.translate(nez.x, nez.y); g.rotate(ang);
    g.fillStyle = "#2a1406"; g.beginPath(); g.ellipse(0, 0, larg * 0.07, larg * 0.05, 0, 0, 7); g.fill();
    g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 2;
    for (const sx of [-1, 1]) for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(sx * larg * 0.1, larg * 0.04); g.lineTo(sx * larg * 0.42, larg * (0.04 + k * 0.08)); g.stroke(); }
    g.restore();
  }
  if (type === "papillon") {
    for (const [i, sx] of [[33, -1], [263, 1]]) {
      const o = p[i]; const bat = 0.75 + Math.sin(t * 10) * 0.25;
      g.save(); g.translate(o.x, o.y); g.rotate(ang); g.scale(sx * bat, 1);
      const gr = g.createRadialGradient(0, 0, 2, 0, 0, larg * 0.35); gr.addColorStop(0, "#5ee7ff"); gr.addColorStop(1, "rgba(138,92,255,.7)");
      g.fillStyle = gr; g.beginPath(); g.ellipse(larg * 0.12, -larg * 0.08, larg * 0.22, larg * 0.16, -0.5, 0, 7); g.fill();
      g.beginPath(); g.ellipse(larg * 0.1, larg * 0.1, larg * 0.13, larg * 0.1, 0.5, 0, 7); g.fill();
      g.restore();
    }
  }
}
