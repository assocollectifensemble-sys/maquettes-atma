/* ============================================================
   RA-NIVEAU-B.JS — reconnaissance d'affiche avec MindAR (DÉSACTIVÉ)
   Activé seulement si CONFIG.ra.niveau === "B" (voir RA-NIVEAU-B.md).
   Chargé à la demande par jeux.js (import dynamique) : en niveau A,
   ce fichier et MindAR (2 Mo) restent hors du téléchargement.
   API : RaB.suivre(video, nomCible, surTrouve) → Promise<arreter()>
   ============================================================ */
let controleur = null, chargement = null;

async function charger() {
  if (chargement) return chargement;
  chargement = (async () => {
    const { Controller } = await import("../vendor/mindar/mindar-image.prod.js");
    return Controller;
  })();
  return chargement;
}

export async function suivre(video, nomCible, surTrouve) {
  const cfg = CONFIG.ra;
  const index = cfg.cibles.indexOf(nomCible);
  if (index < 0) return () => {};
  const Controller = await charger();
  if (!video.videoWidth) await new Promise(r => video.addEventListener("loadedmetadata", r, { once: true }));
  let vu = false;
  controleur = new Controller({
    inputWidth: video.videoWidth, inputHeight: video.videoHeight, maxTrack: 1,
    filterMinCF: 0.0001, filterBeta: 0.001,
    onUpdate: d => {
      if (d.type === "updateMatrix" && d.targetIndex === index && d.worldMatrix && !vu) { vu = true; surTrouve(); }
    }
  });
  await controleur.addImageTargets(cfg.fichierCibles);
  controleur.processVideo(video);
  return () => { try { controleur.stopProcessVideo(); controleur.dispose && controleur.dispose(); } catch (e) {} controleur = null; };
}
