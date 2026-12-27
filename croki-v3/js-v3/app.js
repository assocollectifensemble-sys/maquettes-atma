/* ============================================================
   APP.JS — Croki v3 : écrans, parcours, fête finale
   ------------------------------------------------------------
   Accueil → « à combien ? » → CARTE du panneau 1.
   Une étape = 3 écrans : CARTE → QUESTION → DÉFI.
   La récompense vole toute seule vers la bande du haut pendant que
   la carte suivante est déjà affichée (aucun toucher à faire).

   Navigation : un seul écran à la fois, rendu dans #ecran.
   Retour Android : History API (une entrée « garde » ; le bouton
   retour ferme d'abord la fenêtre ouverte, puis remonte d'un niveau).
   Sauvegarde : localStorage (Store) à chaque écran → reprise directe.
   ============================================================ */

(() => {
  "use strict";

  const PARAMS = new URLSearchParams(location.search);
  const DEMO = PARAMS.get("demo") === "1";
  // Écran « Pour le parc » : réservé à l'équipe du parc (?parc=1)
  const PARC = PARAMS.get("parc") === "1";
  const S = CONFIG.stages;
  const MOT = CONFIG.motCible;
  // Retour dans ce délai : on rouvre directement l'écran quitté
  const REPRISE_DIRECTE_MS = 6 * 3600 * 1000;

  // ---------------- État de la partie ----------------
  const NEUVE = () => ({ v: 2, mode: null, faits: [], mots: [], etape: null, phase: null, finale: null, prenom: "", debut: Date.now() });
  let P = Store.partie() || null;
  let R = Store.reglages();
  Sons.actif = R.son !== false;

  let ecranCourant = "accueil", arreterJeu = null, overlayOuvert = null, ignorerPop = 0;
  const ecran = document.getElementById("ecran");
  const topbar = document.getElementById("topbar");
  const overlay = document.getElementById("overlay");

  function sauver() { if (P) { P.vu = Date.now(); Store.sauverPartie(P); } }

  // Statistiques : mêmes types que la v28 (stats/commun.php), précisions dans « details ».
  // Le comptage démarre quand la famille appuie sur « C'est parti » (comme la v28).
  let tempsEtape = 0, tempsCache = 0, lancee = false;
  function stat(type, extra = {}) {
    if (!lancee && !["app_ouverte", "session_reprise", "reprise_refusee"].includes(type)) return;
    const s = P && P.etape ? stage(P.etape) : null;
    Store.stat(type, {
      etape: s ? s.num : "",
      stageNom: s ? s.nom : "",
      tempsEtapeMs: s && tempsEtape ? Date.now() - tempsEtape : "",
      tempsTotalMs: P && P.debut ? Date.now() - P.debut : "",
      ...extra
    });
  }
  const stage = id => S.find(s => s.id === id);
  const prochaine = () => S.find(s => !P.faits.includes(s.id)) || null;
  const lettresAcquises = () => S.map(s => P.faits.includes(s.id));
  const nbAcquises = () => lettresAcquises().filter(Boolean).length;
  const enCours = () => !!(P && P.mode);

  // ---------------- Outils d'affichage ----------------
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // **mot** → mot doré (message secret), ramassé tout seul
  const dore = t => esc(t).replace(/\*\*(.+?)\*\*/g, (_, m) => `<b class="mot-dore">${m}</b>`);
  const ico = n => Art.icone(n);

  function bulle(texte, cleVoix, { image = "croki-accueil-salut", classe = "", html = null } = {}) {
    const voix = cleVoix && Sons.voixDispo(cleVoix)
      ? `<button class="btn-voix" type="button" data-voix="${cleVoix}" aria-label="Réécouter Croki">${ico("son")}</button>` : "";
    return `<div class="croki-dit ${classe}">
      <img class="croki-portrait" src="assets/img/${image}.webp" alt="Croki">
      <div class="bulle-croki"><p>${html || esc(texte)}</p>${voix}</div>
    </div>`;
  }

  function toast(texte, ms = 2400) {
    const t = document.getElementById("toast");
    t.textContent = texte; t.classList.add("on");
    clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("on"), ms);
  }

  function confettis(n = 40) {
    if (reduireAnim()) return;
    const box = document.getElementById("confettis");
    const couleurs = ["#ff5d73", "#ffb627", "#3ec1d3", "#7bd389", "#b28dff", "#ff8c42"];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("i");
      c.style.left = Math.random() * 100 + "%";
      c.style.background = couleurs[i % couleurs.length];
      c.style.animationDelay = Math.random() * 0.5 + "s";
      c.style.animationDuration = 1.6 + Math.random() * 1.4 + "s";
      c.style.setProperty("--r", (Math.random() * 720 - 360) + "deg");
      c.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
      box.appendChild(c);
      setTimeout(() => c.remove(), 3600);
    }
  }

  // ---------------- Bande du haut : 7 lettres + sac ----------------
  // « enVol » : indice de la lettre encore en l'air (sa case se remplit à l'arrivée)
  function barre(visible, enVol = -1) {
    topbar.hidden = !visible;
    if (!visible) return;
    const acq = lettresAcquises(), courant = P.etape ? S.findIndex(s => s.id === P.etape) : -1;
    topbar.innerHTML = `
      <button class="ico-btn" type="button" data-act="reglages" aria-label="Réglages">${ico("reglages")}</button>
      <div class="mini-lettres" role="img" aria-label="Lettres gagnées : ${nbAcquises()} sur 7">
        ${S.map((s, i) => { const on = acq[i] && i !== enVol; return `<span class="${on ? "on" : i === courant ? "ici" : ""}">${on ? s.lettre : s.num}</span>`; }).join("")}
      </div>
      <button class="ico-btn sac" type="button" data-act="carnet" aria-label="Mon sac">${ico("sac")}</button>`;
  }

  // Fait voler un élément vers une cible de la bande du haut, puis appelle arrive()
  function voler(el, cible, { duree = 700, delai = 0, arrive } = {}) {
    const a = el.getBoundingClientRect(), b = cible.getBoundingClientRect();
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = el.animate([
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * .35}px,${dy * .3 - 30}px) scale(.9)`, opacity: 1, offset: .4 },
      { transform: `translate(${dx}px,${dy}px) scale(.2)`, opacity: .9 }
    ], { duration: duree, delay: delai, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" });
    anim.onfinish = () => { el.remove(); if (arrive) arrive(); };
  }

  // Récompense : apparaît au centre puis se range toute seule. Elle laisse passer
  // les touchers : la famille peut déjà continuer.
  function recompense(s) {
    const i = S.indexOf(s);
    const remplir = () => {
      const c = $$(".mini-lettres span", topbar)[i];
      if (c) { c.className = "on"; c.textContent = s.lettre; rejouerClasse(c, "pose"); }
      const sac = $(".sac", topbar);
      if (sac) rejouerClasse(sac, "recoit");
      Sons.jouer("pop"); Sons.vibrer(20);
    };
    Sons.jouer("lettre"); Sons.vibrer([30, 60, 30]);
    if (reduireAnim()) { remplir(); toast(`Lettre ${s.lettre} et ${s.accessoire.toLowerCase()} rangées dans ton sac !`, 3000); return; }
    const c = document.createElement("div");
    c.className = "gain"; c.setAttribute("role", "status"); c.style.setProperty("--c", s.couleur);
    c.innerHTML = `<div class="gain-objets"><span class="gain-lettre">${s.lettre}</span><span class="gain-objet">${s.accessoireEmoji}</span></div>
      <p>${esc(s.defi.bravo)}<br><b>${esc(s.accessoire)} pour la fête !</b></p>`;
    document.body.appendChild(c);
    confettis(28);
    setTimeout(() => {
      const cases = $$(".mini-lettres span", topbar)[i], sac = $(".sac", topbar);
      if (!cases || !sac || !c.isConnected) { c.remove(); return; }
      c.classList.add("part");
      voler($(".gain-objet", c), sac, { delai: 90 });
      voler($(".gain-lettre", c), cases, { arrive: remplir });
      setTimeout(() => c.remove(), 950);
    }, 1500);
  }

  // Le mot doré rejoint le sac tout seul, le temps de lire la phrase
  function rangerMot(id) {
    if (P.mots.includes(id)) { $$(".mot-dore", ecran).forEach(b => b.classList.add("pris")); return; }
    P.mots.push(id); sauver();
    const m = $(".mot-dore", ecran);
    if (!m || reduireAnim()) return;
    setTimeout(() => {
      const sac = $(".sac", topbar);
      if (!m.isConnected || !sac) return;
      const r = m.getBoundingClientRect(), v = document.createElement("span");
      v.className = "mot-volant"; v.textContent = m.textContent;
      v.style.left = r.left + "px"; v.style.top = r.top + "px";
      document.body.appendChild(v);
      m.classList.add("pris");
      voler(v, sac, { duree: 800, arrive: () => { if (sac.isConnected) rejouerClasse(sac, "recoit"); } });
    }, 1300);
  }

  // ---------------- Plan : image + repères posés dessus ----------------
  function planHTML(s) {
    return `<div class="plan-feuille">
      <img src="assets/img/plan-parc.webp" alt="Plan du Croc Parc, panneaux numérotés de 1 à 7">
      ${P ? S.filter(x => P.faits.includes(x.id)).map(x => `<i class="repere fait" style="left:${x.pos[0]}%;top:${x.pos[1]}%">${ico("ok")}</i>`).join("") : ""}
      ${s ? `<i class="repere cible" style="left:${s.pos[0]}%;top:${s.pos[1]}%;--c:${s.couleur}"><b>${s.num}</b></i>` : ""}
    </div>`;
  }
  // Centre le mini-plan sur le panneau à trouver, sans sortir de l'image
  function centrerPlan() {
    const vue = $(".plan-vue", ecran), f = vue && $(".plan-feuille", vue), s = P && stage(P.etape);
    if (!f || !s) return;
    const borne = (v, min) => Math.min(0, Math.max(min, v));
    const x = borne(vue.clientWidth / 2 - f.offsetWidth * (s.vueX || s.pos[0]) / 100, vue.clientWidth - f.offsetWidth);
    const y = borne(vue.clientHeight / 2 - f.offsetHeight * s.pos[1] / 100, vue.clientHeight - f.offsetHeight);
    f.style.transform = `translate(${x}px,${y}px)`;
  }
  window.addEventListener("resize", centrerPlan);

  // ---------------- Navigation ----------------
  const PARENTS = {
    joueurs: "accueil", carte: "accueil", question: "carte", defi: "carte",
    enigme: "accueil", fete: "accueil", film: "fete", photo: "fete", diplome: "fete", secret: "fete", merci: "fete"
  };

  function nettoyer() {
    if (arreterJeu) { try { arreterJeu(); } catch (e) {} arreterJeu = null; }
    Capteurs.toutArreter();
    Sons.arreterVoix();
    $$("video", ecran).forEach(v => { try { v.pause(); } catch (e) {} });
    $$(".mot-volant, .gain").forEach(e => e.remove());
  }

  // Touchers en trop : un double appui, ou un enfant qui tapote encore à la fin
  // d'un défi, ne doit pas valider l'écran suivant. Seuls les touchers répétés au
  // MÊME endroit sont ignorés : un toucher ailleurs répond toujours aussitôt.
  // Après une récompense, on attend que le doigt se calme (3 s au plus).
  let dernier = null, garde = null;
  document.addEventListener("pointerdown", e => { dernier = { x: e.clientX, y: e.clientY }; }, true);
  function garder(ms, max = ms) {
    const t = performance.now();
    garde = dernier && { x: dernier.x, y: dernier.y, fin: t + ms, max: t + max };
  }
  ecran.addEventListener("click", e => {
    const t = performance.now();
    if (!garde || !e.isTrusted || t >= garde.fin || Math.hypot(e.clientX - garde.x, e.clientY - garde.y) > 60) return;
    e.stopPropagation(); e.preventDefault();
    garde.fin = Math.min(garde.max, Math.max(garde.fin, t + 500));
  }, true);

  function aller(nom, arg, opt = {}) {
    nettoyer();
    if (opt.gain) garder(900, 3000); else garder(300);
    ecranCourant = nom;
    ecran.className = "ecran ecran-" + nom;
    document.body.dataset.ecran = nom;
    window.scrollTo(0, 0);
    ECRANS[nom](arg, opt);
    rejouerClasse(ecran, "entre");
    const titre = $("h1, h2", ecran);
    if (titre) { titre.setAttribute("tabindex", "-1"); titre.focus({ preventScroll: true }); }
    // Voix enregistrée de l'écran (si fichier présent)
    const v = $("[data-voix]", ecran);
    if (v && Sons.actif) Sons.dire(v.dataset.voix);
  }

  // Une entrée « garde » dans l'historique : le retour Android revient à l'appli
  function armerRetour() {
    try {
      history.replaceState({ croki: "base" }, "");
      history.pushState({ croki: "app" }, "");
    } catch (e) {}
  }
  // Fermer une fenêtre par ✕ : on dépile son entrée d'historique, l'écran reste en place
  function retirerEntreeOverlay() { ignorerPop++; history.back(); }
  window.addEventListener("popstate", () => {
    if (ignorerPop) { ignorerPop--; return; }
    if (overlayOuvert) { fermerOverlay(); return; }
    const parent = PARENTS[ecranCourant];
    if (!parent) return; // accueil : le prochain retour quitte l'appli
    history.pushState({ croki: "app" }, "");
    if (parent === "carte" && P && P.etape) aller("carte", P.etape);
    else aller(parent === "carte" ? "accueil" : parent);
  });

  // ---------------- Fenêtres (plan, sac, parc, réglages) ----------------
  function ouvrirOverlay(nom) {
    overlayOuvert = nom;
    const o = OVERLAYS[nom];
    overlay.innerHTML = `<div class="feuille feuille-${nom}" role="dialog" aria-modal="true" aria-label="${o.titre}">
      <button class="fermer" type="button" data-act="fermer" aria-label="Fermer">${ico("fermer")}</button>
      <div class="feuille-corps"><h2>${o.titre}</h2>${o.corps()}</div></div>`;
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add("on"));
    $(".fermer", overlay).focus({ preventScroll: true });
  }
  function fermerOverlay() {
    if (!overlayOuvert) return;
    overlayOuvert = null;
    overlay.classList.remove("on");
    setTimeout(() => { if (!overlayOuvert) { overlay.hidden = true; overlay.innerHTML = ""; } }, 220);
  }

  const OVERLAYS = {
    plan: {
      titre: "Le plan du parc",
      corps() {
        const s = P && P.etape ? stage(P.etape) : null;
        return `<p class="sous">${s ? `Cherche le <b>panneau ${s.num}</b> : ${esc(s.nom)}` : "Suis les panneaux de 1 à 7."}</p>
          <div class="plan-zoom">${planHTML(s)}</div>
          <button class="btn btn-doux petit" type="button" data-act="zoom">Agrandir</button>`;
      }
    },
    carnet: {
      titre: "Mon sac",
      corps() {
        const acq = P ? lettresAcquises() : S.map(() => false); acq.nouveau = -1;
        const mots = P ? CONFIG.secret.filter((m, i) => P.mots.includes(S[i].id)) : [];
        return `<div class="cadre-fete">${Art.fete(new Set(P ? P.faits : []), null, acq)}</div>
          <p class="sous"><b>${P ? nbAcquises() : 0} sur 7</b> · tout se range ici tout seul.</p>
          <div class="carnet-grille">${S.map(s => {
            const v = Store.vignette(s.id);
            return `<figure class="sticker ${v ? "colle" : ""}">
              ${v ? `<img src="${v.img}" alt="${esc(v.legende)}">` : `<div class="sticker-vide">${s.num}</div>`}
              <figcaption>${v ? esc(v.legende) : esc(s.court)}</figcaption></figure>`;
          }).join("")}</div>
          ${mots.length ? `<p class="message-secret"><small>Message secret</small>${mots.map(m => `<b>${esc(m)}</b>`).join(" ")}${mots.length < 7 ? " …" : " ?"}</p>` : ""}
          <p class="petite-note">Tes photos restent dans ce téléphone.</p>`;
      }
    },
    parc: {
      titre: "Pour le parc",
      corps() {
        const barres = [["Crocodiles", 6.2, 2.1], ["Paons", 4.8, 1.6], ["Makis catta", 5.6, 2.4], ["Oies", 4.1, 1.3]];
        return `<p class="sous">Ce que Croki apporte à Croc Parc</p>
          <ul class="atouts">
            <li><b>Plus de temps devant les enclos.</b> Chaque défi se joue face à l'animal : les familles observent, cherchent, comptent.</li>
            <li><b>Des familles actives ensemble.</b> Le grand tient le téléphone, le petit fait le geste : tout le monde joue.</li>
            <li><b>Un souvenir photo qui voyage.</b> La photo de fête aux couleurs de Croki circule chez les proches : une belle visibilité pour le parc.</li>
            <li><b>Des données qui restent chez le visiteur.</b> Photos et sons restent sur le téléphone.</li>
          </ul>
          <div class="tableau-bord">
            <div class="tb-tete"><b>Aperçu du tableau de bord</b><span class="etiquette-fictive">exemple chiffré</span></div>
            <div class="tb-kpis">
              <div><b>1 240</b><span>familles / mois</span></div>
              <div><b>78 %</b><span>parcours finis</span></div>
              <div><b>9 min</b><span>de défis / visite</span></div>
            </div>
            <p class="tb-legende">Minutes passées devant chaque enclos (avec les défis / avant)</p>
            ${barres.map(([n, a, b]) => `<div class="tb-ligne"><span>${n}</span><div class="tb-barres"><i class="v2" style="width:${a * 14}%"></i><i class="v1" style="width:${b * 14}%"></i></div><em>${String(a).replace(".", ",")}</em></div>`).join("")}
            <p class="tb-note">Exemple de présentation : les vrais chiffres arrivent dans le Google Sheet des statistiques.</p>
          </div>`;
      }
    },
    reglages: {
      titre: "Réglages",
      corps() {
        return `<div class="ligne-reglage"><span>Sons du jeu</span><button class="interrupteur ${Sons.actif ? "on" : ""}" type="button" data-act="son" aria-label="Sons du jeu" aria-pressed="${Sons.actif}"><i></i></button></div>
          <div class="pile-boutons">
            <button class="btn btn-doux" type="button" data-act="plan">Voir le plan du parc</button>
            ${PARC ? `<button class="btn btn-doux" type="button" data-act="parc">Pour le parc</button>` : ""}
            ${enCours() ? `<button class="btn btn-doux" type="button" data-act="recommencer">Recommencer l'aventure</button>` : ""}
          </div>
          <p class="petite-note">Version ${esc(CONFIG.version)}${DEMO ? " · mode démo" : ""}</p>`;
      }
    }
  };

  // ---------------- Écrans ----------------
  // Lecture d'une vidéo ; suite() si elle se termine ou si le téléphone la refuse
  function lireVideo(suite) {
    const v = $("video", ecran);
    v.addEventListener("ended", suite); v.addEventListener("error", suite);
    v.muted = !Sons.actif;
    const p = v.play();
    if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(suite); });
  }

  const ECRANS = {

    accueil() {
      barre(false);
      const suite = enCours(), s = suite && !P.finale ? (stage(P.etape) || prochaine()) : null;
      ecran.innerHTML = `
        <div class="accueil">
          <button class="ico-btn accueil-reglages" type="button" data-act="reglages" aria-label="Réglages">${ico("reglages")}</button>
          <h1 class="titre-geant">${suite ? "<span>Te revoilà</span> Super Marmaille !" : "<span>La fête surprise</span> de Croki"}</h1>
          <div class="accueil-scene">
            <div class="soleil" aria-hidden="true"></div>
            <img class="accueil-croki" src="assets/img/croki-splash.webp" alt="Croki le crocodile salue">
          </div>
          ${suite
            ? `<div class="reprise-lettres" role="img" aria-label="${nbAcquises()} lettres sur 7">${S.map(x => `<span class="${P.faits.includes(x.id) ? "on" : ""}">${P.faits.includes(x.id) ? x.lettre : x.num}</span>`).join("")}</div>`
            : `<p class="accueil-phrase">${esc(CONFIG.textes.accueil)}</p>`}
          <div class="pile-boutons">
            ${suite ? `<button class="btn btn-principal btn-geant" type="button" data-act="reprendre">Continuer<small>${s ? `Panneau ${s.num} · ${esc(s.court)}` : "La fête t'attend"}</small></button>
                       <button class="lien-discret" type="button" data-act="nouvelle">Nouvelle partie</button>`
                    : `<button class="btn btn-principal btn-geant" type="button" data-act="partir">C'est parti !</button>`}
            ${PARC ? `<button class="lien-discret" type="button" data-act="parc">Pour le parc</button>` : ""}
          </div>
          ${DEMO ? `<div class="badge-demo">Mode démo</div>` : ""}
        </div>`;
      new Image().src = "assets/img/plan-parc.webp"; // la carte s'affichera d'un coup
    },

    // Le petit film joue au-dessus du choix : on choisit quand on veut
    joueurs() {
      barre(false);
      ecran.innerHTML = `
        <div class="joueurs">
          <div class="joueurs-film"><video src="assets/video/intro.mp4" playsinline preload="auto" poster="assets/img/croki-splash.webp"></video></div>
          <h1>${esc(CONFIG.textes.choixJoueurs)}</h1>
          <div class="choix-mode">
            <button class="mode-carte" type="button" data-mode="famille">${ico("famille")}<b>En famille</b><small>Chacun son rôle</small></button>
            <button class="mode-carte" type="button" data-mode="solo">${ico("solo")}<b>En solo</b><small>Avec un grand tout près</small></button>
          </div>
        </div>`;
      lireVideo(() => { const f = $(".joueurs-film", ecran); if (f) f.classList.add("finie"); });
    },

    carte(id, { gain } = {}) {
      const s = stage(id);
      P.etape = id; P.phase = "route"; sauver();
      barre(true, gain ? S.indexOf(gain) : -1);
      ecran.innerHTML = `
        <div class="cherche" style="--c:${s.couleur}">
          <div class="cherche-texte"><p>Cherche le panneau</p><h1><b>${s.num}</b>${esc(s.nom)}</h1></div>
          <figure class="cherche-dessin">${Art.animal(id)}<figcaption>Dessin</figcaption></figure>
        </div>
        <button class="plan-vue" type="button" data-act="plan" aria-label="Agrandir le plan">${planHTML(s)}<span class="plan-loupe">${ico("loupe")}Tout le plan</span></button>
        <div class="commande">
          <button class="btn btn-principal btn-geant" type="button" data-act="arrive" data-id="${id}">Je suis arrivé(e) !</button>
        </div>`;
      const img = $(".plan-feuille img", ecran);
      if (img.complete) centrerPlan(); else img.addEventListener("load", centrerPlan, { once: true });
      if (gain) recompense(gain);
    },

    question(id, { repondu } = {}) {
      const s = stage(id), q = s.question;
      P.etape = id; P.phase = repondu ? "defi" : "question"; sauver();
      barre(true);
      ecran.innerHTML = `
        <div class="question" style="--c:${s.couleur}">
          <div class="question-tete">
            <div class="question-animal">${Art.animal(id)}</div>
            ${bulle("", `${id}__intro`, { image: s.crokiImage, html: dore(s.accroche), classe: "mini" })}
          </div>
          <h1>${esc(q.texte)}</h1>
          ${q.compteur ? `<div class="aide-compte">
              <button type="button" class="vert" data-plus="0" aria-label="Un oiseau vert de plus">${Art.oiseau("vert")}<b>0</b></button><span>+</span>
              <button type="button" class="bleu" data-plus="1" aria-label="Un oiseau bleu de plus">${Art.oiseau("bleu")}<b>0</b></button><span>=</span>
              <output aria-live="polite">0</output>
              <button type="button" class="zero" data-zero aria-label="Remettre à zéro">${ico("retour")}</button>
            </div><p class="aide-legende">Un oiseau vu = un toucher</p>` : ""}
          <div class="options">${q.options.map((o, i) => `<button class="option" type="button" data-opt="${i}"><span class="opt-lettre">${"ABCD"[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>
          <p class="indice" aria-live="polite"></p>
        </div>`;
      const options = $$(".option", ecran), indice = $(".indice", ecran);
      if (repondu) { options.forEach((b, i) => { b.disabled = true; b.classList.toggle("juste", i === q.bonne); }); volet(s); return; }
      rangerMot(id);

      if (q.compteur) {
        const n = [0, 0], cases = $$(".aide-compte button b", ecran), total = $(".aide-compte output", ecran);
        const maj = () => { cases.forEach((c, i) => c.textContent = n[i]); total.textContent = n[0] + n[1]; };
        $$("[data-plus]", ecran).forEach(b => b.addEventListener("click", () => { n[+b.dataset.plus]++; Sons.jouer("plume"); Sons.vibrer(12); rejouerClasse(b, "pouet"); maj(); }));
        $("[data-zero]", ecran).addEventListener("click", () => { n[0] = n[1] = 0; Sons.jouer("tap"); maj(); });
      }
      let essais = 0;
      options.forEach((b, i) => b.addEventListener("click", () => {
        if (b.disabled) return;
        if (i === q.bonne) {
          b.classList.add("juste"); Sons.jouer("bonne"); Sons.vibrer(30);
          options.forEach(x => x.disabled = true);
          indice.textContent = "";
          stat("reponse", { reponseTexte: q.options[i], correct: true, essai: essais + 1 });
          P.phase = "defi"; sauver();
          setTimeout(() => { if (b.isConnected) volet(s); }, reduireAnim() ? 0 : 450);
        } else {
          essais++;
          b.classList.add("faux"); b.disabled = true; Sons.jouer("faux"); Sons.vibrer(70);
          stat("reponse", { reponseTexte: q.options[i], correct: false, essai: essais });
          const trop = !!(q.indiceTrop && i > q.bonne);
          indice.textContent = trop ? q.indiceTrop : q.indices ? q.indices[Math.min(essais, q.indices.length) - 1] : "Presque ! La réponse est sur le panneau.";
          stat("indice_question", { essai: essais, details: trop ? "indice « trop grand »" : "indice " + essais + " affiché" });
        }
      }));
    },

    defi(id) {
      const s = stage(id), d = s.defi;
      P.etape = id; P.phase = "defi"; sauver();
      barre(true);
      ecran.innerHTML = `
        <h1 class="titre-defi">${esc(d.titre)}</h1>
        <div class="zone-defi" style="--c:${s.couleur}"></div>`;
      let fini = false;
      arreterJeu = Defis[d.type]($(".zone-defi", ecran), s, () => {
        if (fini) return; fini = true;
        gagner(id);
      });
    },

    enigme(_, { gain } = {}) {
      P.finale = "enigme"; P.etape = null; P.phase = null; sauver();
      barre(true, gain ? S.indexOf(gain) : -1);
      const lettres = MOT.split("");
      let pioche = melanger(lettres);
      if (pioche.join("") === MOT) pioche.reverse();
      ecran.innerHTML = `
        ${bulle(CONFIG.textes.enigme, "enigme_finale", { image: "croki-reflechit-pilier" })}
        <h1 class="titre-defi">Le mot magique</h1>
        <div class="puzzle">
          <div class="cases" role="img" aria-label="Mot de 7 lettres">${lettres.map((_, i) => `<span class="case ${i ? "" : "ici"}"></span>`).join("")}</div>
          <p class="indice" aria-live="polite">Touche la 1re lettre du mot !</p>
          <div class="pioche">${pioche.map(l => `<button class="jeton" type="button">${l}</button>`).join("")}</div>
        </div>`;
      const cases = $$(".case", ecran), jetons = $$(".jeton", ecran), indice = $(".indice", ecran);
      let n = 0, rates = 0, ratesIci = 0;
      stat("puzzle_affiche", { etape: "", stageNom: "Énigme finale" });
      // Une lettre juste se pose ; une autre revient, et la bonne finit par briller
      jetons.forEach(b => b.addEventListener("click", () => {
        if (b.disabled || n >= lettres.length) return;
        if (b.textContent !== lettres[n]) {
          rates++; ratesIci++;
          Sons.jouer("tap"); Sons.vibrer(40); rejouerClasse(b, "hop");
          indice.textContent = ratesIci > 1 ? "La bonne lettre brille !" : "Presque ! Essaie une autre lettre.";
          if (ratesIci > 1) { const j = jetons.find(x => !x.disabled && x.textContent === lettres[n]); if (j) j.classList.add("guide"); }
          return;
        }
        b.disabled = true; b.classList.add("utilise");
        jetons.forEach(x => x.classList.remove("guide"));
        cases[n].textContent = lettres[n]; cases[n].className = "case pleine bien";
        n++; ratesIci = 0;
        Sons.jouer("pop"); Sons.vibrer(15);
        if (n < lettres.length) { cases[n].classList.add("ici"); indice.textContent = "Bien joué, continue !"; }
        else gagne();
      }));
      function gagne() {
        cases.forEach((c, i) => { c.style.animationDelay = i * 0.08 + "s"; c.classList.add("victoire"); });
        indice.textContent = "PARADIS !";
        Sons.jouer("fanfare"); Sons.vibrer([50, 50, 50, 50, 120]);
        confettis(60);
        P.finale = "fete"; sauver();
        stat("puzzle_tentative", { etape: "", stageNom: "Énigme finale", reponseTexte: MOT, correct: true, essai: rates + 1 });
        stat("session_complete", { etape: "", stageNom: "", essai: rates + 1, details: "PARADIS · " + P.mode });
        setTimeout(() => { if (ecranCourant === "enigme") aller("fete"); }, reduireAnim() ? 600 : 1700);
      }
      if (gain) recompense(gain);
    },

    fete() {
      P.finale = P.finale === "merci" ? "merci" : "fete"; sauver();
      barre(true);
      const acq = MOT.split("").map(() => true); acq.nouveau = -1;
      ecran.innerHTML = `
        <h1 class="titre-fete">Bienvenue au PARADIS !</h1>
        <div class="cadre-fete grand fete-finale">${Art.fete(new Set(S.map(s => s.id)), null, acq)}</div>
        ${bulle(CONFIG.textes.motTrouve, "mot_trouve", { image: "croki-victoire-peace", classe: "mini" })}
        <div class="pile-boutons">
          <button class="btn btn-principal btn-geant" type="button" data-act="photo">La photo de fête</button>
          <div class="tuiles">
            <button class="tuile" type="button" data-act="film">${ico("film")}Le film</button>
            <button class="tuile" type="button" data-act="diplome">${ico("medaille")}Mon diplôme</button>
            <button class="tuile" type="button" data-act="secret">${ico("cadeau")}Le secret</button>
          </div>
        </div>`;
      Sons.victoire(); confettis(50);
    },

    film() {
      barre(false);
      ecran.innerHTML = `
        <div class="video-plein">
          <video src="assets/video/outro.mp4" playsinline preload="auto"></video>
          <button class="btn btn-doux passer" type="button" data-act="fete-retour">Retour à la fête</button>
        </div>`;
      lireVideo(() => { if (ecranCourant === "film") aller("fete"); });
    },

    photo() {
      barre(true);
      ecran.innerHTML = `
        <h1 class="titre-defi">La photo de fête</h1>
        <p class="consigne">${esc(CONFIG.textes.photoFete)}</p>
        <div class="zone-photo"></div>`;
      PhotoFete.lancer($(".zone-photo", ecran), {
        surArret: f => { arreterJeu = f; },
        apres: () => aller("diplome")
      });
    },

    diplome() {
      barre(true);
      ecran.innerHTML = `
        <h1 class="titre-defi">Mon diplôme</h1>
        <div class="diplome-apercu"></div>
        <label class="champ"><span>Ton prénom (si tu veux)</span><input id="prenom" type="text" maxlength="18" autocomplete="off" value="${esc(P.prenom || "")}" placeholder="Super Marmaille"></label>
        <div class="pile-boutons">
          <a class="btn btn-principal" id="dl-diplome" download="diplome-super-marmaille.png" href="#">Enregistrer le diplôme</a>
          <button class="btn btn-doux" type="button" data-act="secret">Lire le message secret</button>
        </div>`;
      const apercu = $(".diplome-apercu", ecran), lien = $("#dl-diplome", ecran), champ = $("#prenom", ecran);
      let url = null;
      const dessiner = async () => {
        P.prenom = champ.value.trim(); sauver();
        const cv = await PhotoFete.diplome(P.prenom);
        apercu.innerHTML = ""; cv.classList.add("diplome-canvas"); apercu.appendChild(cv);
        cv.toBlob(b => { if (url) URL.revokeObjectURL(url); url = b ? URL.createObjectURL(b) : "#"; lien.href = url; }, "image/png");
      };
      let t; champ.addEventListener("input", () => { clearTimeout(t); t = setTimeout(dessiner, 350); });
      lien.addEventListener("click", () => { Sons.jouer("pop"); toast("Diplôme enregistré dans tes téléchargements !"); });
      dessiner();
    },

    secret() {
      barre(true);
      const mots = CONFIG.secret;
      ecran.innerHTML = `
        <h1 class="titre-defi">Le message secret</h1>
        ${bulle(CONFIG.textes.secretBonus, "secret_bonus", { image: "croki-appuye-malin" })}
        <div class="coffre">
          <div class="mots-secrets">${mots.map((m, i) => `<span class="mot-secret trouve" style="--d:${i * .18}s">${esc(m)}</span>`).join("")}<span class="mot-secret point" style="--d:${mots.length * .18}s">?</span></div>
        </div>
        <div class="carte-golf"><b>Mission bonus</b> Filez au mini golf et comptez les trous ensemble !</div>
        <div class="pile-boutons"><button class="btn btn-principal" type="button" data-act="merci">Mission acceptée !</button></div>`;
      Sons.jouer("lettre");
    },

    merci() {
      P.finale = "merci"; sauver();
      barre(true);
      ecran.innerHTML = `
        <h1 class="titre-fete">Merci, Super Marmaille !</h1>
        ${bulle(CONFIG.textes.finale, "finale", { image: "croki-victoire-peace" })}
        <div class="carte-avis">
          <p>Votre avis aide Croc Parc à grandir !</p>
          <a class="btn btn-principal" href="https://maps.app.goo.gl/9z3HJ1a9ryugV8Za6" target="_blank" rel="noopener">Laisser un avis Google</a>
        </div>
        <div class="tuiles">
          <button class="tuile" type="button" data-act="carnet">${ico("sac")}Mon sac</button>
          <button class="tuile" type="button" data-act="fete-retour">${ico("cadeau")}La fête</button>
          <button class="tuile" type="button" data-act="recommencer">${ico("retour")}Rejouer</button>
        </div>`;
    }
  };

  // ---------------- Actions de jeu ----------------
  // Bonne réponse : un volet monte avec l'anecdote et le bouton du défi
  function volet(s) {
    const d = s.defi, r = CONFIG.roles;
    const v = document.createElement("div");
    v.className = "volet"; v.style.setProperty("--c", s.couleur);
    v.innerHTML = `
      ${bulle(s.question.fait, `${s.id}__explication`, { image: "croki-victoire-peace", classe: "mini" })}
      ${P.mode === "famille" ? `<div class="roles"><p><b>${r[d.role.tient].nom}</b> tient le téléphone</p><p><b>${r[d.role.geste].nom}</b> ${esc(d.role.texteGeste)}</p></div>` : ""}
      <button class="btn btn-principal btn-geant" type="button" data-act="defi" data-id="${s.id}">Jouer<small>${esc(d.titre)}</small></button>`;
    ecran.appendChild(v);
    $(".btn", v).focus({ preventScroll: true });
  }

  function gagner(id) {
    const s = stage(id);
    if (!P.faits.includes(id)) P.faits.push(id);
    if (!P.mots.includes(id)) P.mots.push(id);
    P.phase = null; P.etape = null;
    stat("stage_complete", { etape: s.num, stageNom: s.nom, tempsEtapeMs: tempsEtape ? Date.now() - tempsEtape : "", details: "défi " + s.defi.type + " réussi" });
    const suiv = prochaine();
    if (suiv) versCarte(suiv.id, { gain: s });
    else aller("enigme", null, { gain: s });
  }

  // Départ vers un panneau : le chrono de l'étape démarre ici
  function versCarte(id, opt) {
    P.etape = id; tempsEtape = Date.now(); stat("stage_enter");
    aller("carte", id, opt);
  }

  // Reprise : on rouvre l'écran quitté. Le défi repart de son bouton « Jouer »
  // (les capteurs demandent un toucher sur iPhone).
  function reprendre() {
    lancee = true; stat("session_reprise");
    if (P.finale) { aller(P.finale === "enigme" ? "enigme" : P.finale === "merci" ? "merci" : "fete"); return; }
    const s = stage(P.etape) || prochaine();
    if (!s) { aller("enigme"); return; }
    tempsEtape = Date.now();
    toast(`Te revoilà ! Panneau ${s.num}, on continue.`);
    if (P.etape && P.phase === "defi") aller("question", s.id, { repondu: true });
    else if (P.etape && P.phase === "question") aller("question", s.id);
    else aller("carte", s.id);
  }

  // ---------------- Délégation des clics ----------------
  const fermerTout = () => { if (overlayOuvert) { fermerOverlay(); retirerEntreeOverlay(); } };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-act], [data-mode], [data-voix]");
    if (!b) { if (e.target === overlay) fermerTout(); return; }
    Sons.debloquer();
    if (b.matches("[data-voix]")) { Sons.dire(b.dataset.voix); return; }
    if (b.dataset.mode) {
      P = NEUVE(); P.mode = b.dataset.mode;
      stat("session_start", { details: "mode " + P.mode });
      Sons.jouer("bonne");
      versCarte(S[0].id); return;
    }
    const act = b.dataset.act, id = b.dataset.id;
    if (act !== "fermer" && act !== "son") Sons.jouer("tap");
    switch (act) {
      case "partir": P = null; lancee = true; Store.nouvelleSession(); stat("app_ouverte"); aller("joueurs"); break;
      case "reprendre": reprendre(); break;
      case "nouvelle":
        if (confirm("Commencer une nouvelle partie ? Ton sac repart à zéro.")) {
          stat("reprise_refusee", { details: "a préféré recommencer à zéro" });
          lancee = true; Store.nouvelleSession(); Store.effacerPartie(); P = null; aller("joueurs");
        }
        break;
      case "arrive":
        stat("arrivee", { details: "temps de marche jusqu'au panneau" });
        Sons.jouer("bonne"); aller("question", id); break;
      case "defi": aller("defi", id); break;
      case "photo": case "film": case "diplome": case "secret": case "merci": aller(act); break;
      case "fete-retour": aller("fete"); break;
      case "plan": case "carnet": case "parc": case "reglages":
        if (act === "plan") stat("carte_agrandie", { details: "plan du parc" });
        if (!overlayOuvert) history.pushState({ croki: "overlay" }, "");
        ouvrirOverlay(act);
        break;
      case "fermer": fermerTout(); break;
      case "zoom": {
        const z = $(".plan-zoom", overlay), grand = z.classList.toggle("zoome"), c = $(".cible", z);
        b.textContent = grand ? "Voir tout le plan" : "Agrandir";
        if (grand && c) { z.scrollLeft = c.offsetLeft - z.clientWidth / 2; z.scrollTop = c.offsetTop - z.clientHeight / 2; }
        break;
      }
      case "son":
        Sons.actif = !Sons.actif; R.son = Sons.actif; Store.sauverReglages(R);
        b.classList.toggle("on", Sons.actif); b.setAttribute("aria-pressed", Sons.actif);
        if (Sons.actif) Sons.jouer("pop");
        break;
      case "recommencer":
        if (confirm("Recommencer l'aventure depuis le début ? Ton sac repart à zéro.")) {
          stat("rejouer", { etape: "", stageNom: "" }); Store.effacerPartie(); P = null; fermerTout(); aller("accueil");
        }
        break;
    }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") fermerTout(); });

  // Pause / retour (téléphone verrouillé, autre appli) : comme la v28
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { tempsCache = Date.now(); if (enCours()) sauver(); stat("app_cachee", { details: ecranCourant }); }
    else if (tempsCache) { stat("app_revenue", { tempsEtapeMs: Date.now() - tempsCache, details: "durée de la pause ; écran : " + ecranCourant }); tempsCache = 0; }
  });

  // ---------------- Démarrage ----------------
  document.documentElement.classList.toggle("mode-demo", DEMO);
  document.getElementById("decor").innerHTML = Art.decor();
  armerRetour();
  // Sortie de l'appli en pleine visite : on revient pile où on était
  if (enCours() && P.vu && Date.now() - P.vu < REPRISE_DIRECTE_MS && !PARC) reprendre();
  else aller("accueil");

  // Service worker (hors-ligne). Erreurs silencieuses : l'appli marche sans.
  if ("serviceWorker" in navigator && location.protocol !== "file:" && !PARAMS.has("nosw")) {
    window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });
  }

  window.CrokiApp = { aller, etat: () => P, ecran: () => ecranCourant };
})();
