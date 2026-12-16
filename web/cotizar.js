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
      // ---- Etiquetas de precios ----
      + '.etq-ov{position:fixed;inset:0;z-index:99998;background:#fff;display:flex;flex-direction:column}'
      + '.etq-bar{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#12263F;color:#fff;flex:none;font-size:16px}'
      + '.etq-x{width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:15px;cursor:pointer}'
      + '.etq-body{flex:1;min-height:0;display:flex}'
      + '.etq-ctrl{width:46%;max-width:520px;border-right:1px solid #e8edf3;display:flex;flex-direction:column;padding:10px;gap:8px;overflow:auto}'
      + '.etq-right{flex:1;min-width:0;display:flex;flex-direction:column;padding:10px;gap:8px;overflow:hidden}'
      + '.etq-add{display:flex;gap:6px}.etq-add input{flex:1;padding:9px;border:1px solid #cbd5e1;border-radius:9px;font-size:15px}'
      + '.etq-filtros{display:flex;flex-wrap:wrap;gap:6px}.etq-filtros select,.etq-dt input{padding:7px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px}'
      + '.etq-dt{font-size:11px;color:#475569;display:flex;flex-direction:column;gap:2px}'
      + '.etq-lista{flex:1;min-height:120px;overflow:auto;border:1px solid #eef2f7;border-radius:10px}'
      + '.etq-lrow{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-bottom:1px solid #f1f5f9}'
      + '.etq-lhd{position:sticky;top:0;background:#f8fafc;font-weight:700;font-size:13px}'
      + '.etq-li{min-width:0}.etq-li b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.etq-li small{font-size:12px}'
      + '.etq-opts{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}.etq-opts label{font-size:11px;color:#475569;display:flex;flex-direction:column;gap:3px}.etq-opts select{padding:7px;border:1px solid #cbd5e1;border-radius:8px}'
      + '.etq-boxhd{display:flex;justify-content:space-between;align-items:baseline;gap:8px}'
      + '.etq-boxgrid{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:8px;align-content:start}'
      + '.etq-boxit{position:relative;border:1px solid #e8edf3;border-radius:10px;overflow:hidden}'
      + '.etq-boxac{position:absolute;top:3px;right:3px;display:flex;gap:3px}.etq-boxac button{width:26px;height:26px;border:0;border-radius:6px;background:rgba(255,255,255,.92);cursor:pointer;font-size:13px;box-shadow:0 1px 3px rgba(0,0,0,.2)}'
      + '.etq-lbl{padding:8px;text-align:center;background:#fff;display:flex;flex-direction:column;justify-content:center}.etq-lbl.hot{background:#fff6da;outline:2px solid #f59e0b;outline-offset:-2px}'
      + '.etq-pr{font:900 30px system-ui;color:#12263F;line-height:1}.etq-lbl.hot .etq-pr{color:#b45309;font-size:34px}'
      + '.etq-nom{font:700 12px system-ui;line-height:1.12;max-height:2.3em;overflow:hidden;margin-top:3px}'
      + '.etq-bxw{margin:4px 0 0}.etq-bc{width:100%;height:24px;display:block}.etq-bc rect{fill:#000}.etq-cod{font:600 10px monospace;letter-spacing:1px}'
      + '.etq-fe{font-size:9px;color:#94a3b8}'
      + '#etq_print{display:none}'
      + '@media(max-width:760px){.etq-body{flex-direction:column;overflow:auto}.etq-ctrl{width:auto;max-width:none;border-right:0;border-bottom:1px solid #e8edf3}.etq-right{overflow:visible}.etq-boxgrid{overflow:visible}}'
      // ---- Monitoreo ----
      + '.mon-ov{position:fixed;inset:0;z-index:99998;background:#f8fafc;display:flex;flex-direction:column}'
      + '.mon-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;background:#12263F;color:#fff;flex:none;font-size:16px}'
      + '.mon-bar .mut2{font-size:12px;color:#cbd5e1;font-weight:400}'
      + '.mon-x{width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:15px;cursor:pointer}'
      + '.mon-btn{border:0;color:#fff;border-radius:9px;padding:8px 12px;font-weight:700;cursor:pointer;background:rgba(255,255,255,.16)}'
      + '.mon-body{flex:1;min-height:0;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:16px}'
      + '.mon-h{font:800 15px system-ui;color:#12263F;margin:0 0 8px}'
      + '.mon-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}'
      + '.mon-card{border:1px solid #e2e8f0;border-left:5px solid #94a3b8;border-radius:12px;padding:10px 12px;background:#fff}'
      + '.mon-card.up{border-left-color:#16a34a}.mon-card.down{border-left-color:#dc2626}.mon-card.checking{border-left-color:#f59e0b}'
      + '.mon-card .mon-nom{font:700 13px system-ui;color:#334155}.mon-card .mon-val{font:800 15px system-ui;margin-top:5px;color:#12263F}.mon-card .mon-val small{font-weight:600;color:#64748b;font-size:12px}'
      + '.mon-mgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px}'
      + '.mon-m{border:1px solid #e2e8f0;border-radius:12px;padding:12px 8px;background:#fff;text-align:center}.mon-m b{display:block;font:900 26px system-ui;color:#12263F}.mon-m span{font-size:12px;color:#64748b}'
      + '.mon-actbox{border:1px solid #e8edf3;border-radius:12px;background:#fff;overflow:hidden}'
      + '.mon-arow{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 10px;border-bottom:1px solid #f1f5f9;font-size:13px}.mon-arow:last-child{border-bottom:0}.mon-arow b{color:#12263F}'
      + '.mon-aviso{padding:9px 12px;border-radius:10px;background:#fef3c7;color:#92400e;font-weight:700;font-size:13px;margin-bottom:10px}.mon-aviso.ok{background:#dcfce7;color:#166534}'
      + '.mon-srvbox{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}'
      + '.mon-srv{border:1px solid #e2e8f0;border-left:5px solid #94a3b8;border-radius:12px;padding:10px 12px;background:#fff}'
      + '.mon-srv.ok{border-left-color:#16a34a}.mon-srv.warn{border-left-color:#f59e0b}.mon-srv.alert{border-left-color:#dc2626}'
      + '.mon-srv-h{display:flex;justify-content:space-between;align-items:center;gap:8px}.mon-srv-h b{font:700 13px system-ui;color:#12263F}'
      + '.mon-badge{font-size:11px;font-weight:700;color:#334155;background:#f1f5f9;border-radius:999px;padding:2px 8px;white-space:nowrap}'
      + '.mon-srv-u{font-size:12px;color:#475569;margin:4px 0}'
      + '.mon-srv-l{display:flex;justify-content:space-between;gap:8px;font-size:12px;font-weight:600;color:#334155;flex-wrap:wrap}'
      + '.mon-srv-n{font-size:12px;color:#475569;margin-top:5px;line-height:1.3}'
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

  // ===================== 🏷️ ETIQUETAS DE PRECIOS (panel admin) =====================
  // Code128B -> SVG (código de barra autocontenido, sin depender de internet)
  var C128 = ["212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312", "132212", "221213", "221312", "231212", "112232", "122132", "122231", "113222", "123122", "123221", "223211", "221132", "221231", "213212", "223112", "312131", "311222", "321122", "321221", "312212", "322112", "322211", "212123", "212321", "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313", "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121", "313121", "211331", "231131", "213113", "213311", "213131", "311123", "311321", "331121", "312113", "312311", "332111", "314111", "221411", "431111", "111224", "111422", "121124", "121421", "141122", "141221", "112214", "112412", "122114", "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111", "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112", "421211", "212141", "214121", "412121", "111143", "111341", "131141", "114113", "114311", "411113", "411311", "113141", "114131", "311141", "411131", "211412", "211214", "211232", "2331112"];
  function barcodeSVG(txt, h) {
    txt = String(txt == null ? '' : txt); if (!txt) return '';
    var codes = [104], sum = 104, i, v;
    for (i = 0; i < txt.length; i++) { v = txt.charCodeAt(i) - 32; if (v < 0 || v > 94) v = 0; codes.push(v); sum += v * (i + 1); }
    codes.push(sum % 103); codes.push(106);
    var x = 0, rects = '', c, pat, k, w, black, U = 2;
    for (c = 0; c < codes.length; c++) { pat = C128[codes[c]] || C128[0]; black = true; for (k = 0; k < pat.length; k++) { w = parseInt(pat[k], 10) * U; if (black) rects += '<rect x="' + x + '" y="0" width="' + w + '" height="' + h + '"/>'; x += w; black = !black; } }
    return '<svg class="etq-bc" viewBox="0 0 ' + x + ' ' + h + '" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' + rects + '</svg>';
  }
  var ETQ = { box: [], size: '3x8', hoja: 'A4' };
  var ETQCOMP = null;
  function etqFechas() { try { return JSON.parse(localStorage.getItem('mm_precfecha') || '{}'); } catch (e) { return {}; } }
  function etqStamp(o, r) {
    try {
      var st = etqFechas(), now = new Date().toISOString();
      var k1 = (o && o.Codigo) || '', k2 = (o && o.ID) || (r && r.ID) || '';
      if (k1) st[k1] = now; if (k2) st[k2] = now;
      localStorage.setItem('mm_precfecha', JSON.stringify(st));
    } catch (e) { }
  }
  // Enganche: cada vez que se guarda un producto, registrar la fecha de actualización del precio
  try {
    if (typeof call === 'function' && !call.__etqWrap) {
      var _call2 = call;
      var _callW = function (fn) {
        var a = [].slice.call(arguments, 1);
        var p = _call2.apply(this, arguments);
        try { if (fn === 'guardar' && a[1] === 'Productos' && a[2] && typeof a[2] === 'object' && p && typeof p.then === 'function') { p.then(function (r) { etqStamp(a[2], r); }, function () { }); } } catch (e) { }
        return p;
      };
      _callW.__etqWrap = 1; call = _callW;
    }
  } catch (e) { }
  function etqProds() {
    var arr = (S && S.tienda && S.tienda.productos) || [], st = etqFechas();
    return arr.map(function (p) {
      return { id: p.ID, cod: (p.Codigo || p.ID || ''), nom: p.Nombre || '', precio: p.PrecioUnidad, cat: p.Categoria || '', fecha: st[p.Codigo] || st[p.ID] || p.Creado || '' };
    });
  }
  function etqCargarCompras(cb) {
    if (ETQCOMP) { cb(ETQCOMP); return; }
    try { if (typeof call === 'function' && S && S.token) { call('listar', S.token, 'Compras').then(function (L) { ETQCOMP = Array.isArray(L) ? L : []; cb(ETQCOMP); }, function () { ETQCOMP = []; cb(ETQCOMP); }); return; } } catch (e) { }
    ETQCOMP = []; cb(ETQCOMP);
  }
  function etqFmt(iso) { if (!iso) return '—'; var d = new Date(iso); if (isNaN(d)) return '—'; return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(); }
  function etqLabelHTML(p, hot) {
    // Jerarquía pedida: precio (grande, primero), descripción, código (chico, último)
    return '<div class="etq-lbl' + (hot ? ' hot' : '') + '">' +
      '<div class="etq-pr">' + money(p.precio) + '</div>' +
      '<div class="etq-nom">' + e(p.nom) + '</div>' +
      '<div class="etq-bxw">' + barcodeSVG(p.cod, 24) + '<div class="etq-cod">' + e(p.cod) + '</div></div>' +
      '<div class="etq-fe">Act: ' + etqFmt(p.fecha) + '</div></div>';
  }
  function etqClamp(v, lo, hi) { return Math.max(lo, Math.min(v, hi)); }
  var ETQSIZES = [['3x8', '3 × 8 (24/hoja)'], ['2x8', '2 × 8 (16/hoja)'], ['4x10', '4 × 10 (40/hoja)'], ['5x8', '5 × 8 (40/hoja)'], ['media', 'Media hoja (2)'], ['completa', 'Hoja completa (1)']];
  var ETQMAP = { '2x8': [2, 8], '3x8': [3, 8], '4x10': [4, 10], '5x8': [5, 8], 'media': [1, 2], 'completa': [1, 1] };
  function etqBoxAdd(id) { if (!ETQ.box.some(function (b) { return b.id === id; })) ETQ.box.push({ id: id, resaltar: false }); }
  function etqMatchCompra(prodId, prodCod) {
    if (!ETQCOMP) return [];
    return ETQCOMP.filter(function (r) { var pid = r.ProductoID || r.ProductoId || r.Producto || ''; return String(pid) === String(prodId) || String(pid) === String(prodCod); });
  }
  function etqFiltrar(prods) {
    var ov = document.getElementById('etq_ov'); if (!ov) return prods;
    var cat = ov.querySelector('#etq_cat').value, prov = ov.querySelector('#etq_prov').value, nc = ov.querySelector('#etq_ncompra').value;
    var desde = ov.querySelector('#etq_desde').value, hasta = ov.querySelector('#etq_hasta').value;
    var dd = desde ? new Date(desde + 'T00:00:00') : null, dh = hasta ? new Date(hasta + 'T23:59:59') : null;
    return prods.filter(function (p) {
      if (cat && p.cat !== cat) return false;
      if (prov || nc) {
        var rows = etqMatchCompra(p.id, p.cod).filter(function (r) { if (prov && r.Proveedor !== prov) return false; if (nc && String(r.ID) !== String(nc)) return false; if (dd || dh) { var f = new Date(r.Fecha); if (dd && f < dd) return false; if (dh && f > dh) return false; } return true; });
        if (!rows.length) return false;
      } else if (dd || dh) { var f = p.fecha ? new Date(p.fecha) : null; if (!f || isNaN(f)) return false; if (dd && f < dd) return false; if (dh && f > dh) return false; }
      return true;
    });
  }
  function etqRenderLista() {
    var ov = document.getElementById('etq_ov'); if (!ov) return;
    var cont = ov.querySelector('#etq_lista'), list = etqFiltrar(etqProds());
    cont.innerHTML = '<div class="etq-lrow etq-lhd"><span>' + list.length + ' productos</span><button class="btn sm ghost" id="etq_addall">Agregar todos</button></div>' +
      (list.map(function (p) { return '<div class="etq-lrow"><div class="etq-li"><b>' + e(p.nom) + '</b><small class="mut">' + e(p.cod) + ' · ' + money(p.precio) + ' · ' + etqFmt(p.fecha) + '</small></div><button class="btn sm" data-add="' + e(p.id) + '">＋</button></div>'; }).join('') || '<p class="mut" style="padding:10px">Sin resultados con esos filtros.</p>');
    var aa = cont.querySelector('#etq_addall'); if (aa) aa.onclick = function () { list.forEach(function (p) { etqBoxAdd(p.id); }); etqRenderBox(); };
    cont.querySelectorAll('[data-add]').forEach(function (b) { b.onclick = function () { etqBoxAdd(b.getAttribute('data-add')); etqRenderBox(); }; });
  }
  function etqRenderBox() {
    var ov = document.getElementById('etq_ov'); if (!ov) return;
    var box = ov.querySelector('#etq_box'), prods = etqProds(), byId = {}; prods.forEach(function (p) { byId[p.id] = p; });
    ov.querySelector('#etq_n').textContent = ETQ.box.length;
    box.innerHTML = ETQ.box.map(function (b, i) { var p = byId[b.id]; if (!p) return ''; return '<div class="etq-boxit">' + etqLabelHTML(p, b.resaltar) + '<div class="etq-boxac"><button data-hot="' + i + '" title="Resaltar">' + (b.resaltar ? '🔆' : '🔅') + '</button><button data-del="' + i + '" title="Quitar">✕</button></div></div>'; }).join('') || '<p class="mut" style="padding:12px">Todavía no agregaste etiquetas. Buscá por código o descripción (y Enter), o usá los filtros y «Agregar».</p>';
    box.querySelectorAll('[data-hot]').forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-hot'); ETQ.box[i].resaltar = !ETQ.box[i].resaltar; etqRenderBox(); }; });
    box.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { ETQ.box.splice(+b.getAttribute('data-del'), 1); etqRenderBox(); }; });
  }
  function etqDocHTML() {
    var prods = etqProds(), byId = {}; prods.forEach(function (p) { byId[p.id] = p; });
    var m = ETQMAP[ETQ.size] || [3, 8], cols = m[0], rows = m[1];
    var page = ETQ.hoja === 'oficio' ? { w: 216, h: 330 } : { w: 210, h: 297 }, mL = 6, mT = 6;
    var cw = ((page.w - 2 * mL) / cols).toFixed(2), ch = ((page.h - 2 * mT) / rows).toFixed(2);
    var cells = ETQ.box.map(function (b) { var p = byId[b.id]; if (!p) return ''; return '<div class="cell" style="width:' + cw + 'mm;height:' + ch + 'mm">' + etqLabelHTML(p, b.resaltar) + '</div>'; }).join('');
    // Auto-ajuste del contenido al tamaño de la etiqueta (tamaños en mm según alto de celda)
    var fsPr = etqClamp(ch * 0.30, 3.0, 14).toFixed(2), fsNom = etqClamp(ch * 0.135, 1.9, 5).toFixed(2),
      fsCod = etqClamp(ch * 0.075, 1.4, 3).toFixed(2), bcH = etqClamp(ch * 0.20, 3.5, 14).toFixed(2);
    var css = '*{margin:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '@page{size:' + (ETQ.hoja === 'oficio' ? '216mm 330mm' : 'A4') + ';margin:' + mT + 'mm ' + mL + 'mm}' +
      'body{display:flex;flex-wrap:wrap;align-content:flex-start;font-family:system-ui,Arial,sans-serif}' +
      '.cell{overflow:hidden;padding:1.2mm;display:flex}' +
      '.etq-lbl{width:100%;height:100%;display:flex;flex-direction:column;justify-content:center;text-align:center;border:1px dashed #bbb;padding:1.5mm;overflow:hidden}' +
      '.etq-lbl.hot{background:#fff6da;border:1.5px solid #f59e0b}' +
      '.etq-pr{font-weight:900;font-size:' + fsPr + 'mm;color:#12263F;line-height:1}.etq-lbl.hot .etq-pr{color:#b45309}' +
      '.etq-nom{font-weight:700;font-size:' + fsNom + 'mm;line-height:1.08;max-height:2.2em;overflow:hidden;margin-top:0.8mm}' +
      '.etq-bxw{margin-top:0.8mm}.etq-bc{width:100%;height:' + bcH + 'mm;display:block}.etq-bc rect{fill:#000}' +
      '.etq-cod{font-weight:600;font-size:' + fsCod + 'mm;font-family:monospace;letter-spacing:0.5px}.etq-fe{font-size:' + fsCod + 'mm;color:#555}' +
      '@media screen{body{background:#eef2f7}.cell{outline:1px solid #e2e8f0;background:#fff}.scr-hint{position:fixed;top:0;left:0;right:0;background:#12263F;color:#fff;padding:8px;text-align:center;font:600 13px system-ui;z-index:9}body{padding-top:40px}}' +
      '@media print{.scr-hint{display:none}}';
    return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Etiquetas de precios</title><style>' + css + '</style></head><body><div class="scr-hint">Si no se abre la impresión, tocá el menú ⋮ y elegí «Imprimir». Ahí podés elegir impresora o «Guardar como PDF».</div>' + cells + '<' + '/body></html>';
  }
  // Impresión por iframe oculto: funciona dentro del APK (WebView) y en navegadores.
  // Dispara el menú de impresión de Android (elegís impresora o «Guardar como PDF»).
  function etqImprimir() {
    if (!ETQ.box.length) { aviso('Agregá al menos una etiqueta', 1); return; }
    if (typeof window.print !== 'function') { etqPreview(); return; }
    aviso('Preparando impresión…', 0);
    var html = etqDocHTML();
    try {
      var old = document.getElementById('etq_ifr'); if (old) old.remove();
      var f = document.createElement('iframe'); f.id = 'etq_ifr';
      f.setAttribute('aria-hidden', 'true');
      f.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;opacity:0;border:0;z-index:-1';
      document.body.appendChild(f);
      var doc = f.contentDocument || (f.contentWindow && f.contentWindow.document);
      if (!doc) { etqPreview(); return; }
      doc.open(); doc.write(html); doc.close();
      var done = false;
      var fire = function () {
        if (done) return; done = true;
        try { f.contentWindow.focus(); f.contentWindow.print(); }
        catch (e) { try { window.print(); } catch (x) { etqPreview(); } }
      };
      f.onload = function () { setTimeout(fire, 350); };
      setTimeout(fire, 1500); // respaldo: si onload no dispara en el WebView
      // Aviso de ayuda por si el WebView no tiene impresión habilitada
      setTimeout(function () { aviso('Si no se abrió el menú de impresión, abrí la tienda desde Chrome para imprimir o guardar el PDF', 0); }, 2600);
    } catch (e) { etqPreview(); }
  }
  // Respaldo visible: muestra las etiquetas a pantalla completa para revisar/compartir por captura
  function etqPreview() {
    var old = document.getElementById('etq_prev'); if (old) old.remove();
    var ov = document.createElement('div'); ov.id = 'etq_prev'; ov.className = 'vv-ov';
    ov.innerHTML = '<div class="etq-bar"><b>Etiquetas (vista previa)</b><button class="etq-x" id="etq_prevx">✕</button></div>' +
      '<div style="flex:1;min-height:0;overflow:auto;background:#eef2f7"><iframe id="etq_prevf" style="width:100%;height:100%;border:0;background:#fff"></iframe></div>';
    document.body.appendChild(ov);
    ov.querySelector('#etq_prevx').onclick = function () { ov.remove(); };
    var f = ov.querySelector('#etq_prevf'); var doc = f.contentDocument || f.contentWindow.document;
    doc.open(); doc.write(etqDocHTML()); doc.close();
    aviso('Tu app no permite imprimir directo. Abrí la tienda desde Chrome, o sacá captura de pantalla.', 0);
  }
  // ---- PDF (para APK/WebView y compartir por WhatsApp) ----
  var _jspdfP = null;
  function etqLoadJsPDF() {
    if (window.jspdf && window.jspdf.jsPDF) return Promise.resolve();
    if (_jspdfP) return _jspdfP;
    _jspdfP = new Promise(function (ok, ko) {
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      s.onload = function () { (window.jspdf && window.jspdf.jsPDF) ? ok() : ko(new Error('jsPDF')); };
      s.onerror = function () { ko(new Error('No se pudo cargar el generador de PDF (sin internet o bloqueado)')); };
      document.head.appendChild(s);
      setTimeout(function () { ko(new Error('El generador de PDF tardó demasiado')); }, 12000);
    });
    return _jspdfP;
  }
  function etqBarWidths(txt) {
    txt = String(txt == null ? '' : txt); var codes = [104], sum = 104, i, v;
    for (i = 0; i < txt.length; i++) { v = txt.charCodeAt(i) - 32; if (v < 0 || v > 94) v = 0; codes.push(v); sum += v * (i + 1); }
    codes.push(sum % 103); codes.push(106);
    var arr = [], c, k, pat; for (c = 0; c < codes.length; c++) { pat = C128[codes[c]] || C128[0]; for (k = 0; k < pat.length; k++) arr.push({ w: parseInt(pat[k], 10), black: (k % 2 === 0) }); }
    return arr;
  }
  function etqDrawLabel(doc, p, hot, x, y, cw, ch) {
    var padL = 1.4, cx = x + cw / 2, inW = cw - 2 * padL;
    if (hot) { doc.setFillColor(255, 246, 218); doc.setDrawColor(245, 158, 11); doc.setLineWidth(0.4); doc.rect(x + 0.5, y + 0.5, cw - 1, ch - 1, 'FD'); }
    else { doc.setDrawColor(200); doc.setLineWidth(0.1); doc.rect(x + 0.5, y + 0.5, cw - 1, ch - 1); }
    // Precio (grande, arriba)
    var prPt = etqClamp(ch * 0.85, 7, 90);
    doc.setFont('helvetica', 'bold');
    var precio = '' + money(p.precio);
    for (; prPt > 6; prPt--) { doc.setFontSize(prPt); if (doc.getTextWidth(precio) <= inW) break; }
    doc.setFontSize(prPt);
    if (hot) doc.setTextColor(180, 83, 9); else doc.setTextColor(18, 38, 63);
    var yPr = y + 1.2 + prPt * 0.3528 * 0.8;
    doc.text(precio, cx, yPr, { align: 'center' });
    // Descripción (medio)
    var nomPt = etqClamp(ch * 0.40, 5, 36); doc.setFont('helvetica', 'normal'); doc.setFontSize(nomPt); doc.setTextColor(30, 41, 59);
    var lines = doc.splitTextToSize('' + (p.nom || ''), inW).slice(0, 2);
    var yN = yPr + prPt * 0.3528 * 0.55 + nomPt * 0.3528 * 0.9;
    doc.text(lines, cx, yN, { align: 'center' });
    // Código de barra (abajo) + número (chico)
    var codPt = etqClamp(ch * 0.22, 4, 11), bcH = etqClamp(ch * 0.20, 3.5, 16);
    var bars = etqBarWidths(p.cod), tot = 0, b; for (b = 0; b < bars.length; b++) tot += bars[b].w;
    var mu = inW / tot, bx = x + padL, byTop = y + ch - 1.2 - codPt * 0.3528 - bcH;
    doc.setFillColor(0, 0, 0);
    for (b = 0; b < bars.length; b++) { if (bars[b].black) doc.rect(bx, byTop, bars[b].w * mu, bcH, 'F'); bx += bars[b].w * mu; }
    doc.setFont('helvetica', 'normal'); doc.setFontSize(codPt); doc.setTextColor(90, 90, 90);
    doc.text('' + (p.cod || ''), cx, y + ch - 1.4, { align: 'center' });
  }
  async function etqPDF() {
    await etqLoadJsPDF();
    var JS = window.jspdf.jsPDF;
    var fmt = ETQ.hoja === 'oficio' ? [216, 330] : 'a4';
    var doc = new JS({ unit: 'mm', format: fmt, orientation: 'portrait', compress: true });
    var pw = ETQ.hoja === 'oficio' ? 216 : 210, phh = ETQ.hoja === 'oficio' ? 330 : 297, mL = 6, mT = 6;
    var m = ETQMAP[ETQ.size] || [3, 8], cols = m[0], rows = m[1];
    var cw = (pw - 2 * mL) / cols, ch = (phh - 2 * mT) / rows, per = cols * rows;
    var prods = etqProds(), byId = {}; prods.forEach(function (p) { byId[p.id] = p; });
    var idx = 0;
    ETQ.box.forEach(function (bx) {
      var p = byId[bx.id]; if (!p) return;
      var pos = idx % per; if (idx > 0 && pos === 0) doc.addPage(fmt, 'portrait');
      var c = pos % cols, rr = Math.floor(pos / cols);
      etqDrawLabel(doc, p, bx.resaltar, mL + c * cw, mT + rr * ch, cw, ch);
      idx++;
    });
    return doc;
  }
  async function etqCompartir() {
    if (!ETQ.box.length) { aviso('Agregá al menos una etiqueta', 1); return; }
    aviso('Generando PDF…', 0);
    var doc; try { doc = await etqPDF(); } catch (e) { aviso('No se pudo generar el PDF: ' + (e.message || e), 1); return; }
    var blob = doc.output('blob'), nombre = 'etiquetas-precios.pdf';
    var file = null; try { file = new File([blob], nombre, { type: 'application/pdf' }); } catch (e) { }
    // 1) Compartir archivo (WhatsApp) si el dispositivo lo permite
    try {
      if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        await navigator.share({ files: [file], title: 'Etiquetas de precios', text: 'Etiquetas de precios' });
        return;
      }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    // 2) Descargar el PDF (y avisar cómo mandarlo por WhatsApp)
    try {
      var url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = nombre; document.body.appendChild(a); a.click();
      setTimeout(function () { try { URL.revokeObjectURL(url); a.remove(); } catch (e) { } }, 5000);
      aviso('PDF listo. Abrí WhatsApp → 📎 Adjuntar → Documento → elegí «etiquetas-precios.pdf»', 0);
    } catch (e) {
      try { window.open(URL.createObjectURL(blob), '_blank'); } catch (x) { aviso('No se pudo generar el PDF', 1); }
    }
  }
  function etqAbrir() {
    if (document.getElementById('etq_ov')) return;
    css();
    var prods = etqProds();
    var cats = Array.from(new Set(prods.map(function (p) { return p.cat; }).filter(Boolean))).sort();
    var ov = document.createElement('div'); ov.className = 'etq-ov'; ov.id = 'etq_ov';
    ov.innerHTML = '<div class="etq-bar"><b>🏷️ Etiquetas de precios</b><button class="etq-x" id="etq_cerrar" aria-label="Cerrar">✕</button></div>' +
      '<div class="etq-body"><div class="etq-ctrl">' +
      '<div class="etq-add"><input id="etq_add" placeholder="Código o descripción, y Enter"><button class="btn sm" id="etq_addbtn">Agregar</button></div>' +
      '<div class="etq-filtros">' +
      '<select id="etq_cat"><option value="">Todas las categorías</option>' + cats.map(function (c) { return '<option>' + e(c) + '</option>'; }).join('') + '</select>' +
      '<select id="etq_prov"><option value="">Todos los proveedores</option></select>' +
      '<select id="etq_ncompra"><option value="">Todas las compras</option></select>' +
      '<label class="etq-dt">Desde<input type="date" id="etq_desde"></label>' +
      '<label class="etq-dt">Hasta<input type="date" id="etq_hasta"></label>' +
      '</div><div id="etq_lista" class="etq-lista"></div></div>' +
      '<div class="etq-right"><div class="etq-opts">' +
      '<label>Tamaño etiqueta<select id="etq_size">' + ETQSIZES.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === ETQ.size ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select></label>' +
      '<label>Hoja<select id="etq_hoja"><option value="A4"' + (ETQ.hoja === 'A4' ? ' selected' : '') + '>A4</option><option value="oficio"' + (ETQ.hoja === 'oficio' ? ' selected' : '') + '>Oficio</option></select></label>' +
      '<button class="btn" id="etq_share">📄 PDF / WhatsApp</button><button class="btn ghost" id="etq_print_btn">🖨️ Imprimir</button><button class="btn ghost" id="etq_vaciar">Vaciar</button>' +
      '</div><div class="mut" style="font-size:11px;margin-top:-2px">En el celular (app) usá <b>📄 PDF / WhatsApp</b>. «Imprimir» funciona desde la PC o Chrome.</div>' +
      '<div class="etq-boxhd"><b>Etiquetas a imprimir (<span id="etq_n">0</span>)</b><span class="mut" style="font-size:12px">🔆 resalta el precio</span></div><div id="etq_box" class="etq-boxgrid"></div></div></div>';
    document.body.appendChild(ov);
    ov.querySelector('#etq_cerrar').onclick = function () { ov.remove(); };
    var addI = ov.querySelector('#etq_add');
    function doAdd() { var q = (addI.value || '').trim(); if (!q) return; var ql = q.toLowerCase(); var hit = etqProds().filter(function (p) { return String(p.cod).toLowerCase() === ql || (p.nom || '').toLowerCase().indexOf(ql) >= 0; }); if (!hit.length) { aviso('No encontré ese producto', 1); return; } hit.forEach(function (p) { etqBoxAdd(p.id); }); addI.value = ''; etqRenderBox(); }
    addI.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); doAdd(); } });
    ov.querySelector('#etq_addbtn').onclick = doAdd;
    ['etq_cat', 'etq_prov', 'etq_ncompra', 'etq_desde', 'etq_hasta'].forEach(function (id) { ov.querySelector('#' + id).onchange = etqRenderLista; });
    ov.querySelector('#etq_size').onchange = function () { ETQ.size = this.value; };
    ov.querySelector('#etq_hoja').onchange = function () { ETQ.hoja = this.value; };
    ov.querySelector('#etq_print_btn').onclick = etqImprimir;
    ov.querySelector('#etq_share').onclick = etqCompartir;
    ov.querySelector('#etq_vaciar').onclick = function () { ETQ.box = []; etqRenderBox(); };
    etqRenderLista(); etqRenderBox();
    etqCargarCompras(function (C) {
      var o2 = document.getElementById('etq_ov'); if (!o2) return;
      var provs = Array.from(new Set(C.map(function (r) { return r.Proveedor; }).filter(Boolean))).sort();
      var ps = o2.querySelector('#etq_prov'); if (ps) provs.forEach(function (p) { var o = document.createElement('option'); o.textContent = p; ps.appendChild(o); });
      var nc = o2.querySelector('#etq_ncompra'); if (nc) C.slice().reverse().forEach(function (r) { var o = document.createElement('option'); o.value = r.ID; o.textContent = 'Compra ' + String(r.ID).slice(0, 6) + (r.Proveedor ? ' · ' + r.Proveedor : '') + (r.Fecha ? ' · ' + etqFmt(r.Fecha) : ''); nc.appendChild(o); });
    });
  }
  // Botón en el Panel de admin, junto a Abonos / Soporte remoto / Tomar pedido
  function etqBoton() {
    try {
      var btns = [].slice.call(document.querySelectorAll('button, a'));
      var ref = btns.find(function (b) { return /Soporte remoto|Tomar pedido|Módulos y pagos|Abonos/.test(b.textContent || ''); });
      if (!ref || !ref.parentNode) return;
      var cont = ref.parentNode; if (cont.querySelector('.etq-open')) return;
      var b = document.createElement('button'); b.className = (ref.className || 'btn') + ' etq-open'; b.type = 'button'; b.textContent = '🏷️ Etiquetas precios';
      b.onclick = etqAbrir; cont.appendChild(b);
    } catch (e) { }
  }
  setInterval(etqBoton, 2500); setTimeout(etqBoton, 900);

  // ===================== 📊 MONITOREO (panel admin) =====================
  // Chequeos en vivo SIN claves: no se guarda ninguna credencial de Neon ni token de Cloudflare en la app.
  var MON_MOTOR = 'https://mimundo-api.mimundo-154.workers.dev/rpc';
  var MON_IV = null;
  function monPing(url, opts) {
    var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
    return fetch(url, Object.assign({ cache: 'no-store' }, opts || {})).then(
      function (r) { return { ok: true, ms: Math.round(((window.performance && performance.now) ? performance.now() : Date.now()) - t0), code: r.status }; },
      function () { return { ok: false, ms: Math.round(((window.performance && performance.now) ? performance.now() : Date.now()) - t0) }; }
    );
  }
  function monFmtDT(iso) { if (!iso) return '—'; var d = new Date(iso); if (isNaN(d)) return '' + iso; return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function monSetCard(id, res) {
    var ov = document.getElementById('mon_ov'); if (!ov) return; var el = ov.querySelector('#mon_' + id); if (!el) return;
    el.className = 'mon-card ' + (res.ok ? 'up' : 'down');
    var v = el.querySelector('.mon-val'); if (v) v.innerHTML = (res.ok ? '✅ En línea' : '❌ Sin respuesta') + ' <small>' + res.ms + ' ms</small>';
  }
  // Inventario de servicios/herramientas: plan, versión, gratis/pago y aviso de escalado.
  // Referencia (revisión 15/12/2026). El consumo en vivo se ve en cada panel (Neon/Cloudflare).
  var MON_SERVICIOS = [
    { n: '🗄️ Neon (PostgreSQL)', uso: 'Base de datos: destacados, cotizaciones, etiquetas', plan: 'Gratis (Free)', lim: '~190 hs de cómputo/mes · 0,5 GB', est: 'warn', nota: 'Al 15/12: ~92 hs (~48% del mes) y 0,04 GB. Va bien, pero si el uso sigue subiendo conviene pasar a Launch (US$19/mes).' },
    { n: '☁️ Cloudflare — Sitio (Pages)', uso: 'Entrega del sitio por CDN', plan: 'Gratis (Free)', lim: 'Ancho de banda ilimitado en Free', est: 'ok', nota: 'El plan gratuito alcanza para el tráfico actual.' },
    { n: '⚙️ Cloudflare — Motor (Worker)', uso: 'API «mimundo-api»: puente a la base y al backend', plan: 'Gratis (Free)', lim: '100.000 solicitudes/día', est: 'ok', nota: 'Si superás 100k solicitudes diarias, pasar a Workers Paid (US$5/mes). Verificá el conteo en el panel de Cloudflare.' },
    { n: '🤖 Cloudflare — IA (Workers AI)', uso: 'Funciones con inteligencia artificial', plan: 'Gratis con cupo', lim: 'Cupo diario gratis de «neurons»', est: 'ok', nota: 'Gratis hasta el cupo diario; si lo superás se cobra por uso. Revisá el consumo de IA en Cloudflare → Workers AI.' },
    { n: '📜 Google Apps Script', uso: 'Backend: lógica del sistema y planillas', plan: 'Gratis', lim: '200 versiones por proyecto · cuotas diarias de Google', est: 'alert', nota: 'El proyecto va por ~188/200 versiones. Conviene limpiar versiones viejas pronto (Historial del proyecto) para no quedarte sin margen.' },
    { n: '📊 Google Sheets', uso: 'Datos del sistema (productos, pedidos, usuarios)', plan: 'Gratis', lim: '~10 millones de celdas por planilla', est: 'ok', nota: 'Sin problemas para el volumen actual.' }
  ];
  function monServicios() {
    var ov = document.getElementById('mon_ov'); if (!ov) return; var box = ov.querySelector('#mon_srv'); if (!box) return;
    var ico = { ok: '🟢', warn: '🟡', alert: '🔴' }, txt = { ok: 'Dentro del plan gratuito', warn: 'Vigilar — acercándose al límite', alert: 'Requiere acción pronto' };
    var hayAviso = MON_SERVICIOS.some(function (s) { return s.est !== 'ok'; });
    box.innerHTML = (hayAviso ? '<div class="mon-aviso">⚠️ Hay servicios que conviene revisar o escalar (ver 🟡 y 🔴 abajo).</div>' : '<div class="mon-aviso ok">✅ Todos los servicios están dentro del plan gratuito.</div>') +
      MON_SERVICIOS.map(function (s) {
        return '<div class="mon-srv ' + s.est + '"><div class="mon-srv-h"><b>' + s.n + '</b><span class="mon-badge">' + s.plan + '</span></div>' +
          '<div class="mon-srv-u">' + e(s.uso) + '</div>' +
          '<div class="mon-srv-l"><span>' + ico[s.est] + ' ' + txt[s.est] + '</span><span class="mut">Límite: ' + e(s.lim) + '</span></div>' +
          '<div class="mon-srv-n">' + e(s.nota) + '</div></div>';
      }).join('');
  }
  function monRun() {
    var ov = document.getElementById('mon_ov'); if (!ov) return;
    var now = new Date(); var te = ov.querySelector('#mon_time'); if (te) te.textContent = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2) + ':' + ('0' + now.getSeconds()).slice(-2);
    var checks = [
      { id: 'sitio', run: function () { return monPing(location.origin + '/app?mon=' + Date.now(), { method: 'HEAD' }); } },
      { id: 'motor', run: function () { return monPing(MON_MOTOR, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fn: '__ping', args: [] }) }); } },
      { id: 'neon', run: function () { var t0 = (window.performance && performance.now) ? performance.now() : Date.now(); return (typeof api === 'function' ? api('destPortada') : Promise.reject()).then(function () { return { ok: true, ms: Math.round(((window.performance && performance.now) ? performance.now() : Date.now()) - t0) }; }, function () { return { ok: false, ms: Math.round(((window.performance && performance.now) ? performance.now() : Date.now()) - t0) }; }); } }
    ];
    checks.forEach(function (c) { var el = ov.querySelector('#mon_' + c.id); if (el) { el.className = 'mon-card checking'; var v = el.querySelector('.mon-val'); if (v) v.textContent = '⏳ verificando…'; } c.run().then(function (res) { monSetCard(c.id, res); }); });
    monServicios();
  }
  function monAbrir() {
    if (document.getElementById('mon_ov')) return;
    css();
    var ov = document.createElement('div'); ov.className = 'mon-ov'; ov.id = 'mon_ov';
    ov.innerHTML = '<div class="mon-bar"><div><b>📊 Monitoreo del sistema</b><div class="mut2">Última verificación: <span id="mon_time">—</span></div></div><div style="display:flex;gap:8px"><button class="mon-btn" id="mon_ref">🔄 Actualizar</button><button class="mon-x" id="mon_x" aria-label="Cerrar">✕</button></div></div>' +
      '<div class="mon-body">' +
      '<div><div class="mon-h">Estado de los servicios</div><div class="mon-grid">' +
      '<div class="mon-card checking" id="mon_sitio"><div class="mon-nom">🌐 Sitio web (CDN Cloudflare)</div><div class="mon-val">—</div></div>' +
      '<div class="mon-card checking" id="mon_motor"><div class="mon-nom">⚙️ Motor API (Cloudflare Worker)</div><div class="mon-val">—</div></div>' +
      '<div class="mon-card checking" id="mon_neon"><div class="mon-nom">🗄️ Base de datos (Neon)</div><div class="mon-val">—</div></div>' +
      '<div class="mon-card up" id="mon_app"><div class="mon-nom">📱 Aplicación</div><div class="mon-val">✅ Cargada</div></div>' +
      '</div></div>' +
      '<div><div class="mon-h">Servicios, planes y versiones</div><div id="mon_srv" class="mon-srvbox"></div>' +
      '<div class="mut" style="font-size:11px;margin-top:8px">Referencia (última revisión 15/12/2026). El consumo exacto y en vivo se ve en cada panel: Neon y Cloudflare. No se guarda ninguna clave de esos servicios dentro de la app.</div></div>' +
      '</div>';
    document.body.appendChild(ov);
    ov.querySelector('#mon_x').onclick = function () { if (MON_IV) { clearInterval(MON_IV); MON_IV = null; } ov.remove(); };
    ov.querySelector('#mon_ref').onclick = monRun;
    monRun();
    if (MON_IV) clearInterval(MON_IV);
    MON_IV = setInterval(function () { if (document.getElementById('mon_ov')) monRun(); else { clearInterval(MON_IV); MON_IV = null; } }, 30000);
  }
  function monBoton() {
    try {
      // El Monitoreo va DENTRO del panel del Creador (junto al botón Directorio), no en el panel admin.
      var ref = document.getElementById('dir_cr');
      if (!ref || !ref.parentNode) return;
      var cont = ref.parentNode; if (cont.querySelector('.mon-open')) return;
      var b = document.createElement('button'); b.className = (ref.className || 'btn sm ghost') + ' mon-open'; b.type = 'button'; b.textContent = '📊 Monitoreo';
      b.onclick = monAbrir; cont.appendChild(b);
    } catch (e) { }
  }
  setInterval(monBoton, 2500); setTimeout(monBoton, 1000);

  /* ===================== CARGA MANUAL DE COMPRAS ===================== */
  var CMP = { rows: [] };
  function cmpProds() { return (S && S.tienda && S.tienda.productos) || []; }
  function cmpFindProd(q) {
    q = String(q || '').trim().toLowerCase(); if (!q) return null;
    var arr = cmpProds();
    return arr.find(function (p) { return String(p.Codigo || '').toLowerCase() === q; })
      || arr.find(function (p) { return String(p.ID || '').toLowerCase() === q; })
      || arr.find(function (p) { return String(p.Nombre || '').toLowerCase() === q; })
      || arr.find(function (p) { return String(p.Nombre || '').toLowerCase().indexOf(q) >= 0; }) || null;
  }
  function cmpProvs() {
    var C = ETQCOMP || [];
    return Array.from(new Set(C.map(function (r) { return r.Proveedor; }).filter(Boolean))).sort();
  }
  function cmpBlank() { return { pid: '', cod: '', nom: '', cant: 1, costo: 0, iva: 21 }; }
  function cmpCalc(r) { var base = (Number(r.cant) || 0) * (Number(r.costo) || 0); var imp = base * (Number(r.iva) || 0) / 100; return { base: base, imp: imp, tot: base + imp }; }
  function cmpTotals() {
    var neto = 0, iva = 0; CMP.rows.forEach(function (r) { var c = cmpCalc(r); neto += c.base; iva += c.imp; });
    var ov = document.getElementById('cmp_ov'); var perc = ov ? (Number(ov.querySelector('#cmp_perc').value) || 0) : 0;
    var percImp = neto * perc / 100; return { neto: neto, iva: iva, perc: percImp, total: neto + iva + percImp };
  }
  function cmpRenderRows() {
    var tb = document.getElementById('cmp_rows'); if (!tb) return; tb.innerHTML = '';
    CMP.rows.forEach(function (r, i) {
      var c = cmpCalc(r);
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td style="text-align:center;color:#666">' + (i + 1) + '</td>' +
        '<td><input list="cmp_prodlist" value="' + e(r.cod || r.nom) + '" data-i="' + i + '" class="cmp_prod" style="width:100%;border:1px solid #d8d8cf;border-radius:5px;padding:5px"></td>' +
        '<td style="background:#a6e6df"><input type="number" value="' + r.cant + '" data-i="' + i + '" class="cmp_cant" style="width:70px;border:none;background:transparent;text-align:center;padding:5px;font-weight:700"></td>' +
        '<td><input type="number" step="0.01" value="' + r.costo + '" data-i="' + i + '" class="cmp_costo" style="width:100px;border:1px solid #d8d8cf;border-radius:5px;padding:5px;text-align:right"></td>' +
        '<td style="text-align:center"><select data-i="' + i + '" class="cmp_iva" style="padding:4px;border:1px solid #ccc;border-radius:4px">' + [21, 10.5, 27, 0].map(function (o) { return '<option value="' + o + '"' + (o == r.iva ? ' selected' : '') + '>' + o + '%</option>'; }).join('') + '</select></td>' +
        '<td style="text-align:right;font-weight:700;color:#13379b">' + money(c.base) + '</td>' +
        '<td style="text-align:right;color:#c81818">' + money(c.imp) + '</td>' +
        '<td style="text-align:right;font-weight:700">' + money(c.tot) + '</td>' +
        '<td style="text-align:center"><button data-i="' + i + '" class="cmp_del" style="background:#f3d6d6;border:none;border-radius:5px;color:#b91c1c;font-weight:700;padding:4px 8px;cursor:pointer">✕</button></td>';
      tb.appendChild(tr);
    });
    cmpRenderTot();
  }
  function cmpRenderTot() {
    var t = cmpTotals();
    var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
    set('cmp_tn', money(t.neto)); set('cmp_ti', money(t.iva)); set('cmp_tp', money(t.perc)); set('cmp_tt', money(t.total));
    set('cmp_cnt', CMP.rows.length);
  }
  function cmpBindRows() {
    var tb = document.getElementById('cmp_rows'); if (!tb) return;
    tb.querySelectorAll('.cmp_prod').forEach(function (inp) {
      inp.onchange = function () { var i = +this.dataset.i; var p = cmpFindProd(this.value); if (p) { CMP.rows[i].pid = p.ID; CMP.rows[i].cod = p.Codigo || p.ID; CMP.rows[i].nom = p.Nombre; if (!Number(CMP.rows[i].costo)) CMP.rows[i].costo = Number(p.PrecioUnidad) || 0; } else { CMP.rows[i].pid = ''; CMP.rows[i].nom = this.value; } cmpRenderRows(); cmpBindRows(); };
    });
    tb.querySelectorAll('.cmp_cant').forEach(function (inp) { inp.oninput = function () { CMP.rows[+this.dataset.i].cant = Number(this.value) || 0; cmpRenderTot(); }; });
    tb.querySelectorAll('.cmp_costo').forEach(function (inp) { inp.oninput = function () { CMP.rows[+this.dataset.i].costo = Number(this.value) || 0; cmpRenderTot(); }; });
    tb.querySelectorAll('.cmp_iva').forEach(function (sel) { sel.onchange = function () { CMP.rows[+this.dataset.i].iva = Number(this.value) || 0; cmpRenderRows(); cmpBindRows(); }; });
    tb.querySelectorAll('.cmp_del').forEach(function (b) { b.onclick = function () { CMP.rows.splice(+this.dataset.i, 1); cmpRenderRows(); cmpBindRows(); }; });
  }
  function cmpAddRow() { CMP.rows.push(cmpBlank()); cmpRenderRows(); cmpBindRows(); }
  function cmpGuardar() {
    if (!(S && S.token)) { aviso('Tenés que estar con sesión de administrador', 1); return; }
    var ov = document.getElementById('cmp_ov'); if (!ov) return;
    var prov = (ov.querySelector('#cmp_prov').value || '').trim();
    var fact = (ov.querySelector('#cmp_fact').value || '').trim();
    var fecha = ov.querySelector('#cmp_fecha').value;
    var obs = (ov.querySelector('#cmp_obs').value || '').trim();
    var valid = CMP.rows.filter(function (r) { return r.pid && Number(r.cant) > 0; });
    if (!prov) { aviso('Poné el proveedor', 1); return; }
    if (!valid.length) { aviso('Agregá al menos un producto del catálogo', 1); return; }
    var noProd = CMP.rows.filter(function (r) { return !r.pid; });
    if (noProd.length && !confirm(noProd.length + ' renglón(es) no coinciden con un producto del catálogo y se van a omitir. ¿Continuar?')) return;
    var btn = ov.querySelector('#cmp_save'); btn.disabled = true; btn.textContent = 'Guardando…';
    var fechaISO = fecha ? new Date(fecha + 'T12:00:00').toISOString() : new Date().toISOString();
    var proms = valid.map(function (r) {
      var c = cmpCalc(r);
      var obj = { Fecha: fechaISO, Proveedor: prov, Factura: fact, ProductoID: r.pid, Cantidad: Number(r.cant), Costo: Number(r.costo), Total: c.base, Notas: obs };
      return call('guardar', S.token, 'Compras', obj);
    });
    Promise.all(proms).then(function (res) {
      ETQCOMP = null; // forzar recarga del cache de compras
      aviso('✅ Compra guardada: ' + valid.length + ' producto(s) registrados en Mi mundo', 0);
      CMP.rows = []; ov.querySelector('#cmp_fact').value = ''; ov.querySelector('#cmp_obs').value = '';
      cmpRenderRows(); cmpBindRows();
      btn.disabled = false; btn.textContent = '💾 Guardar compra en Mi mundo';
    }).catch(function (x) {
      aviso('Error al guardar: ' + ((x && x.message) || x), 1);
      btn.disabled = false; btn.textContent = '💾 Guardar compra en Mi mundo';
    });
  }
  function cmpAbrir() {
    if (document.getElementById('cmp_ov')) return;
    css();
    if (!ETQCOMP) { try { etqCargarCompras(function () { var dl = document.getElementById('cmp_provlist'); if (dl) dl.innerHTML = cmpProvs().map(function (p) { return '<option value="' + e(p) + '">'; }).join(''); }); } catch (e) { } }
    CMP.rows = [cmpBlank()];
    var ov = document.createElement('div'); ov.className = 'etq-ov'; ov.id = 'cmp_ov';
    var prodOpts = cmpProds().map(function (p) { return '<option value="' + e(p.Codigo || p.ID) + '">' + e(p.Nombre) + '</option>'; }).join('');
    var today = new Date(); var td = today.getFullYear() + '-' + ('0' + (today.getMonth() + 1)).slice(-2) + '-' + ('0' + today.getDate()).slice(-2);
    ov.innerHTML =
      '<div style="background:#20314f;color:#fff;display:flex;justify-content:space-between;align-items:center;padding:10px 14px"><b style="font-size:16px">🧾 Cargar compra</b><button id="cmp_x" style="background:#33456a;color:#fff;border:none;border-radius:6px;padding:6px 12px;cursor:pointer">✕ Cerrar</button></div>' +
      '<div style="padding:12px 14px;overflow:auto;flex:1;background:#fbfbe9">' +
      '<div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:10px">' +
      '<label>Proveedor<br><input id="cmp_prov" list="cmp_provlist" placeholder="Nombre del proveedor" style="padding:6px;border:1px solid #c9c9bd;border-radius:5px;min-width:220px"></label>' +
      '<label>Factura N°<br><input id="cmp_fact" placeholder="0001-00000001" style="padding:6px;border:1px solid #c9c9bd;border-radius:5px"></label>' +
      '<label>Fecha<br><input id="cmp_fecha" type="date" value="' + td + '" style="padding:6px;border:1px solid #c9c9bd;border-radius:5px"></label>' +
      '<label>Percepción %<br><input id="cmp_perc" type="number" step="0.5" value="0" style="padding:6px;border:1px solid #c9c9bd;border-radius:5px;width:80px"></label>' +
      '</div>' +
      '<datalist id="cmp_provlist">' + cmpProvs().map(function (p) { return '<option value="' + e(p) + '">'; }).join('') + '</datalist>' +
      '<datalist id="cmp_prodlist">' + prodOpts + '</datalist>' +
      '<button id="cmp_add" style="background:#1f9d57;color:#fff;border:none;border-radius:6px;padding:7px 14px;cursor:pointer;font-weight:700;margin-bottom:8px">➕ Agregar producto</button>' +
      '<div style="background:#fff;border:1px solid #cfcfc4;border-radius:8px;overflow:auto">' +
      '<table style="border-collapse:collapse;width:100%;min-width:720px"><thead><tr style="background:#f0f0e8">' +
      ['#', 'Producto (código o nombre)', 'Cant.', 'Costo U.', 'IVA', 'Neto', 'IVA $', 'Total', ''].map(function (h) { return '<th style="border:1px solid #e3e3da;padding:6px;font-size:12px">' + h + '</th>'; }).join('') +
      '</tr></thead><tbody id="cmp_rows"></tbody></table></div>' +
      '<div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:12px;align-items:center">' +
      '<div>Productos: <b id="cmp_cnt">0</b></div>' +
      '<div>Neto: <b id="cmp_tn" style="color:#13379b">$0.00</b></div>' +
      '<div>IVA: <b id="cmp_ti" style="color:#c81818">$0.00</b></div>' +
      '<div>Percepción: <b id="cmp_tp">$0.00</b></div>' +
      '<div style="background:#000;color:#fff;padding:6px 14px;border-radius:6px">TOTAL: <b id="cmp_tt" style="font-size:18px">$0.00</b></div>' +
      '</div>' +
      '<div style="margin-top:12px"><label>Notas<br><input id="cmp_obs" placeholder="Observaciones (opcional)" style="padding:6px;border:1px solid #c9c9bd;border-radius:5px;width:100%;max-width:480px"></label></div>' +
      '<div style="margin-top:14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
      '<button id="cmp_save" style="background:#1f9d57;color:#fff;border:none;border-radius:8px;padding:10px 20px;cursor:pointer;font-weight:700;font-size:15px">💾 Guardar compra en Mi mundo</button>' +
      '<span class="mut" style="font-size:12px">Se registra una fila por producto en tu hoja <b>Compras</b> (queda en el historial y alimenta las fechas de precios). El stock y la cuenta corriente se suman en el próximo paso.</span>' +
      '</div>' +
      '</div>';
    document.body.appendChild(ov);
    ov.querySelector('#cmp_x').onclick = function () { ov.remove(); };
    ov.querySelector('#cmp_add').onclick = cmpAddRow;
    ov.querySelector('#cmp_perc').oninput = cmpRenderTot;
    ov.querySelector('#cmp_save').onclick = cmpGuardar;
    cmpRenderRows(); cmpBindRows();
  }
  function cmpBoton() {
    try {
      var btns = [].slice.call(document.querySelectorAll('button, a'));
      var ref = btns.find(function (b) { return /Soporte remoto|Tomar pedido|Módulos y pagos|Abonos/.test(b.textContent || ''); });
      if (!ref || !ref.parentNode) return;
      var cont = ref.parentNode; if (cont.querySelector('.cmp-open')) return;
      var b = document.createElement('button'); b.className = (ref.className || 'btn') + ' cmp-open'; b.type = 'button'; b.textContent = '🧾 Cargar compra';
      b.onclick = cmpAbrir; cont.appendChild(b);
    } catch (e) { }
  }
  setInterval(cmpBoton, 2500); setTimeout(cmpBoton, 950);
})();
