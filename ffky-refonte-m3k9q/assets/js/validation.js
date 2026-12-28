/* Validation de la maquette par le bureau : avis par page, points à confirmer, récapitulatif à envoyer.
   Les réponses restent dans le navigateur jusqu'à l'envoi (WhatsApp, e-mail ou copie). */
(function () {
  "use strict";
  var PAGES = [
    ["index.html", "Accueil"], ["federation.html", "La fédération"], ["kundalini-yoga.html", "Le Kundalini Yoga"],
    ["origines.html", "Origines"], ["pratiquer.html", "Pratiquer"], ["pratiques-associees.html", "Pratiques associées"],
    ["trouver-un-cours.html", "Trouver un cours"], ["trouver-un-enseignant.html", "Trouver un enseignant"],
    ["sadhana.html", "Sadhana"], ["le-cours-de-la-ffky.html", "Le cours de la FFKY"], ["se-former.html", "Se former"],
    ["calendrier.html", "Calendrier"], ["evenement-breathwalk.html", "Fiches événement"], ["festival.html", "Festival"],
    ["actualites.html", "Actualités"], ["ressources.html", "Ressources"], ["adherer.html", "Adhérer"], ["contact.html", "Contact"]
  ];
  var CLE = "ffky-validation-v1";
  var ici = location.pathname.split("/").pop() || "index.html";
  if (ici.indexOf(".html") < 0) ici += ".html";
  if (/^evenement-/.test(ici)) ici = "evenement-breathwalk.html";
  if (/^actualites/.test(ici)) ici = "actualites.html";
  var rang = PAGES.findIndex(function (p) { return p[0] === ici; });
  if (rang < 0) return;
  var d = {};
  try { d = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) {}
  d.pages = d.pages || {}; d.nom = d.nom || "";
  function fiche(p) { return d.pages[p] || (d.pages[p] = { avis: "", note: "", points: {} }); }
  function garder() { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) {} }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function bouton(cls, txt, fn) { var b = el("button", cls, txt); b.type = "button"; b.addEventListener("click", fn); return b; }
  function faites() { return PAGES.filter(function (p) { return d.pages[p[0]] && d.pages[p[0]].avis; }).length; }

  var points = Array.prototype.map.call(document.querySelectorAll(".a-confirmer"), function (s, i) {
    var bloc = s.closest("li, article, figure"), t = bloc && bloc.querySelector("h2, h3, h4, strong");
    var texte = s.textContent.replace(/\s+/g, " ").trim();
    var nom = (t && !t.contains(s) ? t.textContent.replace(/\s+/g, " ").trim() + " : " : "") + texte;
    s.setAttribute("role", "button"); s.tabIndex = 0; s.classList.add("a-confirmer--actif");
    s.setAttribute("aria-label", nom + ". Répondre");
    function go(e) { e.preventDefault(); e.stopPropagation(); ouvrirPage(i); }
    s.addEventListener("click", go);
    s.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") go(e); });
    return { nom: nom, el: s };
  });

  var barre = el("aside", "vm-barre"); barre.setAttribute("aria-label", "Votre avis sur cette page");
  var info = el("p", "vm-info"), actions = el("div", "vm-actions");
  var bOui = bouton("vm-b vm-b--oui", "", function () { fiche(ici).avis = "ok"; garder(); maj(); });
  var bMod = bouton("vm-b vm-b--mod", "", function () { ouvrirPage(-1); });
  var bRec = bouton("vm-b vm-b--rec", "", ouvrirRecap);
  var suite = el("a", "vm-b vm-b--suite");
  actions.append(bOui, bMod, suite, bRec); barre.append(info, actions); document.body.appendChild(barre);
  document.documentElement.classList.add("vm-actif");

  function maj() {
    var a = fiche(ici).avis, n = faites();
    info.innerHTML = ""; info.append(el("strong", "", PAGES[rang][1]), el("span", "", " · " + n + (n > 1 ? " pages vues" : " page vue") + " sur " + PAGES.length));
    bOui.textContent = a === "ok" ? "✓ Page validée" : "Je valide cette page";
    bMod.textContent = a === "mod" ? "✎ Changement noté" : "Je demande un changement";
    bOui.setAttribute("aria-pressed", String(a === "ok")); bMod.setAttribute("aria-pressed", String(a === "mod"));
    var reste = PAGES.slice(rang + 1).concat(PAGES.slice(0, rang)).find(function (p) { return !(d.pages[p[0]] && d.pages[p[0]].avis); });
    suite.hidden = !a || !reste;
    if (reste) { suite.href = reste[0]; suite.textContent = "Page suivante : " + reste[1] + " →"; }
    bRec.textContent = n ? "Envoyer mes réponses (" + n + ")" : "Mes réponses";
    points.forEach(function (p, i) { p.el.classList.toggle("a-confirmer--ok", !!fiche(ici).points[p.nom + "#" + i]); });
  }

  var dlg = el("dialog", "vm-dlg"); document.body.appendChild(dlg);
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", function () { avisSelonNote(); maj(); });
  function avisSelonNote() {
    var f = fiche(ici);
    if (f.note) f.avis = "mod"; else if (f.avis === "mod") f.avis = "";
    garder();
  }
  function ouvrir(titre) {
    dlg.innerHTML = ""; var h = el("h2", "vm-titre", titre); h.id = "vm-titre"; dlg.setAttribute("aria-labelledby", "vm-titre");
    var x = bouton("vm-fermer", "×", function () { dlg.close(); }); x.setAttribute("aria-label", "Fermer");
    dlg.append(x, h);
  }
  function champ(label, val, lignes, fn) {
    var l = el("label", "vm-champ"); l.append(el("span", "", label));
    var c = el(lignes ? "textarea" : "input"); if (lignes) c.rows = lignes; c.value = val || "";
    c.addEventListener("input", function () { fn(c.value.trim()); garder(); }); l.append(c); dlg.append(l); return c;
  }
  function ouvrirPage(focus) {
    var f = fiche(ici), cible;
    ouvrir(PAGES[rang][1]);
    var note = champ("Le changement souhaité sur cette page", f.note, 4, function (v) { f.note = v; });
    if (focus < 0) cible = note;
    if (points.length) dlg.append(el("h3", "vm-sous", points.length > 1 ? "Les " + points.length + " points à confirmer" : "Le point à confirmer"));
    points.forEach(function (p, i) {
      var k = p.nom + "#" + i, c = champ(p.nom, f.points[k], 2, function (v) { if (v) f.points[k] = v; else delete f.points[k]; });
      if (i === focus) cible = c;
    });
    dlg.append(bouton("vm-b vm-b--oui vm-large", "Enregistrer", function () { dlg.close(); }));
    dlg.showModal(); if (cible) cible.focus();
  }
  function texte() {
    var t = "Maquette ffky.fr : réponses" + (d.nom ? " de " + d.nom : "") + "\n", ok = [], mod = [], vus = [];
    PAGES.forEach(function (p) {
      var f = d.pages[p[0]]; if (!f) return;
      if (f.avis === "ok") ok.push(p[1]);
      if (f.note) mod.push("- " + p[1] + " : " + f.note);
      Object.keys(f.points).forEach(function (k) { vus.push("- " + p[1] + ", " + k.replace(/#\d+$/, "") + " → " + f.points[k]); });
    });
    if (ok.length) t += "\nPages validées (" + ok.length + " sur " + PAGES.length + ") : " + ok.join(", ") + "\n";
    if (mod.length) t += "\nChangements demandés :\n" + mod.join("\n") + "\n";
    if (vus.length) t += "\nPoints confirmés :\n" + vus.join("\n") + "\n";
    return t;
  }
  function ouvrirRecap() {
    ouvrir("Mes réponses");
    champ("Votre prénom", d.nom, 0, function (v) { d.nom = v; liens(); });
    var ul = el("ul", "vm-liste");
    PAGES.forEach(function (p) {
      var f = d.pages[p[0]] || {}, li = el("li"), a = el("a", "", p[1]); a.href = p[0];
      li.append(a, el("span", "vm-etat vm-etat--" + (f.avis || "a"), f.avis === "ok" ? "✓ validée" : f.avis === "mod" ? "✎ changement" : "à regarder")); ul.append(li);
    });
    var z = el("div", "vm-envoi"), wa = el("a", "vm-b vm-b--oui", "Envoyer par WhatsApp"), ma = el("a", "vm-b vm-b--mod", "Envoyer par e-mail");
    wa.target = "_blank"; wa.rel = "noopener";
    var co = bouton("vm-b vm-b--rec", "Copier", function () {
      navigator.clipboard.writeText(texte()).then(function () { co.textContent = "✓ Copié"; });
    });
    function liens() {
      var t = encodeURIComponent(texte());
      wa.href = "https://wa.me/?text=" + t;
      ma.href = "mailto:aurelie.jonathanb@gmail.com?subject=" + encodeURIComponent("Maquette ffky.fr : mes réponses") + "&body=" + t;
    }
    liens(); z.append(wa, ma, co);
    dlg.append(el("p", "vm-aide", "Vos réponses partent à Jonathan quand vous choisissez un envoi. Pour WhatsApp, sélectionnez notre groupe."), z, ul);
    dlg.showModal();
  }
  maj();
})();
