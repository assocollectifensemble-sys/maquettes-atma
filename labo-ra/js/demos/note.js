// Démo 3 — Le coffre chantant : chanter/siffler la bonne note (autocorrélation)
import { el } from "../core/ui.js";
import { Micro, son, vibrer, freqVersNote, noteVersFreq, NOMS_NOTES } from "../core/audio.js";

const SERRURES = [{ classe: 0, midi: 72 }, { classe: 4, midi: 76 }, { classe: 7, midi: 79 }]; // Do, Mi, Sol

export async function lancer(ctx) {
  const s = ctx.scene;
  s.style.background = "radial-gradient(circle at 50% 30%, #6b3e12, #1b0c02 75%)";
  const svgNS = "http://www.w3.org/2000/svg";
  const vue = el("div", { class: "svg-centre", html: `
  <svg viewBox="0 0 400 420" style="width:100%;overflow:visible">
    <defs>
      <linearGradient id="bois" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a0612a"/><stop offset="1" stop-color="#5a2e0e"/></linearGradient>
      <linearGradient id="orC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#e9ae45"/><stop offset="1" stop-color="#8a5a12"/></linearGradient>
      <radialGradient id="lueur"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>
    </defs>
    <circle id="halo" cx="200" cy="200" r="200" fill="url(#lueur)" opacity="0"/>
    <g id="couvercle" style="transform-origin:200px 160px;transition:transform 1.2s cubic-bezier(.3,1.4,.5,1)">
      <path d="M60 160 Q60 70 200 70 Q340 70 340 160 Z" fill="url(#bois)" stroke="#2e1505" stroke-width="5"/>
      <path d="M60 160 Q60 70 200 70 Q340 70 340 160" fill="none" stroke="url(#orC)" stroke-width="12"/>
      <rect x="185" y="70" width="30" height="92" fill="url(#orC)"/>
    </g>
    <rect x="60" y="160" width="280" height="170" rx="10" fill="url(#bois)" stroke="#2e1505" stroke-width="5"/>
    <rect x="60" y="160" width="280" height="14" fill="url(#orC)"/><rect x="60" y="316" width="280" height="14" fill="url(#orC)"/>
    <g id="serrures"></g>
    <text id="note-chantee" x="200" y="395" text-anchor="middle" font-family="Cinzel" font-size="34" fill="#ffe7a8" font-weight="900"></text>
  </svg>`});
  s.append(vue);
  const gS = vue.querySelector("#serrures");
  const serr = SERRURES.map((n, i) => {
    const x = 120 + i * 80;
    const g = document.createElementNS(svgNS, "g");
    g.innerHTML = `<circle cx="${x}" cy="245" r="30" fill="#2a1406" stroke="url(#orC)" stroke-width="6"/>
      <circle class="arc" cx="${x}" cy="245" r="30" fill="none" stroke="#5effb1" stroke-width="6" stroke-dasharray="188.5" stroke-dashoffset="188.5" transform="rotate(-90 ${x} 245)"/>
      <text x="${x}" y="254" text-anchor="middle" font-family="Outfit" font-size="22" font-weight="800" fill="#ffe7a8">${NOMS_NOTES[n.classe]}</text>`;
    gS.append(g);
    return { g, arc: g.querySelector(".arc") };
  });
  // accordeur
  const accord = el("div", { style: { position: "absolute", left: "50%", top: "calc(74px + var(--haut))", transform: "translateX(-50%)", width: "min(86vw,360px)", height: "34px", borderRadius: "99px", background: "rgba(0,0,0,.35)", border: "1px solid rgba(255,255,255,.15)", overflow: "hidden" } },
    el("div", { style: { position: "absolute", left: "50%", top: 0, bottom: 0, width: "3px", background: "#5effb1", boxShadow: "0 0 10px #5effb1" } }));
  const curseur = el("div", { style: { position: "absolute", top: "5px", width: "24px", height: "24px", marginLeft: "-12px", borderRadius: "50%", background: "#f6d88f", boxShadow: "0 0 14px #f6d88f", left: "50%", transition: "left .08s" } });
  accord.append(curseur); s.append(accord);
  const texteNote = vue.querySelector("#note-chantee");

  let etape = 0, tenue = 0, fini = false, micro = null;
  const consigne = () => ctx.consigne(`Chante ou siffle un <b>${NOMS_NOTES[SERRURES[etape].classe]}</b> et tiens-le 🎵`);
  // clavier de secours + bouton écouter
  const ecouter = el("button", { class: "btn verre petit", type: "button" }, "🔊 Écouter la note");
  ecouter.onclick = () => son.note(noteVersFreq(SERRURES[etape].midi), 1.2, "triangle", 0.3);
  const clavier = el("div", { style: { display: "flex", gap: "4px", justifyContent: "center", flexWrap: "wrap" } });
  for (const c of [0, 2, 4, 5, 7, 9, 11]) {
    const b = el("button", { class: "btn verre petit", type: "button", style: { minWidth: "44px", padding: "8px 6px" } }, NOMS_NOTES[c]);
    b.onclick = () => { son.note(noteVersFreq(72 + c), 0.6); essai(c, 0.4); };
    clavier.append(b);
  }
  ctx.repli(ecouter, clavier);

  const reussirSerrure = () => {
    serr[etape].arc.style.strokeDashoffset = 0;
    serr[etape].g.querySelector("circle").setAttribute("fill", "#1d5a3a");
    son.carillon(noteVersFreq(SERRURES[etape].midi)); vibrer(40);
    etape++; tenue = 0;
    if (etape >= SERRURES.length) {
      fini = true;
      vue.querySelector("#couvercle").style.transform = "rotate(-28deg) translateY(-30px)";
      vue.querySelector("#halo").style.transition = "opacity 1s"; vue.querySelector("#halo").setAttribute("opacity", "1");
      son.grave(70, 1); ctx.consigne("Le coffre s'ouvre ✨");
      ctx.minuterie(() => ctx.reussir({ titre: "Coffre ouvert !", ico: "🎵", texte: "Do, Mi, Sol : l'accord parfait a fait sauter les trois serrures." }), 1500);
    } else consigne();
  };
  const essai = (classe, gain) => {
    if (fini) return;
    if (classe === SERRURES[etape].classe) { tenue += gain; } else tenue = Math.max(0, tenue - gain);
    serr[etape].arc.style.strokeDashoffset = 188.5 * (1 - Math.min(1, tenue));
    if (tenue >= 1) reussirSerrure();
  };

  if (ctx.acces.micro) {
    micro = new Micro(ctx.acces.micro);
    ctx.surNettoyage(() => micro.fermer());
    ctx.consigne("Un instant de silence…");
    await micro.calibrer(900);
  }
  consigne();
  ctx.etat(micro ? "Toutes les octaves conviennent. Clavier de secours en bas." : "Mode clavier : joue la note au clavier");
  ctx.boucle(dt => {
    if (!micro || fini) return;
    const h = micro.hauteur();
    if (!h || h.f < 80 || h.f > 2200) { tenue = Math.max(0, tenue - dt * 0.5); curseur.style.opacity = ".3"; texteNote.textContent = ""; if (!fini) serr[etape].arc.style.strokeDashoffset = 188.5 * (1 - tenue); return; }
    const n = freqVersNote(h.f);
    curseur.style.opacity = "1";
    // distance en demi-tons à la note visée (modulo octave)
    let d = n.classe + n.cents / 100 - SERRURES[etape].classe; d = ((d + 6) % 12 + 12) % 12 - 6;
    curseur.style.left = `${50 + Math.max(-48, Math.min(48, d * 16))}%`;
    texteNote.textContent = `${n.nom}${n.octave}`;
    window.__laboSonde = { f: Math.round(h.f), note: n.nom + n.octave, ecart: +d.toFixed(2), etape };
    if (Math.abs(d) < 0.45) essai(SERRURES[etape].classe, dt * 1.1); else tenue = Math.max(0, tenue - dt * 0.6);
  });
}
