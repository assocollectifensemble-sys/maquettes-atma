// Labo RA — capteurs : permissions (à appeler dans le geste utilisateur), mouvement, orientation, caméra
export const estIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
export const estTactile = matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;

// Appelée de façon SYNCHRONE dans le gestionnaire de clic : iOS exige que requestPermission parte du geste.
export function demanderAcces(besoins) {
  const p = {};
  if (besoins.includes("mouvement") || besoins.includes("orientation")) {
    const dm = window.DeviceMotionEvent, dor = window.DeviceOrientationEvent;
    const reqs = [];
    if (dm && typeof dm.requestPermission === "function") reqs.push(dm.requestPermission().catch(() => "denied"));
    if (dor && typeof dor.requestPermission === "function") reqs.push(dor.requestPermission().catch(() => "denied"));
    p.mouvement = Promise.all(reqs).then(r => r.every(x => x === "granted") && ("DeviceMotionEvent" in window || "DeviceOrientationEvent" in window));
  }
  const md = navigator.mediaDevices;
  if (besoins.includes("micro")) {
    p.micro = md && md.getUserMedia ? md.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).catch(() => null) : Promise.resolve(null);
  }
  if (besoins.includes("camera") || besoins.includes("camera-avant")) {
    const face = besoins.includes("camera-avant") ? "user" : "environment";
    p.camera = md && md.getUserMedia ? md.getUserMedia({ video: { facingMode: { ideal: face }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }).catch(() => null) : Promise.resolve(null);
  }
  if (besoins.includes("geo")) {
    p.geo = new Promise(ok => {
      if (!navigator.geolocation) return ok(null);
      navigator.geolocation.getCurrentPosition(pos => ok(pos), () => ok(null), { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
    });
  }
  return p;
}

// Attend un premier évènement réel ; renvoie false si le capteur reste muet (ordinateur)
export function capteurVivant(type, delai = 1200, test = () => true) {
  return new Promise(ok => {
    if (!(("on" + type) in window) && !window[type === "devicemotion" ? "DeviceMotionEvent" : "DeviceOrientationEvent"]) return ok(false);
    let fini = false;
    const f = e => { if (test(e)) { fini = true; window.removeEventListener(type, f); ok(true); } };
    window.addEventListener(type, f);
    setTimeout(() => { if (!fini) { window.removeEventListener(type, f); ok(false); } }, delai);
  });
}
export const mouvementVivant = () => capteurVivant("devicemotion", 1200, e => e.accelerationIncludingGravity && e.accelerationIncludingGravity.x !== null);
export const orientationVivante = () => capteurVivant("deviceorientation", 1200, e => e.beta !== null && e.beta !== undefined);

// Cap boussole en degrés (0 = nord), iOS : webkitCompassHeading ; Android : deviceorientationabsolute
export function ecouterCap(ctx, fn) {
  let absolu = false;
  const surAbs = e => { if (e.alpha === null) return; absolu = true; fn(cap(e), e); };
  const surRel = e => {
    if (e.webkitCompassHeading !== undefined && e.webkitCompassHeading !== null) { fn(e.webkitCompassHeading, e); return; }
    if (!absolu && e.alpha !== null) fn(cap(e), e);
  };
  const cap = e => {
    // compense l'inclinaison de l'écran (formule W3C)
    const a = e.alpha * Math.PI / 180, b = e.beta * Math.PI / 180, g = e.gamma * Math.PI / 180;
    const cA = Math.cos(a), sA = Math.sin(a), sB = Math.sin(b), cG = Math.cos(g), sG = Math.sin(g);
    const Vx = -cA * sG - sA * sB * cG, Vy = -sA * sG + cA * sB * cG;
    let h = Math.atan2(Vx, Vy); if (h < 0) h += 2 * Math.PI;
    return h * 180 / Math.PI;
  };
  ctx.ecouter(window, "deviceorientationabsolute", surAbs);
  ctx.ecouter(window, "deviceorientation", surRel);
}

// Attache un flux vidéo à un <video> et attend la première image
export async function brancherVideo(video, stream) {
  video.setAttribute("playsinline", ""); video.muted = true; video.autoplay = true;
  video.srcObject = stream;
  await new Promise(ok => { if (video.readyState >= 2) ok(); else video.onloadeddata = () => ok(); setTimeout(ok, 4000); });
  try { await video.play(); } catch (e) { /* lecture auto déjà active */ }
  return video;
}
export const estFrontale = stream => {
  const t = stream && stream.getVideoTracks()[0];
  const s = t && t.getSettings ? t.getSettings() : {};
  return s.facingMode === "user";
};
