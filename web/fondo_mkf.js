// Flyers de productos: «en blanco» predeterminado + panel «Fondo del flyer» coherente
(function () {
  function ed() { try { return MKF._F && MKF._F.ed ? MKF._F.ed.d : null; } catch (e) { return null; } }
  function marcar() {
    var box = document.getElementById('mmx_fy'), d = ed(); if (!box || !d) return;
    var est = d.fondoX && d.fondoX.est, bl = d.diseno === 'blanco';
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
      if (d.diseno !== modo && !(modo === 'tienda' && !d.diseno)) MKF._diseno(modo);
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
