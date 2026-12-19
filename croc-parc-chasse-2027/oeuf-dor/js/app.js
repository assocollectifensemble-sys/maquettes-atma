/* ============================================================
   APP.JS — Opération Œuf d'Or : écrans, sauvegarde, inventaire,
   chrono, énigme finale, diplôme, écran du parc (?parc=1)
   ============================================================ */

(() => {
  const C = CONFIG, L = Logique;
  const CLE = "oeufdor-partie-v1";
  const $ = (s, el = document) => el.querySelector(s);
  const ecran = $("#ecran"), topbar = $(".topbar"), overlay = $("#overlay");
  const params = new URLSearchParams(location.search);
  const STATIONS = C.stations.filter(s => !s.finale);
  const FINALE = C.stations.find(s => s.finale);
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------------- Sauvegarde ----------------
  let st = charger();
  function charger() { try { return JSON.parse(localStorage.getItem(CLE)) || null; } catch (e) { return null; } }
  function sauver() { if (st) try { localStorage.setItem(CLE, JSON.stringify(st)); } catch (e) {} majTopbar(); }
  function moisCourant() {
    const m = parseInt(params.get("mois"), 10);
    return (m >= 1 && m <= 12) ? m : new Date().getMonth() + 1;
  }
  function nouvellePartie() {
    st = { v: 1, mois: moisCourant(), debut: Date.now(), fin: null, faites: [], combine: false, penalite: 0, bonus: 0,
      nbIndices: 0, faux: 0, indicesVus: {}, couveuse: false, loupe: false, nom: "", equipe: null };
    sauver();
  }
  const donnees = () => L.mois(st.mois);

  // Objets du sac : récompenses des balises réussies (+ carte 42 une fois les clés combinées)
  function objets() {
    const o = [];
    STATIONS.filter(s => st.faites.includes(s.id)).forEach(s => s.recompense.forEach(k => o.push(k)));
    if (st.combine) return o.filter(k => k !== "cleRouge" && k !== "cleBleue").concat("carte42");
    return o;
  }
  const aObjet = k => objets().includes(k);

  // ---------------- Barre du haut : chrono discret, sac, plan ----------------
  function fmt(sec) { const m = Math.floor(sec / 60), s = sec % 60; return `${m}:${String(s).padStart(2, "0")}`; }
  function majTopbar() {
    if (!st || topbar.hidden) return;
    const t = L.tempsJeu(st);
    $(".chrono", topbar).textContent = "⏱ " + fmt(t);
    $(".chrono", topbar).classList.toggle("au-dela", t > C.dureeMin * 60);
    $(".nb-sac", topbar).textContent = objets().length;
    $(".mini-balises", topbar).innerHTML = STATIONS.map(s => `<span class="${st.faites.includes(s.id) ? "on" : ""}" style="--c:${s.couleur}">${s.b}</span>`).join("");
  }
  setInterval(majTopbar, 1000);

  // ---------------- Navigation ----------------
  function afficher(html, avecBarre = true) {
    Jeux.arreter();
    topbar.hidden = !avecBarre || !st;
    ecran.innerHTML = html;
    ecran.classList.remove("entre"); void ecran.offsetWidth; ecran.classList.add("entre");
    window.scrollTo(0, 0);
    majTopbar();
  }
  function lier(sel, fn) { ecran.querySelectorAll(sel).forEach(b => b.addEventListener("click", fn)); }

  // ---------------- Accueil ----------------
  function accueil() {
    const b = baliseDemandee;
    const enCours = st && !st.fin;
    afficher(`
      <div class="accueil">
        <img class="visuel-titre" src="assets/visuels/B1-oeuf-or.webp" alt="L'Œuf d'Or posé dans un nid de feuilles">
        <h1>${C.textes.accueilTitre}</h1>
        <p class="sous-titre">${C.sousTitre}</p>
        <p class="accroche">${C.textes.accueilAccroche}</p>
        ${b ? `<p class="carte-info">📍 Tu es devant la balise ${b}. Lance l'enquête : on y va juste après !</p>` : ""}
        <h2 class="petit-titre">${C.textes.choisir}</h2>
        <div class="aventures">${C.aventures.map(a => `
          <div class="aventure${a.jouable ? " jouable" : ""}"><b>${a.nom}</b><span>${a.niveau}</span><small>${a.detail}</small></div>`).join("")}</div>
        <div class="pile-boutons">
          ${enCours ? `<button class="btn btn-principal btn-geant" data-act="reprendre">▶️ ${C.textes.reprendre}</button>
                       <button class="btn btn-doux" data-act="nouvelle">${C.textes.nouvelle}</button>`
                    : `<button class="btn btn-principal btn-geant" data-act="nouvelle">🥚 ${C.textes.lancer}</button>`}
        </div>
      </div>`, false);
    lier('[data-act="reprendre"]', () => { Sons.debloquer(); allerApresAccueil(); });
    lier('[data-act="nouvelle"]', () => { Sons.debloquer(); nouvellePartie(); histoire(); });
  }
  function allerApresAccueil() {
    const b = baliseDemandee; baliseDemandee = null;
    if (b) return ouvrirBalise(b);
    carnet();
  }

  function histoire() {
    afficher(`
      <div class="histoire">
        ${Dessins.oeufOr({ classe: "grand" })}
        ${C.textes.histoire.map(t => `<p class="bulle-histoire">${t}</p>`).join("")}
        <div class="pile-boutons"><button class="btn btn-principal btn-geant" data-act="suite">C'est parti !</button></div>
      </div>`, false);
    lier('[data-act="suite"]', equipe);
  }

  function equipe() {
    afficher(`
      <div class="equipe">
        <h1>${C.textes.equipeTitre}</h1>
        <p>${C.textes.equipeTexte}</p>
        <label class="champ"><span>Nom de l'équipe ou prénoms</span><input id="nom-equipe" maxlength="40" autocomplete="off" value="${esc(st.nom)}"></label>
        <div class="pile-boutons">
          <button class="btn btn-principal" data-act="seul">📱 ${C.textes.seul}</button>
          <button class="btn btn-doux" data-act="rejoindre">🤝 ${C.textes.rejoindre}</button>
        </div>
      </div>`, false);
    const garderNom = () => { st.nom = $("#nom-equipe").value.trim(); sauver(); };
    lier('[data-act="seul"]', () => { garderNom(); allerApresAccueil(); });
    lier('[data-act="rejoindre"]', () => { garderNom(); fenetreEquipe(allerApresAccueil); });
  }

  // ---------------- Code d'équipe ----------------
  function fenetreEquipe(ensuite) {
    const code = L.codeEquipe(L.masqueDe(st.faites), st.mois);
    fenetre(`<h2>🤝 Code d'équipe</h2>
      <p>Votre code : <b class="code-equipe">${code}</b></p>
      <p>Il garde les balises réussies sur ce téléphone. Sur un autre téléphone, tapez-le ici : les découvertes s'additionnent.</p>
      <label class="champ"><span>Code d'un coéquipier (4 signes)</span><input id="code-coequipier" maxlength="4" autocomplete="off" autocapitalize="characters"></label>
      <p class="message-code" role="status"></p>
      <div class="pile-boutons"><button class="btn btn-principal" data-f="ajouter">Ajouter ses découvertes</button><button class="btn btn-doux" data-f="fermer">Continuer</button></div>`,
      f => {
        f.querySelector('[data-f="ajouter"]').addEventListener("click", () => {
          const r = L.lireCodeEquipe(f.querySelector("#code-coequipier").value);
          const msg = f.querySelector(".message-code");
          if (!r) { msg.textContent = "Ce code a 4 signes, lettres et chiffres : vérifie-le avec ton coéquipier et retape-le."; return; }
          const avant = st.faites.length;
          st.mois = r.mois;
          L.faitesDe(r.masque).forEach(id => { if (!st.faites.includes(id)) st.faites.push(id); });
          sauver();
          msg.textContent = `C'est noté : ${st.faites.length - avant} balise(s) ajoutée(s). Votre équipe a maintenant ${st.faites.length} balise(s) sur 8.`;
          f.querySelector(".code-equipe").textContent = L.codeEquipe(L.masqueDe(st.faites), st.mois);
        });
        f.querySelector('[data-f="fermer"]').addEventListener("click", () => { fermerFenetre(); if (ensuite) ensuite(); else carnet(); });
      });
  }

  // ---------------- Carnet (hub) ----------------
  function carnet() {
    const reste = STATIONS.length - st.faites.length;
    afficher(`
      <div class="carnet">
        <h1>${C.textes.hubTitre}</h1>
        <p class="aide">${C.textes.hubAide}</p>
        <div class="grille-balises">${STATIONS.map(s => {
          const f = st.faites.includes(s.id);
          return `<button class="balise${f ? " faite" : ""}" data-b="${s.b}" style="--c:${s.couleur}">
            <span class="num">${f ? "✓" : s.b}</span><b>${s.nom}</b><small>${s.animal}</small></button>`;
        }).join("")}</div>
        <button class="btn ${reste ? "btn-doux" : "btn-soleil btn-geant"} btn-finale" data-b="9">
          ${reste ? `🥚 La couveuse : encore ${reste} balise${reste > 1 ? "s" : ""} à visiter` : "🥚 " + C.textes.finalePret}</button>
        <div class="rangee-centre"><button class="btn btn-doux petit" data-act="equipe">🤝 Code d'équipe</button><button class="btn btn-doux petit" data-act="plan">🗺️ Plan</button></div>
      </div>`);
    lier("[data-b]", e => ouvrirBalise(+e.currentTarget.dataset.b));
    lier('[data-act="equipe"]', () => fenetreEquipe());
    lier('[data-act="plan"]', fenetrePlan);
  }

  function ouvrirBalise(b) {
    if (!st || st.fin) { if (st && st.fin) return diplome(); baliseDemandee = b; return accueil(); }
    if (b === FINALE.b) return couveuse();
    const s = STATIONS.find(x => x.b === b);
    if (!s) return carnet();
    station(s);
  }

  // ---------------- Une balise ----------------
  function texteIndice(s, t) {
    const d = donnees();
    const ch = { croco: d.croco, oie: d.oie, iguane: d.iguane }[s.id];
    return t.replace("{chiffre}", ch).replace("{mot}", C.motDePasse).replace("{mere}", d.mere.nom);
  }
  function boutonIndice(s) {
    return `<button class="btn btn-doux petit btn-indice" data-act="indice">💡 Indice (${st.indicesVus[s.id] || 0}/3)</button>`;
  }
  function brancherIndice(s) {
    lier('[data-act="indice"]', () => {
      const vus = st.indicesVus[s.id] || 0;
      const n = Math.min(3, vus + 1);
      if (n > vus) { st.indicesVus[s.id] = n; st.nbIndices++; sauver(); }
      ecran.querySelectorAll(".btn-indice").forEach(b => b.textContent = `💡 Indice (${n}/3)`);
      fenetre(`<h2>💡 Indices</h2><ol class="indices">${s.indices.slice(0, n).map(t => `<li>${texteIndice(s, t)}</li>`).join("")}</ol>
        ${n < 3 ? `<p class="petit">Encore besoin d'aide ? Rouvre ce carnet pour l'indice suivant.</p>` : ""}
        <div class="pile-boutons"><button class="btn btn-principal" data-f="fermer">Merci !</button></div>`,
        f => f.querySelector('[data-f="fermer"]').addEventListener("click", fermerFenetre));
    });
  }

  function station(s) {
    if (st.faites.includes(s.id)) return recompense(s, true);
    afficher(`
      <div class="station" style="--c:${s.couleur}">
        <p class="etiquette">Balise ${s.b} · ${s.animal}</p>
        <h1>${s.nom}</h1>
        ${Jeux.AFFICHES[s.id] ? `<img class="mini-affiche" src="${Jeux.AFFICHES[s.id]}" alt="">` : ""}
        <p class="bulle-histoire">${s.intro}</p>
        <div class="pile-boutons">
          <button class="btn btn-principal btn-geant" data-act="go">📍 ${C.textes.stationArrive}</button>
          <button class="btn btn-doux petit" data-act="toucher">👆 Jouer directement au toucher</button>
          <button class="btn btn-doux petit" data-act="carnet">${C.textes.retourCarnet}</button>
        </div>
      </div>`);
    lier('[data-act="go"]', () => { Sons.debloquer(); defi(s, false); });
    lier('[data-act="toucher"]', () => { Sons.debloquer(); defi(s, true); });
    lier('[data-act="carnet"]', carnet);
  }

  function defi(s, toucher) {
    afficher(`<div class="defi" style="--c:${s.couleur}" data-station="${s.id}">
        <div class="tete-defi"><h1>${s.num}. ${s.nom}</h1>${boutonIndice(s)}</div>
        <div class="zone-jeu"></div>
        <div class="rangee-centre"><button class="btn btn-doux petit" data-act="carnet">${C.textes.retourCarnet}</button></div>
      </div>`);
    brancherIndice(s);
    lier('[data-act="carnet"]', carnet);
    const d = donnees();
    const chiffre = { croco: d.croco, oie: d.oie, iguane: d.iguane }[s.id];
    let fait = false;
    Jeux[s.id]($(".zone-jeu"), s, {
      toucher, chiffre, mot: C.motDePasse,
      fini: () => { if (fait) return; fait = true; Jeux.arreter(); s.question ? question(s, chiffre) : reussir(s); }
    });
  }

  // Question chiffre : clavier 0..9
  function question(s, chiffre) {
    afficher(`<div class="question" style="--c:${s.couleur}">
        <div class="tete-defi"><h1>${s.question}</h1>${boutonIndice(s)}</div>
        <div class="clavier-chiffres">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button class="touche" data-n="${n}">${n}</button>`).join("")}</div>
        <p class="message-question" role="status"></p>
      </div>`);
    brancherIndice(s);
    lier(".touche", e => {
      const n = +e.currentTarget.dataset.n;
      if (n === chiffre) { Sons.jouer("bonne"); reussir(s); }
      else { Sons.jouer("tap"); $(".message-question").textContent = "Regarde encore l'image : le bon chiffre t'attend. L'indice 💡 peut t'aider."; }
    });
  }

  function reussir(s) {
    if (!st.faites.includes(s.id)) st.faites.push(s.id);
    if (s.bonusSec) st.bonus += s.bonusSec;
    sauver();
    Sons.vibrer && Sons.vibrer([60, 40, 60]);
    recompense(s, false);
  }

  function recompense(s, deja) {
    const d = donnees();
    const ch = { croco: d.croco, oie: d.oie, iguane: d.iguane }[s.id];
    const items = s.recompense.map(k => {
      const nomO = C.objets[k].nom;
      const ico = k.startsWith("chiffre") ? Dessins.objets.chiffre(ch, s.couleur) : Dessins.objets[k]();
      return `<div class="objet-gagne"><div class="ico-objet">${ico}</div><b>${nomO}</b></div>`;
    }).join("");
    const reste = STATIONS.length - st.faites.length;
    afficher(`<div class="recompense" style="--c:${s.couleur}">
        <h1>${deja ? "Balise déjà réussie !" : C.textes.bravoStation}</h1>
        <p class="bulle-histoire">${s.bravo}</p>
        ${items ? `<div class="objets-gagnes">${items}</div><p class="petit">Rangé dans ton sac 🎒</p>` : ""}
        ${s.bonusSec ? `<p class="carte-info">⏱ ${C.textes.chronoBonus} : ${Math.round(s.bonusSec / 60)} minutes offertes.</p>` : ""}
        <div class="fait-source"><b>🔎 Le savais-tu ?</b><p>${s.fait.texte}</p><small>Source [${s.fait.source}] · voir SOURCES.md</small></div>
        <div class="pile-boutons">
          ${reste ? `<button class="btn btn-principal btn-geant" data-act="carnet">${C.textes.retourCarnet} (${reste} à visiter)</button>`
                  : `<button class="btn btn-soleil btn-geant" data-act="finale">🥚 ${C.textes.finalePret}</button>`}
          ${aObjet("cleRouge") && aObjet("cleBleue") ? `<button class="btn btn-doux" data-act="sac">🎒 Deux clés dans ton sac : combine-les !</button>` : ""}
        </div>
      </div>`);
    lier('[data-act="carnet"]', carnet);
    lier('[data-act="finale"]', couveuse);
    lier('[data-act="sac"]', fenetreSac);
  }

  // ---------------- Sac (inventaire « Unlock ») ----------------
  function fenetreSac() {
    const d = donnees();
    const chiffres = { chiffreCroco: [d.croco, "#1f9d55"], chiffreOie: [d.oie, "#58b6e8"], chiffreIguane: [d.iguane, "#7cc243"] };
    const liste = objets();
    let choix = [];
    fenetre(`<h2>🎒 Ton sac</h2>
      ${liste.length ? `<p class="petit">Touche deux objets puis « Combiner » : certains vont ensemble !</p>` : `<p>Ton sac attend ses premiers objets : visite une balise !</p>`}
      <div class="sac">${liste.map(k => `<button class="objet" data-k="${k}">
          <div class="ico-objet">${chiffres[k] ? Dessins.objets.chiffre(...chiffres[k]) : Dessins.objets[k]()}</div>
          <b>${C.objets[k].nom}</b><small>${C.objets[k].desc}</small></button>`).join("")}</div>
      <p class="message-sac" role="status"></p>
      <div class="pile-boutons">
        ${liste.length >= 2 ? `<button class="btn btn-soleil" data-f="combiner" disabled>🔗 Combiner</button>` : ""}
        ${aObjet("carte42") ? `<button class="btn btn-principal" data-f="carte">🗂️ Lire la carte 42</button>` : ""}
        <button class="btn btn-doux" data-f="fermer">Fermer le sac</button>
      </div>`, f => {
      const btnC = f.querySelector('[data-f="combiner"]'), msg = f.querySelector(".message-sac");
      f.querySelectorAll(".objet").forEach(o => o.addEventListener("click", () => {
        const k = o.dataset.k;
        if (choix.includes(k)) choix = choix.filter(x => x !== k); else choix = choix.concat(k).slice(-2);
        f.querySelectorAll(".objet").forEach(x => x.classList.toggle("choisi", choix.includes(x.dataset.k)));
        if (btnC) btnC.disabled = choix.length !== 2;
      }));
      btnC && btnC.addEventListener("click", () => {
        const c = C.combinaisons.find(c => choix.includes(c.a) && choix.includes(c.b));
        if (c) { st.combine = true; sauver(); Sons.jouer("lettre"); fermerFenetre(); fenetreCarte42(c.texte); }
        else { Sons.jouer("tap"); msg.textContent = "Ces deux-là préfèrent rester séparés : essaie une autre paire !"; }
      });
      const bc = f.querySelector('[data-f="carte"]'); bc && bc.addEventListener("click", () => { fermerFenetre(); fenetreCarte42(); });
      f.querySelector('[data-f="fermer"]').addEventListener("click", fermerFenetre);
    });
  }

  function fenetreCarte42(annonce) {
    const ligne = (e) => {
      const faits = ["ponte", "taille", "couleur", "plus"].filter(k => e[k].s).map(k => `${e[k].t} [${e[k].s}]`).join(" · ");
      return `<tr data-espece="${e.id}"><th>${e.nom}</th><td>${C.corps[e.corps]}</td><td>${C.lieux[e.lieu]}</td><td class="secret">${e.secret}</td></tr>
        <tr class="faits-espece"><td colspan="4">${faits}</td></tr>`;
    };
    fenetre(`<h2>🗂️ Carte 42</h2>
      ${annonce ? `<p class="carte-info">${annonce}</p>` : ""}
      <p class="petit">${C.objets.carte42.desc}</p>
      <div class="table-defile"><table class="carte42"><thead><tr><th>Animal</th><th>Corps</th><th>Vit…</th><th>Chiffre secret</th></tr></thead>
      <tbody>${C.especes.map(ligne).join("")}</tbody></table></div>
      <p class="petit">${C.sourcesCorpsLieu}</p>
      <div class="pile-boutons"><button class="btn btn-principal" data-f="fermer">Ranger la carte</button></div>`,
      f => f.querySelector('[data-f="fermer"]').addEventListener("click", fermerFenetre));
  }

  function fenetrePlan() {
    fenetre(`<h2>🗺️ Plan des balises</h2>
      <div class="plan-schema">${Dessins.plan(C.stations, st ? st.faites : [], null)}</div>
      <p class="petit">${C.planNote}</p>
      <div class="plan-zoom"><img src="assets/img/plan-parc.webp" alt="Plan du Croc Parc"></div>
      <div class="pile-boutons"><button class="btn btn-principal" data-f="fermer">Fermer le plan</button></div>`,
      f => {
        f.querySelector(".plan-zoom").addEventListener("click", e => e.currentTarget.classList.toggle("zoome"));
        f.querySelector('[data-f="fermer"]').addEventListener("click", fermerFenetre);
      });
  }

  // ---------------- La couveuse (énigme finale) ----------------
  function couveuse() {
    const reste = STATIONS.filter(s => !st.faites.includes(s.id));
    if (reste.length) {
      afficher(`<div class="finale-attente">
          <h1>${C.textes.finaleTitre}</h1>
          ${Dessins.couveuse()}
          <p class="bulle-histoire">La couveuse t'attend avec impatience ! Pour l'ouvrir, rapporte d'abord les objets des balises :</p>
          <ul class="reste">${reste.map(s => `<li><b>${s.b}</b> ${s.nom} · ${s.animal}</li>`).join("")}</ul>
          <div class="pile-boutons"><button class="btn btn-principal" data-act="carnet">${C.textes.retourCarnet}</button></div>
        </div>`);
      return lier('[data-act="carnet"]', carnet);
    }
    if (!st.couveuse) return motDePasse();
    enigme();
  }

  function motDePasse() {
    afficher(`<div class="finale">
        <div class="tete-defi"><h1>${FINALE.nom}</h1>${boutonIndice(FINALE)}</div>
        ${Dessins.couveuse()}
        <p class="bulle-histoire">${FINALE.intro}</p>
        <label class="champ"><span>🔒 Mot de passe de la couveuse</span><input id="mdp" maxlength="12" autocomplete="off" autocapitalize="characters"></label>
        <p class="message-mdp" role="status"></p>
        <div class="pile-boutons"><button class="btn btn-principal btn-geant" data-act="ouvrir">Ouvrir la couveuse</button>
        <button class="btn btn-doux petit" data-act="sac">🎒 Ouvrir mon sac</button></div>
      </div>`);
    brancherIndice(FINALE);
    lier('[data-act="sac"]', fenetreSac);
    lier('[data-act="ouvrir"]', () => {
      const v = $("#mdp").value.trim().toUpperCase();
      if (v === C.motDePasse) {
        st.couveuse = true; sauver(); Sons.jouer("declic");
        $(".couveuse-svg").classList.add("ouverte");
        setTimeout(enigme, 900);
      } else { Sons.jouer("tap"); $(".message-mdp").textContent = "La couveuse attend les lettres cachées dans la roue du paon : regarde ton sac 🎒."; }
    });
  }

  function enigme() {
    const d = donnees();
    afficher(`<div class="finale enigme">
        <div class="tete-defi"><h1>L'Œuf d'Or</h1>${boutonIndice(FINALE)}</div>
        <div class="oeuf-scene">${Dessins.oeufOr()}<div class="loupe-indice" ${st.loupe ? "" : "hidden"}><b>🔍 La loupe montre :</b> ${C.indicesLoupe[d.mere.corps]}</div></div>
        <div class="pile-boutons">
          ${st.loupe ? "" : `<button class="btn btn-soleil" data-act="loupe">🔍 Utiliser la loupe sur l'œuf</button>`}
          <button class="btn btn-doux" data-act="nid">🪺 Relire la fiche du nid</button>
          ${aObjet("carte42") ? `<button class="btn btn-doux" data-act="carte">🗂️ Lire la carte 42</button>` : `<button class="btn btn-doux" data-act="sac">🎒 Combine tes deux clés dans le sac</button>`}
        </div>
        <div class="saisie-code">
          <p><b>Code de la couveuse</b> : 🐊 croco · 🪿 oie · 🦎 iguane · chiffre secret de la maman</p>
          <div class="cases-code">${[0, 1, 2, 3].map(i => `<span class="case-code" data-i="${i}"></span>`).join("")}</div>
          <div class="clavier-chiffres">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button class="touche" data-n="${n}">${n}</button>`).join("")}
            <button class="touche efface" data-n="x" aria-label="Effacer">⌫</button></div>
          <button class="btn btn-principal btn-geant" data-act="valider" disabled>Valider le code</button>
          <p class="message-code" role="status"></p>
        </div>
      </div>`);
    brancherIndice(FINALE);
    lier('[data-act="loupe"]', e => { st.loupe = true; sauver(); Sons.jouer("lettre"); $(".loupe-indice").hidden = false; e.currentTarget.remove(); });
    lier('[data-act="nid"]', () => fenetre(`<h2>🪺 ${C.objets.nid.nom}</h2><p class="bulle-histoire">${C.indicesNid[d.mere.lieu]}</p>
      <div class="pile-boutons"><button class="btn btn-principal" data-f="fermer">Compris</button></div>`, f => f.querySelector('[data-f="fermer"]').addEventListener("click", fermerFenetre)));
    lier('[data-act="carte"]', () => fenetreCarte42());
    lier('[data-act="sac"]', fenetreSac);
    let code = "";
    const cases = ecran.querySelectorAll(".case-code"), btnV = $('[data-act="valider"]');
    const maj = () => { cases.forEach((c, i) => c.textContent = code[i] || ""); btnV.disabled = code.length !== 4; };
    lier(".touche", e => {
      const n = e.currentTarget.dataset.n;
      Sons.jouer("tap");
      if (n === "x") code = code.slice(0, -1); else if (code.length < 4) code += n;
      maj();
    });
    btnV.addEventListener("click", () => {
      if (L.codeValide(st.mois, code)) { st.fin = Date.now(); sauver(); Sons.jouer("declic"); diplome(true); return; }
      st.faux++; st.penalite += C.penaliteSec; sauver();
      Sons.jouer("faux");
      $(".message-code").textContent = C.textes.penalite;
      ecran.querySelector(".cases-code").classList.add("secoue");
      setTimeout(() => { code = ""; maj(); ecran.querySelector(".cases-code").classList.remove("secoue"); }, 600);
    });
  }

  // ---------------- Diplôme ----------------
  function diplome(nouveau) {
    const d = donnees();
    const n = L.etoiles(st), t = L.tempsJeu(st);
    afficher(`<div class="diplome-page">
        <div class="diplome">
          <img class="diplome-visuel" src="assets/visuels/B5-coffre-bonbons.webp" alt="Le coffre-couveuse rempli de bonbons dorés">
          <p class="etiquette">Diplôme officiel du Croc Parc</p>
          <h1>${C.textes.diplomeTitre}</h1>
          <p class="nom-diplome">${esc(st.nom || "Notre super équipe")}</p>
          <p>${C.textes.diplomeTexte}</p>
          <p class="maman">🥚 La maman de l'Œuf d'Or : <b>${d.mere.nom}</b></p>
          <div class="etoiles">${[1, 2, 3].map(i => Dessins.etoile(i <= n)).join("")}</div>
          <p class="texte-etoiles">${C.textes.etoiles[n]}</p>
          <p class="petit">Temps d'enquête : ${fmt(t)} · indices lus : ${st.nbIndices}</p>
          <p class="petit">${C.textes.diplomeAccueil}</p>
        </div>
        <div class="carte-coffre">🎁 ${C.textes.coffre.replace("{lieu}", C.lieuCoffre).replace("{code}", `<b class="code-coffre">${d.code}</b>`)}</div>
        <div class="pile-boutons"><button class="btn btn-doux" data-act="rejouer">${C.textes.nouvelle}</button></div>
      </div>`);
    if (nouveau) { try { Sons.victoire(); } catch (e) {} }
    lier('[data-act="rejouer"]', () => { localStorage.removeItem(CLE); st = null; accueil(); });
  }

  // ---------------- Écran du parc (?parc=1) ----------------
  function ecranParc() {
    afficher(`<div class="parc">
        <h1>🔐 Espace équipe du parc</h1>
        <label class="champ"><span>Code d'accès</span><input id="pin" inputmode="numeric" maxlength="8" autocomplete="off"></label>
        <p class="message-pin" role="status"></p>
        <div class="pile-boutons"><button class="btn btn-principal" data-act="entrer">Entrer</button></div>
        <div class="parc-contenu" hidden></div>
      </div>`, false);
    lier('[data-act="entrer"]', () => {
      if ($("#pin").value.trim() !== C.parcPin) { $(".message-pin").textContent = "Code d'accès à vérifier : il figure dans MATERIEL-COFFRE.md."; return; }
      const m = moisCourant(), d = L.mois(m), suiv = L.mois(m % 12 + 1);
      const z = $(".parc-contenu"); z.hidden = false;
      $(".message-pin").textContent = "";
      z.innerHTML = `
        <div class="carte-coffre parc-code"><p>Code du cadenas ce mois-ci (mois ${m})</p><b class="code-coffre">${d.code}</b>
          <p>Maman de l'œuf : ${d.mere.nom}. Chiffres : croco ${d.croco} · oie ${d.oie} · iguane ${d.iguane} · secret ${d.mere.secret}.</p></div>
        <p>📅 Le 1er du mois prochain, régler le cadenas sur <b>${suiv.code}</b>.</p>
        <div class="table-defile"><table class="carte42"><thead><tr><th>Mois</th><th>Code</th><th>Maman</th></tr></thead>
          <tbody>${Array.from({ length: 12 }, (_, i) => { const x = L.mois(i + 1); return `<tr${i + 1 === m ? ' class="ici"' : ""}><td>${i + 1}</td><td>${x.code}</td><td>${x.mere.nom}</td></tr>`; }).join("")}</tbody></table></div>
        <label class="champ"><span>Vérifier un code d'équipe</span><input id="code-verif" maxlength="4"></label>
        <p class="message-verif" role="status"></p>
        <div class="pile-boutons"><button class="btn btn-doux" data-act="verif">Lire ce code d'équipe</button></div>
        <p class="petit">RA : niveau ${C.ra.niveau} actif. Version ${C.version}.</p>`;
      lier('[data-act="verif"]', () => {
        const r = L.lireCodeEquipe($("#code-verif").value);
        $(".message-verif").textContent = r ? `Mois ${r.mois} · balises réussies : ${L.faitesDe(r.masque).map(id => STATIONS.find(s => s.id === id).b).join(", ") || "à venir"}` : "Code à 4 signes : relis-le avec l'équipe.";
      });
    });
  }

  // ---------------- Fenêtres ----------------
  function fenetre(html, brancher) {
    overlay.innerHTML = `<div class="feuille" role="dialog" aria-modal="true"><button class="fermer" aria-label="Fermer">✕</button>${html}</div>`;
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add("on"));
    overlay.querySelector(".fermer").addEventListener("click", fermerFenetre);
    brancher && brancher(overlay.querySelector(".feuille"));
  }
  function fermerFenetre() { overlay.classList.remove("on"); overlay.hidden = true; overlay.innerHTML = ""; }
  overlay.addEventListener("click", e => { if (e.target === overlay) fermerFenetre(); });

  $('[data-top="sac"]').addEventListener("click", fenetreSac);
  $('[data-top="plan"]').addEventListener("click", fenetrePlan);
  $('[data-top="carnet"]').addEventListener("click", () => { fermerFenetre(); st && st.fin ? diplome() : carnet(); });
  $(".chrono").addEventListener("click", e => e.currentTarget.classList.toggle("masque"));

  // ---------------- Démarrage ----------------
  let baliseDemandee = null;
  const b = parseInt(params.get("b"), 10);
  if (b >= 1 && b <= 9) baliseDemandee = b;
  // Le QR garde son ?b=N : on le retire de l'adresse pour qu'un rechargement reprenne le jeu là où il en est
  if (params.has("b") && history.replaceState) { params.delete("b"); history.replaceState(null, "", location.pathname + (params.toString() ? "?" + params : "")); }

  if (params.get("parc") === "1") ecranParc();
  else if (st && st.fin) { baliseDemandee = null; diplome(); }
  else if (st && baliseDemandee) { const x = baliseDemandee; baliseDemandee = null; ouvrirBalise(x); }
  else accueil();

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  window.__oeuf = { etat: () => st, sauver: () => sauver() };
})();
