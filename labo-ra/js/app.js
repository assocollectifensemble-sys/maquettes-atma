// Labo RA — application : accueil, routeur, lanceur de démos
import { DEMOS, CATEGORIES, parId } from "./catalogue.js";
import { el, $, confettis } from "./core/ui.js";
import { contexteAudio, son, vibrer, basculerMuet, estMuet } from "./core/audio.js";
import { demanderAcces } from "./core/capteurs.js";
import { pagePreparer, pageCoulisses } from "./pages.js";

const app = $("#app");
let nettoyerVue = null;
let filtre = sessionStorage.getItem("labo-filtre") || "tout";

const ICONE_RETOUR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>`;
const ICONE_SON = on => on
  ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 8.5a5 5 0 010 7M19.5 6a8.5 8.5 0 010 12"/></svg>`
  : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>`;
export const LOGO = `<svg class="logo-oeil" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="lgI" cx=".4" cy=".35"><stop offset="0" stop-color="#c9a6ff"/><stop offset=".6" stop-color="#6a2fd6"/><stop offset="1" stop-color="#2a0f6a"/></radialGradient><linearGradient id="lgO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3cf"/><stop offset="1" stop-color="#e9ae45"/></linearGradient></defs><g stroke="url(#lgO)" stroke-width="3" stroke-linecap="round">${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + Math.PI / 8, r1 = 38, r2 = i % 2 ? 47 : 44; return `<line x1="${50 + r1 * Math.cos(a)}" y1="${50 + r1 * Math.sin(a)}" x2="${50 + r2 * Math.cos(a)}" y2="${50 + r2 * Math.sin(a)}"/>`; }).join("")}</g><path d="M12 50 Q50 18 88 50 Q50 82 12 50Z" fill="url(#lgO)"/><circle cx="50" cy="50" r="17" fill="url(#lgI)"/><circle cx="50" cy="50" r="7.5" fill="#12082a"/><circle cx="54" cy="45" r="3.4" fill="#fff"/><path d="M80 16l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff3cf"/></svg>`;

function badgesHTML(d) {
  const b = [];
  const plat = (nom, v) => v === "ok" ? `<span class="badge ok">${nom} ✓</span>` : `<span class="badge partiel">${nom} · ${v}</span>`;
  b.push(plat("iPhone", d.compat.ios)); b.push(plat("Android", d.compat.android));
  for (const c of d.capteurs) b.push(`<span class="badge capteur">${c}</span>`);
  return b.join("");
}

// ------------------------------------------------------------------ accueil
function vueAccueil() {
  document.title = "Labo RA · interactions magiques";
  const v = el("main", { class: "accueil" });
  const nbCat = CATEGORIES.length;
  v.innerHTML = `
    <header class="entete">${LOGO}
      <h1>Labo RA</h1>
      <p class="sous">Le laboratoire des <b>interactions magiques</b> sur téléphone : souffle, mouvement, caméra, réalité augmentée. Tout fonctionne directement dans le navigateur, d'un simple lien.</p>
      <div class="compteurs"><span>${DEMOS.length} expériences</span><span>${nbCat} familles</span><span>iPhone &amp; Android</span></div>
    </header>`;
  const av = parId("aventure");
  v.append(el("a", { class: "vedette", href: "#/demo/aventure", html: `<div class="eti">⭐ L'aventure complète</div><h2>${av.ico} ${av.titre}</h2><p>${av.usage}</p><span class="go">Jouer l'aventure →</span>` }));
  const filtres = el("nav", { class: "filtres", "aria-label": "Familles de démos" });
  const options = [{ id: "tout", nom: "Tout voir", ico: "✨" }, ...CATEGORIES];
  for (const c of options) {
    const b = el("button", { type: "button", class: c.id === filtre ? "actif" : "" }, `${c.ico} ${c.nom}`);
    b.onclick = () => { filtre = c.id; sessionStorage.setItem("labo-filtre", filtre); filtres.querySelectorAll("button").forEach(x => x.classList.toggle("actif", x === b)); remplir(); son.tic(1400); };
    filtres.append(b);
  }
  v.append(filtres);
  const liste = el("div");
  v.append(liste);
  const remplir = () => {
    liste.innerHTML = "";
    let n = 0;
    for (const c of CATEGORIES) {
      if (filtre !== "tout" && filtre !== c.id) continue;
      const ds = DEMOS.filter(d => d.cat === c.id);
      liste.append(el("h2", { class: "cat-titre" }, `${c.ico} ${c.nom}`));
      const g = el("div", { class: "grille" });
      for (const d of ds) {
        n = DEMOS.indexOf(d) + 1;
        g.append(el("a", { class: "carte", href: `#/demo/${d.id}`, style: { "--c1": d.c1, "--c2": d.c2 }, html:
          `<div class="ico">${d.ico}</div><div><span class="num">${String(n).padStart(2, "0")}</span><h3>${d.titre}</h3><p class="usage">${d.usage}</p><div class="badges">${badgesHTML(d)}</div></div>` }));
      }
      liste.append(g);
    }
  };
  remplir();
  v.append(el("div", { class: "liens-bas", html: `<a href="#/preparer"><b>🖨️ À préparer</b><span>Cible, feuille secrète, QR, tag NFC : tout ce qu'il faut imprimer.</span></a><a href="#/coulisses"><b>🎬 Coulisses</b><span>Ce que permet en plus une appli native, et les choix techniques.</span></a>` }));
  v.append(el("p", { class: "pied", html: `Labo RA · Atma Digital · La Réunion<br>Fonctionne hors ligne une fois ouvert.` }));
  app.replaceChildren(v);
  const y = sessionStorage.getItem("labo-defil");
  if (y) requestAnimationFrame(() => scrollTo(0, +y));
  const surDefil = () => sessionStorage.setItem("labo-defil", String(scrollY));
  addEventListener("scroll", surDefil, { passive: true });
  return () => removeEventListener("scroll", surDefil);
}

// ------------------------------------------------------------------ lanceur de démo
function vueDemo(id, params) {
  const d = parId(id);
  if (!d) { location.hash = "#/"; return null; }
  document.title = `${d.titre} · Labo RA`;
  scrollTo(0, 0);
  const racine = el("section", { class: "demo", style: { "--c1": d.c1, "--c2": d.c2 } });
  const scene = el("div", { class: "scene" });
  const btnSon = el("button", { class: "rond", type: "button", "aria-label": "Son", html: ICONE_SON(!estMuet()) });
  btnSon.onclick = () => { const m = basculerMuet(); btnSon.innerHTML = ICONE_SON(!m); };
  const barre = el("div", { class: "barre" },
    el("a", { class: "rond", href: "#/", "aria-label": "Retour à l'accueil", html: ICONE_RETOUR }),
    el("div", { class: "titre-demo" }, d.titre), btnSon);
  const consigne = el("p", { class: "consigne" });
  const etat = el("p", { class: "etat" });
  const jauge = el("div", { class: "jauge cache" }, el("i"));
  const repli = el("div", { class: "repli" });
  const hud = el("div", { class: "hud" }, consigne, etat, jauge, repli);
  racine.append(scene, barre, hud);

  const nettoyages = [];
  let actif = true;
  const ctx = {
    demo: d, params, racine, scene, hud, actif: true,
    consigne: t => { consigne.innerHTML = t; },
    etat: t => { etat.innerHTML = t; },
    jauge: v => { if (v === null) { jauge.classList.add("cache"); return; } jauge.classList.remove("cache"); jauge.firstChild.style.width = `${Math.round(Math.min(1, Math.max(0, v)) * 100)}%`; },
    repli: (...els) => { repli.replaceChildren(...els); },
    // une ressource obtenue après la sortie de la démo (permission ou chargement lent) est libérée aussitôt
    surNettoyage: f => { if (actif) nettoyages.push(f); else { try { f(); } catch (e) { /* nettoyage tolérant */ } } },
    ecouter: (cible, type, f, o) => { if (!actif) return; cible.addEventListener(type, f, o); nettoyages.push(() => cible.removeEventListener(type, f, o)); },
    minuterie: (f, ms) => { const t = setTimeout(() => actif && f(), ms); nettoyages.push(() => clearTimeout(t)); return t; },
    intervalle: (f, ms) => { const t = setInterval(() => actif && f(), ms); nettoyages.push(() => clearInterval(t)); return t; },
    boucle: f => {
      let id = 0, prec = performance.now();
      const pas = t => { if (!actif) return; const dt = Math.min(0.05, (t - prec) / 1000); prec = t; try { f(dt, t); } catch (e) { console.warn(e); } id = requestAnimationFrame(pas); };
      id = requestAnimationFrame(pas); nettoyages.push(() => cancelAnimationFrame(id));
    },
    toast: (t, ms = 2400) => { racine.querySelectorAll(".toast").forEach(x => x.remove()); const x = el("div", { class: "toast", role: "status" }, t); racine.append(x); setTimeout(() => x.remove(), ms); },
    reussir: ({ titre = "Bravo !", texte = "", ico = "⭐", suite } = {}) => {
      son.reussite(); vibrer([60, 40, 120]);
      confettis(racine);
      const rejouer = el("button", { class: "btn verre", type: "button" }, "Rejouer");
      rejouer.onclick = () => router(true);
      const retour = el("a", { class: "btn or", href: "#/", style: { textDecoration: "none", display: "inline-flex", alignItems: "center" } }, "Autres démos");
      const r = el("div", { class: "reussite", "data-reussite": "1" }, el("div", { class: "boite" }, el("div", { class: "etoile" }, ico), el("h2", {}, titre), el("p", { html: texte }), el("div", { class: "boutons" }, rejouer, retour)));
      ctx.minuterie(() => racine.append(r), 650);
      window.__laboReussite = d.id;
      suite && suite();
    },
    attendre: ms => new Promise(ok => ctx.minuterie(ok, ms)),
  };

  // écran d'introduction : le bouton « Démarrer » porte le geste utilisateur (permissions iOS)
  const intro = el("div", { class: "intro" });
  const demarrer = el("button", { class: "btn or", type: "button", id: "demarrer" }, "Démarrer ✨");
  intro.append(el("div", { class: "boite" },
    el("div", { class: "grosse-ico" }, d.ico),
    el("h2", {}, d.titre),
    el("p", { class: "usage", html: `<b>Idée d'usage :</b> ${d.usage}` }),
    el("div", { class: "comment", html: d.comment }),
    el("div", { class: "badges", html: badgesHTML(d) }),
    demarrer,
    el("p", { class: "note" }, d.besoins.length ? "Le téléphone va te demander l'accès aux capteurs utiles : accepte pour profiter de la magie." : "Prêt à jouer tout de suite.")));
  racine.append(intro);

  demarrer.onclick = async () => {
    demarrer.disabled = true; demarrer.textContent = "Ouverture…";
    contexteAudio();
    son.carillon(660); vibrer(20);
    const demandes = demanderAcces(d.besoins);        // synchrone dans le geste
    const acces = {};
    for (const [k, p] of Object.entries(demandes)) acces[k] = await p;
    ctx.acces = acces;
    // flux micro/caméra : arrêtés en quittant la démo, même si l'utilisateur est parti pendant la demande d'accès
    for (const k of ["micro", "camera"]) if (acces[k]) ctx.surNettoyage(() => acces[k].getTracks().forEach(t => t.stop()));
    if (!actif) return;
    intro.remove();
    try {
      const mod = await import(`./demos/${d.id}.js`);
      if (!actif) return;
      await mod.lancer(ctx);
      window.__laboPret = d.id;
    } catch (e) {
      console.warn("démo", d.id, e);
      ctx.consigne("Cette démo passe en mode simplifié sur cet appareil.");
    }
  };
  if (params.get("auto") === "1") demarrer.click();

  app.replaceChildren(racine);
  return () => {
    actif = false; ctx.actif = false;
    for (const f of nettoyages.reverse()) { try { f(); } catch (e) { /* nettoyage tolérant */ } }
    try { speechSynthesis.cancel(); } catch (e) { /* facultatif */ }
  };
}

// ------------------------------------------------------------------ routeur
function router(force) {
  const h = location.hash || "#/";
  const [chemin, q] = h.slice(1).split("?");
  const params = new URLSearchParams(q || "");
  if (nettoyerVue) { nettoyerVue(); nettoyerVue = null; }
  window.__laboReussite = null; window.__laboPret = null;
  const parts = chemin.split("/").filter(Boolean);
  if (parts[0] === "demo" && parts[1]) nettoyerVue = vueDemo(parts[1], params);
  else if (parts[0] === "preparer") { nettoyerVue = pagePreparer(app); scrollTo(0, 0); }
  else if (parts[0] === "coulisses") { nettoyerVue = pageCoulisses(app); scrollTo(0, 0); }
  else nettoyerVue = vueAccueil();
}
addEventListener("hashchange", () => router());
router();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
