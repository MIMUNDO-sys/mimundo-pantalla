/* ===================== ETAPA 1 · CUENTA DE COMPRADOR GLOBAL =====================
   Marketplace Mi mundo — permite que una MISMA cuenta entre y compre en CUALQUIER tienda.

   Cómo instalar (seguro y reversible):
   1) Pegá TODO este bloque AL FINAL de tiendas.gs (tiendas.gs debe quedar el último archivo).
   2) En el editor, elegí la función "migrarCompradores" y tocá Ejecutar (una sola vez).
   3) Publicá una versión nueva (Implementar > Gestionar implementaciones > lápiz > Versión nueva).
   4) Probá: registrate en una tienda y después entrá a OTRA tienda con el mismo usuario y clave.

   Es ADITIVO: no modifica ninguna línea existente. Para revertir, borrás este bloque
   (o volvés a la versión anterior desde Historial del proyecto).

   Diseño a prueba de fallos: el login de cada tienda se intenta IGUAL que siempre;
   solo si ese login falla, se prueba el registro global. Si cualquier cosa del agregado
   fallara, el login local queda intacto (no rompe las tiendas que ya funcionan).
================================================================================ */
(function () {
  try {
    var COMPR = 'Compradores';

    function _masterSheet() {
      var ss = SpreadsheetApp.openById(MASTER_ID);
      var sh = ss.getSheetByName(COMPR);
      if (!sh) { sh = ss.insertSheet(COMPR); sh.appendRow(['ID', 'Usuario', 'Clave', 'Nombre', 'Email', 'Telefono', 'Creado', 'UltimoIngreso']); }
      return sh;
    }
    function _comprRows() {
      var sh = _masterSheet(), v = sh.getDataRange().getValues();
      if (v.length < 2) return [];
      var h = v[0];
      return v.slice(1).map(function (r) { var o = {}; h.forEach(function (k, i) { o[k] = r[i]; }); return o; });
    }
    function _comprFind(q) {
      q = String(q || '').trim().toLowerCase(); if (!q) return null;
      return _comprRows().find(function (c) {
        return String(c.Usuario || '').toLowerCase() === q || String(c.Email || '').toLowerCase() === q || String(c.Telefono || '') === q;
      }) || null;
    }
    function _newId() { return 'C' + Date.now() + '-' + Math.floor(Math.random() * 100000); }
    function _hash(x) { return (typeof hash_ === 'function') ? hash_(x) : String(x); }

    // Registra un comprador en el registro global de la planilla maestra (idempotente).
    function _registrarGlobal(d) {
      try {
        var usr = String(d.usuario || '').trim(); if (!usr) return;
        if (_comprFind(usr) || (d.email && _comprFind(d.email))) return; // ya existe
        _masterSheet().appendRow([_newId(), usr, _hash(d.clave), d.nombre || usr, d.email || '', d.telefono || '', (typeof now_ === 'function' ? now_() : new Date()), '']);
      } catch (e) { }
    }

    // Envolver registrar: registra en la tienda (igual que siempre) y también en el global.
    if (typeof registrar === 'function' && !registrar.__mm_global) {
      var _regBase = registrar;
      registrar = function (d) { var r = _regBase(d); try { _registrarGlobal(d); } catch (e) { } return r; };
      registrar.__mm_global = 1;
    }

    // Envolver login: intenta el login local; si falla, prueba el registro global y, si la
    // cuenta global es válida, la "provisiona" en esta tienda y reintenta el login local.
    if (typeof login === 'function' && !login.__mm_global) {
      var _loginBase = login;
      login = function (usuario, clave) {
        try {
          return _loginBase(usuario, clave); // login de la tienda — exactamente como siempre
        } catch (eLocal) {
          var c;
          try { c = _comprFind(usuario); } catch (e) { c = null; }
          if (!c || String(c.Clave) !== _hash(clave)) throw eLocal; // no existe global o clave incorrecta -> error original
          // Provisionar una cuenta local (cliente) en esta tienda, para que todo lo demás funcione.
          try {
            var locales = rows_(sh_('Usuarios'));
            var yaEsta = locales.some(function (x) { return String(x.Usuario || '').toLowerCase() === String(c.Usuario || '').toLowerCase(); });
            if (!yaEsta) {
              add_('Usuarios', {
                ID: _newId(), Usuario: c.Usuario, Clave: c.Clave, Rol: 'cliente',
                Nombre: c.Nombre || c.Usuario, Email: c.Email || '', Telefono: c.Telefono || '',
                Direccion: '', Codigo: Utilities.getUuid().slice(0, 6).toUpperCase(),
                ReferidoPor: '', Puntos: 0, ComisionPct: 0, Lat: '', Lng: '',
                UltimaUbicacion: '', Activo: 'SI',
                Creado: (typeof now_ === 'function' ? now_() : new Date()), UltimoIngreso: ''
              });
            }
          } catch (eProv) { }
          return _loginBase(usuario, clave); // ahora el login local encuentra la cuenta y devuelve token
        }
      };
      login.__mm_global = 1;
    }
  } catch (e) { /* si algo falla acá, login y registrar quedan como estaban */ }
})();

// Ejecutá esta función UNA vez desde el editor para dejar lista la hoja global.
function migrarCompradores() {
  var ss = SpreadsheetApp.openById(MASTER_ID);
  var sh = ss.getSheetByName('Compradores');
  if (!sh) { sh = ss.insertSheet('Compradores'); sh.appendRow(['ID', 'Usuario', 'Clave', 'Nombre', 'Email', 'Telefono', 'Creado', 'UltimoIngreso']); }
  return 'OK: hoja "Compradores" lista en la planilla maestra. Ya podés publicar una versión nueva.';
}
