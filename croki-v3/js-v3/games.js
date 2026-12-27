/* ============================================================
   GAMES.JS — les mini-défis de Croki v3
   ------------------------------------------------------------
   Chaque défi : Defis[type](zone, stage, fini) → renvoie arreter()
   - zone  : élément où dessiner le défi (il remplit l'écran)
   - fini(vignette) : appelé UNE fois quand le défi est réussi

   Règles v3 :
   - le jeu est ouvert dès l'arrivée, sans écran de départ ;
   - un geste montré par une petite main animée (.demo), qui s'efface
     au premier toucher ;
   - inclinaison, secousses, micro : le toucher marche DÈS LE DÉBUT,
     le capteur s'ajoute quand il répond ;
   - caméra : bouton « Jouer au toucher » visible tout de suite, mis en
     avant après 4 s ; caméra absente ou refusée = jeu au toucher direct ;
   - la vignette se range toute seule dans le carnet.
   ============================================================ */

const $ = (sel, racine = document) => racine.querySelector(sel);
const $$ = (sel, racine = document) => Array.from(racine.querySelectorAll(sel));
const melanger = t => { const a = t.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const attendre = ms => new Promise(r => setTimeout(r, ms));
const reduireAnim = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rejouerClasse = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
const esc2 = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- Démonstration animée du geste ----------
const Demo = {
  main: `<svg viewBox="0 0 64 72" class="demo-main"><path d="M24 40V12a6 6 0 0 1 12 0v20l14 3c5 1 8 5 7 10l-3 15c-1 6-5 9-11 9H32c-4 0-7-2-9-5L9 47c-2-3-1-6 1-8s5-2 8 0z" fill="#fff" stroke="#12312c" stroke-width="3.5" stroke-linejoin="round"/></svg>`,
  tel: `<svg viewBox="0 0 48 84" class="demo-tel"><rect x="3" y="3" width="42" height="78" rx="9" fill="#12312c" stroke="#fff" stroke-width="3"/><rect x="8" y="12" width="32" height="56" rx="3" fill="#8fe0c8"/><circle cx="24" cy="74.500" r="3" fill="#fff"/></svg>`,
  // type : "tape" | "glisse" (main) — "penche" | "secoue" (téléphone)
  html(type) {
    const tel = type === "penche" || type === "secoue";
    return `<span class="demo demo-${type}" aria-hidden="true">${tel ? Demo.tel : Demo.main}</span>`;
  },
  // La démonstration s'efface au premier geste
  brancher(zone) {
    zone.addEventListener("pointerdown", () => $$(".demo", zone).forEach(d => d.classList.add("vue")), { passive: true });
  }
};

// ---------- Vignettes dessinées (quand il n'y a pas de photo) ----------
const Stickers = {
  creer(emoji, titre, c1, c2) {
    try {
      const T = 360, cv = document.createElement("canvas");
      cv.width = cv.height = T;
      const g = cv.getContext("2d");
      const grad = g.createLinearGradient(0, 0, T, T);
      grad.addColorStop(0, c1); grad.addColorStop(1, c2);
      g.fillStyle = grad; g.fillRect(0, 0, T, T);
      g.fillStyle = "rgba(255,255,255,.16)";
      for (let i = 0; i < 9; i++) { g.beginPath(); g.arc((i * 97) % T, (i * 151) % T, 18 + (i % 3) * 14, 0, 7); g.fill(); }
      g.textAlign = "center"; g.textBaseline = "middle";
      g.font = "170px 'Noto Color Emoji', 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif";
      g.fillText(emoji, T / 2, T / 2 - 16);
      g.font = "700 30px Fredoka, Nunito, sans-serif";
      g.fillStyle = "#fff"; g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 6;
      g.strokeText(titre, T / 2, T - 42); g.fillText(titre, T / 2, T - 42);
      return cv.toDataURL("image/jpeg", 0.82);
    } catch (e) { return null; }
  }
};
// Dessine la vignette, la range dans le carnet et la renvoie
function rangerSticker(stage, emoji, titre, c1, c2, legende) {
  const img = Stickers.creer(emoji, titre, c1, c2);
  if (img) Store.collerVignette(stage.id, img, legende);
  return img;
}

// ---------- Morceaux communs ----------
const consigne = t => `<p class="consigne" aria-live="polite">${t}</p>`;
const boutonSecours = `<button class="secours" data-touch type="button">Jouer au toucher</button>`;

// Le bouton de secours est là d'emblée, puis mis en avant après 4 s
function brancherSecours(zone, action) {
  const b = $("[data-touch]", zone);
  const t = setTimeout(() => b.isConnected && b.classList.add("vif"), 4000);
  b.addEventListener("click", () => { clearTimeout(t); action(); });
  return () => clearTimeout(t);
}

// Photo prise → polaroïd → se range tout seul (« Reprendre » reste possible)
function apercuPolaroid(zone, img, legende, { recommencer, ranger }) {
  zone.innerHTML = `
    <div class="polaroid-wrap">
      <figure class="polaroid"><img src="${img}" alt="${legende}"><figcaption>${legende}</figcaption></figure>
    </div>
    <div class="commande"><button class="btn btn-doux petit" data-refaire type="button">Reprendre la photo</button></div>`;
  let clos = false;
  const t = setTimeout(() => {
    if (clos) return; clos = true;
    $("[data-refaire]", zone).disabled = true;
    ranger();
  }, 2200);
  $("[data-refaire]", zone).addEventListener("click", () => { if (clos) return; clos = true; clearTimeout(t); recommencer(); });
  return () => { clos = true; clearTimeout(t); };
}

// Vignette carrée recadrée au centre avec zoom numérique (jumelles, chasse au vert)
function vignetteZoom(video, zoom = 1, taille = 360) {
  const w = video.videoWidth, h = video.videoHeight;
  if (!w || !h) return null;
  const cote = Math.min(w, h) / Math.max(1, zoom);
  const c = document.createElement("canvas");
  c.width = c.height = taille;
  try {
    c.getContext("2d").drawImage(video, (w - cote) / 2, (h - cote) / 2, cote, cote, 0, 0, taille, taille);
    return c.toDataURL("image/jpeg", 0.78);
  } catch (e) { return null; }
}

// Ouvre la caméra arrière dans un viseur déjà dessiné ; renvoie arreter()
function brancherCamera(zone, video, { surPret, surRepli }) {
  let actif = true, stream = null;
  Capteurs.camera("environment").then(r => {
    if (!actif) { if (r.ok) r.stream.getTracks().forEach(t => t.stop()); return; }
    if (!r.ok) { surRepli(); return; }
    stream = r.stream;
    video.srcObject = stream;
    video.play().catch(() => {});
    const pret = () => { const a = $(".viseur-attente", zone); if (a) a.remove(); if (actif) surPret(); };
    if (video.readyState >= 2) pret(); else video.addEventListener("loadeddata", pret, { once: true });
  });
  return () => { actif = false; if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } };
}

// Viseur photo commun (croco, pose du maki)
function viseurPhoto(zone, { cadre, texte, surPhoto, surRepli }) {
  zone.innerHTML = `
    ${consigne(texte)}
    <div class="viseur viseur-${cadre}">
      <video playsinline muted autoplay></video>
      <div class="viseur-coins" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="viseur-flash" aria-hidden="true"></div>
      <p class="viseur-attente">J'ouvre l'œil…</p>
    </div>
    <div class="commande">
      <button class="declencheur" type="button" disabled aria-label="Prendre la photo"><span>Clic-clac</span></button>
      ${boutonSecours}
    </div>`;
  const video = $("video", zone), btn = $(".declencheur", zone);
  const stop = brancherCamera(zone, video, { surPret: () => { btn.disabled = false; }, surRepli: () => { arreter(); surRepli(); } });
  const oublier = brancherSecours(zone, () => { arreter(); surRepli(); });
  btn.addEventListener("click", () => {
    const img = Capteurs.vignette(video, 360);
    if (!img) return;
    btn.disabled = true;
    Sons.jouer("declic"); Sons.vibrer(30);
    rejouerClasse($(".viseur-flash", zone), "go");
    setTimeout(() => { arreter(); surPhoto(img); }, reduireAnim() ? 0 : 220);
  });
  function arreter() { stop(); oublier(); }
  return arreter;
}

const Defis = {

  /* =========== 1. L'ŒIL DU CROCO (caméra) =========== */
  oeil(zone, stage, fini) {
    let arreterCourant = () => {}, clos = false;
    const legende = "Mon cousin le croco";

    function camera() {
      arreterCourant = viseurPhoto(zone, {
        cadre: "croco", texte: stage.defi.consigne,
        surPhoto: img => {
          if (clos) return;
          arreterCourant = apercuPolaroid(zone, img, legende, {
            recommencer: camera,
            ranger: () => { Store.collerVignette(stage.id, img, legende); fini(img); }
          });
        },
        surRepli: repli
      });
    }
    // Au toucher : retrouver 3 paires d'yeux dans le bassin
    function repli() {
      if (clos) return;
      zone.innerHTML = `
        ${consigne(stage.defi.consigneTouch)}
        <div class="bassin" role="application" aria-label="Bassin des crocodiles">${Art.bassin()}
          <div class="compteur-bulle"><b>0</b> / 3</div>
        </div>`;
      const bassinEl = $(".bassin", zone), cpt = $(".compteur-bulle b", zone);
      const positions = [[42, 40], ...melanger([[14, 22], [58, 18], [30, 46], [64, 50], [14, 68], [52, 72], [66, 32]])];
      let trouves = 0, k = 0, minuteur = null, fin = false;
      function apparaitre() {
        if (fin) return;
        $$(".yeux", bassinEl).forEach(e => e.remove());
        const [x, y] = positions[k++ % positions.length];
        const b = document.createElement("button");
        b.type = "button"; b.className = "yeux"; b.setAttribute("aria-label", "Des yeux de crocodile !");
        b.style.left = x + "%"; b.style.top = y + "%";
        b.innerHTML = Art.yeuxCroco() + (trouves ? "" : Demo.html("tape"));
        b.addEventListener("pointerdown", e => {
          e.preventDefault();
          if (b.classList.contains("trouve")) return;
          b.classList.add("trouve"); trouves++; cpt.textContent = trouves;
          Sons.jouer("pop"); Sons.vibrer(25);
          clearTimeout(minuteur);
          if (trouves >= 3) { fin = true; setTimeout(gagne, 600); }
          else minuteur = setTimeout(apparaitre, 500);
        });
        bassinEl.appendChild(b);
        // Les premiers yeux attendent le toucher ; les suivants plongent et reviennent
        if (trouves) minuteur = setTimeout(() => { b.classList.add("plonge"); minuteur = setTimeout(apparaitre, 400); }, 3000);
      }
      minuteur = setTimeout(apparaitre, 250);
      arreterCourant = () => { fin = true; clearTimeout(minuteur); };
      function gagne() { if (!clos) fini(rangerSticker(stage, "🐊", "Trouvé !", "#16a085", "#0b5e57", legende)); }
    }
    camera();
    return () => { clos = true; arreterCourant(); };
  },

  /* =========== 2. FAIS LA ROUE (doigt + inclinaison) =========== */
  roue(zone, stage, fini) {
    let progres = 0, capteur = null, fin = false, clos = false, dernierCote = 0, dernierGamma = null;
    zone.innerHTML = `
      ${consigne(stage.defi.consigneTouch)}
      <div class="scene-paon">
        <div class="paon glissable" style="--p:0">${Art.paon()}</div>
        ${Demo.html("glisse")}
        <div class="jauge-roue" aria-hidden="true"><i></i></div>
      </div>
      <div class="commande"></div>`;
    Demo.brancher(zone);
    const paonEl = $(".paon", zone), jauge = $(".jauge-roue i", zone), texte = $(".consigne", zone);

    function avancer(d) {
      if (fin) return;
      progres = Math.min(1, progres + d);
      paonEl.style.setProperty("--p", progres.toFixed(3));
      jauge.style.transform = `scaleX(${progres})`;
      if (progres >= 1) { fin = true; ouverte(); }
    }
    // Inclinaison : chaque balancier gauche ↔ droite ouvre la roue
    function surMesure(ev) {
      const g = ev.gamma || 0;
      if (dernierGamma !== null) avancer(Math.min(Math.abs(g - dernierGamma), 12) / 700);
      dernierGamma = g;
      const cote = g > 12 ? 1 : g < -12 ? -1 : 0;
      if (cote && cote !== dernierCote) { dernierCote = cote; avancer(0.15); Sons.jouer("plume"); Sons.vibrer(15); }
    }
    Capteurs.inclinaison(surMesure).then(r => {
      if (!r.ok) return;
      if (fin || clos) { r.arreter(); return; }
      capteur = r;
      texte.textContent = stage.defi.consigne;
      const d = $(".demo", zone);
      if (d && !d.classList.contains("vue")) d.outerHTML = Demo.html("penche");
    });
    let x0 = null, dirPrec = 0;
    paonEl.addEventListener("pointerdown", e => { x0 = e.clientX; try { paonEl.setPointerCapture(e.pointerId); } catch (er) {} });
    paonEl.addEventListener("pointermove", e => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = e.clientX;
      avancer(Math.abs(dx) / 900);
      const dir = Math.sign(dx);
      if (dir && dir !== dirPrec && Math.abs(dx) > 2) { dirPrec = dir; Sons.jouer("plume"); }
    });
    const lacher = () => { x0 = null; };
    paonEl.addEventListener("pointerup", lacher); paonEl.addEventListener("pointercancel", lacher);

    // Roue ouverte → on compte les ocelles
    function ouverte() {
      if (capteur) { capteur.arreter(); capteur = null; }
      $$(".demo", zone).forEach(d => d.remove());
      $(".jauge-roue", zone).classList.add("pleine");
      paonEl.classList.add("fiere"); Sons.jouer("bonne"); Sons.vibrer([30, 40, 30]);
      const N = Art.NB_PLUMES, choix = [N - 2, N, N + 2];
      texte.textContent = stage.defi.compte;
      $(".commande", zone).innerHTML = `<div class="choix-nombres">${choix.map(n => `<button class="nombre" type="button" data-n="${n}">${n}</button>`).join("")}</div>`;
      $$(".nombre", zone).forEach(b => b.addEventListener("click", async () => {
        if (+b.dataset.n === N) {
          b.classList.add("juste"); Sons.jouer("bonne");
          $$(".nombre", zone).forEach(x => x.disabled = true);
          await attendre(500);
          if (!clos) fini(rangerSticker(stage, "🦚", "Belle roue !", "#3a5fcf", "#1c8b74", "La roue du paon"));
        } else {
          b.classList.add("faux"); b.disabled = true; Sons.jouer("faux"); Sons.vibrer(60);
          texte.textContent = "Presque ! Compte les yeux qui s'allument…";
          $$(".ocelle", zone).forEach((o, i) => { o.style.animationDelay = (i * 0.35) + "s"; o.classList.remove("compte"); if (o.getBBox) o.getBBox(); o.classList.add("compte"); });
        }
      }));
    }
    return () => { clos = fin = true; if (capteur) capteur.arreter(); };
  },

  /* =========== 3. LE BEATBOX DU MAKI (rythme) + SA POSE =========== */
  beatbox(zone, stage, fini) {
    const PADS = [
      { cle: "boum", nom: "Boum", couleur: "orange" },
      { cle: "tchak", nom: "Tchak", couleur: "rose" },
      { cle: "tss", nom: "Tss", couleur: "bleu" }
    ];
    const LONGUEURS = [2, 3, 4];
    let manche = 0, motif = [], saisie = [], ecoute = false, rates = 0, fin = false, arreterPhoto = () => {};
    zone.innerHTML = `
      ${consigne(stage.defi.consigne)}
      <div class="scene-maki">
        <div class="maki">${Art.maki()}</div>
        <div class="manches" aria-label="Rythmes réussis">${LONGUEURS.map(() => "<i></i>").join("")}</div>
      </div>
      <div class="commande">
        <div class="pads">${PADS.map((p, i) => `<button class="pad pad-${p.couleur}" type="button" data-i="${i}" disabled><span class="pad-nom">${p.nom}</span></button>`).join("")}</div>
        <button class="secours" data-ecoute type="button" disabled>Réécouter</button>
      </div>`;
    const makiEl = $(".maki", zone), etat = $(".consigne", zone), pads = $$(".pad", zone), btnEcoute = $("[data-ecoute]", zone);

    function frapper(i, parCroki) {
      rejouerClasse(pads[i], "tape");
      makiEl.classList.remove("danse", "danse2"); void makiEl.offsetWidth; makiEl.classList.add(i % 2 ? "danse2" : "danse");
      Sons.jouer(PADS[i].cle);
      if (!parCroki) Sons.vibrer(18);
    }
    async function jouerMotif() {
      ecoute = false; pads.forEach(p => { p.disabled = true; p.classList.remove("guide"); });
      btnEcoute.disabled = true;
      etat.textContent = "Écoute Croki…";
      await attendre(450);
      for (const i of motif) { if (fin) return; frapper(i, true); await attendre(rates ? 720 : 560); }
      if (fin) return;
      etat.textContent = rates || !manche ? "Tape sur le tam-tam qui brille !" : "À toi de jouer !";
      saisie = []; ecoute = true;
      pads.forEach(p => p.disabled = false);
      btnEcoute.disabled = false;
      guider();
    }
    // Premier rythme et rythme repris : le bon tam-tam brille
    function guider() {
      pads.forEach(p => p.classList.remove("guide"));
      if ((rates || !manche) && ecoute && saisie.length < motif.length) pads[motif[saisie.length]].classList.add("guide");
    }
    function nouvelleManche() {
      if (fin) return;
      motif = Array.from({ length: LONGUEURS[manche] }, (_, k) => k === 0 ? 0 : Math.floor(Math.random() * 3));
      rates = 0;
      jouerMotif();
    }
    pads.forEach((p, i) => p.addEventListener("pointerdown", e => {
      e.preventDefault();
      if (!ecoute || p.disabled) return;
      frapper(i, false);
      if (i !== motif[saisie.length]) {
        ecoute = false; rates++;
        Sons.vibrer(80);
        etat.textContent = "Presque ! On le refait ensemble…";
        setTimeout(() => { Sons.jouer("faux"); }, 180);
        setTimeout(() => { if (!fin) jouerMotif(); }, 900);
        return;
      }
      saisie.push(i); guider();
      if (saisie.length === motif.length) {
        ecoute = false; pads.forEach(x => { x.disabled = true; x.classList.remove("guide"); });
        btnEcoute.disabled = true;
        $$(".manches i", zone)[manche].classList.add("ok");
        manche++;
        Sons.jouer("bonne");
        if (manche >= LONGUEURS.length) { etat.textContent = "Quel groove !"; makiEl.classList.add("fete"); setTimeout(pose, 900); }
        else { etat.textContent = manche === 1 ? "Bravo ! Encore un…" : "Wouah ! Le dernier…"; setTimeout(nouvelleManche, 800); }
      }
    }));
    btnEcoute.addEventListener("click", () => { if (motif.length) jouerMotif(); });
    const depart = setTimeout(nouvelleManche, 700);

    // La pose : le compte à rebours part tout seul, la photo est un plus
    function pose() {
      if (fin) return;
      let annule = false;
      zone.innerHTML = `
        ${consigne(stage.defi.pose)}
        <div class="scene-pose">${Art.makiSoleil()}<div class="rebours" aria-hidden="true"></div></div>
        <div class="commande"><button class="btn btn-doux petit" data-photo type="button">Prendre une photo</button></div>`;
      $("[data-photo]", zone).addEventListener("click", () => { annule = true; photo(); });
      (async () => {
        await attendre(1200);
        for (const n of ["3", "2", "1"]) {
          if (fin || annule) return;
          const r = $(".rebours", zone); r.textContent = n; rejouerClasse(r, "pulse"); Sons.jouer("tap");
          await attendre(900);
        }
        if (!fin && !annule) sticker();
      })();
    }
    const sticker = () => fini(rangerSticker(stage, "🐒", "Pose de maki !", "#f0a830", "#c45d1e", "Pose bain de soleil"));
    function photo() {
      arreterPhoto = viseurPhoto(zone, {
        cadre: "maki", texte: "Bras ouverts… et clic-clac !",
        surPhoto: img => {
          if (fin) return;
          arreterPhoto = apercuPolaroid(zone, img, "Ma pose de maki", {
            recommencer: photo, ranger: () => { Store.collerVignette(stage.id, img, "Ma pose de maki"); fini(img); }
          });
        },
        surRepli: () => { if (!fin) sticker(); }
      });
    }
    return () => { fin = true; clearTimeout(depart); arreterPhoto(); };
  },

  /* =========== 4. LES JUMELLES (caméra + zoom, comptage) =========== */
  jumelles(zone, stage, fini) {
    let arreterCourant = () => {}, clos = false;
    const legende = "Mes jumelles magiques";
    const BUT = 3; // 3 verts + 3 bleus repérés
    const compteurs = (v, b) => `<div class="compteurs-jumelles" role="img" aria-label="${v} verts et ${b} bleus sur 3">
        ${[["vert", v], ["bleu", b]].map(([c, n]) => `<span class="${c}">${[0, 1, 2].map(i => `<i class="${i < n ? "on" : ""}">${Art.oiseau(c)}</i>`).join("")}</span>`).join("")}</div>`;
    const sticker = () => rangerSticker(stage, "🦜", "Repérés !", "#4cc38a", "#2f7fd8", legende);

    function camera() {
      let zoom = 2, verts = 0, bleus = 0, fait = false;
      zone.innerHTML = `
        ${consigne(stage.defi.consigne)}
        <div class="viseur viseur-jumelles" style="--zoom:${zoom}">
          <video playsinline muted autoplay></video>
          <div class="masque-jumelles" aria-hidden="true"></div>
          <div class="viseur-flash" aria-hidden="true"></div>
          <button class="btn-zoom" data-zoom type="button" aria-label="Changer le zoom">×${zoom}</button>
          <p class="viseur-attente">Je règle les jumelles…</p>
        </div>
        <div class="zone-compte">${compteurs(0, 0)}</div>
        <div class="commande">
          <div class="rangee-boutons-compte">
            <button class="btn-oiseau vert" data-c="v" type="button" disabled>Un vert !</button>
            <button class="btn-oiseau bleu" data-c="b" type="button" disabled>Un bleu !</button>
          </div>
          ${boutonSecours}
        </div>`;
      const vis = $(".viseur", zone), video = $("video", zone);
      const stop = brancherCamera(zone, video, {
        surPret: () => $$(".btn-oiseau", zone).forEach(b => b.disabled = false),
        surRepli: () => { oublier(); repli(); }
      });
      const oublier = brancherSecours(zone, () => { stop(); repli(); });
      arreterCourant = () => { fait = true; stop(); oublier(); };
      $("[data-zoom]", zone).addEventListener("click", e => {
        zoom = zoom >= 3 ? 1 : zoom + 1;
        vis.style.setProperty("--zoom", zoom);
        e.currentTarget.textContent = `×${zoom}`;
        Sons.jouer("tap");
      });
      $$(".btn-oiseau", zone).forEach(b => b.addEventListener("click", () => {
        if (fait) return;
        if (b.dataset.c === "v") verts++; else bleus++;
        Sons.jouer("plume"); Sons.vibrer(15);
        rejouerClasse(b, "pouet");
        $(".zone-compte", zone).innerHTML = compteurs(Math.min(verts, BUT), Math.min(bleus, BUT));
        if (verts >= BUT && bleus >= BUT) {
          fait = true;
          const img = vignetteZoom(video, zoom);
          Sons.jouer("declic"); Sons.vibrer(30);
          $(".viseur-flash", zone).classList.add("go");
          stop(); oublier();
          setTimeout(() => {
            if (clos) return;
            if (!img) { fini(sticker()); return; }
            arreterCourant = apercuPolaroid(zone, img, legende, { recommencer: camera, ranger: () => { Store.collerVignette(stage.id, img, legende); fini(img); } });
          }, reduireAnim() ? 50 : 400);
        }
      }));
    }

    // Au toucher : une volière dessinée, les oiseaux bougent un peu
    function repli() {
      if (clos) return;
      const places = [[46, 44], ...melanger([[14, 20], [36, 15], [62, 19], [84, 24], [18, 49], [74, 46], [30, 74], [54, 72], [80, 74]])];
      zone.innerHTML = `
        ${consigne(stage.defi.consigneTouch)}
        <div class="voliere" role="application" aria-label="La volière des inséparables">
          <svg class="branches" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 29Q30 23 52 28T100 33M0 58Q28 62 50 54T100 56M0 84Q34 79 60 82T100 83" fill="none" stroke="#8a5a2b" stroke-width="2.2" stroke-linecap="round"/></svg>
          ${places.map((p, i) => { const c = i % 2 ? "bleu" : "vert"; return `<button type="button" class="oiseau ${c}" style="left:${p[0]}%;top:${p[1]}%;--d:${(i * .37 % 2).toFixed(2)}s" aria-label="Inséparable ${c}">${Art.oiseau(c)}${i ? "" : Demo.html("tape")}</button>`; }).join("")}
        </div>
        <div class="zone-compte">${compteurs(0, 0)}</div>`;
      Demo.brancher(zone);
      let verts = 0, bleus = 0, fin = false;
      $$(".oiseau", zone).forEach(b => b.addEventListener("click", () => {
        if (fin || b.classList.contains("trouve")) return;
        const vert = b.classList.contains("vert");
        if ((vert ? verts : bleus) >= BUT) { rejouerClasse(b, "hop"); return; } // couleur complète : on cherche l'autre
        b.classList.add("trouve");
        if (vert) verts++; else bleus++;
        Sons.jouer("plume"); Sons.vibrer(15);
        $(".zone-compte", zone).innerHTML = compteurs(verts, bleus);
        if (verts >= BUT && bleus >= BUT) { fin = true; setTimeout(() => { if (!clos) fini(sticker()); }, reduireAnim() ? 50 : 500); }
      }));
      arreterCourant = () => { fin = true; };
    }
    camera();
    return () => { clos = true; arreterCourant(); };
  },

  /* =========== 5. LE GRAND CACARDAGE (doigt + micro) =========== */
  cacardage(zone, stage, fini) {
    let hauteur = 0, fin = false, clos = false, raf = 0, micro = null, base = null, calib = [], tPrec = performance.now(), dernierTap = 0;
    zone.innerHTML = `
      ${consigne(stage.defi.consigneTouch)}
      <div class="ciel-oie">
        <div class="nuage n1"></div><div class="nuage n2"></div><div class="nuage n3"></div>
        <div class="mare"></div>
        <div class="oie" style="--h:0">${Art.oie()}</div>
        <div class="altimetre" aria-hidden="true"><i></i></div>
      </div>
      <div class="commande">
        <button class="btn-couac" type="button">Couac !${Demo.html("tape")}</button>
        <p class="note-micro">Micro : le son reste dans le téléphone.</p>
      </div>`;
    Demo.brancher(zone);
    const oieEl = $(".oie", zone), alti = $(".altimetre i", zone), ciel = $(".ciel-oie", zone), b = $(".btn-couac", zone);

    function regler(h) {
      hauteur = Math.max(0, Math.min(100, h));
      oieEl.style.setProperty("--h", (hauteur / 100).toFixed(3));
      alti.style.transform = `scaleY(${hauteur / 100})`;
      if (hauteur >= 100 && !fin) decollage();
    }
    function fermerMicro() { if (micro) { micro.couper(); micro.stream.getTracks().forEach(t => t.stop()); micro = null; } }

    Capteurs.micro().then(r => {
      if (!r.ok) { const n = $(".note-micro", zone); if (n) n.remove(); return; }
      if (fin || clos) { r.couper(); r.stream.getTracks().forEach(t => t.stop()); return; }
      micro = r; ciel.classList.add("ecoute");
      $(".consigne", zone).textContent = stage.defi.consigne;
    });
    function boucle(t) {
      if (fin) return;
      const dt = Math.min(0.1, Math.max(0, t - tPrec) / 1000); tPrec = t;
      let force = 0;
      if (micro && t - dernierTap > 400) { // le « couac » du téléphone reste hors mesure
        const niv = micro.niveau();
        if (base === null) { calib.push(niv); if (calib.length > 20) base = Math.min(0.03, calib.sort((x, y) => x - y)[10]); }
        force = Math.max(0, niv - Math.max(0.012, (base || 0.01) * 1.8));
      }
      if (force > 0) { oieEl.classList.add("bat"); regler(hauteur + Math.min(45, 20 + force * 160) * dt); }
      else if (t - dernierTap > 400) { oieEl.classList.remove("bat"); if (hauteur > 0) regler(hauteur - 3 * dt); }
      if (!fin) raf = requestAnimationFrame(boucle);
    }
    raf = requestAnimationFrame(boucle);
    b.addEventListener("pointerdown", e => {
      e.preventDefault();
      if (fin) return;
      dernierTap = performance.now();
      Sons.jouer("couac"); Sons.vibrer(20);
      rejouerClasse(b, "pouet"); oieEl.classList.add("bat");
      regler(hauteur + 9);
    });
    async function decollage() {
      fin = true; cancelAnimationFrame(raf); fermerMicro();
      oieEl.classList.add("envol", "bat"); b.disabled = true;
      Sons.jouer("fanfare"); Sons.vibrer([40, 50, 40, 50, 80]);
      $(".consigne", zone).textContent = stage.defi.bravo;
      await attendre(reduireAnim() ? 300 : 1200);
      if (!clos) fini(rangerSticker(stage, "🪿", "Décollage !", "#58b6e8", "#2468b4", "Le grand cacardage"));
    }
    return () => { clos = fin = true; cancelAnimationFrame(raf); fermerMicro(); };
  },

  /* =========== 6. SECOUE LE SEAU (doigt + accéléromètre) + TRI =========== */
  seau(zone, stage, fini) {
    let plein = 0, fin = false, clos = false, capteur = null, prec = null, dernierBrin = 0;
    zone.innerHTML = `
      ${consigne(stage.defi.consigneTouch)}
      <button class="scene-seau" type="button" aria-label="Le seau : tapote ou secoue">
        <span class="seau">${Art.seau()}${Demo.html("tape")}</span>
        <span class="pluie-foin" aria-hidden="true"></span>
        <span class="troupeau" aria-hidden="true">${Art.chevre()}${Art.chevre()}</span>
        <span class="jauge-seau" aria-hidden="true"><i></i></span>
      </button>`;
    Demo.brancher(zone);
    const jauge = $(".jauge-seau i", zone), pluie = $(".pluie-foin", zone), seauEl = $(".seau", zone);
    function remplir(n) {
      if (fin) return;
      plein = Math.min(100, plein + n);
      jauge.style.transform = `scaleX(${plein / 100})`;
      rejouerClasse(seauEl, "secoue");
      const t = performance.now();
      if (!reduireAnim() && t - dernierBrin > 110) {
        dernierBrin = t;
        const b = document.createElement("i");
        b.style.left = 34 + Math.random() * 32 + "%"; b.style.setProperty("--r", Math.random() * 360 + "deg");
        pluie.appendChild(b); setTimeout(() => b.remove(), 900);
      }
      if (plein >= 100) { fin = true; arreterCapteur(); Sons.jouer("bonne"); Sons.vibrer([30, 40, 30]); setTimeout(() => { if (!clos) tri(); }, reduireAnim() ? 150 : 700); }
    }
    function arreterCapteur() { if (capteur) { capteur.arreter(); capteur = null; } }

    let appui = null; // dernier toucher sur le seau
    $(".scene-seau", zone).addEventListener("click", e => { appui = { x: e.clientX, y: e.clientY }; Sons.jouer("tchak"); Sons.vibrer(15); remplir(12); });
    Capteurs.mouvement(a => {
      const v = [a.x || 0, a.y || 0, a.z || 0];
      if (prec) {
        const d = Math.abs(v[0] - prec[0]) + Math.abs(v[1] - prec[1]) + Math.abs(v[2] - prec[2]);
        if (d > 6) { remplir(Math.min(5, d / 6)); if (d > 14) Sons.jouer("tchak"); }
      }
      prec = v;
    }).then(r => {
      if (!r.ok) return;
      if (fin || clos) { r.arreter(); return; }
      capteur = r;
      $(".consigne", zone).textContent = stage.defi.consigne;
      const d = $(".demo", zone);
      if (d && !d.classList.contains("vue")) d.outerHTML = Demo.html("secoue");
    });

    // Le tri : un aliment à la fois, un seul toucher sur son camp
    function tri() {
      const ALIMENTS = melanger([
        { e: "🌿", n: "Herbe", ok: true }, { e: "🌾", n: "Foin", ok: true }, { e: "🍃", n: "Feuilles", ok: true },
        { e: "🍬", n: "Bonbon", ok: false }, { e: "🍟", n: "Frites", ok: false }, { e: "🍭", n: "Sucette", ok: false }
      ]);
      let k = 0, occupe = false;
      zone.innerHTML = `
        ${consigne(stage.defi.tri)}
        <div class="tri-scene">
          <div class="tri-points" aria-hidden="true">${ALIMENTS.map(() => "<i></i>").join("")}</div>
          <div class="aliment" aria-live="polite"></div>
        </div>
        <div class="tri-cibles">
          <button class="tri-cible chevres" data-ok="1" type="button">${Art.chevre()}<b>Chèvres</b></button>
          <button class="tri-cible humains" data-ok="0" type="button">${Art.panier()}<b>Humains</b></button>
        </div>`;
      const al = $(".aliment", zone);
      const montrer = () => { const a = ALIMENTS[k]; al.dataset.ok = a.ok ? "1" : "0"; al.innerHTML = `<span>${a.e}</span><small>${a.n}</small>`; al.className = "aliment"; void al.offsetWidth; al.classList.add("arrive"); occupe = false; };
      montrer();
      // Les derniers tapotements du seau, au même endroit, ne comptent pas pour le tri
      const debut = performance.now();
      $$(".tri-cible", zone).forEach(c => c.addEventListener("click", e => {
        if (occupe) return;
        if (appui && e.isTrusted && performance.now() - debut < 700 && Math.hypot(e.clientX - appui.x, e.clientY - appui.y) < 60) return;
        const a = ALIMENTS[k];
        if ((c.dataset.ok === "1") !== a.ok) {
          Sons.jouer("faux"); Sons.vibrer(50); al.classList.remove("arrive"); rejouerClasse(al, "hop");
          $$(".tri-cible", zone).forEach(x => x.classList.toggle("guide", x !== c));
          return;
        }
        occupe = true;
        $$(".tri-cible", zone).forEach(x => x.classList.remove("guide"));
        al.className = "aliment " + (a.ok ? "va-gauche" : "va-droite");
        rejouerClasse(c, "miam");
        Sons.jouer("pop"); Sons.vibrer(15);
        $$(".tri-points i", zone)[k].classList.add("ok"); k++;
        setTimeout(() => { if (clos) return; if (k < ALIMENTS.length) montrer(); else gagne(); }, reduireAnim() ? 60 : 340);
      }));
    }
    async function gagne() {
      Sons.jouer("fanfare"); Sons.vibrer([40, 50, 80]);
      $(".consigne", zone).textContent = stage.defi.bravo;
      await attendre(reduireAnim() ? 200 : 700);
      if (!clos) fini(rangerSticker(stage, "🐐", "Miam !", "#9bd36a", "#4e8f2e", "Le repas des chèvres"));
    }
    return () => { clos = fin = true; arreterCapteur(); };
  },

  /* =========== 7. CHASSE AU VERT (caméra, couleur au centre) =========== */
  chasseVert(zone, stage, fini) {
    let arreterCourant = () => {}, clos = false;
    const legende = "Mon trésor tout vert";
    const sticker = () => rangerSticker(stage, "🦎", "Tout vert !", "#7bd389", "#1f7a4d", legende);
    // Teinte (0-360), saturation et luminosité (0-1) d'une couleur RVB
    function tsl(r, g, b) {
      r /= 255; g /= 255; b /= 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
      let h = 0;
      if (d) h = max === r ? 60 * (((g - b) / d) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
      return { h: (h + 360) % 360, s: max ? d / max : 0, v: max };
    }
    const estVert = c => c.h >= 65 && c.h <= 175 && c.s >= 0.16 && c.v >= 0.14;

    function camera() {
      let minuteur = 0, jauge = 0, fait = false;
      zone.innerHTML = `
        ${consigne(stage.defi.consigne)}
        <div class="viseur viseur-vert">
          <video playsinline muted autoplay></video>
          <div class="cible-vert" aria-hidden="true"><i></i></div>
          <div class="viseur-flash" aria-hidden="true"></div>
          <p class="viseur-attente">J'ouvre l'œil…</p>
        </div>
        <div class="jauge-vert" aria-hidden="true"><i></i></div>
        <div class="commande">${boutonSecours}</div>`;
      const video = $("video", zone), cible = $(".cible-vert", zone), jaugeEl = $(".jauge-vert i", zone), etat = $(".consigne", zone);
      const cv = document.createElement("canvas"); cv.width = cv.height = 24;
      const g = cv.getContext("2d", { willReadFrequently: true });
      const stop = brancherCamera(zone, video, {
        surPret: () => { minuteur = setInterval(mesurer, 200); }, // 5 mesures par seconde : léger pour le téléphone
        surRepli: () => { oublier(); repli(); }
      });
      const oublier = brancherSecours(zone, () => { arreterCourant(); repli(); });
      function mesurer() {
        if (fait || !video.videoWidth) return;
        const w = video.videoWidth, h = video.videoHeight, c = Math.min(w, h) * 0.18;
        try { g.drawImage(video, (w - c) / 2, (h - c) / 2, c, c, 0, 0, 24, 24); } catch (e) { return; }
        const d = g.getImageData(0, 0, 24, 24).data;
        let r = 0, gg = 0, b = 0;
        for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
        const n = d.length / 4; r /= n; gg /= n; b /= n;
        cible.style.setProperty("--couleur", `rgb(${r | 0},${gg | 0},${b | 0})`);
        const ok = estVert(tsl(r, gg, b));
        cible.classList.toggle("vert", ok);
        jauge = Math.max(0, Math.min(100, jauge + (ok ? 14 : -3)));
        jaugeEl.style.transform = `scaleX(${jauge / 100})`;
        const t = ok ? "Oh, du vert ! Garde-le dans le rond…" : stage.defi.consigne;
        if (etat.textContent !== t) etat.textContent = t;
        if (ok) Sons.vibrer(8);
        if (jauge >= 100) reussi();
      }
      function reussi() {
        if (fait) return; fait = true;
        clearInterval(minuteur); oublier();
        const img = vignetteZoom(video, 1);
        Sons.jouer("declic"); Sons.vibrer(30);
        $(".viseur-flash", zone).classList.add("go");
        stop();
        setTimeout(() => {
          if (clos) return;
          if (!img) { fini(sticker()); return; }
          arreterCourant = apercuPolaroid(zone, img, legende, { recommencer: camera, ranger: () => { Store.collerVignette(stage.id, img, legende); fini(img); } });
        }, reduireAnim() ? 50 : 400);
      }
      arreterCourant = () => { fait = true; clearInterval(minuteur); oublier(); stop(); };
    }

    // Au toucher : 3 bébés iguanes camouflés dans le feuillage
    function repli() {
      if (clos) return;
      const feuilles = Array.from({ length: 22 }, (_, i) => `<span class="feuille-deco" style="left:${(i * 37) % 96}%;top:${(i * 53) % 94}%;--r:${(i * 47) % 360}deg;--t:${70 + (i * 29) % 60}px">${Art.feuille(i)}</span>`).join("");
      const places = [[50, 44], ...melanger([[22, 22], [76, 24], [24, 68], [76, 70]]).slice(0, 2)];
      zone.innerHTML = `
        ${consigne(stage.defi.consigneTouch)}
        <div class="feuillage" role="application" aria-label="Le feuillage de l'iguane">
          ${feuilles}
          ${places.map(([x, y], i) => `<button type="button" class="bebe-iguane" style="left:${x}%;top:${y}%;--d:${i * .7}s" aria-label="Un bébé iguane">${Art.iguane()}${i ? "" : Demo.html("tape")}</button>`).join("")}
          <div class="compteur-bulle"><b>0</b> / 3</div>
        </div>`;
      Demo.brancher(zone);
      let trouves = 0, fin = false;
      $$(".bebe-iguane", zone).forEach(b => b.addEventListener("click", () => {
        if (fin || b.classList.contains("trouve")) return;
        b.classList.add("trouve"); trouves++;
        $(".compteur-bulle b", zone).textContent = trouves;
        Sons.jouer("pop"); Sons.vibrer(20);
        if (trouves >= 3) { fin = true; setTimeout(() => { if (!clos) fini(sticker()); }, reduireAnim() ? 50 : 500); }
      }));
      arreterCourant = () => { fin = true; };
    }
    camera();
    return () => { clos = true; arreterCourant(); };
  }
};
