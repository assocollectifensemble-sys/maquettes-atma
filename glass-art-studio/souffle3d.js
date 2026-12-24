// « Soufflez votre pièce » : le parcours. Composer, cueillir, souffler, révéler.
// Ce fichier est léger ; la scène 3D (souffle-scene.js + v/three.min.js) se charge quand la section approche de l'écran.
import { FORMES, ORDRE, COULEURS, DECORS, SEUIL, taille, mesures, coder, decoder, afficher, nommer, decrire, silhouette } from './souffle-forme.js';
import { ecouter } from './souffle-micro.js';

const S = document.getElementById('souffle'), $ = (s, r = S) => r.querySelector(s), $$ = (s, r = S) => [...r.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, tactile = matchMedia('(pointer:coarse)').matches;
const args = new URLSearchParams(location.search), borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const JOUR = { jour: 1, chaud: 0, canne: 0, pose: 1, fini: 1, cadre: 1, zoom: 1, tour: .25, loin: 0, th: 0, az: 0, masse: 1 }, FEU = { jour: 0, th: 0, az: .24, canne: 1, pose: 0, fini: 0, zoom: 1, cadre: 1, tangage: .03 };
const SCENE = { jour: 0, th: 1, chaud: .6, canne: 0, pose: 1, fini: 1, loin: 0, az: .12, cadre: 1, tour: .55 }; // la révélation : un faisceau, un sol poli, la pièce seule
const tangage = f => FORMES[f].bas ? -.1 : FORMES[f].id === 'coupe' ? .36 : .18;
const neutre = () => [4, 4, 4, 4, 4, 4];
// Deux gestes de verrier : la pièce choisie décide du four ou du chalumeau, et des mots de chaque étape.
const CANNE = { nom: 'À la canne, devant le four', aller: 'Passer au four', sortir: 'Sortir la pièce du four', duree: 10,
  chauffe: ['La canne plonge dans le four et cueille le verre en fusion.', 'Le verre tourne dans le four. Il passe du rouge à l’orange.', 'Il blanchit : le voilà souple comme du miel.'],
  pret: 'Le verre est prêt. À vous de lui donner votre souffle.', retour: 'Beau souffle. La pièce retourne au four, elle rougit à nouveau.', encore: 'Elle est souple à nouveau. Soufflez quand vous voulez.', col: 'Dernier passage au four : le col s’ouvre.', fin: 'Elle quitte la canne et refroidit : sa couleur apparaît.' };
const FLAMME = { nom: 'Au chalumeau, dans la flamme', aller: 'Passer à la flamme', sortir: 'Sortir la pièce de la flamme', duree: 10,
  chauffe: ['Le tube de verre entre dans la flamme du chalumeau.', 'Il tourne sur lui-même. Son bout rougit et s’arrondit.', 'Il blanchit : le voilà souple comme du miel.'],
  pret: 'Le verre est prêt. Soufflez dans le tube, votre pièce va naître.', retour: 'Beau souffle. La pièce retourne à la flamme, elle rougit à nouveau.', encore: 'Elle est souple à nouveau. Soufflez quand vous voulez.', col: 'Dernier passage à la flamme : l’attache se forme.', fin: 'Elle quitte le tube et refroidit : sa couleur apparaît.' };
const geste = () => FORMES[piece.forme].flamme ? FLAMME : CANNE;

const piece = { forme: 0, couleur: 0, decor: 0, g: 1, ouv: 1, emp: neutre() };
let scene, etape = '', nom = '', carte = null, micro = null, minuteurs = [];
const jeu = { g: 0, force: 0, doigt: 0, tenue: 0, chaud: 1, parts: [], nb: 0, actif: false, silence: 0, pret: false };

// ---------- Interface ----------
const vignette = f => { const v = silhouette({ forme: f, couleur: 0, decor: 0, g: 1, ouv: 1, emp: neutre() }); return `<svg viewBox="${v.boite}" aria-hidden="true"><path d="${v.d}"/></svg>`; };
const bornes = f => `${f.cm[0]} à ${f.cm[1]} cm ${f.dim}`;
const choix = (cle, titre, liste, dessin) => `<fieldset data-g="${cle}"><legend>${titre}</legend><div class="rang">${(liste === FORMES ? ORDRE : liste.map((_, i) => i)).map(i => [liste[i], i]).map(([o, i]) => `<label><input type="radio" name="s-${cle}" value="${i}"${i ? '' : ' checked'}><span>${dessin(o, i)}<em>${o.n}</em></span></label>`).join('')}</div></fieldset>`;
$('.pan').innerHTML = `
<div class="p-composer"><div class="onglets" role="group" aria-label="Choix à composer">${[['forme', 'Forme'], ['couleur', 'Couleur'], ['decor', 'Décor']].map(([c, t], i) => `<button type="button" data-o="${c}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
${choix('forme', 'Forme', FORMES, (o, i) => vignette(i))}${choix('couleur', 'Couleur', COULEURS, o => `<i class="past" style="--c:${o.s}"></i>`)}${choix('decor', 'Décor', DECORS, (o, i) => `<i class="deco d${i}"></i>`)}
<p class="bornes"></p><button type="button" class="bt feu" data-a="cueillir">Passer au four</button></div>
<div class="p-cueillir"><div class="braise" aria-hidden="true"><span><i></i></span><p><b>Rouge</b><b>Orange</b><b>Blanc</b></p></div><button type="button" class="bt clair" data-a="passer"></button></div>
<div class="p-souffler"><div class="mesure" aria-hidden="true"><b><output class="cm">0</output> cm</b><span class="jauge"><i></i></span><span class="air"><i></i></span></div>
<div class="depart"><button type="button" class="bt feu" data-a="micro">${tactile ? 'Souffler dans mon téléphone' : 'Souffler dans mon micro'}</button><p class="rassure">Le son est analysé en direct sur votre appareil et reste chez vous.</p><button type="button" class="lien" data-a="doigt">${tactile ? 'Souffler du bout du doigt' : 'Souffler avec la souris ou la barre d’espace'}</button></div>
<div class="blocage" role="alert" hidden><p class="conseil"></p><p class="precision"></p><button type="button" class="bt feu" data-a="micro">Réessayer le micro</button><button type="button" class="bt trait" data-a="doigt">${tactile ? 'Continuer au doigt' : 'Continuer à la souris'}</button><a class="lien" href="diag-souffle.html">Vérifier mon micro</a></div>
<div class="cours" hidden><p class="oreille" aria-hidden="true"><span>${tactile ? 'Votre téléphone vous écoute' : 'Votre micro vous écoute'}</span><i></i></p><button type="button" class="bt feu pret" data-a="finir" disabled>Ma pièce est prête</button><button type="button" class="bt clair tenir">Maintenir pour souffler</button><a class="lien verif" href="diag-souffle.html">Vérifier mon micro</a></div></div>
<div class="p-fiche"><p class="sur">Votre création</p><label class="nomme"><span class="cache">Nom de la pièce</span><input class="nom" maxlength="36" autocomplete="off" spellcheck="false"></label><dl></dl><button type="button" class="bt feu" data-a="demander">Demander cette pièce à Mikaël</button><div class="deux"><button type="button" class="bt trait" data-a="partager">Partager</button><button type="button" class="bt trait" data-a="encore">Souffler une autre pièce</button></div><p class="retour" role="status"></p></div>`;
const dire = t => { const e = $('.consigne'); if (e.textContent === t) return; e.textContent = t; if (t && !calme) e.animate?.([{ opacity: 0, transform: 'translateY(12px)', filter: 'blur(5px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 750, easing: 'cubic-bezier(.16,1,.3,1)' }); };
const battre = () => { if (!calme) $('.mesure b').animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.09)', color: '#ffd9a3' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' }); }; // le pendant visuel de la vibration
const apres = (ms, f) => minuteurs.push(setTimeout(f, ms));
const retarder = () => { minuteurs.forEach(clearTimeout); minuteurs = []; };

function aller(e) {
  etape = S.dataset.etape = e; retarder();
  const plein = e === 'cueillir' || e === 'souffler' || e === 'reveler';
  S.classList.toggle('plein', plein); document.documentElement.classList.toggle('fige', plein);
  $$('.tete,.pied,.demo,#demande', document).forEach(x => { x.inert = plein; });
  if (e !== 'souffler') fermerMicro();
  requestAnimationFrame(cadrer);
}
// La pièce occupe l'espace laissé libre par le titre et le panneau.
function cadrer() {
  if (!scene) return; const c = S.getBoundingClientRect(), p = $('.pan').getBoundingClientRect(), t = $('.entete').getBoundingClientRect(), large = c.width >= 900;
  scene.redimensionner(c.width, c.height);
  const feu = etape === 'cueillir' || etape === 'souffler' || etape === 'reveler';
  const haut = large ? (feu ? 90 : 30) : t.bottom - c.top + 6, bas = large ? (feu ? p.top - c.top - 14 : c.height - 40) : p.top - c.top - 8, droite = large && !feu ? p.left - c.left : c.width;
  const zone = borne((bas - haut) / c.height, .25, 1); scene.o.zone = zone; scene.o.zoneX = droite / c.width;
  scene.viser({ dy: .5 - (haut + bas) / 2 / c.height, dx: .5 - droite / 2 / c.width });
}
function choisir(cle, i) {
  piece[cle] = i; scene?.changer({ [cle]: i }); if (cle === 'forme') scene?.viser({ tangage: tangage(i) });
  const f = FORMES[piece.forme]; $('.bornes').innerHTML = `<b>${f.n}</b>, ${bornes(f)} selon votre souffle<br>${geste().nom}`; $('[data-a=cueillir]').textContent = geste().aller;
}
function composer() {
  Object.assign(piece, { g: 1, ouv: 1, emp: neutre() }); scene?.changer({ ...piece, emp: neutre() }); scene?.viser({ ...JOUR, tangage: tangage(piece.forme) });
  ['forme', 'couleur', 'decor'].forEach(c => { $(`[name=s-${c}][value="${piece[c]}"]`).checked = true; }); choisir('forme', piece.forme);
  dire(''); aller('composer');
}

// ---------- Chauffer : l'idée fond, le verre entre dans le feu, rougit, blanchit, puis ressort ----------
let fondre = 0, auFeu = 0, sorti = false; // auFeu : secondes passées dans le feu
function cueillir() {
  Object.assign(jeu, { g: 0, force: 0, doigt: 0, tenue: 0, chaud: 1.1, parts: [], nb: 0, actif: false, silence: 0, pret: false, enCours: false, feu: 0, duree: 0 });
  const G = geste(), froid = G === FLAMME ? .12 : .55; auFeu = 0; sorti = false; $('[data-a=passer]').textContent = G.sortir; $('.pan').style.setProperty('--br', 0);
  aller('cueillir'); dire(G.chauffe[0]); $('[data-a=passer]').focus({ preventScroll: true });
  scene.viser({ ...FEU, chaud: 1.1, tour: 1.1, feu: .8 }); fondre = 1;
  if (!calme) apres(620, () => scene.viser({ masse: 0 }));
  apres(calme ? 0 : 1000, () => scene.viser({ loin: 1, az: 0, cadre: .8, chaud: froid }));
  apres(calme ? 100 : 1900, () => { scene.viser({ masse: 1 }); auFeu = .001; });
}
// Une image de chauffe : la couleur du verre suit le temps passé dans le feu.
function chauffer(dt) {
  if (!auFeu || sorti) return; const G = geste(), av = auFeu / G.duree; auFeu += dt; const t = borne(auFeu / G.duree), froid = G === FLAMME ? .12 : .55;
  scene.viser({ chaud: froid + (1.28 - froid) * t ** .75, tour: 1.1 + .5 * t, feu: .7 + .3 * t }); $('.pan').style.setProperty('--br', t.toFixed(3));
  for (const [k, i] of [[.28, 1], [.72, 2]]) if (av < k && t >= k) { dire(G.chauffe[i]); navigator.vibrate?.(12); }
  if (t >= 1) sortir();
}
function sortir() { if (etape !== 'cueillir' || sorti) return; sorti = true; retarder(); scene.viser({ masse: 1, loin: 0, az: .24, cadre: 1, chaud: 1.15 }); apres(calme ? 200 : 1500, souffler); }

// ---------- Souffler ----------
function souffler() {
  if (etape === 'souffler') return; fondre = 0; piece.g = 0; piece.ouv = 0; piece.emp = neutre();
  scene.changer({ g: 0, ouv: 0, emp: neutre() }); scene.viser({ ...FEU, loin: 0, masse: 1, chaud: 1, tour: .9, feu: .5 }); // le four s'assombrit : la silhouette du verre s'en détache dès le premier souffle
  aller('souffler'); montrer('depart'); $('[data-a=finir]').disabled = true; mesurer();
  dire(geste().pret); $('[data-a=micro]').focus({ preventScroll: true });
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
  const p = $('.pan'); jeu.dernier = m; jeu.mic = m.force; jeu.pret = m.pret;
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
function fermerMicro() { essai++; demande = false; micro?.fermer(); micro = null; jeu.mic = 0; jeu.actif = false; jeu.doigt = 0; const d = $('.pan').dataset; delete d.micro; delete d.ecoute; delete d.relais; }
function mesurer() {
  const p = { ...piece, g: Math.max(jeu.g, 0) }, k = jeu.g < SEUIL ? jeu.g / SEUIL : 1;
  $('.cm').textContent = Math.max(jeu.g > 0 ? 1 : 0, Math.round(taille(p) * k)); $('.jauge i').style.clipPath = `inset(0 ${(100 - jeu.g * 100).toFixed(1)}% 0 0)`; $('.pan').style.setProperty('--f', jeu.force.toFixed(2));
}
const pres = () => .8 + .26 * jeu.g; // au feu, on s'approche d'une petite pièce ; une grande garde de l'air autour d'elle
// Appelé à chaque image : fait vivre le verre.
function vivre(dt) {
  if (fondre) { fondre = Math.max(0, fondre - dt / (calme ? .2 : 1.1)); const g = fondre * fondre; piece.g = g; scene.changer({ g, ouv: g }); if (!fondre) scene.changer({ g: 0, ouv: 0 }); return; }
  if (etape === 'reveler' && ouvrir < 1) { ouvrir = Math.min(1, ouvrir + dt / (calme ? .2 : 1.7)); const t = ouvrir * ouvrir * (3 - 2 * ouvrir); scene.changer({ ouv: t, emp: depart.map((v, i) => v + (piece.emp[i] - v) * t), g: departG + (piece.g - departG) * t }); return; }
  if (etape === 'cueillir') { chauffer(dt); return; }
  if (etape !== 'souffler') return;
  // Au doigt, le souffle a la forme d'une vraie expiration : il monte, tient, puis s'épuise.
  if (jeu.doigt) { jeu.tenue += dt; } else jeu.tenue = 0;
  const main = jeu.doigt ? borne(jeu.tenue / .5) * borne((4.2 - jeu.tenue) / 1.6) : 0, f = Math.max(main, jeu.mic || 0);
  jeu.force += (f - jeu.force) * (1 - Math.exp(-dt * 12)); if (jeu.force < .02) jeu.force = 0;
  const souffle = jeu.actif && jeu.force > .06;
  if (souffle) {
    if (!jeu.enCours) { jeu.enCours = true; jeu.duree = 0; jeu.nb++; navigator.vibrate?.(14); }
    if (jeu.feu) { jeu.feu = 0; dire('Votre souffle est là : le verre grandit.'); scene.viser({ loin: 0, az: .24, cadre: 1, feu: .5 }); } // souffler suffit à sortir la pièce du feu : chacun son rythme
    jeu.silence = 0; jeu.duree += dt; const av = Math.floor(jeu.g * 6), force = jeu.force * (.45 + .55 * borne((jeu.chaud - .35) / .4));
    jeu.g = Math.min(1, jeu.g + dt * .125 * force); const k = Math.min(5, Math.floor(jeu.g * 6)), q = jeu.parts[k] || (jeu.parts[k] = [0, 0]); q[0] += jeu.force * dt; q[1] += dt;
    jeu.chaud = Math.max(.42, jeu.chaud - dt * .15); if (k > av) { navigator.vibrate?.(22); battre(); }
  } else if (jeu.feu) { // la réchauffe : cinq secondes au feu, le verre rougit et s'assouplit
    jeu.feu += dt; jeu.chaud = Math.min(1.18, jeu.chaud + dt * .17);
    if (jeu.feu > 5) { jeu.feu = 0; scene.viser({ loin: 0, az: .24, cadre: 1, feu: .5 }); const cm = taille({ ...piece, g: jeu.g }); dire(jeu.g < SEUIL ? geste().encore : `Environ ${cm} cm. Encore un souffle pour l’agrandir, ou gardez cette taille.`); }
  } else {
    jeu.chaud = Math.max(.8, jeu.chaud - dt * .02);
    if (jeu.enCours && (jeu.silence += dt) > .35) { jeu.enCours = false; if (jeu.duree > .5) { jeu.feu = .001; dire(geste().retour); scene.viser({ loin: 1, az: 0, cadre: pres(), feu: .85 }); } }
  }
  $('.pan').classList.toggle('au-feu', !!jeu.feu); $('.pan').style.setProperty('--br', borne((jeu.chaud - .42) / .76).toFixed(3));
  scene.lueur = jeu.force; piece.g = jeu.g; piece.emp = empreinte(); scene.mou = calme ? 0 : Math.sin(scene.t * 2.1) * .012 * jeu.g * jeu.chaud;
  scene.changer({ g: jeu.g, ouv: 0, emp: scene.piece.emp.map((v, i) => v + (piece.emp[i] - v) * (1 - Math.exp(-dt * 3))) }); scene.viser({ chaud: jeu.chaud, tour: .8 + jeu.force });
  mesurer(); if (jeu.g >= SEUIL && jeu.actif) $('[data-a=finir]').disabled = false;
  if (jeu.g >= 1) finir();
}
// Le rythme du souffle devient la silhouette : six mesures, de 0 à 7.
function empreinte() {
  const v = []; for (let i = 0; i < 6; i++) { const q = jeu.parts[i]; if (q && q[1] > .02) v.push(Math.round(borne((q[0] / q[1] - .25) / .75) * 7)); }
  return v.length ? Array.from({ length: 6 }, (_, i) => v[i % v.length]) : neutre();
}

// ---------- Révéler ----------
let ouvrir = 1, depart = neutre(), departG = 1;
function finir() {
  if (etape !== 'souffler') return; departG = jeu.g; depart = [...scene.piece.emp]; piece.emp = empreinte(); piece.g = Math.round(borne(jeu.g, SEUIL) * 63) / 63; piece.ouv = 1; nom = nommer(piece);
  scene.lueur = 0; scene.mou = 0; ouvrir = 0; aller('reveler'); dire(geste().col); jeu.feu = 0; $('.pan').classList.remove('au-feu'); navigator.vibrate?.([20, 60, 30]);
  scene.viser({ chaud: 1.02, tour: 1.4, feu: .85, loin: 1, az: 0, cadre: pres() });
  apres(calme ? 300 : 3400, () => { scene.viser({ ...SCENE, tangage: tangage(piece.forme) }); dire(geste().fin); });
  apres(calme ? 400 : 4900, () => scene.viser({ chaud: 0 }));
  apres(calme ? 700 : 8800, () => { scene.voile = calme ? 0 : .3; fiche(true); });
}
const lien = () => { const u = new URL('sur-mesure.html', location.href); u.search = ''; u.searchParams.set('piece', afficher(coder(piece))); if (nom !== nommer(piece)) u.searchParams.set('nom', nom); return u.href; };
const resume = () => `« ${nom} » : ${decrire(piece)}.\nCode de création : ${afficher(coder(piece))}\nLa revoir en 3D : ${lien()}`;
function remplir() { const t = resume(), p = document.getElementById('piece'); if (p) p.value = t; try { sessionStorage.piece = t; } catch (e) { /* stockage fermé : le champ suffit */ } }
function fiche(focus) {
  ouvrir = 1; scene.changer({ ...piece, emp: [...piece.emp] }); scene.viser({ ...JOUR, tangage: tangage(piece.forme) });
  $('.nom').value = nom;
  $('.p-fiche dl').innerHTML = [['Forme', FORMES[piece.forme].n], ['Couleur', COULEURS[piece.couleur].n], ['Décor', DECORS[piece.decor].n], ['Fabrication', geste().nom], ['Taille estimée', mesures(piece)], ['Code', afficher(coder(piece))]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('.retour').textContent = ''; history.replaceState(history.state, '', lien()); remplir(); aller('fiche'); dire(`${nom} est née. ${decrire(piece)}.`); if (focus) { S.scrollIntoView({ block: 'start', behavior: 'instant' }); $('[data-a=demander]').focus({ preventScroll: true }); }
  carte = null; apres(900, preparer);
}
// La carte à partager : 1080 × 1350, la pièce, son nom, l'atelier.
async function preparer() {
  await document.fonts.load('800 80px Anybody').catch(() => 0); if (etape !== 'fiche') return;
  const c = scene.photo(1080, 1350), x = c.getContext('2d'); x.fillStyle = '#22100a'; x.textBaseline = 'alphabetic';
  let t = 92; do { x.font = `800 ${t}px Anybody, sans-serif`; t -= 4; } while (x.measureText(nom).width > 936 && t > 30);
  x.fillText(nom, 72, 1150); x.font = '500 32px Albert, sans-serif';
  x.fillText([FORMES[piece.forme].n, COULEURS[piece.couleur].n, DECORS[piece.decor].n].join(', '), 72, 1204);
  x.fillText(`Environ ${mesures(piece)}, ${afficher(coder(piece))}`, 72, 1248);
  x.font = '800 30px Anybody, sans-serif'; x.fillText('Glass Art Studio, L’Hermitage', 72, 90);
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
function demander() { remplir(); const f = document.getElementById('demande'); f.scrollIntoView({ behavior: calme ? 'auto' : 'smooth' }); (f.querySelector('textarea:not(#piece)') || f).focus({ preventScroll: true }); }
function encore() { history.replaceState(history.state, '', location.pathname); composer(); $('[data-o=forme]').click(); }

// ---------- Gestes ----------
S.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !scene) return;
  if (b.dataset.o) { $$('[data-o]').forEach(x => x.setAttribute('aria-pressed', x === b)); S.dataset.onglet = b.dataset.o; cadrer(); return; }
  ({ cueillir, passer: sortir, micro: ouvrirMicro, doigt: () => { commencer(tactile ? 'Gardez le doigt appuyé : le verre gonfle. Relâchez pour reprendre votre souffle.' : 'Maintenez le bouton ou la barre d’espace : le verre gonfle.'); }, finir, demander, partager, encore, quitter: composer })[b.dataset.a]?.();
});
S.addEventListener('change', e => { const m = /^s-(\w+)$/.exec(e.target.name || ''); if (m) choisir(m[1], +e.target.value); });
$('.nom').addEventListener('input', e => { nom = e.target.value.trim() || nommer(piece); carte = null; history.replaceState(history.state, '', lien()); remplir(); retarder(); apres(700, preparer); });
const tenir = $('.tenir'), presser = e => { e.preventDefault(); jeu.doigt = 1; tenir.classList.add('on'); }, lacher = () => { jeu.doigt = 0; tenir.classList.remove('on'); };
tenir.addEventListener('pointerdown', presser); tenir.addEventListener('contextmenu', e => e.preventDefault());
// Lecteur d'écran ou commande vocale : une activation simple vaut une expiration de trois secondes.
tenir.addEventListener('click', e => { if (e.detail === 0 && !jeu.doigt) { presser(e); setTimeout(lacher, 3000); } });
['pointerup', 'pointercancel', 'blur'].forEach(x => addEventListener(x, lacher));
addEventListener('keydown', e => {
  if (e.repeat && e.key === ' ' && (etape === 'reveler' || etape === 'fiche') && !e.target.matches?.('input,textarea')) { e.preventDefault(); return; }
  if (e.key === 'Escape' && S.classList.contains('plein')) { composer(); return; }
  if (etape !== 'souffler' || !jeu.actif || (e.key !== ' ' && e.key !== 'Enter')) return; const b = document.activeElement?.closest?.('button'); if (b && b !== tenir) return; if (e.repeat) e.preventDefault(); else presser(e);
});
addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') lacher(); });
// Toucher la pièce finie la fait tinter : plus elle est grande, plus la note est grave.
let son;
function tinter() {
  try { son = son || new (window.AudioContext || window.webkitAudioContext)(); son.resume(); } catch (e) { return; }
  const f = 2600 * (9 / taille(piece)) ** .8 + 300, t = son.currentTime;
  [[1, .10, 1.9], [2.32, .05, 1.1], [4.25, .025, .6], [6.63, .012, .3]].forEach(([k, v, d]) => { const o = son.createOscillator(), g = son.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(1e-4, t + d); o.connect(g).connect(son.destination); o.start(t); o.stop(t + d + .05); });
}
// Tourner la pièce au doigt, zoomer à deux doigts ou à la molette.
function brancher(cv) {
  const pts = new Map(); let ecart = 0, bouge = 0;
  cv.addEventListener('pointerdown', e => { pts.set(e.pointerId, e); cv.setPointerCapture(e.pointerId); if (etape === 'cueillir') sortir(); ecart = 0; bouge = 0; });
  cv.addEventListener('pointermove', e => {
    const a = pts.get(e.pointerId); if (!a) return; pts.set(e.pointerId, e);
    if (pts.size === 1) { const dx = e.clientX - a.clientX; bouge += Math.abs(dx) + Math.abs(e.clientY - a.clientY); scene.lacet -= dx * .009; scene.elan = -dx * .22; if (e.pointerType === 'mouse' || etape === 'fiche') scene.vise.tangage = borne(scene.vise.tangage + (e.clientY - a.clientY) * .004, -.15, .7); }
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
    x.setTransform(this.k, 0, 0, this.k, 0, 0); x.fillStyle = a.jour > .5 ? '#dceeea' : '#1a0b06'; x.fillRect(0, 0, w, h); x.save(); x.translate(cx, cy); if (a.pose < .5) x.scale(1, -1); x.scale(e, e); x.translate(0, -(by + bh / 2));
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
  cv.addEventListener('webglcontextlost', () => { const n = cv.cloneNode(); scene.arreter(); const s = new SceneDessin(n, scene.o); s.changer(scene.piece); s.viser(scene.vise); cv.replaceWith(n); scene = s; S.dataset.rendu = 'dessin'; brancher(n); cadrer(); scene.demarrer(vivre); });
  const p = decoder(args.get('piece'));
  if (p) { Object.assign(piece, p); nom = (args.get('nom') || '').slice(0, 36).trim() || nommer(piece); scene.changer({ ...piece, emp: [...piece.emp] }, true); scene.viser({ ...JOUR, tangage: tangage(p.forme) }, true); fiche(false); } else composer();
  cadrer(); scene.a && Object.assign(scene.a, scene.vise);
  new ResizeObserver(cadrer).observe(S);
  new IntersectionObserver(x => { x.at(-1).isIntersecting && !document.hidden ? scene.demarrer(vivre) : scene.arreter(); }).observe(S);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { scene.arreter(); if (micro) { fermerMicro(); montrer('depart'); dire('Votre pièce vous attend. Reprenez votre souffle quand vous voulez.'); } } else scene.demarrer(vivre); });
  requestAnimationFrame(() => requestAnimationFrame(() => S.classList.add('prete')));
  window.__souffle = { get etape() { return etape; }, get piece() { return { ...piece, emp: [...piece.emp] }; }, get micro() { return micro ? micro.ouvert : false; }, get carte() { return carte; }, jeu, get scene() { return scene; }, code: () => afficher(coder(piece)) };
}
S.dataset.onglet = 'forme';
new IntersectionObserver((x, o) => { if (x[0].isIntersecting) { o.disconnect(); ouvrir3d(); } }, { rootMargin: '300px' }).observe(S);
