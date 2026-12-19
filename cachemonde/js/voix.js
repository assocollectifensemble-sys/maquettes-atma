/* Voix de Pépin.
   1) Audio pré-enregistré : audio/<clé>.mp3, joué si la clé figure dans audio/manifest.json.
      Clé = sha1 (hexadécimal) du texte normalisé : début et fin nettoyés, espaces regroupés.
      Même calcul dans outils/exporter-textes.js (textes.json) et voix/generer.py (mp3 + manifest).
   2) Sinon : fichier imposé par l'aventure (champ `audio`), puis synthèse vocale du navigateur (fr-FR).
   Un nouveau texte arrête toujours le précédent. */
(function () {
  var V = { interagi: false, voix: null, audioEnCours: null, actif: true, manifest: {}, jeton: 0, dernier: null };
  var synth = window.speechSynthesis || null;
  var DOSSIER = window.AUDIO_DOSSIER || "audio/";

  /* ---------- Clé audio ---------- */
  function normaliser(t) { return String(t == null ? "" : t).replace(/\s+/g, " ").trim(); }
  function utf8(s) {
    if (window.TextEncoder) return new TextEncoder().encode(s);
    var b = unescape(encodeURIComponent(s)), o = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) o[i] = b.charCodeAt(i);
    return o;
  }
  function sha1(texte) {
    var m = utf8(texte), l = m.length, n = ((l + 8) >> 6) + 1, w = new Array(n * 16), i, j;
    for (i = 0; i < w.length; i++) w[i] = 0;
    for (i = 0; i < l; i++) w[i >> 2] |= m[i] << (24 - (i % 4) * 8);
    w[l >> 2] |= 0x80 << (24 - (l % 4) * 8);
    w[n * 16 - 1] = l * 8;
    var h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0, x = new Array(80);
    function rol(v, c) { return (v << c) | (v >>> (32 - c)); }
    for (i = 0; i < w.length; i += 16) {
      var a = h0, b = h1, c = h2, d = h3, e = h4;
      for (j = 0; j < 80; j++) {
        x[j] = j < 16 ? w[i + j] | 0 : rol(x[j - 3] ^ x[j - 8] ^ x[j - 14] ^ x[j - 16], 1);
        var f = j < 20 ? (b & c) | (~b & d) : j < 40 ? b ^ c ^ d : j < 60 ? (b & c) | (b & d) | (c & d) : b ^ c ^ d;
        var k = j < 20 ? 0x5a827999 : j < 40 ? 0x6ed9eba1 : j < 60 ? 0x8f1bbcdc : 0xca62c1d6;
        var t = (rol(a, 5) + f + e + k + x[j]) | 0;
        e = d; d = c; c = rol(b, 30); b = a; a = t;
      }
      h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0;
    }
    return [h0, h1, h2, h3, h4].map(function (v) { return ("00000000" + (v >>> 0).toString(16)).slice(-8); }).join("");
  }
  function cle(t) { return sha1(normaliser(t)); }

  /* ---------- Manifeste des enregistrements ---------- */
  var pret = (window.fetch ? fetch(DOSSIER + "manifest.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : []; })
    .catch(function () { return []; }) : Promise.resolve([]))
    .then(function (liste) {
      (Array.isArray(liste) ? liste : []).forEach(function (x) {
        var c = typeof x === "string" ? x : x && x.cle;
        if (c) V.manifest[c] = 1;
      });
      return V.manifest;
    });
  function source(texte) {
    var c = cle(texte);
    return V.manifest[c] ? DOSSIER + c + ".mp3" : null;
  }

  /* ---------- Synthèse vocale (secours) ---------- */
  function choisirVoix() {
    if (!synth) return;
    var liste = synth.getVoices() || [];
    var fr = liste.filter(function (v) { return /^fr/i.test(v.lang); });
    var preferees = ["Amélie", "Amelie", "Audrey", "Thomas", "Google français", "Denise", "Henri", "Marie", "Julie"];
    var choix = null;
    preferees.some(function (nom) {
      choix = fr.filter(function (v) { return v.name.indexOf(nom) >= 0; })[0] || null;
      return !!choix;
    });
    V.voix = choix || fr.filter(function (v) { return /fr-FR/i.test(v.lang); })[0] || fr[0] || null;
  }
  if (synth) {
    choisirVoix();
    if ("onvoiceschanged" in synth) synth.onvoiceschanged = choisirVoix;
  }
  function nettoyer(t) {
    return String(t || "")
      .replace(/n°\s?/g, "numéro ")
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{1F1E6}-\u{1F1FF}]/gu, "")
      .replace(/\s+/g, " ").trim();
  }
  function parler(texte, ensuite) {
    if (!synth || !window.SpeechSynthesisUtterance) { if (ensuite) ensuite(); return; }
    var u = new SpeechSynthesisUtterance(nettoyer(texte));
    u.lang = "fr-FR"; u.rate = 0.9; u.pitch = 1.05;
    if (V.voix) u.voice = V.voix;
    if (ensuite) u.onend = ensuite;
    try { synth.speak(u); } catch (e) { /* synthèse indisponible : le texte reste à l'écran */ }
  }

  /* ---------- Lecture ---------- */
  function stop() {
    V.jeton++;
    if (synth) { try { synth.cancel(); } catch (e) { /* lecture déjà terminée */ } }
    if (V.audioEnCours) { try { V.audioEnCours.pause(); } catch (e) { /* idem */ } V.audioEnCours = null; }
  }

  /* texte : une chaîne, ou une liste de chaînes lues l'une après l'autre (chacune a sa clé).
     audio : fichier imposé par l'aventure pour le premier texte (facultatif). */
  function dire(texte, audio) {
    stop();
    if (!V.actif) return;
    var liste = (Array.isArray(texte) ? texte : [texte]).filter(function (t) { return normaliser(t); });
    var jeton = V.jeton, i = 0;
    (function suivant() {
      if (jeton !== V.jeton || i >= liste.length) return;
      var t = liste[i], src = source(t) || (i === 0 && audio) || null;
      i++;
      if (!src) { parler(t, suivant); return; }
      var a = new Audio(src);
      V.audioEnCours = a;
      V.dernier = src;
      var secours = function () { if (jeton === V.jeton && V.audioEnCours === a) { V.audioEnCours = null; parler(t, suivant); } };
      a.onended = function () { if (V.audioEnCours === a) V.audioEnCours = null; suivant(); };
      a.onerror = secours;
      var p = a.play();
      if (p && p.catch) p.catch(secours);
    })();
  }

  /* Lecture automatique : seulement après une première interaction (règle des navigateurs). */
  function auto(texte, audio) { if (V.interagi) dire(texte, audio); }

  function marquer() { V.interagi = true; }
  ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
    window.addEventListener(ev, marquer, { capture: true, passive: true });
  });

  window.VOIX = { dire: dire, auto: auto, stop: stop, etat: V, disponible: !!synth,
    cle: cle, sha1: sha1, normaliser: normaliser, source: source, pret: pret };
})();
