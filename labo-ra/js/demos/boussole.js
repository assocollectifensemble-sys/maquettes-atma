// Démo 7 — Boussole du trésor : chaud/froid selon la direction visée
import { el } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";
import { ecouterCap, orientationVivante } from "../core/capteurs.js";

export async function lancer(ctx) {
  const s = ctx.scene;
  s.style.transition = "background 0.4s";
  const cible = Math.floor(Math.random() * 360);
  const vue = el("div", { class: "svg-centre", html: `
  <svg viewBox="-160 -160 320 320" style="width:100%;overflow:visible">
    <defs><radialGradient id="cadran" cx=".45" cy=".4"><stop offset="0" stop-color="#3b2a14"/><stop offset="1" stop-color="#140a03"/></radialGradient>
    <linearGradient id="laiton" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#e9ae45"/><stop offset="1" stop-color="#7a4a10"/></linearGradient></defs>
    <circle r="150" fill="url(#laiton)"/><circle r="136" fill="url(#cadran)"/>
    <g id="rose">
      ${Array.from({ length: 72 }, (_, i) => `<line x1="0" y1="-128" x2="0" y2="${i % 9 ? -120 : -110}" stroke="#f6d88f" stroke-width="${i % 9 ? 1 : 2.5}" transform="rotate(${i * 5})"/>`).join("")}
      ${["N", "E", "S", "O"].map((l, i) => `<text x="0" y="-88" text-anchor="middle" font-family="Cinzel" font-weight="900" font-size="24" fill="${l === "N" ? "#ff6f6f" : "#f6d88f"}" transform="rotate(${i * 90})">${l}</text>`).join("")}
      <g id="tresor" transform="rotate(${cible})"><text x="0" y="-52" text-anchor="middle" font-size="26" opacity="0">💎</text></g>
    </g>
    <path d="M0 -105 L12 0 L0 14 L-12 0Z" fill="#ff6f6f" filter="drop-shadow(0 0 6px #ff6f6f)"/><path d="M0 105 L12 0 L0 -14 L-12 0Z" fill="#e7e7f0"/>
    <circle r="10" fill="url(#laiton)"/>
    <text id="temp" y="190" text-anchor="middle" font-family="Cinzel" font-weight="900" font-size="30" fill="#fff">…</text>
  </svg>` });
  s.append(vue);
  const rose = vue.querySelector("#rose"), temp = vue.querySelector("#temp"), tresor = vue.querySelector("#tresor text");
  let cap = 0, capAff = 0, tenue = 0, fini = false, reel = false, derBip = 0;
  const vivant = ctx.acces.mouvement !== false && await orientationVivante();
  if (vivant) { reel = true; ecouterCap(ctx, h => { cap = h; }); }
  else {
    let dep = null;
    ctx.ecouter(s, "pointerdown", e => { dep = { x: e.clientX, c: cap }; });
    ctx.ecouter(s, "pointermove", e => { if (dep) cap = ((dep.c - (e.clientX - dep.x) * 0.6) % 360 + 360) % 360; });
    ctx.ecouter(window, "pointerup", () => { dep = null; });
  }
  ctx.consigne(reel ? "Tiens le téléphone à plat et <b>tourne sur toi</b> 🧭" : "Fais glisser horizontalement pour tourner sur toi");
  ctx.etat("Le trésor est caché quelque part autour de toi");
  ctx.boucle((dt, t) => {
    let d = capAff - cap; d = ((d + 540) % 360) - 180;
    capAff -= d * Math.min(1, dt * 8);
    rose.setAttribute("transform", `rotate(${-capAff})`);
    let ecart = Math.abs(((cap - cible + 540) % 360) - 180); // 0 = en face
    const chaleur = 1 - ecart / 180;
    const h = 220 - chaleur * 220;
    s.style.background = `radial-gradient(circle at 50% 45%, hsl(${h},80%,${18 + chaleur * 22}%), #08040f 75%)`;
    const mots = ["Glacial 🥶", "Froid", "Tiède", "Chaud !", "Brûlant 🔥"];
    temp.textContent = mots[Math.min(4, Math.floor(chaleur * 5))];
    const periode = 1200 - chaleur * 1050;
    if (t - derBip > periode && !fini) { derBip = t; son.tic(400 + chaleur * 900); if (chaleur > 0.8) vibrer(15); }
    if (ecart < 12) tenue += dt; else tenue = Math.max(0, tenue - dt);
    ctx.jauge(Math.min(1, tenue / 1.5));
    window.__laboSonde = { cap: Math.round(cap), cible, ecart: Math.round(ecart) };
    if (!fini && tenue > 1.5) {
      fini = true; tresor.setAttribute("opacity", "1"); son.carillon(988);
      ctx.reussir({ titre: "Trésor localisé !", ico: "🧭", texte: `Direction trouvée : ${Math.round(cible)}°.<br>En vrai jeu, c'est le cap vers la cachette.` });
    }
  });
  window.__laboViser = () => { cap = cible; };
  ctx.surNettoyage(() => { delete window.__laboViser; });
}
