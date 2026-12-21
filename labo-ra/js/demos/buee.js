// Démo 2 — Le miroir embué : le souffle dépose de la buée qui révèle un message écrit au doigt
import { canvasPlein, el, boutonAppui, Etincelles } from "../core/ui.js";
import { Micro, son, vibrer } from "../core/audio.js";

export async function lancer(ctx) {
  const scene = ctx.scene;
  scene.style.background = "radial-gradient(circle at 50% 35%, #2b4f7e, #0b1530 70%)";
  const C = canvasPlein(scene);
  const g = C.g;
  // calque buée (hors écran) : alpha = densité de buée
  const buee = document.createElement("canvas"); const gb = buee.getContext("2d");
  // calque message : traits « gras de doigt » invisibles hors buée
  const msg = document.createElement("canvas"); const gm = msg.getContext("2d");
  const preparer = () => {
    for (const c of [buee, msg]) { c.width = Math.round(C.w); c.height = Math.round(C.h); }
    gm.clearRect(0, 0, msg.width, msg.height);
    const cx = C.w / 2, cy = C.h * 0.42;
    gm.strokeStyle = "#fff"; gm.fillStyle = "#fff"; gm.lineCap = "round"; gm.lineJoin = "round";
    // cœur dessiné au doigt
    gm.lineWidth = 9;
    gm.beginPath();
    const s = Math.min(C.w, 420) / 420;
    gm.moveTo(cx, cy - 40 * s);
    gm.bezierCurveTo(cx - 10 * s, cy - 90 * s, cx - 95 * s, cy - 80 * s, cx - 90 * s, cy - 20 * s);
    gm.bezierCurveTo(cx - 85 * s, cy + 30 * s, cx - 30 * s, cy + 60 * s, cx, cy + 95 * s);
    gm.bezierCurveTo(cx + 30 * s, cy + 60 * s, cx + 85 * s, cy + 30 * s, cx + 90 * s, cy - 20 * s);
    gm.bezierCurveTo(cx + 95 * s, cy - 80 * s, cx + 10 * s, cy - 90 * s, cx, cy - 40 * s);
    gm.stroke();
    gm.font = `700 ${Math.round(46 * s)}px Outfit, sans-serif`; gm.textAlign = "center";
    gm.lineWidth = 2;
    gm.fillText("Chambre 7", cx, cy + 170 * s);
    gm.font = `600 ${Math.round(28 * s)}px Outfit, sans-serif`;
    gm.fillText("regarde sous l'oreiller", cx, cy + 210 * s);
    gb.clearRect(0, 0, buee.width, buee.height);
  };
  C.surTaille = preparer; preparer();

  // décor : salle de bain de nuit, reflet flou
  const reflets = Array.from({ length: 9 }, (_, i) => ({ x: Math.random(), y: Math.random() * 0.8, r: 40 + Math.random() * 90, h: [200, 260, 40][i % 3] }));
  const gouttes = [];
  const etincelles = new Etincelles();
  let micro = null;
  const appui = boutonAppui("🌬️ Souffler (maintenir)");
  ctx.repli(appui);
  if (ctx.acces.micro) {
    micro = new Micro(ctx.acces.micro);
    ctx.surNettoyage(() => micro.fermer());
    ctx.consigne("Silence un instant… j'écoute la pièce");
    ctx.jauge(0);
    await micro.calibrer(1200, p => ctx.jauge(p));
    ctx.consigne("Souffle doucement sur l'écran, comme sur un miroir ❄️");
  } else ctx.consigne("Maintiens le bouton pour souffler");
  ctx.etat("Le miroir garde une trace invisible…");
  const vent = son.vent(); ctx.surNettoyage(() => vent.arreter());
  let densite = 0, fini = false, tps = 0;
  ctx.boucle((dt, t) => {
    tps += dt;
    let f = micro ? micro.souffle() : 0;
    if (appui.enfonce) f = Math.max(f, 0.6);
    vent.regler(f * 0.5);
    // la buée se forme vite au souffle et s'évapore lentement
    densite = Math.max(0, Math.min(1, densite + (f > 0.1 ? f * dt * 1.4 : -dt * 0.05)));
    g.clearRect(0, 0, C.w, C.h);
    for (const r of reflets) {
      const gr = g.createRadialGradient(r.x * C.w, r.y * C.h, 0, r.x * C.w, r.y * C.h, r.r);
      gr.addColorStop(0, `hsla(${r.h},70%,70%,.35)`); gr.addColorStop(1, `hsla(${r.h},70%,50%,0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(r.x * C.w, r.y * C.h, r.r, 0, 7); g.fill();
    }
    // cadre du miroir
    g.strokeStyle = "rgba(246,216,143,.55)"; g.lineWidth = 6;
    g.beginPath(); g.roundRect(14, 70, C.w - 28, C.h - 230, 40); g.stroke();
    // buée : blanc laiteux, plus dense au centre du souffle (bas de l'écran)
    gb.clearRect(0, 0, buee.width, buee.height);
    const gr = gb.createRadialGradient(C.w / 2, C.h * 0.7, 20, C.w / 2, C.h * 0.5, C.h * 0.75);
    gr.addColorStop(0, `rgba(225,235,245,${0.88 * densite})`); gr.addColorStop(1, `rgba(225,235,245,${0.55 * densite})`);
    gb.fillStyle = gr; gb.fillRect(0, 0, buee.width, buee.height);
    // le message efface la buée : le doigt gras empêche la condensation
    gb.globalCompositeOperation = "destination-out"; gb.globalAlpha = 0.95; gb.drawImage(msg, 0, 0); gb.globalAlpha = 1; gb.globalCompositeOperation = "source-over";
    g.drawImage(buee, 0, 0, C.w, C.h);
    // gouttelettes qui coulent dans la buée
    if (densite > 0.5 && Math.random() < 0.05) gouttes.push({ x: Math.random() * C.w, y: 80 + Math.random() * C.h * 0.4, v: 0, l: 0 });
    for (const d of gouttes) { d.v = Math.min(60, d.v + dt * 30); d.y += d.v * dt; d.l = Math.min(40, d.l + d.v * dt); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(d.x, d.y - d.l); g.lineTo(d.x, d.y); g.stroke(); }
    while (gouttes.length > 30) gouttes.shift();
    etincelles.dessiner(g);
    ctx.jauge(densite);
    window.__laboSonde = { densite: +densite.toFixed(2), force: +f.toFixed(2) };
    if (!fini && densite > 0.82) {
      fini = true; son.carillon(1046); vibrer([20, 40, 20]);
      for (let i = 0; i < 40; i++) etincelles.emettre(C.w / 2 + (Math.random() - .5) * 200, C.h * 0.42 + (Math.random() - .5) * 200, 1, { teinte: 200, vitesse: 1.5 });
      ctx.consigne("Le message apparaît dans la buée 💙");
      ctx.minuterie(() => ctx.reussir({ titre: "Message révélé", ico: "🪞", texte: "« Chambre 7, regarde sous l'oreiller. »<br>Idéal pour une surprise dans une chambre d'hôtel." }), 2600);
    }
  });
}
