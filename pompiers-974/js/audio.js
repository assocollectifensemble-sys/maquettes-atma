/* ============================================================
   AUDIO.JS — Sons générés à la volée (Web Audio : rien à télécharger,
   marche hors connexion) + voix.
   Adapté du socle « Makes ». Sons doux, jamais agressifs : la sirène
   « deux-tons » est jouée courte et à faible volume (portes ouvertes =
   beaucoup d'enfants, parfois des vrais engins qui sortent à côté).
   Voix : emplacement prévu pour des enregistrements (un vrai sapeur-pompier
   de la caserne ? à voir avec le SDIS) : assets/audio/<id>.<lang>.mp3
   → ajouter l'identifiant dans VOIX_ENREGISTREES ET le chemin dans sw.js.
   Sinon FR → synthèse vocale du navigateur ; KR → texte affiché.
   ============================================================ */
(function () {
  "use strict";
  const VOIX_ENREGISTREES = []; // ex. ["intro0.fr", "intro0.kr"]
  let ctx = null, bus = null;
  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      ctx = new C();
      // Sortie audio indisponible (haut-parleur occupé, serveur de test sans carte son) : le jeu continue en silence.
      ctx.onerror = () => { try { ctx.close(); } catch (e) { } ctx = null; };
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
      bus = ctx.createGain(); bus.gain.value = 0.9; bus.connect(comp); comp.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const on = () => Store.get("son");
  function note(freq, dur, type, vol, when, glideTo) {
    if (!on()) return; const c = ac(); if (!c) return;
    const t = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(bus); o.start(t); o.stop(t + dur + 0.03);
  }
  function cloche(f, when, vol, dur) {
    vol = vol || 0.12; dur = dur || 0.9;
    note(f, dur, "sine", vol, when); note(f * 2.76, dur * 0.5, "sine", vol * 0.32, when);
  }
  const DO = 523.25, MI = 659.25, SOL = 783.99;
  const Sfx = {
    unlock() { ac(); },
    tap() { note(760, 0.05, "triangle", 0.06); },
    page() { note(440, 0.12, "sine", 0.045, 0, 660); },
    ok() { cloche(DO * 2, 0, .11); cloche(MI * 2, .09, .11); cloche(SOL * 2, .18, .1, 1.2); },
    essai() { note(392, .16, "sine", .08, 0, 330); },
    sonnerie() { [0, .45].forEach(w => { note(440, .35, "sine", .05, w); note(480, .35, "sine", .05, w); }); },
    decroche() { note(1200, .04, "square", .03); note(900, .05, "square", .02, .05); },
    // « deux-tons » doux : deux notes alternées, 4 cycles, volume bas
    sirene() { for (let i = 0; i < 4; i++) { note(435, .38, "triangle", .05, i * .8); note(488, .38, "triangle", .05, i * .8 + .4); } },
    badge() { [DO, MI, SOL, DO * 2].forEach((f, i) => cloche(f, i * .1, .1, 1)); },
    fanfare() {
      [DO, MI, SOL, DO * 2, SOL, DO * 2, MI * 2, SOL * 2].forEach((f, i) => cloche(f, i * .13, .1, 1.1));
      [DO, MI, SOL].forEach(f => note(f / 2, 1.8, "triangle", .045, 1.05));
    }
  };
  let audioEl = null;
  function stopVoix() { if (audioEl) { audioEl.pause(); audioEl = null; } if (window.speechSynthesis) speechSynthesis.cancel(); }
  async function parle(id, lang, texte) { // → "fichier" | "synthese" | "aucune"
    stopVoix();
    if (VOIX_ENREGISTREES.includes(id + "." + lang)) {
      audioEl = new Audio("assets/audio/" + id + "." + lang + ".mp3");
      try { await audioEl.play(); return "fichier"; } catch (e) { /* lecture refusée : synthèse */ }
    }
    if (lang === "fr" && window.speechSynthesis && texte) {
      const u = new SpeechSynthesisUtterance(texte.replace(/\s+/g, " "));
      u.lang = "fr-FR"; u.rate = 0.98; u.pitch = 1.15;
      const v = speechSynthesis.getVoices().find(x => /^fr/i.test(x.lang)); if (v) u.voice = v;
      speechSynthesis.speak(u); return "synthese";
    }
    return "aucune";
  }
  function vibre(p) { try { if (Store.get("son") && navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
  window.Audio2 = { Sfx, parle, stopVoix, vibre, VOIX_ENREGISTREES };
})();
