// Démo 10 — Carte à gratter : frotter pour révéler
import { canvasPlein, Etincelles } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";

export async function lancer(ctx) {
  const s = ctx.scene;
  s.style.background = "radial-gradient(circle at 50% 40%, #2a1650, #0a0616 75%)";
  // carte dessous : le lot
  const C = canvasPlein(s); const g = C.g;
  const couche = document.createElement("canvas"); const gc = couche.getContext("2d");
  const et = new Etincelles();
  let carte = null, fini = false, gratte = 0, derSon = 0, derMesure = 0, tps = 0;
  const preparer = () => {
    const w = Math.min(C.w - 40, 360), h = w * 1.35;
    carte = { x: (C.w - w) / 2, y: Math.max(80, (C.h - h) / 2 - 50), w, h };
    couche.width = Math.round(w * C.dpr); couche.height = Math.round(h * C.dpr);
    gc.setTransform(C.dpr, 0, 0, C.dpr, 0, 0);
    // surface argentée avec motif
    const gr = gc.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#d9d9e6"); gr.addColorStop(0.5, "#9fa0b8"); gr.addColorStop(1, "#e6e6f2");
    gc.fillStyle = gr; gc.fillRect(0, 0, w, h);
    gc.fillStyle = "rgba(90,70,150,.35)"; gc.font = `${w * 0.1}px serif`; gc.textAlign = "center"; gc.textBaseline = "middle";
    for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) gc.fillText(["✦", "☾", "★"][(x + y) % 3], (x + 0.5 + (y % 2) * 0.3) * w / 5, (y + 0.5) * h / 7);
    gc.fillStyle = "#3b2a7a"; gc.font = `900 ${w * 0.09}px Cinzel`; gc.fillText("GRATTE-MOI", w / 2, h / 2);
    gc.font = `600 ${w * 0.05}px Outfit`; gc.fillText("avec le doigt", w / 2, h / 2 + w * 0.09);
  };
  C.surTaille = preparer; preparer();
  const gratter = (x, y, px, py) => {
    gc.globalCompositeOperation = "destination-out";
    gc.lineCap = "round"; gc.lineWidth = 46;
    gc.beginPath(); gc.moveTo(px - carte.x, py - carte.y); gc.lineTo(x - carte.x, y - carte.y); gc.stroke();
    gc.globalCompositeOperation = "source-over";
    const t = performance.now();
    if (t - derSon > 70) { derSon = t; son.gratte(0.1); vibrer(5); }
    if (Math.random() < 0.6) et.emettre(x, y, 2, { teinte: 240, vitesse: 2, gravite: 0.15, taille: 1.5 });
  };
  let prec = null;
  ctx.ecouter(C.cv, "pointerdown", e => { prec = [e.offsetX, e.offsetY]; C.cv.setPointerCapture(e.pointerId); gratter(e.offsetX, e.offsetY, e.offsetX - 1, e.offsetY); });
  ctx.ecouter(C.cv, "pointermove", e => { if (!prec) return; gratter(e.offsetX, e.offsetY, prec[0], prec[1]); prec = [e.offsetX, e.offsetY]; });
  ctx.ecouter(C.cv, "pointerup", () => { prec = null; });
  C.cv.style.touchAction = "none";
  ctx.consigne("<b>Frotte</b> la carte argentée avec le doigt 🪙");
  ctx.etat("Un lot se cache dessous");
  const mesurer = () => {
    const d = gc.getImageData(0, 0, couche.width, couche.height).data;
    let n = 0, vide = 0; for (let i = 3; i < d.length; i += 4 * 37) { n++; if (d[i] < 40) vide++; }
    return vide / n;
  };
  ctx.boucle((dt, t) => {
    tps += dt;
    g.clearRect(0, 0, C.w, C.h);
    const { x, y, w, h } = carte;
    // dessous : ticket doré
    g.save();
    g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 30;
    const fd = g.createLinearGradient(x, y, x + w, y + h); fd.addColorStop(0, "#fff3c4"); fd.addColorStop(1, "#f3c463");
    g.fillStyle = fd; g.beginPath(); g.roundRect(x, y, w, h, 22); g.fill(); g.shadowBlur = 0;
    g.fillStyle = "#6a3a00"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `${w * 0.32}px serif`; g.fillText("🍦", x + w / 2, y + h * 0.36 + Math.sin(tps * 2) * 4);
    g.font = `900 ${w * 0.085}px Cinzel`; g.fillText("GAGNÉ !", x + w / 2, y + h * 0.62);
    g.font = `700 ${w * 0.055}px Outfit`; g.fillText("Une glace offerte au comptoir", x + w / 2, y + h * 0.72);
    g.font = `600 ${w * 0.045}px Outfit`; g.fillStyle = "#9a6a20"; g.fillText("Code : SOLEIL-974", x + w / 2, y + h * 0.82);
    g.restore();
    // couche à gratter
    g.save(); g.beginPath(); g.roundRect(x, y, w, h, 22); g.clip();
    g.drawImage(couche, x, y, w, h);
    // reflet balayant
    const rx = x + ((tps * 0.4) % 1.6 - 0.3) * w;
    const rf = g.createLinearGradient(rx - 40, y, rx + 40, y + 60); rf.addColorStop(0, "rgba(255,255,255,0)"); rf.addColorStop(0.5, `rgba(255,255,255,${0.35 * (1 - gratte)})`); rf.addColorStop(1, "rgba(255,255,255,0)");
    g.globalCompositeOperation = "source-atop"; g.fillStyle = rf; g.fillRect(x, y, w, h);
    g.restore();
    et.dessiner(g);
    if (t - derMesure > 300) { derMesure = t; gratte = mesurer(); ctx.jauge(Math.min(1, gratte / 0.6)); }
    window.__laboSonde = { gratte: +gratte.toFixed(2) };
    if (!fini && gratte > 0.6) {
      fini = true; gc.clearRect(0, 0, couche.width, couche.height);
      et.emettre(x + w / 2, y + h / 2, 70, { teinte: 45, vitesse: 6 });
      ctx.reussir({ titre: "Lot révélé", ico: "🪙", texte: "Une glace offerte !<br>Ticket à gratter numérique : idéal en fidélité ou en fin de parcours." });
    }
  });
}
