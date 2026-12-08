/* Maquette CRESS — interactions légères, sans dépendance */
(function () {
  "use strict";

  // Menu mobile
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      menu.classList.toggle("is-open", !open);
      if (!open) { var first = menu.querySelector("a"); if (first) first.focus(); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  var data = window.CRESS_TERRITOIRES || [];
  var norm = function (s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); };

  // Liste de suggestions EPCI
  var dl = document.getElementById("liste-epci");
  if (dl) {
    data.forEach(function (d) {
      d.epci.forEach(function (e) {
        var o = document.createElement("option");
        o.value = e;
        o.label = d.nom + " (" + d.code + ")";
        dl.appendChild(o);
      });
    });
  }

  // Liste complète par département (page territoires)
  var list = document.getElementById("dep-list");
  if (list) {
    data.forEach(function (d) {
      var box = document.createElement("div");
      box.id = "dep-" + d.code;
      var h = document.createElement("h3");
      h.textContent = d.code + " · " + d.nom;
      box.appendChild(h);
      var ul = document.createElement("ul");
      d.epci.forEach(function (e) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = "#titre-fiche";
        a.textContent = e;
        li.appendChild(a);
        if (norm(e) === norm("Berry Loire Puisaye")) {
          var b = document.createElement("span");
          b.className = "badge";
          b.textContent = "exemple";
          li.appendChild(b);
        }
        ul.appendChild(li);
      });
      box.appendChild(ul);
      list.appendChild(box);
    });
  }

  // Recherche EPCI (page territoires)
  var res = document.getElementById("resultat");
  var input = document.getElementById("epci");
  function show(q) {
    if (!res || !q) return;
    var n = norm(q), hits = [];
    data.forEach(function (d) { d.epci.forEach(function (e) { if (norm(e).indexOf(n) > -1) hits.push({ e: e, d: d }); }); });
    res.hidden = false;
    res.textContent = "";
    if (!hits.length) {
      res.textContent = "Essayez avec un autre nom ou parcourez la liste des 80 intercommunalités ci-dessous.";
      return;
    }
    var p = document.createElement("p");
    p.style.margin = "0";
    p.textContent = hits.length + " intercommunalité(s) trouvée(s) : ";
    hits.slice(0, 6).forEach(function (h, i) {
      var a = document.createElement("a");
      a.href = "#dep-" + h.d.code;
      a.textContent = h.e + " (" + h.d.code + ")";
      if (i) p.appendChild(document.createTextNode(", "));
      p.appendChild(a);
    });
    res.appendChild(p);
  }
  if (res && input) {
    var q = new URLSearchParams(location.search).get("epci");
    if (q) { input.value = q; show(q); }
    input.form.addEventListener("submit", function (e) { e.preventDefault(); show(input.value); });
  }

  // Newsletter (démonstration)
  var nl = document.getElementById("newsletter");
  if (nl) {
    nl.addEventListener("submit", function (e) {
      e.preventDefault();
      var mail = nl.querySelector("input[type=email]");
      var st = nl.querySelector("[role=status]");
      if (mail.checkValidity() && mail.value) {
        mail.removeAttribute("aria-invalid");
        st.textContent = "Merci ! Dans la maquette, l'inscription reste fictive.";
      } else {
        mail.setAttribute("aria-invalid", "true");
        st.textContent = "Ajoutez une adresse au format nom@domaine.fr pour vous inscrire.";
        mail.focus();
      }
    });
  }

  // Recherche globale (démonstration)
  var sf = document.querySelector("form[role=search]");
  if (sf) sf.addEventListener("submit", function (e) { e.preventDefault(); location.href = "territoires.html?epci=" + encodeURIComponent(sf.q.value); });
})();
