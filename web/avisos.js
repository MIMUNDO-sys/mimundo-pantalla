/* =====================================================================
   🔔 AVISOS: sin ventanas emergentes. Suena el aviso y el mensaje va a la pestaña «🔔 Avisos».
   Reemplaza popup() (mensajes), orderAlertPopup() (pedidos) y rpAviso() (reparto).
   ===================================================================== */
(function () {
  if (window.__mmAvisos) return; window.__mmAvisos = 1;
  var TAV = '🔔 Avisos';
  function hayS() { return typeof S !== 'undefined' && S; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clave() { var u = hayS() && S.user; return 'mm_avisos_' + (u ? (u.ID || u.Usuario || '') : ''); }
  function leer() { try { return JSON.parse(localStorage.getItem(clave()) || '[]'); } catch (e) { return []; } }
  function guardar(L) { try { localStorage.setItem(clave(), JSON.stringify(L.slice(0, 150))); } catch (e) { } }
  function sinLeer() { return leer().filter(function (a) { return !a.l; }).length; }
  function sonar(n) { try { if (typeof beep === 'function') { beep(); if (n > 1) setTimeout(beep, 350); } } catch (e) { } }
  function tienePanel() { var u = hayS() && S.user; return !!(u && u.Rol && u.Rol !== 'cliente'); }
  function agregar(a) {
    var L = leer(); if (a.k && L.some(function (x) { return x.k === a.k; })) return;
    a.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); a.ts = Date.now(); a.l = 0;
    L.unshift(a); guardar(L); marca();
    if (hayS() && S.view === 'panel' && S.tab === TAV && document.getElementById('av_l')) vista();
    try { enCentro(); } catch (x) { }
  }
  window.mmAviso = agregar;

  // ---- reemplazos de las ventanas emergentes ----
  function instalar() {
    if (typeof popup !== 'function' || typeof orderAlertPopup !== 'function') return setTimeout(instalar, 400);
    // 💬 mensajes (checkMsgs ya hace beep() después)
    popup = function (u, n) {
      if (!tienePanel()) return;   // el cliente ve el globito de no leídos en el menú
      agregar({ k: 'msg_' + (u.ID || u.DeID + '_' + (u.Texto || '').slice(0, 20)), ic: '💬', t: (n > 1 ? n + ' mensajes nuevos' : 'Nuevo mensaje') + ' de ' + (u.De || ''), x: String(u.Texto || '').slice(0, 200), a: { msg: u.DeID } });
    };
    // 🛒 pedidos nuevos / demorados
    orderAlertPopup = function (p) {
      if (typeof ORDER_SEEN !== 'undefined') { var id = 'ord_' + p.ID + '_' + p.Estado + (p.Demorado ? '_d' : ''); if (ORDER_SEEN[id]) return; ORDER_SEEN[id] = true; }
      sonar(1);
      agregar({ k: 'ped_' + p.ID + '_' + p.Estado + (p.Demorado ? '_d' : ''), ic: p.Demorado ? '⏰' : '🛒', t: (p.Demorado ? 'Pedido demorado ' : 'Pedido nuevo / en curso ') + p.ID, x: (p.Estado || '') + ' · ' + (p.Cliente || 'Cliente') + (p.Minutos != null ? ' · ' + p.Minutos + ' min' : ''), a: { tab: 'Pedidos' } });
    };
    // 🛵 reparto
    if (typeof rpAviso === 'function') rpAviso = function (nuevos) {
      sonar(2); var p = nuevos[0] || {};
      agregar({ ic: '🛵', t: nuevos.length > 1 ? nuevos.length + ' pedidos nuevos para repartir' : 'Nuevo pedido para repartir', x: (p.cliente || '') + (p.dir ? ' · 📍 ' + p.dir : ''), a: { tab: typeof TREP !== 'undefined' ? TREP : 'Pedidos' } });
    };
    var v = document.getElementById('popmsg'); if (v) v.remove(); var r = document.getElementById('rp_pop'); if (r) r.remove();
  }
  instalar();

  // ---- pestaña ----
  function ir(a) {
    if (!a) return;
    if (a.msg) { try { CON = a.msg; } catch (e) { } go('msg'); return; }
    if (a.tab) { S.tab = a.tab; if (S.view !== 'panel') go('panel'); else tabLoad(a.tab); }
  }
  function cuando(ts) { var d = new Date(ts), h = new Date(); return d.toDateString() === h.toDateString() ? d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); }
  function vista() {
    var pb = document.getElementById('pb'); if (!pb) return;
    var L = leer();
    pb.innerHTML = '<div class="ped"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0">🔔 Avisos</h3><div><button class="btn sm ghost" id="av_tl">✔ Marcar todo leído</button> <button class="btn sm ghost" id="av_bo">🗑️ Vaciar</button></div></div>'
      + '<p class="mut" style="margin:4px 0 10px">Los avisos llegan acá con un sonido, sin ventanas que tapen la pantalla.</p><div id="av_l">'
      + (L.length ? L.map(function (a) {
        return '<div data-av="' + a.id + '" style="display:flex;gap:10px;align-items:flex-start;padding:10px;border-radius:12px;margin:6px 0;cursor:pointer;border:1px solid ' + (a.l ? '#e2e8f0' : '#fdba74') + ';background:' + (a.l ? '#fff' : '#fff7ed') + '">'
          + '<div style="font-size:22px;line-height:1">' + esc(a.ic || '🔔') + '</div><div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;gap:6px"><b>' + esc(a.t) + '</b><small class="mut" style="white-space:nowrap">' + cuando(a.ts) + '</small></div>'
          + (a.x ? '<div class="mut" style="font-size:13px">' + esc(a.x) + '</div>' : '') + '</div>' + (a.l ? '' : '<span style="width:9px;height:9px;border-radius:50%;background:#f97316;flex:none;margin-top:6px"></span>') + '</div>';
      }).join('') : '<p class="mut">No tenés avisos.</p>') + '</div></div>';
    document.getElementById('av_tl').onclick = function () { guardar(leer().map(function (a) { a.l = 1; return a; })); marca(); vista(); };
    document.getElementById('av_bo').onclick = function () { if (confirm('¿Borrar todos los avisos?')) { guardar([]); marca(); vista(); } };
    pb.querySelectorAll('[data-av]').forEach(function (d) {
      d.onclick = function () { var L2 = leer(), a = L2.find(function (x) { return x.id === d.getAttribute('data-av'); }); if (!a) return; a.l = 1; guardar(L2); marca(); ir(a.a); if (!a.a) vista(); };
    });
  }

  // ---- dentro del «Centro de avisos» (pestaña 🔔 Avisos del sistema): se suman y se resaltan los avisos nuevos ----
  var VER_MIOS = false;
  function enCentro() {
    var box = document.getElementById('av_box'); if (!box || !box.querySelector('.av-top')) return;
    var L = leer(), nl = L.filter(function (a) { return !a.l; }).length;
    var lei = document.getElementById('av_lei'), conLeidos = lei && lei.checked;
    // contador arriba
    var cnt = box.querySelector('.av-cnt');
    if (cnt) { var sp = cnt.querySelector('.mm-nv'); if (!sp) { sp = document.createElement('span'); sp.className = 'mm-nv'; sp.style.cssText = 'background:#22c55e;color:#fff'; cnt.insertBefore(sp, cnt.firstChild); } var tx = nl + (nl === 1 ? ' nuevo' : ' nuevos'); if (sp.textContent !== tx) sp.textContent = tx; }
    // chip para ver solo los nuevos
    var ch = box.querySelector('.av-chips');
    if (ch && !ch.querySelector('[data-mmnv]')) {
      var b = document.createElement('button'); b.setAttribute('data-mmnv', '1'); b.innerHTML = '🆕 Nuevos' + (nl ? '<i>' + nl + '</i>' : '');
      if (VER_MIOS) { b.className = 'on'; ch.querySelectorAll('button').forEach(function (x) { if (x !== b) x.classList.remove('on'); }); }
      b.onclick = function () { VER_MIOS = !VER_MIOS; enCentro(); var bb = box.querySelector('[data-mmnv]'); if (bb) bb.remove(); enCentro(); };
      ch.insertBefore(b, ch.firstChild);
      ch.querySelectorAll('button:not([data-mmnv])').forEach(function (x) { x.addEventListener('click', function () { VER_MIOS = false; }); });
    }
    // los avisos del sistema se ocultan mientras se mira «Nuevos»
    box.querySelectorAll('.av-it:not(.mm-it)').forEach(function (x) { x.style.display = VER_MIOS ? 'none' : ''; });
    var vac = box.querySelector('.av-vac'); if (vac) vac.style.display = (VER_MIOS || nl) ? 'none' : '';
    // lista de los nuestros, arriba de todo
    var mi = document.getElementById('mm_avnv');
    var V = L.filter(function (a) { return !a.l || conLeidos || VER_MIOS; }).slice(0, VER_MIOS ? 100 : 30);
    var html = V.length ? '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0 2px"><b style="font-size:15px">🆕 Notificaciones recientes' + (nl ? ' · <span style="color:#16a34a">' + nl + ' sin leer</span>' : '') + '</b>' + (nl ? '<button class="btn ghost sm" data-mmtl>✓ Marcar como leídas</button>' : '') + '</div>'
      + V.map(function (a) {
        return '<div class="av-it mm-it ' + (a.l ? 'leido' : 'amarillo') + '" data-mmid="' + a.id + '" style="cursor:pointer;' + (a.l ? '' : 'border-left-color:#22c55e;background:#f0fdf4;box-shadow:0 0 0 2px #bbf7d0') + '"><div class="ic">' + esc(a.ic || '🔔') + '</div><div class="tx"><b>' + (a.l ? '' : '<span style="background:#22c55e;color:#fff;border-radius:999px;padding:1px 7px;font-size:11px;margin-right:6px;vertical-align:middle">NUEVO</span>') + esc(a.t) + '</b><small>' + esc(a.x || '') + ' · ' + cuando(a.ts) + '</small><div class="ac">' + (a.a ? '<button class="btn sm" data-mmir>Ver</button>' : '') + (a.l ? '' : '<button class="btn ghost sm" data-mmle>✓ Leído</button>') + '</div></div></div>';
      }).join('') : (VER_MIOS ? '<div class="av-vac"><b>✅</b>No hay notificaciones nuevas.</div>' : '');
    if (!mi) { mi = document.createElement('div'); mi.id = 'mm_avnv'; var fila = (document.getElementById('av_lei') || {}).closest ? document.getElementById('av_lei').closest('.row') : null; var ref = fila || ch; if (ref && ref.parentNode) ref.parentNode.insertBefore(mi, ref.nextSibling); else box.appendChild(mi); }
    if (mi.__h !== html) { mi.__h = html; mi.innerHTML = html; }
    var tl = mi.querySelector('[data-mmtl]'); if (tl) tl.onclick = function (ev) { ev.stopPropagation(); guardar(leer().map(function (a) { a.l = 1; return a; })); marca(); enCentro(); };
    mi.querySelectorAll('[data-mmid]').forEach(function (d) {
      var id = d.getAttribute('data-mmid');
      var marcarLeido = function () { var L2 = leer(), a = L2.find(function (x) { return x.id === id; }); if (a) { a.l = 1; guardar(L2); marca(); } return a; };
      var le = d.querySelector('[data-mmle]'); if (le) le.onclick = function (ev) { ev.stopPropagation(); marcarLeido(); enCentro(); };
      d.onclick = function () { var a = marcarLeido(); if (a && a.a) ir(a.a); else enCentro(); };
    });
  }
  var pc = null; new MutationObserver(function (ms) {
    if (ms.every(function (m) { return m.target && m.target.closest && m.target.closest('#mm_avnv'); })) return;
    clearTimeout(pc); pc = setTimeout(function () { try { enCentro(); } catch (x) { } }, 60);
  }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('change', function (ev) { if (ev.target && ev.target.id === 'av_lei') setTimeout(enCentro, 80); });
  // sin ventanas emergentes del centro de avisos: suenan y quedan en la pestaña
  (function () { var st = document.createElement('style'); st.textContent = '.av-pop{display:none!important}'; document.head.appendChild(st); })();
  // número de no leídos en el botón de la pestaña
  function marca() {
    var n = sinLeer(), txt = n ? (n > 99 ? '99+' : String(n)) : '';
    document.querySelectorAll('.tabs button').forEach(function (b) {
      if (String(b.textContent).indexOf(TAV) !== 0) return;
      var s = b.querySelector('b.av-n');
      if (!txt) { if (s) s.remove(); return; }
      if (!s) { s = document.createElement('b'); s.className = 'av-n'; s.style.cssText = 'display:inline-block;min-width:18px;padding:0 5px;margin-left:5px;border-radius:999px;background:#ef4444;color:#fff;font:700 11px/18px system-ui;text-align:center'; b.appendChild(s); }
      if (s.textContent !== txt) s.textContent = txt;
    });
  }
  var pend = null; new MutationObserver(function () { clearTimeout(pend); pend = setTimeout(marca, 150); }).observe(document.documentElement, { childList: true, subtree: true });

  (function tab() {
    if (typeof TABS === 'undefined' || typeof tabLoad !== 'function') return setTimeout(tab, 500);
    try { Object.keys(TABS).forEach(function (r) { if (r !== 'cliente' && Array.isArray(TABS[r]) && TABS[r].indexOf(TAV) < 0) TABS[r].splice(1, 0, TAV); }); } catch (e) { }
    var _tl = tabLoad;
    tabLoad = function (t) { if (t === TAV) { S.tab = t; return vista(); } return _tl.apply(this, arguments); };
  })();
})();
