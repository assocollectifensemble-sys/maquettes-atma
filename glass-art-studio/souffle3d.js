// « Soufflez votre pièce » : le parcours. Composer, cueillir, souffler, révéler.
// Ce fichier est léger ; la scène 3D (souffle-scene.js + v/three.min.js) se charge quand la section approche de l'écran.
import { FORMES, ORDRE, COULEURS, DECORS, SEUIL, taille, mesures, coder, decoder, afficher, nommer, decrire, silhouette, croitre, croitreMicro, verser, reprendre } from './souffle-forme.js';
import { ecouter } from './souffle-micro.js';

const S = document.getElementById('souffle'), $ = (s, r = S) => r.querySelector(s), $$ = (s, r = S) => [...r.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, tactile = matchMedia('(pointer:coarse)').matches;
const args = new URLSearchParams(location.search), borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const REPOS = { froid: 0, fil: 0, bris: 0, couche: 0, gros: 0, pince: 0, soir: 0, aube: 0, profil: 0, ecart: 0 };
const JOUR = { ...REPOS, jour: 1, chaud: 0, canne: 0, pose: 1, fini: 1, cadre: 1, zoom: 1, tour: .25, loin: 0, th: 0, az: 0, masse: 1, pont: 0, tourne: 0, noir: 0, serre: .6 }, FEU = { ...REPOS, jour: 0, th: 0, az: .24, canne: 1, pose: 0, fini: 0, zoom: 1, cadre: 1, tangage: .03, pont: 0, tourne: 0, noir: 0, serre: 0 };
const SCENE = { ...REPOS, jour: 0, th: 1, chaud: .6, canne: 0, pose: 1, fini: 1, loin: 0, az: .12, cadre: 1, tour: .55, pont: 0, tourne: 0, serre: 1 }; // la révélation : un faisceau, un sol poli, la pièce seule
const FICHE = { ...SCENE, chaud: 0, aube: 1, az: 0, cadre: .9, zoom: 1, tour: .25, serre: .6 }; // la fiche : la même scène, où le matin se lève derrière la pièce
const regard = f => tangage(f) + (FORMES[f].bas || FORMES[f].id === 'coupe' ? 0 : .10); // sur la fiche, l'œil monte : la lèvre s'ouvre et le sol se voit
const tangage = f => FORMES[f].bas ? -.1 : FORMES[f].id === 'coupe' ? .36 : .18;
const neutre = () => [4, 4, 4, 4, 4, 4];
// Deux gestes de verrier : la pièce choisie décide du four ou du chalumeau, et des mots de chaque étape.
const CANNE = { nom: 'À la canne, devant le four', aller: 'Passer au four', sortir: 'Sortir la pièce du four', duree: 10,
  chauffe: ['La canne plonge dans le four et cueille le verre en fusion.', 'Le verre tourne dans le four. Il passe du rouge à l’orange.', 'Il blanchit : le voilà souple comme du miel.'],
  pret: 'Le verre est prêt. À vous de lui donner votre souffle.', retour: 'La pièce retourne au four, elle rougit à nouveau.', encore: 'Elle est souple à nouveau. Soufflez quand vous voulez.', pontil: 'Le pontil prend la pièce par le fond.', coup: 'un coup sec la libère de la canne.', froid: 'Le col refroidit, une ligne le marque.', libre: 'Elle est libre, tenue par le pontil.', col: 'Le col s’ouvre au feu.', fin: 'Elle refroidit : sa couleur apparaît.' };
const FLAMME = { nom: 'Au chalumeau, dans la flamme', aller: 'Passer à la flamme', sortir: 'Sortir la pièce de la flamme', duree: 10,
  chauffe: ['Le tube de verre entre dans la flamme du chalumeau.', 'Il tourne sur lui-même. Son bout rougit et s’arrondit.', 'Il blanchit : le voilà souple comme du miel.'],
  pret: 'Le verre est prêt. Soufflez dans le tube, votre pièce va naître.', retour: 'La pièce retourne à la flamme, elle rougit à nouveau.', encore: 'Elle est souple à nouveau. Soufflez quand vous voulez.', pontil: 'Une baguette de verre prend la pièce par le fond.', coup: 'un coup sec la libère du tube.', froid: 'L’attache refroidit, une ligne la marque.', libre: 'Elle est libre, tenue par la baguette.', col: 'L’attache se forme à la flamme.', fin: 'Elle refroidit : sa couleur apparaît.' };
// Le décor se ramasse avant le souffle : la masse chaude roule sur la matière et l'emporte.
const ROULER = ['', 'Elle roule sur les baguettes d’ivoire et les emporte.', 'Elle roule sur la fritte et ramasse les grains de couleur.', 'Elle roule sur les picots : chaque creux gardera une bulle d’air.', 'Elle roule sur la feuille d’or et l’emporte.', 'Elle roule sur la feuille d’argent et l’emporte.'];
const geste = () => FORMES[piece.forme].flamme ? FLAMME : CANNE;

const piece = { forme: 0, couleur: 0, decor: 0, g: 1, ouv: 1, emp: neutre() };
let coup = null, courbe = null, garde = null; // coup : le geste qui libère la pièce ; courbe : le souffle dessiné ; garde : la pièce à reprendre
let scene, etape = '', nom = '', carte = null, micro = null, minuteurs = [];
const jeu = { g: 0, force: 0, doigt: 0, tenue: 0, chaud: 1, parts: [], nb: 0, actif: false, silence: 0, pret: false };

// ---------- Interface ----------
const vignette = f => { const v = silhouette({ forme: f, couleur: 0, decor: 0, g: 1, ouv: 1, emp: neutre() }); return `<svg viewBox="${v.boite}" aria-hidden="true"><path d="${v.d}"/></svg>`; };
const bornes = f => `${f.cm[0]} à ${f.cm[1]} cm ${f.dim}`;
const choix = (cle, titre, liste, dessin) => `<fieldset data-g="${cle}"><legend>${titre}</legend><div class="rang">${(liste === FORMES ? ORDRE : liste.map((_, i) => i)).map(i => [liste[i], i]).map(([o, i]) => `<label><input type="radio" name="s-${cle}" value="${i}"${i ? '' : ' checked'}><span>${dessin(o, i)}<em>${o.n}</em></span></label>`).join('')}</div></fieldset>`;
$('.pan').innerHTML = `
<div class="p-composer"><div class="onglets" role="group" aria-label="Choix à composer">${[['forme', 'Forme'], ['couleur', 'Couleur'], ['decor', 'Décor']].map(([c, t], i) => `<button type="button" data-o="${c}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
${choix('forme', 'Forme', FORMES, (o, i) => vignette(i))}${choix('couleur', 'Couleur', COULEURS, o => `<i class="past" style="--c:${o.s}"></i>`)}${choix('decor', 'Décor', DECORS, (o, i) => `<i class="deco d${i}"></i>`)}
<p class="bornes"></p><button type="button" class="bt trait reprise" data-a="reprendre" hidden></button><button type="button" class="bt feu" data-a="cueillir">Passer au four</button></div>
<div class="p-cueillir"><div class="braise" aria-hidden="true"><span><i></i></span><p><b>Rouge</b><b>Orange</b><b>Blanc</b></p></div><button type="button" class="bt clair" data-a="passer"></button></div>
<div class="p-souffler"><div class="mesure" aria-hidden="true"><b><output class="cm">0</output> cm</b><span class="jauge"><i></i></span><span class="air"><i></i></span></div>
<div class="depart"><button type="button" class="bt feu" data-a="micro">${tactile ? 'Souffler dans mon téléphone' : 'Souffler dans mon micro'}</button><p class="rassure">Le son est analysé en direct sur votre appareil et reste chez vous.</p><button type="button" class="lien" data-a="doigt">${tactile ? 'Souffler du bout du doigt' : 'Souffler avec la souris ou la barre d’espace'}</button></div>
<div class="blocage" role="alert" hidden><p class="conseil"></p><p class="precision"></p><button type="button" class="bt feu" data-a="micro">Réessayer le micro</button><button type="button" class="bt trait" data-a="doigt">${tactile ? 'Continuer au doigt' : 'Continuer à la souris'}</button><a class="lien" href="diag-souffle.html">Vérifier mon micro</a></div>
<div class="cours" hidden><p class="oreille" aria-hidden="true"><span>${tactile ? 'Votre téléphone vous écoute' : 'Votre micro vous écoute'}</span><i></i></p><button type="button" class="bt feu pret" data-a="finir" disabled>Ma pièce est prête</button><button type="button" class="bt clair tenir">Maintenir pour souffler</button><a class="lien verif" href="diag-souffle.html">Vérifier mon micro</a></div></div>
<div class="p-fiche"><p class="sur"></p><label class="nomme"><span class="cache">Nom de la pièce</span><input class="nom" maxlength="36" autocomplete="off" spellcheck="false"></label><figure class="empreinte" hidden><svg viewBox="0 0 320 40" preserveAspectRatio="none" aria-hidden="true"><path/></svg><figcaption>Votre souffle a signé la pièce : ${tactile ? 'touchez' : 'survolez'} la ligne</figcaption></figure><dl></dl><button type="button" class="bt feu" data-a="demander">Demander cette pièce à Mikaël</button><p class="promesse">Mikaël vous répond avec un prix et un délai. Il la souffle, puis elle refroidit lentement dans l’arche.</p><div class="deux"><button type="button" class="bt trait" data-a="partager">Partager</button><button type="button" class="bt trait" data-a="encore">Souffler une autre pièce</button></div><p class="retour" role="status"></p></div>`;
S.insertAdjacentHTML('beforeend', '<button type="button" class="lien abreger" data-a="abreger" hidden>Voir ma pièce tout de suite</button>');
$('.consigne').insertAdjacentHTML('beforebegin', `<p class="promis"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg><span><b>Avec votre bouche, dans le micro</b>, ou ${tactile ? 'au doigt' : 'à la souris'}</span></p>`);
const dire = t => { const e = $('.consigne'); if (e.textContent === t) return; e.textContent = t; if (t && !calme) e.animate?.([{ opacity: 0, transform: 'translateY(12px)', filter: 'blur(5px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 750, easing: 'cubic-bezier(.16,1,.3,1)' }); };
const battre = () => { if (!calme) $('.mesure b').animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.09)', color: '#ffd9a3' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' }); }; // le pendant visuel de la vibration
const apres = (ms, f) => minuteurs.push(setTimeout(f, ms));
const retarder = () => { minuteurs.forEach(clearTimeout); minuteurs = []; };

function aller(e) {
  etape = S.dataset.etape = e; retarder(); coup = null; if (scene) scene.rythme = {};
  const plein = e === 'cueillir' || e === 'souffler' || e === 'reveler';
  S.classList.toggle('plein', plein); document.documentElement.classList.toggle('fige', plein);
  $$('.tete,.pied,.demo,#demande', document).forEach(x => { x.inert = plein; });
  if (e !== 'souffler') fermerMicro();
  $('.abreger').hidden = true; S.classList.remove('grand');
  requestAnimationFrame(cadrer);
}
// La pièce occupe l'espace laissé libre par le titre et le panneau.
function cadrer() {
  ajuster(); if (!scene) return; const c = S.getBoundingClientRect(), pan = $('.pan'), t = $('.entete').getBoundingClientRect(), large = c.width >= 900;
  const p = { left: c.left + pan.offsetLeft, top: c.top + (S.classList.contains('grand') && !large ? c.height : pan.offsetTop) }; // la place finale du panneau, même pendant qu'il glisse
  const feu = etape === 'cueillir' || etape === 'souffler' || etape === 'reveler';
  scene.plafond = feu ? 2 : 3; scene.redimensionner(c.width, c.height);
  const haut = large ? (feu ? 90 : 30) : t.bottom - c.top + 6, bas = large ? (etape === 'reveler' ? c.height * .85 : feu ? p.top - c.top - 14 : c.height - 40) : p.top - c.top - (etape === 'fiche' ? Math.min(44, (p.top - c.top) * .1) : 8), droite = large && !feu ? p.left - c.left : c.width;
  const plate = !feu && etape !== 'fiche' && c.width > c.height && c.height < 600 && FORMES[piece.forme].id === 'coupe', zone = borne((bas - haut) / c.height, .25, 1) * (plate ? .76 : !large && !feu && etape !== 'fiche' && bas - haut < 180 && FORMES[piece.forme].id === 'coupe' ? .86 : 1); // téléphone couché : la coupe, vue de haut, reste sous le titre
  scene.o.zone = zone; scene.o.zoneX = droite / c.width;
  scene.viser({ dy: .5 - (haut + bas) / 2 / c.height, dx: .5 - droite / 2 / c.width });
}
// Le nom tient en entier : le corps descend jusqu'à la largeur du champ.
function ajuster() { const n = $('.nom'); n.style.fontSize = ''; if (!n.offsetParent) return; let t = parseFloat(getComputedStyle(n).fontSize); while (n.scrollWidth > n.clientWidth && t > 15) n.style.fontSize = `${t -= 1}px`; }
function choisir(cle, i) {
  piece[cle] = i; scene?.changer({ [cle]: i }); if (cle === 'forme') scene?.viser({ tangage: tangage(i) });
  const f = FORMES[piece.forme]; $('.bornes').innerHTML = `<b>${f.n}</b>, ${bornes(f)} selon votre souffle<br>${geste().nom}`; $('[data-a=cueillir]').textContent = geste().aller; if (cle === 'forme') cadrer();
}
function composer() {
  if (scene) { scene.prise = 1; scene.reste = 0; }
  Object.assign(piece, { g: 1, ouv: 1, emp: neutre() }); scene?.changer({ ...piece, emp: neutre() }); scene?.viser({ ...JOUR, tangage: tangage(piece.forme) });
  ['forme', 'couleur', 'decor'].forEach(c => { $(`[name=s-${c}][value="${piece[c]}"]`).checked = true; }); choisir('forme', piece.forme);
  const b = $('.reprise'); b.hidden = !garde; if (garde) b.textContent = garde.finie ? `Revoir « ${garde.nom} »` : 'Reprendre ma pièce';
  dire(''); aller('composer');
}
// Quitter garde la pièce : le bouton « Reprendre » la rend telle quelle, à la même taille.
const estPlein = () => S.classList.contains('plein');
function garder() {
  if (etape === 'reveler' || etape === 'fiche') garde = { finie: true, nom, courbe, piece: { ...piece, emp: [...piece.emp] } };
  else if (etape === 'souffler' && jeu.g > .02) garde = { piece: { ...piece }, g: jeu.g, parts: jeu.parts, trace: jeu.trace, nb: jeu.nb };
}
function laisser() { garder(); composer(); }
function quitter() { if (history.state?.souffle) history.back(); else laisser(); } // la croix et le bouton Retour font le même chemin
function entrer() { if (!history.state?.souffle) history.pushState({ souffle: 1 }, ''); }
function reprendrePiece() {
  const q = garde; if (!q) return; entrer(); Object.assign(piece, q.piece);
  if (q.finie) { nom = q.nom; courbe = q.courbe; fiche(true); return; }
  scene.prise = 1; scene.reste = 0; scene.changer({ forme: piece.forme, couleur: piece.couleur, decor: piece.decor });
  Object.assign(jeu, { force: 0, doigt: 0, tenue: 0, chaud: 1.1, silence: 0, pret: false, enCours: false, feu: 0, duree: 0, plein: false, g: q.g, sur: q.g, parts: q.parts, trace: q.trace, nb: q.nb }); souffler(true);
}
addEventListener('popstate', () => {
  if (!scene) return; const la = history.state?.souffle;
  if (!la && estPlein()) laisser();
  else if (!la && etape === 'fiche' && nee && !new URLSearchParams(location.search).has('piece')) laisser();
  else if (la && etape === 'composer' && garde?.finie) reprendrePiece();
});

// ---------- Chauffer : l'idée fond, le verre entre dans le feu, rougit, blanchit, puis ressort ----------
let fondre = 0, auFeu = 0, sorti = false, roule = 0; // auFeu : secondes passées dans le feu
function cueillir() {
  Object.assign(jeu, { g: 0, force: 0, doigt: 0, tenue: 0, chaud: 1.1, parts: [], nb: 0, g0: 0, actif: false, silence: 0, pret: false, enCours: false, feu: 0, duree: 0, sur: 0, plein: false, trace: [] }); entrer();
  const G = geste(), froid = G === FLAMME ? .12 : .55; auFeu = 0; sorti = false; roule = 0; scene.reste = 0; $('[data-a=passer]').textContent = G.sortir; $('.pan').style.setProperty('--br', 0);
  aller('cueillir'); dire(G.chauffe[0]); $('[data-a=passer]').focus({ preventScroll: true });
  scene.viser({ ...FEU, chaud: 1.1, tour: 1.1, feu: .8 }); fondre = 1;
  if (!calme) apres(620, () => scene.viser({ masse: 0 }));
  apres(calme ? 0 : 1000, () => scene.viser({ loin: 1, az: 0, cadre: .8, chaud: froid }));
  apres(calme ? 100 : 1900, () => { scene.prise = piece.decor ? 0 : 1; scene.viser({ masse: 1 }); auFeu = .001; });
}
// Une image de chauffe : la couleur du verre suit le temps passé dans le feu.
function chauffer(dt) {
  if (!auFeu || sorti) return; const G = geste(), av = auFeu / G.duree; auFeu += dt; const t = borne(auFeu / G.duree), froid = G === FLAMME ? .12 : .55;
  scene.viser({ chaud: froid + (1.28 - froid) * t ** .75, tour: 1.1 + .5 * t, feu: .7 + .3 * t }); $('.pan').style.setProperty('--br', t.toFixed(3));
  for (const [k, i] of [[.28, 1], [.72, 2]]) if (av < k && t >= k) { dire(G.chauffe[i]); navigator.vibrate?.(12); }
  if (t >= 1) sortir();
}
function sortir() {
  if (etape !== 'cueillir') return; if (sorti) { if (roule) { roule = 0; scene.prise = 1; retarder(); souffler(); } return; }
  sorti = true; retarder(); scene.prise = piece.decor ? 0 : 1; scene.viser({ masse: 1, loin: 0, az: .24, cadre: 1, chaud: 1.15 });
  if (!piece.decor || calme) { apres(calme ? 200 : 1500, () => { scene.prise = 1; souffler(); }); return; }
  apres(900, () => { scene.viser({ couche: 1, tour: 0, chaud: 1, tangage: .42, cadre: 1.1, feu: .5 }); dire(ROULER[piece.decor]); $('[data-a=passer]').textContent = 'Souffler tout de suite'; });
  apres(1700, () => { roule = .001; });
}
// La masse roule seule ; un glissement du doigt la fait rouler plus vite.
function rouler(dt) {
  scene.prise = Math.min(1, scene.prise + dt / 3); $('.pan').style.setProperty('--br', (1 - .35 * scene.prise).toFixed(3));
  if (scene.prise >= 1) { roule = 0; navigator.vibrate?.(18); scene.viser({ couche: 0, tangage: FEU.tangage, tour: .9 }); apres(700, souffler); }
}

// ---------- Souffler ----------
function souffler(suite) {
  if (etape === 'souffler') return; fondre = 0; piece.g = jeu.g; piece.ouv = 0; piece.emp = empreinte();
  scene.changer({ g: jeu.g, ouv: 0, emp: [...piece.emp] }); scene.viser({ ...FEU, loin: 0, masse: 1, chaud: 1, tour: .9, feu: .5 }); // le four s'assombrit : la silhouette du verre s'en détache dès le premier souffle
  aller('souffler'); montrer('depart'); $('[data-a=finir]').disabled = true; mesurer();
  dire(suite === true ? 'Votre pièce vous a attendu. Reprenez votre souffle.' : geste().pret); $('[data-a=micro]').focus({ preventScroll: true });
}
const montrer = c => ['depart', 'blocage', 'cours'].forEach(x => { $('.' + x).hidden = x !== c; });
const commencer = t => { montrer('cours'); jeu.actif = true; dire(t); cadrer(); $('.tenir').focus({ preventScroll: true }); };
const GESTE = tactile ? 'Soufflez vers le bas du téléphone, à une dizaine de centimètres.' : 'Soufflez vers votre micro, à une dizaine de centimètres.';
const RELAIS = tactile ? 'Le bout de votre doigt souffle aussi : gardez ce bouton appuyé.' : 'Votre souris souffle aussi : gardez ce bouton appuyé.';
let essai = 0, demande = false; // essai : numéro de la demande en cours ; quitter l'étape la rend caduque
// Appelé dans le clic même : ecouter() lance getUserMedia avant toute attente, sinon le navigateur peut refuser d'office.
function ouvrirMicro() {
  if (demande || micro) return; demande = true; const n = ++essai;
  ecouter(m => { if (n === essai) suivre(m); }).then(m => {
    if (n !== essai) { m.fermer(); return; }
    demande = false; micro = m; $('.pan').dataset.micro = '1'; if (jeu.actif) dire(GESTE); else commencer(GESTE);
  }, e => { if (n !== essai) return; demande = false; if (!jeu.actif) bloquer(e); });
}
// Chaque mesure du micro : la barre d'écoute vit dès l'ouverture, le doigt est proposé si le souffle tarde.
function suivre(m) {
  const p = $('.pan'); jeu.dernier = m; jeu.mic = m.force; jeu.doute = m.doute || 0; jeu.soupcon = m.soupcon || 0; jeu.pret = m.pret;
  p.dataset.ecoute = m.etat; p.style.setProperty('--niv', m.niveau.toFixed(2));
  if (m.etat === 'accord') { if (!jeu.actif && $('.blocage').hidden) dire('Touchez Autoriser pour souffler avec votre bouche.'); return; }
  if (m.etat === 'souffle') delete p.dataset.relais;
  else if (!jeu.g && !jeu.doigt && !p.dataset.relais && (m.etat === 'muet' || m.attente > 6)) { p.dataset.relais = '1'; dire(RELAIS); }
}
// Micro refusé, bloqué ou absent : le chemin pour l'autoriser, et deux gestes au choix.
function bloquer(e) {
  montrer('blocage'); $('.conseil').textContent = e.conseil || 'Autorisez le micro pour souffler : touchez le cadenas à gauche de l’adresse, puis Autorisations, Micro.'; $('.precision').textContent = e.precision || '';
  S.dataset.blocage = e.cause || 'autre'; dire('Votre verre vous attend.'); cadrer(); $('.blocage [data-a=micro]').focus({ preventScroll: true });
  if (!calme) $('.blocage').animate?.([{ transform: 'translateY(14px)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.16,1,.3,1)' }); // chaque nouvel essai se voit
}
function fermerMicro() { essai++; demande = false; micro?.fermer(); micro = null; jeu.mic = 0; jeu.doute = 0; jeu.actif = false; jeu.doigt = 0; const d = $('.pan').dataset; delete d.micro; delete d.ecoute; delete d.relais; }
const centimetres = (g = jeu.g) => Math.max(g > 0 ? 1 : 0, Math.round(taille({ ...piece, g }) * (g < SEUIL ? g / SEUIL : 1)));
const gagne = () => jeu.g - (jeu.g0 ?? 0) > .025 && (jeu.doigt || (jeu.doute || 0) < .4); // seul le verre gagné compte : une voix laisse la pièce à sa taille, et le texte neutre
const franc = () => jeu.g - jeu.g0 > .08 && jeu.pic < .15; // l'éloge attend la fin du souffle : au banc, 58 souffles sur 60 le reçoivent, aucune voix, aucune musique (tests/voix-regle.mjs)
function mesurer() {
  $('.cm').textContent = centimetres(); $('.jauge i').style.clipPath = `inset(0 ${(100 - jeu.g * 100).toFixed(1)}% 0 0)`; $('.pan').style.setProperty('--f', jeu.force.toFixed(2));
}
const pres = () => .8 + .26 * jeu.g; // au feu, on s'approche d'une petite pièce ; une grande garde de l'air autour d'elle
// Appelé à chaque image : fait vivre le verre.
function vivre(dt) {
  if (fondre) { fondre = Math.max(0, fondre - dt / (calme ? .2 : 1.1)); const g = fondre * fondre; piece.g = g; scene.changer({ g, ouv: g }); if (!fondre) scene.changer({ g: 0, ouv: 0 }); return; }
  if (etape === 'reveler' && !ouvre) return;
  if (etape === 'reveler' && ouvrir < 1) { ouvrir = Math.min(1, ouvrir + dt / (calme ? .2 : 1.7)); const t = ouvrir * ouvrir * (3 - 2 * ouvrir); scene.changer({ ouv: t, emp: depart.map((v, i) => v + (piece.emp[i] - v) * t), g: departG + (piece.g - departG) * t }); return; }
  if (etape === 'cueillir') { if (roule) rouler(dt); else chauffer(dt); return; }
  if (etape !== 'souffler') return;
  // Au doigt, le souffle a la forme d'une vraie expiration : il monte, tient, puis s'épuise.
  if (jeu.doigt) { jeu.tenue += dt; } else jeu.tenue = 0;
  const main = jeu.doigt ? borne(jeu.tenue / .5) * borne((4.2 - jeu.tenue) / 1.6) : 0, f = Math.max(main, jeu.mic || 0);
  jeu.force += (f - jeu.force) * (1 - Math.exp(-dt * 12)); if (jeu.force < .02) jeu.force = 0;
  const souffle = jeu.actif && jeu.force > .06; jeu.pic = Math.max(jeu.pic || 0, jeu.doigt ? 0 : jeu.doute || 0);
  if (souffle && jeu.g >= 1) { jeu.silence = 0; } // taille maximale : la pièce attend votre accord
  else if (souffle) {
    if (!jeu.enCours) { jeu.enCours = true; jeu.duree = 0; jeu.nb++; jeu.g0 = jeu.g; jeu.dit = 0; jeu.pic = 0; }
    if (jeu.feu) { jeu.feu = 0; scene.viser({ loin: 0, az: .24, cadre: 1, feu: .5 }); } // souffler suffit à sortir la pièce du feu : chacun son rythme
    jeu.silence = 0; const av = Math.floor(jeu.g * 6); if (jeu.doigt) croitre(jeu, dt); else croitreMicro(jeu, jeu.doute || 0, dt); if (!jeu.dit && gagne() && (jeu.doigt ? jeu.duree > .1 : jeu.duree > .4 && jeu.pic < .25)) { jeu.dit = 1; navigator.vibrate?.(14); dire('Votre souffle est là : le verre grandit.'); } jeu.trace.push([jeu.force, dt]); const k = Math.min(5, Math.floor(jeu.g * 6)), q = jeu.parts[k] || (jeu.parts[k] = [0, 0]); q[0] += jeu.force * dt; q[1] += dt;
    if (k > av) { navigator.vibrate?.(22); battre(); }
  } else if (jeu.reserve > 0 && !jeu.doigt && (jeu.doute || 0) < .15 && jeu.pic < .15) { verser(jeu, dt); // souffle bref confirmé : il reçoit toute sa taille
  } else if (jeu.feu) { // la réchauffe : cinq secondes au feu, le verre rougit et s'assouplit
    jeu.feu += dt; jeu.chaud = Math.min(1.18, jeu.chaud + dt * .17);
    if (jeu.feu > 5) { jeu.feu = 0; scene.viser({ loin: 0, az: .24, cadre: 1, feu: .5 }); dire(jeu.g < SEUIL ? geste().encore : 'Encore un souffle pour l’agrandir, ou gardez cette taille.'); }
  } else {
    jeu.chaud = Math.max(.8, jeu.chaud - dt * .02);
    if (jeu.enCours && (jeu.silence += dt) > .35) { jeu.enCours = false; if (jeu.g >= 1) { /* elle reste devant vous */ } else if (jeu.duree > .5 && gagne()) { const n = centimetres() - centimetres(jeu.g0); jeu.feu = .001; dire(`${n > 0 && franc() ? `Beau souffle : ${n} cm de plus. ` : ''}${geste().retour}`); scene.viser({ loin: 1, az: 0, cadre: pres(), feu: .85 }); } }
  }
  if (jeu.feu && !jeu.doigt && jeu.g0 !== undefined && (jeu.doute || 0) > .5 && !gagne()) { jeu.feu = 0; scene.viser({ loin: 0, az: .24, cadre: 1, feu: .5 }); } // la voix se reconnaît parfois après coup : la pièce reste devant vous
  reprendre(jeu, jeu.doigt ? 0 : jeu.doute || 0, souffle, dt); // une voix ou une chanson reconnue après coup : le verre revient à sa taille d'avant
  // Un son qui n'est pas un souffle : on le dit, puis la consigne revient dès que le calme revient.
  if (souffle || jeu.feu) jeu.bruit = false;
  else if (jeu.actif && jeu.doute > .6) { jeu.bruit = true; dire('J’entends du son autour de vous. Soufflez simplement vers le micro.'); }
  else if (jeu.actif && jeu.bruit && jeu.doute < .25) { jeu.bruit = false; dire($('.pan').dataset.relais ? RELAIS : GESTE); }
  $('.pan').classList.toggle('au-feu', !!jeu.feu); $('.pan').style.setProperty('--br', borne((jeu.chaud - .42) / .76).toFixed(3));
  scene.lueur = jeu.force; piece.g = jeu.g; piece.emp = empreinte(); scene.mou = calme ? 0 : Math.sin(scene.t * 2.1) * .012 * jeu.g * jeu.chaud;
  scene.changer({ g: jeu.g, ouv: 0, emp: scene.piece.emp.map((v, i) => v + (piece.emp[i] - v) * (1 - Math.exp(-dt * 3))) }); scene.viser({ chaud: jeu.chaud, tour: .8 + jeu.force });
  mesurer(); if (jeu.g >= SEUIL && jeu.actif) $('[data-a=finir]').disabled = false;
  if (jeu.g >= 1 && !jeu.plein) { jeu.plein = true; navigator.vibrate?.([20, 50, 20]); dire('Votre pièce a atteint sa plus grande taille. Touchez « Ma pièce est prête ».'); }
  $('.p-souffler').classList.toggle('au-max', jeu.g >= 1);
}
// Le rythme du souffle devient la silhouette : six mesures, de 0 à 7.
function empreinte() {
  const v = []; for (let i = 0; i < 6; i++) { const q = jeu.parts[i]; if (q && q[1] > .02) v.push(Math.round(borne((q[0] / q[1] - .25) / .75) * 7)); }
  return v.length ? Array.from({ length: 6 }, (_, i) => v[i % v.length]) : neutre();
}

// ---------- Révéler ----------
let ouvrir = 1, ouvre = false, nee = false, depart = neutre(), departG = 1;
// Le souffle dessiné : trente-deux mesures de la force reçue, dans l'ordre où elle est venue.
function dessiner(t) {
  const T = t.reduce((a, [, d]) => a + d, 0); if (T < .4) return null; const v = Array.from({ length: 32 }, () => [0, 0]); let x = 0;
  for (const [f, d] of t) { const k = Math.min(31, Math.floor(x / T * 32)); v[k][0] += f * d; v[k][1] += d; x += d; }
  let av = 0; const w = v.map(([a, d]) => (av = d ? a / d : av)), m = Math.max(...w) || 1; return w.map(f => Math.round(f / m * 31));
}
function trait(c, w, h) { // une ligne d'encre : fine au repos, pleine quand le souffle est fort
  const P = c.map((v, i) => [w * (i + 1) / 33, .03 * h + v / 31 * h * .46]), pts = [[0, .012 * h], ...P, [w, .012 * h]], bord = (q, k) => q.slice(1).map(([x, y], i) => { const [a, b] = q[i], m = (a + x) / 2; return `C${m.toFixed(1)} ${(h / 2 + k * b).toFixed(1)} ${m.toFixed(1)} ${(h / 2 + k * y).toFixed(1)} ${x.toFixed(1)} ${(h / 2 + k * y).toFixed(1)}`; }).join('');
  return `M0 ${h / 2}${bord(pts, -1)}${bord([...pts].reverse(), 1)}Z`;
}
// Le pontil prend le fond, un coup sec libère le col, la pièce se retourne tenue par le pontil, le col s'ouvre au feu. Noir. Puis la lumière.
function finir() {
  if (etape !== 'souffler') return; const G = geste(), ms = calme ? .12 : 1; departG = jeu.g; depart = [...scene.piece.emp]; piece.emp = empreinte(); piece.g = Math.round(borne(jeu.g, SEUIL) * 63) / 63; piece.ouv = 1; nom = nommer(piece); courbe = dessiner(jeu.trace);
  scene.lueur = 0; scene.mou = 0; ouvrir = 0; ouvre = false; aller('reveler'); dire(G.pontil); jeu.feu = 0; $('.pan').classList.remove('au-feu'); navigator.vibrate?.(20);
  scene.prise = 1; scene.viser({ chaud: .8, tour: .7, feu: .6, loin: 0, az: .24, cadre: 1.12, pont: 1, serre: .5 });
  apres(1100 * ms, () => { dire(G.froid); scene.viser({ froid: 1, fil: 1, chaud: .6, tour: .35, profil: 1 }); });
  apres(3000 * ms, () => {
    dire(`${tactile ? 'Touchez' : 'Cliquez'} la pièce : ${G.coup}`);
    coup = () => { coup = null; retarder(); navigator.vibrate?.([35, 40, 12]); claquer(); scene.casser?.(); dire(G.libre); scene.viser({ ecart: 1 }); suite(G, ms); }; apres(3400 * ms, () => coup?.());
  });
}
function suite(G, ms) {
  apres(500 * ms, () => { $('.abreger').hidden = false; });
  apres(1000 * ms, () => scene.viser({ canne: 0 })); // la canne s'écarte d'abord de quelques centimètres : les deux tiges et la cassure se lisent, puis elle sort
  apres(1450 * ms, () => { scene.elan = calme ? 0 : 1.6; scene.viser({ tourne: 1, profil: 0 }); });
  apres(2600 * ms, () => { dire(G.col); scene.viser({ loin: 1, az: .5, tangage: FORMES[piece.forme].bas ? -.34 : .46, chaud: 1.05, froid: 0, bris: 0, tour: 1.1, feu: .7, cadre: pres(), pince: G === CANNE ? 1 : 0 }); });
  apres(3300 * ms, () => { ouvre = true; });
  apres(5000 * ms, () => scene.viser({ pince: 0 }));
  apres(5900 * ms, () => { dire(''); scene.viser({ noir: 1 }); });
  apres(6450 * ms, () => { // coupe : la pièce est posée, la caméra part de loin et s'approche pendant que la couleur monte
    ouvrir = 1; scene.changer({ ouv: 1, emp: [...piece.emp], g: piece.g }); scene.viser({ ...SCENE, tangage: tangage(piece.forme), cadre: calme ? 1 : 1.5, noir: 1 }, true);
    scene.rythme = { cadre: .85, chaud: 1.1 }; scene.viser({ noir: 0, cadre: .98 }); dire(G.fin);
  });
  apres(7100 * ms, () => scene.viser({ chaud: 0 }));
  apres(9300 * ms, () => { scene.rythme = { cadre: .8, chaud: 1.1, tangage: .9 }; scene.viser({ cadre: .74, tour: .9, tangage: tangage(piece.forme) + (FORMES[piece.forme].bas ? -.06 : .14) }); dire(`Voici ${nom}.`); });
  apres(10300 * ms, () => scene.viser({ aube: 1 })); // le regard s'approche de la lèvre et du décor
  apres(calme ? 1400 : 11300, montrerFiche);
}
const montrerFiche = () => { scene.voile = 0; fiche(true); };
const lien = () => { const u = new URL('sur-mesure.html', location.href); u.search = ''; u.searchParams.set('piece', afficher(coder(piece))); if (nom !== nommer(piece)) u.searchParams.set('nom', nom); if (courbe) u.searchParams.set('s', courbe.map(v => v.toString(32)).join('')); return u.href; };
const resume = () => `« ${nom} » : ${decrire(piece)}.\nCode de création : ${afficher(coder(piece))}\nLa revoir en 3D : ${lien()}`;
let vue = '';
function remplir() {
  const t = resume(), p = document.getElementById('piece'); if (p) p.value = t;
  const d = { id: FORMES[piece.forme].id, nom, desc: decrire(piece), taille: mesures(piece), cm: taille(piece), geste: geste().nom, code: afficher(coder(piece)), lien: lien(), vue };
  document.dispatchEvent(new CustomEvent('creation', { detail: d }));
  try { sessionStorage.piece = t; sessionStorage.creation = JSON.stringify(d); } catch (e) { /* stockage fermé : le champ suffit */ } }
const PROMESSE = 'Mikaël vous répond avec un prix et un délai. Il la souffle, puis elle refroidit lentement dans l’arche.';
function fiche(focus) {
  ouvrir = 1; nee = !!focus; scene.changer({ ...piece, emp: [...piece.emp] }); scene.viser({ ...FICHE, tangage: regard(piece.forme) }); vue = '';
  $('.sur').textContent = [FORMES[piece.forme].n, COULEURS[piece.couleur].n.toLowerCase(), DECORS[piece.decor].n.toLowerCase()].join(', ');
  $('.promesse').textContent = window.BUDGET?.(FORMES[piece.forme].id, taille(piece)) ?? PROMESSE;
  $('.nom').value = nom; $('.empreinte').hidden = !courbe; if (courbe) $('.empreinte path').setAttribute('d', trait(courbe, 320, 40));
  $('.p-fiche dl').innerHTML = [['Fabrication', geste().nom.replace(/(,.*)/, '<span>$1</span>')], ['Taille estimée', mesures(piece)], ['Code', afficher(coder(piece))]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('.retour').textContent = ''; history.replaceState(history.state, '', lien()); remplir(); aller('fiche'); if (focus && !calme) { S.classList.add('grand'); apres(2400, () => { S.classList.remove('grand'); cadrer(); }); apres(3600, rejouer); } dire(`${nom} est née. ${decrire(piece)}.`); if (focus) { S.scrollIntoView({ block: 'start', behavior: 'instant' }); $('[data-a=demander]').focus({ preventScroll: true }); }
  carte = null; apres(focus && !calme ? 3300 : 900, preparer);
}
// La carte à partager : 1080 × 1350, la pièce, son nom, l'atelier.
async function preparer() {
  await document.fonts.load('800 80px Anybody').catch(() => 0); if (etape !== 'fiche') return; figer();
  if (!vue) { vue = scene.photo(360, 450).toDataURL('image/jpeg', .86); remplir(); }
  const c = scene.photo(1080, 1350), x = c.getContext('2d'); x.fillStyle = '#ffeedd'; x.textBaseline = 'alphabetic';
  const ombre = (a, b, f) => { const q = x.createLinearGradient(0, a, 0, b); q.addColorStop(0, 'rgba(26,11,6,0)'); q.addColorStop(.45, `rgba(26,11,6,${f * .8})`); q.addColorStop(1, `rgba(26,11,6,${f})`); x.fillStyle = q; x.fillRect(0, Math.min(a, b), 1080, Math.abs(b - a)); };
  ombre(880, 1350, .94); ombre(260, 0, .8); x.fillStyle = '#ffeedd'; // le nom se lit sur toutes les teintes
  let t = 132; do { x.font = `800 ${t}px Anybody, sans-serif`; t -= 4; } while (x.measureText(nom).width > 936 && t > 30);
  x.fillText(nom, 72, 1150); x.font = '500 32px Albert, sans-serif';
  x.fillText([FORMES[piece.forme].n, COULEURS[piece.couleur].n, DECORS[piece.decor].n].join(', '), 72, 1204);
  x.fillText(`Environ ${mesures(piece)}, ${afficher(coder(piece))}`, 72, 1248);
  if (courbe) { x.save(); x.translate(72, 1268); x.fillStyle = '#ff9a5c'; x.fill(new Path2D(trait(courbe, 936, 54))); x.restore(); }
  x.font = '800 30px Anybody, sans-serif'; x.fillText('Glass Art Studio', 72, 90, 420); x.font = '500 28px Albert, sans-serif'; x.fillText('L’Hermitage, La Réunion', 72, 128, 420); // à gauche du fil
  carte = await new Promise(f => c.toBlob(f, 'image/jpeg', .92)); S.dataset.carte = '1';
}
async function partager() {
  const r = $('.retour'), url = lien(), titre = `${nom}, soufflée chez Glass Art Studio`; if (!carte) await preparer();
  const img = carte && new File([carte], `${afficher(coder(piece))}.jpg`, { type: 'image/jpeg' });
  try {
    if (img && navigator.canShare?.({ files: [img] })) { await navigator.share({ files: [img], title: titre, text: `${titre}\n${url}` }); return; }
    if (navigator.share && tactile) { await navigator.share({ title: titre, text: titre, url }); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  if (img) { const a = document.createElement('a'); a.href = URL.createObjectURL(img); a.download = img.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  let copie = false; try { await navigator.clipboard.writeText(url); copie = true; } catch (e) { /* presse-papiers fermé : le lien reste dans la barre d'adresse */ }
  r.textContent = copie ? 'Image enregistrée, lien copié : à vous de les envoyer.' : 'Image enregistrée. Le lien de votre pièce est dans la barre d’adresse.';
}
// La pièce accompagne le visiteur : son image glisse de la scène jusqu'à la demande.
function demander() {
  figer();
  if (!vue) vue = scene.photo(360, 450).toDataURL('image/jpeg', .86); remplir();
  const d = document.getElementById('demande'), f = d.querySelector('form') || d, im = d.querySelector('[data-creation] [data-vue]'), c = S.getBoundingClientRect(), p = $('.pan').getBoundingClientRect();
  f.scrollIntoView({ block: 'start', behavior: 'instant' });
  const saisie = [...f.querySelectorAll('textarea,input')].find(x => x.offsetParent), titre = d.querySelector('[data-creation] h2'); ((tactile && titre) || saisie || f).focus({ preventScroll: true });
  const a = im?.getBoundingClientRect(); if (calme || !a?.width) return;
  const large = c.width >= 900, h = Math.min(520, (large ? c.height : p.top - c.top) * .9), l = h * .8, x = ((large ? p.left - c.left : c.width) - l) / 2, y = Math.max(70, c.top + ((large ? c.height : p.top - c.top) - h) / 2);
  const v = Object.assign(new Image(), { src: vue, alt: '' }); v.style.cssText = `position:fixed;z-index:70;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;object-fit:cover;border-radius:16px;pointer-events:none;transform-origin:0 0`; document.body.append(v); im.style.opacity = 0;
  const fin = () => { v.remove(); im.style.opacity = ''; };
  v.animate([{ transform: `translate(${x - a.left}px,${y - a.top}px) scale(${l / a.width},${h / a.height})` }, { transform: 'none' }], { duration: 950, easing: 'cubic-bezier(.3,.9,.25,1)' }).finished.then(fin, fin);
  f.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 600 });
}
// Le souffle rejoué : la ligne se redessine pendant que sa lumière monte dans le verre, du premier au dernier instant.
let rejeu = 0;
// La pièce retrouve sa taille : avant une photo, un partage, ou à la fin du rejeu.
function figer() { rejeu++; $('.empreinte').classList.remove('rejoue'); if (scene?.naitre) { scene.naitre = false; scene.changer({ g: piece.g }); } }
function rejouer() {
  if (!courbe || etape !== 'fiche') return; figer(); const n = ++rejeu, cumul = [0]; for (const v of courbe) cumul.push(cumul.at(-1) + +v + .5); scene.naitre = !calme; // elle renaît, de la goutte à sa taille, au rythme exact du souffle
  const F = $('.empreinte'), t0 = performance.now(); F.classList.add('rejoue');
  const pas = t => { const u = borne((t - t0) / 2600); if (n !== rejeu) return; if (etape !== 'fiche') { figer(); return; } scene.litU = u; if (scene.naitre) { const i = Math.min(31, Math.floor(u * 32)), k = (cumul[i] + (cumul[i + 1] - cumul[i]) * (u * 32 - i)) / cumul[32]; scene.changer({ g: piece.g * (.06 + .94 * k) }); } scene.lit = .35 + .65 * courbe[Math.min(31, Math.floor(u * 32))] / 31; F.style.setProperty('--u', u.toFixed(3)); if (u < 1) requestAnimationFrame(pas); else figer(); };
  requestAnimationFrame(pas);
}
function encore() { garder(); vue = ''; try { sessionStorage.removeItem('creation'); sessionStorage.removeItem('piece'); } catch (e) { /* stockage fermé */ } document.dispatchEvent(new CustomEvent('creation', { detail: null })); history.replaceState(history.state, '', location.pathname); composer(); $('[data-o=forme]').click(); }

// ---------- Gestes ----------
S.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !scene) return;
  if (b.dataset.o) { $$('[data-o]').forEach(x => x.setAttribute('aria-pressed', x === b)); S.dataset.onglet = b.dataset.o; cadrer(); return; }
  ({ cueillir, passer: sortir, micro: ouvrirMicro, doigt: () => { commencer(tactile ? 'Gardez le doigt appuyé : le verre gonfle. Relâchez pour reprendre votre souffle.' : 'Maintenez le bouton ou la barre d’espace : le verre gonfle.'); }, finir, demander, partager, encore, quitter, reprendre: reprendrePiece, abreger: montrerFiche })[b.dataset.a]?.();
});
S.addEventListener('change', e => { const m = /^s-(\w+)$/.exec(e.target.name || ''); if (m) choisir(m[1], +e.target.value); });
$('.nom').addEventListener('input', e => { nom = e.target.value.trim() || nommer(piece); carte = null; ajuster(); history.replaceState(history.state, '', lien()); remplir(); retarder(); apres(700, preparer); });
// Toucher la signature allume, dans le verre, l'anneau soufflé à cet instant.
for (const t of ['pointerdown', 'pointermove']) $('.empreinte').addEventListener(t, e => { if (!scene) return; rejeu++; $('.empreinte').classList.remove('rejoue'); const q = $('.empreinte svg').getBoundingClientRect(); scene.litU = borne((e.clientX - q.left) / q.width); scene.lit = 1; $('.empreinte').style.setProperty('--u', scene.litU.toFixed(3)); });
const tenir = $('.tenir'), presser = e => { e.preventDefault(); jeu.doigt = 1; tenir.classList.add('on'); }, lacher = () => { jeu.doigt = 0; tenir.classList.remove('on'); };
tenir.addEventListener('pointerdown', presser); tenir.addEventListener('contextmenu', e => e.preventDefault());
// Lecteur d'écran ou commande vocale : une activation simple vaut une expiration de trois secondes.
tenir.addEventListener('click', e => { if (e.detail === 0 && !jeu.doigt) { presser(e); setTimeout(lacher, 3000); } });
['pointerup', 'pointercancel', 'blur'].forEach(x => addEventListener(x, lacher));
addEventListener('keydown', e => {
  if (e.repeat && e.key === ' ' && (etape === 'reveler' || etape === 'fiche') && !e.target.matches?.('input,textarea')) { e.preventDefault(); return; }
  if (e.key === 'Escape' && estPlein()) { quitter(); return; }
  if (coup && (e.key === ' ' || e.key === 'Enter') && !e.repeat && !e.target.closest?.('button')) { e.preventDefault(); coup(); return; }
  if (etape !== 'souffler' || !jeu.actif || (e.key !== ' ' && e.key !== 'Enter')) return; const b = document.activeElement?.closest?.('button'); if (b && b !== tenir) return; if (e.repeat) e.preventDefault(); else presser(e);
});
addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') lacher(); });
// Toucher la pièce finie la fait tinter : plus elle est grande, plus la note est grave.
let son;
// Le coup sec : un claquement bref, puis le verre libéré qui chante à peine.
function claquer() {
  try { son = son || new (window.AudioContext || window.webkitAudioContext)(); son.resume(); } catch (e) { return; }
  const t = son.currentTime + .01, n = Math.round(son.sampleRate * .09), b = son.createBuffer(1, n, son.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / son.sampleRate * 85);
  const s = son.createBufferSource(), h = son.createBiquadFilter(), g = son.createGain(); s.buffer = b; h.type = 'highpass'; h.frequency.value = 1900; g.gain.value = .42; s.connect(h).connect(g).connect(son.destination); s.start(t);
  [[4180, .09, .05], [6730, .06, .035], [2950, .03, .5]].forEach(([f, v, l]) => { const o = son.createOscillator(), a = son.createGain(); o.frequency.value = f; a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(1e-4, t + l); o.connect(a).connect(son.destination); o.start(t); o.stop(t + l + .02); });
}
function tinter() {
  try { son = son || new (window.AudioContext || window.webkitAudioContext)(); son.resume(); } catch (e) { return; }
  const f = 2600 * (9 / taille(piece)) ** .8 + 300, t = son.currentTime;
  [[1, .10, 1.9], [2.32, .05, 1.1], [4.25, .025, .6], [6.63, .012, .3]].forEach(([k, v, d]) => { const o = son.createOscillator(), g = son.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(1e-4, t + d); o.connect(g).connect(son.destination); o.start(t); o.stop(t + d + .05); });
}
// Tourner la pièce au doigt, zoomer à deux doigts ou à la molette.
function brancher(cv) {
  const pts = new Map(); let ecart = 0, bouge = 0;
  cv.addEventListener('pointerdown', e => { pts.set(e.pointerId, e); cv.setPointerCapture(e.pointerId); if (etape === 'cueillir' && !sorti) sortir(); if (coup) coup(); else if (etape === 'reveler' && scene.vise.th > .5 && scene.a.chaud < .3) montrerFiche(); ecart = 0; bouge = 0; });
  cv.addEventListener('pointermove', e => {
    const a = pts.get(e.pointerId); if (!a) return; pts.set(e.pointerId, e);
    if (pts.size === 1) { const dx = e.clientX - a.clientX; if (roule) scene.prise = Math.min(1, scene.prise + Math.abs(dx) / 700); bouge += Math.abs(dx) + Math.abs(e.clientY - a.clientY); scene.lacet -= dx * .009; scene.elan = -dx * .22; if (e.pointerType === 'mouse' || etape === 'fiche') scene.vise.tangage = borne(scene.vise.tangage + (e.clientY - a.clientY) * .004, -.15, .7); }
    else { const [p, q] = [...pts.values()], d = Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY); if (ecart) scene.vise.zoom = borne(scene.vise.zoom * d / ecart, .8, 1.8); ecart = d; }
  });
  cv.addEventListener('pointerup', () => { if (etape === 'fiche' && bouge < 6) tinter(); });
  ['pointerup', 'pointercancel'].forEach(x => cv.addEventListener(x, e => { pts.delete(e.pointerId); ecart = 0; }));
  cv.addEventListener('wheel', e => { if (!e.ctrlKey && etape !== 'fiche') return; const z = borne(scene.vise.zoom * Math.exp(-e.deltaY * .0012), .8, 1.8); if (z !== scene.vise.zoom) { e.preventDefault(); scene.vise.zoom = z; } }, { passive: false });
  cv.addEventListener('keydown', e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { e.preventDefault(); scene.elan = d * 2.2; } });
}

// ---------- Dessin de repli : la même aventure, en silhouette, quand la 3D est indisponible ----------
class SceneDessin {
  constructor(cv, o) { this.canvas = cv; this.o = o; this.x = cv.getContext('2d'); this.piece = { forme: 0, couleur: 0, decor: 0, g: 1, ouv: 1, emp: neutre() }; this.vise = { ...JOUR, dx: 0, dy: 0 }; this.a = { ...this.vise }; this.t = this.lacet = this.elan = this.lueur = this.voile = this.mou = 0; }
  changer(p) { Object.assign(this.piece, p); } viser(o) { Object.assign(this.vise, o); }
  redimensionner(w, h) { this.w = w; this.h = h; const k = Math.min(2, devicePixelRatio); this.canvas.width = w * k; this.canvas.height = h * k; this.k = k; }
  image(dt) {
    this.t += dt; for (const k in this.vise) this.a[k] = (this.a[k] ?? this.vise[k]) + (this.vise[k] - (this.a[k] ?? this.vise[k])) * (1 - Math.exp(-dt * 4));
    const { x, a, w, h } = this, v = silhouette(this.piece), [bx, by, bw, bh] = v.boite.split(' ').map(Number), H = FORMES[this.piece.forme].H, e = Math.min(h * (this.o.zone || 1) * .7 / H, w * (this.o.zoneX || 1) * .36 / FORMES[this.piece.forme].R), cx = w * (.5 - a.dx), cy = h * (.5 - a.dy), t = Math.min(1, a.chaud), c = COULEURS[this.piece.couleur].s;
    x.setTransform(this.k, 0, 0, this.k, 0, 0); x.fillStyle = a.jour > .5 ? '#dceeea' : a.aube > .5 ? '#d9b993' : '#1a0b06'; x.fillRect(0, 0, w, h); x.save(); x.translate(cx, cy); if (a.pose < .5) x.scale(1, -1); x.scale(e, e); x.translate(0, -(by + bh / 2));
    const g = x.createLinearGradient(bx, 0, bx + bw, 0), teinte = t > .3 ? '#ff7a1f' : c; g.addColorStop(0, teinte); g.addColorStop(.3, t > .3 ? '#ffd9a3' : '#ffffffcc'); g.addColorStop(.55, teinte); g.addColorStop(1, teinte); x.globalAlpha = .85; x.fillStyle = g; const p = new Path2D(v.d); x.fill(p); x.globalAlpha = 1; x.lineWidth = .025; x.strokeStyle = teinte; x.stroke(p); x.restore();
  }
  photo(w, h) { const c = document.createElement('canvas'), s = Object.assign(Object.create(SceneDessin.prototype), this, { canvas: c, x: c.getContext('2d'), w, h, k: 1, o: { zone: .7, zoneX: 1 }, a: { ...this.vise, dx: 0, dy: .055 }, vise: { ...this.vise, dx: 0, dy: .055 } }); c.width = w; c.height = h; s.image(0); return c; }
  demarrer(f) { if (this.id) return; let av = 0; const tic = t => { this.id = requestAnimationFrame(tic); const dt = Math.min(.8, av ? (t - av) / 1000 : .016); av = t; for (let r = dt; r > 0; r -= .05) f(Math.min(r, .05)); this.image(dt); }; this.id = requestAnimationFrame(tic); }
  arreter() { cancelAnimationFrame(this.id); this.id = 0; }
}

// ---------- Démarrage ----------
async function ouvrir3d() {
  let cv = $('canvas');
  try { if (args.has('dessin')) throw 0; const { SceneVerre } = await import('./souffle-scene.js'); scene = new SceneVerre(cv, { calme, niveau: args.has('q') ? +args.get('q') : undefined }); S.dataset.rendu = '3d'; }
  catch (e) { const n = cv.cloneNode(); cv.replaceWith(n); cv = n; scene = new SceneDessin(cv, {}); S.dataset.rendu = 'dessin'; }
  brancher(cv);
  let vue = false, partie = false; // la 3D tourne seulement quand elle est à l'écran, dans un onglet visible
  const veiller = () => vue && !document.hidden ? scene.demarrer(vivre) : scene.arreter();
  cv.addEventListener('webglcontextlost', () => { if (partie) return; const n = cv.cloneNode(); scene.arreter(); const s = new SceneDessin(n, scene.o); s.changer(scene.piece); s.viser(scene.vise); cv.replaceWith(n); scene = s; S.dataset.rendu = 'dessin'; brancher(n); cadrer(); veiller(); });
  const p = decoder(args.get('piece'));
  if (/^[0-9a-v]{32}$/.test(args.get('s') || '')) courbe = [...args.get('s')].map(v => parseInt(v, 32));
  if (p) { Object.assign(piece, p); nom = (args.get('nom') || '').slice(0, 36).trim() || nommer(piece); scene.changer({ ...piece, emp: [...piece.emp] }, true); scene.viser({ ...FICHE, tangage: regard(p.forme) }, true); fiche(false); } else composer();
  cadrer(); scene.a && Object.assign(scene.a, scene.vise);
  const ro = new ResizeObserver(cadrer); ro.observe(S); ro.observe($('.pan'));
  new IntersectionObserver(x => { vue = x.at(-1).isIntersecting; veiller(); }).observe(S);
  addEventListener('pagehide', e => { scene.arreter(); if (!e.persisted) { partie = true; scene.quitter?.(); } }); addEventListener('pageshow', e => { if (e.persisted) veiller(); });
  document.addEventListener('visibilitychange', () => { veiller(); if (document.hidden) { if (micro) { fermerMicro(); montrer('depart'); dire('Votre pièce vous attend. Reprenez votre souffle quand vous voulez.'); } } });
  requestAnimationFrame(() => requestAnimationFrame(() => S.classList.add('prete')));
  window.__souffle = { get etape() { return etape; }, get piece() { return { ...piece, emp: [...piece.emp] }; }, get micro() { return micro ? micro.ouvert : false; }, get carte() { return carte; }, jeu, get scene() { return scene; }, code: () => afficher(coder(piece)) };
}
S.dataset.onglet = 'forme';
new IntersectionObserver((x, o) => { if (x[0].isIntersecting) { o.disconnect(); ouvrir3d(); } }, { rootMargin: '300px' }).observe(S);
