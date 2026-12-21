// Démo 25 — L'Évasion du Labo : mini-aventure en 4 épreuves enchaînées (souffle → secousse → décodeur → cadenas)
import { canvasPlein, el, Etincelles, boutonAppui } from "../core/ui.js";
import { Micro, son, vibrer } from "../core/audio.js";
import { secousses } from "../core/mouvement.js";
import { monterDecodeur } from "./decodeur.js";

const DUREE = 600; // secondes

export async function lancer(ctx) {
  const s = ctx.scene;
  s.style.background = "radial-gradient(circle at 50% 30%, #2a1650, #07030f 80%)";
  const C = canvasPlein(s); const g = C.g;
  const et = new Etincelles();
  // minuteur + chapitres en haut de scène
  const chrono = el("div", { class: "chrono-aventure" }, "10:00");
  const chap = el("div", { class: "chapitres" }, ...[1, 2, 3, 4].map(i => el("span", {}, String(i))));
  s.append(el("div", { class: "bandeau-aventure" }, chap, chrono));
  let reste = DUREE, etape = 0, fini = false, tps = 0;
  const debut = performance.now();
  ctx.intervalle(() => {
    if (fini) return;
    reste = Math.max(0, DUREE - (performance.now() - debut) / 1000);
    chrono.textContent = `${String(Math.floor(reste / 60)).padStart(2, "0")}:${String(Math.floor(reste % 60)).padStart(2, "0")}`;
    chrono.classList.toggle("urgent", reste < 60);
    if (reste < 60 && Math.floor(reste) % 2 === 0) son.tic(900);
    if (reste === 0) { fini = true; ctx.consigne("Le sablier est vide… Rejoue pour t'évader plus vite !"); }
  }, 250);
  const narrer = (texte) => {
    ctx.consigne(texte);
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(texte.replace(/<[^>]+>/g, "").replace(/[^\p{L}\p{N}\s.,!?'’«»:-]/gu, "")); u.lang = "fr-FR"; u.rate = 1.02; u.pitch = 0.9; speechSynthesis.speak(u); } catch (e) { /* narration vocale facultative */ }
  };
  const marquer = i => { [...chap.children].forEach((c, k) => { c.classList.toggle("fait", k < i); c.classList.toggle("en-cours", k === i); }); };
  const indices = [];
  const gagnerIndice = (txt) => { indices.push(txt); son.carillon(880 + indices.length * 110); vibrer([30, 40, 30]); ctx.toast(`🗝️ Indice : ${txt}`, 3200); };

  // ------------------------------------------------ épreuve 1 : souffle sur les nuages
  let nuages = Array.from({ length: 26 }, () => ({ x: Math.random(), y: 0.15 + Math.random() * 0.5, r: 40 + Math.random() * 60, vx: 0, vy: 0, a: 1 }));
  let micro = null;
  const appui = boutonAppui("🌬️ Souffler (maintenir)");
  async function epreuve1() {
    etape = 0; marquer(0);
    ctx.repli(appui);
    if (ctx.acces.micro) {
      micro = new Micro(ctx.acces.micro); ctx.surNettoyage(() => micro.fermer());
      ctx.consigne("Silence… le Labo écoute la pièce"); await micro.calibrer(1200, p => ctx.jauge(p));
    }
    narrer("Épreuve 1 : la porte du Labo est cachée derrière les nuages. <b>Souffle</b> pour les chasser !");
  }
  // ------------------------------------------------ épreuve 2 : secousse
  let tempete = 1, flocons = [];
  async function epreuve2() {
    etape = 1; marquer(1);
    flocons = Array.from({ length: 400 }, () => ({ x: Math.random(), y: Math.random(), v: 0.1 + Math.random() * 0.3 }));
    const sc = await secousses(ctx, f => { if (etape === 1) { tempete = Math.max(0, tempete - f * 0.06); vibrer(8); } });
    ctx.repli(...(sc.btn ? [sc.btn] : []));
    narrer(`Épreuve 2 : une tempête de neige garde le passage. <b>Secoue</b> le téléphone pour la dissiper${sc.reel ? "" : " (ou agite la souris)"}.`);
  }
  // ------------------------------------------------ épreuve 3 : décodeur
  let calqueDec = null;
  async function epreuve3() {
    etape = 2; marquer(2);
    calqueDec = el("div", { class: "calque-aventure" }); s.append(calqueDec);
    narrer("Épreuve 3 : la feuille secrète cache le code. Regarde-la à travers le <b>décodeur</b> !");
    const { btnImg } = await monterDecodeur(ctx, calqueDec, { stream: ctx.acces.camera, surLu: () => { if (etape === 2) { gagnerIndice("les chiffres de la feuille"); ctx.minuterie(epreuve4, 4500); } } });
    const passer = el("button", { class: "btn verre petit", type: "button" }, "J'ai lu le message ✔");
    passer.onclick = () => { if (etape === 2) epreuve4(); };
    ctx.repli(btnImg, passer);
  }
  // ------------------------------------------------ épreuve 4 : cadenas
  async function epreuve4() {
    if (etape === 3) return;
    etape = 3; marquer(3);
    if (calqueDec) { calqueDec.style.transition = "opacity .6s"; calqueDec.style.opacity = "0"; const c = calqueDec; ctx.minuterie(() => c.remove(), 700); }
    narrer("Dernière épreuve : entre le <b>code à trois chiffres</b> révélé par la feuille.");
    const roues = [0, 0, 0];
    const vues = roues.map((v, i) => {
      const val = el("b", {}, "0");
      const haut = el("button", { class: "rond", type: "button", "aria-label": "Chiffre suivant" }, "▲");
      const bas = el("button", { class: "rond", type: "button", "aria-label": "Chiffre précédent" }, "▼");
      const maj = d => { roues[i] = (roues[i] + d + 10) % 10; val.textContent = roues[i]; son.tic(1000 + i * 120); vibrer(6); verifier(); };
      haut.onclick = () => maj(1); bas.onclick = () => maj(-1);
      return el("div", { class: "roue" }, haut, val, bas);
    });
    const cadenas = el("div", { class: "cadenas" }, el("div", { class: "anse" }), el("div", { class: "corps" }, ...vues));
    s.append(cadenas);
    ctx.repli();
    const verifier = () => {
      if (roues.join("") !== "472" || fini) return;
      fini = true; cadenas.classList.add("ouvert"); son.grave(70, 1); son.reussite();
      const temps = Math.round((performance.now() - debut) / 1000);
      ctx.minuterie(() => ctx.reussir({ titre: "Évasion réussie !", ico: "🗝️", texte: `Quatre épreuves en ${Math.floor(temps / 60)} min ${temps % 60} s : souffle, secousse, décodeur, cadenas.<br>Chaque épreuve se combine selon le scénario de ton lieu.` }), 1200);
    };
    window.__laboCadenas = code => { String(code).split("").forEach((c, i) => { roues[i] = +c; vues[i].children[1].textContent = c; }); verifier(); };
    ctx.surNettoyage(() => { delete window.__laboCadenas; });
  }
  window.__laboEtape = () => etape;
  window.__laboPasser = () => { if (etape === 0) { nuages.forEach(n => { n.a = 0; }); } else if (etape === 1) tempete = 0; else if (etape === 2) epreuve4(); };
  ctx.surNettoyage(() => { delete window.__laboEtape; delete window.__laboPasser; });

  await epreuve1();
  let enTransition = false;
  ctx.boucle((dt) => {
    tps += dt;
    const W = C.w, H = C.h;
    g.clearRect(0, 0, W, H);
    if (etape <= 1) {
      // porte du Labo dessinée
      const px = W / 2, py = H * 0.46, pw = Math.min(W * 0.5, 200), ph = pw * 1.5;
      g.fillStyle = "#2a1406"; g.beginPath(); g.moveTo(px - pw / 2, py + ph / 2); g.lineTo(px - pw / 2, py - ph / 4); g.arc(px, py - ph / 4, pw / 2, Math.PI, 0); g.lineTo(px + pw / 2, py + ph / 2); g.fill();
      g.strokeStyle = "#f6d88f"; g.lineWidth = 5; g.stroke();
      g.fillStyle = "#f6d88f"; g.font = `900 ${pw * 0.18}px Cinzel`; g.textAlign = "center"; g.fillText("LABO", px, py);
      g.beginPath(); g.arc(px + pw * 0.3, py + ph * 0.15, 8, 0, 7); g.fill();
    }
    if (etape === 0) {
      let force = micro ? micro.souffle() : 0;
      if (appui.enfonce) force = Math.max(force, 0.7);
      let restant = 0;
      for (const n of nuages) {
        if (force > 0.25) { n.vx += (n.x - 0.5 || 0.01) * force * 0.02 + (Math.random() - 0.5) * 0.004; n.vy -= force * 0.002; n.a -= force * dt * 0.5; }
        n.x += n.vx; n.y += n.vy; n.vx *= 0.95; n.vy *= 0.95;
        if (n.a > 0.05 && n.x > -0.2 && n.x < 1.2) restant++;
        if (n.a <= 0) continue;
        g.globalAlpha = Math.max(0, n.a);
        const gr = g.createRadialGradient(n.x * W, n.y * H, 0, n.x * W, n.y * H, n.r);
        gr.addColorStop(0, "rgba(235,230,255,.95)"); gr.addColorStop(1, "rgba(180,170,230,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(n.x * W, n.y * H, n.r, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
      ctx.jauge(1 - restant / nuages.length);
      if (restant < 4 && !enTransition) { enTransition = true; gagnerIndice("la porte est derrière la tempête"); ctx.minuterie(async () => { await epreuve2(); enTransition = false; }, 1500); }
    } else if (etape === 1) {
      tempete = Math.min(1, tempete + dt * 0.012);
      g.fillStyle = `rgba(220,230,255,${tempete * 0.75})`; g.fillRect(0, 0, W, H);
      g.fillStyle = "#fff";
      for (const f of flocons) { f.y += f.v * dt * (0.5 + tempete * 2); f.x += Math.sin(tps * 2 + f.y * 10) * 0.002 * tempete; if (f.y > 1) f.y = 0; g.globalAlpha = tempete; g.fillRect(f.x * W, f.y * H, 3, 3); }
      g.globalAlpha = 1;
      ctx.jauge(1 - tempete);
      if (tempete < 0.08 && !enTransition) { enTransition = true; gagnerIndice("la feuille secrète détient le code"); ctx.minuterie(async () => { await epreuve3(); enTransition = false; }, 1500); }
    } else if (etape === 3) ctx.jauge(1);
    if (Math.random() < 0.1) et.emettre(Math.random() * W, H, 1, { angle: -Math.PI / 2, ecart: 0.3, vitesse: 1.5, teinte: 45 });
    et.dessiner(g);
    window.__laboSonde = { etape, reste: Math.round(reste) };
  });
}
