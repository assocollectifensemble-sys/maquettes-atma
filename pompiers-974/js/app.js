/* ============================================================
   APP.JS — Ti Papang, apprenti pompier (maquette Atma Digital)
   PWA vanilla, sans dépendance. Routes en mémoire + History API
   (le bouton Retour d'Android revient à l'écran précédent).
   Paramètres : ?station=depart|qr|stats|1|2  ·  ?demo=1  ·  &c=<caserne>&e=<étapes, ex. 1236>
   ============================================================ */
(function () {
  "use strict";
  const C = window.Content, CFG = C.CONFIG, $ = s => document.querySelector(s);
  const app = () => $("#app");
  const P = new URLSearchParams(location.search);
  const DEMO = P.get("demo") === "1";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lang = () => Store.get("lang") || "fr";
  const t = o => (o == null ? "" : typeof o === "string" ? o : (o[lang()] || o.fr || ""));
  const baseURL = () => location.origin + location.pathname;

  // ---------- caserne : réglage local, ou porté par le QR de départ (&c= &e=) ----------
  (function lireCaserneURL() {
    const c = P.get("c"), e = P.get("e");
    if (c || e) {
      const o = {};
      if (c) o.nom = c.slice(0, 60);
      if (e && /^[1-6]{1,6}$/.test(e)) o.etapes = [...new Set(e.split("").map(Number))].sort();
      Store.Caserne.ecrire(o);
    }
  })();
  const caserne = () => Store.Caserne.lire();
  const nomCaserne = () => caserne().nom || "votre caserne";
  const etapesActives = () => C.etapes.filter(e => caserne().etapes.includes(e.id));
  const jouable = id => CFG.versionComplete || CFG.jouables.includes(id);
  const prochaine = () => etapesActives().find(e => !Store.faits()[e.id]);

  // ---------- navigation + bouton Retour ----------
  let courant = { r: "projet", s: null }, quitterAvant = 0;
  function go(r, s, mode) {
    courant = { r, s: s == null ? null : s };
    try {
      const d = history.state && history.state.app ? history.state.d : -1;
      if (mode === "replace") history.replaceState(Object.assign({ app: 1, d: Math.max(0, d) }, courant), "", location.href);
      else history.pushState(Object.assign({ app: 1, d: d + 1 }, courant), "", location.href);
    } catch (e) { /* navigateur ancien : la navigation reste en mémoire */ }
    rendre();
  }
  window.addEventListener("popstate", ev => {
    const st = ev.state;
    if (st && st.app) { Audio2.stopVoix(); courant = { r: st.r, s: st.s }; rendre(); return; }
    if (st && st.garde) {
      if (Date.now() < quitterAvant) { history.back(); return; }
      quitterAvant = Date.now() + 2500; toast("Appuyez encore sur Retour pour quitter l'aventure");
      try { history.pushState(Object.assign({ app: 1, d: 0 }, courant), "", location.href); } catch (e) { }
    }
  });

  function toast(m) {
    const d = document.createElement("div"); d.className = "toast"; d.dataset.t = Date.now(); d.setAttribute("role", "status"); d.textContent = m;
    document.body.appendChild(d); setTimeout(() => d.remove(), 2600);
  }
  const barre = (titre, retour) => '<div class="bar">' + (retour === false ? "" : '<button class="ib" data-a="retour" aria-label="Retour">&#8592;</button>') +
    '<span class="titre">' + esc(titre) + '</span><button class="ib" data-a="son" aria-label="Son">' + (Store.get("son") ? "Son ✓" : "Son") + '</button></div>';
  const bulle = (o, id) => '<div class="guide fade">' + Art.papang(id === "joie" ? "joie" : "") +
    '<div class="bulle"><span>' + esc(t(o)) + '</span>' + (lang() === "kr" && o.kr ? '<span class="kr">' + esc(o.fr) + '</span>' : "") +
    '<button class="lien" data-a="voix" data-txt="' + esc(o.fr) + '">Écouter</button></div></div>';

  // ============================================================
  // ÉCRANS
  // ============================================================
  const ECRANS = {};

  // ----- Le projet (lisible en 20 s) -----
  ECRANS.projet = () => {
    const pr = C.projet;
    return '<div class="hero">' + Art.papang() + '<div><div class="kicker" style="color:#ffc93c">' + esc(pr.kicker) + '</div><h1>' + esc(CFG.titre) + '</h1><p>' + esc(pr.sous) + '</p></div></div>' +
      '<ul class="points">' + pr.points.map((p, i) => '<li><span class="puce">' + (i + 1) + '</span><span><b>' + esc(p[0]) + '</b> : ' + esc(p[1]) + '</span></li>').join("") + '</ul>' +
      '<button class="btn" data-a="go" data-r="accueil">Jouer la démo</button>' +
      '<p class="doux">' + esc(pr.demo) + '</p>' +
      '<button class="btn second" data-a="go" data-r="sdis">Pour le SDIS</button>' +
      '<div class="centre"><button class="lien" data-a="go" data-r="config">Réglage d\'une caserne</button> · <button class="lien" data-a="go" data-r="qr">QR de départ</button></div>' +
      '<p class="doux centre">' + esc(CFG.version) + '</p>';
  };

  // ----- Accueil du visiteur (QR de départ) -----
  ECRANS.accueil = () => {
    const a = C.accueil, l = lang();
    return barre(t(a.caserne) + " · " + nomCaserne()) +
      '<div class="hero">' + Art.papang() + '<div><div class="kicker" style="color:#ffc93c">' + esc(t(a.caserne)) + " " + esc(nomCaserne()) + '</div><h1>' + esc(t(a.titre)) + '</h1><p>' + esc(t(C.guide.qui)) + '</p></div></div>' +
      '<label class="champ" for="prenom">' + esc(t(a.prenom)) + '</label><input type="text" id="prenom" maxlength="24" autocomplete="off" value="' + esc(Store.get("prenom")) + '" placeholder="Ex. : Maëlys">' +
      '<label class="champ">' + esc(t(a.langue)) + '</label><div class="seg"><button data-a="lang" data-l="fr" aria-pressed="' + (l === "fr") + '">Français</button><button data-a="lang" data-l="kr" aria-pressed="' + (l === "kr") + '">' + esc(C.UI.kreol) + '</button></div>' +
      '<p class="doux">Durée : 30 à 40 minutes, de stand en stand. Un téléphone par famille suffit.</p>' +
      '<button class="btn" data-a="partir">' + esc(t(a.go)) + '</button>';
  };

  // ----- Intro du guide -----
  let introI = 0;
  ECRANS.intro = () => {
    const o = C.intro[introI];
    return barre(C.guide.nom) + '<div style="height:12vh"></div>' + bulle(o, introI === 2 ? "joie" : "") +
      '<p class="doux centre">' + (introI + 1) + ' / ' + C.intro.length + '</p>' +
      '<button class="btn" data-a="intro">' + esc(t(C.UI.suivant)) + '</button>';
  };

  // ----- Carte des étapes -----
  ECRANS.carte = () => {
    const f = Store.faits(), pieces = C.etapes.filter(e => f[e.id]).map(e => e.id), nx = prochaine();
    const ligne = e => {
      const fait = f[e.id], ok = jouable(e.id), cls = fait ? "fait" : ok ? "" : "verrou";
      return '<button class="et ' + cls + '" data-a="etape" data-id="' + e.id + '"><span class="num" style="background:' + Art.COULEURS[e.id - 1] + '">' + Art.picto(e.id) + '</span>' +
        '<span class="txt"><b>' + esc(t(e.titre)) + '</b><small>' + esc(e.stand) + ' · ' + e.duree + ' ' + C.UI.minutes + '</small><br><small>' +
        (fait ? '<span class="tag ok">' + esc(C.UI.badgeGagne) + ' : ' + esc(t(e.valeur)) + '</span>' : ok ? '<span class="tag">' + esc(C.UI.jouable) + '</span>' : esc(C.UI.verrou)) +
        '</small></span>' + (ok || fait ? "" : Art.cadenas()) + '</button>';
    };
    return barre(t(C.accueil.caserne) + " · " + nomCaserne()) +
      '<div class="progress carte">' + Art.ecusson(pieces, 92) + '<div><h2 style="margin:0">L\'écusson de ' + esc(Store.get("prenom") || "l'équipe") + '</h2><p class="doux">Chaque stand ajoute une pièce et une valeur des pompiers.</p></div></div>' +
      '<ul class="etapes">' + etapesActives().map(e => '<li>' + ligne(e) + '</li>').join("") +
      '<li><button class="et verrou" data-a="ceremonie"><span class="num" style="background:#b8862b">' + Art.picto(7) + '</span><span class="txt"><b>' + esc(C.ceremonie.titre) + '</b><small>' + esc(C.UI.verrou) + '</small></span>' + Art.cadenas() + '</button></li></ul>' +
      (nx && jouable(nx.id) ? '<button class="btn" data-a="etape" data-id="' + nx.id + '">Étape ' + nx.id + ' : ' + esc(t(nx.titre)) + '</button>'
        : '<button class="btn vert" data-a="go" data-r="fin">Voir la fin de la démo</button>');
  };

  // ----- Étape verrouillée : aperçu -----
  ECRANS.verrou = () => {
    const e = C.etapes.find(x => x.id === +courant.s) || C.etapes[2];
    return barre(C.UI.etape + " " + e.id) +
      '<div class="carte fade"><span class="tag">' + esc(C.UI.verrou) + '</span><h2>' + esc(t(e.titre)) + '</h2><p><b>Stand :</b> ' + esc(e.stand) + '</p><p>' + esc(e.accroche) + '</p>' +
      '<p><b>Valeur gagnée :</b> ' + esc(t(e.valeur)) + ' · environ ' + e.duree + ' ' + C.UI.minutes + '</p></div>' +
      bulle({ fr: "Cette étape s'ouvre dans l'application complète. Pour la démo, deux étapes vous attendent déjà !" }) +
      '<button class="btn second" data-a="retour">' + esc(t(C.UI.retour)) + '</button>';
  };
  ECRANS.ceremonieApercu = () => barre(C.ceremonie.titre) +
    '<div class="carte fade"><span class="tag">' + esc(C.UI.verrou) + '</span><h2>' + esc(C.ceremonie.titre) + '</h2><p>' + esc(C.ceremonie.accroche) + '</p></div>' +
    '<button class="btn vert" data-a="go" data-r="fin">Voir l\'aperçu de la fin</button><button class="btn second" data-a="retour">' + esc(t(C.UI.retour)) + '</button>';

  // ============================================================
  // ÉTAPE 1 · Allô, le 18 !
  // ============================================================
  let E1 = null;
  function e1Init() { E1 = { ph: 0, b: 0, num: "", q: 0, essai: false, msg: null, voirScene: false, t0: Date.now() }; Store.Stats.debut(1); }
  function routeEngin() {
    const pc = Math.min(100, Math.round(E1.q / C.st1.questions.length * 100));
    return '<div class="route" aria-label="Progression des secours"><span class="but">N° 7</span>' + Art.engin().replace('class="engin"', 'class="engin" style="left:calc(' + pc + '% * .72)"') + '</div>';
  }
  function ecranE1() {
    const s = C.st1, ph = E1.ph, titre = C.UI.etape + " 1 · " + t(C.etapes[0].titre);
    if (ph === 0) return barre(titre) + bulle(s.brief[E1.b]) + '<button class="btn" data-a="e1" data-x="brief">' + esc(t(C.UI.suivant)) + '</button>';
    if (ph === 1) return barre(titre) + '<div class="relais fade"><div class="gros" aria-hidden="true">&#128064;</div><h2>' + esc(t(s.relaisTemoin)) + '</h2>' +
      '<button class="btn" data-a="e1" data-x="scene">Je suis le témoin</button></div>';
    if (ph === 2) return barre(titre) + '<p class="kicker">Témoin</p><p><b>' + esc(t(s.consigneTemoin)) + '</b></p>' + Art.sceneTemoin() +
      '<button class="btn" data-a="e1" data-x="vu">J\'ai tout vu</button>';
    if (ph === 3) return barre(titre) + '<div class="relais fade"><div class="gros" aria-hidden="true">&#128222;</div><h2>' + esc(t(s.relaisAppelant)) + '</h2>' +
      '<button class="btn" data-a="e1" data-x="appelant">Je suis l\'appelant</button></div>';
    if (ph === 4) return barre(titre) + '<p class="kicker">Appelant</p><h2>' + esc(s.numero) + '</h2>' +
      '<div class="ecranTel" aria-live="polite">' + (esc(E1.num) || "&nbsp;") + '</div>' + (E1.msg ? '<div class="retour essai" role="status">' + esc(E1.msg) + '</div>' : "") +
      '<div class="pave">' + ["1", "2", "3", "4", "5", "6", "7", "8", "9"].map(d => '<button data-a="tch" data-d="' + d + '">' + d + '</button>').join("") +
      '<button class="eff" data-a="tch" data-d="X" aria-label="Effacer">Effacer</button><button data-a="tch" data-d="0">0</button><button class="appel" data-a="appeler" aria-label="Appeler">&#9990;</button></div>';
    if (ph === 5) {
      const q = s.questions[E1.q];
      return barre(titre) + '<div class="appelEnCours"><span class="pt"></span>En ligne avec le ' + esc(E1.num) + '</div>' + routeEngin() +
        (E1.q === 0 && E1.decro ? '<div class="retour bon" role="status">' + esc(E1.decro) + '</div>' : "") + '<p class="kicker">Info ' + (E1.q + 1) + '/4 · ' + esc(q.info) + '</p><div class="operateur">« ' + esc(q.q) + ' »</div>' +
        '<p class="doux">L\'appelant demande au témoin, puis choisit :</p>' +
        '<div class="choix">' + q.r.map((r, i) => '<button data-a="rep1" data-i="' + i + '">' + esc(r[0]) + '</button>').join("") + '</div>' +
        (E1.msg ? '<div class="retour ' + E1.msg[0] + '" role="status">' + esc(E1.msg[1]) + '</div>' : "") +
        (E1.msg && E1.msg[0] === "bon" ? '<button class="btn" data-a="e1" data-x="qsuiv">' + esc(t(C.UI.suivant)) + '</button>' : "") +
        '<button class="lien" data-a="e1" data-x="revoir">' + esc(s.revoir) + '</button>' + (E1.voirScene ? '<div class="carte">' + Art.sceneTemoin() + '</div>' : "");
    }
    if (ph === 6) return barre(titre) + '<div class="centre fade"><h2><span class="sirene" aria-hidden="true"></span>' + esc(s.enRoute) + '</h2>' + Art.engin().replace('class="engin"', 'class="engin" style="width:200px;height:100px"') +
      '</div>' + bulle({ fr: "Vous avez donné les 4 infos : l'adresse, ce qui se passe, combien de personnes, et vous avez écouté. Grâce à vos infos précises, les secours sont en route !" }, "joie") +
      '<button class="btn" data-a="e1" data-x="savoir">' + esc(t(C.UI.suivant)) + '</button>';
    if (ph === 7) { const v = s.savoir; return barre(titre) + '<p class="kicker">Le vrai savoir</p><h2>' + esc(v.titre) + '</h2>' +
      '<div class="infos4">' + v.infos.map(i => '<div><b>' + esc(i[0]) + '</b>' + esc(i[1]) + '</div>').join("") + '</div>' +
      '<div class="carte"><p><b>' + esc(v.twist) + '</b></p><ul class="numeros">' + v.numeros.map(n => '<li><b>' + n[0] + '</b>' + esc(n[1]) + '</li>').join("") + '</ul><p class="doux">' + esc(v.gratuit) + '</p><p class="doux">' + esc(v.rappel) + '</p></div>' +
      '<button class="btn" data-a="e1" data-x="defi">' + esc(t(C.UI.suivant)) + '</button>'; }
    if (ph === 8) return barre(titre) + bulle(s.defiEnfant) + '<div class="carte"><p class="doux">' + esc(s.questionStand) + '</p></div>' +
      '<button class="btn vert" data-a="e1" data-x="badge">' + esc(s.defiOui) + '</button><button class="btn second" data-a="e1" data-x="badge">' + esc(s.defiApprendre) + '</button>';
    return ecranBadge(1, s.valeurTxt);
  }

  // ============================================================
  // ÉTAPE 2 · L'engin et la tenue
  // ============================================================
  let E2 = null;
  function e2Init() { E2 = { ph: 0, b: 0, m: 0, msg: null, pris: [], essais: [], ari: null, n: 4, t0: Date.now(), premier: true }; Store.Stats.debut(2); }
  function ecranE2() {
    const s = C.st2, ph = E2.ph, titre = C.UI.etape + " 2 · " + t(C.etapes[1].titre);
    if (ph === 0) return barre(titre) + bulle(s.brief[E2.b]) + '<button class="btn" data-a="e2" data-x="brief">' + esc(t(C.UI.suivant)) + '</button>';
    if (ph === 1) {
      const m = s.missions[E2.m];
      return barre(titre) + '<p class="kicker">Mission ' + (E2.m + 1) + '/3</p><p><b>' + esc(t(s.missionConsigne)) + '</b></p>' + Art.mission(m) +
        '<p style="margin-top:12px"><b>' + esc(s.missionQuestion) + '</b></p><div class="choix">' +
        Object.keys(s.engins).map(k => { const e = s.engins[k]; return '<button data-a="eng" data-k="' + k + '"><span class="enginCarte">' + Art.engin(k === "ccf" ? "#b5371f" : k === "vsav" ? "#e0452b" : "#c8321b") + '<span><b>' + e.sigle + '</b> · ' + esc(e.nom) + '<br><small class="doux">' + esc(e.txt) + '</small></span></span></button>'; }).join("") + '</div>' +
        (E2.msg ? '<div class="retour ' + E2.msg[0] + '" role="status">' + esc(E2.msg[1]) + '</div>' : "") +
        (E2.msg && E2.msg[0] === "bon" ? '<button class="btn" data-a="e2" data-x="msuiv">' + esc(t(C.UI.suivant)) + '</button>' : "");
    }
    if (ph === 2) {
      const bons = s.items.filter(i => i[2]).length, ok = E2.pris.length;
      return barre(titre) + '<h2>' + esc(s.tenueTitre) + '</h2><p><b>' + esc(t(s.tenueConsigne)) + '</b></p>' +
        '<div class="tenue">' + Art.pompier(E2.pris) + '<div><div class="compteur" aria-live="polite">' + ok + ' / ' + bons + '</div><p class="doux">' + esc(s.varie) + '</p></div></div>' +
        '<div class="grilleItems">' + s.items.map(i => '<button data-a="item" data-k="' + i[0] + '" class="' + (E2.pris.includes(i[0]) ? "pris" : E2.essais.includes(i[0]) ? "essai" : "") + '" aria-label="' + esc(i[1]) + '">' + Art.item(i[0], i[1]) + '</button>').join("") + '</div>' +
        (E2.msg ? '<div class="retour ' + E2.msg[0] + '" role="status">' + esc(E2.msg[1]) + '</div>' : "") +
        (ok === bons ? '<button class="btn" data-a="e2" data-x="ari">' + esc(t(C.UI.suivant)) + '</button>' : "");
    }
    if (ph === 3) return barre(titre) + '<div class="tenue">' + Art.pompier(s.items.filter(i => i[2]).map(i => i[0])) + '<p><b>' + esc(s.questionAdulte) + '</b></p></div>' +
      '<div class="choix">' + s.reponsesAri.map((r, i) => '<button data-a="ari" data-i="' + i + '">' + esc(r[0]) + '</button>').join("") + '</div>' +
      (E2.msg ? '<div class="retour ' + E2.msg[0] + '" role="status">' + esc(E2.msg[1]) + '</div>' : "") +
      (E2.msg && E2.msg[0] === "bon" ? '<button class="btn" data-a="e2" data-x="savoir">' + esc(t(C.UI.suivant)) + '</button>' : "");
    if (ph === 4) return barre(titre) + '<p class="kicker">Le vrai savoir</p><h2>' + esc(s.savoir.titre) + '</h2><div class="carte"><p>' + esc(s.savoir.txt) + '</p><p>' + esc(s.savoir.plus) + '</p></div>' +
      '<div class="carte"><p class="kicker">Défi du stand</p><p><b>' + esc(s.defiStand) + '</b></p><div class="stepper"><button data-a="n" data-d="-1" aria-label="Moins">&minus;</button><output aria-live="polite">' + E2.n + '</output><button data-a="n" data-d="1" aria-label="Plus">+</button></div>' +
      '<button class="btn vert" data-a="e2" data-x="defi">' + esc(s.defiValider) + '</button></div>';
    if (ph === 5) return barre(titre) + bulle({ fr: s.defiBravo(E2.n) }, "joie") + '<button class="btn" data-a="e2" data-x="badge">' + esc(t(C.UI.suivant)) + '</button>';
    return ecranBadge(2, s.valeurTxt);
  }

  // ----- Badge de fin d'étape -----
  function ecranBadge(id, txt) {
    const e = C.etapes[id - 1], pieces = C.etapes.filter(x => Store.faits()[x.id]).map(x => x.id);
    return barre(C.UI.etape + " " + id + " · " + C.UI.badgeGagne) + '<div class="badge fade"><p class="kicker">' + esc(C.UI.badgeGagne) + '</p>' +
      '<div class="medaille" style="background:' + Art.COULEURS[id - 1] + '"><small>Valeur</small>' + esc(t(e.valeur)) + '</div><p><b>' + esc(txt) + '</b></p>' +
      '<p class="doux">' + esc(C.UI.piece) + ' n° ' + id + ' :</p>' + Art.ecusson(pieces, 120) + '</div>' +
      '<button class="btn" data-a="apresBadge">' + esc(t(C.UI.suivant)) + '</button>';
  }

  // ----- Marche vers le stand suivant (GPS jamais : un bouton suffit) -----
  ECRANS.marche = () => {
    const nx = prochaine(), m = C.marche;
    if (!nx) return ECRANS.fin();
    const ok = jouable(nx.id);
    return barre(t(m.titre)) + '<div class="relais fade">' + Art.papang() + '<h2>' + esc(t(m.titre)) + '</h2>' +
      '<div class="carte" style="width:100%"><p class="kicker">' + C.UI.etape + ' ' + nx.id + '</p><h3>' + esc(t(nx.titre)) + '</h3><p>' + esc(nx.stand) + '</p>' + (ok ? "" : '<p><span class="tag">' + esc(C.UI.verrou) + '</span></p>') + '</div>' +
      (ok ? '<button class="btn" data-a="etape" data-id="' + nx.id + '">' + esc(t(m.arrive)) + '</button><p class="doux">' + esc(m.aide) + '</p>'
        : '<p class="doux">Dans la démo, l\'aventure s\'arrête ici. Voici la fin prévue :</p><button class="btn vert" data-a="go" data-r="fin">Voir la fin de la démo</button>') +
      '<button class="lien" data-a="go" data-r="carte">Voir toutes les étapes</button></div>';
  };

  // ----- Fin (aperçu de la cérémonie + brevet + invitation JSP/volontariat) -----
  ECRANS.fin = () => {
    const f = C.fin, faits = Store.faits(), pieces = C.etapes.filter(e => faits[e.id]).map(e => e.id), prom = Store.get("promesse") || "";
    if (!ECRANS._finVue) { ECRANS._finVue = 1; Store.Stats.findemo(); setTimeout(() => Audio2.Sfx.fanfare(), 150); }
    return barre(f.kicker) + '<p class="kicker">' + esc(f.kicker) + '</p><h1>' + esc(f.titre) + '</h1><p class="doux">' + esc(f.sous) + '</p>' +
      '<div class="brevet fade">' + Art.papang("joie").replace('class="papang"', 'class="papang" style="width:84px;height:84px"') + '<h2>' + esc(f.brevet) + '</h2><p class="doux">' + esc(f.decerne) + '</p>' +
      '<div class="nom">' + esc(Store.get("prenom") || "Petit sapeur-pompier") + '</div><p class="doux">' + esc(t(C.accueil.caserne)) + ' ' + esc(nomCaserne()) + '</p>' + Art.ecusson(pieces, 110) +
      '<div class="valeurs">' + C.etapes.map(e => '<span class="' + (faits[e.id] ? "" : "a-venir") + '" style="background:' + Art.COULEURS[e.id - 1] + '">' + esc(t(e.valeur)) + '</span>').join("") + '</div></div>' +
      '<div class="carte promesse"><h3>' + esc(f.promesseTitre) + '</h3>' + f.promesses.map((p, i) => '<label><input type="checkbox" data-a="prom" data-i="' + i + '"' + (prom.includes(i) ? " checked" : "") + '> ' + esc(p) + '</label>').join("") +
      (prom.length === 3 ? '<div class="retour bon" role="status">' + esc(f.promesseOk) + '</div>' : "") + '</div>' +
      '<div class="carte"><p class="kicker">Et après ?</p><p><b>' + esc(f.jsp) + '</b></p><p>' + esc(f.spv) + '</p><p class="doux">' + esc(f.contact) + '</p>' +
      '<button class="btn bleu" data-a="jsp">' + esc(f.jspBouton) + '</button></div>' +
      '<button class="btn second" data-a="go" data-r="projet">Le projet</button><button class="btn second" data-a="go" data-r="sdis">Pour le SDIS</button>';
  };

  // ----- Pour le SDIS -----
  ECRANS.sdis = () => {
    const fict = [["Familles qui démarrent", 412], ["Familles qui terminent", 356], ["« Je veux en savoir plus » (JSP / volontariat)", 61]];
    const parEtape = [[1, 96], [2, 93], [3, 90], [4, 88], [5, 87], [6, 86]];
    return barre("Pour le SDIS") +
      '<div class="carte"><p class="kicker">Mutualisation</p><h2>Une appli commune, réglée par chaque caserne</h2>' +
      '<p>Le contenu (scénario, gestes, textes, sons) est écrit une fois avec le SDIS. Chaque centre de secours met son nom et coche les stands qu\'il propose : le QR de départ emporte ce réglage.</p>' +
      '<p>Une nouvelle étape, un nouveau message de prévention ? Ajouté une fois, il arrive dans toutes les casernes.</p>' +
      '<p class="doux">Repère : l\'île compte 28 centres d\'incendie et de secours (source : sdis974.re, à valider avec le SDIS).</p>' +
      '<button class="btn bleu petit" data-a="go" data-r="config">Ouvrir le réglage d\'une caserne</button></div>' +
      '<div class="carte"><p class="kicker">Statistiques</p><span class="tag fictif">Données fictives · exemple d\'une journée</span>' +
      '<table class="t">' + fict.map(r => '<tr><td>' + esc(r[0]) + '</td><th>' + r[1] + '</th></tr>').join("") + '<tr><td>Durée moyenne du parcours</td><th>34 min</th></tr></table>' +
      '<p class="doux" style="margin-top:10px">Part des familles qui terminent chaque étape (fictif) :</p><div class="barres">' +
      parEtape.map(p => '<div><span class="l">Étape ' + p[0] + '</span><span class="b" style="width:' + (p[1] * 1.6) + 'px"></span><span>' + p[1] + ' %</span></div>').join("") + '</div>' +
      '<p class="doux">Compteurs anonymes : ni nom, ni prénom, ni téléphone. Le prénom de l\'enfant reste sur le téléphone de la famille.</p>' +
      '<button class="lien" data-a="go" data-r="stats">Voir les compteurs réels de ce téléphone</button></div>' +
      '<div class="carte"><p class="kicker">Recrutement volontaire</p><p>Fin de parcours : invitation aux jeunes sapeurs-pompiers et au volontariat (dès 16 ans), avec le contact de la caserne.</p>' +
      '<p><b>Contact recrutement :</b> à compléter par le SDIS (lien, téléphone ou formulaire officiel).</p></div>' +
      '<div class="carte"><p class="kicker">Version classe / école</p><p>Le même parcours en classe : chaque stand devient une affiche dans la cour, les élèves jouent par équipes de deux, l\'enseignant lance la cérémonie à la fin.</p>' +
      '<p class="doux">Contenu à construire avec le SDIS et les enseignants : premiers gestes, numéros d\'urgence, risques de l\'île.</p></div>' +
      '<button class="btn" data-a="go" data-r="accueil">Jouer la démo</button>';
  };

  // ----- Réglage d'une caserne -----
  ECRANS.config = () => {
    const c = caserne(), url = urlDepart(c);
    return barre("Réglage d'une caserne") +
      '<p class="doux">Ce réglage reste sur ce téléphone ; le QR de départ emporte le nom et les stands choisis vers chaque visiteur.</p>' +
      '<label class="champ" for="cnom">Nom de la caserne</label><input type="text" id="cnom" maxlength="60" value="' + esc(c.nom) + '" placeholder="Ex. : Centre de secours de …">' +
      '<label class="champ">Stands proposés le jour J</label><div class="casesEtapes carte">' +
      C.etapes.map(e => '<label><input type="checkbox" data-a="cstand" value="' + e.id + '"' + (c.etapes.includes(e.id) ? " checked" : "") + '> <span><b>' + e.id + '. ' + esc(t(e.titre)) + '</b><br><small class="doux">' + esc(e.stand) + '</small></span></label>').join("") + '</div>' +
      '<button class="btn" data-a="csave">Enregistrer</button>' +
      '<div class="qrcarte">' + QR.svg(url, { taille: 220 }) + '<h3>QR de départ · ' + esc(c.nom || "caserne") + '</h3><code>' + esc(url) + '</code></div>' +
      '<button class="btn second" data-a="go" data-r="carte">Voir le parcours comme un visiteur</button>';
  };
  function urlDepart(c) {
    return baseURL() + "?station=depart" + (c.nom ? "&c=" + encodeURIComponent(c.nom) : "") + "&e=" + c.etapes.join("");
  }

  // ----- QR de départ et panneaux de stands à imprimer (?station=qr) -----
  ECRANS.qr = () => {
    const c = caserne();
    return barre("À imprimer") + '<div class="qrcarte">' + QR.svg(urlDepart(c), { taille: 220 }) + '<h3>' + esc(CFG.titre) + '</h3><p>Scanne-moi pour commencer l\'aventure</p><code>' + esc(urlDepart(c)) + '</code></div>' +
      '<p class="doux">Un seul QR, à l\'entrée. Sur chaque stand, un panneau numéroté :</p>' +
      etapesActives().map(e => '<div class="panneau"><div class="n">' + e.id + '</div><b>' + esc(t(e.titre)) + '</b><p class="doux">Ti Papang vous attend ici · ' + esc(e.stand) + '</p></div>').join("") +
      '<button class="btn noprint" data-a="imprimer">Imprimer</button>';
  };

  // ----- Compteurs anonymes de ce téléphone (?station=stats) -----
  ECRANS.stats = () => {
    const s = Store.Stats.lire();
    return barre("Compteurs de ce téléphone") + '<p class="doux">Compteurs anonymes, enregistrés seulement sur ce téléphone.</p><table class="t">' +
      '<tr><td>Parties lancées</td><th>' + s.sessions + '</th></tr>' +
      C.etapes.filter(e => jouable(e.id)).map(e => '<tr><td>Étape ' + e.id + ' : démarrée / terminée</td><th>' + (s.debut[e.id] || 0) + ' / ' + (s.fin[e.id] || 0) + '</th></tr>' +
        '<tr><td>Étape ' + e.id + ' : durée moyenne</td><th>' + (s.fin[e.id] ? Math.round(s.duree[e.id] / s.fin[e.id] / 60 * 10) / 10 + ' min' : "–") + '</th></tr>').join("") +
      '<tr><td>Réponses trouvées du premier coup</td><th>' + Object.values(s.ok1).reduce((a, b) => a + b, 0) + ' / ' + Object.values(s.n).reduce((a, b) => a + b, 0) + '</th></tr>' +
      '<tr><td>Fins de démo vues</td><th>' + s.findemo + '</th></tr><tr><td>« Je veux en savoir plus »</td><th>' + s.jsp + '</th></tr>' +
      '<tr><td>Langues</td><th>' + esc(Object.entries(s.langues).map(x => x[0] + " " + x[1]).join(" · ") || "–") + '</th></tr></table>' +
      '<button class="btn second" data-a="statsRaz">Remettre les compteurs à zéro</button>';
  };

  ECRANS.etape = () => (+courant.s === 1 ? ecranE1() : ecranE2());

  // ============================================================
  // RENDU
  // ============================================================
  function rendre() {
    let r = courant.r;
    if (r === "etape") {
      const id = +courant.s;
      if (!jouable(id)) { courant = { r: "verrou", s: id }; r = "verrou"; }
      else if (id === 1 && !E1) e1Init(); else if (id === 2 && !E2) e2Init();
    }
    if (r !== "fin") ECRANS._finVue = 0;
    const f = ECRANS[r] || ECRANS.projet;
    app().innerHTML = f() + (DEMO ? demoBar() : "");
    document.querySelectorAll(".toast").forEach(x => { if (Date.now() - x.dataset.t > 1500) x.remove(); });
    document.title = CFG.titre;
    window.scrollTo(0, 0);
    const h = app().querySelector("h1,h2"); if (h) { h.setAttribute("tabindex", "-1"); }
  }
  const demoBar = () => '<nav class="demobar noprint" aria-label="Raccourcis de démo">' +
    [["projet", "Projet"], ["accueil", "Accueil"], ["e1", "Étape 1"], ["e2", "Étape 2"], ["carte", "Carte"], ["fin", "Fin"], ["sdis", "SDIS"], ["config", "Caserne"]]
      .map(b => '<button data-a="demo" data-r="' + b[0] + '">' + b[1] + '</button>').join("") + '<button data-a="demo" data-r="raz">Réinit.</button></nav>';

  // ---------- fin d'étape ----------
  function finEtape(id, t0) {
    Store.fait(id); Store.Stats.fin(id, (Date.now() - t0) / 1000);
    Audio2.Sfx.badge(); Audio2.vibre([60, 40, 120]);
  }

  // ============================================================
  // ACTIONS
  // ============================================================
  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-a]"); if (!b) return;
    const a = b.dataset.a; Audio2.Sfx.unlock();
    switch (a) {
      case "go": Audio2.Sfx.tap(); go(b.dataset.r); break;
      case "retour": Audio2.Sfx.tap(); Audio2.stopVoix(); if (history.state && history.state.app && history.state.d > 0) history.back(); else go(Store.get("intro") && courant.r !== "carte" ? "carte" : "projet", null, "replace"); break;
      case "son": Store.set("son", !Store.get("son")); if (!Store.get("son")) Audio2.stopVoix(); rendre(); break;
      case "voix": Audio2.parle("bulle", lang(), b.dataset.txt).then(m => { if (m === "aucune") toast("Lecture à voix haute : l'adulte lit la bulle."); }); break;
      case "lang": Store.set("lang", b.dataset.l); rendre(); break;
      case "partir": {
        const p = ($("#prenom") || {}).value || ""; Store.set("prenom", p.trim().slice(0, 24));
        Store.Stats.session(lang()); Audio2.Sfx.sirene(); introI = 0; go("intro"); break;
      }
      case "intro": Audio2.Sfx.page(); if (introI < C.intro.length - 1) { introI++; rendre(); } else { Store.set("intro", true); go("carte"); } break;
      case "etape": {
        const id = +b.dataset.id; Audio2.Sfx.tap();
        if (!jouable(id)) { go("verrou", id); break; }
        if (Store.faits()[id]) { toast("Étape déjà gagnée : on la rejoue !"); }
        if (id === 1) e1Init(); else e2Init();
        go("etape", id); break;
      }
      case "ceremonie": Audio2.Sfx.tap(); go("ceremonieApercu"); break;
      // ----- étape 1 -----
      case "e1": {
        const x = b.dataset.x; Audio2.Sfx.page(); E1.msg = null;
        if (x === "brief") { if (E1.b < C.st1.brief.length - 1) E1.b++; else E1.ph = 1; }
        else if (x === "scene") E1.ph = 2; else if (x === "vu") E1.ph = 3; else if (x === "appelant") E1.ph = 4;
        else if (x === "qsuiv") { E1.q++; E1.essai = false; E1.voirScene = false; if (E1.q >= C.st1.questions.length) { E1.ph = 6; Audio2.Sfx.sirene(); Audio2.vibre([200, 100, 200]); } }
        else if (x === "revoir") { E1.voirScene = !E1.voirScene; E1.msg = null; }
        else if (x === "savoir") E1.ph = 7; else if (x === "defi") E1.ph = 8;
        else if (x === "badge") { E1.ph = 9; finEtape(1, E1.t0); }
        rendre(); break;
      }
      case "tch": { const d = b.dataset.d; Audio2.Sfx.tap(); if (d === "X") E1.num = E1.num.slice(0, -1); else if (E1.num.length < 4) E1.num += d; E1.msg = null; rendre(); break; }
      case "appeler": {
        const n = C.st1.numeros[E1.num];
        if (!E1.num) { E1.msg = "Composez d'abord un numéro."; rendre(); break; }
        if (n && n.ok) { Audio2.Sfx.sonnerie(); setTimeout(() => Audio2.Sfx.decroche(), 900); E1.ph = 5; E1.q = 0; E1.msg = null; E1.decro = n.t; rendre(); }
        else { Audio2.Sfx.essai(); E1.msg = n ? n.t : "Les secours, c'est le 18 ou le 112. Essayez encore !"; E1.num = ""; rendre(); }
        break;
      }
      case "rep1": {
        const q = C.st1.questions[E1.q], r = q.r[+b.dataset.i];
        if (E1.msg && E1.msg[0] === "bon") break;
        if (r[1]) { Store.Stats.reponse(1, !E1.essai); Audio2.Sfx.ok(); E1.msg = ["bon", q.bravo]; Audio2.vibre(40); }
        else { E1.essai = true; Audio2.Sfx.essai(); E1.msg = ["essai", C.st1.encore]; }
        rendre();
        const bt = app().querySelectorAll('.choix button')[+b.dataset.i]; if (bt) bt.classList.add(r[1] ? "bon" : "essai");
        break;
      }
      // ----- étape 2 -----
      case "e2": {
        const x = b.dataset.x; Audio2.Sfx.page(); E2.msg = null;
        if (x === "brief") { if (E2.b < C.st2.brief.length - 1) E2.b++; else E2.ph = 1; }
        else if (x === "msuiv") { E2.m++; E2.premier = true; if (E2.m >= C.st2.missions.length) E2.ph = 2; }
        else if (x === "ari") { E2.ph = 3; E2.premier = true; }
        else if (x === "savoir") E2.ph = 4;
        else if (x === "defi") E2.ph = 5;
        else if (x === "badge") { E2.ph = 6; finEtape(2, E2.t0); }
        rendre(); break;
      }
      case "eng": {
        if (E2.msg && E2.msg[0] === "bon") break;
        const m = C.st2.missions[E2.m], k = b.dataset.k;
        if (k === m) { Store.Stats.reponse(2, E2.premier); Audio2.Sfx.ok(); E2.msg = ["bon", C.st2.missionBravo[m]]; }
        else { E2.premier = false; Audio2.Sfx.essai(); E2.msg = ["essai", C.st2.missionEncore]; }
        rendre(); break;
      }
      case "item": {
        const k = b.dataset.k, it = C.st2.items.find(i => i[0] === k);
        if (it[2]) { if (!E2.pris.includes(k)) { E2.pris.push(k); Audio2.Sfx.ok(); } E2.msg = ["bon", it[1] + " : c'est bien ça !"]; }
        else { if (!E2.essais.includes(k)) E2.essais.push(k); Audio2.Sfx.essai(); E2.msg = ["essai", C.st2.itemNon[k]]; }
        rendre(); break;
      }
      case "ari": {
        if (E2.msg && E2.msg[0] === "bon") break;
        const r = C.st2.reponsesAri[+b.dataset.i];
        if (r[1]) { Store.Stats.reponse(2, E2.premier); Audio2.Sfx.ok(); E2.msg = ["bon", C.st2.ariBravo]; } else { E2.premier = false; Audio2.Sfx.essai(); E2.msg = ["essai", C.st2.ariEncore]; }
        rendre(); break;
      }
      case "n": E2.n = Math.max(1, Math.min(12, E2.n + +b.dataset.d)); Audio2.Sfx.tap(); rendre(); break;
      case "apresBadge": {
        const nx = prochaine(); Audio2.Sfx.tap();
        if (courant.s == 1) E1 = null; else E2 = null;
        go(nx ? "marche" : "fin", null, "replace"); break;
      }
      case "jsp": Store.Stats.jsp(); toast("Le stand JSP de la caserne vous attend ! (lien officiel à compléter par le SDIS)"); break;
      case "imprimer": window.print(); break;
      case "csave": {
        const nom = ($("#cnom") || {}).value || "", et = [...app().querySelectorAll('input[data-a=cstand]:checked')].map(i => +i.value);
        if (!et.length) { toast("Cochez au moins un stand."); break; }
        Store.Caserne.ecrire({ nom: nom.trim().slice(0, 60), etapes: et }); toast("Réglage enregistré ✓"); rendre(); break;
      }
      case "statsRaz": Store.Stats.effacer(); rendre(); break;
      case "demo": {
        const r = b.dataset.r;
        if (r === "raz") { Store.reset(); E1 = E2 = null; toast("Partie remise à zéro"); go("projet"); }
        else if (r === "e1" || r === "e2") { const id = +r[1]; if (id === 1) e1Init(); else e2Init(); go("etape", id); }
        else go(r);
        break;
      }
    }
  });
  document.addEventListener("change", ev => {
    const b = ev.target;
    if (b.dataset && b.dataset.a === "prom") {
      let p = Store.get("promesse") || ""; const i = b.dataset.i;
      p = b.checked ? (p.includes(i) ? p : p + i) : p.replace(i, "");
      Store.set("promesse", p); if (p.length === 3) Audio2.Sfx.badge(); rendre();
    }
  });

  // ============================================================
  // DÉMARRAGE
  // ============================================================
  const st = P.get("station");
  let depart = "projet", s0 = null;
  if (st === "depart") depart = "accueil";
  else if (st === "qr" || st === "stats") depart = st;
  else if (st === "1" || st === "2") { depart = "etape"; s0 = +st; }
  try { history.replaceState({ garde: 1 }, "", location.href); } catch (e) { }
  go(depart, s0);
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => { });
})();
