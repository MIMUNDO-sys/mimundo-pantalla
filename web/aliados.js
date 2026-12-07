/* =====================================================================
   🤝 PLATAFORMAS ALIADAS: sección en la portada + marcadores en el mapa + panel del creador
   Datos en el servidor (alLista / alSolicitar / alClic / creadorAliados…)
   ===================================================================== */
(function () {
  if (window.__mmAliados) return; window.__mmAliados = 1;
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rpc() { return api.apply(null, arguments); }
  function aviso(m, x) { try { toast(m, x); } catch (y) { alert(m); } }
  var TIPOS_DEF = { tienda: '🛍️ Tiendas / comercio online', clasificados: '🧰 Clasificados y servicios', delivery: '🛵 Delivery / logística', pagos: '💳 Pagos', turismo: '🏞️ Turismo y alojamiento', educacion: '🎓 Educación y cursos', salud: '🩺 Salud y bienestar', otro: '🌐 Otra plataforma' };
  var A = { lista: null, tipos: TIPOS_DEF, cargando: false, mk: {} };
  function cargar(f) {
    if (A.lista) return f && f();
    if (A.cargando) return; A.cargando = true;
    rpc('alLista').then(function (d) { A.lista = (d && d.aliados) || []; if (d && d.tipos) A.tipos = d.tipos; A.cargando = false; seccion(true); mapa(); f && f(); })
      .catch(function () { A.lista = []; A.cargando = false; seccion(true); });
  }
  var CSS = '#al_sec[data-mm] .r{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin:10px 0 14px}'
    + '#al_sec[data-mm] .c{display:flex;flex-direction:column;gap:4px;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px;box-shadow:0 2px 10px rgba(18,38,63,.06);color:#0f172a}'
    + '#al_sec[data-mm] .c .hd{display:flex;gap:10px;align-items:center}#al_sec[data-mm] .c img{width:44px;height:44px;border-radius:12px;object-fit:cover;background:#f1f5f9;flex:none}'
    + '#al_sec[data-mm] .c .ini{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(135deg,#7c3aed,#2563eb);color:#fff;font:800 20px system-ui;flex:none}'
    + '#al_sec[data-mm] .c b{font-size:16px}#al_sec[data-mm] .c small{color:#64748b}#al_sec[data-mm] .c span.d{font-size:14px;color:#334155;flex:1}'
    + '#al_sec[data-mm] .c .ac{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}#al_sec[data-mm] .c .ac a,#al_sec[data-mm] .c .ac button{flex:1;text-align:center;border:0;border-radius:10px;padding:9px 10px;font:700 13px system-ui;cursor:pointer;text-decoration:none}'
    + '#al_sec[data-mm] .c .ir{background:#12263F;color:#fff}#al_sec[data-mm] .c .vm{background:#ede9fe;color:#5b21b6}#al_sec[data-mm] .dest{border:2px solid #f5b301}'
    + '#al_sec[data-mm] .fl{display:flex;gap:6px;overflow-x:auto;padding:2px 0 4px}#al_sec[data-mm] .fl button{flex:none;border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:6px 11px;font:600 13px system-ui;cursor:pointer}#al_sec[data-mm] .fl button.on{background:#12263F;color:#fff;border-color:transparent}'
    + '.al-pin{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font-size:18px;background:#7c3aed;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35);transform:rotate(45deg)}.al-pin span{transform:rotate(-45deg)}'
    + '.al-f label{display:block;font-weight:600;font-size:13px;margin-top:8px}.al-f input,.al-f select,.al-f textarea{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:9px;font:inherit}.al-f .row2{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
    + '.al-adm .it{border:1px solid #e2e8f0;border-radius:12px;padding:10px;margin:8px 0}.al-adm .it.pend{border-color:#fdba74;background:#fff7ed}.al-adm .pill{display:inline-block;border-radius:999px;padding:1px 8px;font:700 11px system-ui;margin-left:4px}';
  function css() { if (document.getElementById('al_css')) return; var s = document.createElement('style'); s.id = 'al_css'; s.textContent = CSS; document.head.appendChild(s); }
  function abrir(id) {
    var a = (A.lista || []).find(function (x) { return x.id === id; }); if (!a) return;
    try { window.open(a.url, '_blank', 'noopener'); } catch (x) { location.href = a.url; }
    rpc('alClic', id).catch(function () { });
  }
  window.alAbrir = abrir;
  function verMapa(id) {
    var a = (A.lista || []).find(function (x) { return x.id === id; }); var m = A.mk[id]; var mp = document.getElementById('mp_sec');
    if (!a || !m || typeof MP === 'undefined' || !MP.map) return; if (mp) mp.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () {
      if (MP.tipo === 'g') { MP.map.panTo({ lat: a.lat, lng: a.lng }); MP.map.setZoom(15); MP.iw.setContent(iw(a)); MP.iw.open({ map: MP.map, anchor: m }); }
      else { MP.map.setView([a.lat, a.lng], 15); m.openPopup(); }
    }, 450);
  }
  window.alVerMapa = verMapa;
  var FT = '';
  function seccion(forzar) {
    var mp = document.getElementById('mp_sec'); if (!mp) return;
    var s = document.getElementById('al_sec');
    if (s && s.getAttribute('data-mm') && !forzar) return;
    if (!A.lista) { cargar(); return; }
    css();
    if (!s) { s = document.createElement('section'); s.id = 'al_sec'; var cl = document.getElementById('cl_sec'), ref = cl || mp; ref.parentNode.insertBefore(s, ref.nextSibling); }
    s.setAttribute('data-mm', '1');
    var L = A.lista, tipos = {}; L.forEach(function (a) { tipos[a.tipo] = 1; });
    var V = L.filter(function (a) { return !FT || a.tipo === FT; });
    s.innerHTML = (L.length ? '<h2>🤝 Plataformas aliadas</h2><p>Otras plataformas de la región que trabajan con nosotros. Las que tienen local están también en el mapa 📍.</p>'
      + (Object.keys(tipos).length > 1 ? '<div class="fl"><button data-ft="" class="' + (FT ? '' : 'on') + '">Todas</button>' + Object.keys(tipos).map(function (t) { return '<button data-ft="' + e(t) + '" class="' + (FT === t ? 'on' : '') + '">' + e(A.tipos[t] || t) + '</button>'; }).join('') + '</div>' : '')
      + '<div class="r">' + V.map(function (a) {
        var ub = a.lat != null && a.lng != null;
        return '<div class="c' + (a.destacado ? ' dest' : '') + '"><div class="hd">' + (a.logo ? '<img src="' + e(a.logo) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : '<div class="ini">' + e(String(a.nombre || '?').charAt(0).toUpperCase()) + '</div>')
          + '<div><b>' + (a.destacado ? '⭐ ' : '') + e(a.nombre) + '</b><br><small>' + e(A.tipos[a.tipo] || '') + (a.ciudad ? ' · ' + e(a.ciudad) : '') + '</small></div></div>'
          + (a.descripcion ? '<span class="d">' + e(a.descripcion) + '</span>' : '') + (ub && a.direccion ? '<small>📍 ' + e(a.direccion) + '</small>' : (!ub ? '<small>🌐 Plataforma online</small>' : ''))
          + '<div class="ac"><a class="ir" href="' + e(a.url) + '" target="_blank" rel="noopener noreferrer nofollow ugc" data-al="' + e(a.id) + '">Ir a la plataforma ↗</a>' + (ub ? '<button class="vm" data-vm="' + e(a.id) + '">📍 Ver en el mapa</button>' : '') + '</div></div>';
      }).join('') + '</div>' : '<h2>🤝 Sumá tu plataforma</h2>')
      + '<div class="cta"><span>¿Tenés una plataforma de tiendas, clasificados o servicios? <b>Asociate</b> y llegá a más clientes: dejá tus datos y el link de acceso.</span><button type="button" data-as="1">Quiero asociarme</button></div>';
    s.querySelector('[data-as]').onclick = formulario;
    s.querySelectorAll('[data-al]').forEach(function (x) { x.onclick = function (ev) { ev.preventDefault(); abrir(x.getAttribute('data-al')); }; });
    s.querySelectorAll('[data-vm]').forEach(function (x) { x.onclick = function () { verMapa(x.getAttribute('data-vm')); }; });
    s.querySelectorAll('[data-ft]').forEach(function (x) { x.onclick = function () { FT = x.getAttribute('data-ft'); seccion(true); }; });
  }
  // ---------- mapa ----------
  function iw(a) {
    return '<div class="mp-iw"><b>🤝 ' + e(a.nombre) + '</b><div class="mut">' + e(A.tipos[a.tipo] || '') + '</div>' + (a.descripcion ? '<div class="mut">' + e(a.descripcion.slice(0, 120)) + '</div>' : '') + (a.direccion ? '<div class="mut">📍 ' + e(a.direccion) + '</div>' : '')
      + '<button class="btn sm" onclick="alAbrir(\'' + e(a.id) + '\')">Ir a la plataforma ↗</button>'
      + '<a class="mut" style="display:block;margin-top:6px" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + a.lat + ',' + a.lng + '">Cómo llegar</a></div>';
  }
  function mapa() {
    if (typeof MP === 'undefined' || !MP.map || !A.lista) return;
    var vistos = {};
    A.lista.forEach(function (a) {
      if (a.lat == null || a.lng == null) return; vistos[a.id] = 1; if (A.mk[a.id]) return;
      if (MP.tipo === 'g') {
        var m = new google.maps.Marker({ map: MP.map, position: { lat: a.lat, lng: a.lng }, title: a.nombre, zIndex: 8, label: { text: '🤝', fontSize: '16px' },
          icon: { path: 'M -14,-14 14,-14 14,14 -14,14 z', scale: 1, fillColor: '#7c3aed', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 3 } });
        m.addListener('click', function () { MP.iw.setContent(iw(a)); MP.iw.open({ map: MP.map, anchor: m }); });
        A.mk[a.id] = m;
      } else if (window.L) {
        var ic = L.divIcon({ className: '', html: '<div class="al-pin"><span>🤝</span></div>', iconSize: [34, 34], iconAnchor: [17, 17] });
        A.mk[a.id] = L.marker([a.lat, a.lng], { icon: ic, title: a.nombre }).addTo(MP.map).bindPopup(iw(a));
      }
    });
    Object.keys(A.mk).forEach(function (k) { if (!vistos[k]) { try { typeof mpQuitar === 'function' ? mpQuitar(A.mk[k]) : A.mk[k].setMap(null); } catch (x) { } delete A.mk[k]; } });
    var ley = document.querySelector('#mp_sec .mp-ley'); var n = Object.keys(A.mk).length;
    if (ley && n && !ley.querySelector('[data-al-ley]')) { var sp = document.createElement('span'); sp.setAttribute('data-al-ley', '1'); sp.textContent = '🤝 Plataformas aliadas'; ley.appendChild(sp); }
  }
  (function engancharMapa() {
    if (typeof mpTiendas !== 'function') return setTimeout(engancharMapa, 600);
    var _mt = mpTiendas; mpTiendas = function () { var r = _mt.apply(this, arguments); try { if (MP.map) { var ant = A._map; if (ant !== MP.map) { A.mk = {}; A._map = MP.map; } cargar(mapa); mapa(); } } catch (x) { } return r; };
  })();
  // ---------- formulario «Quiero asociarme» ----------
  function formulario() {
    var op = A.tipos || TIPOS_DEF;
    modal('<div class="al-f"><h2 style="margin-top:0">🤝 Asociá tu plataforma</h2><p class="mut">Completá tus datos. Revisamos la solicitud y, cuando la aprobamos, tu plataforma aparece en la portada con su link' + ' y, si tenés local, en el mapa.</p>'
      + '<label>Nombre de la plataforma *</label><input id="al_n" maxlength="80">'
      + '<div class="row2"><div><label>Tipo</label><select id="al_t">' + Object.keys(op).map(function (k) { return '<option value="' + e(k) + '">' + e(op[k]) + '</option>'; }).join('') + '</select></div><div><label>Ciudad</label><input id="al_ci" maxlength="60" placeholder="Eldorado"></div></div>'
      + '<label>Link de acceso (tu página o app) *</label><input id="al_u" inputmode="url" maxlength="300" placeholder="www.miplataforma.com">'
      + '<label>¿Qué ofrecés? (corto)</label><textarea id="al_d" rows="2" maxlength="400"></textarea>'
      + '<label>Logo (link a la imagen, opcional)</label><input id="al_l" inputmode="url" maxlength="300" placeholder="https://…/logo.png">'
      + '<label>Dirección física (si tenés local; si no, dejalo vacío)</label><input id="al_di" maxlength="160" placeholder="Av. San Martín 1234">'
      + '<label style="display:flex;gap:8px;align-items:center;font-weight:400"><input type="checkbox" id="al_gps" style="width:auto"> 📍 Estoy en el local: usar mi ubicación actual</label>'
      + '<div class="row2"><div><label>Persona de contacto *</label><input id="al_co" maxlength="60"></div><div><label>WhatsApp</label><input id="al_te" inputmode="tel" maxlength="20"></div></div>'
      + '<label>Correo</label><input id="al_em" type="email" maxlength="120">'
      + '<input id="al_web" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px;width:1px;height:1px" aria-hidden="true">'
      + '<p class="mut" style="font-size:12px">Tu correo y WhatsApp no se publican: son para contactarte.</p>'
      + '<div class="row" style="gap:8px;margin-top:10px"><button class="btn" id="al_ok">Enviar solicitud</button><button class="btn ghost" onclick="closeM()">Cancelar</button></div></div>');
    document.getElementById('al_ok').onclick = function () {
      var b = this, g = function (i) { return (document.getElementById(i) || {}).value || ''; };
      var o = { nombre: g('al_n'), tipo: g('al_t'), ciudad: g('al_ci'), url: g('al_u'), descripcion: g('al_d'), logo: g('al_l'), direccion: g('al_di'), contacto: g('al_co'), telefono: g('al_te'), email: g('al_em'), web: g('al_web') };
      if (o.nombre.trim().length < 2) return aviso('Escribí el nombre de tu plataforma.', 1);
      if (!o.url.trim()) return aviso('Escribí el link de tu plataforma.', 1);
      if (o.contacto.trim().length < 2) return aviso('Escribí el nombre de la persona de contacto.', 1);
      if (!o.email.trim() && o.telefono.replace(/\D/g, '').length < 8) return aviso('Dejá un correo o un WhatsApp para contactarte.', 1);
      if (!/^https?:\/\//i.test(o.url.trim())) o.url = 'https://' + o.url.trim();
      b.disabled = true; b.textContent = 'Enviando…';
      var gps = document.getElementById('al_gps').checked;
      (gps && navigator.geolocation ? new Promise(function (ok) { navigator.geolocation.getCurrentPosition(function (p) { ok(p.coords); }, function () { ok(null); }, { enableHighAccuracy: true, timeout: 12000 }); }) : Promise.resolve(null)).then(function (c) {
        if (c) { o.lat = c.latitude; o.lng = c.longitude; }
        // la solicitud va al panel del creador › Aliados (como siempre)
        return fetch('/al/api/solicitar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre: o.nombre, tipo: o.tipo, url: o.url, descripcion: o.descripcion, ciudad: o.ciudad, contacto: o.contacto, email: o.email, tel: o.telefono }) })
          .then(function (r) { return r.json(); }).then(function (j) {
            if (!j || !j.ok) throw new Error((j && j.e) || 'No se pudo enviar la solicitud.');
            // dirección / ubicación / logo: se guardan acá para el mapa
            if (o.direccion || o.lat != null || o.logo) return rpc('alSolicitar', Object.assign({}, o, { soloUbicacion: true })).catch(function () { });
          });
      }).then(function () {
        modal('<div style="text-align:center"><div style="font-size:48px">🤝</div><h2>¡Gracias! Recibimos tu solicitud</h2><p class="mut">La revisamos y te contactamos. Cuando esté aprobada, tu plataforma aparece en la portada con su link' + (o.direccion || o.lat ? ' y en el mapa' : '') + '.</p><button class="btn" onclick="closeM()">Listo</button></div>');
      }).catch(function (x) { b.disabled = false; b.textContent = 'Enviar solicitud'; aviso(x.message, 1); });
    };
  }
  window.alAsociarme = formulario;
  new MutationObserver(function () { if (document.getElementById('mp_sec')) { var s = document.getElementById('al_sec'); if (!s || !s.getAttribute('data-mm')) seccion(true); } }).observe(document.documentElement, { childList: true, subtree: true });
  if (/[?&]asociarme=1/.test(location.search) || location.hash === '#asociarme') { var n0 = 0, iv0 = setInterval(function () { if (typeof modal === 'function' && typeof api === 'function') { clearInterval(iv0); setTimeout(formulario, 1200); } else if (++n0 > 40) clearInterval(iv0); }, 400); }

  // ---------- panel del creador: 🤝 Aliados ----------
  function cr() { return typeof crc === 'function' ? crc.apply(null, arguments) : Promise.reject(new Error('Abrí el panel del creador.')); }
  var EST = { pendiente: ['⏳ Pendiente', '#fef3c7', '#92400e'], aprobado: ['✅ Publicada', '#dcfce7', '#166534'], rechazado: ['❌ Rechazada', '#fee2e2', '#b91c1c'] };
  var AF = '', AD = [];
  function admin() {
    css();
    modal('<div class="al-adm"><h2 style="margin-top:0">🤝 Plataformas aliadas</h2><p class="mut">Las aprobadas aparecen en la portada; si tienen dirección o ubicación, también en el mapa.</p><div id="ala_w"><p class="mut">Cargando…</p></div><h3 style="margin:14px 0 4px">✋ Cargadas a mano</h3><div class="row" style="gap:6px;flex-wrap:wrap" id="ala_f"></div><div id="ala_l"><p class="mut">Cargando…</p></div><div class="row" style="gap:8px;margin-top:10px"><button class="btn" id="ala_nu">➕ Agregar una a mano</button><button class="btn ghost" onclick="closeM()">Cerrar</button></div></div>', true);
    document.getElementById('ala_nu').onclick = function () { editar(null); };
    pintar();
  }
  function pintarWeb() {
    var w = document.getElementById('ala_w'); if (!w) return;
    A.lista = null;
    rpc('alLista').then(function (d) {
      A.lista = (d && d.aliados) || []; if (d && d.tipos) A.tipos = d.tipos;
      var L = A.lista.filter(function (a) { return a.web; });
      w.innerHTML = '<h3 style="margin:8px 0 4px">📍 Aprobadas en la pestaña Aliados (' + L.length + ')</h3><p class="mut" style="margin:0 0 6px;font-size:13px">Se aprueban en la pestaña <b>🤝 Aliados</b> del panel. Acá les ponés la dirección para que salgan en el mapa, el logo y si van destacadas.</p>'
        + (L.length ? L.map(function (a) {
          return '<div class="it"><b>' + (a.destacado ? '⭐ ' : '') + e(a.nombre) + '</b> <small class="mut">' + e(A.tipos[a.tipo] || a.tipo || '') + (a.ciudad ? ' · ' + e(a.ciudad) : '') + '</small>'
            + '<div style="font-size:13px">' + (a.lat != null ? '📍 En el mapa' + (a.direccion ? ': ' + e(a.direccion) : '') : '🌐 Solo en la sección (sin dirección)') + '</div>'
            + '<div class="row" style="gap:6px;margin-top:6px"><button class="btn sm" data-ub="' + e(a.id) + '">' + (a.lat != null ? '✏️ Cambiar ubicación' : '📍 Ubicar en el mapa') + '</button></div></div>';
        }).join('') : '<p class="mut">No hay aprobadas todavía.</p>') + (d && d.web === false ? '<p class="mut">⚠️ No se pudo leer la lista de la web en este momento.</p>' : '');
      w.querySelectorAll('[data-ub]').forEach(function (b) { b.onclick = function () { ubicar(A.lista.find(function (x) { return x.id === b.getAttribute('data-ub'); })); }; });
      seccion(true); mapa();
    }).catch(function (x) { w.innerHTML = '<p class="mut">' + e(x.message) + '</p>'; });
  }
  function ubicar(a) {
    modal('<div class="al-f"><h2 style="margin-top:0">📍 ' + e(a.nombre) + '</h2><p class="mut">Si tiene local, poné la dirección: aparece en el mapa. Si es solo online, dejala vacía y sale en la sección.</p>'
      + '<label>Dirección física</label><input id="au_di" maxlength="160" value="' + e(a.direccion || '') + '" placeholder="Av. San Martín 1234">'
      + '<label>Ciudad</label><input id="au_ci" maxlength="60" value="' + e(a.ciudad || '') + '">'
      + '<div class="row2"><div><label>Latitud</label><input id="au_la" inputmode="decimal" value="' + (a.lat != null ? a.lat : '') + '"></div><div><label>Longitud</label><input id="au_lo" inputmode="decimal" value="' + (a.lng != null ? a.lng : '') + '"></div></div>'
      + '<p class="mut" style="font-size:12px">Dejá latitud y longitud vacías para que se ubique sola con la dirección, o pegá las coordenadas de Google Maps (ej: -26.40, -54.62) en Latitud.</p>'
      + '<label>Logo (link a imagen, opcional)</label><input id="au_l" maxlength="300" value="' + e(a.logo || '') + '">'
      + '<label style="display:flex;gap:6px;align-items:center;font-weight:400"><input type="checkbox" id="au_de" style="width:auto"' + (a.destacado ? ' checked' : '') + '> ⭐ Destacada (aparece primera)</label>'
      + '<div class="row" style="gap:8px;margin-top:10px"><button class="btn" id="au_ok">Guardar</button><button class="btn ghost" id="au_x">Volver</button></div></div>', true);
    var g = function (i) { return document.getElementById(i).value; };
    document.getElementById('au_x').onclick = admin;
    document.getElementById('au_ok').onclick = function () {
      var la = g('au_la').trim(), lo = g('au_lo').trim(), mm = la.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/); if (mm) { la = mm[1]; lo = mm[2]; }
      var b = this; b.disabled = true;
      cr('creadorAliadoGuardar', a.ref || '', { nombre: a.nombre, tipo: a.tipo, url: a.url, descripcion: a.descripcion, ciudad: g('au_ci'), direccion: g('au_di'), lat: la, lng: lo, logo: g('au_l'), destacado: document.getElementById('au_de').checked, estado: 'ubicacion' })
        .then(function (r) { aviso(r.lat != null ? '📍 «' + a.nombre + '» ya está en el mapa' : (g('au_di') ? '⚠️ No se encontró la dirección: pegá las coordenadas de Google Maps' : 'Guardado: sale en la sección (sin mapa)')); admin(); })
        .catch(function () { b.disabled = false; });
    };
  }
  function pintar() {
    pintarWeb();
    var f = document.getElementById('ala_f'); if (!f) return;
    f.innerHTML = [['pendiente', '⏳ Pendientes'], ['aprobado', '✅ Publicadas'], ['rechazado', '❌ Rechazadas'], ['', 'Todas']].map(function (x) { return '<button class="btn sm ' + (AF === x[0] ? '' : 'ghost') + '" data-f="' + x[0] + '">' + x[1] + '</button>'; }).join('');
    f.querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { AF = b.getAttribute('data-f'); pintar(); }; });
    var l = document.getElementById('ala_l'); l.innerHTML = '<p class="mut">Cargando…</p>';
    cr('creadorAliados', AF).then(function (L) {
      L = L.filter(function (a) { return a.estado !== 'ubicacion'; }); AD = L;
      l.innerHTML = L.length ? L.map(function (a) {
        var es = EST[a.estado] || EST.pendiente;
        return '<div class="it' + (a.estado === 'pendiente' ? ' pend' : '') + '"><div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap"><b>' + (a.destacado ? '⭐ ' : '') + e(a.nombre) + '<span class="pill" style="background:' + es[1] + ';color:' + es[2] + '">' + es[0] + '</span></b><small class="mut">' + new Date(a.ts).toLocaleDateString('es-AR') + ' · 👆 ' + a.clics + ' clics</small></div>'
          + '<div class="mut" style="font-size:13px">' + e(A.tipos[a.tipo] || a.tipo) + (a.ciudad ? ' · ' + e(a.ciudad) : '') + ' · ' + (a.lat != null ? '📍 en el mapa' : (a.direccion ? '⚠️ dirección sin ubicar' : '🌐 solo online')) + '</div>'
          + (a.descripcion ? '<div style="font-size:14px">' + e(a.descripcion) + '</div>' : '')
          + '<div style="font-size:13px"><a href="' + e(a.url) + '" target="_blank" rel="noopener noreferrer">' + e(a.url) + '</a></div>'
          + '<div class="mut" style="font-size:12px">Contacto: ' + e([a.contacto, a.email, a.telefono].filter(Boolean).join(' · ') || '—') + '</div>'
          + '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">' + (a.estado !== 'aprobado' ? '<button class="btn sm" data-ap="' + e(a.id) + '">✅ Aprobar y publicar</button>' : '') + '<button class="btn sm ghost" data-ed="' + e(a.id) + '">✏️ Editar / ubicar</button>'
          + (a.estado === 'pendiente' ? '<button class="btn sm ghost" data-re="' + e(a.id) + '">❌ Rechazar</button>' : '') + (a.estado === 'aprobado' ? '<button class="btn sm ghost" data-pa="' + e(a.id) + '">⏸️ Despublicar</button>' : '')
          + (a.telefono ? '<a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/' + e(a.telefono.replace(/\D/g, '').length === 10 ? '549' + a.telefono.replace(/\D/g, '') : a.telefono.replace(/\D/g, '')) + '">💬 WhatsApp</a>' : '')
          + '<button class="btn sm ghost" data-bo="' + e(a.id) + '" style="color:#b91c1c">🗑️</button></div></div>';
      }).join('') : '<p class="mut">No hay plataformas acá.</p>';
      var est = function (id, es) { var a = AD.find(function (x) { return x.id === id; }); return cr('creadorAliadoGuardar', id, Object.assign({}, a, { estado: es, ubicar: true })).then(function (r) { A.lista = null; cargar(); aviso(es === 'aprobado' ? '✅ «' + a.nombre + '» publicada' + (r.lat != null ? ' (también en el mapa)' : '') : 'Listo'); pintar(); }); };
      l.querySelectorAll('[data-ap]').forEach(function (b) { b.onclick = function () { b.disabled = true; est(b.getAttribute('data-ap'), 'aprobado').catch(function () { b.disabled = false; }); }; });
      l.querySelectorAll('[data-re]').forEach(function (b) { b.onclick = function () { est(b.getAttribute('data-re'), 'rechazado'); }; });
      l.querySelectorAll('[data-pa]').forEach(function (b) { b.onclick = function () { est(b.getAttribute('data-pa'), 'pendiente'); }; });
      l.querySelectorAll('[data-ed]').forEach(function (b) { b.onclick = function () { editar(AD.find(function (x) { return x.id === b.getAttribute('data-ed'); })); }; });
      l.querySelectorAll('[data-bo]').forEach(function (b) { b.onclick = function () { var a = AD.find(function (x) { return x.id === b.getAttribute('data-bo'); }); if (!confirm('¿Borrar «' + a.nombre + '» para siempre?')) return; cr('creadorAliadoBorrar', a.id).then(function () { A.lista = null; cargar(); pintar(); }); }; });
    }).catch(function (x) { l.innerHTML = '<p class="mut">' + e(x.message) + '</p>'; });
  }
  function editar(a) {
    a = a || { estado: 'aprobado', tipo: 'otro' };
    var op = A.tipos || TIPOS_DEF;
    modal('<div class="al-f"><h2 style="margin-top:0">' + (a.id ? '✏️ Editar' : '➕ Nueva') + ' plataforma aliada</h2>'
      + '<label>Nombre *</label><input id="ae_n" maxlength="80" value="' + e(a.nombre || '') + '">'
      + '<div class="row2"><div><label>Tipo</label><select id="ae_t">' + Object.keys(op).map(function (k) { return '<option value="' + e(k) + '"' + (a.tipo === k ? ' selected' : '') + '>' + e(op[k]) + '</option>'; }).join('') + '</select></div><div><label>Ciudad</label><input id="ae_ci" maxlength="60" value="' + e(a.ciudad || '') + '"></div></div>'
      + '<label>Link *</label><input id="ae_u" maxlength="300" value="' + e(a.url || '') + '">'
      + '<label>Descripción</label><textarea id="ae_d" rows="2" maxlength="400">' + e(a.descripcion || '') + '</textarea>'
      + '<label>Logo (link a imagen)</label><input id="ae_l" maxlength="300" value="' + e(a.logo || '') + '">'
      + '<label>Dirección física (vacío = solo online, va en la sección)</label><input id="ae_di" maxlength="160" value="' + e(a.direccion || '') + '">'
      + '<div class="row2"><div><label>Latitud</label><input id="ae_la" inputmode="decimal" value="' + (a.lat != null ? a.lat : '') + '"></div><div><label>Longitud</label><input id="ae_lo" inputmode="decimal" value="' + (a.lng != null ? a.lng : '') + '"></div></div>'
      + '<p class="mut" style="font-size:12px">Dejá latitud y longitud vacías para que se ubique sola con la dirección. También podés pegar las coordenadas de Google Maps (ej: -26.40, -54.62) en Latitud.</p>'
      + '<div class="row2"><div><label>Contacto</label><input id="ae_co" value="' + e(a.contacto || '') + '"></div><div><label>WhatsApp</label><input id="ae_te" value="' + e(a.telefono || '') + '"></div></div>'
      + '<label>Correo</label><input id="ae_em" value="' + e(a.email || '') + '">'
      + '<div class="row2"><div><label>Estado</label><select id="ae_es"><option value="aprobado"' + (a.estado === 'aprobado' ? ' selected' : '') + '>✅ Publicada</option><option value="pendiente"' + (a.estado === 'pendiente' ? ' selected' : '') + '>⏳ Pendiente</option><option value="rechazado"' + (a.estado === 'rechazado' ? ' selected' : '') + '>❌ Rechazada</option></select></div>'
      + '<div><label style="display:flex;gap:6px;align-items:center;margin-top:30px"><input type="checkbox" id="ae_de" style="width:auto"' + (a.destacado ? ' checked' : '') + '> ⭐ Destacada (primera)</label></div></div>'
      + '<label>Nota interna</label><input id="ae_no" maxlength="300" value="' + e(a.nota || '') + '">'
      + '<div class="row" style="gap:8px;margin-top:10px"><button class="btn" id="ae_ok">Guardar</button><button class="btn ghost" id="ae_x">Volver</button></div></div>', true);
    var g = function (i) { return document.getElementById(i).value; };
    document.getElementById('ae_x').onclick = admin;
    document.getElementById('ae_ok').onclick = function () {
      var la = g('ae_la').trim(), lo = g('ae_lo').trim(), mm = la.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/); if (mm) { la = mm[1]; lo = mm[2]; }
      var o = { nombre: g('ae_n'), tipo: g('ae_t'), ciudad: g('ae_ci'), url: g('ae_u'), descripcion: g('ae_d'), logo: g('ae_l'), direccion: g('ae_di'), lat: la, lng: lo, contacto: g('ae_co'), telefono: g('ae_te'), email: g('ae_em'), estado: g('ae_es'), destacado: document.getElementById('ae_de').checked, nota: g('ae_no') };
      var b = this; b.disabled = true;
      cr('creadorAliadoGuardar', a.id || '', o).then(function (r) { A.lista = null; cargar(); aviso('Guardado' + (r.lat != null ? ' · 📍 en el mapa' : (o.direccion ? ' · ⚠️ no se pudo ubicar la dirección: pegá las coordenadas' : ''))); admin(); }).catch(function () { b.disabled = false; });
    };
  }
  window.crAliados = admin;
  function boton() {
    var t = document.getElementById('cr_b'); if (!t || document.getElementById('cr_al')) return;
    var b = document.createElement('button'); b.id = 'cr_al'; b.className = 'btn sm ghost'; b.type = 'button'; b.textContent = '📍 Aliados en el mapa'; b.style.margin = '0 6px 8px 0';
    b.onclick = admin; t.parentNode.insertBefore(b, t);
  }
  var pb = null; new MutationObserver(function () { clearTimeout(pb); pb = setTimeout(boton, 200); }).observe(document.documentElement, { childList: true, subtree: true });
  if (/[?&]aliados=1/.test(location.search)) { var n1 = 0, iv1 = setInterval(function () { if (document.getElementById('cr_b')) { clearInterval(iv1); admin(); } else if (typeof crAbrir === 'function' && n1 === 6) { try { crAbrir(); } catch (x) { } } if (++n1 > 150) clearInterval(iv1); }, 800); }
})();
