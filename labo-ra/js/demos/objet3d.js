// Démo 20 — Le renard dans ta pièce : <model-viewer> (WebXR / Scene Viewer sur Android, Quick Look sur iPhone)
import { el } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";

let chargement = null;
const chargerModelViewer = () => chargement || (chargement = import("../../vendor/model-viewer/model-viewer.min.js"));

export async function lancer(ctx) {
  const s = ctx.scene;
  s.style.background = "radial-gradient(circle at 50% 35%, #4a2a18, #120806 75%)";
  ctx.consigne("Chargement du renard…");
  await chargerModelViewer();
  if (!ctx.actif) return;
  const mv = document.createElement("model-viewer");
  Object.entries({
    src: "modeles/renard.glb", alt: "Renard 3D animé", ar: "", "ar-modes": "webxr scene-viewer quick-look", "ar-scale": "fixed",
    "ar-placement": "floor", "camera-controls": "", "touch-action": "pan-y", "auto-rotate": "", "auto-rotate-delay": "0", "rotation-per-second": "18deg",
    autoplay: "", "animation-name": "Survey", "shadow-intensity": "1.2", "shadow-softness": "0.8", exposure: "1.1", "environment-image": "neutral",
    "camera-orbit": "35deg 72deg 120%", "interaction-prompt": "none", scale: "0.01 0.01 0.01", loading: "eager",
  }).forEach(([k, v]) => mv.setAttribute(k, v));
  Object.assign(mv.style, { position: "absolute", left: "0", right: "0", top: "60px", bottom: "170px", width: "100%", height: "auto", background: "transparent", "--poster-color": "transparent" });
  // bouton RA personnalisé (slot)
  const btnRA = el("button", { slot: "ar-button", class: "btn or", type: "button", style: { position: "absolute", left: "50%", bottom: "8px", transform: "translateX(-50%)" } }, "📱 Voir dans ma pièce");
  mv.append(btnRA);
  s.append(mv);
  const anims = ["Survey", "Walk", "Run"];
  let i = 0;
  const btnAnim = el("button", { class: "btn verre petit", type: "button" }, "🦊 Changer d'allure");
  btnAnim.onclick = () => { i = (i + 1) % anims.length; mv.animationName = anims[i]; son.pop(500 + i * 120); vibrer(15); ctx.etat(`Allure : ${["observe", "marche", "court"][i]}`); };
  const btnTaille = el("button", { class: "btn verre petit", type: "button" }, "📏 Taille réelle");
  btnTaille.onclick = () => { ctx.toast("Le renard mesure environ 1 m du museau à la queue"); };
  ctx.repli(btnAnim, btnTaille);
  mv.addEventListener("load", () => {
    window.__laboModele = "renard-charge";
    son.carillon(784);
    ctx.consigne(mv.canActivateAR ? "Touche <b>« Voir dans ma pièce »</b> et vise le sol 🏠" : "Fais tourner le renard du doigt. Sur téléphone, il se pose dans ta pièce.");
    ctx.etat("Allure : observe");
  });
  mv.addEventListener("error", e => { console.warn("model-viewer", e); ctx.consigne("Le modèle 3D se charge en mode simplifié."); });
  mv.addEventListener("ar-status", e => {
    if (e.detail.status === "object-placed") { vibrer(30); son.carillon(1047); }
    if (e.detail.status === "session-started") ctx.etat("Vise le sol puis touche pour poser");
    if (e.detail.status === "not-presenting") ctx.minuterie(() => ctx.reussir({ titre: "Visite réussie", ico: "🦊", texte: "Le renard s'est promené dans ta pièce, en taille réelle.<br>Fonctionne sans appli à installer." }), 600);
  });
  // ombre au sol décorative quand la RA est absente
  if (!mv.canActivateAR) btnRA.textContent = "📱 RA disponible sur téléphone";
}
