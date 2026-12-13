/* =====================================================================
   🧩 PRODUCTO CONFIGURABLE + 📋 COTIZACIONES
   - Dueño: en el editor de Productos elige "complementos" (del catálogo).
   - Cliente: en la ficha arma su combo, ve el total y pide presupuesto (+ pedido especial).
   - Dueño/vendedor: pestaña "📋 Cotizaciones" para responder con precio.
   ===================================================================== */
(function () {
  if (window.__mmCotiza) return; window.__mmCotiza = 1;
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { try { return (typeof $$ === 'function') ? $$(n) : ('$' + Number(n || 0).toLocaleString('es-AR')); } catch (x) { return '$' + Number(n || 0).toLocaleString('es-AR'); } }
  function imgU(u) { try { return (typeof img === 'function') ? img(u) : u; } catch (x) { return u || ''; } }
  function aviso(m, x) { try { toast(m, x); } catch (y) { alert(m); } }
  function cat() { try { return (S.tienda && S.tienda.productos) || []; } catch (x) { return []; } }
  // modal() de la app no devuelve el elemento; lo tomamos del DOM
  function modalEl(html) { modal(html); return document.querySelector('#layer .modal') || document.querySelector('[role=dialog]'); }
  var RELCACHE = {};
  function css() {
    if (document.getElementById('cot_css')) return; var s = document.createElement('style'); s.id = 'cot_css';
    s.textContent = '#cot_box{margin-top:10px;border-top:1px solid #e2e8f0;padding-top:10px}#cot_box h3{margin:0 0 6px}'
      + '#cot_box .it{display:flex;gap:10px;align-items:center;border:1px solid #e8edf3;border-radius:12px;padding:8px;margin:6px 0}#cot_box .it.base{background:#f0fdf4;border-color:#bbf7d0}#cot_box .it img{width:52px;height:52px;border-radius:8px;object-fit:cover;flex:none}#cot_box .it .nm{flex:1;min-width:0}#cot_box .it .nm small{color:#64748b}#cot_box .it .pr{font-weight:800;white-space:nowrap}#cot_box .it input[type=number]{width:52px;padding:4px;border:1px solid #cbd5e1;border-radius:7px}'
      + '#cot_box .tot{display:flex;justify-content:space-between;align-items:center;background:#12263F;color:#fff;border-radius:12px;padding:10px 14px;margin:8px 0;font-size:16px}#cot_box .tot b{font-size:20px}'
      + '#cot_box .cz{width:100%;background:#FF7A18;color:#fff;border:0;border-radius:12px;padding:12px;font:800 16px system-ui;cursor:pointer}'
      + '.cot-adm .it{border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;margin:8px 0}.cot-adm .pill{display:inline-block;border-radius:999px;padding:1px 8px;font:700 11px system-ui;margin-left:6px}.cot-pe{background:#fef3c7;color:#92400e}.cot-re{background:#dcfce7;color:#166534}.cot-ce{background:#e2e8f0;color:#334155}.cot-rx{background:#fee2e2;color:#b91c1c}'
      + '.cot-rel{border-top:1px solid #e2e8f0;margin-top:10px;padding-top:8px}'
      + '#dest_sec .dest-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}'
      + '.dest-c{border:1px solid #e8edf3;border-radius:14px;overflow:hidden;background:#fff;display:flex;flex-direction:column}'
      + '.dest-img{height:130px;background:#f1f5f9 center/cover no-repeat}'
      + '.dest-vbtn{display:inline-flex;align-items:center;gap:4px;align-self:flex-start;margin:6px 8px 0;padding:3px 9px;border:1px solid #cbd5e1;background:#fff;color:#12263F;border-radius:999px;font:700 11px system-ui;cursor:pointer;line-height:1.4}'
      + '.dest-vbtn:hover{background:#f1f5f9}'
      + '.vv-ov{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.93);display:flex;flex-direction:column}'
      + '.vv-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;color:#fff;flex:none}'
      + '.vv-ti{font:800 16px system-ui;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
      + '.vv-x{width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:18px;cursor:pointer;flex:none}'
      + '.vv-stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 8px 14px}'
      + '.vv-stage iframe,.vv-stage video{width:100%;height:100%;max-width:1000px;border:0;border-radius:10px;background:#000;object-fit:contain}'
      + '.dest-qty{display:flex;align-items:center;gap:6px;margin-top:6px}'
      + '.dest-qty button{width:30px;height:30px;border:1px solid #cbd5e1;background:#fff;border-radius:8px;font:800 16px system-ui;line-height:1;cursor:pointer;color:#12263F}'
      + '.dest-qty input{width:42px;height:30px;text-align:center;border:1px solid #cbd5e1;border-radius:8px;font:800 14px system-ui}'
      + '.dest-b{padding:8px;display:flex;flex-direction:column;gap:2px;flex:1}'
      + '.dest-n{font-weight:700;font-size:14px;line-height:1.15;max-height:2.3em;overflow:hidden}'
      + '.dest-t{font-size:12px}.dest-row{display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:6px}'
      + '.dest-add{background:#FF7A18;color:#fff;border:0;border-radius:9px;padding:6px 10px;font:700 13px system-ui;cursor:pointer}'
      + '#dir_box.dir-compact h2{font-size:19px;margin-bottom:6px}'
      + '#dir_box.dir-compact img{width:40px!important;height:40px!important}'
      + '#dir_box.dir-compact [class*=card]{padding:8px 10px!important;border-radius:12px!important}'
      + '#dir_box.dir-compact [class*=grid],#dir_box.dir-compact [class*=row]{gap:8px!important}'
      + '#dir_box.dir-compact button,#dir_box.dir-compact a{font-size:13px!important}'
      // Ficha de producto: priorizar imagen y video (grandes), controles chicos
      + '#layer .modal video,#layer .modal iframe,#layer .modal img.ficha-media,#layer .modal #ficha_img_extra{width:100%!important;max-width:100%!important;border-radius:14px;display:block;margin:8px 0;background:#000}'
      + '#layer .modal video,#layer .modal #ficha_img_extra{min-height:300px;max-height:62vh;object-fit:contain}'
      + '#layer .modal iframe{min-height:320px;height:52vh;border:0}'
      + '#layer .modal video::-webkit-media-controls-panel{transform:scale(.82);transform-origin:left bottom}'
      + '.ficha-cart{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:10px 0 4px;padding:10px;border:1px solid #e8edf3;border-radius:14px;background:#f8fafc}'
      + '.ficha-qty{display:flex;align-items:center;gap:8px;font:700 14px system-ui;color:#334155}'
      + '.ficha-qty button{width:38px;height:38px;border:1px solid #cbd5e1;background:#fff;border-radius:10px;font:800 20px system-ui;line-height:1;cursor:pointer;color:#12263F}'
      + '.ficha-qty input{width:54px;height:38px;text-align:center;border:1px solid #cbd5e1;border-radius:10px;font:800 16px system-ui}'
      + '.ficha-add{flex:1;min-width:180px;background:#FF7A18;color:#fff;border:0;border-radius:12px;padding:12px;font:800 16px system-ui;cursor:pointer}';
    document.head.appendChild(s);
  }
  css();

  // blobB64 vive dentro de un módulo (IIFE) y la subida de videos up() está en el código principal, afuera.
  // La exponemos como global para que up() la encuentre (replica la lógica original: base64 sin el prefijo data:).
  try { if (typeof window.blobB64 !== 'function') { window.blobB64 = function (b) { return new Promise(function (ok, ko) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1]); }; r.onerror = ko; r.readAsDataURL(b); }); }; } } catch (e) { }

  // ===================== SALIR: refresco limpio =====================
  // Al salir, además de limpiar la sesión, recargamos a la portada para que no queden datos viejos en pantalla.
  if (typeof logout === 'function') {
    var _logout = logout;
    logout = function () {
      try { _logout.apply(this, arguments); } catch (e) { }
      try { sessionStorage.clear(); } catch (e) { }
      try { location.replace(location.pathname); } catch (e) { try { location.reload(); } catch (x) { } }
    };
  }

  // ===================== CLIENTE: complementos al agregar al carrito =====================
  // Al agregar un producto que tiene complementos, ofrecer sumarlos al carrito (incluir o no cada uno).
  var _crossOn = false;
  if (typeof addCart === 'function') {
    var _addCart = addCart;
    addCart = function (id) {
      var r = _addCart.apply(this, arguments);
      if (!_crossOn) { try { crossSell(id); } catch (e) { } }
      return r;
    };
  }
  function crossSell(id) {
    var p = cat().find(function (x) { return x.ID == id; }); if (!p) return;
    function abrir(rels) {
      var comps = (rels || []).map(function (r) { var rid = (r && typeof r === 'object') ? r.id : r; return cat().find(function (x) { return x.ID == rid; }); }).filter(Boolean);
      if (!comps.length) return;
      var m = modalEl('<h2 style="margin:0 0 4px">🧩 ¿Sumás complementos?</h2><p class="mut" style="margin:0 0 8px">Agregaste <b>' + e(p.Nombre) + '</b>. Podés sumar también estos productos que se ofrecen con él:</p>' +
        '<div style="max-height:320px;overflow:auto">' + comps.map(function (c) {
          return '<label style="display:flex;gap:8px;align-items:center;border:1px solid #e8edf3;border-radius:10px;padding:8px;margin:6px 0;cursor:pointer"><input type="checkbox" data-cx="' + e(c.ID) + '">' + (c.Imagen ? '<img src="' + e(imgU(c.Imagen)) + '" style="width:44px;height:44px;border-radius:8px;object-fit:cover">' : '') + '<span style="flex:1"><b>' + e(c.Nombre) + '</b></span><b>' + money(precio(c)) + '</b></label>';
        }).join('') + '</div>' +
        '<div class="row" style="display:flex;gap:8px;margin-top:8px"><button class="btn" id="cx_ok">Agregar seleccionados</button><button class="btn ghost" onclick="closeM()">No, gracias</button></div>');
      m.querySelector('#cx_ok').onclick = function () {
        var ids = []; m.querySelectorAll('[data-cx]:checked').forEach(function (c) { ids.push(c.getAttribute('data-cx')); });
        _crossOn = true; ids.forEach(function (cid) { try { _addCart(cid); } catch (e) { } }); _crossOn = false;
        try { closeM(); } catch (e) { } if (ids.length) aviso(ids.length + ' complemento(s) agregados al carrito ✔');
      };
    }
    if (RELCACHE[id] !== undefined) abrir(RELCACHE[id]);
    else api('cotizRel', id).then(function (rels) { RELCACHE[id] = rels || []; abrir(RELCACHE[id]); }).catch(function () { });
  }

  // ===================== CLIENTE: configurador en la ficha =====================
  if (typeof detalle === 'function') {
    var _det = detalle;
    detalle = async function (id) { await _det.apply(this, arguments); try { fichaMejoras(id); } catch (x) { } try { await configurador(id); } catch (x) { } };
  }
  // Mejoras de la ficha: media grande (imagen + video juntos) y cantidad con +/- + agregar al carrito
  function fichaMejoras(id) {
    var p = cat().find(function (x) { return x.ID == id; }); if (!p) return;
    var m = document.querySelector('#layer .modal'); if (!m || m.querySelector('#ficha_cart')) return;
    // si hay video Y imagen, mostrar también la imagen (la app muestra solo uno)
    try {
      if (p.Video && p.Imagen && !m.querySelector('#ficha_img_extra')) {
        var med = m.querySelector('video, iframe');
        if (med) { var im = document.createElement('img'); im.id = 'ficha_img_extra'; im.src = imgU(p.Imagen); im.className = 'ficha-media'; (med.parentNode).insertBefore(im, med.nextSibling); }
      }
    } catch (x) { }
    // cantidad + agregar al carrito (debajo de la media)
    var box = document.createElement('div'); box.id = 'ficha_cart'; box.className = 'ficha-cart';
    box.innerHTML = '<div class="ficha-qty"><span>Cantidad</span><button type="button" data-qm>−</button><input data-q value="1" inputmode="numeric"><button type="button" data-qp>+</button></div>' +
      '<button type="button" class="ficha-add" data-add>🛒 Agregar al carrito</button>';
    // insertar después de la media (video/img) o después del título
    var ref = m.querySelector('#ficha_img_extra') || m.querySelector('video, iframe') || m.querySelector('img') || m.querySelector('h2');
    if (ref && ref.parentNode) ref.parentNode.insertBefore(box, ref.nextSibling); else m.insertBefore(box, m.firstChild);
    var inp = box.querySelector('[data-q]');
    function getQ() { var n = parseInt(inp.value, 10); return (isFinite(n) && n > 0) ? n : 1; }
    function setQ(n) { inp.value = Math.max(1, Math.min(999, n)); }
    box.querySelector('[data-qm]').onclick = function () { setQ(getQ() - 1); };
    box.querySelector('[data-qp]').onclick = function () { setQ(getQ() + 1); };
    inp.oninput = function () { inp.value = inp.value.replace(/\D/g, '').slice(0, 3); };
    inp.onblur = function () { setQ(getQ()); };
    box.querySelector('[data-add]').onclick = function () {
      var q = getQ();
      try { _crossOn = true; for (var i = 0; i < q; i++) { _addCart(id); } _crossOn = false; } catch (e) { _crossOn = false; }
      try { if (typeof nav === 'function') nav(); } catch (e) { }
      aviso(q + ' × ' + p.Nombre + ' agregado' + (q > 1 ? 's' : '') + ' al carrito ✔');
      try { crossSell(id); } catch (e) { }
    };
  }

  async function configurador(id) {
    var p = cat().find(function (x) { return x.ID == id; }); if (!p) return;
    var m = document.querySelector('#layer .modal'); if (!m || m.querySelector('#cot_box')) return;
    var rels = RELCACHE[id];
    if (rels === undefined) { try { rels = await api('cotizRel', id); } catch (x) { rels = []; } RELCACHE[id] = rels || []; rels = RELCACHE[id]; }
    var comps = (rels || []).map(function (r) {
      var rid = (r && typeof r === 'object') ? r.id : r;
      var prod = cat().find(function (x) { return x.ID == rid; }); if (!prod) return null;
      var c = Object.assign({}, prod); c._et = (r && r.et) || ''; c._ev = (r && Number(r.ev)) || 0; return c;
    }).filter(Boolean);
    if (!comps.length) return;
    var box = document.createElement('div'); box.id = 'cot_box'; box.innerHTML = render(p, comps);
    var filas = [].filter.call(m.children, function (c) { return c.classList && c.classList.contains('row'); });
    var acciones = filas[filas.length - 1]; m.insertBefore(box, acciones || null);
    wire(box, p, comps);
  }
  function precio(x) { return Number(x.PrecioUnidad) || 0; }
  function efPrecio(c) {
    var base = precio(c), ev = Number(c._ev) || 0;
    if (c._et === 'monto') return Math.max(0, base + ev);
    if (c._et === 'pct') return Math.max(0, Math.round(base * (1 + ev / 100)));
    return base;
  }
  function extraTxt(c) {
    if (c._et === 'monto' && c._ev) return 'incluye +' + money(c._ev);
    if (c._et === 'pct' && c._ev) return 'incluye +' + c._ev + '%';
    return '';
  }
  function render(p, comps) {
    return '<h3>🧩 Armá tu equipo</h3><p class="mut" style="margin:0 0 6px">Sumá lo que quieras y pedí presupuesto. Los precios son de referencia.</p>' +
      '<div class="it base"><div class="nm"><b>' + e(p.Nombre) + '</b><br><small>Producto base</small></div><div class="pr">' + money(precio(p)) + '</div></div>' +
      comps.map(function (c) {
        var ex = extraTxt(c);
        return '<div class="it"><input type="checkbox" data-c="' + e(c.ID) + '">' + (c.Imagen ? '<img src="' + e(imgU(c.Imagen)) + '" loading="lazy">' : '') +
          '<div class="nm"><b>' + e(c.Nombre) + '</b>' + (c.Categoria ? '<br><small>' + e(c.Categoria) + '</small>' : '') + (ex ? '<br><small style="color:#b45309">' + ex + '</small>' : '') + '</div>' +
          '<input type="number" min="1" value="1" data-q="' + e(c.ID) + '" style="display:none"><div class="pr">' + money(efPrecio(c)) + '</div></div>';
      }).join('') +
      '<div class="tot"><span>Total estimado</span><b data-tot>' + money(precio(p)) + '</b></div>' +
      '<button type="button" class="cz" data-cz>📋 Pedir presupuesto / Cotizame</button>' +
      (S.user ? '<div style="text-align:center;margin-top:8px"><button type="button" class="btn ghost sm" data-mias>📋 Mis presupuestos</button></div>' : '');
  }
  function sel(box, p, comps) {
    var out = [{ id: p.ID, nombre: p.Nombre, precio: precio(p), cant: 1, base: 1 }];
    comps.forEach(function (c) {
      var ck = box.querySelector('[data-c="' + cssEsc(c.ID) + '"]'); if (!ck || !ck.checked) return;
      var q = box.querySelector('[data-q="' + cssEsc(c.ID) + '"]'); var cant = Math.max(1, parseInt(q && q.value, 10) || 1);
      out.push({ id: c.ID, nombre: c.Nombre, precio: efPrecio(c), cant: cant });
    });
    return out;
  }
  function cssEsc(s) { return String(s).replace(/"/g, '\\"'); }
  function wire(box, p, comps) {
    function recalc() {
      var items = sel(box, p, comps), t = items.reduce(function (a, x) { return a + x.precio * x.cant; }, 0);
      box.querySelector('[data-tot]').textContent = money(t);
    }
    box.querySelectorAll('[data-c]').forEach(function (ck) { ck.onchange = function () { var q = box.querySelector('[data-q="' + cssEsc(ck.getAttribute('data-c')) + '"]'); if (q) q.style.display = ck.checked ? '' : 'none'; recalc(); }; });
    box.querySelectorAll('[data-q]').forEach(function (q) { q.oninput = recalc; });
    box.querySelector('[data-cz]').onclick = function () { cotizar(p, sel(box, p, comps)); };
    var mb = box.querySelector('[data-mias]'); if (mb) mb.onclick = misCotiz;
  }
  function cotizar(p, items) {
    var logueado = !!(S.user);
    var filas = items.map(function (x) { return '<div style="display:flex;justify-content:space-between;gap:8px"><span>' + (x.base ? '🏠 ' : '➕ ') + e(x.nombre) + (x.cant > 1 ? ' ×' + x.cant : '') + '</span><b>' + money(x.precio * x.cant) + '</b></div>'; }).join('');
    var tot = items.reduce(function (a, x) { return a + x.precio * x.cant; }, 0);
    var m = modalEl('<h2 style="margin:0 0 6px">📋 Pedir presupuesto</h2><p class="mut" style="margin:0 0 8px">Te contestamos con el precio final. Agregá lo que necesites (medidas, color, etc.).</p>' +
      '<div style="background:#f8fafc;border-radius:10px;padding:10px;margin-bottom:8px">' + filas + '<hr style="border:none;border-top:1px solid #e2e8f0;margin:6px 0"><div style="display:flex;justify-content:space-between"><b>Estimado</b><b>' + money(tot) + '</b></div></div>' +
      '<div class="fld"><label>Pedido especial / aclaraciones</label><textarea id="cz_sp" rows="3" placeholder="Ej: agregame una ventana de 45cm x 80cm, color blanco"></textarea></div>' +
      (logueado ? '' : '<div class="fld"><label>Tu nombre</label><input id="cz_nm"></div><div class="fld"><label>WhatsApp o correo</label><input id="cz_ct" placeholder="Para que te contesten"></div>') +
      '<div class="row" style="display:flex;gap:8px;margin-top:8px"><button class="btn" id="cz_ok">Enviar pedido</button><button class="btn ghost" onclick="closeM()">Cancelar</button></div>');
    m.querySelector('#cz_ok').onclick = function () {
      var o = { token: S.token || '', productoId: p.ID, producto: p.Nombre, items: items, especial: (m.querySelector('#cz_sp').value || '').trim() };
      if (!logueado) { o.cliente = (m.querySelector('#cz_nm').value || '').trim(); o.contacto = (m.querySelector('#cz_ct').value || '').trim(); if (!o.cliente) return aviso('Escribí tu nombre.', 1); if (!o.contacto) return aviso('Dejá un WhatsApp o correo.', 1); }
      var b = this; b.disabled = true; b.textContent = 'Enviando…';
      api('cotizarCrear', o).then(function () { try { closeM(); } catch (x) { } aviso('✅ ¡Pedido enviado! Te vamos a contestar con el precio.'); }).catch(function (x) { aviso(x.message, 1); b.disabled = false; b.textContent = 'Enviar pedido'; });
    };
  }
  function misCotiz() {
    if (!S.user) return;
    var m = modalEl('<h2 style="margin:0 0 6px">📋 Mis presupuestos</h2><div id="cz_l"><p class="mut">Cargando…</p></div><div class="row" style="margin-top:8px"><button class="btn ghost" onclick="closeM()">Cerrar</button></div>');
    api('cotizMias', S.token).then(function (L) {
      m.querySelector('#cz_l').innerHTML = L.length ? L.map(function (c) {
        var est = c.estado === 'respondida' ? '<span style="color:#166534">✅ Respondido</span>' : c.estado === 'rechazada' ? '<span style="color:#b91c1c">No disponible</span>' : '<span style="color:#92400e">⏳ Esperando respuesta</span>';
        return '<div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin:8px 0"><b>' + e(c.producto || 'Pedido') + '</b> · ' + est +
          (c.items && c.items.length ? '<div class="mut" style="font-size:13px">' + c.items.map(function (x) { return e(x.nombre) + (x.cant > 1 ? '×' + x.cant : ''); }).join(', ') + '</div>' : '') +
          (c.especial ? '<div class="mut" style="font-size:13px">📝 ' + e(c.especial) + '</div>' : '') +
          (c.precio != null ? '<div style="margin-top:4px"><b>Precio: ' + money(c.precio) + '</b></div>' : '') +
          (c.respuesta ? '<div style="margin-top:2px">💬 ' + e(c.respuesta) + '</div>' : '') + '</div>';
      }).join('') : '<p class="mut">Todavía no pediste presupuestos.</p>';
    }).catch(function (x) { m.querySelector('#cz_l').innerHTML = '<p class="mut">' + e(x.message) + '</p>'; });
  }
  window.cotMisPresupuestos = misCotiz;

  // ===================== DUEÑO: elegir complementos en el editor =====================
  if (typeof form === 'function') {
    var _form = form;
    form = function (t, i) { var r = _form.apply(this, arguments); if (t === 'Productos') setTimeout(function () { try { destBox(i); } catch (x) { } try { picker(i); } catch (x) { } }, 40); return r; };
  }
  function picker(i) {
    var m = document.querySelector('#layer .modal'); if (!m || m.querySelector('#cot_rel')) return;
    var box = document.createElement('div'); box.id = 'cot_rel'; box.className = 'cot-rel';
    var pid = (i != null && window.__d && window.__d.rows[i]) ? window.__d.rows[i].ID : '';
    if (!pid) { box.innerHTML = '<h3 style="margin:10px 0 4px">🧩 Complementos</h3><p class="mut" style="margin:0">Guardá el producto primero. Después abrilo de nuevo para elegir los complementos que se ofrecen con él.</p>'; m.appendChild(box); return; }
    box.innerHTML = '<h3 style="margin:10px 0 4px">🧩 Complementos</h3><p class="mut" style="margin:0 0 6px">Elegí productos del catálogo que se ofrecen junto a este. Podés sumarle un <b>recargo</b> por complemento ($ fijo o %), por ejemplo por instalación o adaptación. El cliente arma su combo y pide presupuesto.</p>' +
      '<input id="cot_q" placeholder="🔎 Buscar producto" style="width:100%;box-sizing:border-box;padding:9px;border:1px solid #cbd5e1;border-radius:9px"><div id="cot_rl" style="max-height:300px;overflow:auto;margin:6px 0"><p class="mut">Cargando…</p></div><button class="btn" id="cot_rg" type="button">💾 Guardar complementos</button>';
    m.appendChild(box);
    var rows = (window.__d && window.__d.rows) || [], selm = {};
    api('cotizRel', pid).then(function (rels) { (rels || []).forEach(function (x) { var id = (x && typeof x === 'object') ? x.id : x; selm[id] = { et: (x && x.et) || '', ev: (x && Number(x.ev)) || 0 }; }); lista(); }).catch(lista);
    function lista() {
      var q = (document.getElementById('cot_q').value || '').toLowerCase(), cont = document.getElementById('cot_rl');
      cont.innerHTML = rows.filter(function (r) { return r.ID && r.ID !== pid && (!q || String(r.Nombre || '').toLowerCase().indexOf(q) >= 0); }).slice(0, 300).map(function (r) {
        var s = selm[r.ID], on = !!s, et = s ? s.et : '', ev = s ? s.ev : 0;
        return '<div style="border-bottom:1px solid #f1f5f9;padding:5px 2px">' +
          '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-id="' + e(r.ID) + '"' + (on ? ' checked' : '') + '>' + (r.Imagen ? '<img src="' + e(imgU(r.Imagen)) + '" style="width:36px;height:36px;border-radius:6px;object-fit:cover">' : '') + '<span style="flex:1">' + e(r.Nombre) + '</span><b>' + money(r.PrecioUnidad) + '</b></label>' +
          '<div data-ex="' + e(r.ID) + '" style="display:' + (on ? 'flex' : 'none') + ';gap:6px;align-items:center;margin:4px 0 2px 26px"><small class="mut">Recargo:</small>' +
          '<select data-et="' + e(r.ID) + '" style="padding:4px;border:1px solid #cbd5e1;border-radius:6px"><option value=""' + (et === '' ? ' selected' : '') + '>sin recargo</option><option value="monto"' + (et === 'monto' ? ' selected' : '') + '>$ fijo</option><option value="pct"' + (et === 'pct' ? ' selected' : '') + '>%</option></select>' +
          '<input type="number" min="0" data-ev="' + e(r.ID) + '" value="' + (ev || '') + '" placeholder="0" style="width:90px;padding:4px;border:1px solid #cbd5e1;border-radius:6px;display:' + (et ? '' : 'none') + '"></div>' +
          '</div>';
      }).join('') || '<p class="mut">No hay más productos cargados.</p>';
      cont.querySelectorAll('[data-id]').forEach(function (c) {
        c.onchange = function () {
          var id = c.getAttribute('data-id');
          if (c.checked) { if (!selm[id]) selm[id] = { et: '', ev: 0 }; } else { delete selm[id]; }
          var ex = cont.querySelector('[data-ex="' + cssEsc(id) + '"]'); if (ex) ex.style.display = c.checked ? 'flex' : 'none';
        };
      });
      cont.querySelectorAll('[data-et]').forEach(function (s2) {
        s2.onchange = function () {
          var id = s2.getAttribute('data-et'); if (!selm[id]) selm[id] = { et: '', ev: 0 };
          selm[id].et = s2.value;
          var ev2 = cont.querySelector('[data-ev="' + cssEsc(id) + '"]'); if (ev2) ev2.style.display = s2.value ? '' : 'none';
          var ck = cont.querySelector('[data-id="' + cssEsc(id) + '"]'); if (s2.value && ck && !ck.checked) { ck.checked = true; var ex = cont.querySelector('[data-ex="' + cssEsc(id) + '"]'); if (ex) ex.style.display = 'flex'; }
        };
      });
      cont.querySelectorAll('[data-ev]').forEach(function (n2) {
        n2.oninput = function () { var id = n2.getAttribute('data-ev'); if (!selm[id]) selm[id] = { et: '', ev: 0 }; selm[id].ev = Math.max(0, Number(n2.value) || 0); };
      });
    }
    document.getElementById('cot_q').oninput = lista;
    document.getElementById('cot_rg').onclick = function () {
      var b = this; b.disabled = true; b.textContent = 'Guardando…';
      var rels = Object.keys(selm).map(function (id) { return { id: id, et: selm[id].et || '', ev: Number(selm[id].ev) || 0 }; });
      api('cotizRelGuardar', S.token, pid, rels).then(function (r) { aviso('✅ ' + r.n + ' complemento(s) guardados'); RELCACHE[pid] = rels; }).catch(function (x) { aviso(x.message, 1); }).then(function () { b.disabled = false; b.textContent = '💾 Guardar complementos'; });
    };
  }

  // ===================== DUEÑO: ⭐ destacar productos en la página principal =====================
  function destBox(i) {
    var m = document.querySelector('#layer .modal'); if (!m || m.querySelector('#cot_dest')) return;
    var box = document.createElement('div'); box.id = 'cot_dest'; box.className = 'cot-rel';
    var r = (i != null && window.__d && window.__d.rows[i]) ? window.__d.rows[i] : null;
    if (!r || !r.ID) { box.innerHTML = '<h3 style="margin:10px 0 4px">⭐ Página principal</h3><p class="mut" style="margin:0">Guardá el producto primero. Después abrilo de nuevo para destacarlo en la página principal.</p>'; m.insertBefore(box, m.firstChild.nextSibling || null); return; }
    box.innerHTML = '<h3 style="margin:10px 0 4px">⭐ Página principal</h3>' +
      '<label style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" id="cot_destck"><span>Mostrar este producto en la <b>página principal</b></span></label>' +
      '<p class="mut" id="cot_destst" style="margin:4px 0 0">Cargando…</p>';
    m.insertBefore(box, m.firstChild.nextSibling || null);
    var ck = box.querySelector('#cot_destck'), st = box.querySelector('#cot_destst');
    function pintar(d) { var on = (d.ids || []).indexOf(r.ID) >= 0; ck.checked = on; st.textContent = 'Usás ' + d.n + ' de ' + d.max + ' lugares en la página principal.' + (!on && d.n >= d.max ? ' (completo — sacá uno para destacar este)' : ''); }
    api('destMios', S.token).then(pintar).catch(function () { st.textContent = ''; });
    ck.onchange = function () {
      var on = ck.checked; ck.disabled = true;
      api('destToggle', S.token, { id: r.ID, nombre: r.Nombre, precio: r.PrecioUnidad, img: r.Imagen, tipo: r.Tipo, on: on })
        .then(function (d) { pintar(d); aviso(on ? '⭐ Agregado a la página principal' : 'Quitado de la página principal'); DESTCACHE = null; })
        .catch(function (x) { ck.checked = !on; aviso(x.message, 1); })
        .then(function () { ck.disabled = false; });
    };
  }

  // ===================== PORTADA: sección ⭐ Destacados (todas las tiendas) =====================
  var DESTCACHE = null, DESTT = 0;
  function money2(n) { return money(n); }
  // --- media (video/imagen) para la tarjeta de la home ---
  function _driveId(u) { var m = String(u || '').match(/\/d\/([-\w]{10,})/) || String(u || '').match(/[?&]id=([-\w]{10,})/); return m ? m[1] : ''; }
  function _ytId(u) { var m = String(u || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([-\w]{6,})/); return m ? m[1] : ''; }
  // Miniatura: muestra la foto (chica, como ML) y, si hay video, un ícono ▶ encima.
  // Al tocar la miniatura con video se abre el reproductor grande (verVideo).
  function destMediaHtml(vid, img, nombre) {
    var base = img ? '<div class="dest-img" style="background-image:url(\'' + e(imgU(img)) + '\')"></div>' : '<div class="dest-img"></div>';
    if (vid) {
      // La foto NO se tapa: el botón de video va chico, debajo de la imagen.
      return base + '<button type="button" class="dest-vbtn" data-vid="' + e(vid) + '" data-nm="' + e(nombre || '') + '">▶ Ver video</button>';
    }
    return base;
  }
  // Reproductor grande en modal (al tocar la miniatura)
  // Reproductor a PANTALLA COMPLETA (overlay propio, no el modal de la app) para que el video se vea grande
  // y los controles de Drive queden chicos y no tapen la vista.
  function verVideo(vid, nombre) {
    if (!vid) return;
    var inner, d = _driveId(vid), y = _ytId(vid);
    if (d) inner = '<iframe src="https://drive.google.com/file/d/' + d + '/preview" allow="autoplay; encrypted-media" allowfullscreen></iframe>';
    else if (y) inner = '<iframe src="https://www.youtube.com/embed/' + y + '?autoplay=1&rel=0" allow="autoplay; encrypted-media" allowfullscreen></iframe>';
    else inner = '<video src="' + e(vid) + '" controls autoplay playsinline></video>';
    var ov = document.createElement('div'); ov.className = 'vv-ov';
    ov.innerHTML = '<div class="vv-bar"><span class="vv-ti">' + e(nombre || 'Video') + '</span><button type="button" class="vv-x" aria-label="Cerrar">✕</button></div><div class="vv-stage">' + inner + '</div>';
    function cerrar() { try { ov.remove(); } catch (e) { } }
    ov.querySelector('.vv-x').onclick = cerrar;
    ov.addEventListener('click', function (ev) { if (ev.target === ov || ev.target.className === 'vv-stage') cerrar(); });
    document.body.appendChild(ov);
  }
  async function destSeccion() {
    try {
      var host = document.getElementById('por_sec'); if (!host || !host.parentNode) return;
      var data = DESTCACHE;
      if (!data || Date.now() - DESTT > 120000) { try { data = await api('destPortada'); } catch (x) { data = []; } DESTCACHE = data || []; DESTT = Date.now(); data = DESTCACHE; }
      var ex = document.getElementById('dest_sec');
      if (!data || !data.length) { if (ex) ex.remove(); return; }
      if (!ex) { ex = document.createElement('section'); ex.id = 'dest_sec'; ex.style.margin = '14px 0'; host.parentNode.insertBefore(ex, host); }
      var cards = '';
      data.forEach(function (g) {
        g.productos.forEach(function (p) {
          // tomar siempre la foto/nombre/precio ACTUAL del producto si está en el catálogo cargado (no la copia guardada)
          var cur = cat().find(function (x) { return x.ID == p.id; });
          var img = (cur && cur.Imagen) ? cur.Imagen : (p.img || '');
          var vid = (cur && cur.Video) ? cur.Video : (p.video || '');
          var nombre = (cur && cur.Nombre) ? cur.Nombre : p.nombre;
          var precio = (cur && cur.PrecioUnidad != null && cur.PrecioUnidad !== '') ? cur.PrecioUnidad : p.precio;
          cards += '<div class="dest-c">' + destMediaHtml(vid, img, nombre) +
            '<div class="dest-b"><div class="dest-n">' + e(nombre) + '</div><div class="dest-t mut">' + e(g.tienda || '') + '</div>' +
            '<div class="dest-qty"><button type="button" data-qm>−</button><input data-q value="1" inputmode="numeric" aria-label="Cantidad"><button type="button" data-qp>+</button></div>' +
            '<div class="dest-row"><b>' + money(precio) + '</b>' +
            '<button class="dest-add" data-cod="' + e(g.codigo) + '" data-pr="' + (g.principal ? 1 : 0) + '" data-id="' + e(p.id) + '">Agregar</button></div></div></div>';
        });
      });
      ex.innerHTML = '<h2 style="margin:0 0 8px;color:var(--navy,#12263F)">⭐ Destacados</h2><div class="dest-grid">' + cards + '</div>';
      ex.querySelectorAll('.dest-qty').forEach(function (qb) {
        var inp = qb.querySelector('[data-q]');
        function gq() { var n = parseInt(inp.value, 10); return (isFinite(n) && n > 0) ? n : 1; }
        function sq(n) { inp.value = Math.max(1, Math.min(999, n)); }
        qb.querySelector('[data-qm]').onclick = function () { sq(gq() - 1); };
        qb.querySelector('[data-qp]').onclick = function () { sq(gq() + 1); };
        inp.oninput = function () { inp.value = inp.value.replace(/\D/g, '').slice(0, 3); };
        inp.onblur = function () { sq(gq()); };
      });
      ex.querySelectorAll('.dest-add').forEach(function (b) {
        b.onclick = function () {
          var card = b.closest('.dest-c'); var qi = card && card.querySelector('[data-q]');
          var q = qi ? (parseInt(qi.value, 10) || 1) : 1;
          destAgregar(b.getAttribute('data-cod'), b.getAttribute('data-pr') === '1', b.getAttribute('data-id'), b, q);
        };
      });
      ex.querySelectorAll('.dest-vbtn').forEach(function (w) {
        w.onclick = function () { verVideo(w.getAttribute('data-vid'), w.getAttribute('data-nm')); };
      });
    } catch (x) { }
  }
  async function destAgregar(codigo, principal, pid, btn, qty) {
    var q = Math.max(1, parseInt(qty, 10) || 1);
    function addN(id) { try { _crossOn = true; for (var i = 0; i < q; i++) { (typeof _addCart === 'function' ? _addCart : addCart)(id); } _crossOn = false; } catch (e) { _crossOn = false; } }
    function reset() { if (btn) { btn.disabled = false; btn.textContent = 'Agregar'; } }  // SIEMPRE rehabilita el botón: así se puede volver a agregar
    try {
      if (btn) { btn.disabled = true; btn.textContent = '…'; }
      if (principal || S.tc === codigo) { addN(pid); reset(); return; }
      if (typeof dirIr === 'function') { await dirIr(codigo); setTimeout(function () { try { addN(pid); } catch (x) { } reset(); }, 250); return; }
      reset();
    } catch (x) { aviso('No se pudo agregar', 1); reset(); }
  }
  // ===================== PORTADA: orden de las secciones =====================
  // Orden pedido: buscador, novedades, destacados, mapa, clasificados, aliados, tiendas (listado)
  var ORDEN = ['bus_w', 'nv_sec', 'dest_sec', 'mp_sec', 'cl_sec', 'al_sec', 'dir_box'];
  function ordenarPortada() {
    var app = document.getElementById('app'); if (!app) return;
    if (!document.getElementById('dir_box')) return; // solo la portada principal
    // ocultar la sección vacía "Productos y servicios de las tiendas" (ya la cubren los Destacados)
    var por = document.getElementById('por_sec'); if (por && por.style.display !== 'none') por.style.display = 'none';
    var tc = document.getElementById('tc_bar');
    // ¿ya está en orden?
    var kids = [].slice.call(app.children).map(function (x) { return x.id; });
    var pos = ORDEN.map(function (id) { return kids.indexOf(id); }).filter(function (x) { return x >= 0; });
    var ok = pos.every(function (v, i) { return i === 0 || v > pos[i - 1]; });
    var tcOk = !tc || tc.parentNode !== app || kids.indexOf('tc_bar') > kids.indexOf('dir_box');
    var dir = document.getElementById('dir_box'); if (dir) dir.classList.add('dir-compact');
    if (ok && tcOk) return;
    var anchor = null;
    ORDEN.forEach(function (id) { var el = document.getElementById(id); if (!el) return; if (anchor === null) { if (app.firstChild !== el) app.insertBefore(el, app.firstChild); } else if (anchor.nextSibling !== el) app.insertBefore(el, anchor.nextSibling); anchor = el; });
    if (tc && tc.parentNode === app && app.lastChild !== tc) app.appendChild(tc); // calificación/opiniones al final
  }
  // la portada se re-dibuja sola; insertamos la sección y reordenamos cuando aparece
  function portadaFix() { try { if (!document.getElementById('por_sec') && !document.getElementById('dir_box')) return; if (!document.getElementById('dest_sec')) destSeccion(); ordenarPortada(); } catch (x) { } }
  try { var _mo = new MutationObserver(function () { portadaFix(); }); _mo.observe(document.documentElement, { childList: true, subtree: true }); } catch (x) { }
  setInterval(portadaFix, 3000); setTimeout(portadaFix, 400);

  // ===================== DUEÑO/VENDEDOR: pestaña Cotizaciones =====================
  var TCOT = '📋 Cotizaciones', FILT = 'pendiente';
  (function tab() {
    if (typeof TABS === 'undefined' || typeof tabLoad !== 'function') return setTimeout(tab, 500);
    try { ['admin', 'vendedor'].forEach(function (r) { if (TABS[r] && TABS[r].indexOf(TCOT) < 0) TABS[r].splice(1, 0, TCOT); }); } catch (e) { }
    var _tl = tabLoad; tabLoad = function (t) { if (t === TCOT) { S.tab = t; return listaCotiz(); } return _tl.apply(this, arguments); };
  })();
  function estPill(s) { var k = s === 'respondida' ? 'cot-re' : s === 'cerrada' ? 'cot-ce' : s === 'rechazada' ? 'cot-rx' : 'cot-pe'; var t = s === 'respondida' ? '✅ Respondida' : s === 'cerrada' ? 'Cerrada' : s === 'rechazada' ? 'No disponible' : '⏳ Pendiente'; return '<span class="pill ' + k + '">' + t + '</span>'; }
  function listaCotiz() {
    var pb = document.getElementById('pb'); if (!pb) return;
    pb.innerHTML = '<div class="cot-adm"><h2 style="margin:0 0 4px">📋 Cotizaciones</h2><p class="mut" style="margin:0 0 8px">Pedidos de presupuesto de los clientes. Respondé con el precio final.</p><div id="cz_f" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"></div><div id="cz_list"><p class="mut">Cargando…</p></div></div>';
    pintar();
  }
  function pintar() {
    var f = document.getElementById('cz_f'); if (!f) return;
    f.innerHTML = [['pendiente', '⏳ Pendientes'], ['respondida', '✅ Respondidas'], ['', 'Todas']].map(function (x) { return '<button class="btn sm ' + (FILT === x[0] ? '' : 'ghost') + '" data-f="' + x[0] + '">' + x[1] + '</button>'; }).join('');
    f.querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { FILT = b.getAttribute('data-f'); pintar(); }; });
    var l = document.getElementById('cz_list'); l.innerHTML = '<p class="mut">Cargando…</p>';
    api('cotizTienda', S.token, FILT).then(function (L) {
      l.innerHTML = L.length ? L.map(function (c) {
        var tel = String(c.contacto || '').replace(/\D/g, ''); if (tel.length === 10) tel = '549' + tel;
        return '<div class="it" data-id="' + e(c.id) + '"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>' + e(c.cliente || 'Cliente') + '</b><small class="mut">' + new Date(c.ts).toLocaleString('es-AR') + '</small></div>' +
          '<div>' + e(c.producto || 'Pedido') + ' ' + estPill(c.estado) + '</div>' +
          (c.items && c.items.length ? '<div class="mut" style="font-size:13px">' + c.items.map(function (x) { return e(x.nombre) + (x.cant > 1 ? '×' + x.cant : ''); }).join(', ') + ' · estimado ' + money(c.estimado) + '</div>' : '') +
          (c.especial ? '<div style="font-size:14px;margin-top:2px">📝 ' + e(c.especial) + '</div>' : '') +
          (c.contacto ? '<div class="mut" style="font-size:13px">📞 ' + e(c.contacto) + (tel.length >= 11 ? ' · <a href="https://wa.me/' + tel + '" target="_blank" rel="noopener">WhatsApp</a>' : '') + '</div>' : '') +
          (c.precio != null || c.respuesta ? '<div style="background:#f0fdf4;border-radius:8px;padding:6px 8px;margin-top:4px">' + (c.precio != null ? '<b>Precio: ' + money(c.precio) + '</b> ' : '') + e(c.respuesta || '') + '</div>' : '') +
          '<div class="row" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn sm" data-resp="' + e(c.id) + '">✏️ ' + (c.estado === 'pendiente' ? 'Responder' : 'Editar respuesta') + '</button></div></div>';
      }).join('') : '<p class="mut">No hay cotizaciones acá.</p>';
      l.querySelectorAll('[data-resp]').forEach(function (b) { b.onclick = function () { responder(L.find(function (x) { return x.id === b.getAttribute('data-resp'); })); }; });
    }).catch(function (x) { l.innerHTML = '<p class="mut">' + e(x.message) + '</p>'; });
  }
  function responder(c) {
    if (!c) return;
    var m = modalEl('<h2 style="margin:0 0 6px">✏️ Responder presupuesto</h2><p class="mut" style="margin:0 0 6px">' + e(c.cliente) + ' · ' + e(c.producto || '') + '</p>' +
      (c.especial ? '<div style="background:#f8fafc;border-radius:8px;padding:8px;margin-bottom:8px">📝 ' + e(c.especial) + '</div>' : '') +
      '<div class="fld"><label>Precio final ($)</label><input id="cr_pr" inputmode="numeric" value="' + (c.precio != null ? c.precio : '') + '"></div>' +
      '<div class="fld"><label>Mensaje para el cliente</label><textarea id="cr_ms" rows="3" placeholder="Ej: Incluye colocación. Entrega en 10 días.">' + e(c.respuesta || '') + '</textarea></div>' +
      '<div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button class="btn" id="cr_ok">Enviar respuesta</button><button class="btn ghost" id="cr_no">No disponible</button><button class="btn ghost" onclick="closeM()">Cancelar</button></div>');
    m.querySelector('#cr_ok').onclick = function () { env({ precio: m.querySelector('#cr_pr').value, respuesta: m.querySelector('#cr_ms').value, estado: 'respondida' }); };
    m.querySelector('#cr_no').onclick = function () { env({ precio: '', respuesta: m.querySelector('#cr_ms').value || 'Por ahora no lo tenemos disponible.', estado: 'rechazada' }); };
    function env(o) { api('cotizResponder', S.token, c.id, o).then(function () { try { closeM(); } catch (x) { } aviso('✅ Respuesta enviada'); pintar(); }).catch(function (x) { aviso(x.message, 1); }); }
  }
  if (/[?&]cotiz=1/.test(location.search)) { var n1 = 0, iv1 = setInterval(function () { try { if (S.user && (S.user.Rol === 'admin' || S.user.Rol === 'vendedor') && typeof go === 'function') { clearInterval(iv1); S.tab = TCOT; go('panel'); } } catch (e) { } if (++n1 > 150) clearInterval(iv1); }, 800); }
})();
