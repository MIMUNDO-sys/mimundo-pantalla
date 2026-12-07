/* =====================================================================
   🧪 Desarrollo (creador): qué herramientas ve cada tienda y qué ven los clientes.
   - Aplica lo configurado: oculta en el panel y en el menú de clientes lo que no corresponde.
   - Agrega la pestaña «🧪 Desarrollo» al panel del creador.
   ===================================================================== */
(function () {
  if (window.__mmDev) return; window.__mmDev = 1;
  var TDEV = '🧪 Desarrollo';
  var SIEMPRE = /^(inicio|tienda|panel|salir|ingresar|vista|desarrollo|creador|mi cuenta|carrito.*|soy due[nñ]o de tienda)$/;
  function limpio(t) { return String(t || '').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}⭐⬆↔-↪⏏⏩-⏺▪-◾]/gu, '').replace(/\s+/g, ' ').trim(); }
  function clave(t) { return limpio(t).replace(/[\d()]+$/, '').trim().toLowerCase().slice(0, 64); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function esCreador() { try { return S && S.user && S.user.Rol === 'admin' && S.token && String(S.token).indexOf('~') < 0; } catch (e) { return false; } }
  window.mmClave = clave;

  // ---------------- aplicar lo configurado ----------------
  var VIS = { tok: null, d: null, pub: {}, p: null };
  function visLogueado() {
    if (!(typeof S !== "undefined" && S) || !S.token) return Promise.resolve(null);
    if (VIS.tok === S.token && VIS.d) return Promise.resolve(VIS.d);
    if (VIS.tok === S.token && VIS.p) return VIS.p;
    if (VIS.tok !== S.token) { VIS.d = null; try { var c = JSON.parse(localStorage.getItem('mm_devvis') || 'null'); if (c && c.tok === S.token && c.d) VIS.d = c.d; } catch (e) { } }
    VIS.tok = S.token;
    var tokAhora = S.token;
    VIS.p = api('devVisible', S.token).then(function (d) { if (VIS.tok !== tokAhora) return d; VIS.d = d; try { localStorage.setItem('mm_devvis', JSON.stringify({ tok: tokAhora, d: d })); } catch (e) { } aplicarPanel(); return d; }).catch(function () { VIS.p = null; return VIS.d; });
    return VIS.d ? Promise.resolve(VIS.d) : VIS.p;
  }
  function visPublico(cod) {
    cod = cod || '';
    if (VIS.pub[cod]) return Promise.resolve(VIS.pub[cod]);
    return api('devVisiblePub', cod).then(function (d) { VIS.pub[cod] = d; return d; }).catch(function () { return null; });
  }
  function oculta(g, k) {
    if (!g || g.todas || SIEMPRE.test(k)) return false;
    if (g.ocultas.indexOf(k) >= 0) return true;
    return false;
  }
  window.mmDevOculta = function (k) {   // lo usa el menú lateral
    var d = VIS.d; if (!d || !d.panel || d.panel.todas || SIEMPRE.test(k)) return false;
    if (d.panel.ocultas.indexOf(k) >= 0) return true;
    return d.nuevasOcultas && d.panel.conocidas.indexOf(k) < 0;   // herramienta nueva: oculta hasta que el creador la habilite
  };
  function aplicarPanel() {
    var tabs = document.querySelector('#app .tabs'); if (!tabs || !VIS.d) return;
    var hay = false;
    tabs.querySelectorAll('button').forEach(function (b) {
      var k = clave(b.textContent), o = window.mmDevOculta(k);
      if (o) { if (b.style.display !== 'none') { b.style.display = 'none'; b.setAttribute('data-dev-oculta', '1'); hay = true; } }
      else if (b.getAttribute('data-dev-oculta')) { b.style.display = ''; b.removeAttribute('data-dev-oculta'); }
      if (o && b.classList.contains('on') && (typeof S !== "undefined" && S) && S.user && S.user.Rol === 'admin' && typeof dbIr === 'function' && typeof TINI !== 'undefined' && S.tab !== TINI) setTimeout(function () { dbIr(TINI); }, 0);
    });
    if (hay && typeof window.mmMenuArmar === 'function') window.mmMenuArmar();
    try {
      document.querySelectorAll('#pb [onclick*="dbIr("]').forEach(function (el) {
        var m = String(el.getAttribute('onclick')).match(/dbIr\(\s*'([^']+)'/), t = m && m[1];
        if (!t && /dbTab\(\s*'des'/.test(el.getAttribute('onclick'))) t = 'desempeño';
        if (t && window.mmDevOculta(clave(t))) el.style.display = 'none';
      });
    } catch (e) { }
  }
  function aplicarNav(d) {
    var nav = document.getElementById('nav'); if (!nav || !d || !d.cliente) return;
    nav.querySelectorAll('button,a').forEach(function (b) {
      var k = clave(b.textContent), o = oculta(d.cliente, k);
      if (o) { if (b.style.display !== 'none') { b.style.display = 'none'; b.setAttribute('data-dev-oculta', '1'); } }
      else if (b.getAttribute('data-dev-oculta')) { b.style.display = ''; b.removeAttribute('data-dev-oculta'); }
    });
  }
  var pend = null;
  function aplicar() {
    clearTimeout(pend);
    pend = setTimeout(function () {
      if (!(typeof S !== "undefined" && S)) return;
      var logueadoPanel = S.user && S.user.Rol !== 'cliente' && S.token;
      if (logueadoPanel) visLogueado().then(function (d) { if (!d) return; aplicarPanel(); aplicarNav(d); });
      else visPublico(S.tc || '').then(function (d) { if (d) aplicarNav(d); });
    }, 60);
  }
  new MutationObserver(function (m) {
    for (var i = 0; i < m.length; i++) { var t = m[i].target; if (t && (t.id === 'nav' || t.id === 'app' || (t.classList && t.classList.contains('tabs')))) { aplicar(); return; } }
  }).observe(document.documentElement, { childList: true, subtree: true });
  window.mmDevRecargar = function () { VIS.d = null; VIS.p = null; VIS.tok = null; VIS.pub = {}; aplicar(); };

  // ---------------- pestaña del creador ----------------
  (function instalar() {
    if (typeof TABS === 'undefined' || typeof tabLoad !== 'function') return setTimeout(instalar, 500);
    var _tl = tabLoad;
    tabLoad = function (t) { if (t === TDEV) return devVista(); return _tl.apply(this, arguments); };
    var _p = panel;
    panel = function () {
      try { if (esCreador() && TABS.admin.indexOf(TDEV) < 0) TABS.admin.push(TDEV); if (!esCreador() && TABS.admin.indexOf(TDEV) >= 0) TABS.admin.splice(TABS.admin.indexOf(TDEV), 1); } catch (e) { }
      // la pestaña abierta no puede ser una oculta
      try { if (S.user && S.user.Rol !== 'cliente' && S.tab && window.mmDevOculta(clave(S.tab))) { var L0 = (TABS[S.user.Rol] || []).filter(function (t) { return !window.mmDevOculta(clave(t)); }); S.tab = (typeof TINI !== 'undefined' && L0.indexOf(TINI) >= 0) ? TINI : (L0[0] || S.tab); } } catch (e) { }
      return _p.apply(this, arguments);
    };
    var _tl2 = tabLoad;
    tabLoad = function (t) {
      try { if (S.user && S.user.Rol !== 'cliente' && window.mmDevOculta(clave(t))) { if (typeof toast === 'function') toast('Esa sección no está habilitada para tu tienda.', 1); var L1 = (TABS[S.user.Rol] || []).filter(function (x) { return !window.mmDevOculta(clave(x)); }); var dest = (typeof TINI !== 'undefined' && L1.indexOf(TINI) >= 0) ? TINI : L1[0]; if (dest && dest !== t) { S.tab = dest; return panel(); } return; } } catch (e) { }
      return _tl2.apply(this, arguments);
    };
    if (typeof dbIr === 'function') { var _db = dbIr; dbIr = function (t) { try { if (window.mmDevOculta(clave(t))) return toast('Esa sección no está habilitada para tu tienda.', 1); } catch (e) { } return _db.apply(this, arguments); }; }
  })();

  var D = null, TAB = 'panel';
  function herramientasDelPanel() {
    var L = {};
    document.querySelectorAll('#app .tabs button').forEach(function (b) { var k = clave(b.textContent); if (k && !SIEMPRE.test(k)) L[k] = limpio(b.textContent).replace(/\d+$/, '').trim(); });
    return L;
  }
  function itemsDelCliente() {
    var L = {};
    document.querySelectorAll('#nav button, #nav a').forEach(function (b) { var k = clave(b.textContent); if (k && !SIEMPRE.test(k) && k.length > 1) L[k] = limpio(b.textContent); });
    return L;
  }
  function devVista() {
    var b = document.getElementById('pb'); b.innerHTML = '<p class="mut">Cargando…</p>';
    call('devCfg', S.token).then(function (r) {
      var cfg = r.cfg || {}, nuevo = !cfg.init;
      D = { cfg: { panel: Object.assign({}, cfg.panel || {}), cliente: Object.assign({}, cfg.cliente || {}), tiendas: JSON.parse(JSON.stringify(cfg.tiendas || {})) }, tiendas: r.tiendas || [], log: r.log || {}, init: !!cfg.init, cambios: false };
      // suma lo que hoy existe en el sistema (lo que ya estaba al activar: «lista»; lo nuevo después: «prueba»)
      var hp = herramientasDelPanel(), hc = itemsDelCliente();
      Object.keys(hp).forEach(function (k) { if (!D.cfg.panel[k]) { D.cfg.panel[k] = { n: hp[k], e: nuevo ? 'listo' : 'prueba' }; if (!nuevo) D.cambios = true; } });
      Object.keys(hc).forEach(function (k) { if (!D.cfg.cliente[k]) { D.cfg.cliente[k] = { n: hc[k], e: 'listo' }; if (!nuevo) D.cambios = true; } });
      if (nuevo) D.cambios = true;
      pintar();
    }).catch(function (e) { b.innerHTML = '<div class="ped">' + esc(e.message) + '</div>'; });
  }
  var EST = { listo: ['✅', 'Lista', '#16a34a'], prueba: ['🧪', 'En prueba', '#d97706'], off: ['⛔', 'Apagada', '#dc2626'] };
  function pref() { return TAB === 'panel' ? 'p:' : 'c:'; }
  function excepciones(k) { var p = pref() + k, mo = 0, oc = 0; Object.keys(D.cfg.tiendas).forEach(function (id) { var t = D.cfg.tiendas[id]; if ((t.mostrar || []).indexOf(p) >= 0) mo++; if ((t.ocultar || []).indexOf(p) >= 0) oc++; }); return { mo: mo, oc: oc }; }
  function pintar() {
    var b = document.getElementById('pb'); if (!b || !D) return;
    var G = D.cfg[TAB] || {}, keys = Object.keys(G).sort(function (a, c) { return G[a].n.localeCompare(G[c].n); });
    var nT = D.tiendas.filter(function (t) { return !t.principal; }).length;
    var st = '<style>.dv-t{width:100%;border-collapse:collapse}.dv-t td{padding:8px 6px;border-top:1px solid var(--line,#e2e8f0);vertical-align:middle}.dv-seg{display:inline-flex;border:1px solid var(--line,#e2e8f0);border-radius:10px;overflow:hidden}.dv-seg button{border:0;background:#fff;padding:6px 9px;font:inherit;font-size:13px;cursor:pointer;white-space:nowrap}.dv-seg button.on{color:#fff;font-weight:800}.dv-ex{font-size:12px;color:var(--mut,#64748b)}.dv-tabs{display:flex;gap:6px;margin:0 0 10px;flex-wrap:wrap}.dv-tabs button{border:1px solid var(--line,#e2e8f0);background:#fff;border-radius:999px;padding:8px 14px;font:inherit;font-weight:700;cursor:pointer}.dv-tabs button.on{background:var(--navy,#12263F);color:#fff}.dv-bar{position:sticky;bottom:8px;display:flex;gap:8px;align-items:center;justify-content:flex-end;background:#fff;border:1px solid var(--line,#e2e8f0);border-radius:14px;padding:8px 10px;box-shadow:0 4px 18px rgba(0,0,0,.12);margin-top:10px}@media(max-width:640px){.dv-t td:nth-child(3){display:none}.dv-seg button span{display:none}}</style>';
    var h = st + '<div class="ped"><h3 style="margin:0 0 4px;color:var(--navy)">🧪 Desarrollo: qué ve cada tienda</h3>' +
      '<p class="mut" style="margin:0 0 8px">Elegí el estado de cada herramienta. <b>✅ Lista</b>: la ven todas las tiendas. <b>🧪 En prueba</b>: solo las tiendas piloto que marques. <b>⛔ Apagada</b>: no la ve nadie (salvo las que marques). Tu tienda principal ve todo siempre para que puedas probar. Las herramientas nuevas que aparezcan en el sistema entran como <b>🧪 En prueba</b> hasta que las habilites.</p>' +
      (D.init ? '' : '<p style="background:#fef3c7;border-radius:10px;padding:8px 10px;margin:0 0 8px">Es la primera vez: dejé todas las herramientas de hoy como <b>✅ Lista</b> para que nadie pierda nada. Tocá <b>💾 Guardar</b> para activar el control.</p>') +
      '<div class="dv-tabs"><button data-tb="panel" class="' + (TAB === 'panel' ? 'on' : '') + '">🧭 Panel de las tiendas</button><button data-tb="cliente" class="' + (TAB === 'cliente' ? 'on' : '') + '">🛍️ Menú de los clientes</button><button data-tb="tienda" class="' + (TAB === 'tienda' ? 'on' : '') + '">🏪 Ver por tienda</button></div>';
    if (TAB === 'tienda') h += porTienda();
    else h += '<table class="dv-t">' + keys.map(function (k) {
      var x = G[k], ex = excepciones(k), e = x.e || 'listo';
      return '<tr><td><b>' + esc(x.n) + '</b></td><td><div class="dv-seg" data-k="' + esc(k) + '">' + ['listo', 'prueba', 'off'].map(function (v) { return '<button data-e="' + v + '" class="' + (e === v ? 'on' : '') + '" style="' + (e === v ? 'background:' + EST[v][2] : '') + '">' + EST[v][0] + '<span> ' + EST[v][1] + '</span></button>'; }).join('') + '</div></td>' +
        '<td class="dv-ex">' + (e === 'listo' ? (ex.oc ? '🙈 Oculta en ' + ex.oc + ' tienda' + (ex.oc === 1 ? '' : 's') : 'Todas las tiendas') : (ex.mo ? '👁️ Visible en ' + ex.mo + ' tienda' + (ex.mo === 1 ? '' : 's') : 'Ninguna tienda')) + '</td>' +
        '<td style="text-align:right"><button class="btn ghost sm" data-ti="' + esc(k) + '">🏪 Tiendas</button></td></tr>';
    }).join('') + '</table>' + (TAB === 'panel' ? '<p class="mut" style="font-size:12px;margin:8px 0 0">' + nT + ' tiendas además de la tuya. Lo que ocultes acá desaparece del menú del dueño y de su personal.</p>' : '<p class="mut" style="font-size:12px;margin:8px 0 0">Ocultar acá saca el botón del menú de arriba para los clientes y visitantes.</p>');
    h += '<div class="dv-bar"><span class="mut" style="flex:1;font-size:13px">' + (D.cambios ? '⚠️ Tenés cambios sin guardar' : '✔ Todo guardado') + '</span><button class="btn" data-g>💾 Guardar</button></div></div>';
    b.innerHTML = h;
    b.querySelectorAll('[data-tb]').forEach(function (x) { x.onclick = function () { TAB = x.getAttribute('data-tb'); pintar(); }; });
    b.querySelectorAll('.dv-seg button').forEach(function (x) { x.onclick = function () { var k = x.parentNode.getAttribute('data-k'); D.cfg[TAB][k].e = x.getAttribute('data-e'); cambio(); pintar(); }; });
    b.querySelectorAll('[data-ti]').forEach(function (x) { x.onclick = function () { elegirTiendas(x.getAttribute('data-ti')); }; });
    b.querySelector('[data-g]').onclick = function () { guardar(false); };
    if (TAB === 'tienda') enlazarTienda(b);
  }
  function lista(id, campo) { var t = D.cfg.tiendas[id] || (D.cfg.tiendas[id] = { mostrar: [], ocultar: [] }); t.mostrar = t.mostrar || []; t.ocultar = t.ocultar || []; return t[campo]; }
  function otras() { return D.tiendas.filter(function (t) { return !t.principal; }); }
  function normalizar(grupo, k) {
    var x = D.cfg[grupo][k]; if (!x) return; var e = x.e || 'listo', campo = e === 'listo' ? 'ocultar' : 'mostrar', p = (grupo === 'panel' ? 'p:' : 'c:') + k, L = otras();
    if (!L.length || !L.every(function (t) { var tt = D.cfg.tiendas[t.id]; return tt && (tt[campo] || []).indexOf(p) >= 0; })) return;
    x.e = e === 'listo' ? 'off' : 'listo';
    Object.keys(D.cfg.tiendas).forEach(function (id) { var tt = D.cfg.tiendas[id];['mostrar', 'ocultar'].forEach(function (c) { var a = tt[c] || [], i = a.indexOf(p); if (i >= 0) a.splice(i, 1); }); });
  }
  function poner(id, campo, p, v) { var a = lista(id, campo), i = a.indexOf(p); if (v && i < 0) a.push(p); if (!v && i >= 0) a.splice(i, 1); }
  function elegirTiendas(k) {
    var G = D.cfg[TAB], x = G[k], e = x.e || 'listo', p = pref() + k, grupo = TAB;
    var L = otras();
    modal('<h2>🏪 ' + esc(x.n) + '</h2><p class="mut">Tildá las tiendas que <b>pueden ver</b> esta herramienta. Las que dejes sin tildar no la ven. (Tu tienda principal la ve siempre.)</p>' +
      '<div style="max-height:50vh;overflow:auto">' + (L.length ? L.map(function (t) { return '<label style="display:flex;gap:8px;align-items:center;padding:7px 4px;border-bottom:1px solid var(--line,#e2e8f0)"><input type="checkbox" style="width:auto" data-id="' + esc(t.id) + '"' + (visibleEn(t.id, grupo, k) ? ' checked' : '') + '> <b>' + esc(t.nombre) + '</b> <span class="mut" style="font-size:12px">' + esc(t.codigo) + '</span></label>'; }).join('') : '<p class="mut">Todavía no hay otras tiendas.</p>') + '</div>' +
      '<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:6px"><button class="btn ghost sm" id="dv_all">☑️ Tildar todas</button><button class="btn ghost sm" id="dv_none">⬜ Destildar todas</button><button class="btn" id="dv_ok" style="margin-left:auto">Listo</button></div>');
    var marcar = function (v) { document.querySelectorAll('[data-id]').forEach(function (c) { c.checked = v; }); };
    document.getElementById('dv_all').onclick = function () { marcar(true); };
    document.getElementById('dv_none').onclick = function () { marcar(false); };
    document.getElementById('dv_ok').onclick = function () {
      var ver = {}, n = 0; document.querySelectorAll('[data-id]').forEach(function (c) { ver[c.getAttribute('data-id')] = c.checked; if (c.checked) n++; });
      // limpiar excepciones de esta herramienta y volver a armarlas según lo tildado
      Object.keys(D.cfg.tiendas).forEach(function (id) { var tt = D.cfg.tiendas[id];['mostrar', 'ocultar'].forEach(function (cp) { var a = tt[cp] || [], i = a.indexOf(p); if (i >= 0) a.splice(i, 1); }); });
      if (n === L.length) x.e = 'listo';
      else if (n === 0) x.e = e === 'listo' ? 'off' : e;
      else if (x.e === 'listo') L.forEach(function (t) { if (!ver[t.id]) poner(t.id, 'ocultar', p, true); });
      else L.forEach(function (t) { if (ver[t.id]) poner(t.id, 'mostrar', p, true); });
      closeM(); cambio(); pintar();
    };
  }
  var TSEL = '';
  function visibleEn(id, grupo, k) {
    if (id === '*') { var L = otras(), n = L.filter(function (t) { return visibleEn(t.id, grupo, k); }).length; return n === L.length ? true : n === 0 ? false : 'mixto'; }
    var x = D.cfg[grupo][k], e = (x && x.e) || 'listo', p = (grupo === 'panel' ? 'p:' : 'c:') + k, t = D.cfg.tiendas[id] || {};
    return e === 'listo' ? (t.ocultar || []).indexOf(p) < 0 : (t.mostrar || []).indexOf(p) >= 0;
  }
  function porTienda() {
    var L = D.tiendas.filter(function (t) { return !t.principal; });
    if (!TSEL && L[0]) TSEL = L[0].id;
    var fila = function (grupo) {
      var G = D.cfg[grupo]; return Object.keys(G).sort(function (a, c) { return G[a].n.localeCompare(G[c].n); }).map(function (k) {
        var v = visibleEn(TSEL, grupo, k), e = G[k].e || 'listo';
        return '<label style="display:flex;gap:8px;align-items:center;padding:7px 4px;border-bottom:1px solid var(--line,#e2e8f0)"><input type="checkbox" style="width:auto" data-v="' + grupo + '|' + esc(k) + '"' + (v === true ? ' checked' : '') + (v === 'mixto' ? ' data-mixto="1"' : '') + '> ' + esc(G[k].n) + (v === 'mixto' ? ' <span class="mut" style="font-size:12px">(en algunas)</span>' : '') + ' <span class="mut" style="font-size:12px;margin-left:auto">' + EST[e][0] + ' ' + EST[e][1] + '</span></label>';
      }).join('');
    };
    return L.length ? '<div class="fld"><label>Tienda</label><select id="dv_ts"><option value="*"' + (TSEL === '*' ? ' selected' : '') + '>🌐 Todas las tiendas (' + L.length + ')</option>' + L.map(function (t) { return '<option value="' + esc(t.id) + '"' + (t.id === TSEL ? ' selected' : '') + '>' + esc(t.nombre) + '</option>'; }).join('') + '</select></div>' +
      estadoConexion(L) +
      (TSEL === '*' ? '<p class="mut" style="margin:0 0 6px">Tildado = <b>todas</b> las tiendas lo ven. Lo que cambies acá se aplica a todas a la vez.</p><div class="row" style="gap:6px;margin-bottom:6px;flex-wrap:wrap"><button class="btn ghost sm" data-todo="1">☑️ Mostrar todo en todas</button><button class="btn ghost sm" data-todo="0">⬜ Ocultar todo en todas</button></div>' : '<p class="mut" style="margin:0 0 6px">Tildado = esa tienda lo ve. Lo que cambies acá queda como excepción solo para esta tienda.</p>') +
      '<div class="row" style="align-items:flex-start;gap:12px;flex-wrap:wrap"><div style="flex:1;min-width:260px"><h4 style="margin:6px 0">🧭 Panel</h4>' + fila('panel') + '</div><div style="flex:1;min-width:260px"><h4 style="margin:6px 0">🛍️ Menú de los clientes</h4>' + fila('cliente') + '</div></div>' : '<p class="mut">Todavía no hay otras tiendas.</p>';
  }
  function hace(ts) { var m = Math.round((Date.now() - ts) / 60000); return m < 1 ? 'recién' : m < 60 ? 'hace ' + m + ' min' : 'hace ' + Math.round(m / 60) + ' h'; }
  function lineaLog(t) {
    var g = (D.log || {})[t.id];
    if (!g) return '<span class="mut">sin conexiones en las últimas horas</span>';
    if (g.e) return '<span style="color:#b91c1c">⚠️ ' + hace(g.ts) + ': no pudo leer la configuración (' + esc(g.e) + ')</span>';
    return '<span style="color:#166534">✔ ' + hace(g.ts) + ': ' + (g.n < 0 ? 've todo' : 'se le ocultaron ' + g.n + ' herramientas') + '</span>';
  }
  function estadoConexion(L) {
    if (TSEL === '*') return '<details style="margin:0 0 8px"><summary class="mut">📡 Qué recibió cada tienda la última vez que abrió su panel</summary>' + L.map(function (t) { return '<div style="font-size:13px;padding:3px 0"><b>' + esc(t.nombre) + '</b> · ' + lineaLog(t) + '</div>'; }).join('') + '</details>';
    var t = L.find(function (x) { return x.id === TSEL; }); return t ? '<p style="font-size:13px;margin:0 0 6px">📡 Último ingreso al panel: ' + lineaLog(t) + '</p>' : '';
  }
  function enlazarTienda(b) {
    var s = document.getElementById('dv_ts'); if (s) s.onchange = function () { TSEL = s.value; pintar(); };
    var aplicarUna = function (grupo, k, ver) {
      var x = D.cfg[grupo][k], p = (grupo === 'panel' ? 'p:' : 'c:') + k;
      if (TSEL === '*') {   // a todas: queda como estado general y se limpian las excepciones
        x.e = ver ? 'listo' : 'off';
        Object.keys(D.cfg.tiendas).forEach(function (id) { var tt = D.cfg.tiendas[id];['mostrar', 'ocultar'].forEach(function (cp) { var a = tt[cp] || [], i = a.indexOf(p); if (i >= 0) a.splice(i, 1); }); });
      } else {
        if ((x.e || 'listo') === 'listo') poner(TSEL, 'ocultar', p, !ver); else poner(TSEL, 'mostrar', p, ver);
        normalizar(grupo, k);
      }
    };
    b.querySelectorAll('[data-mixto]').forEach(function (c) { c.indeterminate = true; });
    b.querySelectorAll('[data-v]').forEach(function (c) {
      c.onchange = function () {
        var pr = c.getAttribute('data-v').split('|');
        aplicarUna(pr[0], pr[1], c.checked);
        cambio(); if (TSEL === '*') return pintar();
        var bar = b.querySelector('.dv-bar span'); if (bar) bar.textContent = '⚠️ Tenés cambios sin guardar';
      };
    });
    b.querySelectorAll('[data-todo]').forEach(function (bt) {
      bt.onclick = function () {
        var ver = bt.getAttribute('data-todo') === '1';
        if (!ver && !confirm('¿Ocultar TODAS las herramientas en todas las tiendas? Los dueños solo verían Inicio, Mi tienda y lo básico.')) return;
        ['panel', 'cliente'].forEach(function (g) { Object.keys(D.cfg[g]).forEach(function (k) { aplicarUna(g, k, ver); }); });
        cambio(); pintar();
      };
    });
  }
  var AS = null;
  function cambio() {   // se guarda solo, al instante
    D.cambios = true; clearTimeout(AS);
    AS = setTimeout(function () { guardar(true); }, 1200);
    var sp = document.querySelector('#pb .dv-bar span'); if (sp) sp.textContent = '⏳ Guardando…';
  }
  function guardar(auto) {
    clearTimeout(AS);
    var bt = document.querySelector('#pb [data-g]'); if (bt) { bt.disabled = true; bt.textContent = 'Guardando…'; }
    call('devGuardar', S.token, D.cfg).then(function (cfg) {
      D.init = true; D.cambios = false; D.cfg.panel = cfg.panel; D.cfg.cliente = cfg.cliente; D.cfg.tiendas = cfg.tiendas;
      toast(auto ? '✔ Guardado' : '🧪 Guardado ✔ Ya se aplica en todas las tiendas'); window.mmDevRecargar(); if (!document.querySelector('#layer .modal, #layer .overlay')) pintar();
    }).catch(function () { if (bt) { bt.disabled = false; bt.textContent = '💾 Guardar'; } });
  }
})();
