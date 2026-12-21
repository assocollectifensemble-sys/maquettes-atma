// Démo 21 — Le portail vers l'autre monde : un cercle dans la caméra donne sur un monde 3D qui suit l'orientation
import { el } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";
import { fondCamera } from "../core/camera.js";
import { orientation } from "../core/mouvement.js";

export async function lancer(ctx) {
  const s = ctx.scene; s.style.background = "linear-gradient(#2a3550, #11131c)";
  const cam = await fondCamera(ctx);
  const THREE = await import("three");
  if (!ctx.actif) return;
  const cv = el("canvas", { class: "plein" }); s.append(cv);
  const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true});
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  ctx.surNettoyage(() => renderer.dispose());
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 200);
  // l'autre monde (visible seulement dans le cercle du portail)
  const monde = new THREE.Group(); scene.add(monde);
  const ciel = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { t: { value: 0 } },
    vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `varying vec3 p; uniform float t;
      float h(vec2 v){ return fract(sin(dot(v, vec2(12.9898,78.233)))*43758.5453); }
      void main(){ float y = p.y; vec3 c = mix(vec3(1.,.55,.35), vec3(.12,.05,.35), smoothstep(-.1,.6,y));
        c = mix(c, vec3(.05,.02,.15), smoothstep(.6,1.,y));
        vec2 g = floor(vec2(atan(p.z,p.x)*80., y*80.)); float e = step(.995, h(g)) * smoothstep(.15,.5,y) * (.6+.4*sin(t*3.+h(g)*30.));
        float au = sin(atan(p.z,p.x)*3.+t*.3)*.08+.35; c += vec3(.2,1.,.7)*smoothstep(.12,0.,abs(y-au))*.55*(.6+.4*sin(atan(p.z,p.x)*9.+t)); c += e; c += vec3(1.,.8,.4)*pow(max(0.,1.-length(p-normalize(vec3(.3,.15,-1.)))),6.)*1.5;
        gl_FragColor = vec4(c,1.); }`,
  }));
  monde.add(ciel);
  const stencil = m => m; // matériaux du monde
  // îles flottantes + cristaux
  const rnd = (() => { let s = 5; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let i = 0; i < 14; i++) {
    const a = rnd() * Math.PI * 2, d = 12 + rnd() * 30, y = -6 + rnd() * 14;
    const ile = new THREE.Group();
    const roche = new THREE.Mesh(new THREE.ConeGeometry(2 + rnd() * 3, 4 + rnd() * 4, 7), stencil(new THREE.MeshStandardMaterial({ color: 0x5a3d7a, flatShading: true })));
    roche.rotation.x = Math.PI; ile.add(roche);
    const herbe = new THREE.Mesh(new THREE.CylinderGeometry(2.4 + rnd() * 2.5, 2.2, 0.6, 7), stencil(new THREE.MeshStandardMaterial({ color: 0x3fe08a, flatShading: true })));
    herbe.position.y = 2.2; ile.add(herbe);
    const cristal = new THREE.Mesh(new THREE.OctahedronGeometry(0.8 + rnd()), stencil(new THREE.MeshStandardMaterial({ color: 0x5ee7ff, emissive: 0x2a8cff, emissiveIntensity: 1.2, flatShading: true })));
    cristal.position.y = 4; cristal.userData.tourne = 0.5 + rnd(); ile.add(cristal);
    ile.position.set(Math.cos(a) * d, y, Math.sin(a) * d);
    ile.userData = { base: y, phase: rnd() * 6, cristal };
    monde.add(ile);
  }
  // île principale juste en face du regard initial
  {
    const ile = new THREE.Group();
    const roche = new THREE.Mesh(new THREE.ConeGeometry(4.5, 7, 8), stencil(new THREE.MeshStandardMaterial({ color: 0x6a4590, flatShading: true })));
    roche.rotation.x = Math.PI; ile.add(roche);
    const herbe = new THREE.Mesh(new THREE.CylinderGeometry(5, 4.6, 0.8, 8), stencil(new THREE.MeshStandardMaterial({ color: 0x3fe08a, flatShading: true })));
    herbe.position.y = 3.8; ile.add(herbe);
    const arbre = new THREE.Mesh(new THREE.ConeGeometry(1.3, 4, 6), stencil(new THREE.MeshStandardMaterial({ color: 0xff6fb5, emissive: 0x80204a, flatShading: true })));
    arbre.position.set(-1.6, 6.2, 0); ile.add(arbre);
    const cristal = new THREE.Mesh(new THREE.OctahedronGeometry(1.4), stencil(new THREE.MeshStandardMaterial({ color: 0x5ee7ff, emissive: 0x2a8cff, emissiveIntensity: 1.4, flatShading: true })));
    cristal.position.set(1.8, 6.5, 0); cristal.userData.tourne = 0.8; ile.add(cristal);
    ile.position.set(0, -7.5, -24); ile.userData = { base: -7.5, phase: 0, cristal };
    monde.add(ile);
  }
  const baleine = new THREE.Group();
  const corps = new THREE.Mesh(new THREE.SphereGeometry(2, 16, 12), stencil(new THREE.MeshStandardMaterial({ color: 0x7aa8ff, emissive: 0x18306a, flatShading: true })));
  corps.scale.set(2.4, 1, 1); baleine.add(corps);
  const queue = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.5, 4), stencil(new THREE.MeshStandardMaterial({ color: 0x7aa8ff, flatShading: true })));
  queue.rotation.z = Math.PI / 2; queue.position.x = -5.5; baleine.add(queue);
  monde.add(baleine);
  monde.add(new THREE.HemisphereLight(0xffd0a0, 0x301060, 2));
  const sol = new THREE.DirectionalLight(0xffeedd, 1.5); sol.position.set(3, 5, -8); monde.add(sol);
  // le portail : le canvas 3D est découpé en cercle par un masque CSS, l'anneau est en CSS
  scene.add(camera);
  const anneau = el("div", { class: "anneau-portail" }, el("i"));
  s.append(anneau);
  const masque = r => { const m = `radial-gradient(circle ${r}px at 50% 44%, #000 ${Math.max(0, r - 6)}px, transparent ${r}px)`; cv.style.webkitMaskImage = m; cv.style.maskImage = m; };
  renderer.autoClear = true;
  // orientation
  const quat = new THREE.Quaternion(), euler = new THREE.Euler(), q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)), zee = new THREE.Vector3(0, 0, 1);
  let orient = { alpha: 0, beta: 90, gamma: 0 };
  const o = await orientation(ctx, cv, e => { orient = e; });
  ctx.consigne(o.reel ? "<b>Tourne-toi</b> et lève le téléphone : regarde à travers le portail 🌀" : "Fais glisser pour regarder à travers le portail");
  ctx.etat("Une baleine céleste se promène là-bas…");
  let ouverture = 0, vuBaleine = 0, fini = false, rayon = 150;
  const taille = () => { const r = s.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); rayon = Math.min(r.width * 0.42, r.height * 0.3); anneau.style.setProperty("--r", rayon + "px"); };
  taille(); const ro = new ResizeObserver(taille); ro.observe(s); ctx.surNettoyage(() => ro.disconnect());
  son.grave(60, 1.5); vibrer([20, 40, 20]);
  const v = new THREE.Vector3();
  const horloge = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (!ctx.actif) { renderer.setAnimationLoop(null); return; }
    const dt = Math.min(0.05, horloge.getDelta()), t = horloge.elapsedTime;
    // orientation appareil → caméra (formule three.js DeviceOrientationControls)
    const ang = screen.orientation ? screen.orientation.angle || 0 : 0;
    euler.set(orient.beta * Math.PI / 180, orient.alpha * Math.PI / 180, -orient.gamma * Math.PI / 180, "YXZ");
    quat.setFromEuler(euler).multiply(q1).multiply(new THREE.Quaternion().setFromAxisAngle(zee, -ang * Math.PI / 180));
    camera.quaternion.slerp(quat, Math.min(1, dt * 12));
    ouverture = Math.min(1, ouverture + dt * 0.7);
    const ouv = 1 - Math.pow(1 - ouverture, 3);
    masque(Math.max(1, rayon * ouv)); anneau.style.transform = `translate(-50%,-50%) scale(${Math.max(0.01, ouv)})`;
    ciel.material.uniforms.t.value = t;
    monde.children.forEach(c => { if (c.userData.cristal) { c.position.y = c.userData.base + Math.sin(t + c.userData.phase) * 0.6; c.userData.cristal.rotation.y += dt * c.userData.cristal.userData.tourne; } });
    const ab = t * 0.12;
    baleine.position.set(Math.cos(ab) * 22, 4 + Math.sin(t * 0.5) * 2, Math.sin(ab) * 22);
    baleine.rotation.y = -ab - Math.PI / 2 + Math.PI; queue.rotation.y = Math.sin(t * 2) * 0.4;
    // la baleine est-elle visible dans le portail ?
    v.copy(baleine.position).project(camera);
    const H2 = cv.clientHeight / 2, W2 = cv.clientWidth / 2; const dansPortail = v.z < 1 && Math.hypot(v.x * W2, (v.y + 0.12) * H2) < rayon * 0.9;
    vuBaleine = dansPortail ? vuBaleine + dt : Math.max(0, vuBaleine - dt * 0.5);
    ctx.jauge(Math.min(1, vuBaleine / 2));
    window.__laboSonde = { baleine: dansPortail, vu: +vuBaleine.toFixed(2) };
    if (!fini && vuBaleine > 2) { fini = true; son.carillon(523); son.carillon(784); ctx.reussir({ titre: "Baleine céleste aperçue !", ico: "🌀", texte: "Le portail ouvre une fenêtre sur un monde qui suit tes mouvements.<br>Idéal dans un hall d'hôtel ou à l'entrée d'un parc." }); }
    renderer.render(scene, camera);
  });
  ctx.surNettoyage(() => renderer.setAnimationLoop(null));
  window.__laboDebug = () => { const d = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion); return { dir: d.toArray().map(x => +x.toFixed(2)), stencilBits: renderer.getContext().getParameter(renderer.getContext().STENCIL_BITS), rayon, aspect: camera.aspect }; };
  window.__laboViser = () => { const a = Math.atan2(baleine.position.x, -baleine.position.z); orient = { alpha: -a * 180 / Math.PI, beta: 90 + Math.atan2(baleine.position.y, 22) * 180 / Math.PI, gamma: 0 }; };
  ctx.surNettoyage(() => { delete window.__laboViser; });
  if (!cam) s.style.background = "radial-gradient(circle at 50% 40%, #3b3550, #0d0b14 75%)";
}
