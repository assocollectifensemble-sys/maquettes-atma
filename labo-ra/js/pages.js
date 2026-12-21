// Labo RA — pages « À préparer » et « Coulisses »
import { el } from "./core/ui.js";

const RETOUR = `<a class="retour-page" href="#/">‹ Accueil</a>`;

export function pagePreparer(app) {
  document.title = "À préparer · Labo RA";
  const p = el("main", { class: "page" });
  p.innerHTML = `${RETOUR}
  <h1>🖨️ À préparer</h1>
  <p class="chapo">Quelques objets imprimés rendent la démonstration bien plus forte. Imprime en couleur, format A4, à 100 % (taille réelle).</p>
  <div class="encadre"><b>Réglages d'impression</b> : couleur · A4 · échelle 100 %, taille réelle (décoche « Ajuster à la page ») · papier mat de préférence, pour une image nette et mate, idéale pour la caméra · encre bien noire et contrastée.</div>

  <div class="objet"><img src="img/cible-carte-du-labo.jpg" alt="Carte du Labo, image cible de réalité augmentée" loading="lazy">
    <div><h3>1. La Carte du Labo (cible RA)</h3><p>Pour « La carte qui prend vie ». Le renard 3D se pose dessus. Imprime en paysage sur papier mat : les détails nombreux et contrastés assurent une détection rapide.</p>
    <div class="boutons"><a class="btn-dl" href="imprimer/cible-carte-du-labo.pdf" download>PDF A4</a><a class="btn-dl second" href="imprimer/cible-carte-du-labo.png" download>PNG haute définition</a></div></div></div>

  <div class="objet"><img src="img/feuille-secrete.jpg" alt="Feuille secrète brouillée en rouge et bleu" loading="lazy">
    <div><h3>2. La Feuille secrète</h3><p>Pour « Le décodeur » et l'épreuve 3 de l'aventure. À l'œil nu : un fouillis de couleurs. À travers le téléphone : le message apparaît.</p>
    <div class="boutons"><a class="btn-dl" href="imprimer/feuille-secrete.pdf" download>PDF A4</a></div></div></div>

  <div class="objet"><img src="imprimer/qr-portail.png" alt="QR code du portail" loading="lazy" style="padding:6px">
    <div><h3>3. Le QR du portail</h3><p>Pour « Le QR du portail ». Bonus : scanné avec l'appareil photo natif, il ouvre directement la scène.</p>
    <div class="boutons"><a class="btn-dl" href="imprimer/qr-portail.pdf" download>PDF A4</a><a class="btn-dl second" href="imprimer/qr-portail.png" download>PNG</a></div></div></div>

  <div class="objet"><img src="img/cartes-couleurs.jpg" alt="Trois cartes rouge, bleue et verte" loading="lazy">
    <div><h3>4. Les cartes couleurs</h3><p>Pour « La potion des couleurs ». Tout objet bien coloré convient aussi (balle, feutre, fruit).</p>
    <div class="boutons"><a class="btn-dl" href="imprimer/cartes-couleurs.pdf" download>PDF A4</a></div></div></div>

  <div class="objet"><div class="vignette-txt">📡</div>
    <div><h3>5. Un tag NFC (facultatif)</h3><p>Une pastille ou carte NFC vierge de type <b>NTAG213 / NTAG215</b>, vendue en lot dans les boutiques d'électronique. Écris-y ce lien (depuis la démo NFC sur Android, ou avec une appli d'écriture NFC) :</p>
    <p><code style="word-break:break-all">https://maquettes.atma-digital.re/labo-ra/#/demo/nfc?tag=talisman</code></p>
    <p>Sur iPhone, approcher le tag affiche une notification qui ouvre la démo directement.</p></div></div>

  <h2>Pour une démonstration réussie</h2>
  <ul>
    <li>Ouvre le site une première fois avec du réseau : il se garde ensuite en mémoire et fonctionne même hors connexion.</li>
    <li>Prévois un endroit bien éclairé pour les démos caméra, et un coin calme pour le souffle et le chant.</li>
    <li>Sur iPhone, ouvre avec <b>Safari</b> ; sur Android, avec <b>Chrome</b>.</li>
    <li>Ajoute le Labo à l'écran d'accueil pour l'ouvrir en plein écran, comme une appli.</li>
  </ul>`;
  app.replaceChildren(p);
  return null;
}

export function pageCoulisses(app) {
  document.title = "Coulisses · Labo RA";
  const p = el("main", { class: "page" });
  p.innerHTML = `${RETOUR}
  <h1>🎬 Coulisses</h1>
  <p class="chapo">Tout le Labo tourne dans le navigateur : un simple lien ou un QR suffit, l'expérience démarre directement. Voici ce qui se passe sous le capot, et ce qu'une appli native ajouterait.</p>

  <h2>Les briques utilisées</h2>
  <table class="tableau">
    <tr><th>Capteur</th><th>Technologie web</th><th>Démos</th></tr>
    <tr><td>Micro</td><td>Web Audio : volume, bande des basses, autocorrélation pour la note</td><td>Plumes, miroir, coffre, dragon</td></tr>
    <tr><td>Mouvement</td><td>DeviceMotion / DeviceOrientation, avec autorisation demandée au toucher sur iPhone et sur Chrome Android 152+</td><td>Neige, labyrinthe, boussole, sort, longue-vue, portail</td></tr>
    <tr><td>Caméra</td><td>getUserMedia + WebGL pour les filtres en direct</td><td>Décodeur, lucioles, potion, QR</td></tr>
    <tr><td>Image imprimée</td><td>MindAR (suivi d'image) + three.js</td><td>La carte qui prend vie</td></tr>
    <tr><td>Visage et mains</td><td>MediaPipe Tasks Vision (modèles embarqués, calcul sur le téléphone)</td><td>Masque, mains du mage</td></tr>
    <tr><td>RA au sol</td><td>&lt;model-viewer&gt; : WebXR ou Scene Viewer sur Android, Quick Look sur iPhone (fichier USDZ généré à la volée)</td><td>Le renard dans ta pièce</td></tr>
    <tr><td>Voix, GPS, NFC</td><td>Web Speech, Geolocation, Web NFC</td><td>Mot magique, chaud-froid, talisman</td></tr>
  </table>
  <div class="encadre">Les images de la caméra et du micro restent sur le téléphone : tous les calculs sont faits sur place, tout reste privé.</div>

  <h2>Ce qu'une appli native apporte en plus</h2>
  <ul>
    <li><b>LiDAR et maillage de la pièce</b> (iPhone Pro, iPad Pro) : les objets 3D passent derrière les meubles et rebondissent sur les murs (occlusion réelle).</li>
    <li><b>Occlusion des personnes</b> : un dinosaure peut passer derrière un visiteur.</li>
    <li><b>Ancres géographiques</b> (ARCore Geospatial, ARKit Location Anchors) : un contenu 3D accroché à un lieu précis d'un parc ou d'une façade, partagé par tous les visiteurs.</li>
    <li><b>Suivi d'objets 3D</b> : reconnaître une statue, une maquette ou une bouteille sous tous les angles.</li>
    <li><b>NFC complet sur iPhone</b>, Bluetooth (balises iBeacon pour savoir dans quelle salle on se trouve), notifications de proximité.</li>
    <li><b>Expériences partagées</b> : plusieurs téléphones voient le même objet au même endroit.</li>
    <li>Un rendu 3D plus riche (ombres réalistes, éclairage estimé de la pièce) et un fonctionnement hors ligne garanti dès l'installation.</li>
  </ul>

  <h2>L'état de l'art, fin 2026</h2>
  <ul>
    <li><b>WebXR (RA posée au sol dans le navigateur)</b> : disponible sur Chrome Android avec ARCore. Sur iPhone, Safari passe par Quick Look, la visionneuse RA d'Apple, qui s'ouvre en un toucher.</li>
    <li><b>Nouveauté Safari 27</b> : la balise HTML <code>&lt;model&gt;</code> affiche un objet 3D interactif dans la page, aussi simplement qu'une image. Chrome garde &lt;model-viewer&gt;.</li>
    <li><b>8th Wall</b> : la plateforme hébergée a fermé les nouvelles créations le 28/02/2026 (les projets publiés restent en ligne jusqu'au 28/02/2027). Son framework est devenu libre (MIT) en mars 2026 pour le visage, les images et le ciel ; le suivi au sol (SLAM) passe par un moteur sous licence séparée. Le Labo s'appuie sur MindAR, libre et éprouvé.</li>
    <li><b>Lancement instantané d'une expérience</b> : sur Android, le web prend le relais de Google Play Instant, fermé en décembre 2025. Sur iPhone, les App Clips (lancés par un QR ou un tag) restent la passerelle vers le natif.</li>
  </ul>

  <h2>Quand choisir le web</h2>
  <p>Pour un escape game, un parcours de parc, un menu animé ou une animation d'hôtel, le web suffit souvent largement : zéro installation, mise à jour instantanée, un QR sur la table et la magie démarre. L'appli native devient intéressante pour une expérience récurrente, très 3D, ou ancrée dans un lieu précis.</p>

  <h2>Compatibilité, en bref</h2>
  <ul>
    <li><b>iPhone (Safari, iOS 16+)</b> : micro, mouvement (après autorisation), caméra, MindAR, MediaPipe, Quick Look, GPS. Le lecteur QR utilise une bibliothèque intégrée (jsQR). Web NFC est remplacé par la lecture native des tags qui ouvre un lien. La lampe torche reste réservée aux applis. Reconnaissance vocale sur iOS 27 : une écoute par visite, le clavier prend ensuite le relais. Vibration : un léger « tic » au toucher remplace la vibration longue.</li>
    <li><b>Android (Chrome)</b> : tout fonctionne, y compris Web NFC, la torche et WebXR. Depuis Chrome 152, les capteurs de mouvement se débloquent d'un toucher, comme sur iPhone.</li>
    <li><b>Ordinateur</b> : chaque démo propose un mode simulé (boutons, souris, clavier) pour présenter le principe.</li>
  </ul>

  <h2>Crédits et licences</h2>
  <p style="font-size:14px">three.js (MIT), MindAR (MIT), MediaPipe Tasks Vision (Apache 2.0), &lt;model-viewer&gt; (Apache 2.0), jsQR (Apache 2.0), polices Cinzel et Outfit (SIL OFL). Modèle « Fox » de PixelMannen et tomkranis, Khronos glTF Sample Assets (CC0 / CC-BY 4.0 selon les parties, voir <a href="modeles/renard-LICENCE.md">la licence</a>). Sons générés en direct, illustrations créées pour le Labo.</p>`;
  app.replaceChildren(p);
  return null;
}
