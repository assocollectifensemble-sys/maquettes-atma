// Démo 23 — Chaud ou froid (GPS) : un point secret placé à 20 m ; la flèche et la couleur guident
import { canvasPlein, el, Etincelles } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";
import { ecouterCap } from "../core/capteurs.js";

const R_TERRE = 6371000;
const rad = d => d * Math.PI / 180;
function distance(a, b) {
  const dla = rad(b.lat - a.lat), dlo = rad(b.lon - a.lon);
  const h = Math.sin(dla / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dlo / 2) ** 2;
  return 2 * R_TERRE * Math.asin(Math.sqrt(h));
}
function cap(a, b) {
  const y = Math.sin(rad(b.lon - a.lon)) * Math.cos(rad(b.lat));
  const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lon - a.lon));
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}
const deplacer = (p, metres, dir) => ({
  lat: p.lat + metres * Math.cos(rad(dir)) / R_TERRE * 180 / Math.PI,
  lon: p.lon + metres * Math.sin(rad(dir)) / (R_TERRE * Math.cos(rad(p.lat))) * 180 / Math.PI,
});

export async function lancer(ctx) {
  const C = canvasPlein(ctx.scene); const g = C.g;
  const et = new Etincelles();
  const depart = ctx.acces.geo;
  let ici = depart ? { lat: depart.coords.latitude, lon: depart.coords.longitude, prec: depart.coords.accuracy } : { lat: -21.1151, lon: 55.5364, prec: 5 };
  const simule = !depart;
  const dirSecrete = Math.floor(Math.random() * 360);
  const cible = deplacer(ici, 20, dirSecrete);
  let monCap = null, fini = false, tps = 0, derBip = 0, dist = 20;
  ecouterCap(ctx, c => { monCap = c; });
  if (!simule) {
    const id = navigator.geolocation.watchPosition(p => { ici = { lat: p.coords.latitude, lon: p.coords.longitude, prec: p.coords.accuracy }; }, () => {}, { enableHighAccuracy: true, maximumAge: 1000 });
    ctx.surNettoyage(() => navigator.geolocation.clearWatch(id));
  }
  // avance simulée : avance de 3 m dans la direction où pointe la flèche (ou vers le nord en repli)
  const pas = el("button", { class: "btn verre petit", type: "button" }, "👣 Avancer de 3 m");
  pas.onclick = () => { const vers = cap(ici, cible) + (Math.random() - 0.5) * 50; ici = deplacer(ici, 3, vers); son.tic(700); vibrer(10); };
  const reset = el("button", { class: "btn verre petit", type: "button" }, "📍 Nouveau point");
  reset.onclick = () => ctx.toast("Rejoue la démo pour placer un nouveau point");
  ctx.repli(pas, reset);
  ctx.consigne(simule ? "Mode intérieur : touche <b>Avancer</b> pour te déplacer" : "Marche : l'écran <b>chauffe</b> quand tu approches 🔥");
  ctx.etat(simule ? "Mode intérieur" : `Précision GPS : ± ${Math.round(ici.prec || 0)} m`);
  ctx.boucle((dt, t) => {
    tps += dt;
    dist = distance(ici, cible);
    const chaleur = Math.max(0, Math.min(1, 1 - (dist - 3) / 22));
    const W = C.w, H = C.h, cx = W / 2, cy = H * 0.42;
    // fond froid → chaud
    const teinte = 220 - chaleur * 210;
    const fond = g.createRadialGradient(cx, cy, 20, cx, cy, Math.max(W, H) * 0.8);
    fond.addColorStop(0, `hsl(${teinte},85%,${28 + chaleur * 20}%)`); fond.addColorStop(1, `hsl(${teinte},70%,6%)`);
    g.fillStyle = fond; g.fillRect(0, 0, W, H);
    // ondes de chaleur
    for (let i = 0; i < 4; i++) { const r = ((tps * (30 + chaleur * 90) + i * 50) % 200) + 60; g.strokeStyle = `hsla(${teinte},100%,70%,${(1 - (r - 60) / 200) * 0.6})`; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }
    // flèche (si cap connu) sinon pastille pulsante
    const dirCible = cap(ici, cible);
    g.save(); g.translate(cx, cy);
    if (monCap !== null) {
      g.rotate(rad(dirCible - monCap));
      g.fillStyle = "#fff"; g.shadowColor = `hsl(${teinte},100%,70%)`; g.shadowBlur = 30;
      g.beginPath(); g.moveTo(0, -80); g.lineTo(38, 30); g.lineTo(0, 12); g.lineTo(-38, 30); g.closePath(); g.fill();
    } else {
      g.fillStyle = "#fff"; g.shadowColor = `hsl(${teinte},100%,70%)`; g.shadowBlur = 30; g.beginPath(); g.arc(0, 0, 30 + Math.sin(tps * (3 + chaleur * 10)) * 6, 0, 7); g.fill();
    }
    g.restore();
    g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "900 46px Cinzel"; g.fillText(`${Math.max(0, Math.round(dist))} m`, cx, cy + 150);
    g.font = "600 20px Outfit"; g.fillText(chaleur > 0.85 ? "Brûlant ! 🔥" : chaleur > 0.6 ? "Chaud 🌶️" : chaleur > 0.35 ? "Tiède 🌤️" : "Frais ❄️", cx, cy + 185);
    // bip de détecteur
    const periode = 1400 - chaleur * 1200;
    if (t - derBip > periode) { derBip = t; son.tic(600 + chaleur * 900); if (chaleur > 0.6) vibrer(12); }
    ctx.jauge(chaleur);
    window.__laboSonde = { dist: +dist.toFixed(1), simule };
    if (!fini && dist < 4) {
      fini = true; et.emettre(cx, cy, 80, { teinte: 40, vitesse: 6 });
      ctx.reussir({ titre: "Trésor trouvé !", ico: "📍", texte: "Point secret atteint.<br>Sur un vrai parcours, chaque étape a ses coordonnées GPS." });
    }
    et.dessiner(g);
  });
}
