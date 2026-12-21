// Démo 24 — Le talisman NFC : Web NFC (Android Chrome) + explication du lien pour iPhone
import { canvasPlein, el, Etincelles } from "../core/ui.js";
import { son, vibrer } from "../core/audio.js";

const LIEN = "https://maquettes.atma-digital.re/labo-ra/#/demo/nfc?talisman=1";

export async function lancer(ctx) {
  const C = canvasPlein(ctx.scene); const g = C.g;
  const et = new Etincelles();
  let actif = false, tps = 0, fini = false, lu = 0;
  const declencher = (source) => {
    if (fini) return; fini = true; lu = 0.001;
    son.carillon(659); son.carillon(988); vibrer([60, 40, 60]);
    ctx.consigne("Le talisman s'éveille ✨"); ctx.etat(source);
    ctx.minuterie(() => ctx.reussir({ titre: "Talisman reconnu", ico: "📡", texte: "Un simple tag NFC (autocollant de quelques centimes) déclenche la suite du parcours.<br>Sur iPhone, le tag ouvre directement ce lien." }), 2600);
  };
  const ndef = "NDEFReader" in window;
  const lire = el("button", { class: "btn or", type: "button" }, "📡 Activer la lecture");
  const ecrire = el("button", { class: "btn verre petit", type: "button" }, "✍️ Programmer un tag");
  const simuler = el("button", { class: "btn verre petit", type: "button" }, "✨ Simuler le tag");
  simuler.onclick = () => declencher("Tag simulé");
  if (ctx.params.get("talisman") === "1") ctx.minuterie(() => declencher("Ouvert par le tag NFC"), 500);
  if (ndef) {
    lire.onclick = async () => {
      try {
        const r = new NDEFReader(); const ab = new AbortController(); ctx.surNettoyage(() => ab.abort());
        await r.scan({ signal: ab.signal }); actif = true;
        ctx.consigne("Approche le tag du <b>dos du téléphone</b>, près de l'appareil photo 📲");
        r.onreading = e => { const rec = e.message.records[0]; let txt = e.serialNumber || "tag"; try { if (rec && (rec.recordType === "url" || rec.recordType === "text")) txt = new TextDecoder().decode(rec.data); } catch (x) { /* contenu brut */ } declencher(`Tag lu : ${txt.slice(0, 50)}`); };
        r.onreadingerror = () => ctx.toast("Tag illisible : réessaie plus doucement");
      } catch (e) { ctx.etat("Lecture NFC non accordée : active le NFC dans les réglages"); }
    };
    ecrire.onclick = async () => {
      try { await new NDEFReader().write({ records: [{ recordType: "url", data: LIEN }] }); ctx.toast("Tag programmé ! Il ouvrira ce talisman sur tout téléphone."); son.carillon(880); }
      catch (e) { ctx.etat("Approche un tag vierge pour l'écrire"); ctx.toast("Approche un tag vierge, puis réessaie"); }
    };
    ctx.repli(lire, ecrire, simuler);
    ctx.consigne("Touche <b>Activer la lecture</b>, puis approche un tag NFC");
    ctx.etat("Web NFC disponible sur ce téléphone 👍");
  } else {
    ctx.repli(simuler);
    ctx.consigne(ctx.params.get("talisman") === "1" ? "Ouvert depuis le tag" : "Sur iPhone, le tag ouvre ce lien tout seul : la magie démarre dès l'approche");
    ctx.etat("Lecture directe : Chrome Android · iPhone : tag programmé avec le lien");
  }
  ctx.boucle((dt) => {
    tps += dt;
    const W = C.w, H = C.h, cx = W / 2, cy = H * 0.4;
    g.clearRect(0, 0, W, H);
    if (lu > 0) lu = Math.min(1, lu + dt * 0.8);
    // ondes NFC
    if (actif || !ndef) for (let i = 0; i < 4; i++) { const r = ((tps * 50 + i * 35) % 140) + 70; g.strokeStyle = `rgba(160,255,234,${(1 - (r - 70) / 140) * 0.7})`; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(cx, cy, r, Math.PI - 0.9, Math.PI + 0.9); g.stroke(); }
    // talisman : médaillon gravé
    const R = Math.min(W, H) * 0.2;
    g.save(); g.translate(cx, cy + Math.sin(tps * 1.6) * 5); g.rotate(Math.sin(tps * 0.7) * 0.1 + lu * Math.PI * 2);
    const md = g.createRadialGradient(-R * 0.3, -R * 0.3, 4, 0, 0, R);
    md.addColorStop(0, lu > 0 ? "#e8fff9" : "#d8c48a"); md.addColorStop(1, lu > 0 ? "#2ad6b0" : "#7a5a20");
    g.fillStyle = md; g.shadowColor = lu > 0 ? "#a0ffea" : "#f6d88f"; g.shadowBlur = 20 + lu * 40;
    g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.shadowBlur = 0;
    g.strokeStyle = "rgba(40,20,0,.5)"; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R * 0.8, 0, 7); g.stroke();
    g.fillStyle = "rgba(40,20,0,.65)"; g.font = `${R * 0.9}px serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ᛟ", 0, 4);
    g.restore();
    if (lu > 0 && Math.random() < 0.6) et.emettre(cx, cy, 3, { teinte: 165, vitesse: 4 });
    et.dessiner(g);
  });
}
