// Démo 13 — Carte vivante : MindAR reconnaît la carte imprimée et y pose un renard 3D animé
import { el } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";

const RATIO = 848 / 1200; // hauteur / largeur de la cible

export async function lancer(ctx) {
  // MindAR ouvre lui-même la caméra : on libère le flux obtenu au démarrage
  if (ctx.acces.camera) ctx.acces.camera.getTracks().forEach(t => t.stop());
  const s = ctx.scene;
  s.style.background = "#000";
  const zone = el("div", { style: { position: "absolute", inset: "0", overflow: "hidden", isolation: "isolate" } });
  s.append(zone);
  const visee = el("div", { class: "cadre-visee large" }, el("i"), el("i"), el("i"), el("i"), el("b"));
  s.append(visee);
  const voile = el("div", { class: "voile" }, el("div", {}, el("div", { class: "anneau" }), el("p", {}, "Chargement de la vision magique…")));
  s.append(voile);
  ctx.consigne("Vise la <b>Carte du Labo</b> imprimée 🗺️");
  ctx.etat("Carte entière dans l'écran, bien éclairée");
  const lienCarte = el("a", { class: "btn verre petit", href: "#/preparer", style: { textDecoration: "none", display: "inline-flex", alignItems: "center" } }, "🖨️ Obtenir la carte");
  ctx.repli(lienCarte);

  const THREE = await import("three");
  const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
  const { MindARThree } = await import("../../vendor/mindar/mindar-image-three.prod.js");
  if (!ctx.actif) return;
  const mind = new MindARThree({
    container: zone, imageTargetSrc: "imprimer/cible.mind", maxTrack: 1,
    uiLoading: "no", uiScanning: "no", uiError: "no",
    filterMinCF: 0.0001, filterBeta: 0.001, warmupTolerance: 3, missTolerance: 8,
  });
  const { renderer, scene, camera } = mind;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene.add(new THREE.HemisphereLight(0xfff2d8, 0x402060, 2.2));
  const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(0.5, 1, 1); scene.add(dl);
  const ancre = mind.addAnchor(0);
  const groupe = new THREE.Group(); ancre.group.add(groupe);
  // cadre lumineux autour de la carte
  const cadre = new THREE.Mesh(new THREE.PlaneGeometry(1.06, RATIO + 0.06), new THREE.MeshBasicMaterial({ color: 0xf6d88f, transparent: true, opacity: 0.0 }));
  const trou = new THREE.Mesh(new THREE.PlaneGeometry(1, RATIO), new THREE.MeshBasicMaterial({ colorWrite: false }));
  trou.position.z = 0.001; cadre.renderOrder = 1; groupe.add(cadre, trou);
  // cercle magique au sol
  const anneauTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d");
    g.translate(256, 256); g.strokeStyle = "#f6d88f"; g.shadowColor = "#ffcc66"; g.shadowBlur = 20;
    g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 230, 0, 7); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 190, 0, 7); g.stroke();
    g.font = "40px serif"; g.fillStyle = "#f6d88f"; g.textAlign = "center"; g.textBaseline = "middle";
    for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.fillText("ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ"[i], 0, -210); g.restore(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const cercle = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: anneauTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  cercle.position.z = 0.01; groupe.add(cercle);
  // particules dorées
  const N = 160, pos = new Float32Array(N * 3), vit = [];
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 0.7; pos[i * 3 + 1] = (Math.random() - .5) * 0.7; pos[i * 3 + 2] = Math.random() * 0.6; vit.push(0.05 + Math.random() * 0.15); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffe2a0, size: 0.018, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
  groupe.add(points);
  // renard (modèle CC-BY Khronos) debout sur la carte : y du modèle → z de la carte
  let melangeur = null, renard = null;
  new GLTFLoader().load("modeles/renard.glb", gltf => {
    renard = gltf.scene;
    renard.scale.setScalar(0.0032);
    renard.rotation.x = Math.PI / 2;
    renard.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
    const pivot = new THREE.Group(); pivot.add(renard); const livre = new THREE.Group(); livre.rotation.x = 0.55; livre.add(pivot); groupe.add(livre); // légère inclinaison « livre pop-up » vers le lecteur
    melangeur = new THREE.AnimationMixer(renard);
    const survey = gltf.animations.find(a => a.name === "Survey") || gltf.animations[0];
    melangeur.clipAction(survey).play();
    renard.userData.pivot = pivot;
  });
  let vu = false, apparition = 0, deja = false;
  ancre.onTargetFound = () => {
    vu = true; visee.style.opacity = "0"; son.carillon(880); vibrer([30, 40, 30]);
    ctx.consigne("✨ La carte s'anime ! Tourne autour avec le téléphone");
    window.__laboCible = "trouvee";
    if (!deja) { deja = true; ctx.minuterie(() => ctx.toast("Le renard garde le trésor du Labo 🦊"), 1200); ctx.minuterie(() => ctx.reussir({ titre: "Carte reconnue !", ico: "🗺️", texte: "Le contenu 3D est ancré sur la feuille imprimée.<br>Fonctionne aussi sur une affiche, un menu, un set de table." }), 9000); }
  };
  ancre.onTargetLost = () => { vu = false; visee.style.opacity = "1"; ctx.consigne("Vise à nouveau la carte"); };
  // nettoyage déclaré AVANT le démarrage : quitter pendant l'ouverture de la caméra l'éteint aussi
  const arreter = () => { try { renderer.setAnimationLoop(null); mind.stop(); renderer.dispose(); } catch (e) { /* caméra pas encore ouverte */ } };
  ctx.surNettoyage(arreter);
  try {
    await mind.start();
    if (!ctx.actif) { arreter(); return; }
  } catch (e) {
    console.warn("mindar", e);
    voile.remove();
    ctx.consigne("Mode démo : voici l'aperçu de la carte à viser");
    zone.append(el("img", { src: "img/cible-carte-du-labo.jpg", alt: "Carte du Labo à imprimer", style: { position: "absolute", left: "5%", width: "90%", top: "20%", borderRadius: "12px" } }));
    return;
  }
  voile.remove();
  const horloge = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(0.05, horloge.getDelta()), t = horloge.elapsedTime;
    apparition += ((vu ? 1 : 0) - apparition) * Math.min(1, dt * 4);
    cadre.material.opacity = apparition * (0.6 + 0.3 * Math.sin(t * 4));
    cercle.rotation.z = t * 0.4; cercle.scale.setScalar(0.2 + apparition * 0.8);
    points.material.opacity = apparition * 0.9;
    for (let i = 0; i < N; i++) { pos[i * 3 + 2] += vit[i] * dt; if (pos[i * 3 + 2] > 0.6) pos[i * 3 + 2] = 0; }
    geo.attributes.position.needsUpdate = true;
    if (renard) { const p = renard.userData.pivot; p.scale.setScalar(Math.max(0.001, apparition)); p.rotation.z = Math.sin(t * 0.5) * 0.6; }
    if (melangeur) melangeur.update(dt);
    renderer.render(scene, camera);
  });
}
