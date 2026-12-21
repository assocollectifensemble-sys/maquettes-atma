// Démo 6 — Labyrinthe à bille piloté par l'inclinaison
import { canvasPlein, Etincelles } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";
import { inclinaison } from "../core/mouvement.js";

// labyrinthe généré (graine fixe), cases 7 x 11
function generer(cols, lignes, graine = 7) {
  let s = graine; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const murs = Array.from({ length: lignes }, () => Array.from({ length: cols }, () => ({ n: 1, s: 1, e: 1, o: 1, vu: 0 })));
  const pile = [[0, 0]]; murs[0][0].vu = 1;
  while (pile.length) {
    const [x, y] = pile[pile.length - 1];
    const v = [[0, -1, "n", "s"], [0, 1, "s", "n"], [1, 0, "e", "o"], [-1, 0, "o", "e"]].filter(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < cols && ny < lignes && !murs[ny][nx].vu; });
    if (!v.length) { pile.pop(); continue; }
    const [dx, dy, a, b] = v[Math.floor(rnd() * v.length)];
    murs[y][x][a] = 0; murs[y + dy][x + dx][b] = 0; murs[y + dy][x + dx].vu = 1; pile.push([x + dx, y + dy]);
  }
  return murs;
}

export async function lancer(ctx) {
  const C = canvasPlein(ctx.scene); const g = C.g;
  const COLS = 7, LIG = 10;
  const M = generer(COLS, LIG, 11);
  const et = new Etincelles();
  const inc = await inclinaison(ctx, C.cv);
  ctx.consigne(inc.reel ? "<b>Incline</b> le téléphone pour guider la bille jusqu'au portail ✨" : "Glisse le doigt ou la souris (ou les flèches) pour incliner le plateau");
  ctx.etat("Le portail t'attend en bas à droite");
  const b = { x: 0.5, y: 0.5, vx: 0, vy: 0 };
  const trace = [];
  let fini = false, tps = 0, dernierChoc = 0;
  const roule = son.continu("triangle", 90, 400); ctx.surNettoyage(() => roule.arreter());
  ctx.boucle((dt, t) => {
    tps += dt;
    const marge = 18, haut = 70, bas = 170;
    const taille = Math.min((C.w - marge * 2) / COLS, (C.h - haut - bas) / LIG);
    const ox = (C.w - taille * COLS) / 2, oy = haut + (C.h - haut - bas - taille * LIG) / 2;
    const R = 0.26; // rayon en cases
    // physique (unités = cases)
    if (!fini) {
      b.vx += inc.x * 22 * dt; b.vy += inc.y * 22 * dt;
      b.vx *= Math.pow(0.35, dt); b.vy *= Math.pow(0.35, dt);
      const pas = 4;
      for (let k = 0; k < pas; k++) {
        b.x += b.vx * dt / pas; b.y += b.vy * dt / pas;
        const cx = Math.floor(b.x), cy = Math.floor(b.y);
        const c = M[Math.max(0, Math.min(LIG - 1, cy))][Math.max(0, Math.min(COLS - 1, cx))];
        const fx = b.x - cx, fy = b.y - cy;
        let choc = 0;
        if (c.o && fx < R) { b.x = cx + R; choc = Math.abs(b.vx); b.vx = Math.abs(b.vx) * 0.35; }
        if (c.e && fx > 1 - R) { b.x = cx + 1 - R; choc = Math.abs(b.vx); b.vx = -Math.abs(b.vx) * 0.35; }
        if (c.n && fy < R) { b.y = cy + R; choc = Math.max(choc, Math.abs(b.vy)); b.vy = Math.abs(b.vy) * 0.35; }
        if (c.s && fy > 1 - R) { b.y = cy + 1 - R; choc = Math.max(choc, Math.abs(b.vy)); b.vy = -Math.abs(b.vy) * 0.35; }
        // coins de murs
        for (const [px, py] of [[cx, cy], [cx + 1, cy], [cx, cy + 1], [cx + 1, cy + 1]]) {
          const dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy);
          if (d < R && d > 0) { b.x = px + dx / d * R; b.y = py + dy / d * R; const vn = b.vx * dx / d + b.vy * dy / d; if (vn < 0) { b.vx -= 1.4 * vn * dx / d; b.vy -= 1.4 * vn * dy / d; } }
        }
        if (choc > 1.2 && t - dernierChoc > 90) { dernierChoc = t; son.tic(500 + choc * 60); vibrer(Math.min(30, choc * 5)); }
      }
      b.x = Math.max(R, Math.min(COLS - R, b.x)); b.y = Math.max(R, Math.min(LIG - R, b.y));
    }
    roule.regler(70 + Math.hypot(b.vx, b.vy) * 25, Math.min(0.08, Math.hypot(b.vx, b.vy) * 0.02));
    // dessin
    const fd = g.createRadialGradient(C.w / 2, C.h / 2, 10, C.w / 2, C.h / 2, C.h * 0.7); fd.addColorStop(0, "#2a1d5c"); fd.addColorStop(1, "#0a0616");
    g.fillStyle = fd; g.fillRect(0, 0, C.w, C.h);
    g.fillStyle = "rgba(255,255,255,.04)"; g.fillRect(ox, oy, taille * COLS, taille * LIG);
    // runes au sol
    g.fillStyle = "rgba(138,92,255,.18)"; g.font = `${taille * 0.4}px serif`; g.textAlign = "center"; g.textBaseline = "middle";
    for (let y = 0; y < LIG; y++) for (let x = 0; x < COLS; x++) if ((x * 7 + y * 3) % 5 === 0) g.fillText("✦", ox + (x + .5) * taille, oy + (y + .5) * taille);
    // portail d'arrivée
    const px = ox + (COLS - 0.5) * taille, py = oy + (LIG - 0.5) * taille;
    for (let i = 0; i < 3; i++) { g.strokeStyle = `hsla(${280 + i * 30},100%,70%,${0.8 - i * 0.2})`; g.lineWidth = 3; g.beginPath(); g.arc(px, py, taille * (0.18 + i * 0.1) + Math.sin(tps * 4 + i) * 2, tps * (i + 1), tps * (i + 1) + 4.5); g.stroke(); }
    // murs
    g.strokeStyle = "#f6d88f"; g.lineWidth = Math.max(3, taille * 0.09); g.lineCap = "round"; g.shadowColor = "#e9ae45"; g.shadowBlur = 10;
    g.beginPath();
    for (let y = 0; y < LIG; y++) for (let x = 0; x < COLS; x++) {
      const c = M[y][x], X = ox + x * taille, Y = oy + y * taille;
      if (c.n) { g.moveTo(X, Y); g.lineTo(X + taille, Y); }
      if (c.o) { g.moveTo(X, Y); g.lineTo(X, Y + taille); }
      if (y === LIG - 1 && c.s) { g.moveTo(X, Y + taille); g.lineTo(X + taille, Y + taille); }
      if (x === COLS - 1 && c.e) { g.moveTo(X + taille, Y); g.lineTo(X + taille, Y + taille); }
    }
    g.stroke(); g.shadowBlur = 0;
    // traînée + bille
    const bx = ox + b.x * taille, by = oy + b.y * taille;
    trace.push([bx, by]); if (trace.length > 18) trace.shift();
    trace.forEach(([x, y], i) => { g.fillStyle = `rgba(94,231,255,${i / trace.length * 0.35})`; g.beginPath(); g.arc(x, y, taille * R * i / trace.length, 0, 7); g.fill(); });
    const gb = g.createRadialGradient(bx - taille * 0.08, by - taille * 0.08, 1, bx, by, taille * R);
    gb.addColorStop(0, "#ffffff"); gb.addColorStop(0.4, "#9ff3ff"); gb.addColorStop(1, "#2a7aff");
    g.shadowColor = "#5ee7ff"; g.shadowBlur = 20; g.fillStyle = gb; g.beginPath(); g.arc(bx, by, taille * R, 0, 7); g.fill(); g.shadowBlur = 0;
    // indicateur d'inclinaison
    g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 2; g.beginPath(); g.arc(C.w - 40, oy - 30, 18, 0, 7); g.stroke();
    g.fillStyle = "#5ee7ff"; g.beginPath(); g.arc(C.w - 40 + inc.x * 14, oy - 30 + inc.y * 14, 5, 0, 7); g.fill();
    et.dessiner(g);
    window.__laboSonde = { x: +b.x.toFixed(2), y: +b.y.toFixed(2), reel: inc.reel };
    if (!fini && Math.hypot(b.x - (COLS - 0.5), b.y - (LIG - 0.5)) < 0.35) {
      fini = true; et.emettre(px, py, 60, { teinte: 280, vitesse: 5 }); son.carillon(1320);
      ctx.reussir({ titre: "Portail atteint !", ico: "🟡", texte: "Bille guidée jusqu'au bout du labyrinthe." });
    }
  });
  // raccourci de test : window.__laboTeleporter()
  window.__laboTeleporter = () => { b.x = COLS - 0.5; b.y = LIG - 0.5; };
  ctx.surNettoyage(() => { delete window.__laboTeleporter; });
}
