/* =====================================================================
   ↕️ Ordenar cualquier tabla tocando el título de la columna
   (1 toque: de menor a mayor · 2 toques: de mayor a menor)
   ===================================================================== */
(function () {
  if (window.__mmOrden) return; window.__mmOrden = 1;
  var s = document.createElement('style');
  s.textContent = 'table th.mmo{cursor:pointer;user-select:none;white-space:nowrap}table th.mmo:hover{text-decoration:underline}table th.mmo:after{content:" ↕";opacity:.35;font-size:.85em}table th.mmo[data-dir=asc]:after{content:" ▲";opacity:.9}table th.mmo[data-dir=desc]:after{content:" ▼";opacity:.9}';
  document.head.appendChild(s);

  function texto(td) { if (!td) return ''; var i = td.querySelector('input,select'); if (i && i.value != null && td.textContent.trim() === '') return String(i.value); return td.textContent.replace(/\s+/g, ' ').trim(); }
  // convierte "$ 1.234,50", "12%", "06/12/2026", "3 días" en algo comparable
  function clave(t) {
    var x = String(t || '').trim();
    if (!x || x === '—' || x === '-') return { v: null };
    var f = x.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})(?:,?\s+(\d{1,2}):(\d{2}))?/);
    if (f) { var y = +f[3]; if (y < 100) y += 2000; return { v: new Date(y, f[2] - 1, f[1], f[4] || 0, f[5] || 0).getTime(), n: 1 }; }
    var iso = x.match(/^\d{4}-\d{2}-\d{2}/); if (iso) return { v: new Date(x).getTime() || 0, n: 1 };
    var num = x.replace(/[$€\s%]|ARS|USD|pts?|días?|u\.?/gi, '');
    if (/^-?[\d.]+(,\d+)?$/.test(num) && /\d/.test(num)) { var n = parseFloat(num.replace(/\./g, '').replace(',', '.')); if (!isNaN(n)) return { v: n, n: 1 }; }
    if (/^-?\d+(\.\d+)?$/.test(num)) return { v: parseFloat(num), n: 1 };
    return { v: x.toLowerCase() };
  }
  function filaDeTitulos(tabla) {
    var trs = tabla.querySelectorAll('tr');
    for (var i = 0; i < trs.length && i < 3; i++) if (trs[i].querySelector('th') && trs[i].closest('table') === tabla) return trs[i];
    return null;
  }
  function marcar() {
    document.querySelectorAll('table').forEach(function (t) {
      if (t.getAttribute('data-mmo')) return;
      var h = filaDeTitulos(t); if (!h) return;
      t.setAttribute('data-mmo', '1');
      h.querySelectorAll('th').forEach(function (th) { if (th.textContent.trim() && !th.querySelector('input,button,select')) th.classList.add('mmo'); });
    });
  }
  document.addEventListener('click', function (e) {
    var th = e.target.closest && e.target.closest('th.mmo'); if (!th) return;
    if (e.target.closest('input,button,select,a')) return;
    var tabla = th.closest('table'), h = th.parentNode;
    var col = 0, c = h.firstElementChild; while (c && c !== th) { col += Number(c.getAttribute('colspan') || 1); c = c.nextElementSibling; }
    // filas de datos: las que vienen después de la fila de títulos (en su mismo grupo o en los siguientes)
    var cuerpo = h.parentNode.tagName === 'THEAD' ? (tabla.tBodies[0] || null) : h.parentNode;
    if (!cuerpo) return;
    var filas = [].slice.call(cuerpo.children).filter(function (tr) { return tr.tagName === 'TR' && tr !== h && !tr.querySelector('th') && (h.parentNode !== cuerpo || tr.rowIndex > h.rowIndex); });
    if (filas.length < 2) return;
    if (filas.some(function (tr) { return [].some.call(tr.children, function (td) { return td.rowSpan > 1; }); })) return;   // tablas con celdas unidas: no se tocan
    var fijas = filas.filter(function (tr) { return /^(total|totales|subtotal)\b/i.test(texto(tr.children[0])) || tr.children.length < 2; });
    var mov = filas.filter(function (tr) { return fijas.indexOf(tr) < 0; });
    var dir = th.getAttribute('data-dir') === 'asc' ? 'desc' : 'asc';
    h.querySelectorAll('th').forEach(function (x) { x.removeAttribute('data-dir'); });
    th.setAttribute('data-dir', dir);
    var celda = function (tr) { var k = 0, d = tr.firstElementChild; while (d) { if (k === col) return d; k += Number(d.getAttribute('colspan') || 1); d = d.nextElementSibling; } return null; };
    var dato = mov.map(function (tr, i) { return { tr: tr, k: clave(texto(celda(tr))), i: i }; });
    dato.sort(function (a, b) {
      if (a.k.v === null && b.k.v === null) return a.i - b.i;
      if (a.k.v === null) return 1; if (b.k.v === null) return -1;   // vacíos siempre al final
      var r;
      if (a.k.n && b.k.n) r = a.k.v - b.k.v;
      else if (a.k.n) r = -1; else if (b.k.n) r = 1;
      else r = String(a.k.v).localeCompare(String(b.k.v), 'es', { numeric: true, sensitivity: 'base' });
      return (dir === 'asc' ? r : -r) || a.i - b.i;
    });
    var ancla = fijas.length ? fijas[0] : null;
    dato.forEach(function (d) { if (ancla && ancla.parentNode === cuerpo) cuerpo.insertBefore(d.tr, ancla); else cuerpo.appendChild(d.tr); });
    fijas.forEach(function (tr) { cuerpo.appendChild(tr); });
  }, true);
  var pend = null;
  new MutationObserver(function () { clearTimeout(pend); pend = setTimeout(marcar, 150); }).observe(document.documentElement, { childList: true, subtree: true });
  marcar();
})();
