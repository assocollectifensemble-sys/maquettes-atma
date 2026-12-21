// Démo 14 — Décodeur de feuille secrète : filtre WebGL en direct sur la caméra
import { el, canvasPlein } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";
import { brancherVideo } from "../core/capteurs.js";
import { Decodeur, analyserFeuille } from "../core/decodeur-gl.js";

// Monte un décodeur plein écran dans `parent`. Renvoie { arreter, source }. surLu(true) quand la feuille est bien lue.
export async function monterDecodeur(ctx, parent, { surLu, stream } = {}) {
  const C = canvasPlein(parent, { dprMax: 1.5, contexte: "webgl" });
  const dec = new Decodeur(C.cv);
  const visee = el("div", { class: "cadre-visee", style: { aspectRatio: "0.75" } }, el("i"), el("i"), el("i"), el("i"), el("b"));
  parent.append(visee);
  let source = null;
  const video = el("video", { playsinline: true, muted: true, style: { display: "none" } });
  parent.append(video);
  const utiliserImage = () => new Promise(ok => {
    const img = new Image(); img.onload = () => { source = img; ok(); }; img.src = "img/feuille-secrete.jpg";
  });
  if (stream) { await brancherVideo(video, stream); source = video; }
  else await utiliserImage();
  const btnImg = el("button", { class: "btn verre petit", type: "button" }, stream ? "🖼️ Image de démonstration" : "🖼️ Image de démonstration (active)");
  btnImg.onclick = async () => { await utiliserImage(); btnImg.textContent = "🖼️ Image de démonstration (active)"; ctx.toast("Feuille de démonstration chargée"); };
  const btnFiltre = el("button", { class: "btn verre petit", type: "button" }, "👁️ Vue normale");
  let filtre = true;
  btnFiltre.onclick = () => { filtre = !filtre; btnFiltre.textContent = filtre ? "👁️ Vue normale" : "✨ Vue magique"; son.tic(); };
  let lu = 0, dejaLu = false, rev = 0;
  ctx.boucle((dt, t) => {
    rev += ((filtre ? 1 : 0) - rev) * Math.min(1, dt * 6);
    dec.revele = rev;
    if (source) dec.dessiner(source, t);
    if (source && Math.floor(t / 150) !== Math.floor((t - dt * 1000) / 150)) {
      const a = analyserFeuille(source);
      window.__laboSonde = { part: +a.part.toFixed(3), rouge: +a.partRouge.toFixed(3), ok: a.ok };
      lu = a.ok ? lu + 1 : Math.max(0, lu - 1);
      visee.style.opacity = lu > 2 ? "0" : "1";
      if (lu > 6 && !dejaLu) { dejaLu = true; son.carillon(990); vibrer([30, 30, 30]); surLu && surLu(); }
    }
  });
  return { btnImg, btnFiltre, video };
}

export async function lancer(ctx) {
  const cam = ctx.acces.camera;
  const { btnImg, btnFiltre } = await monterDecodeur(ctx, ctx.scene, {
    stream: cam,
    surLu: () => {
      ctx.consigne("✨ Le message apparaît ! Lis-le bien…");
      ctx.etat("Entre ensuite le code révélé");
      const champ = el("input", { class: "champ", inputmode: "numeric", placeholder: "Code à 3 chiffres", maxlength: "5", "aria-label": "Code révélé" });
      const ok = el("button", { class: "btn or", type: "button" }, "Valider");
      const valider = () => {
        if (champ.value.replace(/\D/g, "") === "472") ctx.reussir({ titre: "Message décodé !", ico: "🗝️", texte: "Renard, Lune, et le code <b>4 · 7 · 2</b>.<br>La feuille blanche a livré son secret." });
        else { son.erreur(); champ.value = ""; ctx.toast("Relis bien les chiffres dorés 😉"); }
      };
      ok.onclick = valider; champ.onkeydown = e => { if (e.key === "Enter") valider(); };
      ctx.repli(champ, ok, btnFiltre);
    }
  });
  ctx.consigne(cam ? "Vise la Feuille secrète imprimée" : "Voici la Feuille secrète à travers le décodeur");
  ctx.etat(cam ? "Garde la feuille entière dans le cadre, bien éclairée" : "Mode démo : image de démonstration");
  ctx.repli(btnFiltre, btnImg);
}
