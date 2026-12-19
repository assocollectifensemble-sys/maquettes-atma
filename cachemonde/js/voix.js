/* Voix de Pépin : Web Speech API (fr-FR) ou fichier audio enregistré (champ `audio`). */
(function () {
  var V = { interagi: false, voix: null, audioEnCours: null, actif: true };
  var synth = window.speechSynthesis || null;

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

  function stop() {
    if (synth) { try { synth.cancel(); } catch (e) { /* lecture déjà terminée */ } }
    if (V.audioEnCours) { try { V.audioEnCours.pause(); } catch (e) { /* idem */ } V.audioEnCours = null; }
  }

  function parler(texte) {
    if (!synth || !window.SpeechSynthesisUtterance) return;
    var u = new SpeechSynthesisUtterance(nettoyer(texte));
    u.lang = "fr-FR"; u.rate = 0.9; u.pitch = 1.05;
    if (V.voix) u.voice = V.voix;
    try { synth.speak(u); } catch (e) { /* synthèse indisponible : le texte reste à l'écran */ }
  }

  function dire(texte, audio) {
    stop();
    if (!V.actif) return;
    if (audio) {
      var a = new Audio(audio);
      V.audioEnCours = a;
      a.play().catch(function () { parler(texte); });
      return;
    }
    parler(texte);
  }

  /* Lecture automatique : seulement après une première interaction (règle des navigateurs). */
  function auto(texte, audio) { if (V.interagi) dire(texte, audio); }

  function marquer() { V.interagi = true; }
  ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
    window.addEventListener(ev, marquer, { capture: true, passive: true });
  });

  window.VOIX = { dire: dire, auto: auto, stop: stop, etat: V, disponible: !!synth };
})();
