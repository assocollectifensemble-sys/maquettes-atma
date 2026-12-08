(() => {
  "use strict";

  // Menu mobile
  const btn = document.querySelector(".menu-btn");
  const nav = document.getElementById("nav");
  btn.addEventListener("click", () => {
    const ouvert = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!ouvert));
    nav.classList.toggle("ouvert", !ouvert);
  });
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a") && btn.getAttribute("aria-expanded") === "true") {
      btn.setAttribute("aria-expanded", "false");
      nav.classList.remove("ouvert");
    }
  });

  // Sélecteur de profil (onglets ARIA, flèches clavier)
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const choisir = (tab, focus) => {
    tabs.forEach((t) => {
      const actif = t === tab;
      t.setAttribute("aria-selected", String(actif));
      t.tabIndex = actif ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !actif;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => choisir(t, false));
    t.addEventListener("keydown", (e) => {
      const sens = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (sens) { e.preventDefault(); choisir(tabs[(i + sens + tabs.length) % tabs.length], true); }
      if (e.key === "Home") { e.preventDefault(); choisir(tabs[0], true); }
      if (e.key === "End") { e.preventDefault(); choisir(tabs[tabs.length - 1], true); }
    });
  });

  // Filtre des documents
  const champ = document.getElementById("filtre-docs");
  const items = Array.from(document.querySelectorAll("#doclist li"));
  const vide = document.getElementById("doclist-vide");
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const filtrer = (v) => {
    const q = norm(v.trim());
    let n = 0;
    items.forEach((li) => {
      const ok = !q || norm(li.dataset.k + " " + li.textContent).includes(q);
      li.hidden = !ok;
      if (ok) n++;
    });
    vide.hidden = n > 0;
  };
  champ.addEventListener("input", () => filtrer(champ.value));

  // Recherche globale : renvoie vers le filtre documents
  document.getElementById("recherche-globale").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = document.getElementById("q").value;
    champ.value = v;
    filtrer(v);
    document.getElementById("docs").scrollIntoView({ behavior: "smooth", block: "start" });
    champ.focus({ preventScroll: true });
  });

  // Conditions d'usage du kit
  const accord = document.getElementById("accord");
  const dl = document.getElementById("dl");
  const cguMsg = document.getElementById("cgu-msg");
  accord.addEventListener("change", () => dl.setAttribute("aria-disabled", String(!accord.checked)));
  document.getElementById("cgu").addEventListener("submit", (e) => {
    e.preventDefault();
    if (accord.checked) {
      cguMsg.className = "cgu__msg ok";
      cguMsg.textContent = "Merci ! Dans le site final, la médiathèque s'ouvre ici.";
    } else {
      cguMsg.className = "cgu__msg";
      cguMsg.textContent = "Cochez la case des conditions d'usage pour accéder aux visuels.";
      accord.focus();
    }
  });

  // Formulaire de contact (démo : les données restent dans le navigateur)
  const form = document.getElementById("contact");
  const msg = document.getElementById("form-msg");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const champs = ["theme", "email", "msg", "rgpd"].map((id) => document.getElementById(id));
    let premier = null;
    champs.forEach((c) => {
      const ok = c.type === "checkbox" ? c.checked : c.checkValidity() && c.value.trim() !== "";
      c.setAttribute("aria-invalid", String(!ok));
      if (!ok && !premier) premier = c;
    });
    if (premier) {
      msg.className = "form-msg ko";
      msg.textContent = "Complétez les champs signalés pour envoyer votre message.";
      premier.focus();
      return;
    }
    const sujet = document.getElementById("theme").value;
    msg.className = "form-msg ok";
    msg.textContent = "Démo : votre message partirait vers l'interlocuteur « " + sujet + " ».";
    msg.focus();
  });
  form.addEventListener("input", (e) => {
    if (e.target.getAttribute("aria-invalid") === "true") e.target.setAttribute("aria-invalid", "false");
  });

  // Bandeau d'alerte (démo)
  const alerte = document.getElementById("alerte");
  document.getElementById("alerte-demo").addEventListener("click", () => {
    alerte.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.getElementById("alerte-fermer").focus({ preventScroll: true });
  });
  document.getElementById("alerte-fermer").addEventListener("click", () => {
    alerte.hidden = true;
    document.getElementById("alerte-demo").focus();
  });
})();
