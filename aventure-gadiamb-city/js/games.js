/* ============================================================
   GAMES.JS — Défis de terrain de l'aventure v2.
   Le téléphone guide, le parc fait le reste : l'enfant lit un vrai panneau, frotte une vraie feuille,
   compte de vrais animaux, photographie un vrai poney, fait un vœu devant la vraie fontaine.
   Games.mount(cfg, hote, { say(texte), onWin(res), planteQR }) → { resoudre(), arreter() }
   Types : panneaux · ile · ferme · photo · voeu
   Chaque défi à capteur propose « Passer ce défi en mode simple » (au doigt, tous téléphones).
   ============================================================ */
(function () {
  "use strict";
  const S = () => (window.Audio2 && Audio2.Sfx) || {};
  const son = n => { try { const f = S()[n]; if (f) f(); } catch (e) { /* silence */ } };
  const vibre = p => { try { if (window.Audio2) Audio2.vibre(p); } catch (e) { /* suite */ } };
  const NS = "http://www.w3.org/2000/svg";
  const $ = (s, r) => r.querySelector(s), $$ = (s, r) => Array.from(r.querySelectorAll(s));
  const etoiles = e => e === 0 ? 3 : e <= 2 ? 2 : 1;
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "");
  const melange = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const dire = t => { try { if (window.Capteurs) Capteurs.dire(t); } catch (e) { /* suite */ } };
  function barre(titre, n) { return '<div class="jeu-barre"><span>' + titre + '</span><span class="pastilles">' + Array.from({ length: n }, () => "<i></i>").join("") + '</span></div>'; }
  function pastille(hote, k) { $$(".pastilles i", hote).forEach((p, i) => p.classList.toggle("on", i < k)); }
  function fin(opts, erreurs, delai) { setTimeout(() => opts.onWin({ etoiles: etoiles(erreurs), erreurs }), delai || 1100); }
  const lienSimple = '<button class="lien-simple" data-simple type="button">✋ Passer ce défi en mode simple</button>';
  function noteCapteur(r) { return r === "refus" ? "Le téléphone garde son capteur fermé : on continue au doigt, c'est tout aussi rigolo !" : "On continue au doigt, c'est tout aussi rigolo !"; }

  /* ======================= 1. LA CHASSE AUX PANNEAUX (jardin) =======================
     L'enfant lit le nom écrit sur un VRAI panneau du jardin et le tape (ou scanne le QR du panneau,
     qui ouvre ?station=<plante>). Puis il frotte une vraie feuille et choisit ce qu'il sent. */
  function panneaux(cfg, hote, opts) {
    const P = cfg.plantes; let erreurs = 0, finie = false, essais = 0, actuelle = null;
    const trouvees = new Set(Object.keys((window.Store && Store.carnet().plantes) || {}).filter(id => P.some(p => p.id === id)));
    hote.innerHTML = '<div class="jeu jeu-panneaux">' + barre("🌿 La chasse aux panneaux", P.length) + '<div class="pn-corps"></div></div>';
    const corps = $(".pn-corps", hote);
    const restantes = () => P.filter(p => !trouvees.has(p.id));

    function liste() {
      actuelle = null; essais = 0; pastille(hote, trouvees.size);
      if (!restantes().length) return gagne();
      corps.innerHTML =
        '<div class="pn-indices">' + P.map((p, i) => {
          const ok = trouvees.has(p.id);
          return '<div class="pn-indice' + (ok ? " ok" : "") + '"><span class="pn-num">' + (ok ? "✓" : i + 1) + '</span><p>' + (ok ? "<b>" + p.affiche + "</b> trouvée !" : p.indice) + '</p></div>';
        }).join("") + '</div>' +
        '<form class="pn-saisie" autocomplete="off"><label for="pn-nom">🪧 Le nom écrit en gros sur le panneau :</label>' +
        '<div class="pn-ligne"><input id="pn-nom" name="nom" inputmode="text" autocapitalize="characters" spellcheck="false" placeholder="Ex. : MOUROUM" maxlength="24"><button class="btn" type="submit">Valider</button></div></form>' +
        '<p class="pn-astuce">📷 Le QR code du panneau marche aussi : il ouvre directement la bonne plante.</p>' +
        '<div class="pn-aide"></div>';
      const f = $(".pn-saisie", corps), inp = $("#pn-nom", corps);
      f.addEventListener("submit", e => { e.preventDefault(); essai(inp.value); });
      opts.say(cfg.msgDebut);
    }
    function aide() {
      const noms = melange(restantes().map(p => p.affiche).concat(...restantes().map(p => p.leurres)));
      $(".pn-aide", corps).innerHTML = '<p class="pn-aide-t">Coup de pouce : touche le nom que tu lis sur le panneau.</p><div class="pn-choix">' + noms.map(n => '<button class="pn-nomb" type="button" data-n="' + n + '">' + n + '</button>').join("") + '</div>';
      $$(".pn-nomb", corps).forEach(b => b.addEventListener("click", () => essai(b.dataset.n, b)));
    }
    function essai(val, bouton) {
      if (finie) return; const v = norm(val); if (!v) { opts.say("Écris le nom lu sur le panneau 🪧"); return; }
      const p = restantes().find(x => x.noms.some(n => norm(n) === v) || norm(x.affiche) === v);
      if (!p) {
        erreurs++; essais++; son("ko"); vibre(60); opts.say(cfg.msgNomKo);
        if (bouton) { bouton.classList.add("non"); bouton.disabled = true; }
        else { const i = $("#pn-nom", corps); if (i) { i.classList.remove("secoue"); void i.offsetWidth; i.classList.add("secoue"); } }
        if (essais >= 1 && !$(".pn-choix", corps)) aide();
        return;
      }
      son("ok"); vibre(30); sens(p, true);
    }
    function sens(p, viaNom) {
      actuelle = p; const s = p.sens;
      corps.innerHTML = '<div class="pn-plaque"><span>🪧</span><b>' + p.affiche + '</b></div>' +
        '<div class="pn-sens"><div class="pn-sens-ico" aria-hidden="true">' + (s.emoji === "👃" ? '<span class="doigts">🤏</span><span class="nez">👃</span>' : '<span class="nez">🔍</span>') + '</div>' +
        '<p class="pn-consigne">' + s.consigne + '</p>' +
        '<div class="pn-reps">' + melange(s.choix).map(c => '<button class="rep" type="button" data-ok="' + (c[2] ? 1 : 0) + '"><span aria-hidden="true">' + c[0] + '</span>' + c[1] + '</button>').join("") + '</div></div>';
      opts.say((viaNom ? cfg.msgNomOk + " " : "") + (s.emoji === "👃" ? "Frotte, sens… puis choisis !" : "Observe bien, puis choisis !"));
      dire(s.consigne);
      $$(".rep", corps).forEach(b => b.addEventListener("click", () => {
        if (b.dataset.ok === "1") {
          b.classList.add("bon"); son("ramasse"); vibre([30, 40, 30]);
          trouvees.add(p.id); if (window.Store) Store.plante(p.id); pastille(hote, trouvees.size);
          opts.say("✅ " + s.ok); dire(s.ok);
          $$(".rep", corps).forEach(x => { x.disabled = true; });
          const suite = document.createElement("button"); suite.className = "btn grand pn-suite"; suite.type = "button";
          suite.textContent = restantes().length ? "🔎 Plante suivante" : "🌟 J'ai trouvé les 3 plantes !";
          suite.addEventListener("click", () => { son("page"); liste(); }); corps.appendChild(suite);
        } else { erreurs++; son("ko"); b.classList.add("non"); b.disabled = true; opts.say(s.ko); }
      }));
    }
    function gagne() {
      finie = true; corps.innerHTML = '<div class="pn-bravo">🌿🌹🎊</div>'; opts.say(cfg.msgGagne); son("indice"); fin(opts, erreurs, 1300);
    }
    // QR d'un panneau scanné : on saute la saisie du nom pour cette plante
    const qr = opts.planteQR && P.find(p => p.id === opts.planteQR && !trouvees.has(p.id));
    if (qr) sens(qr, false); else liste();
    return {
      resoudre() {
        const go = () => {
          if (finie) return;
          if (actuelle) { const b = corps.querySelector('.rep[data-ok="1"]:not([disabled])'); if (b) b.click(); else { const n = corps.querySelector(".pn-suite"); if (n) n.click(); } }
          else { const p = restantes()[0]; if (p) essai(p.affiche); }
          setTimeout(go, 650);
        }; go();
      }, arreter() { }
    };
  }

  /* ======================= 2. OÙ EST-CE SUR L'ÎLE ? (maquette 1/2000) =======================
     L'enfant place le lieu sur l'écran (avec des indices de direction), puis le retrouve sur la VRAIE maquette. */
  function ile(cfg, hote, opts) {
    const L = cfg.lieux; let k = 0, erreurs = 0, finie = false, attenteMaquette = false;
    hote.innerHTML = '<div class="jeu jeu-ile">' + barre("🗺️ La Réunion miniature", L.length) + '<div class="ile-q" aria-live="polite"></div>' +
      '<svg viewBox="0 0 360 340" class="ile-svg" role="img" aria-label="La Réunion : touche l\'île à l\'endroit du lieu">' + cfg.fond + '<g class="ile-marques"></g></svg><div class="ile-bas"></div></div>';
    const svg = $("svg", hote), qz = $(".ile-q", hote), bas = $(".ile-bas", hote), marques = $(".ile-marques", hote);
    function pose() { attenteMaquette = false; bas.innerHTML = ""; qz.innerHTML = '<span class="ile-n">' + (k + 1) + ' / ' + L.length + '</span> ' + L[k].q; dire(L[k].q); }
    function pt(e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 }; }
    function marque(x, y, cl, nom) {
      const g = document.createElementNS(NS, "g"); g.setAttribute("class", "ile-m " + cl); g.setAttribute("transform", "translate(" + x + " " + y + ")");
      g.innerHTML = cl === "ok" ? '<circle r="15" class="pt"/><text y="5" text-anchor="middle" class="coche">✓</text><text y="-22" text-anchor="middle" class="ile-nom">' + nom + '</text>' : '<circle r="9" class="pt"/>';
      marques.appendChild(g); if (cl !== "ok") setTimeout(() => g.remove(), 1100);
    }
    function touche(x, y) {
      if (finie || attenteMaquette) return; const c = L[k], dx = x - c.x, dy = y - c.y, d = Math.hypot(dx, dy);
      if (d <= 42) {
        son("ok"); vibre(30); marque(c.x, c.y, "ok", c.nom); k++; pastille(hote, k); attenteMaquette = true;
        opts.say("✅ " + c.ok);
        qz.innerHTML = '<span class="ile-n">👣 Sur la vraie maquette</span> ' + c.maquette; dire(c.maquette);
        bas.innerHTML = '<button class="btn grand" type="button" data-vu>✅ Je l\'ai trouvé sur la maquette !</button>';
        $("[data-vu]", bas).addEventListener("click", () => { son("ramasse"); if (k === L.length) gagne(); else pose(); });
        return;
      }
      erreurs++; son("ko"); marque(x, y, "non");
      const dir = Math.abs(dy) > Math.abs(dx) ? (dy > 0 ? "plus au nord (vers le haut)" : "plus au sud (vers le bas)") : (dx > 0 ? "plus à l'ouest (vers la gauche)" : "plus à l'est (vers la droite)");
      opts.say("Presque ! Cherche " + dir + " 🧭");
    }
    function gagne() { finie = true; bas.innerHTML = ""; qz.innerHTML = "🎉 Les 3 lieux sont retrouvés sur la vraie maquette !"; opts.say(cfg.msgGagne); fin(opts, erreurs, 1200); }
    svg.addEventListener("click", e => { const p = pt(e); touche(p.x, p.y); });
    pose(); opts.say(cfg.msgDebut);
    return {
      resoudre() { const go = () => { if (finie) return; if (attenteMaquette) { const b = $("[data-vu]", bas); if (b) b.click(); } else touche(L[k].x, L[k].y); setTimeout(go, 700); }; go(); },
      arreter() { }
    };
  }

  /* ======================= 3. COMPTE LES ANIMAUX (ferme) =======================
     Compter pour de vrai, observer, puis 3 bonds de cabri (accéléromètre, ou mode simple au doigt). */
  function ferme(cfg, hote, opts) {
    let erreurs = 0, finie = false, phase = "compte", qi = 0, bonds = 0, capteur = null, dernier = 0;
    const N = cfg.sauts || 3, total = 1 + cfg.questions.length + 1;
    const cpt = {}; cfg.comptes.forEach(c => { cpt[c[1]] = 0; });
    hote.innerHTML = '<div class="jeu jeu-ferme">' + barre("🐐 Compte les animaux", total) + '<div class="fm-corps"></div></div>';
    const corps = $(".fm-corps", hote);

    function comptage() {
      phase = "compte";
      corps.innerHTML = '<p class="fm-consigne">Depuis la barrière, compte chaque famille d\'animaux. Touche ➕ pour chaque animal que tu vois.</p>' +
        cfg.comptes.map(c => '<div class="fm-ligne" data-k="' + c[1] + '"><span class="fm-ani" aria-hidden="true">' + c[0] + '</span><b>' + c[2] + '</b>' +
          '<button class="fm-b" type="button" data-d="-1" aria-label="Un de moins">−</button><output aria-live="polite">0</output><button class="fm-b plus" type="button" data-d="1" aria-label="Un de plus">+</button></div>').join("") +
        '<button class="btn grand" type="button" data-note>📒 Je note mes nombres</button>';
      $$(".fm-b", corps).forEach(b => b.addEventListener("click", () => {
        const l = b.closest(".fm-ligne"), k = l.dataset.k; cpt[k] = Math.max(0, Math.min(99, cpt[k] + Number(b.dataset.d)));
        $("output", l).textContent = cpt[k]; son(b.dataset.d === "1" ? "ramasse" : "doux");
        const a = $(".fm-ani", l); a.classList.remove("hop"); void a.offsetWidth; a.classList.add("hop");
      }));
      $("[data-note]", corps).addEventListener("click", () => {
        const somme = Object.values(cpt).reduce((a, b) => a + b, 0);
        if (!somme) { opts.say("Regarde bien dans l'enclos : compte au moins un animal ➕"); son("ko"); return; }
        if (window.Store) Store.note("comptes", Object.assign({}, cpt));
        son("ok"); pastille(hote, 1); opts.say("📒 Noté dans ton carnet : " + cfg.comptes.map(c => cpt[c[1]] + " " + c[0]).join(" · ")); question();
      });
      opts.say("Compte pour de vrai : tes nombres iront dans ton carnet 📒"); dire("Compte les cabris, les poules et les lapins.");
    }
    function question() {
      phase = "question"; const q = cfg.questions[qi];
      corps.innerHTML = '<p class="fm-q"><span class="ile-n">👀 ' + (qi + 1) + ' / ' + cfg.questions.length + '</span> ' + q.q + '</p><div class="pn-reps">' +
        q.choix.map(c => '<button class="rep" type="button" data-v="' + c + '">' + c + '</button>').join("") + '</div>';
      dire(q.q);
      $$(".rep", corps).forEach(b => b.addEventListener("click", () => {
        if (b.dataset.v === q.bonne) {
          b.classList.add("bon"); son("ok"); opts.say("✅ " + q.ok); $$(".rep", corps).forEach(x => { x.disabled = true; });
          qi++; pastille(hote, 1 + qi); setTimeout(() => { if (qi < cfg.questions.length) question(); else sauts(); }, 1500);
        } else { erreurs++; son("ko"); b.classList.add("non"); b.disabled = true; opts.say(q.ko); }
      }));
    }
    function sauts() {
      phase = "sauts"; bonds = 0;
      corps.innerHTML = '<div class="fm-cabri" aria-hidden="true">🐐</div><p class="fm-consigne">Dernier défi : saute <b>' + N + ' fois</b> comme un cabri, le téléphone bien tenu dans ta main (ou dans celle de ton parent) !</p>' +
        '<div class="fm-bonds" aria-live="polite">' + Array.from({ length: N }, () => "<i>🐾</i>").join("") + '</div>' +
        '<div class="fm-cmd"><button class="btn grand" type="button" data-capteur>🤸 Activer le compteur de bonds</button>' + lienSimple + '</div>';
      $("[data-capteur]", corps).addEventListener("click", activer);
      $("[data-simple]", corps).addEventListener("click", () => simple("choix"));
      opts.say("Le téléphone compte tes bonds de cabri 🐐"); dire("Saute trois fois comme un cabri !");
    }
    function bond() {
      if (finie || phase !== "sauts") return; bonds++; son("ramasse"); vibre(40);
      $$(".fm-bonds i", corps).forEach((x, i) => x.classList.toggle("on", i < bonds));
      const c = $(".fm-cabri", corps); if (c) { c.classList.remove("saut"); void c.offsetWidth; c.classList.add("saut"); }
      opts.say(bonds < N ? "Bond n°" + bonds + " ! Encore " + (N - bonds) + " 🐐" : "Bêêê ! Bonds de champion !");
      if (bonds >= N) { finie = true; if (capteur) capteur.arreter(); pastille(hote, total); opts.say(cfg.msgGagne); fin(opts, erreurs, 1400); }
    }
    async function activer() {
      const b = $("[data-capteur]", corps); b.disabled = true; b.textContent = "🤸 Le compteur s'allume…";
      const r = await Capteurs.mouvement(a => {
        const g = Math.hypot(a.x || 0, a.y || 0, a.z || 0), t = performance.now();
        if (g > 19 && t - dernier > 450) { dernier = t; bond(); }
      });
      if (finie) { if (r.ok) r.arreter(); return; }
      if (!r.ok) { simple(r.raison); return; }
      capteur = r; b.textContent = "🤸 C'est parti : saute !"; opts.say("Le compteur écoute tes bonds. Hop !");
    }
    function simple(raison) {
      if (capteur) { capteur.arreter(); capteur = null; }
      $(".fm-cmd", corps).innerHTML = (raison !== "choix" ? '<p class="note-simple">' + noteCapteur(raison) + '</p>' : "") +
        '<p class="fm-consigne">Saute, puis touche le gros bouton à chaque bond !</p><button class="btn-rond" type="button" data-bond>🐐 Bond !</button>';
      $("[data-bond]", corps).addEventListener("click", bond);
    }
    comptage();
    return {
      resoudre() {
        const go = () => {
          if (finie) return;
          if (phase === "compte") { cfg.comptes.forEach((c, i) => { for (let n = 0; n < [3, 5, 2][i % 3]; n++) corps.querySelector('.fm-ligne[data-k="' + c[1] + '"] .plus').click(); }); $("[data-note]", corps).click(); }
          else if (phase === "question") { const b = corps.querySelector('.rep[data-v="' + cfg.questions[qi].bonne + '"]:not([disabled])'); if (b) b.click(); }
          else if (phase === "sauts") bond();
          setTimeout(go, 1600);
        }; go();
      },
      arreter() { if (capteur) capteur.arreter(); }
    };
  }

  /* ======================= 4. LE PONEY PORTE-BONHEUR (centre équestre) =======================
     Vraie photo avec la caméra (gardée sur le téléphone) ou mode simple, puis le pays de chaque cheval. */
  function photo(cfg, hote, opts) {
    let erreurs = 0, finie = false, phase = "photo", cam = null, ri = 0;
    const R = cfg.races, total = 1 + R.length, pays = R.map(r => r[1]);
    hote.innerHTML = '<div class="jeu jeu-photo">' + barre("📸 Le poney porte-bonheur", total) + '<div class="ph-corps"></div></div>';
    const corps = $(".ph-corps", hote);
    function accueil() {
      phase = "photo";
      corps.innerHTML = '<div class="ph-cadre vide"><div class="ph-rond" aria-hidden="true"></div><span class="ph-ico" aria-hidden="true">🐴</span></div>' +
        '<p class="fm-consigne">' + cfg.consigne + '</p><div class="ph-cmd"><button class="btn grand" type="button" data-cam>📸 Ouvrir l\'appareil photo</button>' + lienSimple + '</div>' +
        '<p class="pn-astuce">La photo reste dans ton téléphone, rangée dans ton carnet.</p>';
      $("[data-cam]", corps).addEventListener("click", ouvrir); $("[data-simple]", corps).addEventListener("click", () => simple("choix"));
      opts.say("Approche-toi de la barrière, tout doucement 🐴"); dire(cfg.consigne);
    }
    async function ouvrir() {
      const b = $("[data-cam]", corps); b.disabled = true; b.textContent = "📸 L'appareil s'ouvre…";
      const r = await Capteurs.camera("environment");
      if (finie || phase !== "photo") { if (r.ok) r.stream.getTracks().forEach(t => t.stop()); return; }
      if (!r.ok) { simple(r.raison); return; }
      cam = r.stream;
      corps.innerHTML = '<div class="ph-cadre"><video playsinline muted autoplay></video><div class="ph-rond" aria-hidden="true"></div><span class="ph-etoile" aria-hidden="true">⭐</span></div>' +
        '<div class="ph-cmd"><button class="btn-declencheur" type="button" data-clic aria-label="Prendre la photo"></button>' + lienSimple + '</div>';
      const v = $("video", corps); v.srcObject = cam; try { await v.play(); } catch (e) { /* lecture auto */ }
      $("[data-clic]", corps).addEventListener("click", () => {
        const img = Capteurs.vignette(v, 480, .8); if (!img) { opts.say("L'image arrive… réessaie dans une seconde 📸"); return; }
        son("crac"); vibre(30); couper(); apercu(img);
      });
      $("[data-simple]", corps).addEventListener("click", () => { couper(); simple("choix"); });
      opts.say("Cadre le poney dans le rond doré, puis clic ! 📸");
    }
    function couper() { if (cam) { cam.getTracks().forEach(t => t.stop()); cam = null; } }
    function apercu(img) {
      corps.innerHTML = '<div class="ph-cadre polaroid"><img alt="Ma photo du poney porte-bonheur" src="' + img + '"><span class="ph-etoile on" aria-hidden="true">⭐</span></div>' +
        '<div class="pile"><button class="btn grand" type="button" data-garde>💜 Je garde cette photo</button><button class="btn sec" type="button" data-refait>↺ Reprendre une photo</button></div>';
      $("[data-garde]", corps).addEventListener("click", () => garder(img));
      $("[data-refait]", corps).addEventListener("click", accueil);
    }
    function simple(raison) {
      couper(); phase = "photo";
      corps.innerHTML = (raison !== "choix" ? '<p class="note-simple">' + noteCapteur(raison) + '</p>' : "") +
        '<p class="fm-consigne">Regarde bien un poney ou un cheval depuis la barrière. De quelle couleur est sa robe ?</p>' +
        '<div class="pn-reps grille2">' + cfg.robes.map(r => '<button class="rep" type="button" data-robe="' + r[1] + '"><span aria-hidden="true">' + r[0] + '</span>' + r[1] + '</button>').join("") + '</div>';
      $$("[data-robe]", corps).forEach(b => b.addEventListener("click", () => { if (window.Store) Store.note("robe", b.dataset.robe); son("ok"); garder(null, b.dataset.robe); }));
      opts.say("Observe sa robe : c'est le nom de la couleur d'un cheval 🐴");
    }
    function garder(img, robe) {
      if (window.Store) { if (img) Store.note("photo", img); if (robe) Store.note("robe", robe); }
      pastille(hote, 1); son("ramasse"); opts.say(img ? "📒 Ta photo est dans ton carnet !" : "📒 Noté dans ton carnet : un poney à la robe « " + robe + " »."); race();
    }
    function race() {
      phase = "race"; const r = R[ri];
      const q = "D'où vient le cheval <b>" + r[0] + "</b> ?";
      corps.innerHTML = '<p class="fm-q"><span class="ile-n">🌍 ' + (ri + 1) + ' / ' + R.length + '</span> ' + q + '</p><div class="pn-reps grille2">' +
        pays.map(p => '<button class="rep" type="button" data-v="' + p + '"><span aria-hidden="true">' + (cfg.drapeaux[p] || "🌍") + '</span>' + p + '</button>').join("") + '</div>';
      dire(q);
      $$(".rep", corps).forEach(b => b.addEventListener("click", () => {
        if (b.dataset.v === r[1]) {
          b.classList.add("bon"); son("ok"); opts.say("✅ Le " + r[0] + " vient de " + r[1].replace(/^(La|Les|Le|L')\s?/, m => m.toLowerCase()) + " !");
          $$(".rep", corps).forEach(x => { x.disabled = true; }); ri++; pastille(hote, 1 + ri);
          setTimeout(() => { if (ri < R.length) race(); else { finie = true; opts.say(cfg.msgGagne); fin(opts, erreurs, 900); } }, 1300);
        } else { erreurs++; son("ko"); b.classList.add("non"); b.disabled = true; opts.say("Essaie un autre pays 🌍"); }
      }));
    }
    accueil();
    return {
      resoudre() {
        const go = () => {
          if (finie) return;
          if (phase === "photo") { const r = corps.querySelector("[data-robe]"); if (r) r.click(); else { const s = corps.querySelector("[data-simple]"); if (s) s.click(); } }
          else { const b = corps.querySelector('.rep[data-v="' + R[ri].bonne + '"]') || Array.from(corps.querySelectorAll(".rep")).find(x => x.dataset.v === R[ri][1] && !x.disabled); if (b) b.click(); }
          setTimeout(go, 1500);
        }; go();
      },
      arreter() { couper(); }
    };
  }

  /* ======================= 5. LE VŒU À LA LICORNE (fontaine) =======================
     Dessin au doigt (gardé sur le téléphone), puis souffle vers la vraie fontaine (micro : niveau seul),
     ou mode simple : garder le doigt sur l'étoile. */
  function voeu(cfg, hote, opts) {
    let finie = false, phase = "dessin", micro = null, raf = 0, force = 0, base = null, calib = [], aDessine = false;
    hote.innerHTML = '<div class="jeu jeu-voeu">' + barre("✨ Le vœu à la licorne", 2) + '<div class="vx-corps"></div></div>';
    const corps = $(".vx-corps", hote);
    function dessin() {
      corps.innerHTML = '<div class="vx-toile"><canvas width="600" height="600" aria-label="Zone de dessin de ton vœu"></canvas><span class="vx-cadre" aria-hidden="true">✨</span></div>' +
        '<div class="vx-couleurs">' + ["#8e5bd6", "#ff6fb1", "#ffb703", "#2fbf71", "#1f7fb0"].map((c, i) => '<button type="button" class="vx-c' + (i ? "" : " on") + '" data-c="' + c + '" style="background:' + c + '" aria-label="Couleur ' + (i + 1) + '"></button>').join("") +
        '<button type="button" class="vx-gomme" data-efface>🧽 Effacer</button></div>' +
        '<button class="btn grand" type="button" data-pret>💫 Mon vœu est prêt</button>';
      const cv = $("canvas", corps), g = cv.getContext("2d"); let coul = "#8e5bd6", tient = false, px = 0, py = 0;
      g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 600, 600); g.lineCap = g.lineJoin = "round"; g.lineWidth = 14;
      const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 600 / r.width, (e.clientY - r.top) * 600 / r.height]; };
      cv.addEventListener("pointerdown", e => { e.preventDefault(); tient = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* suite */ } [px, py] = pos(e); g.fillStyle = coul; g.beginPath(); g.arc(px, py, 7, 0, 7); g.fill(); aDessine = true; });
      cv.addEventListener("pointermove", e => { if (!tient) return; const [x, y] = pos(e); g.strokeStyle = coul; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); px = x; py = y; aDessine = true; });
      ["pointerup", "pointercancel", "pointerleave"].forEach(t => cv.addEventListener(t, () => { tient = false; }));
      $$(".vx-c", corps).forEach(b => b.addEventListener("click", () => { coul = b.dataset.c; $$(".vx-c", corps).forEach(x => x.classList.toggle("on", x === b)); }));
      $("[data-efface]", corps).addEventListener("click", () => { g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 600, 600); aDessine = false; });
      $("[data-pret]", corps).addEventListener("click", () => {
        if (!aDessine) { opts.say("Dessine ou écris quelque chose avec ton doigt ✍️"); son("ko"); return; }
        try { if (window.Store) Store.note("voeu", cv.toDataURL("image/jpeg", .75)); } catch (e) { /* suite */ }
        son("ok"); pastille(hote, 1); souffle();
      });
      opts.say(cfg.msgDessin); dire("Dessine ou écris ton vœu avec ton doigt.");
    }
    function souffle() {
      phase = "souffle";
      corps.innerHTML = '<div class="vx-fontaine"><div class="vx-etoiles" aria-hidden="true">' + Array.from({ length: 5 }, (_, i) => '<i style="--i:' + i + '">⭐</i>').join("") + '</div>' +
        '<div class="vx-jauge" aria-hidden="true"><i></i></div><span class="vx-licorne" aria-hidden="true">🦄</span></div>' +
        '<p class="fm-consigne">' + cfg.msgSouffle + '</p><div class="vx-cmd"><button class="btn grand" type="button" data-micro>🌬️ Allumer le micro magique</button>' +
        '<p class="pn-astuce">Le micro mesure juste la force du souffle, en direct, et tout reste dans le téléphone.</p>' + lienSimple + '</div>';
      $("[data-micro]", corps).addEventListener("click", allumer); $("[data-simple]", corps).addEventListener("click", () => simple("choix"));
      opts.say("Tourne-toi vers la vraie fontaine à la licorne 🦄"); dire("Tourne-toi vers la fontaine, et souffle ton vœu.");
    }
    function regle(v) {
      force = Math.max(0, Math.min(100, v)); const j = $(".vx-jauge i", corps); if (j) j.style.height = force + "%";
      $$(".vx-etoiles i", corps).forEach((x, i) => x.classList.toggle("on", force >= (i + 1) * 20 - 1));
      if (force >= 100 && !finie) envol();
    }
    async function allumer() {
      const b = $("[data-micro]", corps); b.disabled = true; b.textContent = "🌬️ Le micro s'allume…";
      const r = await Capteurs.micro();
      if (finie || phase !== "souffle") { if (r.ok) r.couper(); return; }
      if (!r.ok) { simple(r.raison); return; }
      micro = r; b.textContent = "🌬️ Souffle doucement… plus fort !";
      let tp = performance.now();
      const boucle = t => {
        if (finie || !micro) return; const dt = Math.min(.1, (t - tp) / 1000); tp = t; const n = micro.niveau();
        if (base === null) { calib.push(n); if (calib.length > 20) base = Math.min(.03, calib.slice().sort((a, c) => a - c)[10]); }
        const seuil = Math.max(.015, (base || .01) * 2), f = Math.max(0, n - seuil);
        regle(force + (f > 0 ? Math.min(45, 20 + f * 180) * dt : -5 * dt)); raf = requestAnimationFrame(boucle);
      };
      raf = requestAnimationFrame(boucle);
    }
    function simple(raison) {
      cancelAnimationFrame(raf); if (micro) { micro.couper(); micro = null; }
      $(".vx-cmd", corps).innerHTML = (raison !== "choix" ? '<p class="note-simple">' + noteCapteur(raison) + '</p>' : "") +
        '<p class="fm-consigne">Garde ton doigt appuyé sur l\'étoile et pense très fort à ton vœu…</p><button class="btn-rond" type="button" data-tiens>⭐</button>';
      const b = $("[data-tiens]", corps); let tient = false, tp = 0;
      const boucle = t => { if (finie) return; const dt = Math.min(.1, (t - tp) / 1000); tp = t; regle(force + (tient ? 34 : -8) * dt); raf = requestAnimationFrame(boucle); };
      b.addEventListener("pointerdown", e => { e.preventDefault(); tient = true; b.classList.add("tenu"); son("bulle"); });
      ["pointerup", "pointerleave", "pointercancel"].forEach(t => b.addEventListener(t, () => { tient = false; b.classList.remove("tenu"); }));
      tp = performance.now(); raf = requestAnimationFrame(boucle);
      opts.say("Garde le doigt sur l'étoile ⭐");
    }
    function envol() {
      finie = true; cancelAnimationFrame(raf); if (micro) { micro.couper(); micro = null; }
      const f = $(".vx-fontaine", corps); if (f) f.classList.add("envol"); son("indice"); vibre([40, 50, 40, 50, 80]); pastille(hote, 2);
      $(".vx-cmd", corps).innerHTML = '<p class="fm-consigne gros">✨ Ton vœu s\'envole vers la fontaine !</p>';
      opts.say(cfg.msgGagne); fin(opts, 0, 1900);
    }
    dessin();
    return {
      resoudre() {
        if (phase === "dessin") { const cv = $("canvas", corps), g = cv.getContext("2d"); g.fillStyle = "#ff6fb1"; g.font = "160px serif"; g.fillText("❤", 210, 360); aDessine = true; $("[data-pret]", corps).click(); }
        setTimeout(() => { if (!finie) regle(100); }, 900);
      },
      arreter() { cancelAnimationFrame(raf); if (micro) { micro.couper(); micro = null; } }
    };
  }

  window.Games = { mount(cfg, hote, opts) { return ({ panneaux, ile, ferme, photo, voeu })[cfg.type](cfg, hote, opts); }, norm };
})();
