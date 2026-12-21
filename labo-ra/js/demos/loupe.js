// Démo 12 — La loupe : pincer pour zoomer et découvrir un détail minuscule
import { canvasPlein } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";

export async function lancer(ctx) {
  const C = canvasPlein(ctx.scene); const g = C.g;
  C.cv.style.touchAction = "none";
  // tableau détaillé dessiné hors écran (grande résolution)
  const T = 2000; const tab = document.createElement("canvas"); tab.width = T; tab.height = T; const gt = tab.getContext("2d");
  let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const ciel = gt.createLinearGradient(0, 0, 0, T); ciel.addColorStop(0, "#1d2b64"); ciel.addColorStop(0.5, "#6a3d8a"); ciel.addColorStop(1, "#0d3b2e");
  gt.fillStyle = ciel; gt.fillRect(0, 0, T, T);
  for (let i = 0; i < 500; i++) { gt.fillStyle = `rgba(255,255,255,${rnd()})`; gt.fillRect(rnd() * T, rnd() * T * 0.5, 2, 2); }
  // ville de maisons
  for (let i = 0; i < 46; i++) {
    const x = rnd() * T, w = 60 + rnd() * 140, h = 120 + rnd() * 380, y = T * 0.72 - h;
    gt.fillStyle = `hsl(${250 + rnd() * 40},30%,${12 + rnd() * 10}%)`; gt.fillRect(x, y, w, h);
    gt.beginPath(); gt.moveTo(x - 10, y); gt.lineTo(x + w / 2, y - 60 - rnd() * 60); gt.lineTo(x + w + 10, y); gt.fill();
    for (let fy = y + 20; fy < T * 0.72 - 30; fy += 34) for (let fx = x + 12; fx < x + w - 20; fx += 28) if (rnd() > 0.45) { gt.fillStyle = rnd() > 0.5 ? "#ffd36b" : "#ffb347"; gt.fillRect(fx, fy, 12, 16); }
  }
  gt.fillStyle = "#0b2a20"; gt.fillRect(0, T * 0.72, T, T * 0.28);
  for (let i = 0; i < 300; i++) { gt.fillStyle = `hsl(${120 + rnd() * 40},40%,${15 + rnd() * 15}%)`; gt.beginPath(); gt.arc(rnd() * T, T * 0.72 + rnd() * T * 0.28, 6 + rnd() * 20, 0, 7); gt.fill(); }
  // le secret : minuscule inscription dans une fenêtre
  const sx = T * 0.618, sy = T * 0.553;
  gt.fillStyle = "#ffe9a8"; gt.fillRect(sx - 9, sy - 7, 18, 14);
  gt.fillStyle = "#7a1d1d"; gt.font = "bold 4px sans-serif"; gt.textAlign = "center"; gt.textBaseline = "middle"; gt.fillText("CODE", sx, sy - 3); gt.font = "bold 5px sans-serif"; gt.fillText("8 3 1", sx, sy + 3);
  // état de la vue (centre en coordonnées tableau, zoom)
  let vue = { x: T / 2, y: T / 2, z: 0 };
  const zmin = () => Math.max(C.w / T, C.h / T);
  vue.z = zmin();
  const ptrs = new Map(); let pinch = null, fini = false, tenue = 0;
  ctx.ecouter(C.cv, "pointerdown", e => { ptrs.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); C.cv.setPointerCapture(e.pointerId); });
  ctx.ecouter(C.cv, "pointermove", e => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const av = [...ptrs.values()].map(q => ({ ...q }));
    p.x = e.offsetX; p.y = e.offsetY;
    const ap = [...ptrs.values()];
    if (ap.length === 1) { vue.x -= (ap[0].x - av[0].x) / vue.z; vue.y -= (ap[0].y - av[0].y) / vue.z; }
    else if (ap.length >= 2) {
      const d0 = Math.hypot(av[0].x - av[1].x, av[0].y - av[1].y), d1 = Math.hypot(ap[0].x - ap[1].x, ap[0].y - ap[1].y);
      const mx = (ap[0].x + ap[1].x) / 2, my = (ap[0].y + ap[1].y) / 2;
      zoomer(d1 / (d0 || 1), mx, my);
    }
  });
  for (const t of ["pointerup", "pointercancel"]) ctx.ecouter(C.cv, t, e => ptrs.delete(e.pointerId));
  const zoomer = (f, mx, my) => {
    const ax = vue.x + (mx - C.w / 2) / vue.z, ay = vue.y + (my - C.h / 2) / vue.z;
    vue.z = Math.max(zmin(), Math.min(40, vue.z * f));
    vue.x = ax - (mx - C.w / 2) / vue.z; vue.y = ay - (my - C.h / 2) / vue.z;
  };
  ctx.ecouter(C.cv, "wheel", e => { e.preventDefault(); zoomer(Math.exp(-e.deltaY * 0.002), e.offsetX, e.offsetY); }, { passive: false });
  let derTap = 0;
  ctx.ecouter(C.cv, "pointerup", e => { const t = performance.now(); if (t - derTap < 300) zoomer(2.5, e.offsetX, e.offsetY); derTap = t; });
  const plus = document.createElement("button"); plus.className = "btn verre petit"; plus.type = "button"; plus.textContent = "🔍 +";
  const moins = document.createElement("button"); moins.className = "btn verre petit"; moins.type = "button"; moins.textContent = "🔍 −";
  plus.onclick = () => zoomer(1.8, C.w / 2, C.h / 2); moins.onclick = () => zoomer(1 / 1.8, C.w / 2, C.h / 2);
  ctx.repli(moins, plus);
  ctx.consigne("<b>Pince</b> pour zoomer : un code se cache dans une fenêtre 🔍");
  ctx.etat("Glisse pour te déplacer, double-tape pour zoomer");
  ctx.boucle(dt => {
    const W = C.w, H = C.h;
    const demi = { x: W / 2 / vue.z, y: H / 2 / vue.z };
    vue.x = Math.max(demi.x, Math.min(T - demi.x, vue.x)); vue.y = Math.max(demi.y, Math.min(T - demi.y, vue.y));
    g.imageSmoothingEnabled = vue.z < 6;
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    g.drawImage(tab, vue.x - demi.x, vue.y - demi.y, demi.x * 2, demi.y * 2, 0, 0, W, H);
    // indicateur de zoom
    g.fillStyle = "rgba(246,216,143,.85)"; g.font = "700 14px Outfit"; g.textAlign = "right"; g.fillText(`×${(vue.z / zmin()).toFixed(1)}`, W - 14, 84);
    // détection : le secret est grand à l'écran et visible
    const ex = (sx - vue.x) * vue.z + W / 2, ey = (sy - vue.y) * vue.z + H / 2;
    const lisible = vue.z > 14 && ex > 40 && ex < W - 40 && ey > 90 && ey < H - 180;
    tenue = lisible ? tenue + dt : 0;
    ctx.jauge(Math.min(1, Math.log(vue.z / zmin()) / Math.log(14 / zmin())));
    window.__laboSonde = { z: +vue.z.toFixed(2), lisible };
    if (!fini && tenue > 0.7) { fini = true; son.carillon(1047); vibrer(40); ctx.reussir({ titre: "Détail trouvé !", ico: "🔍", texte: "Code 8 3 1, caché dans une fenêtre minuscule.<br>Idéal sur un plan, une fresque ou une affiche." }); }
  });
  window.__laboViser = () => { vue.x = sx; vue.y = sy; vue.z = 20; };
  ctx.surNettoyage(() => { delete window.__laboViser; });
}
