/* ============================================================
   APP.JS — « Le Souvenir caché » · moteur d'écrans
   Écrans : projet → accueil → intro → carte → rayon / contes → bravo → victoire
   Adresses directes : ?station=projet|accueil|intro|carte|rayon|contes|victoire
   ============================================================ */
(function () {
  "use strict";
  const K = window.CONTENU, A = window.Art, S = window.Audio2 ? window.Audio2.Sfx : {}, vibre = window.Audio2 ? window.Audio2.vibre : () => {};
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const app = $("#app");
  const son = n => { try { S[n] && S[n](); } catch (e) { /* son facultatif */ } };
  const JOUABLES = ["rayon", "contes"], IDS = ["rayon", "contes", "etage", "atelier"];
  let ecran = "projet", introI = 0, kreol = false;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function nbEclats() { const f = Store.faits(); return JOUABLES.filter(j => f[j]).length; }
  function etatEtape(id) { if (!JOUABLES.includes(id)) return "verrou"; return Store.faits()[id] ? "fait" : "jouable"; }
  function toast(t) {
    $$(".toast").forEach(e => e.remove());
    const d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.textContent = t;
    document.body.appendChild(d); setTimeout(() => d.remove(), 2800);
  }
  function fete() {
    const f = document.createElement("div"); f.className = "fete"; f.setAttribute("aria-hidden", "true");
    const cols = ["#E0694F", "#F2C14E", "#3FA7A0", "#1F3A5F", "#FBF6EC"]; let h = "";
    for (let i = 0; i < 46; i++) h += `<i style="left:${Math.random() * 100}%;width:${6 + Math.random() * 6}px;height:${8 + Math.random() * 8}px;background:${cols[i % 5]};--dx:${(Math.random() - .5) * 120}px;animation-duration:${1.8 + Math.random() * 1.6}s;animation-delay:${Math.random() * .4}s"></i>`;
    for (let i = 0; i < 6; i++) h += `<b style="left:${10 + i * 15}%;animation-duration:${2.4 + Math.random()}s;animation-delay:${i * .12}s">✨</b>`;
    f.innerHTML = h; document.body.appendChild(f); setTimeout(() => f.remove(), 4200);
  }
  const kr = (fr, k) => kreol && k ? k : fr;
  const btnKreol = () => `<button class="btn sec mini kr-btn" data-act="kreol" aria-pressed="${kreol}">${kreol ? "🇫🇷 En français" : "🗣️ En créole"}</button>`;

  function topbar(titre, sous, retour) {
    const sonOn = Store.get("son");
    return `<header class="topbar">
      ${retour ? `<button class="ib" data-go="${retour}" aria-label="Retour">←</button>` : `<span style="width:4px"></span>`}
      <div class="tb-titre">${titre}${sous ? `<small>${sous}</small>` : ""}</div>
      <button class="ib" data-act="son" aria-label="${sonOn ? "Couper le son" : "Activer le son"}" aria-pressed="${sonOn ? "true" : "false"}">${sonOn ? "🔊" : "🔈"}</button>
    </header>`;
  }

  /* ---------- 1. LE PROJET (pour la bibliothèque) ---------- */
  function vProjet() {
    const P = K.projet;
    return `<header class="topbar"><span style="width:4px"></span><div class="tb-titre">${K.lieu}<small>Proposition Atma Digital</small></div>
        <button class="tb-demo" data-go="accueil">Jouer la démo ▶</button></header>
      <main class="pj" id="contenu">
        <section class="pj-hero">
          <div class="pj-scene">${A.biblio()}</div>
          <span class="pj-pour">${P.pour}</span>
          <h1>${P.titre}</h1>
          <p class="pj-sous">${P.sous}</p>
          <ul class="pj-puces">${P.puces.map(p => `<li><span aria-hidden="true">${p[0]}</span>${p[1]}</li>`).join("")}</ul>
          <button class="btn grand" data-go="accueil">▶ Essayer les 2 premières étapes</button>
        </section>
        <section class="pj-bloc"><h2><span class="num">1</span>L'idée en 30 secondes</h2>
          <ol class="pj-idee">${P.idee.map(i => `<li>${i}</li>`).join("")}</ol></section>
        <section class="pj-bloc ndl"><h2><span class="num">2</span>${P.ndl.titre}</h2>
          <p>${P.ndl.texte}</p>
          <ul class="prog">${P.ndl.points.map(p => `<li><b>${p[0]}</b><span>${p[1]}</span></li>`).join("")}</ul>
          <p class="note">${P.ndl.note}</p></section>
        <section class="pj-bloc"><h2><span class="num">3</span>Ce que la bibliothèque y gagne</h2>
          <div class="apports">${P.apports.map(a => `<div class="apport"><div class="ico" aria-hidden="true">${a[0]}</div><div><h3>${a[1]}</h3><p>${a[2]}</p></div></div>`).join("")}</div></section>
        <section class="pj-bloc"><h2><span class="num">4</span>Le parcours imaginé</h2>
          <ul class="parcours-l">${P.parcours.map((p, i) => `<li class="${p[2] ? "jouable" : ""}"><b>${i + 1}</b><span><strong>${p[0]}</strong><br><span class="small">${p[1]}</span></span><span class="tg">${p[2] ? "jouable ici" : "appli complète"}</span></li>`).join("")}</ul>
          <p class="note">À la fin : la carte-souvenir au prénom de l'enfant.</p></section>
        <section class="pj-bloc livres"><h2><span class="num">5</span>Le conte, en lien avec vos rayons</h2>
          <p>Le conte de l'étape 2 est un texte original écrit pour la démo. Dans l'aventure complète, il peut s'appuyer sur un album jeunesse ou un conte créole de votre fonds. Trois pistes repérées :</p>
          <ul>${P.livres.map(l => `<li><b>${l[0]}</b>, ${l[1]} <span class="src-l">— ${l[2]}</span></li>`).join("")}</ul>
          <p class="note"><span class="etiq coecrit">Idée</span> accord des éditeurs à demander.</p></section>
        <section class="pj-bloc scolaire"><h2><span class="num">6</span>${P.classe.titre}</h2>
          <p>${P.classe.texte}</p><ul class="coches">${P.classe.points.map(p => `<li>${p}</li>`).join("")}</ul></section>
        <section class="pj-bloc jonathan"><h2><span class="num">7</span>Ti Zistwar en chair et en os</h2>
          <p>${P.jonathan}</p></section>
        <section class="pj-bloc sources"><h2><span class="num">8</span>D'où viennent les contenus</h2>
          <h3><span class="etiq verif">Vérifié</span> d'après vos pages publiques</h3>
          <ul>${P.verifies.map(v => `<li>${v[0]} <span class="src-l">— ${v[1]}</span></li>`).join("")}</ul>
          <h3><span class="etiq coecrit">Exemple</span> contenu à co-écrire avec vous</h3>
          <ul>${P.acoecrire.map(v => `<li>${v}</li>`).join("")}</ul>
          <p class="note">Sources consultées le 15/12/2026 :<br>${P.sources.map(s => `<span class="src-l">${s}</span>`).join("<br>")}</p></section>
        <div class="signature"><b>Jonathan Bou — Atma Digital</b>
          <span class="small">Aventures immersives à jouer sur téléphone · La Réunion</span><br>
          <span class="small">aurelie.jonathanb@gmail.com</span><br>
          <button class="btn vert" data-go="accueil">▶ Jouer la démo</button></div>
      </main>`;
  }

  /* ---------- 2. ACCUEIL ---------- */
  function vAccueil() {
    return `${topbar("", "", "projet")}
      <main class="accueil" id="contenu">
        <div class="acc-scene">${A.biblio()}</div>
        <div class="acc-bas">
          <div class="qui"><div class="avatar">${A.tizistwar({ humeur: "malice" })}</div>
            <div class="bulle"><span class="tb">Ti Zistwar</span><span id="phrase-acc">${kr(K.accueil.phrase, K.accueil.kreol)}</span></div></div>
          <div class="acc-titre"><span class="lieu-nom">${K.lieu}</span><h1>${K.titre}</h1>
            <p>Une enquête-lecture pour les familles, dès 6 ans · 4 étapes dans la bibliothèque</p></div>
          <div class="pile">
            <button class="btn grand" data-act="commencer">Commencer l'enquête</button>
            <button class="btn sec grand" data-act="kreol" aria-pressed="${kreol}">${kreol ? "🇫🇷 Lire en français" : "🗣️ Lire en créole"}</button>
          </div>
          <div class="encart-voix">🎙️ Dans l'application complète, Ti Zistwar parle avec une vraie voix enregistrée, en français et en créole.</div>
        </div>
      </main>`;
  }

  /* ---------- 3. INTRO ---------- */
  function vIntro() {
    const t = K.intro[introI], der = introI === K.intro.length - 1;
    return `${topbar(K.titre, "Rencontre avec Ti Zistwar", "accueil")}
      <main class="intro" id="contenu">
        <button class="grand-perso" data-act="sauter" aria-label="Toucher Ti Zistwar">${A.tizistwar({ humeur: introI === 1 ? "malice" : "joie" })}</button>
        <p class="astuce-tap">Touche Ti Zistwar !</p>
        <div class="bulle haut"><span class="tb">Ti Zistwar</span>${kr(t[0], t[1])}</div>
        <div class="points" aria-label="Bulle ${introI + 1} sur ${K.intro.length}">${K.intro.map((_, i) => `<i class="${i === introI ? "on" : ""}"></i>`).join("")}</div>
        <button class="btn grand" data-act="intro-suite">${der ? "🗺️ Voir le plan de la bibliothèque" : "Suite →"}</button>
        ${btnKreol()}
      </main>`;
  }

  /* ---------- 4. CARTE ---------- */
  function vCarte() {
    const n = nbEclats(), etat = {}; IDS.forEach(i => etat[i] = etatEtape(i));
    return `${topbar(K.titre, K.lieu, "accueil")}
      <main class="carte-ecran" id="contenu">
        <div class="livre-tete"><h1>Les éclats du souvenir</h1>
          <div class="pages" aria-label="${n} éclats retrouvés sur 4">${A.eclats(n)}</div></div>
        <div class="carte-svg">${A.carte(etat)}</div>
        <div class="etapes">${IDS.map(id => {
          const E = K.etapes[id], e = etat[id];
          const tag = e === "fait" ? "✓ éclat retrouvé" : e === "jouable" ? "à jouer" : "🔒 dans l'application complète";
          return `<button class="etape-c ${e}" data-etape="${id}"><span class="n">${e === "fait" ? "✓" : E.n}</span>
            <span class="t"><strong>${E.titre}</strong><span>${E.court}</span><span class="tag">${tag}</span></span>
            <span class="go" aria-hidden="true">${e === "verrou" ? "" : "›"}</span></button>`;
        }).join("")}</div>
        ${n >= 2 ? `<div class="pile"><button class="btn grand vert" data-go="victoire">✨ Voir le souvenir</button></div>` : ""}
        <p class="legende-carte">Plan stylisé sur les 2 niveaux · sur place, un QR code à chaque étape ouvre l'énigme directement.</p>
      </main>`;
  }

  /* ---------- 5a. ÉTAPE 1 : ranger les albums par cote ---------- */
  let ranges = [], rate1 = 0, ind1 = 0;
  function vRayon() {
    const E = K.etapes.rayon;
    return `${topbar("Étape 1 sur 4", K.lieu, "carte")}
      <main class="etape" id="contenu">
        <div class="etape-tete"><span class="lieu">${E.lieu}</span><h1>${E.titre}</h1></div>
        <div class="qui mission"><div class="avatar">${A.tizistwar({ humeur: "malice" })}</div><div class="bulle"><span class="tb">Ti Zistwar</span>${kr(E.mission, E.missionKr)}</div></div>
        <p class="small" style="text-align:center">Touche les albums de A à Z. Ils viennent se ranger sur l'étagère.</p>
        <div class="etagere" aria-label="Albums à ranger">${E.livres.map(l => `<button class="livre ${ranges.includes(l.cote) ? "range" : ""}" data-livre="${l.cote}" aria-label="Album ${esc(l.titre)}, cote ${l.cote}" ${ranges.includes(l.cote) ? "disabled" : ""}>${A.dos(l)}</button>`).join("")}</div>
        <div class="planche" aria-label="Étagère rangée" aria-live="polite">${E.ordre.map((c, i) => { const l = ranges[i] ? E.livres.find(x => x.cote === ranges[i]) : null; return `<div class="case">${l ? A.dos(l) : `<span>${i + 1}</span>`}</div>`; }).join("")}</div>
        <p class="jeu-etat" id="etat1" aria-live="polite"></p>
        <div class="pile"><button class="btn sec grand" data-act="indice1">💡 Un indice de Ti Zistwar</button></div>
        <div class="indices" id="indices1">${E.indices.slice(0, ind1).map((t, i) => `<div class="indice"><b>Indice ${i + 1} :</b> ${t}</div>`).join("")}</div>
        <div class="encart"><h3>🔎 Sur place</h3><ul><li>Les albums sont de vrais livres de votre rayon : l'enfant lit la cote sur le dos.</li><li>Les cotes et les titres de la démo sont des exemples, à choisir avec vos bibliothécaires.</li></ul></div>
        <button class="btn sec mini demo-solve" data-act="solve1">Mode démo : afficher la solution</button>
      </main>`;
  }
  function choisirLivre(cote) {
    const E = K.etapes.rayon, et = $("#etat1"), attendu = E.ordre[ranges.length];
    if (ranges.includes(cote)) return;
    if (cote === attendu) {
      ranges.push(cote); son("ramasse"); vibre(30);
      if (ranges.length === E.ordre.length) {
        son("ok"); Store.fait("rayon", rate1 === 0 && ind1 === 0 ? 3 : rate1 < 3 ? 2 : 1);
        rendre(); const e = $("#etat1"); if (e) e.textContent = "L'étagère est rangée… un éclat glisse d'un album !";
        setTimeout(() => aller("bravo-rayon"), 1000);
      } else { rendre(); const e = $("#etat1"); if (e) e.textContent = "Kler ! " + cote + " est à sa place."; }
      return;
    }
    rate1++; const b = $(`[data-livre="${cote}"]`); if (b) { b.classList.remove("non"); void b.offsetWidth; b.classList.add("non"); }
    son("ko"); vibre(60); et.className = "jeu-etat oups"; et.textContent = E.essai;
    if (rate1 === 2 && ind1 === 0) toast("Ti Zistwar chuchote : un indice t'attend juste en dessous 💡");
  }

  /* ---------- 5b. ÉTAPE 2 : le conte + la question ---------- */
  let rate2 = 0, ind2 = 0, lu = false;
  function vContes() {
    const E = K.etapes.contes;
    return `${topbar("Étape 2 sur 4", K.lieu, "carte")}
      <main class="etape" id="contenu">
        <div class="etape-tete"><span class="lieu">${E.lieu}</span><h1>${E.titre}</h1></div>
        <div class="qui mission"><div class="avatar">${A.tizistwar()}</div><div class="bulle"><span class="tb">Ti Zistwar</span>${kr(E.mission, E.missionKr)}</div></div>
        <article class="conte" aria-label="Le conte de Gramoun Lisa"><h2>Le livre de Gramoun Lisa</h2>${E.conte.map(p => `<p>${p}</p>`).join("")}
          <details class="lexique"><summary>📖 Les mots créoles du conte</summary><ul>${E.lexique.map(l => `<li><b>${l[0]}</b> : ${l[1]}</li>`).join("")}</ul></details>
          <span class="ex">conte original écrit pour la démo · l'application complète le fait entendre en voix enregistrée</span></article>
        <h3 class="question">${E.question}</h3>
        <div class="choix">${E.choix.map(c => `<button class="choix-b" data-choix="${c.id}">${c.nom}</button>`).join("")}</div>
        <p class="jeu-etat" id="etat2" aria-live="polite"></p>
        <div class="pile"><button class="btn sec grand" data-act="indice2">💡 Un indice de Ti Zistwar</button></div>
        <div class="indices" id="indices2">${E.indices.slice(0, ind2).map((t, i) => `<div class="indice"><b>Indice ${i + 1} :</b> ${t}</div>`).join("")}</div>
        <button class="btn sec mini demo-solve" data-act="solve2">Mode démo : afficher la solution</button>
      </main>`;
  }
  function repondre(id) {
    const E = K.etapes.contes, b = $(`[data-choix="${id}"]`), et = $("#etat2");
    if (id === E.bonne) {
      b.classList.add("ok"); son("ok"); vibre([40, 40, 80]); et.className = "jeu-etat"; et.textContent = "Oui ! La plume brille entre les pages…";
      Store.fait("contes", Math.max(1, 3 - ind2 - (rate2 > 1 ? 1 : 0)));
      setTimeout(() => aller("bravo-contes"), 900); return;
    }
    rate2++; b.classList.remove("non"); void b.offsetWidth; b.classList.add("non"); son("ko"); vibre(60);
    et.className = "jeu-etat oups"; et.textContent = E.essai;
  }

  /* ---------- 6. BRAVO (éclat retrouvé) ---------- */
  function vBravo(id) {
    const E = K.etapes[id], n = nbEclats(), et = (Store.get("etoiles") || {})[id] || 1;
    return `${topbar("Éclat retrouvé !", E.titre, "carte")}
      <main class="etape resultat" id="contenu">
        <div class="avatar" style="width:130px;margin:0 auto">${A.tizistwar({ humeur: "bravo" })}</div>
        <div class="etoiles" aria-label="${et} étoiles sur 3">${[1, 2, 3].map(i => `<span class="et ${i <= et ? "" : "off"}" style="animation-delay:${i * .15}s">⭐</span>`).join("")}</div>
        <h2>${E.bravo}</h2>
        <div class="souv-mini">${A.souvenir(n)}</div>
        <div class="page-gagnee"><span class="num-p">Éclat ${E.n} sur 4</span><p>${E.eclat}</p></div>
        <div class="savais"><h3>💡 ${E.savais[0]}</h3><p>${E.savais[1]}</p><span class="src">Source : ${E.savais[2]}</span></div>
        <div class="pile">${n >= 2 ? `<button class="btn grand vert" data-go="victoire">✨ Voir le souvenir de Ti Zistwar</button>` : `<button class="btn grand" data-go="carte">🗺️ Vers l'éclat suivant</button>`}</div>
      </main>`;
  }

  /* ---------- 7. VICTOIRE ---------- */
  function vVictoire() {
    const n = nbEclats(), V = K.victoire, prenom = Store.get("prenom") || "", avis = Store.get("avis");
    return `${topbar(K.titre, "Le souvenir de Ti Zistwar", "carte")}
      <main class="victoire" id="contenu">
        ${A.souvenir(n)}
        <h1>${n >= 2 ? V.titre : n + " éclat sur 4"}</h1>
        <div class="qui"><div class="avatar">${A.tizistwar({ humeur: "bravo" })}</div><div class="bulle"><span class="tb">Ti Zistwar</span>${kr(V.texte, V.kreol)}</div></div>
        ${btnKreol()}
        <div class="diplome" aria-label="Aperçu de la carte-souvenir">
          <p class="d-titre">${V.carte}</p>
          <span class="small">de la bibliothèque Alain Lorraine, offerte à</span>
          <div class="d-nom" id="d-nom">${esc(prenom) || "…"}</div>
          <span class="d-apercu">Aperçu · remise avec les 4 éclats dans l'application complète</span>
          ${A.sceau()}
        </div>
        <form class="prenom" data-form="prenom"><input id="in-prenom" type="text" maxlength="24" autocomplete="given-name" placeholder="Ton prénom" aria-label="Ton prénom" value="${esc(prenom)}"><button class="btn mini vert" type="submit">OK</button></form>
        <p style="margin-top:16px;font-weight:700">Tu as aimé l'enquête ?</p>
        <div class="avis">${["😍", "🙂", "🤔"].map(e => `<button data-avis="${e}" aria-pressed="${avis === e}" aria-label="Avis ${e}">${e}</button>`).join("")}</div>
        <div class="pile">
          <button class="btn grand" data-go="projet">Découvrir le projet complet</button>
          <button class="btn sec grand" data-act="rejouer">↺ Rejouer depuis le début</button>
        </div>
      </main>`;
  }

  /* ---------- routeur ---------- */
  const VUES = { projet: vProjet, accueil: vAccueil, intro: vIntro, carte: vCarte, rayon: vRayon, contes: vContes, victoire: vVictoire };
  function rendre() {
    const v = ecran.startsWith("bravo-") ? () => vBravo(ecran.slice(6)) : VUES[ecran] || vProjet;
    document.body.dataset.ecran = ecran.startsWith("bravo-") ? "bravo" : ecran;
    app.innerHTML = v();
  }
  function aller(e, garder) {
    if (e === "rayon") { ranges = []; rate1 = 0; ind1 = 0; }
    if (e === "contes") { rate2 = 0; ind2 = 0; lu = false; }
    if (e === "intro" && !garder) introI = 0;
    ecran = e; rendre(); window.scrollTo(0, 0); son("page");
    try { history.replaceState(null, "", "?station=" + e); } catch (er) { /* fichier local */ }
    if (e.startsWith("bravo-")) setTimeout(fete, 150);
    if (e === "victoire") setTimeout(() => { fete(); son("fanfare"); }, 250);
  }

  document.addEventListener("click", ev => {
    const t = ev.target.closest("[data-go],[data-act],[data-etape],[data-livre],[data-choix],[data-avis]");
    if (!t) return;
    son("unlock");
    if (t.dataset.go) return aller(t.dataset.go);
    if (t.dataset.etape) {
      const e = etatEtape(t.dataset.etape);
      if (e === "verrou") { son("doux"); return toast("🔒 « " + K.etapes[t.dataset.etape].titre + " » se joue dans l'application complète."); }
      return aller(t.dataset.etape);
    }
    if (t.dataset.livre) return choisirLivre(t.dataset.livre);
    if (t.dataset.choix) return repondre(t.dataset.choix);
    if (t.dataset.avis) { Store.set("avis", t.dataset.avis); $$(".avis button").forEach(b => b.setAttribute("aria-pressed", b === t)); son("ok"); return toast("Merci ! Ti Zistwar garde ton avis entre deux pages."); }
    const a = t.dataset.act;
    if (a === "son") { Store.set("son", !Store.get("son")); rendre(); return; }
    if (a === "commencer") return aller("intro");
    if (a === "kreol") {
      kreol = !kreol; rendre(); son("bulle");
      if (kreol) toast("🎙️ Démo : texte en créole, à faire relire. La voix enregistrée vient avec l'application complète.");
      return;
    }
    if (a === "sauter") { const g = $(".grand-perso"); g.classList.remove("saute"); void g.offsetWidth; g.classList.add("saute"); son("bulle"); vibre(20); return; }
    if (a === "intro-suite") { if (introI < K.intro.length - 1) { introI++; rendre(); son("page"); return; } return aller("carte"); }
    if (a === "indice1" || a === "indice2") {
      const E = K.etapes[a === "indice1" ? "rayon" : "contes"], n = a === "indice1" ? ++ind1 : ++ind2, box = $(a === "indice1" ? "#indices1" : "#indices2");
      if (n <= E.indices.length) { son("indice"); box.innerHTML = E.indices.slice(0, n).map((x, i) => `<div class="indice"><b>Indice ${i + 1} :</b> ${x}</div>`).join(""); }
      else toast("Tu as tous les indices : tu y es presque 😉");
      return;
    }
    if (a === "solve1") { const E = K.etapes.rayon; E.ordre.slice(ranges.length).forEach((c, i) => setTimeout(() => choisirLivre(c), i * 250)); return; }
    if (a === "solve2") return repondre(K.etapes.contes.bonne);
    if (a === "rejouer") { Store.reset(); kreol = false; return aller("accueil"); }
  });
  document.addEventListener("submit", ev => {
    if (!ev.target.matches("[data-form=prenom]")) return;
    ev.preventDefault(); const v = $("#in-prenom").value.trim().slice(0, 24);
    Store.set("prenom", v); $("#d-nom").textContent = v || "…"; son("ok"); toast(v ? "Bravo " + v + " !" : "Prénom effacé");
  });

  const st = new URLSearchParams(location.search).get("station");
  const ok = Object.keys(VUES).concat(["bravo-rayon", "bravo-contes"]);
  ecran = ok.includes(st) ? st : "projet";
  rendre();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => { /* hors ligne facultatif */ }));
  }
})();
