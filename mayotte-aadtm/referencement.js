/* Prototype parcours de référencement : tout reste dans le navigateur. */
(function () {
  "use strict";
  var demandes = [
    { id: 1, nom: "Exemple : gîte de bord de mer", type: "Hébergement", commune: "Bouéni", mail: "contact@exemple-gite.yt", etat: "attente", date: "05/12/2026" },
    { id: 2, nom: "Exemple : sortie kayak dans le lagon", type: "Activité de loisirs ou nautique", commune: "Sada", mail: "bonjour@exemple-kayak.yt", etat: "validee", date: "02/12/2026" }
  ];
  var suivant = 3;
  var journal = [{ t: "02/12/2026", m: "Demande « Exemple : sortie kayak dans le lagon » validée par un administrateur." }];
  var $ = function (id) { return document.getElementById(id); };
  var libelle = { attente: "À examiner", validee: "Validée", complement: "Complément demandé" };

  function aujourdhui() {
    var d = new Date();
    return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear();
  }
  function txt(tag, cls, contenu) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (contenu != null) e.textContent = contenu;
    return e;
  }

  function rendre() {
    var liste = $("liste");
    liste.textContent = "";
    demandes.forEach(function (d) {
      var li = txt("li", "file__item file__item--" + d.etat);
      var tete = txt("div", "file__tete");
      tete.appendChild(txt("p", "file__nom", d.nom));
      tete.appendChild(txt("span", "etat etat--" + d.etat, libelle[d.etat]));
      li.appendChild(tete);
      li.appendChild(txt("p", "file__meta", d.type + " · " + d.commune + " · reçue le " + d.date));
      if (d.etat === "attente") {
        var actions = txt("div", "file__btns");
        var ok = txt("button", "btn btn--lagon btn--petit", "Valider");
        ok.type = "button";
        ok.setAttribute("aria-label", "Valider la demande " + d.nom);
        ok.addEventListener("click", function () { decider(d, "validee"); });
        var plus = txt("button", "btn btn--ghost btn--petit", "Demander un complément");
        plus.type = "button";
        plus.setAttribute("aria-label", "Demander un complément pour " + d.nom);
        plus.addEventListener("click", function () { decider(d, "complement"); });
        actions.appendChild(ok);
        actions.appendChild(plus);
        li.appendChild(actions);
      }
      liste.appendChild(li);
    });
    var n = { attente: 0, validee: 0, complement: 0 };
    demandes.forEach(function (d) { n[d.etat]++; });
    $("compteurs").textContent = n.attente + " à examiner · " + n.validee + " validée(s) · " + n.complement + " en attente de complément";
    var j = $("journal");
    j.textContent = "";
    journal.slice().reverse().forEach(function (e) { j.appendChild(txt("li", null, e.t + " · " + e.m)); });
  }

  function mail(objet, a, corps) {
    var ap = $("apercu");
    ap.textContent = "";
    var dl = txt("dl", "apercu__tete");
    [["De", "pro@mayotte-tourisme.com"], ["À", a], ["Objet", objet]].forEach(function (p) {
      dl.appendChild(txt("dt", null, p[0]));
      dl.appendChild(txt("dd", null, p[1]));
    });
    ap.appendChild(dl);
    corps.forEach(function (l) { ap.appendChild(txt("p", null, l)); });
  }

  function decider(d, etat) {
    d.etat = etat;
    if (etat === "validee") {
      journal.push({ t: aujourdhui(), m: "Demande « " + d.nom + " » validée par un administrateur." });
      mail("Votre établissement rejoint la base de l'offre touristique", d.mail, [
        "Bonjour,",
        "Bonne nouvelle : « " + d.nom + " » est validé et rejoint la base de l'offre touristique de Mayotte.",
        "Vous recevez sous peu vos accès à l'extranet Tourinsoft pour compléter votre fiche : photos, horaires, tarifs.",
        "L'équipe de l'AaDTM"
      ]);
    } else {
      journal.push({ t: aujourdhui(), m: "Complément demandé pour « " + d.nom + " »." });
      mail("Votre demande de référencement : un complément à nous transmettre", d.mail, [
        "Bonjour,",
        "Merci pour votre demande concernant « " + d.nom + " ». Pour la finaliser, pouvez-vous nous transmettre votre numéro SIRET et une photo de l'établissement ?",
        "Il vous suffit de répondre à cet e-mail.",
        "L'équipe de l'AaDTM"
      ]);
    }
    rendre();
  }

  function erreur(id, message) {
    var champ = $(id), zone = $(id + "-err");
    zone.textContent = message || "";
    if (message) champ.setAttribute("aria-invalid", "true"); else champ.removeAttribute("aria-invalid");
    return !message;
  }

  $("form-ref").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var nom = $("r-nom").value.trim(), type = $("r-type").value, commune = $("r-commune").value, m = $("r-mail").value.trim();
    var bons = [
      erreur("r-nom", nom ? "" : "Indiquez le nom de votre établissement."),
      erreur("r-type", type ? "" : "Choisissez un type d'activité."),
      erreur("r-commune", commune ? "" : "Choisissez votre commune."),
      erreur("r-mail", /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m) ? "" : "Indiquez un e-mail au format nom@domaine.yt."),
      erreur("r-ok", $("r-ok").checked ? "" : "Cochez la case pour que l'équipe puisse traiter votre demande.")
    ];
    var premier = ["r-nom", "r-type", "r-commune", "r-mail", "r-ok"][bons.indexOf(false)];
    if (premier) { $(premier).focus(); $("r-msg").className = "form-msg ko"; $("r-msg").textContent = "Quelques informations restent à compléter."; return; }
    var d = { id: suivant++, nom: nom, type: type, commune: commune, mail: m, etat: "attente", date: aujourdhui() };
    demandes.unshift(d);
    journal.push({ t: aujourdhui(), m: "Nouvelle demande reçue : « " + nom + " » (" + commune + ")." });
    mail("Nous avons bien reçu votre demande de référencement", m, [
      "Bonjour,",
      "Merci : votre demande pour « " + nom + " » est bien arrivée à l'AaDTM.",
      "L'équipe l'examine et vous écrit avec sa décision.",
      "L'équipe de l'AaDTM"
    ]);
    $("r-msg").className = "form-msg ok";
    $("r-msg").textContent = "Demande envoyée. Elle apparaît dans la file de validation, et l'e-mail de confirmation s'affiche plus bas.";
    ev.target.reset();
    rendre();
  });

  $("export").addEventListener("click", function () {
    var lignes = [["nom", "type", "commune", "email", "date_demande"]];
    demandes.filter(function (d) { return d.etat === "validee"; }).forEach(function (d) {
      lignes.push([d.nom, d.type, d.commune, d.mail, d.date]);
    });
    var csv = lignes.map(function (l) { return l.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(";"); }).join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = "demandes-validees-aadtm.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    journal.push({ t: aujourdhui(), m: "Export CSV : " + (lignes.length - 1) + " demande(s) validée(s)." });
    rendre();
  });

  rendre();
})();
