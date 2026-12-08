/* =====================================================================
   🔐 PERMISOS (micrófono, cámara, ubicación) con ayuda clara
   - Cuando el celular o el navegador bloquea un permiso, aparece una ventanita que explica
     cómo activarlo (en la app, en Chrome/Android o en iPhone) y un botón para probar de nuevo.
   - Funciona solo para TODAS las funciones que usan micrófono, cámara o ubicación.
   ===================================================================== */
(function () {
  if (window.__mmPerm) return; window.__mmPerm = 1;
  var ua = navigator.userAgent || '';
  var esApp = /; wv\)|MiMundo|mimundotienda/i.test(ua);
  var esAndroid = /Android/i.test(ua), esIOS = /iPhone|iPad|iPod/i.test(ua);
  var NOM = { microfono: ['🎤', 'el micrófono', 'Micrófono'], camara: ['📷', 'la cámara', 'Cámara'], ubicacion: ['📍', 'la ubicación', 'Ubicación'] };
  var ULT = {};
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pasos(t) {
    var n = NOM[t] || NOM.microfono;
    if (esApp) return ['Abrí los <b>Ajustes</b> del celular.', 'Entrá a <b>Aplicaciones</b> → <b>Mi mundo tienda</b> → <b>Permisos</b>.', 'Tocá <b>' + n[2] + '</b> y elegí <b>Permitir</b>' + (t === 'ubicacion' ? ' (mejor «Permitir solo mientras se usa la app»)' : '') + '.', 'Volvé a la app y tocá <b>Probar de nuevo</b>.'];
    if (esIOS) return ['Abrí <b>Ajustes</b> del iPhone → <b>Safari</b> (o el navegador que uses).', 'Entrá a <b>' + n[2] + '</b> y elegí <b>Permitir</b> o <b>Preguntar</b>.', (t === 'ubicacion' ? 'Revisá también <b>Ajustes → Privacidad → Localización</b> esté activada.' : 'Si sigue sin andar, recargá la página.'), 'Volvé y tocá <b>Probar de nuevo</b>.'];
    if (esAndroid) return ['Tocá el <b>candado 🔒</b> (o los ⋮ ajustes) al lado de la dirección de la página, arriba.', 'Entrá a <b>Permisos</b> → <b>' + n[2] + '</b> → <b>Permitir</b>.', (t === 'ubicacion' ? 'Fijate que la <b>Ubicación</b> del celular esté encendida (bajá la barra de arriba).' : 'Si no aparece, Ajustes del celular → Apps → Chrome → Permisos → ' + n[2] + '.'), 'Volvé y tocá <b>Probar de nuevo</b>.'];
    return ['Hacé clic en el <b>candado 🔒</b> a la izquierda de la dirección de la página.', 'Buscá <b>' + n[2] + '</b> y elegí <b>Permitir</b>.', 'Recargá la página si te lo pide.', 'Tocá <b>Probar de nuevo</b>.'];
  }
  function pedir(t) {
    if (t === 'ubicacion') return new Promise(function (ok) { if (!navigator.geolocation) return ok(false); ORIG.gcp(function () { ok(true); }, function () { ok(false); }, { enableHighAccuracy: true, timeout: 15000 }); });
    if (!navigator.mediaDevices || !ORIG.gum) return Promise.resolve(false);
    return ORIG.gum(t === 'camara' ? { video: true } : { audio: true }).then(function (s) { try { s.getTracks().forEach(function (x) { x.stop(); }); } catch (y) { } return true; }, function () { return false; });
  }
  function ayuda(t, reintentar, motivo) {
    t = NOM[t] ? t : 'microfono';
    if (ULT[t] && Date.now() - ULT[t] < 8000) return; ULT[t] = Date.now();
    var n = NOM[t], v = document.getElementById('mm_perm'); if (v) v.remove();
    var d = document.createElement('div'); d.id = 'mm_perm';
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
    d.innerHTML = '<div style="background:#fff;border-radius:18px;max-width:420px;width:100%;padding:18px 18px 14px;box-shadow:0 20px 50px rgba(0,0,0,.3);color:#0f172a">'
      + '<div style="font-size:42px;text-align:center">' + n[0] + '</div>'
      + '<h3 style="margin:4px 0 6px;text-align:center">Hace falta permiso para usar ' + n[1] + '</h3>'
      + '<p style="margin:0 0 10px;color:#475569;text-align:center;font-size:14px">' + e(motivo || ('El ' + (esApp ? 'celular' : 'navegador') + ' bloqueó ' + n[1] + '. Activá el permiso así:')) + '</p>'
      + '<ol style="margin:0 0 12px;padding-left:22px;line-height:1.5;font-size:15px">' + pasos(t).map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ol>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-p style="flex:1;border:0;border-radius:12px;padding:12px;background:#12263F;color:#fff;font:700 15px system-ui;cursor:pointer">🔄 Probar de nuevo</button><button type="button" data-c style="border:1px solid #cbd5e1;border-radius:12px;padding:12px 16px;background:#fff;font:600 15px system-ui;cursor:pointer">Cerrar</button></div>'
      + '<p data-m style="margin:8px 0 0;font-size:13px;color:#b91c1c;text-align:center"></p></div>';
    document.body.appendChild(d);
    d.querySelector('[data-c]').onclick = function () { d.remove(); };
    d.onclick = function (ev) { if (ev.target === d) d.remove(); };
    d.querySelector('[data-p]').onclick = function () {
      var b = this; b.disabled = true; b.textContent = 'Probando…';
      pedir(t).then(function (ok) {
        if (ok) { d.remove(); ULT[t] = 0; if (typeof reintentar === 'function') reintentar(); else try { toast('✅ Listo: ' + n[1] + ' ya está permitido.'); } catch (x) { } }
        else { b.disabled = false; b.textContent = '🔄 Probar de nuevo'; d.querySelector('[data-m]').textContent = 'Todavía está bloqueado. Revisá los pasos de arriba.'; }
      });
    };
  }
  // Pregunta antes de usar: si está «denegado» muestra la ayuda; si se puede, dispara el cartel del celular
  function asegurar(t, motivo) {
    var q = navigator.permissions && navigator.permissions.query ? navigator.permissions.query({ name: t === 'ubicacion' ? 'geolocation' : t === 'camara' ? 'camera' : 'microphone' }).then(function (r) { return r.state; }, function () { return 'prompt'; }) : Promise.resolve('prompt');
    return q.then(function (st) {
      if (st === 'granted') return true;
      if (st === 'denied') { ayuda(t, null, motivo); return false; }
      return pedir(t).then(function (ok) { if (!ok) ayuda(t, null, motivo); return ok; });
    });
  }
  window.mmPermisoAyuda = ayuda; window.mmPermiso = asegurar;
  // ---- todas las funciones que usan micrófono/cámara/ubicación pasan por acá ----
  var ORIG = {};
  try {
    var md = navigator.mediaDevices;
    if (md && md.getUserMedia) {
      ORIG.gum = md.getUserMedia.bind(md);
      md.getUserMedia = function (c) {
        return ORIG.gum(c).catch(function (err) {
          var nm = String(err && (err.name || '') + ' ' + (err.message || ''));
          if (/NotAllowed|Permission|denied|Security/i.test(nm)) ayuda(c && c.video ? 'camara' : 'microfono');
          else if (/NotFound|DevicesNotFound/i.test(nm)) { try { toast('No encontramos ' + (c && c.video ? 'una cámara' : 'un micrófono') + ' en este equipo.', 1); } catch (x) { } }
          throw err;
        });
      };
    }
  } catch (x) { }
  try {
    var geo = navigator.geolocation;
    if (geo) {
      ORIG.gcp = geo.getCurrentPosition.bind(geo); var wp = geo.watchPosition.bind(geo);
      geo.getCurrentPosition = function (ok, ko, op) { return ORIG.gcp(ok, function (err) { if (err && err.code === 1) ayuda('ubicacion'); if (ko) ko(err); }, op); };
      geo.watchPosition = function (ok, ko, op) { return wp(ok, function (err) { if (err && err.code === 1) ayuda('ubicacion'); if (ko) ko(err); }, op); };
    }
  } catch (x) { }
})();
