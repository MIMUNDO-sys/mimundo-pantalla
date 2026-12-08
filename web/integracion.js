/* =====================================================================
   Marketing ordenado en secciones:
   🎨 Diseñar flyer (hoja en blanco, control total) · 🏷️ Carteles de ofertas
   · 📦 Flyers de productos (el diseño de la tienda de siempre) · 🎬 Videos
   ===================================================================== */
(function () {
  if (window.__mmMkSec) return; window.__mmMkSec = 1;
  var SECS = [
    ['crearia', '🤖 Crear con IA', 'Contá qué querés, sumá inspiración (foto, video o link) y tus fotos o videos: te arma la publicación o el video.'],
    ['ideas', '💡 Ideas y fechas', 'Qué publicar: fechas, estación y lo que se busca hoy, con IA.'],
    ['estudio', '🎨 Diseñar flyer', 'Hoja en blanco: agregá textos, fotos, formas y fondo. Todo se mueve y se borra.'],
    ['carteles', '🏷️ Carteles de ofertas', '2x1, 3x2, descuentos, regalos… para imprimir en A4, oficio y más.'],
    ['productos', '📦 Flyers de productos', 'El diseño de la tienda: un flyer por producto, en un clic.'],
    ['videos', '🎬 Videos', 'Editor completo: escenas, textos animados, música y tu voz.']
  ];
  var SEC = 'estudio';
  try { SEC = localStorage.getItem('mm_mk_sec') || 'estudio'; } catch (e) { }
  var dibujando = false, PEDIDO = '', PEDIDO_V = '', VE = null;
  var VSUBS = [['editor', '✂️ Editor de video'], ['ia', '🤖 Video rápido con IA'], ['flyers', '🖼️ Video con mis flyers (clásico)']];
  function vsub() { try { return localStorage.getItem('mm_vsub') || 'editor'; } catch (e) { return 'editor'; } }
  function subBarra(v) {
    var pb = document.getElementById('pb'); if (!pb) return;
    var b = document.getElementById('mm_vsub');
    if (!b) { b = document.createElement('div'); b.id = 'mm_vsub'; pb.parentNode.insertBefore(b, pb); }
    b.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px';
    b.innerHTML = VSUBS.map(function (x) { return '<button type="button" data-v="' + x[0] + '" style="flex:1 1 180px;border:2px solid ' + (x[0] === v ? '#2563eb;background:#eff6ff' : '#e2e8f0;background:#fff') + ';border-radius:12px;padding:9px;font:inherit;font-weight:700;cursor:pointer;color:#0f172a">' + x[1] + '</button>'; }).join('');
    b.querySelectorAll('[data-v]').forEach(function (x) { x.onclick = function () { try { localStorage.setItem('mm_vsub', x.getAttribute('data-v')); } catch (e) { } if (VE) { VE.parar(); VE = null; } marketingView(); }; });
  }
  // ---------- 🖥️ Enviar a la pantalla (diseños, carteles y videos) ----------
  function escH(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function blobB64(b) { return new Promise(function (ok, ko) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1]); }; r.onerror = ko; r.readAsDataURL(b); }); }
  function cvBlob(cv) { return new Promise(function (ok) { cv.toBlob(ok, 'image/jpeg', 0.9); }); }
  function escalarCv(cv, max) { var k = Math.min(1, max / Math.max(cv.width, cv.height)); if (k >= 1) return cv; var o = document.createElement('canvas'); o.width = Math.round(cv.width * k); o.height = Math.round(cv.height * k); o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height); return o; }
  function nomArch(s) { return String(s || 'contenido').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '_').replace(/^_|_$/g, '').slice(0, 50) || 'contenido'; }
  window.mmAPantalla = function (o) {
    if (!S.user || S.user.Rol !== 'admin') { try { toast('Solo el administrador puede mandar contenido a la pantalla.', 1); } catch (e) { } return; }
    var esVideo = o.tipo === 'video', d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:99995;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:12px;font-family:system-ui,sans-serif';
    d.innerHTML = '<div style="background:#fff;border-radius:16px;padding:18px;max-width:460px;width:100%;color:#0f172a">' +
      '<h3 style="margin:0 0 6px">🖥️ Enviar a la pantalla</h3><p style="margin:0 0 10px;color:#475569;font-size:14px">«' + escH(o.titulo || 'Contenido') + '» se agrega a lo que muestran tus televisores. Si ya lo habías mandado, se reemplaza.</p>' +
      (esVideo ? '' : '<label style="display:block;font-size:13px;font-weight:600;margin-bottom:8px">Segundos en pantalla<input data-s type="number" min="3" max="600" value="10" style="display:block;width:100%;box-sizing:border-box;margin-top:3px;border:1px solid #cbd5e1;border-radius:9px;padding:8px;font:inherit"></label>') +
      '<label style="display:block;font-size:13px;font-weight:600;margin-bottom:8px">Mostrar hasta (vacío = siempre)<input data-h type="date" style="display:block;width:100%;box-sizing:border-box;margin-top:3px;border:1px solid #cbd5e1;border-radius:9px;padding:8px;font:inherit"></label>' +
      '<div data-est style="font-size:13px;color:#475569;min-height:18px;margin:4px 0 10px"></div>' +
      '<div style="display:flex;gap:8px"><button data-ok style="flex:1;background:#0d9488;color:#fff;border:0;border-radius:10px;padding:11px;font:inherit;font-weight:700;cursor:pointer">🖥️ Enviar</button><button data-x style="flex:0 0 auto;background:#f1f5f9;border:0;border-radius:10px;padding:11px 16px;font:inherit;cursor:pointer">Cancelar</button></div></div>';
    document.body.appendChild(d);
    var est = d.querySelector('[data-est]'), cerrar = function () { d.remove(); };
    d.querySelector('[data-x]').onclick = cerrar;
    d.querySelector('[data-ok]').onclick = function () {
      var b = this; b.disabled = true; b.textContent = 'Preparando…';
      var hasta = d.querySelector('[data-h]').value, seg = d.querySelector('[data-s]') ? Math.max(3, +d.querySelector('[data-s]').value || 10) : Math.max(3, Math.round(o.dur || 15));
      var listo = o.blob ? Promise.resolve(o.blob) : o.canvas ? cvBlob(escalarCv(o.canvas, 1920)) : o.obtener();
      Promise.resolve(listo).then(function (blob) {
        if (!blob) throw new Error('No se pudo preparar el contenido.');
        if (blob.size > 30 * 1048576) throw new Error('El video pesa ' + (blob.size / 1048576).toFixed(0) + ' MB; el máximo es 30 MB. Hacelo más corto.');
        var mime = (blob.type || (esVideo ? 'video/webm' : 'image/jpeg')).split(';')[0];
        var ext = /mp4/.test(mime) ? 'mp4' : /webm/.test(mime) ? 'webm' : /png/.test(mime) ? 'png' : 'jpg';
        est.textContent = esVideo ? '⏳ Subiendo el video (' + (blob.size / 1048576).toFixed(1) + ' MB)…' : '⏳ Subiendo la imagen…'; b.textContent = 'Subiendo…';
        return blobB64(blob).then(function (b64) { return call('mkSubirArchivo', S.token, nomArch(o.titulo) + '.' + ext, mime, b64); });
      }).then(function (r) {
        est.textContent = '⏳ Agregando a la pantalla…';
        return call('pantallaGuardar', S.token, { id: 'MK_' + String(o.id || Date.now()).replace(/[^\w-]/g, '').slice(0, 40), tipo: esVideo ? 'video' : 'imagen', titulo: o.titulo || 'Contenido', url: esVideo ? r.url : r.img, texto: '', duracion: seg, orden: 50, activo: true, desde: '', hasta: hasta ? hasta + 'T23:59' : '', dias: [], hIni: '', hFin: '' });
      }).then(function () {
        cerrar(); try { toast('🖥️ Listo: ya está en la pantalla ✔'); } catch (e) { }
        if (o.alListo) o.alListo();
      }).catch(function (e) { b.disabled = false; b.textContent = '🖥️ Reintentar'; est.innerHTML = '<span style="color:#be123c">⚠️ ' + escH((e && e.message) || 'No se pudo enviar.') + '</span>'; });
    };
  };
  function pantallaEstudio(E) {
    var doc = JSON.parse(JSON.stringify(E.doc));
    window.mmEstudio.renderizar(doc, function (cv) { window.mmAPantalla({ tipo: 'imagen', canvas: cv, titulo: doc.nombre || (E.modo === 'cartel' ? 'Cartel' : 'Flyer'), id: 'EST_' + (doc.id || nomArch(doc.nombre)) }); });
  }
  function dibujarFlyer(f, cv, k) {
    var its = (f.datos && f.datos.items) || [];
    return Promise.all(its.map(function (it) { return it.img && MKF._cargarImg ? MKF._cargarImg(it.img).catch(function () { }) : null; }))
      .then(function () { MKF._dibujar(cv, f.datos, k); });
  }
  function ponerVideo(txt, n) {
    var t = document.getElementById('mmx_via');
    if (t) { t.value = txt; t.scrollIntoView({ block: 'center' }); t.focus(); return; }
    if ((n || 0) < 20) setTimeout(function () { ponerVideo(txt, (n || 0) + 1); }, 300);
  }

  var css = document.createElement('style');
  css.textContent = '#mm_mksec{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}' +
    '#mm_mksec button{flex:1 1 160px;border:2px solid var(--line,#e2e8f0);background:#fff;border-radius:14px;padding:10px 12px;text-align:left;cursor:pointer;font:inherit;color:var(--navy,#0f172a)}' +
    '#mm_mksec button[data-s=crearia]{background:linear-gradient(135deg,#ede9fe,#e0f2fe);border-color:#a78bfa}' +
    '#mm_mksec button b{display:block;font-size:15px}#mm_mksec button span{display:block;font-size:12px;color:#64748b;margin-top:2px}' +
    '#mm_mksec button.on{border-color:var(--teal,#14b8a6);background:#effcf9;box-shadow:0 0 0 3px rgba(20,184,166,.18)}';
  document.head.appendChild(css);

  var IA_URL = 'https://mimundo-vending.mimundo-154.workers.dev';
  function iaPedir(ruta, cuerpo) {
    return fetch(IA_URL + ruta, cuerpo ? { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Token': S.token }, body: JSON.stringify(cuerpo) } : { headers: { 'X-Token': S.token } })
      .then(function (r) { return r.json().catch(function () { return { e: 'El servidor no respondió bien.' }; }); }, function () { throw new Error('Sin conexión con la IA. Probá de nuevo.'); })
      .then(function (j) { if (!j.ok) throw new Error(j.e || 'No se pudo.'); return j; });
  }
  var IA = {
    diseno: function (b) { return iaPedir('/ia/diseno', b); },
    imagen: function (p) { return iaPedir('/ia/imagen', { pedido: p }); },
    orden: function () { return iaPedir('/ia/orden'); },
    guardarOrden: function (o, ov) { return iaPedir('/ia/orden', { orden: o, ordenVideo: ov }); },
    ideas: function (b) { return iaPedir('/ia/ideas', b); },
    guion: function (b) { return iaPedir('/ia/guion', b); }
  };
  window.mmIA = IA;
  // la orden fija para videos se suma sola al pedido del «🤖 Video con IA»
  (function envolverVideo() {
    if (typeof window.mmVidIA !== 'function') return setTimeout(envolverVideo, 1000);
    if (window.mmVidIA.__orden) return;
    var orig = window.mmVidIA;
    window.mmVidIA = function () {
      var t = document.getElementById('mmx_via');
      if (!t || !t.value.trim()) return orig.apply(this, arguments);
      var args = arguments, self = this, txt = t.value;
      IA.orden().then(function (r) {
        if (r.ordenVideo) t.value = txt + '\n\n(Indicaciones fijas del comercio: ' + r.ordenVideo + ')';
      }).catch(function () { }).then(function () {
        orig.apply(self, args);
        setTimeout(function () { t.value = txt; }, 50);
      });
    };
    window.mmVidIA.__orden = 1;
  })();
  function productos() { try { return (S.tienda && S.tienda.productos) || []; } catch (e) { return []; } }
  function fotoProducto(p) { return api('imagenProducto', S.token, p.ID); }

  function barra() {
    var pb = document.getElementById('pb');
    if (!pb) return;
    var b = document.getElementById('mm_mksec');
    if (!b) {
      b = document.createElement('div');
      b.id = 'mm_mksec';
      pb.parentNode.insertBefore(b, pb);
    }
    b.innerHTML = SECS.map(function (s) {
      return '<button type="button" data-s="' + s[0] + '" class="' + (s[0] === SEC ? 'on' : '') + '"><b>' + s[1] + '</b><span>' + s[2] + '</span></button>';
    }).join('');
    b.querySelectorAll('button').forEach(function (x) {
      x.onclick = function () { SEC = x.getAttribute('data-s'); try { localStorage.setItem('mm_mk_sec', SEC); } catch (e) { } marketingView(); };
    });
  }
  function quitarBarra() { var b = document.getElementById('mm_mksec'); if (b) b.remove(); }

  function instalar() {
    if (typeof marketingView !== 'function' || typeof MKF === 'undefined' || !window.mmEstudio) return setTimeout(instalar, 400);
    var anterior = marketingView;
    marketingView = async function () {
      if (dibujando) return;
      dibujando = true;
      try {
        barra();
        var pb = document.getElementById('pb');
        if (SEC === 'ideas' && window.mmIdeas) {
          pb.innerHTML = '<div id="mm_ideas_c"></div>';
          window.mmIdeas.render(document.getElementById('mm_ideas_c'), {
            ia: IA,
            accion: function (tipo, txt) {
              SEC = tipo === 'cartel' ? 'carteles' : tipo === 'video' ? 'videos' : 'estudio';
              try { localStorage.setItem('mm_mk_sec', SEC); if (tipo === 'video') localStorage.setItem('mm_vsub', 'editor'); } catch (e) { }
              if (tipo === 'video') PEDIDO_V = txt; else PEDIDO = txt;
              dibujando = false; marketingView();
              try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { }
            }
          });
        } else if (SEC === 'estudio' || SEC === 'carteles' || SEC === 'crearia') {
          if (!S.tienda || !S.tienda.productos) { try { S.tienda = await api('getTienda'); } catch (e) { } }
          pb.innerHTML = '<div id="mm_est_c"></div>';
          window.mmEstudio.montar(document.getElementById('mm_est_c'), {
            modo: SEC === 'carteles' ? 'cartel' : 'flyer',
            productos: productos,
            imagenProducto: fotoProducto,
            ia: IA,
            pedidoIA: PEDIDO || '',
            abrirIA: SEC === 'crearia' ? 'ref' : false,
            aVideo: function (x) {
              SEC = 'videos'; try { localStorage.setItem('mm_mk_sec', SEC); localStorage.setItem('mm_vsub', 'editor'); } catch (e) { }
              PEDIDO_V = x.texto || ' '; window.__mmVidExtra = x; dibujando = false; marketingView();
              try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { }
            },
            pantalla: pantallaEstudio,
            extraPlantillas: [{ modo: 'flyer', icono: '🏪', n: 'Diseño de la tienda (flyers de productos)', accion: function () { SEC = 'productos'; marketingView(); } }]
          });
          PEDIDO = '';
        } else if (SEC === 'videos') {
          await anterior();   // carga los flyers guardados
          var vs = vsub();
          subBarra(vs);
          if (VE) { VE.parar(); VE = null; }
          if (vs === 'editor' && window.mmVideoEd) {
            pb.innerHTML = '<div id="mm_ve_c"></div>';
            VE = window.mmVideoEd.montar(document.getElementById('mm_ve_c'), {
              ia: IA,
              flyers: function () { return (MKF._F && MKF._F.list) || []; },
              dibujarFlyer: dibujarFlyer,
              pantalla: function (o) { window.mmAPantalla(o); },
              estudio: { productos: productos, imagenProducto: fotoProducto }
            });
            if (PEDIDO_V) { var pv = PEDIDO_V.trim(); PEDIDO_V = ''; setTimeout(function () { if (VE) { VE._iaExtra = window.__mmVidExtra || null; window.__mmVidExtra = null; VE.armarIA(pv); } }, 400); }
          } else if (vs === 'ia' && typeof window.mmVidIAAbrir === 'function') window.mmVidIAAbrir();
          else if (MKF && MKF.video) MKF.video();
        } else {
          await anterior();
        }
      } finally { dibujando = false; }
    };
    // la barra de secciones solo se ve en Marketing
    setInterval(function () {
      try {
        if (S.tab === 'Marketing' && document.getElementById('pb')) { if (!document.getElementById('mm_mksec')) barra(); }
        else quitarBarra();
        var vsb = document.getElementById('mm_vsub');
        if (vsb && (S.tab !== 'Marketing' || SEC !== 'videos')) vsb.remove();
        if (VE && !document.getElementById('mm_ve_c')) { VE.parar(); VE = null; }
      } catch (e) { }
    }, 800);
  }
  instalar();
})();
// Flyers de productos: «en blanco» predeterminado + panel «Fondo del flyer» coherente
(function () {
  function ed() { try { return MKF._F && MKF._F.ed ? MKF._F.ed.d : null; } catch (e) { return null; } }
  function marcar() {
    var box = document.getElementById('mmx_fy'), d = ed(); if (!box || !d) return;
    var est = d.fondoX && d.fondoX.est, bl = (d.diseno || MKF._disDef()) !== 'tienda';
    var o = box.querySelector('[data-e="orig"]'), b = box.querySelector('[data-e="blanco"]');
    if (o) { o.classList.toggle('on', !est && !bl); if (o.textContent.indexOf('Diseño de la tienda') < 0) o.textContent = '🟩 Diseño de la tienda'; }
    if (b) b.classList.toggle('on', (!est && bl) || est === 'blanco');
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('#mmx_fy [data-e]'); if (!btn) return;
    var k = btn.getAttribute('data-e'), d = ed(); if (!d) return;
    if (k === 'orig' || k === 'blanco') {
      e.stopPropagation(); e.preventDefault();
      var modo = k === 'orig' ? 'tienda' : 'blanco';
      d.fondoX = null;
      if ((d.diseno || MKF._disDef()) !== modo) MKF._diseno(modo);
      else { MKF._F.edDirty = true; MKF._redraw(); }
      setTimeout(marcar, 50);
    } else setTimeout(marcar, 50);
  }, true);
  setInterval(function () {
    marcar();
    if (window.mmFlyerCero && !window.mmFlyerCero.__blanco && typeof MKF !== 'undefined' && MKF._nuevoFlyer) {
      window.mmFlyerCero = function () {
        var F = MKF._F, h = new Date();
        try { toast('Creando flyer…'); } catch (e) { }
        var nom = 'Flyer nuevo ' + ('0' + h.getDate()).slice(-2) + '/' + ('0' + (h.getMonth() + 1)).slice(-2);
        var it = { pid: '', nombre: 'TU PRODUCTO', detalle: '', precio: '', antes: '', codigo: '', img: '', zoom: 1, ox: 0, oy: 0 };
        call('mkFlyersCrear', S.token, [{ nombre: nom, datos: MKF._nuevoFlyer([it], { mostrarCodigo: false }) }]).then(function (ids) {
          return call('mkFlyersListar', S.token).then(function (l) { F.list = l; MKF.editar(ids[0]); });
        }).catch(function () { });
      };
      window.mmFlyerCero.__blanco = 1;
    }
  }, 500);
})();
