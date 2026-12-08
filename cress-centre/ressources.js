// Fonds documentaire : recherche plein texte + filtres combinables + URL partageable
(function () {
  var data = window.RESSOURCES || [];
  var $ = function (s) { return document.querySelector(s); };
  var form = $('#filtres'), q = $('#res-q'), type = $('#res-type'), tri = $('#res-tri');
  var themesBox = $('#res-themes'), list = $('#res-list'), count = $('#res-count');
  if (!form) return;
  var norm = function (s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var uniq = function (a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }).sort(function (x, y) { return x.localeCompare(y, 'fr'); }); };

  uniq(data.map(function (d) { return d.ty; })).forEach(function (t) {
    var o = document.createElement('option'); o.value = t; o.textContent = t; type.appendChild(o);
  });
  uniq([].concat.apply([], data.map(function (d) { return d.th; }))).forEach(function (t, i) {
    var id = 'th-' + i, w = document.createElement('div');
    w.className = 'res-check';
    w.innerHTML = '<input type="checkbox" name="th" id="' + id + '"><label for="' + id + '"></label>';
    w.querySelector('input').value = t; w.querySelector('label').textContent = t;
    themesBox.appendChild(w);
  });

  function readUrl() {
    var p = new URLSearchParams(location.search);
    q.value = p.get('q') || ''; type.value = p.get('type') || ''; tri.value = p.get('tri') || 'recent';
    var th = p.getAll('th');
    themesBox.querySelectorAll('input').forEach(function (c) { c.checked = th.indexOf(c.value) > -1; });
  }
  function writeUrl(th) {
    var p = new URLSearchParams();
    if (q.value.trim()) p.set('q', q.value.trim());
    if (type.value) p.set('type', type.value);
    th.forEach(function (t) { p.append('th', t); });
    if (tri.value !== 'recent') p.set('tri', tri.value);
    var s = p.toString();
    history.replaceState(null, '', s ? '?' + s : location.pathname);
  }
  function render() {
    var words = norm(q.value).split(/\s+/).filter(Boolean);
    var th = [].map.call(themesBox.querySelectorAll('input:checked'), function (c) { return c.value; });
    var rows = data.filter(function (d) {
      var hay = norm(d.t + ' ' + d.d + ' ' + d.ty + ' ' + d.th.join(' '));
      return words.every(function (w) { return hay.indexOf(w) > -1; }) &&
        (!type.value || d.ty === type.value) &&
        th.every(function (t) { return d.th.indexOf(t) > -1; });
    });
    rows.sort(tri.value === 'az' ? function (a, b) { return a.t.localeCompare(b.t, 'fr'); } : function (a, b) { return b.y - a.y; });
    list.innerHTML = '';
    rows.forEach(function (d) {
      var li = document.createElement('li'); li.className = 'res-item';
      li.innerHTML = '<p class="res-item__meta"><span class="res-tag"></span> <span class="res-date"></span></p><h3><a rel="noopener" target="_blank"></a></h3><p class="res-item__desc"></p><p class="res-item__themes"></p>';
      li.querySelector('.res-tag').textContent = d.ty;
      li.querySelector('.res-date').textContent = '· mise à jour ' + d.maj + (d.pdf ? ' · PDF à télécharger' : '');
      var a = li.querySelector('a'); a.href = d.u; a.textContent = d.t;
      a.setAttribute('aria-label', d.t + ' (ouvre la page actuelle sur cresscentre.org dans un nouvel onglet)');
      var desc = li.querySelector('.res-item__desc');
      if (d.d) desc.textContent = d.d.length > 180 ? d.d.slice(0, 177) + '…' : d.d; else desc.remove();
      li.querySelector('.res-item__themes').textContent = 'Thèmes : ' + d.th.join(', ');
      list.appendChild(li);
    });
    count.textContent = rows.length + (rows.length > 1 ? ' ressources trouvées' : ' ressource trouvée') + (rows.length ? '' : '. Essayez un mot plus court ou retirez un filtre.');
    writeUrl(th);
  }
  var t;
  q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(render, 150); });
  form.addEventListener('change', render);
  form.addEventListener('submit', function (e) { e.preventDefault(); render(); });
  form.addEventListener('reset', function () { setTimeout(function () { tri.value = 'recent'; render(); }, 0); });
  readUrl(); render();
})();
