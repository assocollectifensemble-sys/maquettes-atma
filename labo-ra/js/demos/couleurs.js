// Démo 19 — La potion des couleurs : montrer rouge, bleu puis vert à la caméra
import { canvasPlein, el, Etincelles } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";
import { fondCamera, echantillonneur } from "../core/camera.js";

const ETAPES = [
  { nom: "rouge", teinte: 0, css: "#ff4d5e" },
  { nom: "bleu", teinte: 220, css: "#4d8bff" },
  { nom: "vert", teinte: 130, css: "#3fe08a" },
];

// RGB → teinte (0-360), saturation, valeur
function hsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: mx ? d / mx : 0, v: mx };
}
// couleur dominante saturée de la zone centrale (vote par pixel)
function dominante(data) {
  const votes = { rouge: 0, bleu: 0, vert: 0 }; let n = 0;
  for (let i = 0; i < data.length; i += 4) {
    const c = hsv(data[i], data[i + 1], data[i + 2]); n++;
    if (c.s < 0.38 || c.v < 0.18) continue;
    if (c.h < 18 || c.h > 335) votes.rouge++;
    else if (c.h > 85 && c.h < 165) votes.vert++;
    else if (c.h > 190 && c.h < 255) votes.bleu++;
  }
  const [nom, nb] = Object.entries(votes).sort((a, b) => b[1] - a[1])[0];
  return nb / n > 0.35 ? nom : null;
}

export async function lancer(ctx) {
  const s = ctx.scene; s.style.background = "radial-gradient(circle at 50% 30%, #1d3a2a, #050a08 75%)";
  const cam = await fondCamera(ctx);
  const lire = echantillonneur(40);
  const C = canvasPlein(s); const g = C.g;
  const et = new Etincelles();
  let etape = 0, tenue = 0, vue = null, fini = false, tps = 0, niveau = 0;
  const melange = [];
  const visee = el("div", { class: "cadre-visee" }, el("i"), el("i"), el("i"), el("i"), el("b"));
  if (cam) s.append(visee);
  const boutons = ETAPES.map(e => { const b = el("button", { class: "btn verre petit", type: "button", style: { borderColor: e.css } }, `● ${e.nom}`); b.onclick = () => verser(e.nom); return b; });
  ctx.repli(...boutons);
  const consigne = () => ctx.consigne(etape < 3 ? `Montre quelque chose de <b style="color:${ETAPES[etape].css}">${ETAPES[etape].nom.toUpperCase()}</b> dans le cadre` : "La potion bouillonne !");
  consigne(); ctx.etat(cam ? "Carte couleur ou objet bien coloré, de près" : "Mode démo : touche les couleurs");
  const verser = nom => {
    if (fini || etape >= 3) return;
    if (nom !== ETAPES[etape].nom) { son.erreur(); ctx.toast(`Il faut du ${ETAPES[etape].nom} maintenant`); return; }
    melange.push(ETAPES[etape]); etape++; tenue = 0;
    son.note(392 + etape * 130, 0.5, "sine", 0.3); son.pop(300); vibrer(40);
    et.emettre(C.w / 2, C.h * 0.55, 40, { teinte: ETAPES[etape - 1].teinte, vitesse: 5, angle: -Math.PI / 2, ecart: 1.2 });
    consigne();
    if (etape === 3) { fini = true; ctx.minuterie(() => ctx.reussir({ titre: "Potion réussie !", ico: "🧪", texte: "Rouge, bleu, vert : la potion arc-en-ciel est prête.<br>Marche avec des cartes, des fruits, des jouets…" }), 2200); }
  };
  let derMesure = 0;
  ctx.boucle((dt, t) => {
    tps += dt;
    if (cam && !fini && t - derMesure > 120) {
      derMesure = t;
      const m = lire(cam.video, 0.35);
      vue = m ? dominante(m.data) : null;
      window.__laboSonde = { vue, etape };
      if (vue && vue === ETAPES[etape].nom) { tenue += 0.12; if (tenue > 0.7) verser(vue); } else tenue = Math.max(0, tenue - 0.12);
      visee.style.borderColor = vue ? ETAPES.find(e => e.nom === vue).css : "";
      ctx.jauge(etape / 3 + Math.min(1, tenue / 0.7) / 3);
    } else if (!cam) ctx.jauge(etape / 3);
    niveau += (etape / 3 - niveau) * Math.min(1, dt * 2);
    const W = C.w, H = C.h;
    g.clearRect(0, 0, W, H);
    // fiole
    const fx = W / 2, fy = H * 0.66, R = Math.min(W * 0.2, 90);
    g.save();
    g.beginPath(); g.arc(fx, fy, R, 0, 7); g.rect(fx - R * 0.3, fy - R * 1.9, R * 0.6, R * 1.2); g.clip();
    g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(fx - R, fy - R * 2, R * 2, R * 3);
    const hauteur = fy + R - niveau * R * 2.2;
    const cl = melange.length ? melange : [{ css: "#333" }];
    const gr = g.createLinearGradient(fx - R, 0, fx + R, 0);
    cl.forEach((c, i) => gr.addColorStop(cl.length > 1 ? i / (cl.length - 1) : 0, c.css));
    g.fillStyle = gr; g.beginPath(); g.moveTo(fx - R, hauteur);
    for (let x = -R; x <= R; x += 6) g.lineTo(fx + x, hauteur + Math.sin(x * 0.08 + tps * 4) * 4);
    g.lineTo(fx + R, fy + R); g.lineTo(fx - R, fy + R); g.fill();
    if (niveau > 0.05) for (let i = 0; i < 6; i++) { const bx = fx + Math.sin(i * 7 + tps) * R * 0.6, by = fy + R - ((tps * 40 + i * 30) % (R * 2 * niveau)); g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.arc(bx, by, 3 + i % 3, 0, 7); g.fill(); }
    g.restore();
    g.strokeStyle = "rgba(220,240,255,.8)"; g.lineWidth = 3;
    g.beginPath(); g.arc(fx, fy, R, -Math.PI / 2 + 0.3, Math.PI * 1.5 - 0.3); g.lineTo(fx - R * 0.3, fy - R * 1.9); g.moveTo(fx + R * 0.3, fy - R * 1.9); g.lineTo(fx + R * 0.3, fy - R * 0.95); g.stroke();
    // pastilles d'étapes
    ETAPES.forEach((e, i) => { g.fillStyle = i < etape ? e.css : "rgba(255,255,255,.15)"; g.beginPath(); g.arc(W / 2 + (i - 1) * 36, fy + R + 34, 11, 0, 7); g.fill(); });
    if (fini && Math.random() < 0.5) et.emettre(fx, fy - R * 1.9, 2, { teinte: Math.random() * 360, vitesse: 3, angle: -Math.PI / 2, ecart: 0.8 });
    et.dessiner(g);
  });
}
