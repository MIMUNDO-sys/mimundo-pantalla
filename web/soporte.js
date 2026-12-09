/* =====================================================================
   🖥️ SOPORTE REMOTO (RustDesk)
   - Dueño de tienda: pestaña "🖥️ Soporte remoto" para descargar RustDesk, la guía,
     y cargar su ID + clave fija (se lo manda al creador).
   - Creador: botón "🖥️ Soporte" en el panel con todos los equipos cargados.
   ===================================================================== */
(function () {
  if (window.__mmSoporte) return; window.__mmSoporte = 1;
  var TSOP = '🖥️ Soporte remoto';
  var DL_PC = 'https://rustdesk.com/', DL_WIN = 'https://github.com/rustdesk/rustdesk/releases/latest',
      DL_PLAY = 'https://play.google.com/store/apps/details?id=com.carriez.flutter_hbb',
      DL_IOS = 'https://apps.apple.com/app/rustdesk-remote-desktop/id1581225015',
      DL_TODOS = 'https://github.com/rustdesk/rustdesk/releases/latest';
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function aviso(m, x) { try { toast(m, x); } catch (y) { alert(m); } }
  function copiar(t, msg) { try { navigator.clipboard.writeText(String(t)); aviso(msg || '✅ Copiado'); } catch (x) { var i = document.createElement('input'); i.value = t; document.body.appendChild(i); i.select(); try { document.execCommand('copy'); } catch (y) { } i.remove(); aviso(msg || '✅ Copiado'); } }
  function css() {
    if (document.getElementById('sop_css')) return; var s = document.createElement('style'); s.id = 'sop_css';
    s.textContent = '#sop .card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px 16px;margin:10px 0;box-shadow:0 2px 10px rgba(18,38,63,.05)}'
      + '#sop h3{margin:0 0 6px}#sop .dls{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}#sop .dls a{text-decoration:none;border-radius:12px;padding:12px 14px;font:700 15px system-ui;background:#12263F;color:#fff;display:flex;gap:8px;align-items:center}#sop .dls a.sec{background:#eef2f7;color:#12263F}'
      + '#sop ol{margin:6px 0 0;padding-left:22px;line-height:1.7}#sop .fld{margin:8px 0}#sop .fld label{display:block;font-weight:600;font-size:14px;margin-bottom:2px}#sop input,#sop textarea{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:10px;font:15px system-ui}'
      + '#sop .ok{background:#f0fdf4;border-color:#bbf7d0}#sop .big{font-size:22px;letter-spacing:2px;font-weight:800}'
      + '.sop-adm .it{border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;margin:8px 0}.sop-adm .it b{font-size:16px}.sop-adm .row{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.sop-adm .mono{font:700 16px ui-monospace,monospace;letter-spacing:1px}.sop-adm .cl{filter:blur(5px);cursor:pointer}';
    document.head.appendChild(s);
  }
  // ---------- pestaña del dueño ----------
  function vista() {
    var pb = document.getElementById('pb'); if (!pb) return; css();
    pb.innerHTML = '<div id="sop">' +
      '<div class="card"><h3>🖥️ Soporte remoto</h3><p class="mut" style="margin:0">Para que te ayudemos a distancia con tu computadora o celular, instalá <b>RustDesk</b> (gratis), dale los permisos y poné una clave fija. Después cargás acá tu ID y tu clave, y podemos entrar cuando nos necesites.</p>' +
      '<div class="dls"><a href="' + DL_PC + '" target="_blank" rel="noopener">💻 Descargar para PC</a><a class="sec" href="' + DL_PLAY + '" target="_blank" rel="noopener">📱 Android (Play Store)</a><a class="sec" href="' + DL_TODOS + '" target="_blank" rel="noopener">⬇️ Todas las versiones</a></div>' +
      '<p class="mut" style="font-size:12px;margin:0">iPhone: buscá «RustDesk» en la App Store. En Android también podés bajar el archivo .apk desde «Todas las versiones».</p></div>' +
      '<div class="card"><h3>📋 Cómo dejarlo listo (una sola vez)</h3><ol>' +
      '<li>Instalá y abrí <b>RustDesk</b>.</li>' +
      '<li>Aceptá los permisos que pida: <b>pantalla, control y que inicie con el equipo</b>. En Android, activá la <b>Accesibilidad</b> y la <b>Captura de pantalla</b> cuando las pida.</li>' +
      '<li>Entrá en <b>Configuración → Seguridad</b> y activá <b>«Habilitar contraseña permanente»</b>. Poné una clave que recuerdes.</li>' +
      '<li>En la pantalla principal vas a ver tu <b>ID</b> (unos 9 números). Ese ID y la clave son los que cargás abajo.</li>' +
      '</ol></div>' +
      '<div class="card"><h3>🔑 Tus datos de acceso</h3><p class="mut" style="margin:0 0 6px">Los guardamos solo para darte soporte. Podés borrarlos cuando quieras.</p>' +
      '<div class="fld"><label>Tu ID de RustDesk *</label><input id="sop_id" inputmode="numeric" placeholder="123 456 789"></div>' +
      '<div class="fld"><label>Tu clave fija <span class="mut" style="font-weight:400">(opcional; si no, nos la pasás por WhatsApp)</span></label><input id="sop_cl" placeholder="la clave que pusiste en RustDesk"></div>' +
      '<div class="fld"><label>¿Qué equipo es? <span class="mut" style="font-weight:400">(opcional)</span></label><input id="sop_eq" placeholder="Ej: PC del mostrador / Celular de Ana"></div>' +
      '<div class="row" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="sop_g">💾 Guardar y compartir con soporte</button><button class="btn ghost" id="sop_b" style="display:none">🗑️ Borrar mis datos</button></div>' +
      '<div id="sop_est"></div></div></div>';
    document.getElementById('sop_g').onclick = guardar;
    document.getElementById('sop_b').onclick = borrar;
    api('sopMio', S.token).then(function (r) {
      if (!r) return;
      document.getElementById('sop_id').value = r.id || '';
      document.getElementById('sop_cl').value = r.clave || '';
      document.getElementById('sop_eq').value = r.equipo || '';
      if (r.id) { document.getElementById('sop_b').style.display = ''; document.getElementById('sop_est').innerHTML = '<p style="color:#166534;margin:8px 0 0">✅ Ya está cargado. Cuando nos necesites, avisanos y entramos.</p>'; }
    }).catch(function () { });
  }
  function guardar() {
    var g = function (i) { return (document.getElementById(i) || {}).value || ''; };
    var o = { id: g('sop_id'), clave: g('sop_cl'), equipo: g('sop_eq') };
    if (!/[0-9]{6,}/.test(o.id.replace(/\s/g, ''))) return aviso('Escribí tu ID de RustDesk (los números que muestra el programa).', 1);
    var b = document.getElementById('sop_g'); b.disabled = true; b.textContent = 'Guardando…';
    api('sopGuardar', S.token, o).then(function () {
      document.getElementById('sop_b').style.display = '';
      document.getElementById('sop_est').innerHTML = '<p style="color:#166534;margin:8px 0 0">✅ ¡Listo! Ya le avisamos a soporte. Podemos entrar cuando nos necesites.</p>';
      aviso('✅ Datos compartidos con soporte');
    }).catch(function (x) { aviso(x.message, 1); }).then(function () { b.disabled = false; b.textContent = '💾 Guardar y compartir con soporte'; });
  }
  function borrar() {
    if (!confirm('¿Borrar tu ID y clave? No vas a poder recibir soporte remoto hasta cargarlos de nuevo.')) return;
    api('sopBorrarMio', S.token).then(function () { vista(); aviso('Borrado'); }).catch(function (x) { aviso(x.message, 1); });
  }
  (function tab() {
    if (typeof TABS === 'undefined' || typeof tabLoad !== 'function') return setTimeout(tab, 500);
    try { if (Array.isArray(TABS.admin) && TABS.admin.indexOf(TSOP) < 0) TABS.admin.push(TSOP); } catch (e) { }
    var _tl = tabLoad;
    tabLoad = function (t) { if (t === TSOP) { S.tab = t; return vista(); } return _tl.apply(this, arguments); };
  })();

  // ---------- panel del creador ----------
  function cr() { return typeof crc === 'function' ? crc.apply(null, arguments) : Promise.reject(new Error('Abrí el panel del creador.')); }
  function admin() {
    css();
    var m = modal('<div class="sop-adm"><h2 style="margin-top:0">🖥️ Soporte remoto</h2><p class="mut" style="margin:0 0 6px">Equipos que las tiendas dejaron listos. Abrí RustDesk en tu equipo, pegá el ID, conectá y usá la clave.</p>' +
      '<div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"><a class="btn sm" href="' + DL_PC + '" target="_blank" rel="noopener">💻 Bajar RustDesk</a></div>' +
      '<div id="sop_l"><p class="mut">Cargando…</p></div><div class="ac" style="margin-top:8px"><button class="btn ghost" onclick="closeM()">Cerrar</button></div></div>', true);
    cargarAdmin(m);
  }
  window.crSoporte = admin;
  function cargarAdmin(m) {
    var l = m.querySelector('#sop_l');
    cr('creadorSoporte').then(function (L) {
      l.innerHTML = L.length ? L.map(function (a) {
        return '<div class="it"><b>' + e(a.nombre) + '</b>' + (a.equipo ? ' <span class="mut">· ' + e(a.equipo) + '</span>' : '') +
          '<div style="margin:4px 0"><span class="mut">ID:</span> <span class="mono">' + e(a.id) + '</span></div>' +
          (a.clave ? '<div><span class="mut">Clave:</span> <span class="mono cl" data-rev>' + e(a.clave) + '</span> <span class="mut" style="font-size:12px">(tocá para ver)</span></div>' : '<div class="mut" style="font-size:13px">Clave: te la pasa por WhatsApp</div>') +
          (a.nota ? '<div class="mut" style="font-size:13px">📝 ' + e(a.nota) + '</div>' : '') +
          '<div class="mut" style="font-size:12px">' + new Date(a.ts).toLocaleString('es-AR') + ' · ' + e(a.por) + '</div>' +
          '<div class="row"><button class="btn sm" data-cid="' + e(a.id) + '">📋 Copiar ID</button>' + (a.clave ? '<button class="btn sm" data-ccl="' + e(a.clave) + '">🔑 Copiar clave</button>' : '') +
          '<a class="btn sm ghost" href="rustdesk://' + e(a.id) + '">↗ Abrir en RustDesk</a>' +
          '<button class="btn sm ghost" data-del="' + e(a.tid) + '" style="color:#b91c1c">🗑️</button></div></div>';
      }).join('') : '<p class="mut">Todavía ninguna tienda cargó su acceso. Pediles que entren a su panel → 🖥️ Soporte remoto.</p>';
      l.querySelectorAll('[data-rev]').forEach(function (x) { x.onclick = function () { x.classList.toggle('cl'); }; });
      l.querySelectorAll('[data-cid]').forEach(function (x) { x.onclick = function () { copiar(x.getAttribute('data-cid'), '✅ ID copiado'); }; });
      l.querySelectorAll('[data-ccl]').forEach(function (x) { x.onclick = function () { copiar(x.getAttribute('data-ccl'), '✅ Clave copiada'); }; });
      l.querySelectorAll('[data-del]').forEach(function (x) { x.onclick = function () { if (!confirm('¿Borrar este equipo de la lista?')) return; cr('creadorSoporteBorrar', x.getAttribute('data-del')).then(function () { cargarAdmin(m); }); }; });
    }).catch(function (x) { l.innerHTML = '<p class="mut">' + e(x.message) + '</p>'; });
  }
  function boton() {
    var t = document.getElementById('cr_b'); if (!t || document.getElementById('cr_sop')) return;
    var b = document.createElement('button'); b.id = 'cr_sop'; b.className = 'btn sm ghost'; b.type = 'button'; b.textContent = '🖥️ Soporte'; b.style.margin = '0 6px 8px 0';
    b.onclick = admin; t.parentNode.insertBefore(b, t);
  }
  var pb = null; new MutationObserver(function () { clearTimeout(pb); pb = setTimeout(boton, 200); }).observe(document.documentElement, { childList: true, subtree: true });
  if (/[?&]soporte=1/.test(location.search)) { var n1 = 0, iv1 = setInterval(function () { if (document.getElementById('cr_b')) { clearInterval(iv1); admin(); } else if (++n1 > 150) clearInterval(iv1); }, 800); }
})();
