(function () {
'use strict';
const H = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ================= le livre, piloté par le défilement =================
   pos = numéro de scène ; i à i+0,5 : la scène se tient ; i+0,5 à i+1 : passage à la suivante.
   Tout est calculé depuis pos : le récit se rejoue à l'identique en remontant. */
const plateau = $('.plateau'), recit = $('.recit'), scenes = $$('.scene'), textes = scenes.map(s => $('.texte', s));
const livre = $('.livre'), feuilles = $$('.fe'), fonds = $$('.fonds i'), voile = $('.voile'), barres = $$('.fil i'), liens = $$('.fil a');
const pops = $$('.pop').map(e => ({ e, pcs: $$('.pc', e).map(p => ({ p, d: +p.dataset.d, dr: $('.dr', p), om: $('.om', p), liv: p.classList.contains('liv') })) }));
const van = $('.van'), R = window.ROUTE, long = [0];
for (let i = 1; i < R.length; i++) long.push(long[i - 1] + Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]));
const borne = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, doux = x => { x = borne(x); return x * x * (3 - 2 * x); };
const leve = x => { x = borne(x); return 1 - Math.pow(1 - x, 3) * Math.cos(x * 5); }; // se redresse avec un léger rebond de papier
const mix = (a, b, t) => a + (b - a) * t;
// caméra : inclinaison, rotation à plat, échelle, x, y (en em) ; début et fin de chaque scène
const CAM = [
  [[14, -7, 1.24, -6.1, 0], [30, -3, 1.2, -5.2, .4]], [[56, 3, 1.02, 0, 1], [60, -3, 1.08, 0, 1.2]], [[62, -5, 1, 0, 1.6], [57, 4, 1.06, 0, 1.7]],
  [[64, 5, 1, 0, 1.4], [56, -3, 1.14, 0, 1.7]], [[60, -4, 1.02, 0, 1.2], [56, 4, 1.06, 0, 1.3]], [[55, 4, 1, 0, 1.4], [60, -4, 1.06, 0, 1.7]],
  [[62, -4, 1, 0, 1.6], [57, 3, 1.06, 0, 1.6]], [[56, -3, 1.02, 0, 1], [50, 2, 1.08, 0, 1]], [[0, 0, 4.6, 0, 0], [0, 0, 4.6, 0, 0]]];
let geo = [], vh = 1, haut = 0, cible = 0, cur = 0, image = 0;
function mesurer() { vh = plateau.offsetHeight; haut = recit.getBoundingClientRect().top + scrollY; geo = scenes.map(s => [s.offsetTop, s.offsetHeight]); }
function position() {
  const y = scrollY - haut;
  for (let i = 0; i < geo.length; i++) {
    const [t, h] = geo[i], fin = t + h - vh;
    if (y < fin || i === geo.length - 1) return i + .5 * borne((y - t) / Math.max(1, h - vh));
    if (y < t + h) return i + .5 + .5 * (y - fin) / vh;
  }
  return 0;
}
function dessiner(pos) {
  const i = Math.floor(pos), f = pos - i, h = borne(f * 2), q = borne(f * 2 - 1), n = scenes.length - 1; // h : tenue, q : passage
  // caméra
  const a = CAM[i][0], b = CAM[i][1], c = (CAM[i + 1] || CAM[i])[0], t = doux(i + 1 === n ? (q - .2) / .7 : q), k = a.map((v, j) => q ? mix(b[j], c[j], t) : mix(v, b[j], h));
  livre.style.transform = `translate3d(${k[3]}em,${k[4]}em,0) rotateX(${k[0]}deg) rotateZ(${k[1]}deg) scale3d(${k[2]},${k[2]},${k[2]})`;
  // feuilles : la feuille j s'ouvre pendant le passage j vers j+1
  feuilles.forEach((e, j) => {
    let o = pos >= j + 1 ? 1 : j === i ? doux((q - .2) / .52) : 0; if (!j && !i) o = mix(.1 * doux(h), 1, o);
    e.style.transform = `translateZ(${mix((7 - j) * .034, (j + 1) * .034, o)}em) rotateY(${-180 * o}deg)`;
    e.style.visibility = j > i + 1 || j < i - 1 ? 'hidden' : 'visible';
  });
  // pièces en relief
  pops.forEach(({ e, pcs }, m) => {
    const s = m + 1, entre = s === i + 1 ? q : s === i ? 2 : 0, sort = s === i ? q : 0, on = entre > .46 && sort < .36;
    e.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
    pcs.forEach((x, z) => {
      const u = entre > 1 ? 1 - doux((sort - x.d * .1) / .26) : leve((entre - .48 - x.d * .26) / .34);
      const saut = x.liv && s === i && !q ? Math.max(0, Math.sin(Math.PI * borne((h - .08 - [0, 4, 2, 3, 1].indexOf(z) * .16) / .22))) : 0;
      x.dr.style.transform = `translate3d(0,${saut * .5}em,${saut * 1.1}em) rotateX(${-88 * u}deg)`; x.dr.style.opacity = borne(u * 7);
      x.om.style.transform = `scaleY(${borne(u)})`; x.om.style.opacity = borne(u);
    });
    if (s === 5) { // la camionnette suit la vraie côte, du Port à Sainte-Marie
      const d = long[long.length - 1] * (s === i ? mix(.06, .96, doux(h)) : .06); let j = 1; while (long[j] < d) j++;
      const r = (d - long[j - 1]) / (long[j] - long[j - 1]);
      van.style.transform = `translate3d(${mix(R[j - 1][0], R[j][0], r)}em,${-mix(R[j - 1][1], R[j][1], r)}em,0)`;
    }
  });
  fonds.forEach((e, j) => { e.style.opacity = j <= i ? 1 : j === i + 1 ? doux((q - .25) / .5) : 0; });
  voile.style.opacity = i === n ? 1 : i === n - 1 ? doux((q - .55) / .3) : 0;
  textes.forEach((e, j) => { const o = j < i ? 0 : j === i && j < n ? 1 - borne(q / .24) : 1; e.style.opacity = o; e.style.visibility = o ? 'visible' : 'hidden'; });
  barres.forEach((e, j) => { e.style.transform = `scaleX(${j < i ? 1 : j === i ? j === n ? 1 : borne(f + .02) : 0})`; });
  const vu = q > .6 ? i + 1 : i; liens.forEach((e, j) => j === vu ? e.setAttribute('aria-current', 'step') : e.removeAttribute('aria-current'));
}
let avant = 0;
function boucle(t) { // lissage réglé sur le temps : même durée sur un appareil lent ou rapide
  const dt = avant ? Math.min(120, t - avant) : 16.7, e = cible - cur; avant = t;
  cur = Math.abs(e) < .0008 ? cible : cur + e * (1 - Math.exp(-dt / (Math.abs(e) > 1 ? 47 : 75)));
  dessiner(cur); if (cur === cible) image = avant = 0; else image = requestAnimationFrame(boucle);
}
function defile() {
  const passe = scrollY > recit.offsetHeight + recit.offsetTop - 90; document.body.classList.toggle('passe', passe);
  if (!H.classList.contains('vivant')) return;
  plateau.classList.toggle('loin', scrollY > haut + recit.offsetHeight);
  cible = position(); if (!image) image = requestAnimationFrame(boucle);
}
function regler() { if (H.classList.contains('vivant')) { mesurer(); cible = cur = position(); dessiner(cur); } defile(); }
try { regler(); } catch (e) { H.classList.remove('vivant'); console.error(e); }
addEventListener('scroll', defile, { passive: true });
let large = innerWidth, haute = innerHeight;
addEventListener('resize', () => { if (innerWidth !== large || Math.abs(innerHeight - haute) > 130) { large = innerWidth; haute = innerHeight; regler(); } });
addEventListener('load', regler);
const mode = v => { H.classList.toggle('vivant', v); if (!v) textes.forEach(e => e.removeAttribute('style')); $('#calme').textContent = v ? 'Lire en images fixes' : 'Lire la version animée'; regler(); };
$('#calme').textContent = H.classList.contains('vivant') ? 'Lire en images fixes' : 'Lire la version animée';
$('#calme').addEventListener('click', () => { mode(!H.classList.contains('vivant')); scrollTo({ top: 0, behavior: 'instant' }); });
matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change', e => mode(!e.matches));
document.addEventListener('focusin', e => { const s = e.target.closest('.scene'); if (s && H.classList.contains('vivant') && getComputedStyle($('.texte', s)).opacity < 1) s.scrollIntoView(); });

/* ================= choisir un livre ================= */
// liste absente (panne réseau) : la sélection écrite dans la page reste en place, avec ses liens
if (!window.LIVRES) { $('#choix').hidden = $('#plus').hidden = true; window.PRET = true; return; }
const L = window.LIVRES, P = new Map(L.map(b => [b.i, b])), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), eur = n => n.toFixed(2).replace('.', ',') + ' €';
const AGES = { bebe: ['Un tout-petit, 0 à 2 ans', 0, 2], 3: ['3 à 5 ans', 3, 5], 6: ['6 à 8 ans', 6, 8], 9: ['9 à 12 ans', 9, 12], ado: ['Un ado'], adulte: ['Un adulte'] };
const ENVIES = { z: 'Une histoire du soir', u: 'Rire', v: 'Aventure', f: 'Frisson', l: 'Apprendre', k: 'Créer et jouer', t: 'Toucher et écouter', o: 'Un beau cadeau' };
const MOTS = { a: 'animal animaux bête', n: 'nature océan mer plante jardin jardinage écologie', h: 'histoire roi château chevalier', m: 'conte magie fée sorcier dragon princesse', e: 'émotion famille colère amitié', r: 'art peinture musique', w: 'voyage monde pays', s: 'science espace', d: 'dinosaure dino', p: 'sport foot football', c: 'cuisine recette', i: 'école maîtresse classe', b: 'maison bricolage santé bien-être', g: 'film cinéma dessin animé', N: 'noël', R: 'réunion péi créole', z: 'soir dormir dodo', u: 'drôle humour rire', f: 'enquête policier peur frisson', v: 'aventure pirate', l: 'apprendre', k: 'jeu activité coloriage créer', t: 'toucher sonore musique bébé', o: 'cadeau' };
const norm = s => s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const racine = m => (m.length > 3 ? m.replace(/[sx]$/, '') : m).replace(/eau|au/g, 'o').replace(/ph/g, 'f').replace(/qu/g, 'k').replace(/y/g, 'i').replace(/([a-np-z])\1/g, '$1');
const VIDES = new Set('le la les l un une des de du d et a au aux en pour sur avec livre mon ma mes'.split(' ').map(racine)), mots = s => norm(s).split(' ').filter(Boolean).map(racine);
L.forEach(b => { b.m = mots(b.t); b.k2 = mots(b.e + ' ' + [...b.k].map(c => MOTS[c] || '').join(' ')); });
function dist(a, b) { // Damerau-Levenshtein
  const d = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { const c = a[i - 1] === b[j - 1] ? 0 : 1; d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
  return d[a.length][b.length];
}
function proche(m, l, strict) { let s = 0; const max = strict ? 0 : m.length > 6 ? 2 : m.length > 3 ? 1 : 0; for (const x of l) { if (x === m) return 10; if (m.length > 2 && x.startsWith(m)) s = Math.max(s, 7); else if (max && s < 4 && Math.abs(x.length - m.length) <= max && dist(m, x) <= max) s = 4; } return s; }
function note(b, ms, surs) { let t = 0; for (const m of ms) { const s = Math.max(proche(m, b.m, surs.has(m)) * 3, proche(m, b.k2, surs.has(m)) * 1.5); if (!s) return 0; t += s; } return t; }
const pourAge = (b, a) => { if (!a) return true; if (a === 'ado' || a === 'adulte') return b.q === a; if (b.q || !b.a) return false; const [, x, y] = AGES[a]; return b.a[0] <= (y > 2 ? y - 1 : y) && (b.a[1] === null ? b.a[0] + 5 : b.a[1]) >= x; };
const age = b => !b.a ? '' : b.a[1] === null ? 'dès ' + b.a[0] + ' ans' : b.a[0] + ' à ' + b.a[1] + ' ans';
const pe = b => b.pe && b.pe > b.p ? '<span class="pe">Prix éditeur : ' + eur(b.pe) + '</span>' : '';
const carte = b => `<li><button type="button" class="carte" data-i="${b.i}"><img src="img/c/${b.i}.webp" width="${b.w}" height="${b.h}" alt="" loading="lazy"><span class="ti">${esc(b.t)}</span><span class="ag">${age(b)}</span>${pe(b)}<strong>Notre prix : ${eur(b.p)}</strong></button></li>`;
const choix = { age: '', envie: '' }, grille = $('#grille'), depart = $$('.carte', grille).map(e => P.get(+e.dataset.i)); let res = [], nb = 0;
const boutons = (z, o, c) => { z.innerHTML = Object.entries(o).sort((a, b) => 0).map(([k, v]) => `<button type="button" data-${c}="${k}" aria-pressed="false">${Array.isArray(v) ? v[0] : v}</button>`).join(''); };
boutons($('#ages'), AGES, 'age'); $('#ages').prepend($('[data-age=bebe]')); boutons($('#envies'), ENVIES, 'envie');
function montrer(plus) { const de = plus ? nb : 0; nb = de + (plus ? 12 : 8); const h = res.slice(de, nb).map(carte).join(''); plus ? grille.insertAdjacentHTML('beforeend', h) : grille.innerHTML = h; $('#plus').hidden = nb >= res.length; if (plus) $$('.carte', grille)[de].focus({ preventScroll: true }); }
function filtrer() {
  const q = $('#q').value.trim(); let ms = mots(q); const u = ms.filter(m => !VIDES.has(m)); if (u.length) ms = u;
  const libre = !choix.age && !choix.envie && !q, base = L.filter(b => pourAge(b, choix.age)), S = new Map(), surs = new Set(ms.filter(m => L.some(b => proche(m, b.m, true) || proche(m, b.k2, true)))); if (ms.length) L.forEach(b => S.set(b.i, note(b, ms, surs))); // un mot présent tel quel se passe de l'approximation
  res = base.filter(b => (!choix.envie || b.k.includes(choix.envie)) && (!ms.length || S.get(b.i)));
  let t; if (libre) t = 'Une sélection de livres'; else if (res.length) t = res.length > 1 ? res.length + ' livres pour vous' : 'Un livre pour vous';
  else { res = base.slice(0, 24); t = 'Voici d’autres idées proches de votre choix. Pour une demande précise : 06 93 82 77 24.'; }
  res.sort((a, b) => ms.length ? S.get(b.i) - S.get(a.i) : b.w * b.h - a.w * a.h); $('#compte').textContent = t; montrer();
  if (libre) { grille.innerHTML = depart.map(carte).join(''); res = depart.concat(res.filter(b => !depart.includes(b))); nb = depart.length; $('#plus').hidden = false; }
}
$('#choix').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const c = b.dataset.age ? 'age' : 'envie', v = b.dataset[c]; choix[c] = choix[c] === v ? '' : v; $$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x.dataset[c] === choix[c])); filtrer(); });
$('#choix').addEventListener('submit', e => { e.preventDefault(); $('#q').blur(); });
let att; $('#q').addEventListener('input', () => { clearTimeout(att); att = setTimeout(filtrer, 100); });
$('#plus').addEventListener('click', () => montrer(true));
const F = $('#fiche');
grille.addEventListener('click', e => {
  const c = e.target.closest('.carte'); if (!c) return; const b = P.get(+c.dataset.i), s = encodeURIComponent('Un livre à réserver : ' + b.t);
  F.innerHTML = `<div class="f"><button type="button" class="fermer">Fermer</button><img src="img/c/${b.i}.webp" width="${b.w}" height="${b.h}" alt="Couverture : ${esc(b.t)}"><div><h2 id="f-t">${esc(b.t)}</h2><p>${esc([b.e, age(b)].filter(Boolean).join(', '))}</p><p>${pe(b)}${pe(b) ? '<br>' : ''}<strong>Notre prix : ${eur(b.p)}</strong></p>${b.d ? '<p>' + esc(b.d) + '</p>' : ''}<p class="actions"><a class="bt" href="mailto:setealire@laposte.net?subject=${s}">Demander ce livre</a><a class="lien" href="tel:+262693827724">06 93 82 77 24</a></p><p class="note">Prix relevé le 23/12/2026, à valider avec Richard.</p></div></div>`;
  F.showModal();
});
F.addEventListener('click', e => { if (e.target === F || e.target.closest('.fermer')) F.close(); });
filtrer(); window.PRET = true;
})();
