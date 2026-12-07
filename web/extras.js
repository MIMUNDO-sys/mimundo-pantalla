/* =====================================================================
   Extras de uso diario:
   1) Novedades: aviso al dueño cuando comentan, y editar / borrar fotos.
   2) «Salir» actualiza la pantalla al instante.
   3) Al recargar, vuelve a la última pestaña o vista.
   4) Mensajes de invitación más tentadores.
   ===================================================================== */
(function () {
  if (window.__mmExtras) return; window.__mmExtras = 1;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hayS() { return typeof S !== 'undefined' && S; }
  function esDueno() { return hayS() && S.user && S.user.Rol === 'admin' && S.token; }
  function rpc(fn) { var a = [].slice.call(arguments); return (typeof api === 'function' ? api.apply(null, a) : Promise.reject(new Error('sin api'))); }
  function aviso(m, err) { try { toast(m, err); } catch (e) { } }

  // ---------------- 1a) comentario publicado → aviso al dueño ----------------
  var _f = window.fetch;
  window.fetch = function (u, o) {
    var p = _f.apply(this, arguments);
    try {
      var url = typeof u === 'string' ? u : (u && u.url) || '';
      if (/\/nv\/api\/coment(\?|$)/.test(url) && o && String(o.method || '').toUpperCase() === 'POST') {
        var b = {}; try { b = JSON.parse(o.body || '{}'); } catch (e) { }
        p.then(function (r) { return r.clone().json(); }).then(function (j) { if (j && j.ok && b.f) rpc('nvComentAviso', b.f).catch(function () { }); }).catch(function () { });
      }
    } catch (e) { }
    return p;
  };

  // ---------------- 1b) editar / borrar novedades ----------------
  var TIPOS = { producto: '🛍️ Producto', exhibicion: '🪟 Exhibición', local: '🏪 Mi local', oferta: '🔥 Oferta', novedad: '✨ Novedad' };
  function nvApi(p, body) {
    return _f('/nv/api/' + p, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', 'X-Token': (hayS() && S.token) || '' }, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) throw new Error((j && j.e) || 'No se pudo completar'); return j; });
  }
  function css() {
    if (document.getElementById('nve_css')) return; var s = document.createElement('style'); s.id = 'nve_css';
    s.textContent = '.nv-g>div{position:relative}.nv-g .x,.nv-g .nve-ed{position:absolute;top:6px;width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.95);box-shadow:0 2px 6px rgba(0,0,0,.25);font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;z-index:2}.nv-g .x{right:6px}.nv-g .nve-ed{right:46px}'
      + '#nve_ov{position:fixed;inset:0;z-index:2147483600;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:14px}#nve_ov .bx{background:#fff;border-radius:16px;max-width:420px;width:100%;padding:16px;font:15px system-ui}#nve_ov img{width:100%;max-height:220px;object-fit:cover;border-radius:12px}#nve_ov textarea{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:9px;font:inherit;margin:8px 0}#nve_ov .tp{display:flex;flex-wrap:wrap;gap:6px}#nve_ov .tp button{border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:6px 10px;font:inherit;cursor:pointer}#nve_ov .tp button.on{background:#12263F;color:#fff;border-color:#12263F}#nve_ov .ac{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}#nve_ov .ac button{flex:1;border:0;border-radius:10px;padding:10px;font:700 14px system-ui;cursor:pointer}#nve_ov .g{background:#0f766e;color:#fff}#nve_ov .c{background:#e2e8f0}#nve_ov .d{background:#fee2e2;color:#b91c1c}'
      + '.nvv .nve-bar{position:absolute;left:50%;transform:translateX(-50%);bottom:86px;display:flex;gap:8px;z-index:5}.nvv .nve-bar button{border:0;border-radius:999px;padding:8px 14px;font:700 14px system-ui;background:rgba(255,255,255,.95);cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.3)}';
    document.head.appendChild(s);
  }
  // f: {id,url,texto,tipo}; listo(cambio) → 'editada' | 'borrada'
  function editar(f, listo) {
    css(); var tipo = f.tipo || 'producto';
    var ov = document.createElement('div'); ov.id = 'nve_ov';
    ov.innerHTML = '<div class="bx"><b style="font-size:17px">✏️ Editar novedad</b><img src="' + esc(f.url) + '" alt="" style="margin-top:8px"><textarea maxlength="200" rows="3" placeholder="Contá algo de esta foto (precio, oferta, novedad…)">' + esc(f.texto || '') + '</textarea>'
      + '<div style="font-weight:700;color:#475569;margin-bottom:6px">¿Qué estás mostrando?</div><div class="tp">' + Object.keys(TIPOS).map(function (k) { return '<button type="button" data-t="' + k + '" class="' + (k === tipo ? 'on' : '') + '">' + TIPOS[k] + '</button>'; }).join('') + '</div>'
      + '<div class="ac"><button class="g" data-a="g">💾 Guardar</button><button class="d" data-a="b">🗑️ Borrar foto</button><button class="c" data-a="x">Cancelar</button></div></div>';
    document.body.appendChild(ov);
    var cerrar = function () { ov.remove(); };
    ov.onclick = function (e) { if (e.target === ov) cerrar(); };
    ov.querySelectorAll('.tp button').forEach(function (b) { b.onclick = function () { tipo = b.getAttribute('data-t'); ov.querySelectorAll('.tp button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    ov.querySelector('[data-a=x]').onclick = cerrar;
    ov.querySelector('[data-a=g]').onclick = function () {
      var bt = this, tx = ov.querySelector('textarea').value.trim(); bt.disabled = true; bt.textContent = 'Guardando…';
      rpc('nvEditar', S.token, f.id, { texto: tx, tipo: tipo }).then(function (r) { f.texto = r.texto; f.tipo = r.tipo; cerrar(); aviso('✅ Novedad actualizada'); if (listo) listo('editada'); })
        .catch(function (e) { bt.disabled = false; bt.textContent = '💾 Guardar'; aviso(e.message, 1); });
    };
    ov.querySelector('[data-a=b]').onclick = function () {
      if (!confirm('¿Borrar esta foto? Deja de verse en tu tienda y en la portada.')) return;
      var bt = this; bt.disabled = true;
      nvApi('s/borrar', { id: f.id }).then(function () { cerrar(); aviso('🗑️ Foto borrada'); if (listo) listo('borrada'); })
        .catch(function (e) { bt.disabled = false; aviso(e.message, 1); });
    };
  }
  // En Mi tienda › Novedades: botón ✏️ en cada foto
  function enPanel() {
    if (!esDueno()) return; var g = document.querySelector('#pb .nv-g'); if (!g || g.getAttribute('data-nve')) return;
    g.setAttribute('data-nve', '1'); css();
    nvApi('s/mias').then(function (d) {
      var F = (d && d.fotos) || [];
      g.querySelectorAll(':scope > div').forEach(function (t) {
        var im = t.querySelector('img'); if (!im) return; var f = F[Number(im.getAttribute('data-k'))]; if (!f || t.querySelector('.nve-ed')) return;
        var b = document.createElement('button'); b.type = 'button'; b.className = 'nve-ed'; b.title = 'Editar'; b.textContent = '✏️';
        b.onclick = function (e) { e.stopPropagation(); editar(f, function () { if (typeof window.nvPanel === 'function') window.nvPanel(); }); };
        t.appendChild(b);
      });
    }).catch(function () { });
  }
  // En el visor de fotos (cuando el dueño mira las suyas): «Editar» y «Borrar»
  var VER = null;
  (function envolverVer() {
    if (typeof window.nvVer !== 'function') return setTimeout(envolverVer, 800);
    if (window.nvVer.__nve) return;
    var _v = window.nvVer;
    window.nvVer = function (o) { VER = o; return _v.apply(this, arguments); };
    window.nvVer.__nve = 1;
  })();
  function enVisor() {
    var d = document.querySelector('.nvv'); if (!d || !VER || !VER.token || !esDueno()) return;
    var f0 = d.querySelector('.nvv-f'); if (!f0 || f0.querySelector('.nve-bar')) return;
    var im = f0.querySelector('img'); if (!im) return;
    var f = (VER.fotos || []).find(function (x) { return im.getAttribute('src') === x.url; }); if (!f) return;
    css(); var bar = document.createElement('div'); bar.className = 'nve-bar';
    bar.innerHTML = '<button type="button">✏️ Editar</button>';
    bar.querySelector('button').onclick = function (e) {
      e.stopPropagation(); var bx = d.querySelector('.nvv-b'); // pausa el avance automático
      editar(f, function (c) { d.remove(); if (typeof window.nvPanel === 'function' && document.querySelector('#pb .nv-g, #pb #nv_cam')) window.nvPanel(); });
    };
    f0.appendChild(bar);
  }

  // ---------------- 2) «Salir» al instante ----------------
  function envolverSalir() {
    if (typeof logout !== 'function') return;
    if (logout.__mmSal) return;
    var _l = logout;
    logout = function () {
      var r = _l.apply(this, arguments);
      try { localStorage.removeItem('mm_ult'); } catch (e) { }
      var re = function () { try { if (hayS() && !S.user) { nav(); if (S.view !== 'shop' || !document.querySelector('#app #mp_sec, #app .hero')) go('shop'); } } catch (e) { } };
      re(); setTimeout(re, 60); setTimeout(re, 600);
      return r;
    };
    logout.__mmSal = 1;
  }

  // ---------------- 3) volver a la última vista al recargar ----------------
  var GUARDAR = false, ULT = '';
  function guardar() {
    if (!GUARDAR || !hayS()) return;
    try {
      var v = { v: S.view || 'shop', tab: S.tab || '', u: (S.user && S.user.ID) || '', tc: S.tc || '', ts: Date.now() }, k = v.v + '|' + v.tab + '|' + v.u + '|' + v.tc;
      if (k === ULT) return; ULT = k; localStorage.setItem('mm_ult', JSON.stringify(v));
    } catch (e) { }
  }
  function restaurar() {
    var u = null; try { u = JSON.parse(localStorage.getItem('mm_ult') || 'null'); } catch (e) { }
    var fin = function () { GUARDAR = true; guardar(); };
    if (!u || Date.now() - (u.ts || 0) > 12 * 3600e3 || u.v === 'shop' || location.search.length > 1 || location.hash.length > 1) return fin();
    var n = 0, iv = setInterval(function () {
      n++;
      var listo = hayS() && S.view && document.getElementById('app') && document.getElementById('app').innerHTML.length > 50;
      if (listo && (!u.u || (S.user && S.user.ID === u.u))) {
        clearInterval(iv);
        try {
          if ((S.tc || '') !== (u.tc || '')) return fin();
          if (u.v === 'panel' && S.user && S.user.Rol !== 'cliente') { var T = (typeof TABS !== 'undefined' && TABS[S.user.Rol]) || []; if (u.tab && T.indexOf(u.tab) >= 0) S.tab = u.tab; go('panel');
            var fijar = function () { try { if (S.view === 'panel' && u.tab && T.indexOf(u.tab) >= 0 && S.tab !== u.tab) { S.tab = u.tab; panel(); } } catch (e) { } };
            setTimeout(fijar, 400); setTimeout(fijar, 1200); setTimeout(fijar, 2500); }
          else if (['acc', 'msg', 'mapa'].indexOf(u.v) >= 0 && S.user) go(u.v);
        } catch (e) { }
        setTimeout(fin, 3000);
      } else if (n > 40) { clearInterval(iv); fin(); }
    }, 250);
  }

  // ---------------- 4) invitaciones más tentadoras ----------------
  var MSJ = [
    '🎁 ¡Te paso algo bueno! En Mi Mundo Tienda sumás puntos por comprar, por entrar cada día y por invitar amigos, y los cambiás por regalos sorpresa y descuentos en las tiendas del barrio. Registrate gratis con mi link 👇',
    '💸 ¿Querés descuentos, sorteos y regalos sin gastar de más? Entrá a Mi Mundo Tienda con mi link, sumá puntos con cada compra y canjealos por premios 🎉',
    '⭐ Ganá puntos y cambialos por regalos sorpresa 🎁, descuentos 💸 y sorteos 🎟️ en las tiendas de tu zona. Es gratis y te lleva un minuto. ¡Sumate con mi link!',
    '🛍️ Pedí a las tiendas cerca tuyo, seguí tu pedido en vivo y juntá puntos para regalos y descuentos. Cuantos más amigos invitás, más premios ganás. Empezá con mi link 👉'
  ];
  function msj() { return MSJ[Math.floor(Math.random() * MSJ.length)]; }
  var VIEJOS = /^(¡Mirá Mi Mundo Tienda!|Mirá esta tienda de )/;
  try {
    if (navigator.share && !navigator.share.__mm) {
      var _sh = navigator.share.bind(navigator);
      navigator.share = function (d) { try { if (d && d.text && VIEJOS.test(d.text)) d = Object.assign({}, d, { text: msj() }); } catch (e) { } return _sh(d); };
      navigator.share.__mm = 1;
    }
  } catch (e) { }
  function waNuevo(href) {
    try {
      var u = new URL(href), t = u.searchParams.get('text') || ''; if (!VIEJOS.test(t)) return null;
      var link = (t.match(/https?:\/\/\S+$/) || [''])[0]; return u.origin + u.pathname + '?text=' + encodeURIComponent(msj() + (link ? '\n' + link : ''));
    } catch (e) { return null; }
  }
  var _wo = window.open;
  window.open = function (u) { try { if (typeof u === 'string' && /^https:\/\/wa\.me\//.test(u)) { var n = waNuevo(u); if (n) arguments[0] = n; } } catch (e) { } return _wo.apply(this, arguments); };
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href^="https://wa.me/"]'); if (!a) return;
    var n = waNuevo(a.getAttribute('href')); if (n) a.setAttribute('href', n);
  }, true);

  // ---------------- 5) «Ingresar» también sirve para el dueño de una tienda ----------------
  function envolverIngreso() {
    if (typeof doAuth !== 'function' || doAuth.__mmDueno) return;
    var _da = doAuth;
    doAuth = async function (m) {
      if (m === 'reg') return _da.apply(this, arguments);
      var u = ((document.getElementById('a_u') || {}).value || '').trim(), p = (document.getElementById('a_p') || {}).value || '', antes = S.tc || '', r;
      try { r = await api('login', u, p, S.tc); }
      catch (e) {
        // no está en esta tienda: probamos si es dueño (o personal) de otra tienda
        if (/incorrect/i.test(String(e && e.message))) { try { r = await api('loginDueno', u, p); } catch (e2) { aviso(e.message, 1); throw e; } }
        else { aviso(e.message, 1); throw e; }
      }
      entrarOk(r); try { closeM(); } catch (x) { }
      if ((S.tc || '') !== antes) {   // entró a otra tienda: se carga su vitrina, su logo y sus colores
        try { S.tienda = await api('getTienda'); if (typeof dirMarca === 'function') dirMarca(); } catch (x) { }
        try { if (typeof tiendaCab === 'function') await tiendaCab(); } catch (x) { }
        try { if (typeof temaCargar === 'function') await temaCargar(); } catch (x) { }
      }
      aviso('¡Bienvenido/a ' + (S.user.Nombre || S.user.Usuario) + '!');
      go(S.cart && S.cart.length && S.view === 'shop' ? 'shop' : (S.user.Rol === 'cliente' ? 'shop' : 'panel'));
    };
    doAuth.__mmDueno = 1;
  }

  // ---------------- arranque ----------------
  var pend = null;
  new MutationObserver(function () { clearTimeout(pend); pend = setTimeout(function () { enPanel(); enVisor(); guardar(); }, 120); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setInterval(guardar, 1500);
  function ini() { envolverSalir(); setTimeout(envolverSalir, 2500); setTimeout(envolverSalir, 6000); envolverIngreso(); setTimeout(envolverIngreso, 2500); setTimeout(envolverIngreso, 6000); restaurar(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ini); else ini();
})();
