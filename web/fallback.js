/* Si el servidor rápido (motor de Cloudflare) todavía no tiene una función nueva,
   el pedido se repite directo en Apps Script, que siempre tiene el código al día. */
(function () {
  try {
    if (/script\.google\.com$|googleusercontent\.com$/.test(location.hostname)) return;
    var g = window.google && google.script && google.script.run;
    if (!g || g.__mmFb === true) return;
    var APP = 'https://script.google.com/macros/s/AKfycbyPbWqg4NTqhmZvcP4fkMdlTLgRPMF5Z62ftVvuWn86DIdnfPgJDpK3iW5UPcGWkT3J/exec';
    var DIRECTO = /^(login|loginDueno|registrar|duenoRecuperar|recuperarClaveSolicitar|recuperarClaveConfirmar|devVisible|devVisiblePub|devCfg|devGuardar|permMenu\w+|vp\w+|rec(Crear|Listar|Foto|Resolver)|of(Guardar|Listar)|nv(ComentAviso|Editar)|tvaHorario|creadorAcceso|creadorUsuariosTienda|creadorCambiarDueno|devDuenoDiag|creadorEliminadas|creadorEliminarTienda|creadorRestaurarTienda|creadorBorrarTiendaDefinitivo|creadorBuscarCorreo|creadorLiberarCorreo|al(Lista|Solicitar|Clic)|creadorAliados|creadorAliadoGuardar|creadorAliadoBorrar|busGlobal|mk(RefLista|RefGuardar|RefBorrar|LinkLeer)|sop(Mio|Guardar|BorrarMio)|creadorSoporte(Borrar)?|cotiz\w+|dest\w+|listar)$/;
    function modoDirecto() { try { return sessionStorage.getItem('mm_dir') === '1' && !!sessionStorage.getItem('tp_t'); } catch (e) { return false; } }
    function marcarDirecto() { try { sessionStorage.setItem('mm_dir', '1'); } catch (e) { } }
    var VENC = /Sesi[oó]n vencida|Inici[aá] sesi[oó]n/i;
    function directo(fn, args, ok, ko, uo, marca, alt) {
      fetch(APP, { method: 'POST', credentials: 'omit', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ __rpc: 1, fn: fn, args: args }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && j.ok) {
            // si un ingreso o una sesión anduvo solo por Apps Script, desde ahora esta sesión va toda por ahí
            if (marca && !DIRECTO.test(fn) && fn !== 'publicoT') marcarDirecto();
            if (ok) ok(j.r, uo);
          } else if (alt && VENC.test(String((j && j.e) || ''))) alt();   // Apps Script no conoce esta sesión: probar por el servidor rápido
          else if (ko) ko(new Error((j && j.e) || 'Error en el servidor.'), uo);
        })
        .catch(function () { if (ko) ko(new Error('Sin conexión con la tienda. Revisá tu internet y probá de nuevo.'), uo); });
    }
    function envolver(ok, ko, uo, hayUo) {
      return new Proxy({}, {
        get: function (_, k) {
          if (k === '__mmFb') return true;
          if (k === 'withSuccessHandler') return function (f) { return envolver(f, ko, uo, hayUo); };
          if (k === 'withFailureHandler') return function (f) { return envolver(ok, f, uo, hayUo); };
          if (k === 'withUserObject') return function (o) { return envolver(ok, ko, o, true); };
          if (typeof k !== 'string' || k === 'then') return undefined;
          return function () {
            var a = Array.prototype.slice.call(arguments), r = g;
            // recuperar contraseña: todo el trámite en Apps Script (el código se guarda y se verifica en el mismo lugar)
            var porMotor = function (suave) {
              var q = g; if (ok) q = q.withSuccessHandler(ok);
              q = q.withFailureHandler(function (e, u) {
                // la función nueva no está en el servidor rápido y Apps Script no reconoció la sesión: error suave, sin cerrar la sesión
                if (suave && e && (/Funci[oó]n no disponible/.test(String(e.message || e)) || VENC.test(String(e.message || e)))) { if (ko) ko(new Error('No se pudo cargar esta parte ahora. Probá de nuevo en un momento.'), u); return; }
                if (ko) ko(e, u);
              });
              if (hayUo) q = q.withUserObject(uo);
              q[k].apply(q, a);
            };
            if (modoDirecto()) return directo(k, a, ok, ko, uo, true, function () { porMotor(false); });
            if (DIRECTO.test(k) || (k === 'publicoT' && DIRECTO.test(String(a[1] || '')))) return directo(k, a, ok, ko, uo, true, function () { porMotor(true); });
            if (ok) r = r.withSuccessHandler(ok);
            r = r.withFailureHandler(function (e, u) {
              if (e && /Funci[oó]n no disponible\.?$/.test(String(e.message || e))) return directo(k, a, ok, ko, uo, false, function () { if (ko) ko(new Error('No se pudo cargar esta parte ahora. Probá de nuevo en un momento.'), u); });
              // ingreso: si el servidor rápido no reconoce la clave (p. ej. recién cambiada), se confirma con Apps Script
              if (e && /^(login|loginDueno)$/.test(k) && /incorrect/i.test(String(e.message || e))) return directo(k, a, ok, ko, uo, true);
              // la sesión se creó en Apps Script (ingreso confirmado allá o contraseña recuperada): seguir todo por Apps Script
              if (e && /Sesi[oó]n vencida|Inici[aá] sesi[oó]n/i.test(String(e.message || e))) return directo(k, a, ok, ko, uo, true);
              if (ko) ko(e, u);
            });
            if (hayUo) r = r.withUserObject(uo);
            r[k].apply(r, a);
          };
        }
      });
    }
    google.script.run = envolver(null, null, undefined, false);
  } catch (e) { }
})();
