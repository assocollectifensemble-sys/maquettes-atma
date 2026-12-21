// Labo RA — aides caméra : vidéo plein écran, échantillonnage, scanner QR, MediaPipe local
import { el } from "./ui.js";
import { brancherVideo, estFrontale } from "./capteurs.js";

// Place le flux caméra en fond de scène. Renvoie { video, miroir } ou null si indisponible.
export async function fondCamera(ctx, parent = ctx.scene) {
  const stream = ctx.acces.camera;
  if (!stream) return null;
  const video = el("video", { class: "plein", playsinline: "", muted: "" });
  const miroir = estFrontale(stream);
  if (miroir) video.style.transform = "scaleX(-1)";
  parent.append(video);
  await brancherVideo(video, stream);
  return { video, miroir };
}

// Lit la couleur/luminance moyenne d'une zone centrale (fraction de l'image)
export function echantillonneur(taille = 48) {
  const c = document.createElement("canvas"); c.width = c.height = taille;
  const g = c.getContext("2d", { willReadFrequently: true });
  return (video, zone = 0.3) => {
    const vw = video.videoWidth, vh = video.videoHeight; if (!vw) return null;
    const cote = Math.min(vw, vh) * zone;
    g.drawImage(video, (vw - cote) / 2, (vh - cote) / 2, cote, cote, 0, 0, taille, taille);
    const d = g.getImageData(0, 0, taille, taille).data;
    let r = 0, gg = 0, b = 0; const n = d.length / 4;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
    r /= n; gg /= n; b /= n;
    return { r, g: gg, b, lum: 0.2126 * r + 0.7152 * gg + 0.0722 * b, data: d };
  };
}

// Scanner QR : BarcodeDetector natif si dispo, sinon jsQR (chargé à la demande)
let jsqrPromesse = null;
function chargerJsQR() {
  if (window.jsQR) return Promise.resolve(window.jsQR);
  if (!jsqrPromesse) jsqrPromesse = new Promise((ok, ko) => {
    const s = document.createElement("script"); s.src = "vendor/jsqr/jsQR.js"; s.onload = () => ok(window.jsQR); s.onerror = ko; document.head.append(s);
  });
  return jsqrPromesse;
}
export async function scannerQR() {
  let natif = null;
  if ("BarcodeDetector" in window) {
    try { const f = await BarcodeDetector.getSupportedFormats(); if (f.includes("qr_code")) natif = new BarcodeDetector({ formats: ["qr_code"] }); } catch (e) { natif = null; }
  }
  const jsQR = natif ? null : await chargerJsQR();
  const c = document.createElement("canvas"); const g = c.getContext("2d", { willReadFrequently: true });
  return {
    moteur: natif ? "BarcodeDetector" : "jsQR",
    async lire(video) {
      if (!video.videoWidth) return null;
      if (natif) { try { const r = await natif.detect(video); return r[0] ? r[0].rawValue : null; } catch (e) { return null; } }
      const k = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
      c.width = Math.round(video.videoWidth * k); c.height = Math.round(video.videoHeight * k);
      g.drawImage(video, 0, 0, c.width, c.height);
      const im = g.getImageData(0, 0, c.width, c.height);
      const r = jsQR(im.data, c.width, c.height, { inversionAttempts: "dontInvert" });
      return r ? r.data : null;
    }
  };
}

// MediaPipe Tasks Vision, servi en local (wasm + modèles .task)
let visionPromesse = null;
export async function mediapipe() {
  if (!visionPromesse) visionPromesse = (async () => {
    const vision = await import("../../vendor/mediapipe/vision_bundle.mjs");
    const base = new URL("vendor/mediapipe/wasm", document.baseURI).href;
    const fichiers = await vision.FilesetResolver.forVisionTasks(base);
    return { vision, fichiers };
  })();
  return visionPromesse;
}
export async function creerTache(Classe, fichiers, modele, options) {
  const base = { baseOptions: { modelAssetPath: new URL(modele, document.baseURI).href, delegate: "GPU" }, runningMode: "VIDEO", ...options };
  try { return await Classe.createFromOptions(fichiers, base); }
  catch (e) { base.baseOptions.delegate = "CPU"; return Classe.createFromOptions(fichiers, base); }
}
