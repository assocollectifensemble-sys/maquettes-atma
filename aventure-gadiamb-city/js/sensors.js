/* ============================================================
   SENSORS.JS — caméra, micro, mouvement (repris de Croki v2, adapté).
   Règle d'or : chaque fonction RÉSOUT toujours avec { ok:true, … } ou { ok:false, raison }
   pour que le défi bascule tout seul sur son mode simple au doigt.
   Tout reste dans la page : aucun enregistrement envoyé, aucun serveur.
   ============================================================ */
(function () {
  "use strict";
  const flux = new Set();
  const mediaDispo = () => !!(window.isSecureContext && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  const avecDelai = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("delai")), ms))]);
  const raison = e => (e && (e.name === "NotAllowedError" || e.name === "SecurityError")) ? "refus" : "absent";

  async function camera(face) {
    if (!mediaDispo()) return { ok: false, raison: "absent" };
    try {
      const s = await avecDelai(navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: face || "environment" }, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false }), 15000);
      flux.add(s); return { ok: true, stream: s };
    } catch (e) { return { ok: false, raison: raison(e) }; }
  }

  // Micro : lecture du NIVEAU sonore uniquement (souffle), rien n'est enregistré
  async function micro() {
    if (!mediaDispo()) return { ok: false, raison: "absent" };
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return { ok: false, raison: "absent" };
    try {
      const s = await avecDelai(navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, video: false }), 15000);
      flux.add(s);
      const ctx = new AC(); if (ctx.state === "suspended") { try { await ctx.resume(); } catch (e) { /* suite */ } }
      const src = ctx.createMediaStreamSource(s), an = ctx.createAnalyser(); an.fftSize = 1024; src.connect(an);
      const buf = new Float32Array(an.fftSize);
      const niveau = () => { an.getFloatTimeDomainData(buf); let t = 0; for (let i = 0; i < buf.length; i++) t += buf[i] * buf[i]; return Math.sqrt(t / buf.length); };
      return { ok: true, stream: s, niveau, couper() { try { src.disconnect(); ctx.close(); } catch (e) { /* suite */ } s.getTracks().forEach(t => t.stop()); flux.delete(s); } };
    } catch (e) { return { ok: false, raison: raison(e) }; }
  }

  // Mouvement (accéléromètre) : permission iOS 13+, puis on vérifie qu'un vrai capteur répond
  async function mouvement(surMesure) {
    if (!("DeviceMotionEvent" in window)) return { ok: false, raison: "absent" };
    try {
      if (typeof DeviceMotionEvent.requestPermission === "function") {
        const rep = await DeviceMotionEvent.requestPermission(); if (rep !== "granted") return { ok: false, raison: "refus" };
      }
    } catch (e) { return { ok: false, raison: "refus" }; }
    return new Promise(resolve => {
      let vu = false;
      const h = ev => { const a = ev.accelerationIncludingGravity || ev.acceleration; if (!a || a.x == null) return; vu = true; surMesure(a); };
      window.addEventListener("devicemotion", h);
      setTimeout(() => {
        if (vu) resolve({ ok: true, arreter: () => window.removeEventListener("devicemotion", h) });
        else { window.removeEventListener("devicemotion", h); resolve({ ok: false, raison: "absent" }); }
      }, 1200);
    });
  }

  function toutArreter() { flux.forEach(s => { try { s.getTracks().forEach(t => t.stop()); } catch (e) { /* suite */ } }); flux.clear(); }

  // Vignette JPEG carrée depuis la vidéo (gardée sur le téléphone)
  function vignette(video, taille, q) {
    taille = taille || 480; const w = video.videoWidth, h = video.videoHeight; if (!w || !h) return null;
    const cote = Math.min(w, h), c = document.createElement("canvas"); c.width = c.height = taille;
    c.getContext("2d").drawImage(video, (w - cote) / 2, (h - cote) / 2, cote, cote, 0, 0, taille, taille);
    try { return c.toDataURL("image/jpeg", q || .8); } catch (e) { return null; }
  }

  // Voix de Paillette : lecture à voix haute des consignes (synthèse du téléphone, hors ligne)
  function dire(html) {
    try {
      if (!("speechSynthesis" in window) || !Store.get("voix")) return;
      const txt = String(html).replace(/<[^>]+>/g, "").replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, "").trim(); if (!txt) return;
      speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = "fr-FR"; u.rate = 1; u.pitch = 1.25;
      const v = speechSynthesis.getVoices().find(x => /^fr/i.test(x.lang)); if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { /* voix indisponible : le texte reste à l'écran */ }
  }
  function taire() { try { if ("speechSynthesis" in window) speechSynthesis.cancel(); } catch (e) { /* suite */ } }

  window.Capteurs = { mediaDispo, camera, micro, mouvement, toutArreter, vignette, dire, taire };
})();
