/* =====================================================================
   🔎 BUSCADOR DE LA PORTADA: rápido y en toda la plataforma
   - Muestra al instante lo que ya está en la página (productos de la tienda principal,
     clasificados, novedades, aliados, tiendas) y en paralelo busca en TODAS las tiendas (busGlobal).
   - Reemplaza los escuchadores del buscador anterior (#bus_q / #bus_r).
   ===================================================================== */
(function () {
  if (window.__mmBus) return; window.__mmBus = 1;
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function pals(q) { return norm(q).split(' ').filter(Boolean).slice(0, 6).map(function (w) { return w.length > 4 ? w.replace(/(es|s)$/, '') : w; }); }
  function $m(n) { return '$' + Number(n || 0).toLocaleString('es-AR', { maximumFractionDigits: 2 }); }
  var CACHE = {}, SEQ = 0, ULT = null, CAL = false, VERMAS = {};
  function marcar(t, P) {
    var s = e(t); if (!P.length) return s;
    // resalta las palabras buscadas (sin acentos)
    var base = String(t), nb = base.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''), marcas = [];
    P.forEach(function (w) { var i = nb.indexOf(w); if (i >= 0) marcas.push([i, i + w.length]); });
    if (!marcas.length || nb.length !== base.length) return s;
    marcas.sort(function (a, b) { return a[0] - b[0]; }); var out = '', p = 0;
    marcas.forEach(function (m) { if (m[0] < p) return; out += e(base.slice(p, m[0])) + '<b style="background:#fef3c7">' + e(base.slice(m[0], m[1])) + '</b>'; p = m[1]; });
    return out + e(base.slice(p));
  }
  function principal() { return typeof S !== 'undefined' && S && !S.tc; }
  function locales(q) {
    var P = pals(q), ok = function (t) { var x = norm(t); return P.every(function (w) { return x.indexOf(w) >= 0; }); }, R = [];
    try {
      if (principal() && S.tienda && Array.isArray(S.tienda.productos)) S.tienda.productos.forEach(function (p) {
        if (p.Visible && p.Visible !== 'SI') return;
        if (ok([p.Nombre, p.Categoria, p.Descripcion, p.Codigo].join(' '))) R.push({ g: p.Tipo === 'Servicio' ? '🧰 Servicios' : '🛍️ Productos', t: p.Nombre, sub: $m(p.PrecioUnidad) + ' · ' + ((S.tienda.empresa && S.tienda.empresa.nombre) || 'Tienda principal'), k: 'loc|' + p.ID, ir: function () { if (typeof detalle === 'function') detalle(p.ID); } });
      });
    } catch (x) { }
    var vistos = {};
    [['cl_sec', '🧰 Clasificados'], ['nv_sec', '📸 Novedades'], ['al_sec', '🤝 Plataformas aliadas'], ['dir_box', '🏪 Tiendas'], ['por_sec', '✨ En la portada']].forEach(function (s) {
      var sec = document.getElementById(s[0]); if (!sec) return;
      [].forEach.call(sec.querySelectorAll('a,button,[onclick],.c,.card'), function (el) {
        var t = (el.innerText || '').replace(/\s+/g, ' ').trim(); if (t.length < 2 || t.length > 120) return;
        if (/^(ir a la plataforma|ver en el mapa|quiero asociarme|entrar a la tienda|ver m[aá]s|todas)/i.test(t)) return;
        var k = s[0] + '|' + norm(t); if (vistos[k] || !ok(t)) return; vistos[k] = 1;
        R.push({ g: s[1], t: t.slice(0, 90), k: k, ir: function () { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.style.outline = '3px solid #ff7a18'; setTimeout(function () { el.style.outline = ''; }, 2500); } });
      });
    });
    return R;
  }
  function delServidor(d) {
    var R = [], loc = {};
    try { if (principal() && S.tienda && S.tienda.productos) S.tienda.productos.forEach(function (p) { loc[String(p.ID)] = 1; }); } catch (x) { }
    (d.productos || []).forEach(function (p) {
      if (loc[String(p.id)] && /^principal$/i.test(String(p.codigo))) return;
      R.push({ g: p.tipo === 'Servicio' ? '🧰 Servicios' : '🛍️ Productos', t: p.nombre, img: p.img, sub: (p.precio ? $m(p.precio) + ' · ' : '') + p.tienda + (p.stock ? '' : ' · sin stock'), k: 'srv|' + p.codigo + '|' + p.id,
        ir: function () { location.href = '/?t=' + encodeURIComponent(p.codigo) + '&p=' + encodeURIComponent(p.id); } });
    });
    (d.tiendas || []).forEach(function (t) { R.push({ g: '🏪 Tiendas', t: t.nombre, sub: t.rubro || '', k: 'tie|' + t.codigo, ir: function () { if (typeof dirIr === 'function') dirIr(t.codigo); else location.href = '/?t=' + encodeURIComponent(t.codigo); } }); });
    (d.aliados || []).forEach(function (a) { R.push({ g: '🤝 Plataformas aliadas', t: a.nombre, sub: a.ciudad || 'Ir a la plataforma ↗', k: 'ali|' + a.id, ir: function () { if (typeof alAbrir === 'function') alAbrir(a.id); else window.open(a.url, '_blank', 'noopener'); } }); });
    return R;
  }
  var ORDEN = ['🛍️ Productos', '🧰 Servicios', '🏪 Tiendas', '🧰 Clasificados', '🤝 Plataformas aliadas', '📸 Novedades', '✨ En la portada'];
  function pintar(q, R, estado) {
    var box = document.getElementById('bus_r'); if (!box) return;
    if (norm(q).length < 2) { box.style.display = 'none'; box.innerHTML = ''; return; }
    box.style.display = 'block'; window.__busR = R;
    var P = pals(q), grupos = {}; R.forEach(function (r, i) { (grupos[r.g] = grupos[r.g] || []).push(i); });
    var gs = Object.keys(grupos).sort(function (a, b) { var x = ORDEN.indexOf(a), y = ORDEN.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
    var cab = estado === 'buscando' ? '<div class="mut" style="margin:6px 8px;font-size:13px">⏳ Buscando en todas las tiendas…</div>'
      : estado === 'error' ? '<div class="mut" style="margin:6px 8px;font-size:13px">⚠️ No se pudo buscar en las otras tiendas ahora. Mostramos lo de esta página.</div>' : '';
    if (!R.length) { box.innerHTML = cab + (estado === 'buscando' ? '' : '<p class="mut" style="margin:6px 8px">No encontramos «' + e(q) + '». Probá con otra palabra o menos letras.</p>'); return; }
    box.innerHTML = cab + gs.map(function (g) {
      var ids = grupos[g], max = VERMAS[g] ? 60 : 8;
      return '<div style="font-weight:800;margin:8px 6px 4px;color:var(--navy,#12263F)">' + e(g) + ' <span class="mut" style="font-weight:400">(' + ids.length + ')</span></div>'
        + ids.slice(0, max).map(function (i) { var r = R[i]; return '<div class="bus_it" data-i="' + i + '" style="padding:8px 10px;border-radius:10px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px">'
          + (r.img && /^https?:/.test(r.img) ? '<img src="' + e(r.img) + '" alt="" loading="lazy" referrerpolicy="no-referrer" style="width:34px;height:34px;border-radius:8px;object-fit:cover;flex:none">' : '')
          + '<span style="flex:1;min-width:0">' + marcar(r.t, P) + '</span>' + (r.sub ? '<span class="mut" style="font-size:13px;text-align:right">' + e(r.sub) + '</span>' : '') + '</div>'; }).join('')
        + (ids.length > max ? '<div class="bus_mas" data-g="' + e(g) + '" style="margin:2px 10px 6px;color:#2563eb;cursor:pointer;font-size:14px">Ver los ' + ids.length + ' →</div>' : '');
    }).join('');
    box.querySelectorAll('[data-i]').forEach(function (d) { d.onclick = function () { var r = R[+d.getAttribute('data-i')]; box.style.display = 'none'; if (r) r.ir(); }; });
    box.querySelectorAll('.bus_mas').forEach(function (d) { d.onclick = function (ev) { ev.stopPropagation(); VERMAS[d.getAttribute('data-g')] = 1; pintar(q, R, estado); }; });
  }
  function unir(a, b) { var ya = {}, out = []; a.concat(b).forEach(function (r) { var k = r.k || r.g + '|' + norm(r.t); if (ya[k]) return; ya[k] = 1; out.push(r); }); return out; }
  function buscar(q) {
    VERMAS = {};
    var n = norm(q); if (n.length < 2) return pintar(q, [], '');
    var L = locales(q);
    if (CACHE[n]) return pintar(q, unir(L, delServidor(CACHE[n])), '');
    pintar(q, L, 'buscando');
    var mi = ++SEQ; clearTimeout(ULT);
    ULT = setTimeout(function () {
      var to = setTimeout(function () { if (mi === SEQ) pintar(q, locales(q), 'error'); }, 20000);
      api('busGlobal', q).then(function (d) {
        clearTimeout(to); CACHE[n] = d || {}; CAL = true;
        if (mi === SEQ) pintar(q, unir(locales(q), delServidor(CACHE[n])), '');
      }).catch(function () { clearTimeout(to); if (mi === SEQ) pintar(q, locales(q), 'error'); });
    }, 250);
  }

  // ---------- 🎤 voz y 📷 foto ----------
  function botones(n) {
    var cont = n.parentNode; if (!cont || cont.querySelector('#bus_mic')) return;
    cont.style.position = 'relative'; n.style.paddingRight = '96px';
    var w = document.createElement('div'); w.style.cssText = 'position:absolute;right:8px;transform:translateY(-50%);display:flex;gap:4px;z-index:2';
    var ub = function () { w.style.top = (n.offsetTop + n.offsetHeight / 2) + 'px'; }; setTimeout(ub, 0); window.addEventListener('resize', ub);
    var est = 'border:0;background:#f1f5f9;border-radius:999px;width:38px;height:38px;font-size:18px;cursor:pointer;display:grid;place-items:center';
    w.innerHTML = '<button type="button" id="bus_mic" title="Buscar hablando" style="' + est + '">🎤</button><button type="button" id="bus_cam" title="Buscar con una foto (código de barras)" style="' + est + '">📷</button><input type="file" id="bus_foto" accept="image/*" capture="environment" style="display:none">';
    cont.appendChild(w);
    w.querySelector('#bus_mic').onclick = function () { voz(n, this); };
    w.querySelector('#bus_cam').onclick = function () { w.querySelector('#bus_foto').click(); };
    w.querySelector('#bus_foto').onchange = function () { var f = this.files[0]; this.value = ''; if (f) foto(n, f); };
  }
  var REC = null;
  function voz(n, b) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { n.focus(); return aviso('🎤 Acá la búsqueda por voz se hace con el teclado: tocá el micrófono 🎤 del teclado del celular y dictá lo que buscás.'); }
    if (REC) { try { REC.stop(); } catch (x) { } return; }
    var r = new SR(); REC = r; r.lang = 'es-AR'; r.interimResults = true; r.maxAlternatives = 1; r.continuous = false;
    var ph = n.placeholder; n.placeholder = '🎤 Te escucho… decí qué buscás'; b.style.background = '#fee2e2'; n.value = '';
    r.onresult = function (ev) { var t = ''; for (var i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript; n.value = t.replace(/[.¿?¡!]/g, '').trim(); if (ev.results[ev.results.length - 1].isFinal) buscar(n.value); };
    r.onerror = function (ev) { if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') { if (window.mmPermisoAyuda) window.mmPermisoAyuda('microfono', function () { voz(n, b); }, 'Para buscar hablando hace falta el micrófono. Activá el permiso así:'); else aviso('Permití el micrófono para buscar por voz.', 1); } else if (ev.error === 'no-speech') aviso('No escuché nada. Tocá 🎤 y hablá.'); else if (ev.error === 'network') aviso('La búsqueda por voz necesita internet. Revisá la conexión.', 1); };
    r.onend = function () { REC = null; n.placeholder = ph; b.style.background = '#f1f5f9'; if (n.value) { buscar(n.value); n.focus(); } };
    var arrancar = function () { try { r.start(); } catch (x) { REC = null; n.placeholder = ph; b.style.background = '#f1f5f9'; } };
    if (window.mmPermiso) window.mmPermiso('microfono', 'Para buscar hablando hace falta el micrófono. Activá el permiso así:').then(function (ok) { if (ok) arrancar(); else { REC = null; n.placeholder = ph; b.style.background = '#f1f5f9'; } }); else arrancar();
  }
  function aviso(m, x) { try { toast(m, x); } catch (y) { alert(m); } }
  function zxing() {
    return new Promise(function (ok, ko) {
      if (window.ZXing) return ok(window.ZXing);
      var s = document.createElement('script'); s.src = 'https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js'; s.onload = function () { ok(window.ZXing); }; s.onerror = function () { ko(new Error('zxing')); }; document.head.appendChild(s);
    });
  }
  function codigoDeFoto(f) {
    var url = URL.createObjectURL(f);
    var nativo = ('BarcodeDetector' in window) ? createImageBitmap(f).then(function (bm) { return new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'itf', 'qr_code'] }).detect(bm); }).then(function (L) { return L && L[0] ? L[0].rawValue : ''; }).catch(function () { return ''; }) : Promise.resolve('');
    return nativo.then(function (c) {
      if (c) return c;
      return zxing().then(function (Z) { return new Z.BrowserMultiFormatReader().decodeFromImageUrl(url).then(function (r) { return r ? r.getText() : ''; }).catch(function () { return ''; }); }).catch(function () { return ''; });
    }).then(function (c) { URL.revokeObjectURL(url); return c; });
  }
  function foto(n, f) {
    var box = document.getElementById('bus_r');
    if (box) { box.style.display = 'block'; box.innerHTML = '<div class="mut" style="margin:8px">📷 Leyendo el código de barras de la foto…</div>'; }
    codigoDeFoto(f).then(function (c) {
      c = String(c || '').trim();
      if (!c) { if (box) box.innerHTML = '<div style="margin:8px"><b>No encontramos un código de barras en la foto.</b><p class="mut" style="margin:4px 0 0">Sacale la foto de cerca al <b>código de barras</b> del producto, con buena luz, o tocá 🎤 y decí su nombre.</p></div>'; return; }
      if (/^https?:\/\//i.test(c)) { location.href = c; return; }   // un QR con un link
      n.value = c; buscar(c);
    });
  }
  function calentar() { if (CAL) return; CAL = true; try { api('busGlobal', '').catch(function () { CAL = false; }); } catch (x) { CAL = false; } }
  function tomar() {
    var inp = document.getElementById('bus_q'); if (!inp || inp.getAttribute('data-mm')) return;
    var n = inp.cloneNode(true); n.setAttribute('data-mm', '1');   // el clon no trae los escuchadores viejos
    n.placeholder = '🔎 Buscá en toda la plataforma… o tocá 🎤 / 📷';
    inp.parentNode.replaceChild(n, inp);
    var tq = null;
    n.addEventListener('input', function () { var v = n.value; clearTimeout(tq); tq = setTimeout(function () { buscar(v); }, 120); });
    n.addEventListener('focus', function () { calentar(); if (n.value) buscar(n.value); });
    n.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); var R = window.__busR || []; if (R.length) { var box = document.getElementById('bus_r'); if (box) box.style.display = 'none'; R[0].ir(); } }
      if (ev.key === 'Escape') { n.value = ''; buscar(''); n.blur(); }
    });
    var box = document.getElementById('bus_r'); if (box) box.style.maxHeight = '70vh';
    botones(n);
    if (n.value) buscar(n.value);
  }
  new MutationObserver(function () { if (document.getElementById('bus_q') && !document.getElementById('bus_q').getAttribute('data-mm')) tomar(); }).observe(document.documentElement, { childList: true, subtree: true });
  // se calienta el índice apenas carga la portada, así la primera búsqueda ya es rápida
  setTimeout(function () { if (document.getElementById('bus_q') || principal()) calentar(); }, 4000);
})();
