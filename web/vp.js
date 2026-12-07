/* =====================================================================
   🧾 Tomar pedido (vendedor y dueño) · 📋 Reclamos y sugerencias (dueño)
   ⚡ Pedido rápido y 📲 app para el cliente
   ===================================================================== */
(function () {
  if (window.__mmVP) return; window.__mmVP = 1;
  var TVP = '🧾 Tomar pedido', TREC = '📋 Reclamos y sugerencias';
  var APK = 'https://github.com/MIMUNDO-sys/mimundo-pantalla/releases/latest/download/mimundo-tienda.apk';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $m(n) { return '$' + Number(n || 0).toLocaleString('es-AR', { maximumFractionDigits: 2 }); }
  function hayS() { return typeof S !== 'undefined' && S; }
  function rol() { return hayS() && S.user ? S.user.Rol : ''; }
  function tk() { return (hayS() && S.token) || ''; }
  function aviso(m, e) { try { toast(m, e); } catch (x) { alert(m); } }
  function rpc() { return api.apply(null, arguments); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function fch(f) { var d = new Date(f); return isNaN(d) ? String(f || '').slice(0, 10) : d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: '2-digit' }); }
  function foto(u) { try { return typeof img === 'function' ? img(u) : u; } catch (e) { return u; } }
  var TIPOS = { reclamo: '⚠️ Reclamo', sugerencia: '💡 Sugerencia', observacion: '📝 Observación' };

  var CSS = '#vp{--vp:#0f766e}#vp .card{background:#fff;border:1px solid var(--line,#e2e8f0);border-radius:14px;padding:12px;margin-bottom:10px}#vp h3{margin:0 0 6px;color:var(--navy,#12263F)}'
    + '#vp .bus{display:flex;gap:8px;align-items:center}#vp .bus input{flex:1;min-width:0;padding:11px 12px;border:1px solid #cbd5e1;border-radius:12px;font:inherit;font-size:16px}'
    + '#vp .chips{display:flex;gap:6px;overflow-x:auto;padding:6px 0;-webkit-overflow-scrolling:touch}#vp .chips button{flex:none;border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:6px 11px;font:600 13px system-ui;cursor:pointer;white-space:nowrap}#vp .chips button.on{background:var(--navy,#12263F);color:#fff;border-color:transparent}'
    + '#vp .pl{display:flex;flex-direction:column;gap:6px}#vp .pr{display:flex;gap:10px;align-items:center;padding:8px;border:1px solid #eef2f7;border-radius:12px;background:#fff}#vp .pr img{width:52px;height:52px;object-fit:cover;border-radius:10px;background:#f1f5f9;flex:none}#vp .pr .i{flex:1;min-width:0}#vp .pr b{display:block;font-size:14px;line-height:1.2}#vp .pr small{color:#64748b;font-size:12px}'
    + '#vp .pz{font-weight:800;color:var(--navy,#12263F)}#vp .ant{text-decoration:line-through;color:#94a3b8;font-size:12px;margin-left:4px}#vp .bd{display:inline-block;border-radius:999px;padding:1px 7px;font:700 11px system-ui;margin:2px 4px 0 0}#vp .of{background:#fee2e2;color:#b91c1c}#vp .sk{background:#dcfce7;color:#166534}#vp .sk0{background:#f1f5f9;color:#64748b}#vp .fr{background:#fef3c7;color:#92400e}'
    + '#vp .add{flex:none;border:0;border-radius:12px;background:var(--vp);color:#fff;font:800 20px system-ui;width:44px;height:44px;cursor:pointer}#vp .add:disabled{background:#cbd5e1}'
    + '#vp .cli{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}#vp .cli b{font-size:16px}#vp .sel{max-height:260px;overflow:auto;border:1px solid #e2e8f0;border-radius:12px;margin-top:6px}#vp .sel div{padding:10px;border-bottom:1px solid #f1f5f9;cursor:pointer}#vp .sel div:hover{background:#f8fafc}'
    + '#vp .ped{border:1px dashed #cbd5e1;border-radius:12px;padding:8px;margin:6px 0;font-size:13px}#vp .ped .h{display:flex;justify-content:space-between;gap:6px;font-weight:700}'
    + '#vp .ct{position:sticky;bottom:0;z-index:5;background:#fff;border:2px solid var(--vp);border-radius:16px;padding:10px;box-shadow:0 -6px 18px rgba(0,0,0,.08)}#vp .ct .ln{display:flex;align-items:center;gap:6px;padding:5px 0;border-bottom:1px solid #f1f5f9;font-size:14px}#vp .ct .ln span{flex:1;min-width:0}'
    + '#vp .q{display:flex;align-items:center;gap:4px}#vp .q button{width:30px;height:30px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;font:700 16px system-ui;cursor:pointer}#vp .q input{width:46px;text-align:center;padding:4px;border:1px solid #cbd5e1;border-radius:8px;font:inherit}#vp .md{font:600 11px system-ui;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;padding:4px 6px;cursor:pointer}'
    + '#vp .tot{display:flex;justify-content:space-between;font-size:18px;font-weight:800;margin:8px 0}#vp textarea,#vp select{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:8px;font:inherit}#vp .big{width:100%;border:0;border-radius:12px;padding:13px;background:var(--vp);color:#fff;font:800 16px system-ui;cursor:pointer}#vp .big:disabled{opacity:.6}'
    + '#vp .nc{flex:none;border:0;border-radius:12px;background:var(--vp);color:#fff;font:700 14px system-ui;padding:11px 12px;cursor:pointer;white-space:nowrap}#vp .sd{margin-top:8px}#vp .sdb{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;border-radius:12px;padding:10px;background:#f0fdf4;border:1px solid #bbf7d0}#vp .sdb.debe{background:#fff7ed;border-color:#fed7aa}#vp .sdb .m{font:800 20px system-ui}'
    + '.vp-ov .rc{border:1px solid #e2e8f0;border-radius:12px;padding:9px;margin:6px 0;font-size:14px}.vp-ov .rc .h{display:flex;justify-content:space-between;gap:6px;font-weight:700}.vp-ov .pill{display:inline-block;border-radius:999px;padding:1px 8px;font:700 11px system-ui}.vp-ov .pe{background:#fef3c7;color:#92400e}.vp-ov .ap{background:#dcfce7;color:#166534}.vp-ov .re{background:#fee2e2;color:#b91c1c}.vp-ov .tp2{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 8px}.vp-ov .tp2 button{border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:6px 10px;font:600 13px system-ui;cursor:pointer}.vp-ov .tp2 button.on{background:#12263F;color:#fff}.vp-ov .bx.ancho{max-width:640px}.vp-ov .md{font:600 12px system-ui;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;padding:6px 8px;cursor:pointer}'
    + '#vp .acc{display:flex;gap:6px;flex-wrap:wrap}#vp .acc button{border:1px solid #cbd5e1;background:#fff;border-radius:10px;padding:8px 10px;font:600 13px system-ui;cursor:pointer}'
    + '.vp-ov{position:fixed;inset:0;z-index:2147483600;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:12px}.vp-ov .bx{background:#fff;border-radius:16px;max-width:460px;width:100%;max-height:92vh;overflow:auto;padding:16px;font:15px system-ui}.vp-ov h3{margin:0 0 8px}.vp-ov textarea,.vp-ov input,.vp-ov select{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:9px;font:inherit;margin:4px 0 8px}.vp-ov .tp{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px}.vp-ov .tp button{border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:7px 11px;font:inherit;cursor:pointer}.vp-ov .tp button.on{background:#12263F;color:#fff}.vp-ov .ac{display:flex;gap:8px;margin-top:8px}.vp-ov .ac button,.vp-ov .ac a{flex:1;border:0;border-radius:10px;padding:11px;font:700 14px system-ui;cursor:pointer;text-align:center;text-decoration:none}.vp-ov .g{background:#0f766e;color:#fff}.vp-ov .c{background:#e2e8f0;color:#0f172a}.vp-ov .w{background:#25D366;color:#fff}.vp-ov .o{background:#12263F;color:#fff}.vp-ov img.f{max-width:100%;border-radius:10px}'
    + '#vprap{background:linear-gradient(135deg,#fff7ed,#ecfeff);border:1px solid #fed7aa;border-radius:16px;padding:12px;margin:10px 0}#vprap h3{margin:0 0 6px;color:#9a3412}#vprap .fq{display:flex;gap:8px;overflow-x:auto;padding:4px 0}#vprap .fq button{flex:none;border:1px solid #e2e8f0;background:#fff;border-radius:12px;padding:8px 10px;font:600 13px system-ui;cursor:pointer;max-width:160px;text-align:left}#vprap .fq small{display:block;color:#64748b;font-weight:400}#vprap .acc{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}#vprap .acc button{border:0;border-radius:10px;padding:9px 12px;font:700 13px system-ui;cursor:pointer;background:#0f766e;color:#fff}#vprap .acc button.l{background:#fff;color:#0f172a;border:1px solid #cbd5e1}';
  function css() { if (document.getElementById('vp_css')) return; var s = document.createElement('style'); s.id = 'vp_css'; s.textContent = CSS; document.head.appendChild(s); }
  function ov(html) { css(); var o = document.createElement('div'); o.className = 'vp-ov'; o.innerHTML = '<div class="bx">' + html + '</div>'; o.onclick = function (e) { if (e.target === o) o.remove(); }; document.body.appendChild(o); return o; }

  // ---------- foto achicada (reclamos) ----------
  function achicar(file) {
    return new Promise(function (ok, mal) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { var M = 900, w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, M / Math.max(w, h)); var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.72)); };
      im.onerror = function () { URL.revokeObjectURL(u); mal(new Error('No se pudo leer la foto.')); };
      im.src = u;
    });
  }
  // ---------- reclamo / sugerencia / observación ----------
  window.vpReclamo = function (o) {
    o = o || {}; var tipo = o.tipo || (rol() === 'cliente' ? 'reclamo' : 'observacion'), fotoD = '';
    var x = ov('<h3>' + (o.titulo || '📋 Contale al dueño') + '</h3>' + (o.cliente ? '<div class="mut" style="margin-bottom:6px">Cliente: <b>' + esc(o.cliente) + '</b></div>' : '')
      + '<div class="tp">' + Object.keys(TIPOS).map(function (k) { return '<button type="button" data-t="' + k + '" class="' + (k === tipo ? 'on' : '') + '">' + TIPOS[k] + '</button>'; }).join('') + '</div>'
      + '<label>Producto (opcional)</label><input id="vpr_p" maxlength="120" placeholder="Ej: yogur frutilla 1 L" value="' + esc(o.producto || '') + '">'
      + '<label>¿Qué pasó o qué sugerís?</label><textarea id="vpr_t" rows="4" maxlength="1000" placeholder="Ej: le llegó un paquete roto / pide que traigan otra marca"></textarea>'
      + '<label style="display:block;margin-bottom:8px">📷 Foto (opcional) <input type="file" accept="image/*" id="vpr_f" style="margin:4px 0"></label><div id="vpr_pv"></div>'
      + '<div class="ac"><button class="g" id="vpr_ok">Enviar</button><button class="c" id="vpr_x">Cancelar</button></div>');
    x.querySelectorAll('.tp button').forEach(function (b) { b.onclick = function () { tipo = b.getAttribute('data-t'); x.querySelectorAll('.tp button').forEach(function (y) { y.classList.toggle('on', y === b); }); }; });
    x.querySelector('#vpr_f').onchange = function () { var f = this.files[0]; if (!f) return; achicar(f).then(function (d) { fotoD = d; x.querySelector('#vpr_pv').innerHTML = '<img class="f" src="' + d + '">'; }).catch(function (e) { aviso(e.message, 1); }); };
    x.querySelector('#vpr_x').onclick = function () { x.remove(); };
    x.querySelector('#vpr_ok').onclick = function () {
      var b = this, t = x.querySelector('#vpr_t').value.trim(); if (t.length < 3) return x.querySelector('#vpr_t').focus();
      b.disabled = true; b.textContent = 'Enviando…';
      rpc('recCrear', tk(), { tipo: tipo, texto: t, producto: x.querySelector('#vpr_p').value.trim(), clienteId: o.clienteId || '', pedidoId: o.pedidoId || '', foto: fotoD })
        .then(function () { x.remove(); aviso('✅ Enviado. El dueño ya recibió el aviso.'); if (o.listo) o.listo(); })
        .catch(function (e) { b.disabled = false; b.textContent = 'Enviar'; aviso(e.message, 1); });
    };
  };
  // ---------- compartir la app ----------
  window.vpCompartirApp = function () {
    rpc('vpAppLink', tk()).then(function (l) {
      try { if (S.tienda && S.tienda.empresa && S.tienda.empresa.nombre && !S.tc) l.tienda = S.tienda.empresa.nombre; } catch (e) { }
      var txt = '📲 ¡Te invito a la app de ' + l.tienda + '! Mirá precios y ofertas 🔥, hacé tu pedido cuando quieras, repetí tu último pedido en un toque y recibí avisos de promociones.\n\nInstalala desde acá: ' + l.web + '\n\n🤖 Android (descarga directa): ' + l.apk;
      var x = ov('<h3>📲 Compartí la app con tus clientes</h3><p class="mut" style="margin-top:0">Con el link se instala en Android y iPhone. Para Android también tenés la descarga directa de la app.</p>'
        + '<label>Link de la app</label><input readonly value="' + esc(l.web) + '"><label>Descarga Android (APK)</label><input readonly value="' + esc(l.apk) + '">'
        + '<div class="ac"><a class="w" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(txt) + '">💬 WhatsApp</a><button class="o" id="vpa_sh">📤 Compartir</button></div><div class="ac"><button class="c" id="vpa_cp">📋 Copiar mensaje</button><button class="c" id="vpa_x">Cerrar</button></div>');
      x.querySelector('#vpa_x').onclick = function () { x.remove(); };
      x.querySelector('#vpa_cp').onclick = function () { try { navigator.clipboard.writeText(txt).then(function () { aviso('Mensaje copiado ✔'); }); } catch (e) { prompt('Copiá:', txt); } };
      x.querySelector('#vpa_sh').onclick = function () { if (navigator.share) navigator.share({ title: 'App de ' + l.tienda, text: txt }).catch(function () { }); else window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank'); };
    }).catch(function (e) { aviso(e.message, 1); });
  };

  // =====================================================================
  // 🧾 TOMAR PEDIDO
  // =====================================================================
  var V = null;   // { d: datos, cli, hist, cart:[{id,modo,cant}], filtro, cat, q }
  function prod(id) { return V.d.productos.find(function (p) { return p.ID === id; }); }
  function precio(p, modo) { return modo === 'bulto' && p.PrecioBulto > 0 ? p.PrecioBulto : p.PrecioUnidad; }
  function stockTxt(p) { if (p.Stock === '' || p.Tipo === 'Servicio') return ''; return p.Stock > 0 ? '<span class="bd sk">Stock ' + p.Stock + '</span>' : '<span class="bd sk0">Sin stock</span>'; }
  function sinStock(p) { return p.Stock !== '' && p.Tipo !== 'Servicio' && p.Stock <= 0; }
  function frecDe(id) { return V.hist && V.hist.frecuentes.find(function (f) { return f.id === id; }); }
  function filaProd(p) {
    var of = V.d.ofertas[p.ID], fr = frecDe(p.ID);
    return '<div class="pr">' + (p.Imagen ? '<img loading="lazy" src="' + esc(foto(p.Imagen)) + '" alt="">' : '<img alt="">') + '<div class="i"><b>' + esc(p.Nombre) + '</b>'
      + '<span class="pz">' + $m(p.PrecioUnidad) + '</span>' + (of && of.ant ? '<span class="ant">' + $m(of.ant) + '</span>' : '') + (p.PrecioBulto > 0 ? ' <small>· bulto x' + (p.UnidadesBulto || '?') + ' ' + $m(p.PrecioBulto) + '</small>' : '')
      + '<div>' + (of ? '<span class="bd of">' + esc(of.t) + '</span>' : '') + stockTxt(p) + (fr ? '<span class="bd fr">⭐ Lo pidió ' + fr.veces + ' ' + (fr.veces === 1 ? 'vez' : 'veces') + '</span>' : '') + (p.Categoria ? '<small>' + esc(p.Categoria) + '</small>' : '') + '</div></div>'
      + (V.d.yo.rol === 'admin' ? '<button class="md" data-of="' + esc(p.ID) + '" title="Oferta">🔥</button>' : '')
      + '<button class="add" data-add="' + esc(p.ID) + '"' + (sinStock(p) ? ' disabled title="Sin stock"' : '') + '>+</button></div>';
  }
  function lista() {
    var P = V.d.productos, q = norm(V.q), t = q.split(/\s+/).filter(Boolean), r;
    r = P.filter(function (p) {
      if (V.cat && p.Categoria !== V.cat) return false;
      if (V.filtro === 'oferta' && !V.d.ofertas[p.ID]) return false;
      if (V.filtro === 'stock' && sinStock(p)) return false;
      if (V.filtro === 'frec' && !frecDe(p.ID)) return false;
      if (!t.length) return true;
      var h = norm(p.Nombre + ' ' + p.Codigo + ' ' + p.Categoria + ' ' + p.Descripcion); return t.every(function (w) { return h.indexOf(w) >= 0; });
    });
    var pun = function (p) { var f = frecDe(p.ID); return (f ? 1000 + f.veces * 10 : 0) + (V.d.ofertas[p.ID] ? 300 : 0) + (V.d.top[p.ID] || 0) - (sinStock(p) ? 5000 : 0); };
    r.sort(function (a, b) { return pun(b) - pun(a) || a.Nombre.localeCompare(b.Nombre); });
    var rel = [];
    if (t.length && r.length) {   // relacionados: misma categoría que lo encontrado
      var cats = {}; r.slice(0, 5).forEach(function (p) { if (p.Categoria) cats[p.Categoria] = 1; });
      var ids = {}; r.forEach(function (p) { ids[p.ID] = 1; });
      rel = P.filter(function (p) { return cats[p.Categoria] && !ids[p.ID] && !sinStock(p); }).sort(function (a, b) { return pun(b) - pun(a); }).slice(0, 8);
    }
    var box = document.getElementById('vp_l'); if (!box) return;
    box.innerHTML = (r.length ? '<div class="pl">' + r.slice(0, 60).map(filaProd).join('') + '</div>' + (r.length > 60 ? '<p class="mut">Mostrando 60 de ' + r.length + '. Escribí más para achicar la búsqueda.</p>' : '') : '<p class="mut">No hay productos con ese filtro.</p>')
      + (rel.length ? '<h3 style="margin-top:12px;font-size:15px">🔗 Relacionados</h3><div class="pl">' + rel.map(filaProd).join('') + '</div>' : '');
  }
  function agregar(id, cant, modo) {
    var p = prod(id); if (!p) return; modo = modo || 'unidad'; cant = cant || 1;
    var l = V.cart.find(function (x) { return x.id === id && x.modo === modo; }); if (l) l.cant += cant; else V.cart.push({ id: id, modo: modo, cant: cant });
    carrito(); aviso('➕ ' + p.Nombre);
  }
  function total() { return V.cart.reduce(function (a, l) { var p = prod(l.id); return a + (p ? precio(p, l.modo) * l.cant : 0); }, 0); }
  function carrito() {
    var c = document.getElementById('vp_ct'); if (!c) return;
    if (!V.cart.length) { c.style.display = 'none'; return; } c.style.display = '';
    c.innerHTML = '<b>🛒 Pedido' + (V.cli ? ' de ' + esc(V.cli.Nombre) : '') + '</b>' + V.cart.map(function (l, i) {
      var p = prod(l.id); if (!p) return '';
      return '<div class="ln"><span>' + esc(p.Nombre) + '<br><small class="mut">' + $m(precio(p, l.modo)) + ' c/u</small></span>' + (p.PrecioBulto > 0 ? '<button class="md" data-md="' + i + '">' + (l.modo === 'bulto' ? 'Bulto' : 'Unidad') + '</button>' : '')
        + '<div class="q"><button data-m="' + i + '">−</button><input inputmode="numeric" data-c="' + i + '" value="' + l.cant + '"><button data-p="' + i + '">+</button></div></div>';
    }).join('') + '<div class="tot"><span>Total</span><span>' + $m(total()) + '</span></div>'
      + '<div class="row" style="gap:6px;flex-wrap:wrap"><select id="vp_pago" style="flex:1;min-width:130px"><option>Efectivo</option><option>Transferencia</option><option>Mercado Pago</option><option>Cuenta corriente</option></select></div>'
      + '<textarea id="vp_nt" rows="2" placeholder="Observaciones del pedido (horario de entrega, marca, etc.)" style="margin:6px 0">' + esc(V.notas || '') + '</textarea>'
      + '<button class="big" id="vp_env">Enviar pedido</button>';
    c.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { var l = V.cart[+b.getAttribute('data-m')]; l.cant--; if (l.cant <= 0) V.cart.splice(+b.getAttribute('data-m'), 1); carrito(); }; });
    c.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { V.cart[+b.getAttribute('data-p')].cant++; carrito(); }; });
    c.querySelectorAll('[data-c]').forEach(function (i) { i.onchange = function () { var n = Math.floor(Number(i.value)); var k = +i.getAttribute('data-c'); if (!(n > 0)) V.cart.splice(k, 1); else V.cart[k].cant = n; carrito(); }; });
    c.querySelectorAll('[data-md]').forEach(function (b) { b.onclick = function () { var l = V.cart[+b.getAttribute('data-md')]; l.modo = l.modo === 'bulto' ? 'unidad' : 'bulto'; carrito(); }; });
    c.querySelector('#vp_nt').oninput = function () { V.notas = this.value; };
    c.querySelector('#vp_env').onclick = enviar;
  }
  function ubicacion() {
    return new Promise(function (ok) {
      if (!navigator.geolocation) return ok({});
      navigator.geolocation.getCurrentPosition(function (p) { ok({ lat: p.coords.latitude, lng: p.coords.longitude }); }, function () { ok({}); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
    });
  }
  function enviar() {
    if (!V.cli) { aviso('Primero elegí el cliente', 1); document.getElementById('vp_cb').focus(); return; }
    var b = document.getElementById('vp_env'), pago = document.getElementById('vp_pago').value; b.disabled = true; b.textContent = V.d.yo.rol === 'admin' ? 'Enviando…' : '📍 Confirmando tu ubicación…';
    (V.d.yo.rol === 'admin' ? Promise.resolve({}) : ubicacion()).then(function (pos) {
      b.textContent = 'Enviando…';
      return rpc('vpPedido', tk(), { clienteId: V.cli.ID, items: V.cart.map(function (l) { return { id: l.id, modo: l.modo, cant: l.cant }; }), notas: V.notas || '', pago: pago, posVendedor: pos });
    }).then(function (r) {
      var n = V.cli.Nombre; V.cart = []; V.notas = ''; carrito();
      var x = ov('<h3>✅ Pedido ' + esc(r.id) + ' enviado</h3><p>Pedido de <b>' + esc(n) + '</b> por <b>' + $m(r.total) + '</b>. Ya le llegó al dueño.</p><div class="ac"><button class="g" id="vpk">Seguir</button></div>');
      x.querySelector('#vpk').onclick = function () { x.remove(); };
      elegirCli(V.cli.ID);
    }).catch(function (e) { b.disabled = false; b.textContent = 'Enviar pedido'; aviso(e.message, 1); });
  }
  function repetir(items) {
    var faltan = [];
    items.forEach(function (it) { var p = prod(it.id); if (!p || sinStock(p)) { faltan.push(it.n); return; } agregar(it.id, it.cant, it.modo); });
    if (faltan.length) aviso('No se agregaron (sin stock o ya no están): ' + faltan.join(', '), 1);
    var c = document.getElementById('vp_ct'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }
  function pintarCli() {
    var b = document.getElementById('vp_cli'); if (!b) return;
    if (!V.cli) { b.innerHTML = ''; return; }
    var h = V.hist;
    b.innerHTML = '<div class="card"><div class="cli"><div><b>👤 ' + esc(V.cli.Nombre) + '</b><br><small class="mut">' + esc([V.cli.Direccion, V.cli.Telefono].filter(Boolean).join(' · ')) + '</small></div><button class="md" id="vp_camb">Cambiar</button></div>'
      + (V.cli.Notas ? '<p class="mut" style="margin:6px 0 0">📝 ' + esc(V.cli.Notas) + '</p>' : '')
      + '<div id="vp_sd" class="sd">' + saldoHtml() + '</div>'
      + (!h ? '<p class="mut">Cargando historial…</p>' :
        '<div class="acc" style="margin-top:8px">' + (h.pedidos.length ? '<button id="vp_rep">🔁 Repetir último pedido</button>' : '') + '<button id="vp_obs">📝 Observación / reclamo del cliente</button></div>'
        + (h.frecuentes.length ? '<h3 style="font-size:15px;margin-top:10px">⭐ Lo que más pide</h3><div class="chips">' + h.frecuentes.slice(0, 12).map(function (f) { return '<button data-fq="' + esc(f.id) + '">' + esc(f.n) + ' ×' + f.veces + '</button>'; }).join('') + '</div>' : '')
        + '<details style="margin-top:6px"><summary><b>🧾 Historial de compras (' + h.pedidos.length + ')</b></summary>' + (h.pedidos.length ? h.pedidos.map(function (p, i) {
          return '<div class="ped"><div class="h"><span>' + fch(p.fecha) + ' · ' + esc(p.estado || '') + '</span><span>' + $m(p.total) + '</span></div><div class="mut">' + p.items.map(function (it) { return it.cant + '× ' + esc(it.n); }).join(', ') + '</div><button class="md" data-rp="' + i + '" style="margin-top:4px">🔁 Repetir este</button></div>';
        }).join('') : '<p class="mut">Todavía no tiene pedidos registrados.</p>') + '</details>'
        + (h.reclamos && h.reclamos.length ? '<details><summary><b>📋 Observaciones anteriores (' + h.reclamos.length + ')</b></summary>' + h.reclamos.map(function (r) { return '<div class="ped"><b>' + (TIPOS[r.tipo] || '') + '</b> · ' + fch(r.ts) + ' · ' + (r.estado === 'resuelto' ? '✅ Resuelto' : '⏳ Pendiente') + '<div>' + esc(r.texto) + '</div>' + (r.respuesta ? '<div class="mut">↳ ' + esc(r.respuesta) + '</div>' : '') + '</div>'; }).join('') + '</details>' : ''))
      + '</div>';
    saldoBotones();
    b.querySelector('#vp_camb').onclick = function () { V.cli = null; V.hist = null; if (V.filtro === 'frec') V.filtro = ''; pintarCli(); document.getElementById('vp_cs').style.display = ''; document.getElementById('vp_cb').value = ''; buscarCli(''); lista(); };
    if (!h) return;
    var rp = b.querySelector('#vp_rep'); if (rp) rp.onclick = function () { repetir(h.pedidos[0].items); };
    b.querySelector('#vp_obs').onclick = function () { window.vpReclamo({ clienteId: V.cli.ID, cliente: V.cli.Nombre, tipo: 'observacion', titulo: '📝 Observación del cliente', listo: function () { elegirCli(V.cli.ID); } }); };
    b.querySelectorAll('[data-fq]').forEach(function (x) { x.onclick = function () { agregar(x.getAttribute('data-fq'), 1); }; });
    b.querySelectorAll('[data-rp]').forEach(function (x) { x.onclick = function () { repetir(h.pedidos[+x.getAttribute('data-rp')].items); }; });
  }
  function elegirCli(id) {
    V.cli = V.d.clientes.find(function (c) { return c.ID === id; }) || null; V.hist = null;
    document.getElementById('vp_cs').style.display = V.cli ? 'none' : ''; pintarCli(); carrito();
    if (!V.cli) return;
    if (!V.cli.ubic && V.d.yo.rol !== 'admin') aviso('⚠️ Este cliente no tiene ubicación guardada: para enviar el pedido hay que guardarla en Clientes.', 1);
    V.sal = null; cargarSaldo(id);
    rpc('vpCliente', tk(), id).then(function (h) { if (!V.cli || V.cli.ID !== id) return; V.hist = h; pintarCli(); lista(); }).catch(function (e) { V.hist = { pedidos: [], frecuentes: [], reclamos: [] }; pintarCli(); aviso(e.message, 1); });
  }
  function buscarCli(q) {
    var s = document.getElementById('vp_cl'); if (!s) return; q = norm(q);
    var L = V.d.clientes.filter(function (c) { return !q || norm(c.Nombre + ' ' + c.Telefono + ' ' + c.Direccion).indexOf(q) >= 0; }).slice(0, 40);
    s.innerHTML = L.length ? L.map(function (c) { return '<div data-c="' + esc(c.ID) + '"><b>' + esc(c.Nombre) + '</b><br><small class="mut">' + esc([c.Direccion, c.Telefono].filter(Boolean).join(' · ')) + '</small></div>'; }).join('') : '<div class="mut">' + (V.d.clientes.length ? 'No hay clientes con ese nombre. Tocá ➕ Nuevo cliente para cargarlo.' : 'Todavía no tenés clientes cargados. Tocá ➕ Nuevo cliente.') + '</div>';
    s.querySelectorAll('[data-c]').forEach(function (d) { d.onclick = function () { elegirCli(d.getAttribute('data-c')); }; });
  }
  function chips() {
    var c = document.getElementById('vp_f'); if (!c) return;
    var cats = []; V.d.productos.forEach(function (p) { if (p.Categoria && cats.indexOf(p.Categoria) < 0) cats.push(p.Categoria); }); cats.sort();
    var F = [['', 'Todos'], ['oferta', '🔥 En oferta'], ['stock', '✅ Con stock']]; if (V.cli) F.splice(1, 0, ['frec', '⭐ Lo que pide este cliente']);
    c.innerHTML = F.map(function (f) { return '<button data-f="' + f[0] + '" class="' + (V.filtro === f[0] ? 'on' : '') + '">' + f[1] + '</button>'; }).join('') + cats.map(function (k) { return '<button data-k="' + esc(k) + '" class="' + (V.cat === k ? 'on' : '') + '">' + esc(k) + '</button>'; }).join('');
    c.querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { V.filtro = b.getAttribute('data-f'); chips(); lista(); }; });
    c.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { V.cat = V.cat === b.getAttribute('data-k') ? '' : b.getAttribute('data-k'); chips(); lista(); }; });
  }
  function oferta(id) {
    var p = prod(id), of = V.d.ofertas[id] || {};
    var x = ov('<h3>🔥 Oferta · ' + esc(p.Nombre) + '</h3><p class="mut" style="margin-top:0">El precio que se cobra es el del producto (' + $m(p.PrecioUnidad) + '). Si lo bajaste, poné el precio anterior para que se vea tachado.</p>'
      + '<label>Cartel</label><input id="of_t" maxlength="40" value="' + esc(of.t || '🔥 Oferta') + '" placeholder="🔥 Oferta / 2x1 / -20%"><label>Precio anterior (opcional)</label><input id="of_a" inputmode="decimal" value="' + (of.ant || '') + '"><label>Válida hasta (opcional)</label><input id="of_h" type="date" value="' + esc(of.h || '') + '">'
      + '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="of_av" style="width:auto;margin:0"> 🔔 Avisar a todos los clientes con la app</label>'
      + '<div class="ac"><button class="g" id="of_ok">Guardar</button>' + (V.d.ofertas[id] ? '<button class="c" id="of_q">Quitar oferta</button>' : '') + '<button class="c" id="of_x">Cancelar</button></div>');
    x.querySelector('#of_x').onclick = function () { x.remove(); };
    var fin = function (o) { return function (r) { if (o) V.d.ofertas[id] = o; else delete V.d.ofertas[id]; x.remove(); lista(); aviso(o ? '🔥 Oferta guardada' + (r && r.enviados != null ? ' · aviso enviado a ' + r.enviados + ' dispositivos' : '') : 'Oferta quitada'); }; };
    var q = x.querySelector('#of_q'); if (q) q.onclick = function () { rpc('ofGuardar', tk(), id, null).then(fin(null)).catch(function (e) { aviso(e.message, 1); }); };
    x.querySelector('#of_ok').onclick = function () {
      var o = { texto: x.querySelector('#of_t').value, ant: x.querySelector('#of_a').value, hasta: x.querySelector('#of_h').value }, b = this; b.disabled = true;
      rpc('ofGuardar', tk(), id, o, x.querySelector('#of_av').checked).then(fin({ t: o.texto || '🔥 Oferta', ant: Number(o.ant) || 0, h: o.hasta })).catch(function (e) { b.disabled = false; aviso(e.message, 1); });
    };
  }
  function pantalla() {
    var pb = document.getElementById('pb'); if (!pb) return; css();
    pb.innerHTML = '<div id="vp"><div class="card"><p class="mut">Cargando clientes y productos…</p></div></div>';
    rpc('vpInicio', tk()).then(function (d) {
      if (!document.getElementById('vp')) return;
      var prev = V && V.cart && V.cart.length ? V : null;
      V = { d: d, cli: null, hist: null, cart: prev ? prev.cart : [], filtro: '', cat: '', q: '', notas: prev ? prev.notas : '' };
      document.getElementById('vp').innerHTML =
        '<div class="card"><div class="cli"><h3>🧾 Tomar pedido</h3><div class="acc"><button id="vp_rcb">💵 Recibos</button><button id="vp_sds">📊 Saldos</button><button id="vp_app">📲 Compartir app</button><button id="vp_sug">💡 Sugerencia al dueño</button></div></div>'
        + '<div id="vp_cs"><div class="bus"><input id="vp_cb" placeholder="👤 Buscá el cliente por nombre, teléfono o dirección" autocomplete="off"><button class="nc" id="vp_nc" type="button">➕ Nuevo cliente</button></div><div class="sel" id="vp_cl"></div></div><div id="vp_cli"></div></div>'
        + '<div class="card"><div class="bus"><input id="vp_q" type="search" placeholder="🔎 Buscar producto, código o marca" autocomplete="off"></div><div class="chips" id="vp_f"></div><div id="vp_l"></div></div>'
        + '<div class="ct" id="vp_ct" style="display:none"></div>';
      document.getElementById('vp_cb').oninput = function () { buscarCli(this.value); };
      var tq = null; document.getElementById('vp_q').oninput = function () { var v = this.value; clearTimeout(tq); tq = setTimeout(function () { V.q = v; lista(); }, 150); };
      document.getElementById('vp_app').onclick = window.vpCompartirApp;
      document.getElementById('vp_nc').onclick = function () { nuevoCliente(document.getElementById('vp_cb').value); };
      document.getElementById('vp_rcb').onclick = function () { recibosOv(); };
      document.getElementById('vp_sds').onclick = function () { saldosOv(); };
      document.getElementById('vp_sug').onclick = function () { window.vpReclamo({ tipo: 'sugerencia', titulo: '💡 Sugerencia u observación para el dueño' }); };
      document.getElementById('vp_l').addEventListener('click', function (e) {
        var a = e.target.closest('[data-add]'); if (a) return agregar(a.getAttribute('data-add'), 1);
        var o = e.target.closest('[data-of]'); if (o) oferta(o.getAttribute('data-of'));
      });
      buscarCli(''); chips(); lista(); carrito();
    }).catch(function (e) { pb.innerHTML = '<div class="ped">' + esc(e.message) + '</div>'; });
  }
  // re-armar los filtros cuando cambia el cliente
  var _pc = pintarCli; pintarCli = function () { _pc(); if (V) chips(); };

  // =====================================================================
  // 📋 RECLAMOS Y SUGERENCIAS (dueño)
  // =====================================================================
  var RF = 'pendiente';
  function reclamos() {
    var pb = document.getElementById('pb'); if (!pb) return; css();
    pb.innerHTML = '<div id="vp"><div class="card"><h3>📋 Reclamos, sugerencias y observaciones</h3><p class="mut" style="margin-top:0">Lo que mandan tus vendedores y tus clientes. Respondé y marcalo como resuelto: a quien lo envió le llega el aviso.</p><div class="chips" id="rc_f"></div><div id="rc_l"><p class="mut">Cargando…</p></div></div></div>';
    var f = document.getElementById('rc_f');
    f.innerHTML = [['pendiente', '⏳ Pendientes'], ['resuelto', '✅ Resueltos'], ['', 'Todos']].map(function (x) { return '<button data-e="' + x[0] + '" class="' + (RF === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('');
    f.querySelectorAll('button').forEach(function (b) { b.onclick = function () { RF = b.getAttribute('data-e'); reclamos(); }; });
    rpc('recListar', tk(), RF).then(function (L) {
      var l = document.getElementById('rc_l'); if (!l) return;
      l.innerHTML = L.length ? L.map(function (r) {
        return '<div class="ped" style="border-style:solid"><div class="h"><span>' + (TIPOS[r.tipo] || r.tipo) + (r.cliente ? ' · 👤 ' + esc(r.cliente) : '') + '</span><span>' + (r.estado === 'resuelto' ? '✅' : '⏳') + '</span></div>'
          + '<div class="mut">' + fch(r.ts) + ' · por ' + esc(r.autor) + ' (' + esc(r.autor_rol === 'cliente' ? 'cliente' : r.autor_rol === 'vendedor' ? 'vendedor' : r.autor_rol) + ')' + (r.producto ? ' · 📦 ' + esc(r.producto) : '') + (r.pedido_id ? ' · Pedido ' + esc(r.pedido_id) : '') + '</div>'
          + '<div style="margin:6px 0;white-space:pre-wrap">' + esc(r.texto) + '</div>' + (r.hay_foto ? '<button class="md" data-fo="' + esc(r.id) + '">📷 Ver foto</button> ' : '')
          + (r.respuesta ? '<div class="mut">↳ Tu respuesta: ' + esc(r.respuesta) + '</div>' : '')
          + '<div class="acc" style="margin-top:6px"><button data-rs="' + esc(r.id) + '">' + (r.estado === 'resuelto' ? '✏️ Editar respuesta' : '💬 Responder y resolver') + '</button>' + (r.estado === 'resuelto' ? '<button data-re="' + esc(r.id) + '">↩️ Volver a pendiente</button>' : '') + '</div></div>';
      }).join('') : '<p class="mut">' + (RF === 'pendiente' ? '🎉 No hay nada pendiente.' : 'No hay nada para mostrar.') + '</p>';
      l.querySelectorAll('[data-fo]').forEach(function (b) { b.onclick = function () { rpc('recFoto', tk(), b.getAttribute('data-fo')).then(function (u) { var x = ov('<img class="f" src="' + esc(u) + '"><div class="ac"><button class="c">Cerrar</button></div>'); x.querySelector('button').onclick = function () { x.remove(); }; }).catch(function (e) { aviso(e.message, 1); }); }; });
      l.querySelectorAll('[data-re]').forEach(function (b) { b.onclick = function () { rpc('recResolver', tk(), b.getAttribute('data-re'), 'pendiente', '').then(reclamos).catch(function (e) { aviso(e.message, 1); }); }; });
      l.querySelectorAll('[data-rs]').forEach(function (b) {
        b.onclick = function () {
          var r = L.find(function (y) { return y.id === b.getAttribute('data-rs'); });
          var x = ov('<h3>💬 Responder</h3><div class="mut">' + esc(r.texto) + '</div><textarea rows="3" maxlength="600" placeholder="Ej: Ya lo cambiamos, mañana le llevan uno nuevo">' + esc(r.respuesta || '') + '</textarea><div class="ac"><button class="g">Guardar y resolver</button><button class="c">Cancelar</button></div>');
          var bs = x.querySelectorAll('.ac button'); bs[1].onclick = function () { x.remove(); };
          bs[0].onclick = function () { bs[0].disabled = true; rpc('recResolver', tk(), r.id, 'resuelto', x.querySelector('textarea').value).then(function () { x.remove(); aviso('✅ Resuelto'); reclamos(); }).catch(function (e) { bs[0].disabled = false; aviso(e.message, 1); }); };
        };
      });
    }).catch(function (e) { document.getElementById('rc_l').innerHTML = '<p class="mut">' + esc(e.message) + '</p>'; });
  }


  // =====================================================================
  // ➕ NUEVO CLIENTE · 💰 SALDOS · 💵 RECIBOS DE COBRO (validados por el dueño)
  // =====================================================================
  var EST = { pendiente: ['pe', '⏳ A confirmar por el dueño'], aprobado: ['ap', '✅ Confirmado'], rechazado: ['re', '❌ Rechazado'] };
  function fchh(f) { var d = new Date(f); return isNaN(d) ? '' : d.toLocaleString('es-AR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }); }
  function nuevoCliente(nombre) {
    var vend = V.d.yo.rol !== 'admin';
    var x = ov('<h3>➕ Nuevo cliente</h3>'
      + '<label>Nombre o negocio *</label><input id="nc_n" maxlength="80" value="' + esc(nombre || '') + '">'
      + '<label>Teléfono / WhatsApp</label><input id="nc_t" inputmode="tel" maxlength="20" placeholder="3751123456">'
      + '<label>Dirección</label><input id="nc_d" maxlength="160">'
      + '<label>Correo (opcional)</label><input id="nc_e" type="email" maxlength="80">'
      + '<label>Notas (horario, referencia, etc.)</label><textarea id="nc_o" rows="2" maxlength="300"></textarea>'
      + '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="nc_u" style="width:auto;margin:0"' + (vend ? ' checked' : '') + '> 📍 Estoy en el local del cliente: guardar mi ubicación actual</label>'
      + (vend ? '<p class="mut" style="font-size:12px;margin:0">Para poder enviarle pedidos, el cliente necesita su ubicación.</p>' : '')
      + '<div class="ac"><button class="g" id="nc_ok">Guardar cliente</button><button class="c" id="nc_x">Cancelar</button></div>');
    x.querySelector('#nc_x').onclick = function () { x.remove(); };
    x.querySelector('#nc_n').focus();
    x.querySelector('#nc_ok').onclick = function () {
      var b = this, g = function (i) { return x.querySelector(i).value.trim(); };
      var o = { Nombre: g('#nc_n'), Telefono: g('#nc_t').replace(/[^\d+]/g, ''), Direccion: g('#nc_d'), Email: g('#nc_e'), Notas: g('#nc_o') };
      if (o.Nombre.length < 2) return aviso('Escribí el nombre del cliente.', 1);
      if (o.Email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.Email)) return aviso('El correo no es válido.', 1);
      var usar = x.querySelector('#nc_u').checked;
      b.disabled = true; b.textContent = 'Guardando…';
      (usar ? ubicacion() : Promise.resolve({})).then(function (pos) {
        if (usar && pos.lat == null) aviso('⚠️ No se pudo tomar la ubicación: se guarda sin ubicación.', 1);
        if (pos.lat != null) { o.Lat = pos.lat; o.Lng = pos.lng; }
        return rpc('guardarCliente', tk(), o);
      }).then(function (id) {
        var c = { ID: id, Nombre: o.Nombre, Telefono: o.Telefono, Direccion: o.Direccion, Notas: o.Notas, ubic: o.Lat != null };
        V.d.clientes.unshift(c); x.remove(); aviso('✅ Cliente «' + o.Nombre + '» guardado');
        document.getElementById('vp_cb').value = ''; elegirCli(id);
      }).catch(function (e) { b.disabled = false; b.textContent = 'Guardar cliente'; aviso(e.message, 1); });
    };
  }
  function repSaldo() { var d = document.getElementById('vp_sd'); if (d) { d.innerHTML = saldoHtml(); saldoBotones(); } }
  function cargarSaldo(id) {
    rpc('vpSaldo', tk(), id).then(function (r) { if (!V.cli || V.cli.ID !== id) return; V.sal = r; repSaldo(); })
      .catch(function (e) { if (!V.cli || V.cli.ID !== id) return; V.sal = { error: e.message }; repSaldo(); });
  }
  function saldoHtml() {
    var s = V.sal; if (!s) return '<p class="mut" style="margin:0">💰 Calculando saldo…</p>';
    if (s.error) return '<p class="mut" style="margin:0">💰 No se pudo ver el saldo: ' + esc(s.error) + '</p>';
    var debe = s.saldo > 0.009;
    return '<div class="sdb' + (debe ? ' debe' : '') + '"><div><small class="mut">' + (debe ? '💰 Debe' : (s.saldo < -0.009 ? '💰 A favor del cliente' : '💰 Saldo')) + '</small><div class="m">' + $m(Math.abs(s.saldo)) + '</div>'
      + (s.pendiente > 0 ? '<small style="color:#92400e">⏳ ' + $m(s.pendiente) + ' cobrados, a confirmar por el dueño</small>' : '') + '</div>'
      + '<div class="acc"><button id="vp_rc">🧾 Hacer recibo</button><button id="vp_cta">📄 Ver cuenta</button></div></div>';
  }
  function saldoBotones() {
    var r = document.getElementById('vp_rc'); if (r) r.onclick = function () { recibo(); };
    var c = document.getElementById('vp_cta'); if (c) c.onclick = function () { cuenta(); };
  }
  function recibo() {
    var s = V.sal || {}, cli = V.cli; if (!cli) return;
    var fotoD = '', medio = 'Efectivo', MED = ['Efectivo', 'Transferencia', 'Mercado Pago', 'Cheque', 'Otro'];
    var x = ov('<h3>🧾 Recibo de cobro</h3><p style="margin:0 0 6px"><b>' + esc(cli.Nombre) + '</b>' + (s.saldo > 0 ? ' · debe ' + $m(s.saldo) : '') + '</p>'
      + '<label>Monto cobrado *</label><input id="rc_m" inputmode="decimal" placeholder="0">'
      + (s.saldo > 0 ? '<button type="button" class="md" id="rc_tot" style="margin:-4px 0 8px">Cobrar todo (' + $m(s.saldo) + ')</button>' : '')
      + '<label>Forma de pago</label><div class="tp2">' + MED.map(function (m) { return '<button type="button" data-md="' + m + '" class="' + (m === medio ? 'on' : '') + '">' + m + '</button>'; }).join('') + '</div>'
      + '<label>Nota (opcional)</label><textarea id="rc_n" rows="2" maxlength="300" placeholder="N° de transferencia, cheque, etc."></textarea>'
      + '<label>📷 Foto del comprobante (opcional)</label><input type="file" id="rc_f" accept="image/*"><div id="rc_pv"></div>'
      + (V.d.yo.rol === 'admin' ? '<p class="mut" style="font-size:12px">Como dueño, tu recibo queda confirmado al instante.</p>' : '<p class="mut" style="font-size:12px">El recibo queda <b>a confirmar</b>: el dueño verifica que el dinero llegó y recién ahí se descuenta del saldo.</p>')
      + '<div class="ac"><button class="g" id="rc_ok">Guardar recibo</button><button class="c" id="rc_x">Cancelar</button></div>');
    x.querySelector('#rc_x').onclick = function () { x.remove(); };
    var t = x.querySelector('#rc_tot'); if (t) t.onclick = function () { x.querySelector('#rc_m').value = String(s.saldo).replace('.', ','); };
    x.querySelectorAll('[data-md]').forEach(function (b) { b.onclick = function () { medio = b.getAttribute('data-md'); x.querySelectorAll('[data-md]').forEach(function (y) { y.classList.toggle('on', y === b); }); }; });
    x.querySelector('#rc_f').onchange = function () { var f = this.files[0]; if (!f) return; achicar(f).then(function (d) { fotoD = d; x.querySelector('#rc_pv').innerHTML = '<img class="f" src="' + d + '">'; }).catch(function (e) { aviso(e.message, 1); }); };
    x.querySelector('#rc_m').focus();
    x.querySelector('#rc_ok').onclick = function () {
      var v = String(x.querySelector('#rc_m').value).trim(); var m = Number(/,/.test(v) ? v.replace(/\./g, '').replace(',', '.') : v);
      if (!(m > 0)) return aviso('Escribí el monto cobrado.', 1);
      var b = this; b.disabled = true; b.textContent = 'Guardando…';
      rpc('vpReciboCrear', tk(), { clienteId: cli.ID, monto: m, medio: medio, nota: x.querySelector('#rc_n').value, foto: fotoD }).then(function (r) {
        x.remove(); if (V.cli && V.cli.ID === cli.ID && r.saldo) { V.sal = r.saldo; repSaldo(); }
        comprobante({ numero: r.numero, cliente: cli.Nombre, tel: cli.Telefono, monto: m, medio: medio, estado: r.estado, saldo: r.saldo ? r.saldo.saldo : null });
      }).catch(function (e) { b.disabled = false; b.textContent = 'Guardar recibo'; aviso(e.message, 1); });
    };
  }
  function comprobante(o) {
    var tienda = String(document.title || '').replace(/^Mi mundo\s*[–-]\s*/, '') || 'la tienda';
    var txt = '🧾 Recibo N° ' + o.numero + ' · ' + tienda + '\nCliente: ' + o.cliente + '\nRecibimos: ' + $m(o.monto) + ' (' + o.medio + ')\nFecha: ' + new Date().toLocaleString('es-AR')
      + (o.estado === 'pendiente' ? '\n⏳ Sujeto a confirmación de la tienda.' : '') + (o.saldo != null && o.estado !== 'pendiente' ? '\nSaldo actual: ' + $m(o.saldo) : '') + '\n¡Gracias!';
    var tel = String(o.tel || '').replace(/\D/g, ''); if (tel.length === 10) tel = '549' + tel;
    var x = ov('<h3>✅ Recibo N° ' + o.numero + ' guardado</h3><p style="margin:0 0 8px">' + (o.estado === 'pendiente' ? '⏳ Le avisamos al dueño para que confirme el cobro.' : '✅ Cobro confirmado.') + '</p><pre style="white-space:pre-wrap;background:#f8fafc;border-radius:10px;padding:10px;font:14px system-ui">' + esc(txt) + '</pre>'
      + '<div class="ac"><a class="w" target="_blank" rel="noopener" href="https://wa.me/' + tel + '?text=' + encodeURIComponent(txt) + '">📲 Mandar al cliente</a><button class="c" id="cp_x">Listo</button></div>');
    x.querySelector('#cp_x').onclick = function () { x.remove(); };
  }
  function filaRecibo(r, adm) {
    var e = EST[r.estado] || ['pe', r.estado];
    return '<div class="rc"><div class="h"><span>N° ' + esc(r.numero) + ' · ' + esc(r.cliente) + '</span><span>' + $m(r.monto) + '</span></div>'
      + '<div class="mut" style="font-size:12px">' + fchh(r.ts) + ' · ' + esc(r.medio) + ' · cobró ' + esc(r.vendedor) + '</div>'
      + '<span class="pill ' + e[0] + '">' + e[1] + '</span>' + (r.revisor && r.estado !== 'pendiente' ? ' <small class="mut">por ' + esc(r.revisor) + ' ' + fchh(r.revisado) + '</small>' : '')
      + (r.nota ? '<div>📝 ' + esc(r.nota) + '</div>' : '') + (r.motivo ? '<div style="color:#b91c1c">Motivo: ' + esc(r.motivo) + '</div>' : '')
      + '<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">' + (r.foto ? '<button class="md" data-rf="' + esc(r.id) + '">📷 Ver comprobante</button>' : '')
      + (adm && r.estado === 'pendiente' ? '<button class="md" data-ok="' + esc(r.id) + '" style="background:#dcfce7">✅ Confirmar cobro</button><button class="md" data-no="' + esc(r.id) + '" style="background:#fee2e2">❌ Rechazar</button>' : '')
      + (adm && r.estado !== 'pendiente' ? '<button class="md" data-dz="' + esc(r.id) + '">↩️ Volver a pendiente</button>' : '') + '</div></div>';
  }
  function botonesRecibo(box, L, luego) {
    box.querySelectorAll('[data-rf]').forEach(function (b) { b.onclick = function () { rpc('vpReciboFoto', tk(), b.getAttribute('data-rf')).then(function (u) { var y = ov('<img class="f" src="' + esc(u) + '"><div class="ac"><button class="c">Cerrar</button></div>'); y.querySelector('button').onclick = function () { y.remove(); }; }).catch(function (e) { aviso(e.message, 1); }); }; });
    box.querySelectorAll('[data-ok]').forEach(function (b) { b.onclick = function () { var r = L.find(function (y) { return y.id === b.getAttribute('data-ok'); }); if (!confirm('¿Confirmás que recibiste ' + $m(r.monto) + ' de ' + r.cliente + '?')) return; b.disabled = true; rpc('vpReciboValidar', tk(), r.id, true, '').then(function () { aviso('✅ Cobro confirmado'); luego(); }).catch(function (e) { b.disabled = false; aviso(e.message, 1); }); }; });
    box.querySelectorAll('[data-no]').forEach(function (b) { b.onclick = function () { var r = L.find(function (y) { return y.id === b.getAttribute('data-no'); }); var m = prompt('¿Por qué rechazás el recibo N° ' + r.numero + '? (le llega a ' + r.vendedor + ')'); if (!m) return; rpc('vpReciboValidar', tk(), r.id, false, m).then(function () { aviso('❌ Recibo rechazado'); luego(); }).catch(function (e) { aviso(e.message, 1); }); }; });
    box.querySelectorAll('[data-dz]').forEach(function (b) { b.onclick = function () { rpc('vpReciboValidar', tk(), b.getAttribute('data-dz'), null, '').then(luego).catch(function (e) { aviso(e.message, 1); }); }; });
  }
  function cuenta() {
    var s = V.sal, cli = V.cli; if (!s || s.error || !cli) return; var adm = V.d.yo.rol === 'admin';
    var x = ov('<h3>📄 Cuenta de ' + esc(cli.Nombre) + '</h3><div id="ct_b"></div><div class="ac">' + (adm ? '<button class="o" id="ct_aj">± Ajustar saldo</button>' : '') + '<button class="c" id="ct_x">Cerrar</button></div>');
    x.querySelector('.bx').classList.add('ancho');
    var pinta = function () {
      s = V.sal; var b = x.querySelector('#ct_b');
      b.innerHTML = '<p><b>Saldo: ' + $m(s.saldo) + '</b> <small class="mut">= compras en cuenta corriente ' + $m(s.cargos) + (s.ajustes ? ' + ajustes ' + $m(s.ajustes) : '') + ' − cobros confirmados ' + $m(s.pagos) + '</small></p>'
        + '<details open><summary><b>💵 Recibos y ajustes (' + s.recibos.length + ')</b></summary>' + (s.recibos.length ? s.recibos.map(function (r) { return r.tipo === 'ajuste' ? '<div class="rc"><div class="h"><span>± Ajuste · ' + esc(r.nota) + '</span><span>' + $m(r.monto) + '</span></div><small class="mut">' + fchh(r.ts) + ' · ' + esc(r.vendedor) + '</small></div>' : filaRecibo(r, adm); }).join('') : '<p class="mut">Sin recibos.</p>') + '</details>'
        + '<details><summary><b>🛒 Compras en cuenta corriente (' + s.pedidos.length + ')</b></summary>' + (s.pedidos.length ? s.pedidos.map(function (p) { return '<div class="rc"><div class="h"><span>' + fch(p.fecha) + ' · ' + esc(p.estado) + '</span><span>' + $m(p.total) + '</span></div><small class="mut">Pedido ' + esc(p.id) + '</small></div>'; }).join('') : '<p class="mut">Ningún pedido en cuenta corriente.</p>') + '</details>';
      botonesRecibo(b, s.recibos, function () { rpc('vpSaldo', tk(), cli.ID).then(function (r) { V.sal = r; pinta(); repSaldo(); }); });
    };
    pinta();
    x.querySelector('#ct_x').onclick = function () { x.remove(); };
    var aj = x.querySelector('#ct_aj'); if (aj) aj.onclick = function () {
      var m = prompt('Monto a sumar a la deuda (ej: saldo anterior 15000). Para descontar, usá negativo (ej: -2000):'); if (!m) return;
      var n = Number(/,/.test(m) ? String(m).replace(/\./g, '').replace(',', '.') : m); if (!n) return aviso('Monto inválido.', 1);
      var nota = prompt('Motivo del ajuste:', 'Saldo anterior') || 'Ajuste';
      rpc('vpAjusteSaldo', tk(), cli.ID, n, nota).then(function (r) { V.sal = r; pinta(); repSaldo(); aviso('Saldo ajustado'); }).catch(function (e) { aviso(e.message, 1); });
    };
  }
  var RE = 'pendiente';
  function recibosOv() {
    css(); var adm = rol() === 'admin';
    var x = ov('<h3>💵 Recibos de cobro</h3><p class="mut" style="margin-top:0">' + (adm ? 'Confirmá los cobros de tus vendedores cuando verifiques que el dinero llegó. Recién ahí se descuentan del saldo del cliente.' : 'Tus recibos y si el dueño ya los confirmó.') + '</p><div class="tp2" id="re_f"></div><div id="re_l"><p class="mut">Cargando…</p></div><div class="ac"><button class="c" id="re_x">Cerrar</button></div>');
    x.querySelector('.bx').classList.add('ancho');
    x.querySelector('#re_x').onclick = function () { x.remove(); };
    var carga = function () {
      x.querySelector('#re_f').innerHTML = [['pendiente', '⏳ A confirmar'], ['aprobado', '✅ Confirmados'], ['rechazado', '❌ Rechazados'], ['', 'Todos']].map(function (f) { return '<button data-e="' + f[0] + '" class="' + (RE === f[0] ? 'on' : '') + '">' + f[1] + '</button>'; }).join('');
      x.querySelectorAll('#re_f button').forEach(function (b) { b.onclick = function () { RE = b.getAttribute('data-e'); carga(); }; });
      var l = x.querySelector('#re_l'); l.innerHTML = '<p class="mut">Cargando…</p>';
      rpc('vpRecibos', tk(), RE).then(function (L) {
        var tot = L.reduce(function (a, r) { return a + r.monto; }, 0);
        l.innerHTML = L.length ? '<p class="mut">' + L.length + ' recibos · ' + $m(tot) + '</p>' + L.map(function (r) { return filaRecibo(r, adm); }).join('') : '<p class="mut">No hay recibos acá.</p>';
        botonesRecibo(l, L, function () { carga(); if (V && V.cli) cargarSaldo(V.cli.ID); });
      }).catch(function (e) { l.innerHTML = '<p class="mut">' + esc(e.message) + '</p>'; });
    };
    carga();
    return x;
  }
  window.vpRecibosOv = recibosOv;
  function saldosOv() {
    var x = ov('<h3>📊 Clientes con saldo</h3><div id="sd_l"><p class="mut">Calculando…</p></div><div class="ac"><button class="c" id="sd_x">Cerrar</button></div>');
    x.querySelector('#sd_x').onclick = function () { x.remove(); };
    rpc('vpSaldos', tk()).then(function (L) {
      var tot = L.reduce(function (a, c) { return a + Math.max(0, c.saldo); }, 0);
      x.querySelector('#sd_l').innerHTML = L.length ? '<p><b>Total a cobrar: ' + $m(tot) + '</b></p>' + L.map(function (c) { return '<div class="rc" data-sc="' + esc(c.id) + '" style="cursor:pointer"><div class="h"><span>👤 ' + esc(c.nombre) + '</span><span style="color:' + (c.saldo > 0 ? '#b45309' : '#166534') + '">' + $m(c.saldo) + '</span></div></div>'; }).join('') : '<p class="mut">✅ Ningún cliente debe.</p>';
      x.querySelectorAll('[data-sc]').forEach(function (d) { d.onclick = function () { var id = d.getAttribute('data-sc'); if (!V || !V.d.clientes.some(function (c) { return c.ID === id; })) return; x.remove(); elegirCli(id); window.scrollTo(0, 0); }; });
    }).catch(function (e) { x.querySelector('#sd_l').innerHTML = '<p class="mut">' + esc(e.message) + '</p>'; });
  }

  // ---------- pestañas en el panel ----------
  (function instalar() {
    if (typeof TABS === 'undefined' || typeof tabLoad !== 'function') return setTimeout(instalar, 500);
    try {
      if (TABS.vendedor && TABS.vendedor.indexOf(TVP) < 0) TABS.vendedor.unshift(TVP);
      if (TABS.admin && TABS.admin.indexOf(TVP) < 0) TABS.admin.push(TVP);
      if (TABS.admin && TABS.admin.indexOf(TREC) < 0) TABS.admin.push(TREC);
    } catch (e) { }
    var _tl = tabLoad;
    tabLoad = function (t) {
      if (t === TVP) { S.tab = t; return pantalla(); }
      if (t === TREC) { S.tab = t; return reclamos(); }
      return _tl.apply(this, arguments);
    };
    if (/[?&]rcb=1/.test(location.search)) { var n2 = 0, iv2 = setInterval(function () { if (rol() && typeof panel === 'function' && typeof S !== 'undefined' && S.token) { clearInterval(iv2); S.tab = TVP; go('panel'); setTimeout(recibosOv, 1500); } else if (++n2 > 40) clearInterval(iv2); }, 500); }
    if (/[?&]rec=1/.test(location.search)) { var n = 0, iv = setInterval(function () { if (rol() === 'admin' && typeof panel === 'function') { clearInterval(iv); S.tab = TREC; go('panel'); } else if (++n > 40) clearInterval(iv); }, 500); }
  })();

  // =====================================================================
  // ⚡ PEDIDO RÁPIDO para el cliente (en la tienda) + 📲 instalar la app
  // =====================================================================
  var MH = null, MH_T = 0, MH_U = '';
  function enTienda() {
    if (!hayS() || S.view !== 'shop' || rol() !== 'cliente' || !S.tienda || S.tc) return;
    var app = document.getElementById('app'); if (!app || document.getElementById('vprap')) return;
    var ancla = app.querySelector('.tools') || app.querySelector('#mp_sec') || app.firstElementChild; if (!ancla) return;
    css(); var box = document.createElement('section'); box.id = 'vprap'; box.innerHTML = '<h3>⚡ Tu pedido rápido</h3><p class="mut" style="margin:0">Cargando tus favoritos…</p>';
    ancla.parentNode.insertBefore(box, ancla);
    var usar = function (h) {
      if (!document.getElementById('vprap')) return;
      var P = S.tienda.productos || [], of = S.tienda.ofertas || h.ofertas || {};
      var ofs = P.filter(function (p) { return of[p.ID]; });
      var fq = h.frecuentes.filter(function (f) { return P.some(function (p) { return p.ID === f.id; }); });
      var ult = h.pedidos[0];
      box.innerHTML = '<h3>⚡ Tu pedido rápido</h3>'
        + (ult ? '<div class="acc"><button id="vr_rep">🔁 Repetir mi último pedido (' + fch(ult.fecha) + ' · ' + $m(ult.total) + ')</button></div>' : '<p class="mut" style="margin:0 0 6px">Cuando hagas tu primer pedido, acá vas a poder repetirlo en un toque.</p>')
        + (fq.length ? '<div style="font-weight:700;margin-top:8px">⭐ Lo que pedís seguido</div><div class="fq">' + fq.map(function (f) { var p = P.find(function (x) { return x.ID === f.id; }); return '<button data-a="' + esc(f.id) + '">' + esc(p.Nombre) + '<small>' + $m(p.PrecioUnidad) + ' · ➕ agregar</small></button>'; }).join('') + '</div>' : '')
        + (ofs.length ? '<div style="font-weight:700;margin-top:8px">🔥 Ofertas de hoy</div><div class="fq">' + ofs.map(function (p) { return '<button data-a="' + esc(p.ID) + '">' + esc(of[p.ID].t) + ' · ' + esc(p.Nombre) + '<small>' + $m(p.PrecioUnidad) + (of[p.ID].ant ? ' <s>' + $m(of[p.ID].ant) + '</s>' : '') + ' · ➕</small></button>'; }).join('') + '</div>' : '')
        + '<div class="acc"><button class="l" id="vr_rec">📝 Contanos algo (reclamo o sugerencia)</button><button class="l" id="vr_inst">📲 Instalar la app</button></div>';
      box.querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { try { addCart(b.getAttribute('data-a')); } catch (e) { } }; });
      var rp = box.querySelector('#vr_rep'); if (rp) rp.onclick = function () {
        var no = [];
        ult.items.forEach(function (it) {
          var p = P.find(function (x) { return x.ID === it.id; }); if (!p) { no.push(it.n); return; }
          var l = S.cart.find(function (c) { return c.id === it.id && c.modo === it.modo; }); if (l) l.cant += it.cant; else S.cart.push({ id: it.id, modo: it.modo === 'bulto' && Number(p.PrecioBulto) > 0 ? 'bulto' : 'unidad', cant: it.cant });
        });
        try { nav(); } catch (e) { }
        if (no.length) aviso('Ya no están disponibles: ' + no.join(', '), 1);
        aviso('🔁 Cargamos tu último pedido. Podés cambiar cantidades o sacar productos antes de confirmar.');
        try { cartM(); } catch (e) { }
      };
      box.querySelector('#vr_rec').onclick = function () { window.vpReclamo({ tipo: 'reclamo', titulo: '📝 Contale a la tienda', pedidoId: ult ? ult.id : '' }); };
      box.querySelector('#vr_inst').onclick = instalarApp;
    };
    if (MH && MH_U === S.token && Date.now() - MH_T < 60000) return usar(MH);
    rpc('vpMiHistorial', S.token).then(function (h) { MH = h; MH_T = Date.now(); MH_U = S.token; usar(h); }).catch(function () { box.remove(); });
  }
  function esIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent); }
  var BIP = null; window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); BIP = e; });
  function instalarApp() {
    var nom = (hayS() && S.tienda && S.tienda.empresa && S.tienda.empresa.nombre) || 'la tienda';
    var x = ov('<h3>📲 Instalá la app de ' + esc(nom) + '</h3><p style="margin-top:0">Precios y ofertas al día 🔥, pedí cuando quieras, repetí tu último pedido en un toque y recibí avisos de promociones.</p>'
      + (esIOS() ? '<div class="ped">🍏 <b>iPhone:</b> tocá <b>Compartir</b> (el cuadrado con la flecha) y elegí <b>«Agregar a inicio»</b>.</div>'
        : '<div class="ac"><button class="g" id="ia_pwa">📲 Instalar ahora</button></div><div class="ac"><a class="o" href="' + APK + '">🤖 Descargar para Android (APK)</a></div><p class="mut" style="font-size:12px">Si elegís el APK, al abrir el archivo Android te pide permitir «instalar apps de esta fuente».</p>')
      + '<div class="ac"><button class="c" id="ia_x">Ahora no</button></div>');
    x.querySelector('#ia_x').onclick = function () { x.remove(); };
    var p = x.querySelector('#ia_pwa'); if (p) p.onclick = function () {
      if (BIP) { BIP.prompt(); BIP.userChoice.then(function () { BIP = null; x.remove(); }); return; }
      var b = document.getElementById('mm_inst'); if (b) { x.remove(); b.click(); return; }
      aviso('Abrí el menú ⋮ del navegador y elegí «Instalar app» o «Agregar a la pantalla principal».');
    };
    try { localStorage.setItem('mm_inst_v', String(Date.now())); } catch (e) { }
  }
  window.vpInstalarApp = instalarApp;
  // link compartido por el vendedor: ?instalar=1 → ofrece instalar
  if (/[?&]instalar=1/.test(location.search) && !(window.matchMedia && matchMedia('(display-mode: standalone)').matches) && !/MiMundoApp|; wv\)/.test(navigator.userAgent)) {
    var k = 0, iv2 = setInterval(function () { if (document.getElementById('app') && hayS() && S.tienda) { clearInterval(iv2); setTimeout(instalarApp, 900); } else if (++k > 40) clearInterval(iv2); }, 500);
  }
  var pend = null;
  new MutationObserver(function () { clearTimeout(pend); pend = setTimeout(enTienda, 150); }).observe(document.documentElement, { childList: true, subtree: true });
})();
