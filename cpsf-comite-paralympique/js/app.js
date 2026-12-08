/* Maquette CPSF — interactions accessibles (Atma Digital, démonstration) */
(function () {
  "use strict";
  var root = document.documentElement;
  var KEY = "cpsf-confort";
  var state = {};
  try { state = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { state = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  /* Menu mobile */
  var nav = document.getElementById("menu");
  var navToggle = document.querySelector(".nav-toggle");
  var mq = window.matchMedia("(min-width: 64rem)");
  function syncNav() {
    if (mq.matches) { nav.hidden = false; navToggle.setAttribute("aria-expanded", "false"); }
    else if (navToggle.getAttribute("aria-expanded") !== "true") { nav.hidden = true; }
  }
  navToggle.addEventListener("click", function () {
    var open = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!open));
    nav.hidden = open;
    if (!open) { var first = nav.querySelector("a"); if (first) first.focus(); }
  });
  nav.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !mq.matches) { navToggle.setAttribute("aria-expanded", "false"); nav.hidden = true; navToggle.focus(); }
  });
  mq.addEventListener("change", syncNav);
  syncNav();

  /* Recherche */
  var searchPanel = document.getElementById("recherche");
  var searchBtn = document.querySelector("[data-toggle-search]");
  var searchInput = document.getElementById("recherche-champ");
  function openSearch() { searchPanel.hidden = false; searchBtn.setAttribute("aria-expanded", "true"); searchInput.focus(); }
  searchBtn.addEventListener("click", function () {
    if (searchPanel.hidden) { openSearch(); } else { searchPanel.hidden = true; searchBtn.setAttribute("aria-expanded", "false"); searchBtn.focus(); }
  });
  document.querySelectorAll("[data-open-search]").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); openSearch(); });
  });
  searchPanel.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { searchPanel.hidden = true; searchBtn.setAttribute("aria-expanded", "false"); searchBtn.focus(); }
  });

  /* Panneau Mon confort de lecture : dialogue modal avec piège du focus */
  var panel = document.getElementById("confort");
  var scrim = document.querySelector(".scrim");
  var title = document.getElementById("confort-titre");
  var lastFocus = null;
  var outside = [document.querySelector("main"), document.querySelector(".site-header"), document.querySelector(".site-footer"), document.querySelector(".utility"), document.querySelector(".demo")];
  function focusables() {
    return Array.prototype.filter.call(panel.querySelectorAll("button, [href], input, [tabindex]:not([tabindex='-1'])"), function (el) { return !el.disabled && el.offsetParent !== null; });
  }
  function openComfort(e) {
    if (e) e.preventDefault();
    lastFocus = document.activeElement;
    panel.hidden = false;
    outside.forEach(function (el) { if (el) el.inert = true; });
    requestAnimationFrame(function () { panel.classList.add("is-open"); scrim.classList.add("is-on"); title.focus(); });
  }
  function closeComfort() {
    panel.classList.remove("is-open"); scrim.classList.remove("is-on");
    outside.forEach(function (el) { if (el) el.inert = false; });
    var reduce = root.getAttribute("data-mouvement") === "reduit" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(function () { panel.hidden = true; }, reduce ? 0 : 450);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll("[data-open-comfort]").forEach(function (b) { b.addEventListener("click", openComfort); });
  document.querySelectorAll("[data-close-comfort]").forEach(function (b) { b.addEventListener("click", closeComfort); });
  panel.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeComfort(); return; }
    if (e.key !== "Tab") return;
    var f = focusables(); if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === title)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* Taille du texte : de 90 % à 160 % */
  var sizes = [0.9, 1, 1.15, 1.3, 1.45, 1.6];
  var out = document.getElementById("taille");
  function applySize() {
    var s = state.scale || 1;
    root.style.setProperty("--scale", s);
    out.textContent = Math.round(s * 100) + " %";
  }
  document.querySelectorAll("[data-size]").forEach(function (b) {
    b.addEventListener("click", function () {
      var i = sizes.indexOf(state.scale || 1); if (i < 0) i = 1;
      i = Math.min(sizes.length - 1, Math.max(0, i + Number(b.getAttribute("data-size"))));
      state.scale = sizes[i]; save(); applySize();
    });
  });
  applySize();

  /* Préférences à bascule */
  var prefs = document.querySelectorAll("[data-pref]");
  function applyPrefs() {
    prefs.forEach(function (b) {
      var k = b.getAttribute("data-pref"), on = b.getAttribute("data-on") || "on";
      var active = state[k] === on;
      b.setAttribute("aria-pressed", String(active));
      if (active) root.setAttribute("data-" + k, on); else root.removeAttribute("data-" + k);
    });
  }
  prefs.forEach(function (b) {
    b.addEventListener("click", function () {
      var k = b.getAttribute("data-pref"), on = b.getAttribute("data-on") || "on";
      if (state[k] === on) delete state[k]; else state[k] = on;
      save(); applyPrefs();
    });
  });
  applyPrefs();
  document.querySelector("[data-reset]").addEventListener("click", function () {
    state = {}; save(); applySize(); applyPrefs(); stopSpeech();
    status.textContent = "Réglages d'origine rétablis.";
  });

  /* Lecture audio (synthèse vocale du navigateur, en démonstration) */
  var listenBtn = document.getElementById("ecouter");
  var status = document.getElementById("ecouter-statut");
  var synth = window.speechSynthesis;
  function stopSpeech() { if (synth) synth.cancel(); listenBtn.setAttribute("aria-pressed", "false"); }
  if (!synth || typeof window.SpeechSynthesisUtterance !== "function") {
    listenBtn.disabled = true;
    status.textContent = "La lecture audio sera assurée par un service dédié sur le site final.";
  } else {
    listenBtn.addEventListener("click", function () {
      if (listenBtn.getAttribute("aria-pressed") === "true") { stopSpeech(); status.textContent = "Lecture terminée."; return; }
      var main = document.getElementById("contenu").cloneNode(true);
      main.querySelectorAll("[aria-hidden='true'], [data-texte-facile]").forEach(function (n) { n.remove(); });
      var u = new SpeechSynthesisUtterance(main.innerText.replace(/\s+/g, " ").trim());
      u.lang = "fr-FR"; u.rate = 1;
      u.onend = function () { listenBtn.setAttribute("aria-pressed", "false"); status.textContent = "Lecture terminée."; };
      synth.cancel(); synth.speak(u);
      listenBtn.setAttribute("aria-pressed", "true");
      status.textContent = "Lecture en cours. Appuyez de nouveau pour terminer.";
    });
  }

  /* Agenda filtrable */
  var chips = document.querySelectorAll("[data-filter]");
  var events = document.querySelectorAll("#agenda-liste .event");
  var agendaStatus = document.getElementById("agenda-statut");
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      var f = c.getAttribute("data-filter"), n = 0;
      chips.forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); });
      events.forEach(function (ev) {
        var show = f === "tous" || ev.getAttribute("data-cat") === f;
        ev.hidden = !show; if (show) n++;
      });
      agendaStatus.textContent = n + (n > 1 ? " rendez-vous affichés." : " rendez-vous affiché.");
    });
  });
})();
