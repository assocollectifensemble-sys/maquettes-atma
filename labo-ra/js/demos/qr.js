// Démo 18 — Le QR du portail : scanner un QR imprimé déclenche l'ouverture d'un portail
import { canvasPlein, el, Etincelles } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";
import { fondCamera, scannerQR } from "../core/camera.js";

export async function lancer(ctx) {
  const s = ctx.scene; s.style.background = "#050210";
  let ouvert = 0, actif = false, tps = 0, fini = false, texteLu = "";
  // arrivée directe par le QR (appareil photo natif du téléphone) : ?code=portail
  const direct = ctx.params.get("code") === "portail";
  const cam = direct ? null : await fondCamera(ctx);
  const C = canvasPlein(s); const g = C.g;
  const et = new Etincelles();
  const visee = el("div", { class: "cadre-visee" }, el("i"), el("i"), el("i"), el("i"), el("b"));
  if (cam) s.append(visee);
  const ouvrir = valeur => {
    if (actif) return; actif = true; texteLu = valeur;
    visee.remove(); son.grave(70, 1.4); son.carillon(660); vibrer([40, 60, 40, 60, 200]);
    if (cam) cam.video.style.filter = "brightness(.45) saturate(.6)";
    ctx.consigne("Le portail s'ouvre… ✨");
    ctx.etat(`QR lu : « ${valeur.length > 46 ? valeur.slice(0, 46) + "…" : valeur} »`);
    ctx.minuterie(() => { fini = true; ctx.reussir({ titre: "Portail ouvert !", ico: "🔳", texte: "Un simple QR imprimé déclenche une scène animée.<br>Le même QR ouvre aussi l'appli depuis l'appareil photo du téléphone." }); }, 4200);
  };
  let scanner = null;
  if (cam) {
    scanner = await scannerQR();
    ctx.consigne("Vise le <b>QR du portail</b> imprimé 🔳");
    ctx.etat(`Lecteur : ${scanner.moteur === "BarcodeDetector" ? "natif du navigateur" : "intégré"}`);
    let occupe = false;
    ctx.intervalle(async () => {
      if (occupe || actif) return; occupe = true;
      const v = await scanner.lire(cam.video); occupe = false;
      window.__laboSonde = { lu: v || null };
      if (v) ouvrir(v);
    }, 180);
  } else if (direct) {
    ctx.minuterie(() => ouvrir("portail (ouvert depuis le QR)"), 400);
  } else {
    ctx.consigne("Mode démo : touche le QR pour ouvrir le portail");
    const img = el("img", { src: "imprimer/qr-portail.png", alt: "QR du portail", style: { position: "absolute", left: "50%", top: "40%", width: "52%", transform: "translate(-50%,-50%)", borderRadius: "14px", border: "6px solid #fff", cursor: "pointer" } });
    img.onclick = () => { img.remove(); ouvrir("portail"); };
    s.insertBefore(img, C.cv.nextSibling);
  }
  const btn = el("button", { class: "btn verre petit", type: "button" }, "✨ Simuler la lecture");
  btn.onclick = () => ouvrir("simulation");
  ctx.repli(btn);
  ctx.boucle((dt, t) => {
    tps += dt;
    const W = C.w, H = C.h, cx = W / 2, cy = H * 0.42;
    g.clearRect(0, 0, W, H);
    if (!actif) return;
    ouvert = Math.min(1, ouvert + dt * 0.5);
    const e = 1 - Math.pow(1 - ouvert, 3);
    const R = Math.min(W, H) * 0.36 * e;
    // vortex
    g.save(); g.translate(cx, cy);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
    gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.2, "#b8f7ff"); gr.addColorStop(0.55, "#5b2fd6"); gr.addColorStop(1, "rgba(10,6,22,0)");
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, R, R * 1.25, 0, 0, 7); g.fill();
    for (let i = 0; i < 26; i++) {
      const a = tps * (1.5 + i * 0.04) + i * 0.7, r = R * (0.2 + (i % 8) / 9);
      g.strokeStyle = `hsla(${190 + i * 6},100%,75%,${0.5 * e})`; g.lineWidth = 2 + (i % 3);
      g.beginPath(); g.ellipse(0, 0, r, r * 1.25, 0, a, a + 1.2); g.stroke();
    }
    // anneau de pierre runique
    g.strokeStyle = "#f6d88f"; g.lineWidth = 8; g.shadowColor = "#f6d88f"; g.shadowBlur = 25;
    g.beginPath(); g.ellipse(0, 0, R * 1.05, R * 1.3, 0, 0, 7); g.stroke(); g.shadowBlur = 0;
    g.restore();
    if (Math.random() < 0.8 * e) et.emettre(cx + (Math.random() - .5) * R * 2, cy + (Math.random() - .5) * R * 2.5, 2, { teinte: 200, vitesse: 2 });
    // silhouette qui sort du portail
    if (ouvert > 0.6) {
      const k = (ouvert - 0.6) / 0.4;
      g.globalAlpha = k; g.font = `${60 + k * 60}px serif`; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("🦉", cx, cy + Math.sin(tps * 3) * 8); g.globalAlpha = 1;
    }
    et.dessiner(g);
  });
}
