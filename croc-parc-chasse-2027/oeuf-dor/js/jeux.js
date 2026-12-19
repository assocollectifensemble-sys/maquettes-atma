/* ============================================================
   JEUX.JS — les 8 défis de l'Opération Œuf d'Or
   Chaque défi : Jeux[id](zone, station, ctx) où ctx = {
     chiffre, mot, fini(), mode : "capteur" | "toucher" }
   Chaque défi capteur garde un bouton « Jouer au toucher ».
   Les capteurs sont coupés par couper() à la sortie.
   ============================================================ */

const Jeux = (() => {
  const $ = (sel, el = document) => el.querySelector(sel);
  let boucles = [];
  function boucle(fn, ms) { const t = setInterval(fn, ms); boucles.push(t); return t; }
  let arrets = [];
  // Coupe caméra, micro, secousses ET inclinaison (écouteurs gardés ici)
  function couper() { arrets.forEach(f => { try { f(); } catch (e) {} }); arrets = []; Capteurs.toutArreter(); }
  function arreter() { boucles.forEach(clearInterval); boucles = []; couper(); }
  async function incl(cb) { const r = await Capteurs.inclinaison(cb); if (r.ok && r.arreter) arrets.push(r.arreter); return r; }

  const AFFICHES = {
    croco: "assets/visuels/A2-crocodile-pop.webp",
    paon: "assets/visuels/A2-paon-pop.webp",
    iguane: "assets/visuels/B2-iguane-coffre.webp"
  };

  // Bandeau d'état + bouton d'alternative au toucher
  function barreMode(zone, texteToucher, auToucher) {
    const b = document.createElement("div");
    b.className = "barre-mode";
    b.innerHTML = `<p class="etat-capteur" role="status"></p>
      <button class="btn btn-doux petit btn-toucher" type="button">👆 Jouer au toucher</button>`;
    zone.appendChild(b);
    const etat = $(".etat-capteur", b);
    $(".btn-toucher", b).addEventListener("click", () => {
      couper();
      b.querySelector(".btn-toucher").hidden = true;
      etat.textContent = texteToucher;
      auToucher();
    });
    return {
      etat: t => { etat.textContent = t; },
      toucher: t => { b.querySelector(".btn-toucher").hidden = true; etat.textContent = (t ? t + " " : "") + CONFIG.textes.noteRepli; }
    };
  }

  // ---------- RA niveau A : « vise l'affiche » ----------
  // Caméra arrière + cadre de visée. Repli : l'affiche s'affiche à l'écran.
  async function visee(zone, st, opts = {}) {
    const v = document.createElement("div");
    v.className = "visee";
    v.innerHTML = `<div class="visee-fond"></div><div class="visee-cadre"><i></i><i></i><i></i><i></i></div><div class="visee-ra"></div>`;
    zone.appendChild(v);
    const fond = $(".visee-fond", v);
    const repli = () => {
      fond.innerHTML = `<img class="affiche-ecran" src="${AFFICHES[st.id]}" alt="L'affiche ${st.animal.toLowerCase()}">`;
      v.classList.add("repli");
    };
    let modeCam = false;
    if (!opts.toucher) {
      const r = await Capteurs.camera("environment");
      if (r.ok) {
        const vid = document.createElement("video");
        vid.setAttribute("playsinline", ""); vid.muted = true; vid.autoplay = true;
        vid.srcObject = r.stream;
        fond.appendChild(vid);
        vid.play().catch(() => {});
        modeCam = true;
        v.classList.add("camera");
        // RA niveau B (désactivé par défaut) : l'affiche reconnue « accroche » le cadre
        if (CONFIG.ra.niveau === "B") {
          import("./ra-niveau-b.js")
            .then(m => m.suivre(vid, st.id, () => { v.classList.add("accroche"); Sons.jouer("lettre"); }))
            .then(stop => arrets.push(stop))
            .catch(() => {});
        }
      } else repli();
    } else repli();
    return { el: v, ra: $(".visee-ra", v), modeCam, repli: () => { couper(); fond.innerHTML = ""; repli(); v.classList.remove("camera"); } };
  }

  // ================= 1. CROCO : vision rayons X =================
  async function croco(zone, st, ctx) {
    zone.innerHTML = `<p class="consigne">${ctx.toucher ? st.consigneRepli : st.consigne}</p>`;
    const vs = await visee(zone, st, { toucher: ctx.toucher });
    const bm = barreMode(zone, st.consigneRepli, () => vs.repli());
    if (vs.modeCam) bm.etat("📷 Caméra prête : vise l'affiche du croco."); else bm.toucher("Voici l'affiche à l'écran.");
    const btn = document.createElement("button");
    btn.className = "btn btn-soleil btn-geant btn-rx"; btn.type = "button"; btn.textContent = "☢️ Rayons X";
    zone.appendChild(btn);
    btn.addEventListener("click", () => {
      Sons.jouer("whoosh");
      vs.el.classList.add("scan");
      vs.ra.innerHTML = Dessins.rayonsX(ctx.chiffre);
      btn.disabled = true;
      setTimeout(() => { Sons.jouer("bonne"); ctx.fini(); }, 1400);
    });
  }

  // ================= 2. PAON : la roue (inclinaison) =================
  async function paon(zone, st, ctx) {
    zone.innerHTML = `<p class="consigne">${ctx.toucher ? st.consigneTouch : st.consigne}</p>
      <div class="scene-paon"><div class="paon glissable">${Art.paon()}</div><div class="jauge"><i></i></div></div>
      <div class="ocelles" hidden></div>`;
    const pn = $(".paon", zone), jauge = $(".jauge i", zone);
    let p = 0, dernierCote = 0, ouvert = false;
    const maj = () => {
      pn.style.setProperty("--p", Math.min(1, p).toFixed(3));
      jauge.style.width = Math.min(100, p * 100) + "%";
      if (p >= 1 && !ouvert) { ouvert = true; couper(); Sons.jouer("lettre"); pn.classList.add("fiere"); montrerOcelles(); }
    };
    const pousser = d => { if (!ouvert) { p += d; Sons.jouer("plume"); maj(); } };
    // Toucher : glisser le doigt sur la roue
    let x0 = null;
    pn.addEventListener("pointerdown", e => { x0 = e.clientX; });
    pn.addEventListener("pointermove", e => { if (x0 == null) return; const dx = Math.abs(e.clientX - x0); if (dx > 30) { pousser(0.1); x0 = e.clientX; } });
    window.addEventListener("pointerup", () => { x0 = null; }, { once: false });
    const bm = barreMode(zone, st.consigneTouch, () => {});
    if (!ctx.toucher) {
      const r = await incl(ev => {
        const g = ev.gamma || 0;
        const cote = g > 15 ? 1 : g < -15 ? -1 : 0;
        pn.classList.toggle("penche", g > 0);
        if (cote && cote !== dernierCote) { if (dernierCote) pousser(0.2); dernierCote = cote; }
      });
      if (r.ok) bm.etat("📱 Penche le téléphone à gauche, à droite…");
      else bm.toucher(st.consigneTouch);
    } else bm.toucher("");
    function montrerOcelles() {
      const oc = $(".ocelles", zone);
      const lettres = ctx.mot.split("");
      oc.hidden = false;
      oc.innerHTML = `<p class="consigne">${st.lettres}</p><div class="rangee-centre">${lettres.map((l, i) =>
        `<button class="ocelle-btn" type="button" data-i="${i}" aria-label="Ocelle ${i + 1}">${Dessins.ocelle("?")}</button>`).join("")}</div>`;
      let vus = 0;
      oc.querySelectorAll(".ocelle-btn").forEach(b => b.addEventListener("click", () => {
        if (b.classList.contains("lu")) return;
        const i = +b.dataset.i;
        if (i !== vus) { Sons.jouer("tap"); b.classList.add("attends"); setTimeout(() => b.classList.remove("attends"), 400); return; }
        b.classList.add("lu"); b.innerHTML = Dessins.ocelle(lettres[i]); Sons.jouer("pop"); vus++;
        if (vus === lettres.length) setTimeout(() => { Sons.jouer("bonne"); ctx.fini(); }, 700);
      }));
      oc.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  // ================= 3. MAKI : le rythme de la cheffe =================
  function maki(zone, st, ctx) {
    const MOTIF = [0, 1, 0, 2, 1];
    const SONS = ["boum", "tchak", "tss"];
    zone.innerHTML = `<p class="consigne">${st.consigne}</p>
      <div class="scene-maki"><div class="maki">${Art.maki()}</div></div>
      <div class="pads">${SONS.map((s, i) => `<button class="pad pad-${i}" type="button" data-i="${i}" aria-label="Tam-tam ${i + 1}">🥁</button>`).join("")}</div>
      <p class="progres-rythme" role="status"></p>
      <div class="rangee-centre"><button class="btn btn-doux petit btn-ecouter" type="button">👂 Écouter le rythme</button></div>`;
    const pads = zone.querySelectorAll(".pad"), info = $(".progres-rythme", zone), btnE = $(".btn-ecouter", zone);
    let saisie = [], essais = 0, ecoutes = 0, joue = false;
    const allume = i => { pads[i].classList.add("on"); setTimeout(() => pads[i].classList.remove("on"), 220); };
    const guide = () => { pads.forEach(p => p.classList.remove("guide")); if (essais >= 2) pads[MOTIF[saisie.length]].classList.add("guide"); };
    function ecouter() {
      if (joue) return; joue = true; ecoutes++;
      const pas = ecoutes > 1 ? 650 : 480;
      btnE.textContent = "👂 Réécouter";
      MOTIF.forEach((i, k) => setTimeout(() => { Sons.jouer(SONS[i]); allume(i); }, k * pas));
      setTimeout(() => { joue = false; saisie = []; info.textContent = "À toi : rejoue le rythme !"; guide(); }, MOTIF.length * pas);
    }
    btnE.addEventListener("click", ecouter);
    pads.forEach(p => p.addEventListener("pointerdown", e => {
      e.preventDefault();
      const i = +p.dataset.i;
      Sons.jouer(SONS[i]); allume(i);
      if (!ecoutes) { info.textContent = "Écoute d'abord la cheffe, puis rejoue son rythme."; return; }
      saisie.push(i);
      const k = saisie.length - 1;
      if (saisie[k] !== MOTIF[k]) {
        essais++; saisie = [];
        info.textContent = essais >= 2 ? "Suis la lumière : le bon tam-tam s'allume !" : "Presque ! On reprend depuis le début du rythme.";
        guide(); return;
      }
      info.textContent = "🎵 ".repeat(saisie.length);
      guide();
      if (saisie.length === MOTIF.length) {
        pads.forEach(x => x.disabled = true);
        zone.querySelector(".maki").classList.add("fete");
        Sons.jouer("bonne"); setTimeout(ctx.fini, 900);
      }
    }));
  }

  // ================= 4. VOLIÈRE : les jumelles magiques =================
  async function voliere(zone, st, ctx) {
    zone.innerHTML = `<p class="consigne">${st.consigne}</p>
      <div class="jumelles"></div>
      <div class="compteurs"><span class="cpt vert">💚 <b>0</b>/3</span><span class="cpt bleu">💙 <b>0</b>/3</span></div>
      <div class="rangee-centre boutons-oiseaux"><button class="btn btn-oiseau vert" type="button">J'ai vu un vert</button><button class="btn btn-oiseau bleu" type="button">J'ai vu un bleu</button></div>`;
    const jum = $(".jumelles", zone);
    const n = { vert: 0, bleu: 0 };
    let fini = false;
    function compter(c) {
      if (fini || n[c] >= 3) return;
      n[c]++; Sons.jouer("pop");
      zone.querySelector(`.cpt.${c} b`).textContent = n[c];
      if (n.vert >= 3 && n.bleu >= 3) { fini = true; couper(); Sons.jouer("bonne"); setTimeout(ctx.fini, 700); }
    }
    zone.querySelectorAll(".btn-oiseau").forEach(b => b.addEventListener("click", () => compter(b.classList.contains("vert") ? "vert" : "bleu")));
    function dessin() {
      couper();
      const pos = [[14, 22, "vert"], [70, 16, "bleu"], [40, 48, "vert"], [84, 56, "bleu"], [22, 74, "bleu"], [58, 80, "vert"], [90, 30, "vert"], [8, 50, "bleu"]];
      jum.innerHTML = `<div class="voliere-dessin">${pos.map(([x, y, c], i) =>
        `<button class="oiseau ${c}" type="button" style="left:${x}%;top:${y}%" data-c="${c}" aria-label="Inséparable ${c}">🐦</button>`).join("")}</div>`;
      jum.querySelectorAll(".oiseau").forEach(o => o.addEventListener("click", () => { if (!o.classList.contains("vu") && n[o.dataset.c] < 3) { o.classList.add("vu"); compter(o.dataset.c); } }));
    }
    const bm = barreMode(zone, "Touche les inséparables dans la volière dessinée.", dessin);
    if (!ctx.toucher) {
      const r = await Capteurs.camera("environment");
      if (r.ok) {
        jum.innerHTML = `<video playsinline muted autoplay></video><div class="lunettes"></div>`;
        const vid = $("video", jum); vid.srcObject = r.stream; vid.play().catch(() => {});
        bm.etat("🔭 Promène tes jumelles dans la volière.");
      } else { dessin(); bm.toucher("Voici la volière dessinée."); }
    } else { dessin(); bm.toucher(""); }
  }

  // ================= 5. OIE : le grand cacardement (micro) =================
  async function oie(zone, st, ctx) {
    zone.innerHTML = `<p class="consigne">${ctx.toucher ? st.consigneTouch : st.consigne}</p>
      <div class="ciel-oie"><div class="altimetre"><i></i><span>🚩</span></div><div class="trace-ciel"></div><div class="oie">${Art.oie()}</div><div class="mare"></div></div>
      <div class="rangee-centre"><button class="btn-couac" type="button">Couac !</button></div>`;
    const o = $(".oie", zone), alt = $(".altimetre i", zone), ciel = $(".ciel-oie", zone), btn = $(".btn-couac", zone);
    let h = 0, fini = false;
    function monter(d) {
      if (fini) return;
      h = Math.max(0, Math.min(1, h + d));
      o.style.setProperty("--h", h.toFixed(3)); alt.style.height = (h * 100) + "%";
      o.classList.toggle("bat", d > 0);
      if (h >= 1) {
        fini = true; couper(); ciel.classList.remove("ecoute");
        o.classList.add("envol"); Sons.jouer("fanfare");
        $(".trace-ciel", zone).innerHTML = Dessins.chiffreCiel(ctx.chiffre);
        setTimeout(ctx.fini, 1800);
      }
    }
    btn.addEventListener("pointerdown", e => { e.preventDefault(); Sons.jouer("couac"); btn.classList.remove("pouet"); void btn.offsetWidth; btn.classList.add("pouet"); monter(0.08); });
    const bm = barreMode(zone, st.consigneTouch, () => {});
    if (!ctx.toucher) {
      const r = await Capteurs.micro();
      if (r.ok) {
        ciel.classList.add("ecoute");
        bm.etat("🎤 Micro allumé : cacardez tous ensemble !");
        let base = null; const t0 = performance.now(); const mesures = [];
        boucle(() => {
          const v = r.niveau();
          if (performance.now() - t0 < 600) { mesures.push(v); return; }
          if (base == null) base = mesures.length ? mesures.reduce((a, b) => a + b, 0) / mesures.length : 0;
          const seuil = Math.max(0.03, base * 3);
          if (v > seuil) monter(0.025); else if (h > 0 && h < 1) o.classList.remove("bat");
        }, 50);
      } else bm.toucher(st.consigneTouch);
    } else bm.toucher("");
  }

  // ================= 6. CHÈVRES : le seau de foin (secousses) =================
  async function chevres(zone, st, ctx) {
    zone.innerHTML = `<p class="consigne">${ctx.toucher ? st.consigneTouch : st.consigne}</p>
      <div class="scene-seau"><div class="seau"><div class="foin"></div><span>🪣</span></div><div class="chevres-deco">🐐 🐐</div></div>
      <div class="rangee-centre"><button class="btn btn-soleil btn-seau" type="button">🌾 Foin !</button></div>`;
    const foin = $(".foin", zone);
    let j = 0, fini = false;
    function remplir(d) {
      if (fini) return;
      j = Math.min(1, j + d); foin.style.height = (j * 100) + "%";
      if (j >= 1) { fini = true; couper(); Sons.jouer("fanfare"); setTimeout(ctx.fini, 900); }
    }
    $(".btn-seau", zone).addEventListener("pointerdown", e => { e.preventDefault(); Sons.jouer("pop"); remplir(0.08); });
    const bm = barreMode(zone, st.consigneTouch, () => {});
    if (!ctx.toucher) {
      let prec = null;
      const r = await Capteurs.mouvement(a => {
        const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
        if (prec != null && Math.abs(m - prec) > 6) { remplir(0.04); Sons.jouer("tap"); }
        prec = m;
      });
      if (r.ok) bm.etat("🪣 Secoue, secoue : le foin tombe !");
      else bm.toucher(st.consigneTouch);
    } else bm.toucher("");
  }

  // ================= 7. IGUANE : le 3e œil (lumière + encre invisible) =================
  async function iguane(zone, st, ctx) {
    zone.innerHTML = `<p class="consigne">${ctx.toucher ? st.consigneTouch : st.consigne}</p>`;
    const vs = await visee(zone, st, { toucher: ctx.toucher });
    vs.el.classList.add("visee-iguane");
    vs.ra.innerHTML = `<div class="encre">${ctx.chiffre}</div><canvas class="nuit"></canvas><div class="halo"></div>`;
    zone.insertAdjacentHTML("beforeend", `<div class="jauge jauge-lumiere"><i></i></div>`);
    const cv = $(".nuit", vs.ra), halo = $(".halo", vs.ra), jauge = $(".jauge-lumiere i", zone);
    const N = 6, vus = new Set();
    let fini = false, g = null;
    function taille() {
      const r = vs.ra.getBoundingClientRect();
      cv.width = Math.max(1, Math.round(r.width)); cv.height = Math.max(1, Math.round(r.height));
      g = cv.getContext("2d"); g.fillStyle = "rgba(8,20,16,.93)"; g.fillRect(0, 0, cv.width, cv.height);
      g.globalCompositeOperation = "destination-out";
    }
    taille();
    function eclairer(fx, fy) {
      if (fini || !g) return;
      fx = Math.max(0, Math.min(1, fx)); fy = Math.max(0, Math.min(1, fy));
      const x = fx * cv.width, y = fy * cv.height, rad = Math.min(cv.width, cv.height) * 0.2;
      const grd = g.createRadialGradient(x, y, 0, x, y, rad);
      grd.addColorStop(0, "rgba(0,0,0,1)"); grd.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
      halo.style.left = (fx * 100) + "%"; halo.style.top = (fy * 100) + "%";
      vus.add(Math.min(N - 1, Math.floor(fx * N)) + "," + Math.min(N - 1, Math.floor(fy * N)));
      const part = vus.size / (N * N);
      jauge.style.width = Math.min(100, part / 0.6 * 100) + "%";
      if (part >= 0.6) {
        fini = true; couper();
        vs.ra.classList.add("revele"); Sons.jouer("lettre");
        setTimeout(ctx.fini, 1500);
      }
    }
    const pos = e => { const r = vs.ra.getBoundingClientRect(); eclairer((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
    vs.ra.addEventListener("pointerdown", e => { try { vs.ra.setPointerCapture(e.pointerId); } catch (x) {} pos(e); });
    vs.ra.addEventListener("pointermove", e => { if (e.buttons || e.pointerType === "touch") pos(e); });
    const bm = barreMode(zone, st.consigneTouch, () => vs.repli());
    if (!ctx.toucher) {
      const r = await incl(ev => eclairer(0.5 + (ev.gamma || 0) / 60, 0.5 + ((ev.beta || 45) - 45) / 60));
      if (r.ok) bm.etat("📱 Penche doucement le téléphone pour promener la lumière.");
      else bm.toucher(st.consigneTouch);
    } else bm.toucher("");
  }

  // ================= 8. TORTUE : la couveuse (inclinaison) =================
  async function tortue(zone, st, ctx) {
    zone.innerHTML = `<p class="consigne">${ctx.toucher ? st.consigneTouch : st.consigne}</p>
      <div class="scene-thermo">${Dessins.thermometre()}<div class="tortue-deco">🐢 🥚</div></div>
      <div class="jauge jauge-chaleur"><i></i></div>
      <div class="rangee-centre"><button class="btn btn-doux petit btn-frais" type="button">❄️ Plus frais</button><button class="btn btn-soleil petit btn-chaud" type="button">🔥 Plus chaud</button></div>`;
    const aig = $(".thermo-aiguille", zone), jauge = $(".jauge-chaleur i", zone);
    let t = 0.2, j = 0, fini = false, lampe = 0, derive = 0.004;
    const place = () => aig.setAttribute("transform", `translate(${10 + t * 280} 0)`);
    place();
    $(".btn-frais", zone).addEventListener("click", () => { t = Math.max(0, t - 0.08); Sons.jouer("tap"); place(); });
    $(".btn-chaud", zone).addEventListener("click", () => { t = Math.min(1, t + 0.08); Sons.jouer("tap"); place(); });
    boucle(() => {
      if (fini) return;
      if (Math.random() < 0.02) derive = -derive;
      t = Math.max(0, Math.min(1, t + derive + lampe));
      place();
      const ok = t > 0.37 && t < 0.63;
      zone.querySelector(".scene-thermo").classList.toggle("parfait", ok);
      if (ok) { j = Math.min(1, j + 0.018); jauge.style.width = (j * 100) + "%"; }
      if (j >= 1) { fini = true; couper(); Sons.jouer("bonne"); setTimeout(ctx.fini, 800); }
    }, 100);
    const bm = barreMode(zone, st.consigneTouch, () => { lampe = 0; });
    if (!ctx.toucher) {
      const r = await incl(ev => { lampe = Math.max(-0.02, Math.min(0.02, ((ev.beta || 45) - 45) / 1200)); });
      if (r.ok) bm.etat("📱 Penche vers toi pour réchauffer, vers l'avant pour rafraîchir.");
      else bm.toucher(st.consigneTouch);
    } else bm.toucher("");
  }

  return { croco, paon, maki, voliere, oie, chevres, iguane, tortue, arreter, AFFICHES };
})();
