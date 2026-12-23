(function () {
'use strict';
const L = window.LIVRES, RAYONS = window.RAYONS, P = new Map(L.map(b => [b.i, b]));
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const eur = n => n.toFixed(2).replace('.', ',') + ' €';
const pl = (n, m) => n + ' ' + m + (n > 1 ? 's' : '');

const AGES = { bebe: ['0 à 2 ans', 0, 2], 3: ['3 à 5 ans', 3, 5], 6: ['6 à 8 ans', 6, 8], 9: ['9 à 12 ans', 9, 12], ado: ['Ados'], adulte: ['Adultes'] };
const ENVIES = { z: 'Une histoire du soir', u: 'Rire', v: 'Partir à l’aventure', f: 'Enquête et frisson', l: 'Apprendre et comprendre', k: 'Créer et jouer', t: 'Toucher et écouter', o: 'Un beau cadeau' };
const THEMES = { a: 'Animaux', n: 'Nature et océan', h: 'Histoire', m: 'Contes et magie', e: 'Émotions et famille', r: 'Art et musique', w: 'Voyages et monde', s: 'Sciences', d: 'Dinosaures', p: 'Sport', c: 'Cuisine', i: 'École', b: 'Maison et bien-être', g: 'Héros du cinéma', N: 'Noël', R: 'La Réunion' };
const BUDGETS = { 5: '5 € et moins', 10: '10 € et moins', 15: '15 € et moins' };
// mots du quotidien rattachés aux thèmes et envies, pour la recherche
const MOTS = { a: 'animal animaux bête', n: 'nature océan mer plante jardin jardinage écologie', h: 'histoire roi château chevalier', m: 'conte magie fée sorcier dragon princesse', e: 'émotion famille colère amitié', r: 'art peinture musique', w: 'voyage monde pays', s: 'science espace', d: 'dinosaure dino', p: 'sport foot football', c: 'cuisine recette', i: 'école maîtresse classe', b: 'maison bricolage santé bien-être', g: 'film cinéma dessin animé', N: 'noël', R: 'réunion péi créole', z: 'soir dormir dodo', u: 'drôle humour rire', f: 'enquête policier peur frisson', v: 'aventure', l: 'apprendre', k: 'jeu activité coloriage créer', t: 'toucher sonore musique bébé', o: 'cadeau' };

/* ---------- recherche ---------- */
const norm = s => s.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
// à l'oreille : « dinausore » rejoint « dinosaure », « elefant » rejoint « éléphant »
const oreille = m => m.replace(/eau|au/g, 'o').replace(/ph/g, 'f').replace(/qu/g, 'k').replace(/y/g, 'i').replace(/([a-np-z])\1/g, '$1');
const VIDES = new Set('le la les l un une des de du d et a au aux en pour sur avec livre livres mon ma mes je'.split(' ').map(oreille));
const racine = m => oreille(m.length > 3 ? m.replace(/(s|x)$/, '') : m);
const mots = s => norm(s).split(' ').filter(Boolean).map(racine);
L.forEach(b => {
  b.nt = norm(b.t); b.mt = mots(b.t);
  b.mk = mots([b.e, RAYONS[b.r], [...b.k].map(c => MOTS[c] || '').join(' '), b.r === 0 ? 'bébé tout petit' : ''].join(' '));
  b.md = new Set(mots(b.d));
});
function dist(a, b, max) { // Damerau-Levenshtein borné
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let pp, p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const c = [i]; let mini = i;
    for (let j = 1; j <= b.length; j++) {
      const k = a[i - 1] === b[j - 1] ? 0 : 1;
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + k);
      if (pp && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1);
      if (c[j] < mini) mini = c[j];
    }
    if (mini > max) return max + 1;
    pp = p; p = c;
  }
  return p[b.length];
}
function proche(m, liste, strict) {
  let s = 0; const max = strict ? 0 : m.length >= 7 ? 2 : m.length >= 4 ? 1 : 0;
  for (const x of liste) {
    if (x === m) return 10;
    if (m.length > 2 && x.startsWith(m)) { s = Math.max(s, 7); continue; }
    if (max && s < 4 && (dist(m, x, max) <= max || (x.length > m.length && dist(m, x.slice(0, m.length), 1) <= 1 && m.length > 4))) s = 4;
  }
  return s;
}
function note(b, ms, entier, surs) {
  let t = entier.length > 2 && b.nt.includes(entier) ? 20 : 0;
  for (const m of ms) {
    const s = Math.max(proche(m, b.mt, surs.has(m)) * 3, proche(m, b.mk, surs.has(m)) * 1.5, b.md.has(m) ? 6 : 0);
    if (!s) return 0; t += s; if (m === 'reunion' && b.k.includes('R')) t += 40;
  }
  return t;
}
function cherche(q) {
  // « 3 ans », « loup 4 ans » : le nombre devient un âge
  const an = norm(q).match(/\b(\d{1,2}) ans?\b/); if (an) q = norm(q).replace(an[0], ' ');
  const base = an ? L.filter(b => aLAge(b, +an[1])) : L;
  let ms = mots(q); if (an && !ms.some(m => !VIDES.has(m))) return new Map(base.map(b => [b.i, 100 - (b.a ? Math.abs(b.a[0] - an[1]) + (finAge(b) - b.a[0]) : 0)]));
  const utiles = ms.filter(m => !VIDES.has(m)); if (utiles.length) ms = utiles;
  const e = norm(q); if (!ms.length) return null;
  // un mot présent tel quel dans le catalogue se passe de l'approximation
  const surs = new Set(ms.filter(m => L.some(b => proche(m, b.mt, true) || proche(m, b.mk, true))));
  return new Map(base.map(b => [b.i, note(b, ms, e, surs)]).filter(x => x[1]));
}
const finAge = b => b.a[1] === null ? b.a[0] + 5 : b.a[1];
const aLAge = (b, n) => n > 17 ? b.q === 'adulte' : n > 12 && b.q === 'ado' || !b.q && !!b.a && b.a[0] <= n && finAge(b) >= n;
const pourAge = (b, a) => {
  if (!a) return true;
  if (a === 'ado' || a === 'adulte') return b.q === a;
  if (b.q || !b.a) return false;
  const [, x, y] = AGES[a]; return b.a[0] <= (y > 2 ? y - 1 : y) && finAge(b) >= x; // un roman « 5 à 14 ans » commence à la tranche 6 à 8 ans
};
const passe = (b, f) => pourAge(b, f.age) && (!f.envie || b.k.includes(f.envie)) && (!f.theme || b.k.includes(f.theme)) && (!f.budget || b.p <= +f.budget) && (!f.rayon || b.r === +f.rayon);

/* ---------- éléments communs ---------- */
const ageTxt = b => !b.a ? '' : b.a[1] === null ? 'dès ' + b.a[0] + ' ans' : b.a[0] + ' à ' + b.a[1] + ' ans';
const prix = b => '<p class="px">' + (b.pe ? '<span class="pe">Prix éditeur : ' + eur(b.pe) + '</span>' : '') + '<strong>Notre prix : ' + eur(b.p) + '</strong></p>';
const img = (b, x = '') => `<img src="img/c/${b.i}.webp" width="${b.w}" height="${b.h}" alt="" ${x}>`;
const carte = b => `<li class="liv" data-i="${b.i}"><a class="cv" href="#livre-${b.i}" tabindex="-1" aria-hidden="true">${img(b, 'loading="lazy"')}</a><h3><a class="tiers" href="#livre-${b.i}">${esc(b.t)}</a></h3><p class="meta">${esc([b.e, ageTxt(b)].filter(Boolean).join(' · '))}</p>${prix(b)}<button class="aj" type="button" data-aj="${b.i}" aria-label="Ajouter au panier : ${esc(b.t)}">Ajouter</button></li>`;
const rangee = l => '<ul class="rangee">' + l.map(carte).join('') + '</ul>';
const options = (o, vide) => `<option value="">${vide}</option>` + Object.entries(o).map(([k, v]) => `<option value="${k}">${Array.isArray(v) ? v[0] : v}</option>`).join('');
const ordreAges = Object.fromEntries(['bebe', '3', '6', '9', 'ado', 'adulte'].map(k => [k, AGES[k]]));
const optAges = `<option value="">Tous les âges</option>` + ['bebe', '3', '6', '9', 'ado', 'adulte'].map(k => `<option value="${k}">${ordreAges[k][0]}</option>`).join('');
$('#f-age').innerHTML = $('#l-age').innerHTML = optAges;
$('#f-envie').innerHTML = options(ENVIES, 'Toutes les envies');
$('#f-theme').innerHTML = $('#l-theme').innerHTML = options(THEMES, 'Tous les thèmes');
$('#f-budget').innerHTML = options(BUDGETS, 'Tous les budgets');
let minuterie; function annonce(t) { const a = $('#annonce'); a.textContent = t; a.classList.add('la'); clearTimeout(minuterie); minuterie = setTimeout(() => a.classList.remove('la'), 2600); }

/* ---------- panier ---------- */
let pan = {}; try { pan = JSON.parse(localStorage.getItem('setealire-panier')) || {}; } catch (e) { pan = {}; }
for (const k in pan) if (!P.has(+k) || !(pan[k] > 0)) delete pan[k];
function garder() { try { localStorage.setItem('setealire-panier', JSON.stringify(pan)); } catch (e) { /* le panier vit alors le temps de la visite */ } compteur(); }
function compteur() { const n = Object.values(pan).reduce((a, b) => a + b, 0), c = $('.nb'); c.hidden = !n; c.textContent = n; c.setAttribute('aria-label', pl(n, 'livre')); }
function ajouter(i) { pan[i] = (pan[i] || 0) + 1; garder(); }
function ligne(b, fin) { return `<li>${img(b)}<div class="nom"><a href="#livre-${b.i}">${esc(b.t)}</a><small>${eur(b.p)}</small></div>${fin}</li>`; }
function montrerPanier(billet) {
  const z = $('#panier'), ids = Object.keys(pan).map(Number);
  if (!ids.length) { z.innerHTML = '<p class="chapo">Votre panier attend son premier livre.</p><p><a class="bt" href="#catalogue">Choisir des livres</a></p>'; return; }
  const tot = ids.reduce((s, i) => s + P.get(i).p * pan[i], 0);
  z.innerHTML = '<ul class="lignes pan">' + ids.map(i => ligne(P.get(i), `<div class="qte"><button type="button" data-q="-1" data-i="${i}" aria-label="Retirer un exemplaire : ${esc(P.get(i).t)}">−</button><span>${pan[i]}</span><button type="button" data-q="1" data-i="${i}" aria-label="Ajouter un exemplaire : ${esc(P.get(i).t)}">+</button></div><b>${eur(P.get(i).p * pan[i])}</b>`)).join('') + `</ul><p class="total">Total : ${eur(tot)}</p><p>Vos livres sont à retirer au Port. Prix relevés le 23/12/2026, à valider avec Richard.</p>` +
    (billet ? `<div class="billet" tabindex="-1" id="billet"><h2>Réservation de démonstration</h2><p><strong>${pl(ids.reduce((s, i) => s + pan[i], 0), 'livre')}, ${eur(tot)}</strong>, à retirer chez Sète à lire, 16 rue Claude Chappe, atelier 4, Le Port, du lundi au vendredi de 9h à 12h et de 14h à 17h30.</p><p>Sur le futur site, la demande arrivera chez Richard, qui confirmera la mise de côté. Règlement au retrait : à valider avec lui.</p></div>` : '<button type="button" class="bt" id="reserver">Réserver pour un retrait au Port</button>');
}

/* ---------- catalogue ---------- */
const grille = $('#grille'), noeuds = new Map($$('.liv', grille).map(n => [+n.dataset.i, n])), F = $('#filtres');
let montre = 24, resultat = [];
function lire() { const o = {}; new FormData(F).forEach((v, k) => { v = String(v).trim(); if (v) o[k] = v; }); return o; }
function peindre() {
  const vus = new Set(resultat.slice(0, montre).map(b => b.i));
  noeuds.forEach((n, i) => { n.hidden = !vus.has(i); });
  const f = document.createDocumentFragment(); resultat.slice(0, montre).forEach(b => f.append(noeuds.get(b.i))); grille.prepend(f);
  const r = resultat.length - montre; $('#suite').parentNode.hidden = r <= 0; $('#suite').textContent = r === 1 ? 'Voir le dernier livre' : 'Voir ' + Math.min(24, r) + ' livres de plus';
}
function filtrer(ecrire) {
  const f = lire(), s = f.q ? cherche(f.q) : null;
  resultat = L.filter(b => passe(b, f) && (!s || s.has(b.i)));
  if (f.tri === 'prix') resultat.sort((a, b) => a.p - b.p); else if (f.tri === 'titre') resultat.sort((a, b) => a.t.localeCompare(b.t, 'fr')); else if (s) resultat.sort((a, b) => s.get(b.i) - s.get(a.i));
  montre = 24; peindre();
  const n = resultat.length, nf = ['age', 'envie', 'theme', 'budget', 'rayon'].filter(k => f[k]).length;
  $('#compte').textContent = n ? pl(n, 'livre') : 'À élargir : 0 livre pour ces choix'; $('#nbf').textContent = nf ? ' (' + nf + ')' : ''; $('#effacer').hidden = !Object.keys(f).length;
  const v = $('#vide'); v.hidden = !!n;
  if (!n) { const l = s && s.size ? L.filter(b => s.has(b.i)).sort((a, b) => s.get(b.i) - s.get(a.i)) : L.filter(b => passe(b, { age: f.age, theme: f.theme })); v.innerHTML = '<p>' + (l.length ? 'Voici les livres les plus proches :' : 'Essayez un mot plus court, ou demandez à Richard au <a href="tel:+262693827724">06 93 82 77 24</a>.') + '</p>' + (l.length ? rangee(l.slice(0, 8)) : ''); }
  if (ecrire) { const u = new URLSearchParams(f).toString(); history.replaceState(null, '', '#catalogue' + (u ? '?' + u : '')); }
}
let attente; F.addEventListener('input', () => { clearTimeout(attente); attente = setTimeout(() => filtrer(true), 90); });
F.addEventListener('submit', e => { e.preventDefault(); filtrer(true); if (document.activeElement) document.activeElement.blur(); });
$('#effacer').addEventListener('click', () => { F.reset(); filtrer(true); $('#q').focus(); });
$('#suite').addEventListener('click', () => { const i = montre; montre += 24; peindre(); const n = noeuds.get(resultat[i].i); $('.tiers', n).focus({ preventScroll: true }); });
if (matchMedia('(max-width:899px)').matches) $('#plus-filtres').open = false;

/* recherche de l'accueil */
$('#q0').addEventListener('input', e => {
  const s = e.target.value.trim().length > 1 ? cherche(e.target.value) : null, z = $('#vite');
  if (!s) { z.innerHTML = ''; return; }
  const l = [...s].sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => P.get(x[0]));
  z.innerHTML = l.length ? l.map(b => `<li><a href="#livre-${b.i}">${img(b)}<span>${esc(b.t)}</span><b>${eur(b.p)}</b></a></li>`).join('') + (s.size > 4 ? `<li><a href="#catalogue?q=${encodeURIComponent(e.target.value.trim())}"><span>Voir les ${s.size} livres trouvés</span></a></li>` : '') : '<li>Essayez un mot plus court ou un thème : animaux, magie, cuisine…</li>';
});
$('[data-cherche]').addEventListener('submit', e => { e.preventDefault(); const q = $('#q0').value.trim(); location.hash = 'catalogue' + (q ? '?q=' + encodeURIComponent(q) : ''); });

/* ---------- Quel livre pour qui ? ---------- */
const Q = [['age', 'C’est pour qui ?', { bebe: 'Un tout-petit, 0 à 2 ans', 3: 'Un enfant de 3 à 5 ans', 6: 'Un enfant de 6 à 8 ans', 9: 'Un enfant de 9 à 12 ans', ado: 'Un ado', adulte: 'Un adulte' }, ['bebe', '3', '6', '9', 'ado', 'adulte']],
  ['envie', 'Quelle envie ?', ENVIES, Object.keys(ENVIES)], ['budget', 'Quel budget par livre ?', { 5: '5 € et moins', 10: '10 € et moins', 15: '15 € et moins', '': 'Budget libre' }, ['5', '10', '15', '']]];
let etape = 0, rep = {};
function question(foc) {
  const [cle, titre, o, ordre] = Q[etape];
  // chaque choix proposé mène à de vrais livres
  const avant = Object.fromEntries(Q.slice(0, etape).map(x => [x[0], rep[x[0]]]));
  const vivants = ordre.filter(k => L.some(b => passe(b, { ...avant, [cle]: k })));
  $('#quiz').innerHTML = `<fieldset><legend tabindex="-1">${titre}</legend><div class="choix">${vivants.map(k => `<button type="button" data-r="${k}" aria-pressed="${rep[cle] === k}">${o[k]}</button>`).join('')}</div>${etape ? '<button type="button" class="lien" data-retour>Revenir à la question précédente</button>' : ''}</fieldset>`;
  $$('.etapes li').forEach((x, i) => { x.classList.toggle('ici', i === etape); i === etape ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current'); });
  if (foc) $('#quiz legend').focus({ preventScroll: true });
}
$('#quiz').addEventListener('submit', e => e.preventDefault());
$('#quiz').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('retour' in b.dataset) { etape--; question(true); return; }
  rep[Q[etape][0]] = b.dataset.r;
  if (etape < 2) { etape++; delete rep[Q[etape][0]]; if (etape === 1) delete rep.budget; question(true); return; }
  $$('.choix button').forEach(x => x.setAttribute('aria-pressed', x === b));
  const l = L.filter(x => passe(x, rep)).sort((x, y) => (y.d.length > 60) - (x.d.length > 60) || y.w * y.h - x.w * x.h);
  const u = new URLSearchParams(Object.entries(rep).filter(x => x[1])).toString();
  const z = $('#quiz-res'); z.innerHTML = `<h2>${l.length > 1 ? 'Nos idées pour vous' : 'Notre idée pour vous'}</h2>` + rangee(l.slice(0, 6)) + `<p>${l.length > 6 ? `<a class="lien" href="#catalogue?${u}">Voir les ${l.length} livres</a> ` : ''}<button type="button" class="lien" id="recommencer">Refaire le parcours</button></p>`;
  z.focus({ preventScroll: true }); z.scrollIntoView({ block: 'start' });
});

/* ---------- fiche ---------- */
function fiche(b) {
  const th = [...b.k].filter(c => THEMES[c]);
  const voisins = L.filter(x => x !== b && x.q === b.q).map(x => [x, th.filter(c => x.k.includes(c)).length * 2 + (x.r === b.r ? 3 : 0) + (x.mt[0] === b.mt[0] && x.mt[1] === b.mt[1] ? 4 : 0)]).sort((x, y) => y[1] - x[1]).slice(0, 6).map(x => x[0]);
  $('#fiche').innerHTML = `<p><a class="lien" href="#rayon-${b.r}">Rayon ${esc(RAYONS[b.r])}</a></p><article class="double"><div class="plat"><img src="img/c/${b.i}.webp" width="${b.w}" height="${b.h}" alt="Couverture : ${esc(b.t)}"></div><div>
  <h1 tabindex="-1">${esc(b.t)}</h1><p class="meta">${esc([b.e && 'Éditeur : ' + b.e, ageTxt(b) && 'Âge : ' + ageTxt(b)].filter(Boolean).join(' · '))}</p>${prix(b)}
  <p><button class="bt" type="button" data-aj="${b.i}">Ajouter au panier</button></p><p>À réserver ici, à retirer au Port.</p>
  ${b.d ? '<p>' + esc(b.d) + '</p>' : ''}
  ${th.length ? '<p class="raccourcis">' + th.map(c => `<a href="#catalogue?theme=${c}">${THEMES[c]}</a>`).join('') + '</p>' : ''}
  <p class="reste">À compléter avec Richard : âge précis, auteur, ISBN, nombre de pages${b.d ? '' : ', description'}. Prix relevés le 23/12/2026, à valider avec lui.</p></div></article><h2 style="margin-top:3rem">Sur la même étagère</h2>${rangee(voisins)}`;
}

/* ---------- liste pour les collectivités ---------- */
let lot = [];
$('#lot').addEventListener('submit', e => {
  e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), max = Math.min(2000, Math.max(10, +f.budget || 100));
  const c = L.filter(b => passe(b, { age: f.age, theme: f.theme })), par = {}; c.forEach(b => (par[b.r] = par[b.r] || []).push(b));
  // un livre par rayon à tour de rôle, pour une liste variée
  const file = []; for (let i = 0; file.length < c.length; i++) Object.values(par).forEach(l => l[i] && file.push(l[i]));
  let s = 0; lot = []; file.forEach(b => { if (s + b.p <= max && lot.length < 40) { lot.push(b); s += b.p; } });
  const z = $('#lot-res'); z.innerHTML = lot.length ? `<h2>${pl(lot.length, 'livre')} pour ${eur(s)}</h2><ul class="lignes">${lot.map(b => ligne(b, `<b>${esc(ageTxt(b))}</b>`)).join('')}</ul><p style="margin-top:1rem"><button type="button" class="bt" id="lot-pan">Mettre la liste au panier</button></p><p class="note">Prix unitaires relevés le 23/12/2026. Quantités disponibles et conditions pour les collectivités : à valider avec Richard.</p>` : '<p class="chapo">Élargissez l’âge, le thème ou le budget pour recevoir une liste.</p>';
  z.focus({ preventScroll: true }); if (innerWidth < 900) z.scrollIntoView({ block: 'start' });
});

/* ---------- clics communs ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.aj) { ajouter(+b.dataset.aj); if (b.classList.contains('aj')) { b.classList.add('mis'); b.textContent = 'Au panier'; setTimeout(() => { b.classList.remove('mis'); b.textContent = 'Ajouter'; }, 1800); } annonce('« ' + P.get(+b.dataset.aj).t + ' » est dans votre panier'); }
  else if (b.dataset.q) { const i = b.dataset.i, d = b.dataset.q; pan[i] += +d; if (!pan[i]) delete pan[i]; garder(); montrerPanier(); const s = $(`[data-i="${i}"][data-q="${d}"]`, $('#panier')) || $('#panier a'); if (s) s.focus(); }
  else if (b.id === 'reserver') { montrerPanier(true); $('#billet').focus(); }
  else if (b.id === 'lot-pan') { lot.forEach(x => { pan[x.i] = (pan[x.i] || 0) + 1; }); garder(); location.hash = 'panier'; }
  else if (b.id === 'recommencer') { rep = {}; etape = 0; $('#quiz-res').innerHTML = ''; question(true); $('#pour-qui').scrollIntoView(); }
});

/* ---------- horaires, heure de La Réunion ---------- */
function etat() {
  const local = new Date(Date.now() + 4 * 36e5), fete = x => /-(12-25|01-01)$/.test(x.toISOString().slice(0, 10));
  if (fete(local) || fete(new Date(+local + 864e5))) { $$('[data-etat]').forEach(x => { x.textContent = 'Horaires des fêtes : à confirmer au 06 93 82 77 24'; }); return; }
  const d = local, j = d.getUTCDay(), m = d.getUTCHours() * 60 + d.getUTCMinutes(), sem = j > 0 && j < 6; let t, o = false;
  if (sem && m >= 540 && m < 720) { t = 'Ouvert en ce moment, jusqu’à 12h'; o = true; } else if (sem && m >= 840 && m < 1050) { t = 'Ouvert en ce moment, jusqu’à 17h30'; o = true; }
  else if (sem && m < 540) t = 'Ouverture aujourd’hui à 9h'; else if (sem && m < 840) t = 'Réouverture aujourd’hui à 14h'; else t = j >= 5 ? 'Prochaine ouverture lundi à 9h' : 'Prochaine ouverture demain à 9h';
  $$('[data-etat]').forEach(x => { x.textContent = t; x.classList.toggle('oui', o); });
}
etat();

/* ---------- navigation ---------- */
const TITRE = document.title; let premier = true;
function route() {
  const [nom, par] = decodeURI(location.hash.slice(1) || 'accueil').split('?'); let v = nom, m, cible;
  if (nom === 'contenu') return;
  if ((m = nom.match(/^livre-(\d+)$/)) && P.has(+m[1])) { v = 'livre'; fiche(P.get(+m[1])); }
  else if ((m = nom.match(/^rayon-(\d+)$/)) && RAYONS[m[1]]) { v = 'catalogue'; F.reset(); F.elements.rayon.value = m[1]; filtrer(true); }
  else if (nom === 'catalogue') { F.reset(); new URLSearchParams(location.hash.split('?')[1] || '').forEach((x, k) => { if (F.elements[k]) F.elements[k].value = x; }); filtrer(); }
  else if (nom === 'panier') montrerPanier();
  else if (nom === 'pour-qui') { v = 'accueil'; cible = $('#pour-qui'); }
  if (!$('#v-' + v)) v = 'accueil';
  $$('.vue').forEach(x => x.classList.toggle('on', x.id === 'v-' + v));
  $$('.signets a').forEach(a => a.dataset.v === (v === 'livre' ? 'catalogue' : v) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const h = $('#v-' + v + ' h1'); document.title = v === 'accueil' ? TITRE : h.textContent + ' | Sète à lire';
  if (cible) cible.scrollIntoView(); else if (!premier) { scrollTo({ top: 0, behavior: 'instant' }); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  premier = false;
}
addEventListener('hashchange', route);
setTimeout(() => $('.livre').classList.remove('ouvre'), 2100);
question(); compteur(); route(); window.PRET = true;
})();
