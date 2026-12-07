/* =====================================================================
   👤 Panel del creador › Tiendas: «Cambiar dueño»
   ===================================================================== */
(function () {
  if (window.__mmDueno) return; window.__mmDueno = 1;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cr() { return typeof crc === 'function' ? crc.apply(null, arguments) : Promise.reject(new Error('Abrí el panel del creador.')); }
  var ROL = { admin: 'Administrador', vendedor: 'Vendedor', delivery: 'Repartidor', empleado: 'Empleado', cliente: 'Cliente' };

  window.crDueno = function (id) {
    modal('<h2>👤 Cambiar dueño</h2><p class="mut">Cargando usuarios de la tienda…</p>');
    cr('creadorUsuariosTienda', id).then(function (r) {
      var t = r.tienda, U = r.usuarios.filter(function (u) { return u.activo || u.rol !== 'cliente'; });
      U.sort(function (a, b) { var o = { admin: 0, vendedor: 1, empleado: 2, delivery: 3, cliente: 4 }; return (o[a.rol] || 9) - (o[b.rol] || 9) || String(a.usuario).localeCompare(String(b.usuario)); });
      modal('<h2>👤 Cambiar dueño · ' + esc(t.nombre) + '</h2>' +
        '<p class="mut" style="margin-top:0">Dueño actual: <b>' + esc(t.propietario) + '</b>' + (t.email ? ' · ' + esc(t.email) : '') + '</p>' +
        '<div class="row" style="gap:6px;margin-bottom:8px"><button class="btn sm" id="cd_t1">De la tienda</button><button class="btn sm ghost" id="cd_t2">➕ Usuario nuevo</button></div>' +
        '<div id="cd_a"><input id="cd_q" placeholder="🔎 Buscar por usuario, nombre o correo" style="margin-bottom:6px"><div id="cd_l" style="max-height:40vh;overflow:auto;border:1px solid var(--line,#e2e8f0);border-radius:10px"></div></div>' +
        '<div id="cd_b" style="display:none"><div class="fld"><label>Usuario (para entrar)</label><input id="cd_u" placeholder="ej: juanperez"></div><div class="fld"><label>Nombre</label><input id="cd_n"></div><div class="fld"><label>Correo (le llega el código para crear su contraseña)</label><input id="cd_e" type="email"></div><div class="fld"><label>Teléfono / WhatsApp (opcional)</label><input id="cd_f"></div></div>' +
        '<div class="fld" id="cd_mail" style="display:none"><label>Correo del nuevo dueño</label><input id="cd_e2" type="email"></div>' +
        '<div class="fld"><label>¿Qué pasa con el dueño anterior (' + esc(t.propietario) + ')?</label><select id="cd_ant"><option value="vendedor">Queda en el equipo como Vendedor</option><option value="mantener">Sigue como Administrador</option><option value="desactivar">Se desactiva (no puede entrar más)</option></select></div>' +
        '<div class="row" style="gap:8px"><button class="btn" id="cd_ok">Cambiar dueño</button><button class="btn ghost" onclick="closeM()">Cancelar</button></div>' +
        '<p class="mut" style="font-size:12px;margin-bottom:0">El nuevo dueño queda como Administrador y entra con «Soy dueño de tienda» o «Ingresar». Le mandamos un correo avisándole. El mismo usuario o correo solo se puede repetir en otra tienda si es la misma persona (mismo usuario y mismo correo: tiendas relacionadas).</p>');
      var SEL = null, MODO = 'lista';
      var pintar = function (q) {
        q = String(q || '').toLowerCase();
        var L = U.filter(function (u) { return !q || (u.usuario + ' ' + u.nombre + ' ' + u.email).toLowerCase().indexOf(q) >= 0; }).slice(0, 80);
        document.getElementById('cd_l').innerHTML = L.length ? L.map(function (u) {
          var es = String(u.usuario).toLowerCase() === String(t.propietario).toLowerCase();
          return '<label style="display:flex;gap:8px;align-items:center;padding:8px;border-bottom:1px solid var(--line,#e2e8f0);cursor:pointer' + (es ? ';opacity:.55' : '') + '"><input type="radio" name="cd_r" value="' + esc(u.id) + '" style="width:auto"' + (es ? ' disabled' : '') + (SEL === u.id ? ' checked' : '') + '><span><b>' + esc(u.usuario) + '</b> · ' + esc(u.nombre || '') + '<br><span class="mut" style="font-size:12px">' + esc(ROL[u.rol] || u.rol) + (u.email ? ' · ' + esc(u.email) : ' · sin correo') + (u.activo ? '' : ' · inactivo') + (es ? ' · dueño actual' : '') + '</span></span></label>';
        }).join('') : '<p class="mut" style="padding:8px">No hay usuarios con ese dato.</p>';
        document.querySelectorAll('[name=cd_r]').forEach(function (r) { r.onchange = function () { SEL = r.value; var u = U.find(function (x) { return x.id === SEL; }); var m = document.getElementById('cd_mail'); m.style.display = u && !u.email ? '' : 'none'; }; });
      };
      pintar('');
      document.getElementById('cd_q').oninput = function () { pintar(this.value); };
      var modo = function (m) { MODO = m; document.getElementById('cd_a').style.display = m === 'lista' ? '' : 'none'; document.getElementById('cd_b').style.display = m === 'nuevo' ? '' : 'none'; document.getElementById('cd_mail').style.display = 'none'; document.getElementById('cd_t1').className = 'btn sm' + (m === 'lista' ? '' : ' ghost'); document.getElementById('cd_t2').className = 'btn sm' + (m === 'nuevo' ? '' : ' ghost'); };
      document.getElementById('cd_t1').onclick = function () { modo('lista'); };
      document.getElementById('cd_t2').onclick = function () { modo('nuevo'); };
      document.getElementById('cd_ok').onclick = function () {
        var o = { anterior: document.getElementById('cd_ant').value }, quien;
        if (MODO === 'lista') {
          if (!SEL) return toast('Elegí a la persona de la lista.', 1);
          var u = U.find(function (x) { return x.id === SEL; }); o.usuarioId = SEL; quien = u.usuario;
          var e2 = document.getElementById('cd_e2').value.trim(); if (e2) o.email = e2;
        } else {
          o.nuevo = { usuario: document.getElementById('cd_u').value.trim(), nombre: document.getElementById('cd_n').value.trim(), email: document.getElementById('cd_e').value.trim(), telefono: document.getElementById('cd_f').value.trim() }; quien = o.nuevo.usuario;
        }
        if (!confirm('¿Pasar la tienda «' + t.nombre + '» a «' + quien + '»?')) return;
        var b = this; b.disabled = true; b.textContent = 'Cambiando…';
        cr('creadorCambiarDueno', id, o).then(function (x) {
          closeM(); toast('✅ Ahora «' + x.usuario + '» es el dueño de ' + t.nombre + (x.relacionadas && x.relacionadas.length ? ' · tienda relacionada con: ' + x.relacionadas.join(', ') : '') + (x.creado ? '. Le mandamos un correo para crear su contraseña.' : '.'));
          if (typeof crTiendas === 'function') crTiendas();
        }).catch(function () { b.disabled = false; b.textContent = 'Cambiar dueño'; });
      };
    }).catch(function () { closeM(); });
  };
  // ---------- 🗑️ eliminar / restaurar / borrar para siempre ----------
  var ELIM = null, ELIM_T = 0;
  function elim() { if (ELIM && Date.now() - ELIM_T < 15000) return Promise.resolve(ELIM); return cr('creadorEliminadas').then(function (e) { ELIM = e || {}; ELIM_T = Date.now(); return ELIM; }); }
  function recargar() { ELIM = null; if (typeof crTiendas === 'function') crTiendas(); }
  window.crEliminar = function (id, nombre, codigo) {
    modal('<h2>🗑️ Borrar «' + esc(nombre) + '»</h2>' +
      '<p><b>🧨 Borrar para siempre:</b> la tienda desaparece de la plataforma con todos sus datos (productos, pedidos, clientes, usuarios). Su planilla va a la papelera de Google Drive, de donde se puede rescatar 30 días. <b style="color:#b91c1c">No se puede deshacer desde acá.</b></p>' +
      '<p class="mut"><b>🗂️ Solo archivar:</b> nadie entra y deja de verse, pero los datos quedan y la podés restaurar.</p>' +
      '<div class="fld"><label>Para confirmar, escribí el código de la tienda: <b>' + esc(codigo) + '</b></label><input id="el_c" autocomplete="off"></div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn red" id="el_def">🧨 Borrar para siempre</button><button class="btn ghost" id="el_arch">🗂️ Solo archivar</button><button class="btn ghost" onclick="closeM()">Cancelar</button></div>');
    var cod = function () { return document.getElementById('el_c').value; };
    document.getElementById('el_def').onclick = function () {
      if (!confirm('¿Borrar «' + nombre + '» para siempre, con todos sus datos?')) return;
      var b = this; b.disabled = true; b.textContent = 'Borrando…';
      cr('creadorBorrarTiendaDefinitivo', id, cod()).then(function (r) { closeM(); toast('🧨 «' + nombre + '» borrada. Planilla: ' + r.planilla + (r.filas ? ' · ' + r.filas + ' registros borrados' : '')); recargar(); }).catch(function () { b.disabled = false; b.textContent = '🧨 Borrar para siempre'; });
    };
    document.getElementById('el_arch').onclick = function () {
      var b = this; b.disabled = true;
      cr('creadorEliminarTienda', id, cod()).then(function () { closeM(); toast('🗂️ «' + nombre + '» archivada. Podés restaurarla o borrarla para siempre.'); recargar(); }).catch(function () { b.disabled = false; });
    };
  };
  window.crRestaurar = function (id, nombre) {
    if (!confirm('¿Restaurar «' + nombre + '»? Vuelve a funcionar como estaba.')) return;
    cr('creadorRestaurarTienda', id).then(function () { toast('♻️ «' + nombre + '» restaurada'); recargar(); }).catch(function () { });
  };
  window.crBorrarDef = function (id, nombre, codigo) {
    modal('<h2>🧨 Borrar para siempre «' + esc(nombre) + '»</h2><p style="color:#b91c1c"><b>Esto no se puede deshacer.</b> Se quita la tienda de la plataforma y su planilla de datos va a la papelera de Google Drive (desde ahí se puede rescatar durante 30 días).</p>' +
      '<div class="fld"><label>Para confirmar, escribí el código de la tienda: <b>' + esc(codigo) + '</b></label><input id="el_c2" autocomplete="off"></div>' +
      '<div class="row" style="gap:8px"><button class="btn red" id="el_ok2">Borrar para siempre</button><button class="btn ghost" onclick="closeM()">Cancelar</button></div>');
    document.getElementById('el_ok2').onclick = function () {
      var b = this; b.disabled = true;
      cr('creadorBorrarTiendaDefinitivo', id, document.getElementById('el_c2').value).then(function (r) { closeM(); toast('🧨 «' + nombre + '» borrada. Planilla: ' + r.planilla); recargar(); }).catch(function () { b.disabled = false; });
    };
  };
  function botonesElim() {
    var filas = document.querySelectorAll('#cr_b button[onclick^="crVer("]'); if (!filas.length) return;
    elim().then(function (E) {
      document.querySelectorAll('#cr_b button[onclick^="crVer("]').forEach(function (b) {
        var td = b.parentNode; if (td.querySelector('[data-elim]')) return;
        var m = String(b.getAttribute('onclick')).match(/crVer\('([^']+)'\)/); if (!m) return;
        var id = m[1], tr = b.closest('tr'), cel = tr && tr.children[0], nombre = cel ? (cel.querySelector('b') || cel).textContent.trim() : id, codigo = cel && cel.querySelector('.mut') ? cel.querySelector('.mut').textContent.trim() : '';
        var w = document.createElement('span'); w.setAttribute('data-elim', '1');
        if (E[id] && !E[id].borrada) {
          tr.style.opacity = '.6';
          if (cel) cel.insertAdjacentHTML('beforeend', '<br><span style="color:#b91c1c;font-weight:700;font-size:12px">🗂️ Archivada el ' + new Date(E[id].fecha).toLocaleDateString('es-AR') + '</span>');
          w.innerHTML = ' <button class="btn sm" type="button">♻️ Restaurar</button> <button class="btn sm red" type="button">🧨 Borrar para siempre</button>';
          w.children[0].onclick = function () { window.crRestaurar(id, nombre); };
          w.children[1].onclick = function () { window.crBorrarDef(id, nombre, codigo); };
        } else {
          w.innerHTML = ' <button class="btn sm ghost" type="button" style="color:#b91c1c">🗑️ Borrar</button>';
          w.children[0].onclick = function () { window.crEliminar(id, nombre, codigo); };
        }
        td.appendChild(w);
      });
    }).catch(function () { });
  }


  // 📧 Liberar correo: se lo saca a las cuentas viejas para poder usarlo de nuevo
  window.crLiberarCorreo = function () {
    modal('<h2>📧 Liberar correo</h2><p class="mut">Un correo no se puede repetir en dos cuentas (sirve para recuperar la contraseña). Buscalo y sacáselo a la cuenta vieja: esa cuenta sigue existiendo, pero sin correo.</p>' +
      '<div class="fld"><label>Correo</label><input id="lc_m" type="email" autocomplete="off" placeholder="nombre@correo.com"></div>' +
      '<div class="row" style="gap:8px"><button class="btn" id="lc_b">🔎 Buscar</button><button class="btn ghost" onclick="closeM()">Cerrar</button></div><div id="lc_r" style="margin-top:12px"></div>');
    var inp = document.getElementById('lc_m'), out = document.getElementById('lc_r');
    function buscar() {
      var mail = inp.value.trim(); out.innerHTML = '<p class="mut">Buscando en todas las tiendas…</p>';
      cr('creadorBuscarCorreo', mail).then(function (L) {
        if (!L.length) { out.innerHTML = '<p>✅ Ese correo está libre: ninguna cuenta lo usa.</p>'; return; }
        out.innerHTML = '<p><b>Lo usan ' + L.length + (L.length === 1 ? ' cuenta' : ' cuentas') + '.</b> Tildá a cuáles sacárselo:</p>' + L.map(function (x, i) {
          var k = x.tipo === 'tienda' ? 'tienda|' + x.t : 'usuario|' + x.t + '|' + x.id;
          var txt = x.tipo === 'tienda' ? '🏪 Correo de dueño de la tienda <b>' + esc(x.tienda) + '</b> (' + esc(x.codigo) + ')' : '👤 <b>' + esc(x.usuario) + '</b>' + (x.nombre ? ' · ' + esc(x.nombre) : '') + ' — ' + esc(ROL[x.rol] || x.rol || 'usuario') + ' en <b>' + esc(x.tienda) + '</b>' + (x.activo ? '' : ' <span class="mut">(inactiva)</span>');
          return '<label style="display:flex;gap:8px;align-items:flex-start;margin:6px 0"><input type="checkbox" value="' + esc(k) + '" checked> <span>' + txt + '</span></label>';
        }).join('') + '<button class="btn red" id="lc_ok" style="margin-top:8px">📧 Sacar el correo a las tildadas</button>';
        document.getElementById('lc_ok').onclick = function () {
          var ks = [].map.call(out.querySelectorAll('input[type=checkbox]:checked'), function (c) { return c.value; });
          if (!ks.length) return toast('Tildá al menos una cuenta.');
          if (!confirm('¿Sacarle el correo ' + mail + ' a ' + ks.length + (ks.length === 1 ? ' cuenta' : ' cuentas') + '?')) return;
          var b = this; b.disabled = true;
          cr('creadorLiberarCorreo', mail, ks).then(function (r) { toast('📧 Correo liberado (' + r.n + ')'); buscar(); }).catch(function () { b.disabled = false; });
        };
      }).catch(function () { out.innerHTML = ''; });
    }
    document.getElementById('lc_b').onclick = buscar; inp.onkeydown = function (e) { if (e.key === 'Enter') buscar(); }; inp.focus();
  };
  function ponerLiberar() {
    var t = document.getElementById('cr_b'); if (!t || document.getElementById('cr_lc')) return;
    var b = document.createElement('button'); b.id = 'cr_lc'; b.className = 'btn sm ghost'; b.type = 'button'; b.textContent = '📧 Liberar correo'; b.style.margin = '0 0 8px';
    b.onclick = window.crLiberarCorreo; t.parentNode.insertBefore(b, t);
  }

  // botón en cada fila de Tiendas
  function poner() {
    document.querySelectorAll('#cr_b button[onclick^="crVer("]').forEach(function (b) {
      if (b.nextElementSibling && b.nextElementSibling.getAttribute('data-dueno')) return;
      var m = String(b.getAttribute('onclick')).match(/crVer\('([^']+)'\)/); if (!m) return;
      var n = document.createElement('button'); n.className = 'btn sm ghost'; n.setAttribute('data-dueno', '1'); n.textContent = '👤 Dueño'; n.style.marginLeft = '4px';
      n.onclick = function () { window.crDueno(m[1]); };
      b.parentNode.insertBefore(n, b.nextSibling);
    });
  }
  var pendE = null;
  new MutationObserver(function () { if (document.getElementById('cr_b')) { poner(); ponerLiberar(); clearTimeout(pendE); pendE = setTimeout(botonesElim, 200); } }).observe(document.documentElement, { childList: true, subtree: true });
})();
