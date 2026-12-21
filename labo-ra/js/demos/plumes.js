// Démo 1 — Le nid de plumes : souffler pour faire s'envoler les plumes qui cachent un animal
import { canvasPlein, el, alea, clamp, boutonAppui, Etincelles } from "../core/ui.js";
import { Micro, son, vibrer } from "../core/audio.js";

function dessinerHibou(g, x, y, s, t, eveil) {
  g.save(); g.translate(x, y); g.scale(s, s);
  // halo
  const h = g.createRadialGradient(0, 0, 10, 0, 0, 190);
  h.addColorStop(0, `rgba(246,216,143,${0.25 + 0.35 * eveil})`); h.addColorStop(1, "rgba(246,216,143,0)");
  g.fillStyle = h; g.beginPath(); g.arc(0, 0, 190, 0, 7); g.fill();
  // branche
  g.strokeStyle = "#5a3a22"; g.lineWidth = 14; g.lineCap = "round";
  g.beginPath(); g.moveTo(-150, 112); g.quadraticCurveTo(0, 100, 160, 122); g.stroke();
  g.fillStyle = "#3f7a4a"; for (const [lx, ly, r] of [[-120, 104, -0.5], [130, 116, 0.6]]) { g.save(); g.translate(lx, ly); g.rotate(r); g.beginPath(); g.ellipse(0, -12, 9, 20, 0, 0, 7); g.fill(); g.restore(); }
  // corps
  const corps = g.createLinearGradient(0, -110, 0, 110);
  corps.addColorStop(0, "#a8774f"); corps.addColorStop(1, "#6b4428");
  g.fillStyle = corps; g.beginPath(); g.ellipse(0, 10, 92, 108, 0, 0, 7); g.fill();
  // oreilles
  g.beginPath(); g.moveTo(-70, -70); g.lineTo(-86, -128); g.lineTo(-34, -92); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(70, -70); g.lineTo(86, -128); g.lineTo(34, -92); g.closePath(); g.fill();
  // ventre
  g.fillStyle = "#f3dcb4"; g.beginPath(); g.ellipse(0, 40, 58, 66, 0, 0, 7); g.fill();
  g.strokeStyle = "rgba(140,100,60,.55)"; g.lineWidth = 3;
  for (let r = 0; r < 4; r++) for (let c = -2; c <= 2; c++) { if (Math.abs(c) + r > 4) continue; const px = c * 20 + (r % 2) * 10, py = 8 + r * 22; g.beginPath(); g.arc(px, py, 8, 0.2, Math.PI - 0.2); g.stroke(); }
  // ailes
  g.fillStyle = "#7d5232";
  const bat = Math.sin(t * 9) * 0.25 * eveil;
  g.save(); g.translate(-86, 10); g.rotate(0.15 - bat); g.beginPath(); g.ellipse(0, 0, 26, 70, 0, 0, 7); g.fill(); g.restore();
  g.save(); g.translate(86, 10); g.rotate(-0.15 + bat); g.beginPath(); g.ellipse(0, 0, 26, 70, 0, 0, 7); g.fill(); g.restore();
  // visage
  g.fillStyle = "#e9c99a"; g.beginPath(); g.ellipse(-36, -40, 40, 38, 0, 0, 7); g.ellipse(36, -40, 40, 38, 0, 0, 7); g.fill();
  const cligne = (Math.sin(t * 1.7) > 0.985) ? 0.1 : 1;
  const ouvert = Math.max(0.08, eveil) * cligne;
  for (const sx of [-1, 1]) {
    g.fillStyle = "#fff"; g.beginPath(); g.ellipse(sx * 36, -40, 26, 26 * ouvert, 0, 0, 7); g.fill();
    if (ouvert > 0.2) {
      g.fillStyle = "#f0a020"; g.beginPath(); g.ellipse(sx * 36, -40, 17, 17 * ouvert, 0, 0, 7); g.fill();
      g.fillStyle = "#1a0e05"; g.beginPath(); g.ellipse(sx * 36, -40, 9, 9 * ouvert, 0, 0, 7); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(sx * 36 + 5, -46, 4, 0, 7); g.fill();
    } else { g.strokeStyle = "#3a2410"; g.lineWidth = 4; g.beginPath(); g.arc(sx * 36, -42, 16, 0.2, Math.PI - 0.2); g.stroke(); }
  }
  // bec
  g.fillStyle = "#f2b33a"; g.beginPath(); g.moveTo(-10, -22); g.lineTo(10, -22); g.lineTo(0, 0); g.closePath(); g.fill();
  // pattes
  g.fillStyle = "#f2b33a"; for (const sx of [-30, 30]) for (const k of [-8, 0, 8]) { g.beginPath(); g.ellipse(sx + k, 116, 4, 9, 0, 0, 7); g.fill(); }
  g.restore();
}

// les plumes sont pré-dessinées en sprites (rendu fluide même sur petit téléphone)
const sprites = new Map();
function sprite(p) {
  const cle = p.type;
  if (sprites.has(cle)) return sprites.get(cle);
  const L = 80, W = 22, k = 2;
  const cv = document.createElement("canvas"); cv.width = (W * 2 + 8) * k; cv.height = (L + 16) * k;
  const g = cv.getContext("2d"); g.scale(k, k); g.translate(W + 4, L / 2 + 6);
  dessinerPlumeBrute(g, { L, W, h: p.h, l: p.l });
  sprites.set(cle, cv); return cv;
}
function dessinerPlume(g, p) {
  const sp = sprite(p);
  g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(p.L / 80, p.flip * p.L / 80);
  g.drawImage(sp, -sp.width / 4, -sp.height / 4, sp.width / 2, sp.height / 2);
  g.restore();
}
function dessinerPlumeBrute(g, p) {
  g.save();
  const L = p.L, W = p.W;
  const gr = g.createLinearGradient(0, -L / 2, 0, L / 2);
  gr.addColorStop(0, `hsl(${p.h},85%,${p.l + 18}%)`); gr.addColorStop(1, `hsl(${p.h + 20},80%,${p.l - 6}%)`);
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(0, -L / 2);
  g.bezierCurveTo(W, -L / 3, W * 0.9, L / 4, 0, L / 2);
  g.bezierCurveTo(-W * 0.8, L / 4, -W, -L / 3, 0, -L / 2); g.fill();
  g.strokeStyle = `hsla(${p.h},60%,95%,.75)`; g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(0, -L / 2); g.quadraticCurveTo(W * 0.15, 0, 0, L / 2 + 6); g.stroke();
  g.strokeStyle = `hsla(${p.h},70%,25%,.35)`; g.lineWidth = 0.8;
  for (let i = -3; i <= 3; i++) { const y = i * L / 9; g.beginPath(); g.moveTo(0, y); g.lineTo(W * 0.8, y - L / 10); g.moveTo(0, y); g.lineTo(-W * 0.8, y - L / 10); g.stroke(); }
  g.restore();
}

export async function lancer(ctx) {
  const C = canvasPlein(ctx.scene);
  const g = C.g;
  const etoiles = new Etincelles();
  let micro = null;
  const plumes = [];
  const creer = () => {
    plumes.length = 0;
    const cx = C.w / 2, cy = C.h * 0.44, R = Math.min(C.w, C.h) * 0.36;
    for (let i = 0; i < 190; i++) {
      const a = alea(0, Math.PI * 2), r = Math.sqrt(Math.random()) * R;
      plumes.push({ x: cx + Math.cos(a) * r * 1.0, y: cy + Math.sin(a) * r * 1.1, vx: 0, vy: 0, a: alea(-Math.PI, Math.PI), va: 0, L: alea(46, 78), W: alea(12, 20),
        h: [12, 28, 340, 300, 190, 45][i % 6] + (i % 3) * 7, l: 50 + (i % 3) * 5, type: (i % 6) * 3 + (i % 3), flip: Math.random() < 0.5 ? 1 : -1, couche: i / 190, libre: false, phase: alea(0, 6) });
    }
  };
  creer();
  C.surTaille = () => { if (!lance) creer(); };
  let lance = false, fini = false, eveil = 0, temps = 0;

  // micro + calibrage
  const appui = boutonAppui("🌬️ Souffler (maintenir)");
  ctx.repli(appui);
  if (ctx.acces.micro) {
    micro = new Micro(ctx.acces.micro);
    ctx.surNettoyage(() => micro.fermer());
    ctx.consigne("Silence… j'écoute le bruit de la pièce");
    ctx.jauge(0);
    await micro.calibrer(1300, p => ctx.jauge(p));
    ctx.consigne("Souffle fort vers le bas du téléphone 🌬️");
    ctx.etat("Tu peux aussi balayer les plumes avec le doigt");
  } else {
    ctx.consigne("Maintiens le bouton ou balaie les plumes au doigt");
    ctx.etat("Mode tactile activé");
  }
  lance = true;
  const vent = son.vent();
  ctx.surNettoyage(() => vent.arreter());

  // balayage au doigt
  let doigt = null;
  ctx.ecouter(C.cv, "pointerdown", e => { doigt = { x: e.clientX, y: e.clientY, vx: 0, vy: 0 }; });
  ctx.ecouter(C.cv, "pointermove", e => { if (!doigt) return; doigt.vx = e.clientX - doigt.x; doigt.vy = e.clientY - doigt.y; doigt.x = e.clientX; doigt.y = e.clientY; });
  ctx.ecouter(window, "pointerup", () => { doigt = null; });

  let derniereBouffee = 0, fondCache = null;
  ctx.boucle((dt, t) => {
    temps += dt;
    let force = micro ? micro.souffle() : 0;
    if (appui.enfonce) force = Math.max(force, 0.55 + 0.25 * Math.sin(t / 90));
    vent.regler(force);
    if (force > 0.35 && t - derniereBouffee > 400) { vibrer(15); derniereBouffee = t; }
    const cx = C.w / 2, cy = C.h * 0.44;
    // fond
    if (!fondCache || fondCache.w !== C.w || fondCache.h !== C.h) {
      const f = document.createElement("canvas"); f.width = C.w; f.height = C.h; const fg = f.getContext("2d");
      const fond = fg.createRadialGradient(cx, cy, 20, cx, cy, Math.max(C.w, C.h) * 0.8);
      fond.addColorStop(0, "#3a2160"); fond.addColorStop(0.5, "#1a0e36"); fond.addColorStop(1, "#08040f");
      fg.fillStyle = fond; fg.fillRect(0, 0, C.w, C.h);
      for (let i = 0; i < 70; i++) { fg.fillStyle = `rgba(255,255,255,${Math.random() * 0.7})`; fg.fillRect(Math.random() * C.w, Math.random() * C.h * 0.7, 1.5, 1.5); }
      fondCache = { cv: f, w: C.w, h: C.h };
    }
    g.drawImage(fondCache.cv, 0, 0, C.w, C.h);
    // lune
    g.fillStyle = "rgba(255,240,200,.9)"; g.beginPath(); g.arc(C.w * 0.82, C.h * 0.14, 26, 0, 7); g.fill();
    g.fillStyle = "#2a1850"; g.beginPath(); g.arc(C.w * 0.82 + 10, C.h * 0.14 - 6, 22, 0, 7); g.fill();
    const s = Math.min(C.w / 420, C.h / 760) * 1.05;
    const restantes = plumes.filter(p => !p.libre).length;
    const progres = 1 - restantes / 190;
    if (fini) eveil = Math.min(1, eveil + dt * 0.8);
    dessinerHibou(g, cx, cy, s, temps, eveil);
    // physique des plumes
    for (const p of plumes) {
      const exposee = p.couche > 1 - (progres + 0.12);
      if (!p.libre && force > 0.12 && (exposee || Math.random() < 0.004)) {
        if (Math.random() < force * 0.12) { p.libre = true; son.tic(alea(900, 1600)); }
      }
      if (doigt && !p.libre) {
        const d = Math.hypot(p.x - doigt.x, p.y - doigt.y);
        if (d < 60 && Math.hypot(doigt.vx, doigt.vy) > 4) { p.libre = true; p.vx = doigt.vx * 0.6; p.vy = doigt.vy * 0.6 - 2; }
      }
      if (p.libre) {
        // poussée vers le haut + dispersion depuis le centre, flottement, traînée de l'air
        const dx = p.x - cx, dy = p.y - (cy + 120 * s);
        const n = Math.hypot(dx, dy) || 1;
        const poussee = 0.35 + force * 1.6;
        p.vx += (dx / n) * poussee * 0.6 + Math.sin(temps * 3 + p.phase) * 0.25;
        p.vy += (dy / n) * poussee * 0.5 - poussee * 0.9 + 0.05;
        p.vx *= 0.96; p.vy *= 0.96;
        p.va += (Math.sin(temps * 4 + p.phase) * 0.004) - p.va * 0.05 + p.vx * 0.0015;
        p.x += p.vx; p.y += p.vy; p.a += p.va;
      } else {
        p.a += Math.sin(temps * 2 + p.phase) * 0.002 * (1 + force * 20);
        p.x += Math.sin(temps * 8 + p.phase) * force * 1.5;
      }
    }
    for (let i = plumes.length - 1; i >= 0; i--) { const p = plumes[i]; if (p.libre && (p.y < -100 || p.x < -100 || p.x > C.w + 100)) { plumes.splice(i, 1); } }
    for (const p of plumes) dessinerPlume(g, p);
    if (fini && Math.random() < 0.3) etoiles.emettre(cx + alea(-120, 120) * s, cy + alea(-130, 100) * s, 2, { vitesse: 1, taille: 2 });
    etoiles.dessiner(g);
    const nb = plumes.filter(p => !p.libre).length;
    const prog = 1 - nb / 190;
    ctx.jauge(prog);
    window.__laboSonde = { prog: +prog.toFixed(2), force: +force.toFixed(2) };
    if (!fini && prog > 0.86) {
      fini = true;
      plumes.forEach(p => { p.libre = true; p.vy -= 3; });
      son.souffle(1.2, 0.3);
      ctx.consigne("Le hibou du Labo se réveille 🦉");
      ctx.etat("Il garde le premier chiffre du code : <b>4</b>");
      ctx.minuterie(() => ctx.reussir({ titre: "Hibou libéré !", ico: "🦉", texte: "Ton souffle a fait s'envoler toutes les plumes.<br>Le hibou t'offre le chiffre <b>4</b>." }), 2200);
    }
  });
}
