// Démo 22 — Le mot magique : reconnaissance vocale (Web Speech) avec repli clavier
import { canvasPlein, el, Etincelles } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";
import { estIOS } from "../core/capteurs.js";

const MOT = "abracadabra";
const normaliser = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "");
// tolérance : distance d'édition ≤ 3 sur la formule, ou mot entendu proche
function proche(t) {
  const a = normaliser(t); if (a.includes(MOT)) return true;
  const d = (x, y) => { const m = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)]); for (let j = 1; j <= y.length; j++) m[0][j] = j; for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)); return m[x.length][y.length]; };
  for (let i = 0; i + 8 <= a.length; i++) for (const L of [9, 10, 11, 12, 13]) if (i + L <= a.length && d(a.slice(i, i + L), MOT) <= 3) return true;
  return a.length >= 8 && d(a, MOT) <= 3;
}

export async function lancer(ctx) {
  const C = canvasPlein(ctx.scene); const g = C.g;
  const et = new Etincelles();
  let ouvert = 0, fini = false, tps = 0, ecoute = false, entendu = "";
  const Reco = window.SpeechRecognition || window.webkitSpeechRecognition;
  const reussite = () => {
    if (fini) return; fini = true; ouvert = 0.001;
    son.carillon(784); son.carillon(1175); vibrer([40, 40, 120]);
    try { const u = new SpeechSynthesisUtterance("Le grimoire s'ouvre !"); u.lang = "fr-FR"; u.rate = 0.95; u.pitch = 0.8; speechSynthesis.speak(u); } catch (e) { /* voix facultative */ }
    ctx.minuterie(() => ctx.reussir({ titre: "Formule acceptée !", ico: "📖", texte: "Le grimoire a reconnu ta voix.<br>Parfait pour un spectacle, une veillée ou un escape game." }), 2600);
  };
  const champ = el("input", { class: "champ", placeholder: "Écris la formule", "aria-label": "Formule magique", autocomplete: "off" });
  const valider = () => { if (proche(champ.value)) reussite(); else { son.erreur(); ctx.toast("Indice : la formule commence par « Abra… »"); } };
  champ.onkeydown = e => { if (e.key === "Enter") valider(); };
  const ok = el("button", { class: "btn or", type: "button" }, "Lancer");
  ok.onclick = valider;
  let reco = null;
  const btnMic = el("button", { class: "btn verre", type: "button" }, "🎙️ Parler");
  if (Reco) {
    reco = new Reco(); reco.lang = "fr-FR"; reco.interimResults = true; reco.continuous = false; reco.maxAlternatives = 3;
    reco.onresult = e => {
      const alts = [...e.results].flatMap(r => [...r].map(a => a.transcript));
      entendu = alts[0] || ""; ctx.etat(`J'entends : « ${entendu} »`);
      if (alts.some(proche)) { reco.abort(); reussite(); }
    };
    // iOS 27 : seule la 1re session de reconnaissance de l'onglet entend la voix (bug WebKit 326069).
    // Sur iPhone : une seule écoute longue, puis le clavier prend le relais.
    let sessions = 0;
    const passerAuClavier = (msg) => { btnMic.remove(); ctx.etat(msg); champ.focus({ preventScroll: true }); };
    reco.onstart = () => { ecoute = true; sessions++; btnMic.textContent = "👂 J'écoute…"; };
    reco.onend = () => {
      ecoute = false; btnMic.textContent = "🎙️ Parler";
      if (!fini && estIOS && sessions >= 1) passerAuClavier("Sur iPhone, écris la formule dans le champ ✍️");
    };
    reco.onerror = e => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") passerAuClavier("Écris la formule dans le champ ✍️");
      else ctx.etat("Essaie encore, en articulant bien");
    };
    if (estIOS) reco.continuous = true;
    btnMic.onclick = () => { if (ecoute) { reco.stop(); return; } try { reco.start(); son.tic(1200); } catch (e) { passerAuClavier("Écris la formule dans le champ ✍️"); } };
    ctx.surNettoyage(() => { try { reco.abort(); } catch (e) { /* déjà arrêté */ } });
    ctx.repli(btnMic, champ, ok);
    ctx.consigne("Touche <b>Parler</b> puis dis « <b>Abracadabra</b> » 🗣️");
    ctx.etat("Reconnaissance vocale du navigateur");
  } else {
    ctx.repli(champ, ok);
    ctx.consigne("Écris la formule magique pour ouvrir le grimoire ✍️");
    ctx.etat("Reconnaissance vocale absente de ce navigateur : mode clavier");
  }
  window.__laboFormule = t => (proche(t) ? (reussite(), true) : false);
  ctx.surNettoyage(() => { delete window.__laboFormule; });
  ctx.boucle((dt) => {
    tps += dt;
    const W = C.w, H = C.h, cx = W / 2, cy = H * 0.4;
    g.clearRect(0, 0, W, H);
    if (ouvert > 0) ouvert = Math.min(1, ouvert + dt * 0.8);
    const e = 1 - Math.pow(1 - ouvert, 3);
    const lw = Math.min(W * 0.36, 160), lh = lw * 1.35;
    // halo
    const halo = g.createRadialGradient(cx, cy, 10, cx, cy, lw * 2.2);
    halo.addColorStop(0, `rgba(255,210,240,${0.15 + e * 0.5 + (ecoute ? 0.15 * Math.sin(tps * 8) : 0)})`); halo.addColorStop(1, "rgba(255,111,181,0)");
    g.fillStyle = halo; g.fillRect(0, 0, W, H);
    // livre : couverture gauche fixe, droite qui s'ouvre (projection)
    g.save(); g.translate(cx, cy + Math.sin(tps * 1.5) * 6);
    g.fillStyle = "#f8ecd0"; g.fillRect(-lw * e, -lh / 2, lw * e, lh); g.fillRect(0, -lh / 2, lw * e, lh);
    if (e > 0.5) {
      g.globalAlpha = (e - 0.5) * 2; g.fillStyle = "#5b2fd6"; g.font = `900 ${lw * 0.14}px Cinzel`; g.textAlign = "center";
      g.fillText("ABRA", -lw * 0.5, -lh * 0.1); g.fillText("CADABRA", lw * 0.5, -lh * 0.1);
      g.font = `${lw * 0.28}px serif`; g.fillText("✨", -lw * 0.5, lh * 0.25); g.fillText("🐉", lw * 0.5, lh * 0.25); g.globalAlpha = 1;
    }
    const k = Math.cos(e * Math.PI); // 1 fermé → -1 ouvert
    const cg = g.createLinearGradient(0, -lh / 2, lw, lh / 2); cg.addColorStop(0, "#6a1a4a"); cg.addColorStop(1, "#3a0a2a");
    g.fillStyle = cg; g.beginPath(); g.roundRect(Math.min(0, lw * k), -lh / 2, Math.abs(lw * k) + 1, lh, 8); g.fill();
    if (k > 0) {
      g.strokeStyle = "#f6d88f"; g.lineWidth = 3; g.strokeRect(lw * k * 0.1, -lh / 2 + 12, lw * k * 0.8, lh - 24);
      g.fillStyle = "#f6d88f"; g.font = `${lw * 0.35 * k}px serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("☾", lw * k / 2, 0);
    }
    if (e < 1) { g.fillStyle = "#4a1036"; g.fillRect(-lw * e - 4, -lh / 2, 4, lh); }
    g.restore();
    // ondes de voix
    if (ecoute) for (let i = 0; i < 3; i++) { const r = ((tps * 60 + i * 40) % 120) + lw; g.strokeStyle = `rgba(255,210,240,${1 - (r - lw) / 120})`; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }
    if (fini && Math.random() < 0.6) et.emettre(cx + (Math.random() - .5) * lw * 2, cy, 2, { teinte: 320 + Math.random() * 60, vitesse: 3, angle: -Math.PI / 2, ecart: 1 });
    et.dessiner(g);
  });
}
