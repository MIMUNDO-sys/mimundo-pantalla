/* =====================================================================
   Mi mundo · Estudio de diseño (flyers y carteles de ofertas)
   Editor sobre <canvas>: control total de cada elemento (mover, girar,
   cambiar tamaño, capas, borrar), fondo de color o imagen ajustable,
   plantillas que se pueden elegir, tamaños para redes y para imprimir.
   Uso:  mmEstudio.montar(contenedor, { modo: 'flyer' | 'cartel' })
   ===================================================================== */
(function () {
  if (window.mmEstudio) return;

  // ------------------------------------------------------------------ tamaños
  var MM = 150 / 25.4; // 150 ppp para imprimir
  var TAM = {
    flyer: [
      { id: 'post', n: 'Posteo cuadrado (1080×1080)', w: 1080, h: 1080 },
      { id: 'vert', n: 'Posteo vertical (1080×1350)', w: 1080, h: 1350 },
      { id: 'hist', n: 'Historia / Reel (1080×1920)', w: 1080, h: 1920 },
      { id: 'face', n: 'Portada Facebook (1640×624)', w: 1640, h: 624 },
      { id: 'wapp', n: 'Estado de WhatsApp (1080×1920)', w: 1080, h: 1920 },
      { id: 'a4', n: 'Hoja A4 para imprimir', w: Math.round(210 * MM), h: Math.round(297 * MM), mm: [210, 297] }
    ],
    cartel: [
      { id: 'a4', n: 'A4 (21 × 29,7 cm)', w: Math.round(210 * MM), h: Math.round(297 * MM), mm: [210, 297] },
      { id: 'a4h', n: 'A4 apaisado', w: Math.round(297 * MM), h: Math.round(210 * MM), mm: [297, 210] },
      { id: 'oficio', n: 'Oficio (21,6 × 35,6 cm)', w: Math.round(216 * MM), h: Math.round(356 * MM), mm: [216, 356] },
      { id: 'carta', n: 'Carta (21,6 × 27,9 cm)', w: Math.round(216 * MM), h: Math.round(279 * MM), mm: [216, 279] },
      { id: 'a5', n: 'A5 / media hoja A4 (14,8 × 21 cm)', w: Math.round(148 * MM), h: Math.round(210 * MM), mm: [148, 210] },
      { id: 'a6', n: 'A6 / cuarto de hoja (10,5 × 14,8 cm)', w: Math.round(105 * MM), h: Math.round(148 * MM), mm: [105, 148] },
      { id: 'gondola', n: 'Etiqueta de góndola (10 × 6 cm)', w: Math.round(100 * MM), h: Math.round(60 * MM), mm: [100, 60] },
      { id: 'a3', n: 'A3 (29,7 × 42 cm)', w: Math.round(297 * MM), h: Math.round(420 * MM), mm: [297, 420] }
    ]
  };
  var HOJAS = { a4: [210, 297], oficio: [216, 356], carta: [216, 279], a3: [297, 420] };

  var FUENTES = ['Montserrat', 'Poppins', 'Anton', 'Bebas Neue', 'Oswald', 'Roboto', 'Pacifico', 'Lobster', 'Arial', 'Georgia'];
  var COLORES = ['#ffffff', '#0f172a', '#e11d48', '#f97316', '#facc15', '#16a34a', '#0ea5e9', '#2563eb', '#7c3aed', '#db2777', '#92400e', '#64748b'];

  function cargarFuentes() {
    if (document.getElementById('mm_est_fonts')) return;
    var l = document.createElement('link');
    l.id = 'mm_est_fonts';
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Anton&family=Bebas+Neue&family=Lobster&family=Montserrat:ital,wght@0,400;0,700;0,900;1,400;1,700&family=Oswald:wght@400;700&family=Pacifico&family=Poppins:ital,wght@0,400;0,700;0,900;1,400&family=Roboto:wght@400;700;900&display=swap';
    document.head.appendChild(l);
  }
  var fuentesListas = null;
  /** El lienzo no pide las fuentes solo: se piden una por una y después se redibuja. */
  function precargarFuentes() {
    if (fuentesListas) return fuentesListas;
    if (!document.fonts || !document.fonts.load) return (fuentesListas = Promise.resolve());
    var pedidos = [];
    FUENTES.forEach(function (f) {
      ['400', '700'].forEach(function (w) {
        pedidos.push(document.fonts.load(w + ' 40px "' + f + '"').catch(function () { }));
        pedidos.push(document.fonts.load('italic ' + w + ' 40px "' + f + '"').catch(function () { }));
      });
    });
    fuentesListas = new Promise(function (ok) {
      var listo = false, fin = function () { if (!listo) { listo = true; ok(); } };
      Promise.all(pedidos).then(fin);
      setTimeout(fin, 5000);
    });
    return fuentesListas;
  }

  // ------------------------------------------------------------------ utilidades
  var uid = function () { return 'e' + Math.random().toString(36).slice(2, 9); };
  var clon = function (o) { return JSON.parse(JSON.stringify(o)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function aviso(t, err) {
    if (typeof window.toast === 'function') return window.toast(t, err ? 1 : 0);
    var d = document.createElement('div');
    d.className = 'est-toast' + (err ? ' err' : '');
    d.textContent = t;
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 2600);
  }
  var imgCache = {};
  function imagen(src, listo) {
    if (!src) return null;
    var c = imgCache[src];
    if (c) { if (c.complete && c.naturalWidth) return c; if (listo) c.addEventListener('load', listo, { once: true }); return null; }
    var im = new Image();
    if (!/^data:/.test(src)) im.crossOrigin = 'anonymous';
    im.onload = function () { if (listo) listo(); };
    im.onerror = function () { im._fallo = 1; };
    im.src = src;
    imgCache[src] = im;
    return null;
  }
  /** Achica una foto subida (máx. 1600 px) para que el diseño no pese de más. */
  function leerFoto(file, max, cb) {
    var r = new FileReader();
    r.onload = function () {
      var im = new Image();
      im.onload = function () {
        var k = Math.min(1, (max || 1600) / Math.max(im.width, im.height));
        var c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        var png = /png|gif|webp/.test(file.type);
        cb(c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.86), c.width, c.height);
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  }
  function elegirArchivo(accept, cb) {
    var i = document.createElement('input');
    i.type = 'file'; i.accept = accept || 'image/*';
    i.onchange = function () { if (i.files && i.files[0]) cb(i.files[0]); };
    i.click();
  }

  // ------------------------------------------------------------------ elementos nuevos
  function nuevoTexto(doc, o) {
    return Object.assign({ id: uid(), tipo: 'texto', x: doc.w * 0.1, y: doc.h * 0.4, w: doc.w * 0.8, h: 0, rot: 0, op: 1,
      texto: 'Escribí tu texto', fuente: 'Montserrat', tam: Math.round(doc.w * 0.07), color: '#0f172a', negrita: true, cursiva: false,
      alin: 'center', interlinea: 1.15, borde: 0, colorBorde: '#ffffff', sombra: false, fondo: '', mayus: false }, o || {});
  }
  function nuevaForma(doc, forma, o) {
    var lado = Math.min(doc.w, doc.h) * 0.35;
    return Object.assign({ id: uid(), tipo: 'forma', forma: forma || 'rect', x: (doc.w - lado) / 2, y: (doc.h - lado) / 2, w: lado, h: forma === 'banda' ? lado * 0.3 : lado,
      rot: 0, op: 1, relleno: '#e11d48', borde: 0, colorBorde: '#0f172a', radio: forma === 'rect' ? 0 : 0, puntas: 14 }, o || {});
  }
  function nuevaImagen(doc, src, iw, ih, o) {
    var k = Math.min(doc.w * 0.6 / iw, doc.h * 0.6 / ih);
    var w = iw * k, h = ih * k;
    return Object.assign({ id: uid(), tipo: 'imagen', src: src, x: (doc.w - w) / 2, y: (doc.h - h) / 2, w: w, h: h, rot: 0, op: 1, radio: 0, espejo: false, borde: 0, colorBorde: '#ffffff', sombra: false }, o || {});
  }
  function docVacio(t) {
    return { v: 1, nombre: 'Diseño sin nombre', tam: t.id, w: t.w, h: t.h, mm: t.mm || null,
      fondo: { color: '#ffffff', color2: '', img: null }, els: [] };
  }

  // ------------------------------------------------------------------ plantillas
  // Cada plantilla arma el diseño para cualquier tamaño (medidas en proporción).
  function T(doc, o) { return nuevoTexto(doc, o); }
  function px(doc, f) { return Math.min(doc.w, doc.h) * f; }

  var PLANTILLAS = {
    flyer: [
      { id: 'blanco', n: 'En blanco', arma: function (d) { return d; } },
      { id: 'oferta', n: 'Oferta del día', arma: function (d) {
        d.fondo = { color: '#facc15', color2: '#f97316', img: null };
        d.els.push(nuevaForma(d, 'estallido', { x: d.w * 0.52, y: d.h * 0.06, w: px(d, 0.42), h: px(d, 0.42), relleno: '#e11d48' }));
        d.els.push(T(d, { texto: '-30%', x: d.w * 0.52, y: d.h * 0.06 + px(d, 0.13), w: px(d, 0.42), tam: px(d, 0.12), color: '#ffffff', fuente: 'Anton', negrita: false }));
        d.els.push(T(d, { texto: 'OFERTA\nDEL DÍA', x: d.w * 0.06, y: d.h * 0.08, w: d.w * 0.5, tam: px(d, 0.11), color: '#0f172a', fuente: 'Anton', negrita: false, alin: 'left' }));
        d.els.push(nuevaForma(d, 'rect', { x: d.w * 0.06, y: d.h * 0.5, w: d.w * 0.88, h: d.h * 0.3, relleno: '#ffffff', radio: px(d, 0.04), op: 0.95 }));
        d.els.push(T(d, { texto: 'Nombre del producto', x: d.w * 0.1, y: d.h * 0.54, w: d.w * 0.8, tam: px(d, 0.065), color: '#0f172a' }));
        d.els.push(T(d, { texto: '$ 9.999', x: d.w * 0.1, y: d.h * 0.64, w: d.w * 0.8, tam: px(d, 0.12), color: '#e11d48', fuente: 'Anton', negrita: false }));
        d.els.push(T(d, { texto: 'Válido hasta agotar stock · www.mimundotienda.com', x: d.w * 0.05, y: d.h * 0.9, w: d.w * 0.9, tam: px(d, 0.028), color: '#0f172a', negrita: false }));
        return d; } },
      { id: 'nuevo', n: 'Nuevo ingreso', arma: function (d) {
        d.fondo = { color: '#0f172a', color2: '#1e3a8a', img: null };
        d.els.push(T(d, { texto: '¡LLEGÓ!', x: d.w * 0.08, y: d.h * 0.07, w: d.w * 0.84, tam: px(d, 0.15), color: '#facc15', fuente: 'Bebas Neue', negrita: false }));
        d.els.push(nuevaForma(d, 'rect', { x: d.w * 0.15, y: d.h * 0.27, w: d.w * 0.7, h: d.h * 0.42, relleno: '#ffffff', radio: px(d, 0.05), op: 0.12 }));
        d.els.push(T(d, { texto: '(Agregá la foto del producto)', x: d.w * 0.15, y: d.h * 0.46, w: d.w * 0.7, tam: px(d, 0.035), color: '#cbd5e1', negrita: false }));
        d.els.push(T(d, { texto: 'Nombre del producto', x: d.w * 0.08, y: d.h * 0.74, w: d.w * 0.84, tam: px(d, 0.07), color: '#ffffff' }));
        d.els.push(T(d, { texto: 'Pedilo por WhatsApp', x: d.w * 0.08, y: d.h * 0.86, w: d.w * 0.84, tam: px(d, 0.04), color: '#facc15', negrita: false }));
        return d; } },
      { id: 'envio', n: 'Envío gratis', arma: function (d) {
        d.fondo = { color: '#16a34a', color2: '#0f766e', img: null };
        d.els.push(T(d, { texto: '🚚', x: d.w * 0.3, y: d.h * 0.08, w: d.w * 0.4, tam: px(d, 0.2), negrita: false }));
        d.els.push(T(d, { texto: 'ENVÍO\nGRATIS', x: d.w * 0.06, y: d.h * 0.33, w: d.w * 0.88, tam: px(d, 0.16), color: '#ffffff', fuente: 'Anton', negrita: false }));
        d.els.push(T(d, { texto: 'en compras desde $ 30.000', x: d.w * 0.06, y: d.h * 0.66, w: d.w * 0.88, tam: px(d, 0.055), color: '#ffffff', negrita: false }));
        d.els.push(nuevaForma(d, 'banda', { x: d.w * 0.15, y: d.h * 0.8, w: d.w * 0.7, h: px(d, 0.1), relleno: '#facc15', radio: px(d, 0.05) }));
        d.els.push(T(d, { texto: 'Comprá en www.mimundotienda.com', x: d.w * 0.15, y: d.h * 0.8 + px(d, 0.03), w: d.w * 0.7, tam: px(d, 0.035), color: '#0f172a' }));
        return d; } },
      { id: 'cuotas', n: 'Cuotas sin interés', arma: function (d) {
        d.fondo = { color: '#ffffff', color2: '', img: null };
        d.els.push(nuevaForma(d, 'rect', { x: 0, y: 0, w: d.w, h: d.h * 0.42, relleno: '#2563eb', radio: 0 }));
        d.els.push(T(d, { texto: '6 CUOTAS', x: d.w * 0.05, y: d.h * 0.08, w: d.w * 0.9, tam: px(d, 0.15), color: '#ffffff', fuente: 'Anton', negrita: false }));
        d.els.push(T(d, { texto: 'SIN INTERÉS', x: d.w * 0.05, y: d.h * 0.25, w: d.w * 0.9, tam: px(d, 0.07), color: '#facc15', fuente: 'Montserrat' }));
        d.els.push(T(d, { texto: 'con todas las tarjetas', x: d.w * 0.05, y: d.h * 0.5, w: d.w * 0.9, tam: px(d, 0.05), color: '#0f172a', negrita: false }));
        d.els.push(T(d, { texto: 'Válido del __ al __', x: d.w * 0.05, y: d.h * 0.85, w: d.w * 0.9, tam: px(d, 0.035), color: '#64748b', negrita: false }));
        return d; } },
      { id: 'fecha', n: 'Fecha especial', arma: function (d) {
        d.fondo = { color: '#fdf2f8', color2: '#fbcfe8', img: null };
        d.els.push(T(d, { texto: 'Feliz día', x: d.w * 0.06, y: d.h * 0.1, w: d.w * 0.88, tam: px(d, 0.12), color: '#db2777', fuente: 'Pacifico', negrita: false }));
        d.els.push(T(d, { texto: 'MAMÁ', x: d.w * 0.06, y: d.h * 0.27, w: d.w * 0.88, tam: px(d, 0.17), color: '#831843', fuente: 'Anton', negrita: false }));
        d.els.push(T(d, { texto: 'Regalos con 20% OFF\ny envoltorio sin cargo', x: d.w * 0.06, y: d.h * 0.58, w: d.w * 0.88, tam: px(d, 0.055), color: '#0f172a' }));
        return d; } }
    ],
    cartel: [
      { id: 'blanco', n: 'En blanco', arma: function (d) { return d; } },
      { id: '2x1', n: '2x1', arma: function (d) { return cartelGrande(d, '2x1', 'LLEVÁS 2 Y PAGÁS 1', '#e11d48'); } },
      { id: '3x2', n: '3x2', arma: function (d) { return cartelGrande(d, '3x2', 'LLEVÁS 3 Y PAGÁS 2', '#2563eb'); } },
      { id: '2da', n: '2da unidad al 50%', arma: function (d) {
        d.fondo = { color: '#ffffff', color2: '', img: null };
        d.els.push(nuevaForma(d, 'rect', { x: 0, y: 0, w: d.w, h: d.h * 0.18, relleno: '#7c3aed' }));
        d.els.push(T(d, { texto: '2da UNIDAD', x: 0, y: d.h * 0.035, w: d.w, tam: px(d, 0.1), color: '#ffffff', fuente: 'Anton', negrita: false }));
        d.els.push(T(d, { texto: '50%', x: 0, y: d.h * 0.2, w: d.w, tam: px(d, 0.42), color: '#7c3aed', fuente: 'Anton', negrita: false }));
        d.els.push(T(d, { texto: 'OFF', x: 0, y: d.h * 0.49, w: d.w, tam: px(d, 0.14), color: '#0f172a', fuente: 'Anton', negrita: false }));
        pieProducto(d, '#7c3aed'); return d; } },
      { id: 'porc', n: '% de descuento', arma: function (d) {
        d.fondo = { color: '#facc15', color2: '', img: null };
        d.els.push(nuevaForma(d, 'estallido', { x: d.w * 0.1, y: d.h * 0.06, w: d.w * 0.8, h: d.w * 0.8, relleno: '#e11d48' }));
        d.els.push(T(d, { texto: '-25%', x: d.w * 0.1, y: d.h * 0.06 + d.w * 0.25, w: d.w * 0.8, tam: px(d, 0.24), color: '#ffffff', fuente: 'Anton', negrita: false }));
        pieProducto(d, '#0f172a'); return d; } },
      { id: 'regalo', n: 'Llevate de regalo', arma: function (d) {
        d.fondo = { color: '#16a34a', color2: '#14532d', img: null };
        d.els.push(T(d, { texto: '🎁', x: 0, y: d.h * 0.04, w: d.w, tam: px(d, 0.22), negrita: false }));
        d.els.push(T(d, { texto: 'LLEVATE\nDE REGALO', x: 0, y: d.h * 0.25, w: d.w, tam: px(d, 0.14), color: '#ffffff', fuente: 'Anton', negrita: false }));
        d.els.push(nuevaForma(d, 'rect', { x: d.w * 0.08, y: d.h * 0.58, w: d.w * 0.84, h: d.h * 0.17, relleno: '#ffffff', radio: px(d, 0.04) }));
        d.els.push(T(d, { texto: 'un producto de regalo', x: d.w * 0.1, y: d.h * 0.61, w: d.w * 0.8, tam: px(d, 0.065), color: '#14532d' }));
        d.els.push(T(d, { texto: 'comprando: producto principal', x: d.w * 0.05, y: d.h * 0.82, w: d.w * 0.9, tam: px(d, 0.05), color: '#ffffff', negrita: false }));
        return d; } },
      { id: 'antes', n: 'Antes / Ahora', arma: function (d) {
        d.fondo = { color: '#ffffff', color2: '', img: null };
        d.els.push(T(d, { texto: 'Nombre del producto', x: d.w * 0.05, y: d.h * 0.06, w: d.w * 0.9, tam: px(d, 0.08), color: '#0f172a' }));
        d.els.push(T(d, { texto: 'ANTES $ 12.500', x: d.w * 0.05, y: d.h * 0.25, w: d.w * 0.9, tam: px(d, 0.08), color: '#64748b', negrita: false }));
        d.els.push(nuevaForma(d, 'rect', { x: d.w * 0.18, y: d.h * 0.25 + px(d, 0.045), w: d.w * 0.64, h: px(d, 0.012), relleno: '#e11d48', rot: -4 }));
        d.els.push(T(d, { texto: 'AHORA', x: d.w * 0.05, y: d.h * 0.42, w: d.w * 0.9, tam: px(d, 0.09), color: '#e11d48', fuente: 'Anton', negrita: false }));
        d.els.push(T(d, { texto: '$ 9.990', x: d.w * 0.02, y: d.h * 0.55, w: d.w * 0.96, tam: px(d, 0.24), color: '#e11d48', fuente: 'Anton', negrita: false }));
        return d; } },
      { id: 'liq', n: 'Liquidación', arma: function (d) {
        d.fondo = { color: '#e11d48', color2: '#9f1239', img: null };
        d.els.push(nuevaForma(d, 'banda', { x: -d.w * 0.1, y: d.h * 0.3, w: d.w * 1.2, h: d.h * 0.2, relleno: '#facc15', rot: -8 }));
        d.els.push(T(d, { texto: 'LIQUIDACIÓN', x: -d.w * 0.05, y: d.h * 0.33, w: d.w * 1.1, tam: px(d, 0.15), color: '#0f172a', fuente: 'Anton', negrita: false, rot: -8 }));
        d.els.push(T(d, { texto: 'HASTA 50% OFF', x: 0, y: d.h * 0.62, w: d.w, tam: px(d, 0.11), color: '#ffffff', fuente: 'Anton', negrita: false }));
        d.els.push(T(d, { texto: 'Últimas unidades', x: 0, y: d.h * 0.82, w: d.w, tam: px(d, 0.06), color: '#fde68a', negrita: false }));
        return d; } },
      { id: 'combo', n: 'Combo', arma: function (d) {
        d.fondo = { color: '#0f172a', color2: '', img: null };
        d.els.push(T(d, { texto: 'COMBO', x: 0, y: d.h * 0.05, w: d.w, tam: px(d, 0.2), color: '#facc15', fuente: 'Anton', negrita: false }));
        d.els.push(T(d, { texto: 'Producto 1\n+ Producto 2\n+ Producto 3', x: d.w * 0.06, y: d.h * 0.32, w: d.w * 0.88, tam: px(d, 0.075), color: '#ffffff' }));
        d.els.push(T(d, { texto: '$ 15.000', x: 0, y: d.h * 0.7, w: d.w, tam: px(d, 0.18), color: '#facc15', fuente: 'Anton', negrita: false }));
        return d; } },
      { id: 'bonif', n: 'Bonificación', arma: function (d) {
        d.fondo = { color: '#ffffff', color2: '', img: null };
        d.els.push(nuevaForma(d, 'rect', { x: d.w * 0.04, y: d.w * 0.04, w: d.w * 0.92, h: d.h - d.w * 0.08, relleno: '#ffffff', borde: px(d, 0.015), colorBorde: '#0ea5e9', radio: px(d, 0.04) }));
        d.els.push(T(d, { texto: 'BONIFICACIÓN', x: 0, y: d.h * 0.08, w: d.w, tam: px(d, 0.1), color: '#0ea5e9', fuente: 'Anton', negrita: false }));
        d.els.push(T(d, { texto: '$ 2.000', x: 0, y: d.h * 0.25, w: d.w, tam: px(d, 0.22), color: '#0f172a', fuente: 'Anton', negrita: false }));
        d.els.push(T(d, { texto: 'de descuento pagando en efectivo', x: d.w * 0.08, y: d.h * 0.56, w: d.w * 0.84, tam: px(d, 0.06), color: '#0f172a', negrita: false }));
        pieProducto(d, '#0ea5e9'); return d; } },
      { id: 'precio', n: 'Precio especial', arma: function (d) {
        d.fondo = { color: '#ffffff', color2: '', img: null };
        d.els.push(nuevaForma(d, 'rect', { x: 0, y: 0, w: d.w, h: d.h * 0.2, relleno: '#f97316' }));
        d.els.push(T(d, { texto: 'PRECIO ESPECIAL', x: 0, y: d.h * 0.055, w: d.w, tam: px(d, 0.09), color: '#ffffff', fuente: 'Anton', negrita: false }));
        d.els.push(T(d, { texto: 'Nombre del producto', x: d.w * 0.05, y: d.h * 0.27, w: d.w * 0.9, tam: px(d, 0.08), color: '#0f172a' }));
        d.els.push(T(d, { texto: '$ 4.990', x: 0, y: d.h * 0.47, w: d.w, tam: px(d, 0.26), color: '#f97316', fuente: 'Anton', negrita: false }));
        return d; } },
      { id: 'nuevoc', n: 'Producto nuevo', arma: function (d) {
        d.fondo = { color: '#0ea5e9', color2: '#2563eb', img: null };
        d.els.push(nuevaForma(d, 'estallido', { x: d.w * 0.6, y: d.h * 0.03, w: d.w * 0.36, h: d.w * 0.36, relleno: '#facc15' }));
        d.els.push(T(d, { texto: 'NUEVO', x: d.w * 0.6, y: d.h * 0.03 + d.w * 0.13, w: d.w * 0.36, tam: px(d, 0.07), color: '#0f172a', fuente: 'Anton', negrita: false }));
        d.els.push(T(d, { texto: 'Nombre del\nproducto', x: d.w * 0.06, y: d.h * 0.4, w: d.w * 0.88, tam: px(d, 0.11), color: '#ffffff', fuente: 'Anton', negrita: false, alin: 'left' }));
        d.els.push(T(d, { texto: '$ 3.500', x: d.w * 0.06, y: d.h * 0.72, w: d.w * 0.88, tam: px(d, 0.13), color: '#facc15', fuente: 'Anton', negrita: false, alin: 'left' }));
        return d; } },
      { id: 'kilo', n: 'Precio por kilo', arma: function (d) {
        d.fondo = { color: '#fef3c7', color2: '', img: null };
        d.els.push(T(d, { texto: 'Nombre del producto', x: d.w * 0.05, y: d.h * 0.08, w: d.w * 0.9, tam: px(d, 0.09), color: '#92400e' }));
        d.els.push(T(d, { texto: '$ 8.900', x: 0, y: d.h * 0.32, w: d.w, tam: px(d, 0.24), color: '#0f172a', fuente: 'Anton', negrita: false }));
        d.els.push(T(d, { texto: 'EL KILO', x: 0, y: d.h * 0.65, w: d.w, tam: px(d, 0.09), color: '#92400e', fuente: 'Anton', negrita: false }));
        return d; } }
    ]
  };
  function cartelGrande(d, grande, sub, color) {
    d.fondo = { color: '#ffffff', color2: '', img: null };
    d.els.push(nuevaForma(d, 'rect', { x: 0, y: 0, w: d.w, h: d.h * 0.62, relleno: color }));
    d.els.push(T(d, { texto: grande, x: 0, y: d.h * 0.05, w: d.w, tam: px(d, 0.42), color: '#ffffff', fuente: 'Anton', negrita: false }));
    d.els.push(T(d, { texto: sub, x: 0, y: d.h * 0.47, w: d.w, tam: px(d, 0.065), color: '#ffffff', fuente: 'Montserrat' }));
    pieProducto(d, color);
    return d;
  }
  function pieProducto(d, color) {
    d.els.push(T(d, { texto: 'Nombre del producto', x: d.w * 0.05, y: d.h * 0.7, w: d.w * 0.9, tam: px(d, 0.08), color: '#0f172a' }));
    d.els.push(T(d, { texto: 'Válido hasta el __/__ o hasta agotar stock', x: d.w * 0.05, y: d.h * 0.88, w: d.w * 0.9, tam: px(d, 0.03), color: '#64748b', negrita: false }));
    return d;
  }

  // ------------------------------------------------------------------ dibujo
  function fuenteCss(e, k) {
    return (e.cursiva ? 'italic ' : '') + (e.negrita ? '700 ' : '400 ') + Math.max(1, e.tam * (k || 1)) + 'px "' + e.fuente + '", sans-serif';
  }
  function lineasTexto(ctx, e) {
    ctx.font = fuenteCss(e);
    var txt = e.mayus ? String(e.texto).toUpperCase() : String(e.texto);
    var out = [];
    txt.split('\n').forEach(function (par) {
      var palabras = par.split(' '), lin = '';
      palabras.forEach(function (p) {
        var prueba = lin ? lin + ' ' + p : p;
        if (ctx.measureText(prueba).width > e.w && lin) { out.push(lin); lin = p; } else lin = prueba;
      });
      out.push(lin);
    });
    return out;
  }
  function medirTexto(ctx, e) {
    var l = lineasTexto(ctx, e);
    e.h = Math.max(e.tam * e.interlinea * l.length, e.tam);
    return l;
  }
  function trazoForma(ctx, e) {
    var w = e.w, h = e.h;
    ctx.beginPath();
    if (e.forma === 'elipse') ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    else if (e.forma === 'estallido') {
      var n = e.puntas || 14;
      for (var i = 0; i < n * 2; i++) {
        var a = Math.PI * i / n - Math.PI / 2, r = i % 2 ? 0.8 : 1;
        ctx[i ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(a) * w / 2 * r, h / 2 + Math.sin(a) * h / 2 * r);
      }
      ctx.closePath();
    } else if (e.forma === 'triangulo') { ctx.moveTo(w / 2, 0); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); }
    else if (e.forma === 'estrella') {
      for (var j = 0; j < 10; j++) {
        var b = Math.PI * j / 5 - Math.PI / 2, q = j % 2 ? 0.42 : 1;
        ctx[j ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(b) * w / 2 * q, h / 2 + Math.sin(b) * h / 2 * q);
      }
      ctx.closePath();
    } else {
      var r = e.forma === 'banda' ? Math.min(h / 2, e.radio || h / 2) : Math.min(e.radio || 0, w / 2, h / 2);
      if (ctx.roundRect) ctx.roundRect(0, 0, w, h, r); else ctx.rect(0, 0, w, h);
    }
  }
  function dibujarFondo(ctx, doc, redibujar) {
    var f = doc.fondo || {};
    if (f.color2) {
      var g = ctx.createLinearGradient(0, 0, doc.w * 0.3, doc.h);
      g.addColorStop(0, f.color || '#ffffff'); g.addColorStop(1, f.color2);
      ctx.fillStyle = g;
    } else ctx.fillStyle = f.color || '#ffffff';
    ctx.fillRect(0, 0, doc.w, doc.h);
    var fi = f.img;
    if (fi && fi.src) {
      var im = imagen(fi.src, redibujar);
      if (im) {
        ctx.save();
        ctx.globalAlpha = fi.op == null ? 1 : fi.op;
        if (fi.desenfoque && 'filter' in ctx) ctx.filter = 'blur(' + fi.desenfoque + 'px)';
        var base = fi.ajuste === 'contener' ? Math.min(doc.w / im.width, doc.h / im.height) : Math.max(doc.w / im.width, doc.h / im.height);
        var k = base * (fi.zoom || 1);
        var w = im.width * k, h = im.height * k;
        var x = (doc.w - w) * (fi.px == null ? 0.5 : fi.px), y = (doc.h - h) * (fi.py == null ? 0.5 : fi.py);
        ctx.drawImage(im, x, y, w, h);
        ctx.restore();
        if (fi.oscuro) { ctx.fillStyle = 'rgba(0,0,0,' + fi.oscuro + ')'; ctx.fillRect(0, 0, doc.w, doc.h); }
      }
    }
  }
  function dibujarEl(ctx, e, redibujar) {
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + (e.h || 0) / 2);
    ctx.rotate((e.rot || 0) * Math.PI / 180);
    ctx.globalAlpha = e.op == null ? 1 : e.op;
    if (e.tipo === 'texto') {
      var l = medirTexto(ctx, e);
      ctx.translate(-e.w / 2, -e.h / 2);
      if (e.fondo) {
        ctx.fillStyle = e.fondo;
        var pad = e.tam * 0.25;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(-pad, -pad * 0.6, e.w + pad * 2, e.h + pad * 1.2, e.tam * 0.3); else ctx.rect(-pad, -pad, e.w + pad * 2, e.h + pad * 2);
        ctx.fill();
      }
      ctx.font = fuenteCss(e);
      ctx.textBaseline = 'middle';
      ctx.textAlign = e.alin === 'left' ? 'left' : e.alin === 'right' ? 'right' : 'center';
      var ax = e.alin === 'left' ? 0 : e.alin === 'right' ? e.w : e.w / 2;
      if (e.sombra) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = e.tam * 0.15; ctx.shadowOffsetY = e.tam * 0.06; }
      l.forEach(function (t, i) {
        var y = e.tam * e.interlinea * (i + 0.5);
        if (e.borde) { ctx.lineJoin = 'round'; ctx.lineWidth = e.borde * 2; ctx.strokeStyle = e.colorBorde; ctx.strokeText(t, ax, y); }
        ctx.fillStyle = e.color; ctx.fillText(t, ax, y);
      });
    } else if (e.tipo === 'forma') {
      ctx.translate(-e.w / 2, -e.h / 2);
      trazoForma(ctx, e);
      if (e.relleno) { ctx.fillStyle = e.relleno; ctx.fill(); }
      if (e.borde) { ctx.lineWidth = e.borde; ctx.strokeStyle = e.colorBorde; ctx.stroke(); }
    } else if (e.tipo === 'imagen') {
      ctx.translate(-e.w / 2, -e.h / 2);
      var im = imagen(e.src, redibujar);
      if (e.sombra) { ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = Math.min(e.w, e.h) * 0.05; ctx.shadowOffsetY = Math.min(e.w, e.h) * 0.02; }
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(0, 0, e.w, e.h, Math.min(e.radio || 0, e.w / 2, e.h / 2)); else ctx.rect(0, 0, e.w, e.h);
      if (im) {
        ctx.save(); ctx.clip();
        if (e.espejo) { ctx.translate(e.w, 0); ctx.scale(-1, 1); }
        ctx.drawImage(im, 0, 0, e.w, e.h);
        ctx.restore();
      } else { ctx.fillStyle = '#e2e8f0'; ctx.fill(); }
      if (e.borde) { ctx.shadowColor = 'transparent'; ctx.lineWidth = e.borde; ctx.strokeStyle = e.colorBorde; ctx.stroke(); }
    }
    ctx.restore();
  }
  function dibujarDoc(ctx, doc, redibujar) {
    dibujarFondo(ctx, doc, redibujar);
    doc.els.forEach(function (e) { if (!e.oculto) dibujarEl(ctx, e, redibujar); });
  }
  /** Imagen final del diseño a tamaño completo (para descargar o imprimir). */
  function renderizar(doc, cb) {
    var c = document.createElement('canvas');
    c.width = doc.w; c.height = doc.h;
    var ctx = c.getContext('2d');
    var pend = 0;
    function intentar() {
      dibujarDoc(ctx, doc, null);
      cb(c);
    }
    // espera a que carguen fuentes e imágenes
    var srcs = doc.els.filter(function (e) { return e.tipo === 'imagen'; }).map(function (e) { return e.src; });
    if (doc.fondo && doc.fondo.img && doc.fondo.img.src) srcs.push(doc.fondo.img.src);
    srcs.forEach(function (s) { if (!imagen(s, function () { if (--pend === 0) listoFuentes(); })) pend++; });
    function listoFuentes() { precargarFuentes().then(intentar); }
    if (!pend) listoFuentes();
    setTimeout(function () { if (pend > 0) { pend = -99; listoFuentes(); } }, 6000);
  }

  // ------------------------------------------------------------------ editor
  function Editor(cont, modo, op) {
    var E = this;
    E.op = op || {};
    E.modo = modo === 'cartel' ? 'cartel' : 'flyer';
    var t0 = TAM[E.modo][0];
    E.doc = docVacio(t0);
    E.sel = null;
    E.hist = []; E.fut = [];
    cargarFuentes();

    cont.innerHTML = '' +
      '<div class="est">' +
      ' <div class="est-bar">' +
      (E.op.ia ? '  <button class="est-b est-ia" data-a="ia">🤖 Crear con IA</button>' : '') +
      '  <button class="est-b" data-a="plantillas">🗂️ Plantillas</button>' +
      '  <select class="est-sel" data-a="tam"></select>' +
      '  <span class="est-sep"></span>' +
      '  <button class="est-b" data-a="texto">🔤 Texto</button>' +
      '  <button class="est-b" data-a="imagen">🖼️ Imagen</button>' +
      '  <button class="est-b" data-a="formas">⬛ Forma</button>' +
      '  <button class="est-b" data-a="fondo">🎨 Fondo</button>' +
      (E.op.productos ? '  <button class="est-b" data-a="producto">📦 Producto</button>' : '') +
      '  <span class="est-sep"></span>' +
      '  <button class="est-b" data-a="deshacer" title="Deshacer (Ctrl+Z)">↶ Deshacer</button>' +
      '  <button class="est-b" data-a="rehacer" title="Rehacer (Ctrl+Y)">↷ Rehacer</button>' +
      '  <button class="est-b" data-a="vaciar" title="Borrar todo el contenido">🗑️ Vaciar hoja</button>' +
      '  <span class="est-esp"></span>' +
      '  <button class="est-b" data-a="guardar">💾 Guardar</button>' +
      '  <button class="est-b" data-a="mis">📁 Mis diseños</button>' +
      '  <button class="est-b est-p" data-a="png">⬇️ Descargar</button>' +
      '  <button class="est-b est-p" data-a="imprimir">🖨️ Imprimir / PDF</button>' +
      (E.op.pantalla ? '  <button class="est-b est-tv" data-a="pantalla">🖥️ A la pantalla</button>' : '') +
      ' </div>' +
      ' <div class="est-cuerpo">' +
      '  <div class="est-lienzo"><canvas></canvas><div class="est-ayuda">Tocá un elemento para elegirlo · arrastralo para moverlo · usá las esquinas para cambiar el tamaño y el círculo de arriba para girarlo · Supr borra</div></div>' +
      '  <div class="est-panel"></div>' +
      ' </div>' +
      '</div>';
    E.root = cont.querySelector('.est');
    E.cv = cont.querySelector('canvas');
    E.ctx = E.cv.getContext('2d');
    E.panel = cont.querySelector('.est-panel');
    E.wrap = cont.querySelector('.est-lienzo');

    var sel = cont.querySelector('[data-a="tam"]');
    sel.innerHTML = TAM[E.modo].map(function (t) { return '<option value="' + t.id + '">' + esc(t.n) + '</option>'; }).join('') + '<option value="_otro">Otro tamaño…</option>';
    sel.onchange = function () { E.cambiarTam(sel.value); };
    E.selTam = sel;

    cont.querySelectorAll('.est-bar [data-a]').forEach(function (b) {
      if (b.tagName !== 'BUTTON') return;
      b.onclick = function (ev) { E.accion(b.getAttribute('data-a'), ev); };
    });

    E.instalarPuntero();
    E.teclado = function (ev) { E.tecla(ev); };
    document.addEventListener('keydown', E.teclado);
    E.ro = window.ResizeObserver ? new ResizeObserver(function () { E.ajustarVista(); }) : null;
    if (E.ro) E.ro.observe(E.wrap); else window.addEventListener('resize', function () { E.ajustarVista(); });
    var esperar = function () { precargarFuentes().then(function () { E.dibujar(); }); };
    var lk = document.getElementById('mm_est_fonts');
    if (lk && !lk.sheet) lk.addEventListener('load', function () { fuentesListas = null; esperar(); }, { once: true });
    esperar();
    setTimeout(function () { E.dibujar(); }, 1500);

    var auto = null;
    if (E.op.doc) auto = E.op.doc;
    else if (!E.op.sinAuto) { try { auto = JSON.parse(localStorage.getItem('mm_est_auto_' + E.modo) || 'null'); } catch (e) { } }
    if (auto && auto.els) E.cargar(auto, true); else E.ajustarVista();
    E.mostrarPanel();
    if ((E.op.pedidoIA || E.op.abrirIA) && E.op.ia) setTimeout(function () {
      E.abrirIA(E.op.pedidoIA || '');
      if (E.op.abrirIA === 'ref') setTimeout(function () { var r = document.querySelector('.est-ref'); if (r) { r.scrollIntoView({ behavior: 'smooth', block: 'center' }); r.style.boxShadow = '0 0 0 3px #a78bfa'; setTimeout(function () { r.style.boxShadow = ''; }, 3500); } }, 400);
    }, 350);
  }

  Editor.prototype.cargar = function (doc, sinHist) {
    if (!sinHist) this.memo();
    this.doc = clon(doc);
    this.sel = null;
    var t = TAM[this.modo].find(function (x) { return x.id === doc.tam; });
    this.selTam.value = t ? t.id : '_otro';
    this.ajustarVista();
    this.mostrarPanel();
  };
  Editor.prototype.memo = function () {
    this.hist.push(JSON.stringify(this.doc));
    if (this.hist.length > 60) this.hist.shift();
    this.fut = [];
  };
  Editor.prototype.cambio = function () {
    var E = this;
    clearTimeout(E._auto);
    E._auto = setTimeout(function () {
      if (!E.op.sinAuto) { try { localStorage.setItem('mm_est_auto_' + E.modo, JSON.stringify(E.doc)); } catch (e) { } }
    }, 800);
    E.dibujar();
  };
  Editor.prototype.ajustarVista = function () {
    var r = this.wrap.getBoundingClientRect();
    var maxW = Math.max(200, r.width - 24), maxH = Math.max(240, (window.innerHeight || 800) * 0.72);
    var k = Math.min(maxW / this.doc.w, maxH / this.doc.h);
    this.k = k;
    var dpr = window.devicePixelRatio || 1;
    this.cv.style.width = Math.round(this.doc.w * k) + 'px';
    this.cv.style.height = Math.round(this.doc.h * k) + 'px';
    this.cv.width = Math.round(this.doc.w * k * dpr);
    this.cv.height = Math.round(this.doc.h * k * dpr);
    this.dpr = dpr;
    this.dibujar();
  };
  Editor.prototype.dibujar = function () {
    var E = this, ctx = E.ctx;
    if (E._raf) return;
    E._raf = requestAnimationFrame(function () {
      E._raf = 0;
      ctx.setTransform(E.k * E.dpr, 0, 0, E.k * E.dpr, 0, 0);
      dibujarDoc(ctx, E.doc, function () { E.dibujar(); });
      var s = E.elSel();
      if (s) E.dibujarSeleccion(s);
    });
  };
  Editor.prototype.elSel = function () {
    var id = this.sel;
    return id ? this.doc.els.find(function (e) { return e.id === id; }) || null : null;
  };
  Editor.prototype.dibujarSeleccion = function (e) {
    var ctx = this.ctx, k = this.k;
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
    ctx.rotate((e.rot || 0) * Math.PI / 180);
    ctx.lineWidth = 1.5 / k;
    ctx.strokeStyle = '#2563eb';
    ctx.setLineDash([6 / k, 4 / k]);
    ctx.strokeRect(-e.w / 2, -e.h / 2, e.w, e.h);
    ctx.setLineDash([]);
    if (!e.bloq) {
      var hs = 9 / k;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (p) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(p[0] * e.w / 2 - hs / 2, p[1] * e.h / 2 - hs / 2, hs, hs);
        ctx.strokeRect(p[0] * e.w / 2 - hs / 2, p[1] * e.h / 2 - hs / 2, hs, hs);
      });
      [[1, 0], [-1, 0]].forEach(function (p) {   // laterales: ancho
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(p[0] * e.w / 2 - hs / 2, -hs, hs, hs * 2);
        ctx.strokeRect(p[0] * e.w / 2 - hs / 2, -hs, hs, hs * 2);
      });
      ctx.beginPath();
      ctx.moveTo(0, -e.h / 2); ctx.lineTo(0, -e.h / 2 - 26 / k); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -e.h / 2 - 30 / k, 7 / k, 0, Math.PI * 2);
      ctx.fillStyle = '#2563eb'; ctx.fill();
    }
    ctx.restore();
  };

  // ---------------------------------------------------- puntero (mouse y dedo)
  Editor.prototype.aDoc = function (ev) {
    var r = this.cv.getBoundingClientRect();
    return { x: (ev.clientX - r.left) / this.k, y: (ev.clientY - r.top) / this.k };
  };
  function local(e, p) {
    var cx = e.x + e.w / 2, cy = e.y + e.h / 2, a = -(e.rot || 0) * Math.PI / 180;
    var dx = p.x - cx, dy = p.y - cy;
    return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) };
  }
  Editor.prototype.queAgarra = function (p) {
    var E = this, s = E.elSel(), k = E.k;
    if (s && !s.bloq) {
      var l = local(s, p), tol = 12 / k;
      if (Math.hypot(l.x, l.y + s.h / 2 + 30 / k) < tol) return { el: s, modo: 'girar' };
      var esq = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      for (var i = 0; i < 4; i++) if (Math.abs(l.x - esq[i][0] * s.w / 2) < tol && Math.abs(l.y - esq[i][1] * s.h / 2) < tol) return { el: s, modo: 'esquina', sx: esq[i][0], sy: esq[i][1] };
      if (Math.abs(Math.abs(l.x) - s.w / 2) < tol && Math.abs(l.y) < s.h / 2) return { el: s, modo: 'ancho', sx: l.x > 0 ? 1 : -1 };
    }
    for (var j = E.doc.els.length - 1; j >= 0; j--) {
      var e = E.doc.els[j];
      if (e.oculto) continue;
      var q = local(e, p);
      if (Math.abs(q.x) <= e.w / 2 && Math.abs(q.y) <= e.h / 2) return { el: e, modo: 'mover' };
    }
    return null;
  };
  Editor.prototype.instalarPuntero = function () {
    var E = this, cv = E.cv, arr = null;
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', function (ev) {
      var p = E.aDoc(ev), a = E.queAgarra(p);
      if (!a) { E.sel = null; E.mostrarPanel(); E.dibujar(); return; }
      if (E.sel !== a.el.id) { E.sel = a.el.id; E.mostrarPanel(); }
      E.dibujar();
      if (a.el.bloq) return;
      cv.setPointerCapture(ev.pointerId);
      arr = { a: a, p0: p, e0: clon(a.el), movio: false };
    });
    cv.addEventListener('pointermove', function (ev) {
      var p = E.aDoc(ev);
      if (!arr) {
        var a = E.queAgarra(p);
        cv.style.cursor = !a ? 'default' : a.modo === 'mover' ? 'move' : a.modo === 'girar' ? 'grab' : a.modo === 'ancho' ? 'ew-resize' : 'nwse-resize';
        return;
      }
      if (!arr.movio) { E.memo(); arr.movio = true; }
      var e = arr.a.el, e0 = arr.e0;
      if (arr.a.modo === 'mover') {
        var nx = e0.x + p.x - arr.p0.x, ny = e0.y + p.y - arr.p0.y;
        // imán al centro de la hoja
        var cx = nx + e.w / 2, cy = ny + e.h / 2, im = 8 / E.k;
        E.guia = null;
        if (Math.abs(cx - E.doc.w / 2) < im) { nx = E.doc.w / 2 - e.w / 2; E.guia = 'v'; }
        if (Math.abs(cy - E.doc.h / 2) < im) { ny = E.doc.h / 2 - e.h / 2; E.guia = (E.guia ? 'vh' : 'h'); }
        e.x = nx; e.y = ny;
      } else if (arr.a.modo === 'girar') {
        var c = { x: e0.x + e0.w / 2, y: e0.y + e0.h / 2 };
        var ang = Math.atan2(p.y - c.y, p.x - c.x) * 180 / Math.PI + 90;
        if (!ev.shiftKey) { var r = Math.round(ang / 15) * 15; if (Math.abs(r - ang) < 4) ang = r; }
        e.rot = Math.round(((ang % 360) + 360) % 360);
      } else {
        var l0 = local(e0, arr.p0), l1 = local(e0, p);
        var ancho = Math.max(20, e0.w + (l1.x - l0.x) * arr.a.sx * 2);
        if (arr.a.modo === 'ancho') {
          e.w = ancho; e.x = e0.x + (e0.w - ancho) / 2;
        } else {
          var k = ancho / e0.w;
          if (e.tipo === 'forma' && !ev.shiftKey) {
            var alto = Math.max(20, e0.h + (l1.y - l0.y) * arr.a.sy * 2);
            e.w = ancho; e.h = alto;
          } else {
            e.w = e0.w * k; e.h = e0.h * k;
            if (e.tipo === 'texto') e.tam = Math.max(6, e0.tam * k);
          }
          e.x = e0.x + (e0.w - e.w) / 2; e.y = e0.y + (e0.h - e.h) / 2;
        }
      }
      E.cambio();
    });
    var soltar = function () { if (arr && arr.movio) E.mostrarPanel(); arr = null; E.guia = null; E.dibujar(); };
    cv.addEventListener('pointerup', soltar);
    cv.addEventListener('pointercancel', soltar);
    cv.addEventListener('dblclick', function () {
      var s = E.elSel();
      if (s && s.tipo === 'texto') { var t = E.panel.querySelector('[data-p="texto"]'); if (t) { t.focus(); t.select(); } }
    });
  };
  Editor.prototype.tecla = function (ev) {
    if (!this.root.isConnected) { document.removeEventListener('keydown', this.teclado); return; }
    var tag = (ev.target && ev.target.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || (ev.target && ev.target.isContentEditable)) return;
    var s = this.elSel(), ctrl = ev.ctrlKey || ev.metaKey;
    if (ctrl && ev.key.toLowerCase() === 'z') { ev.preventDefault(); return this.accion(ev.shiftKey ? 'rehacer' : 'deshacer'); }
    if (ctrl && ev.key.toLowerCase() === 'y') { ev.preventDefault(); return this.accion('rehacer'); }
    if (!s) return;
    if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); return this.accionEl('borrar'); }
    if (ctrl && ev.key.toLowerCase() === 'd') { ev.preventDefault(); return this.accionEl('duplicar'); }
    var paso = ev.shiftKey ? 10 : 1, mov = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, -paso], ArrowDown: [0, paso] }[ev.key];
    if (mov && !s.bloq) { ev.preventDefault(); this.memo(); s.x += mov[0] / this.k; s.y += mov[1] / this.k; this.cambio(); }
  };

  // ---------------------------------------------------------------- acciones
  Editor.prototype.agregar = function (e) {
    this.memo();
    this.doc.els.push(e);
    this.sel = e.id;
    this.cambio();
    this.mostrarPanel();
  };
  Editor.prototype.accion = function (a, ev) {
    var E = this, d = E.doc;
    if (a === 'texto') return E.agregar(nuevoTexto(d));
    if (a === 'imagen') return elegirArchivo('image/*', function (f) {
      leerFoto(f, 1600, function (src, w, h) { E.agregar(nuevaImagen(d, src, w, h)); });
    });
    if (a === 'formas') return E.menu(ev, [
      ['▭ Rectángulo', function () { E.agregar(nuevaForma(d, 'rect')); }],
      ['▢ Rectángulo redondeado', function () { E.agregar(nuevaForma(d, 'rect', { radio: px(d, 0.04) })); }],
      ['⬭ Banda / etiqueta', function () { E.agregar(nuevaForma(d, 'banda', { w: d.w * 0.6 })); }],
      ['● Círculo', function () { E.agregar(nuevaForma(d, 'elipse')); }],
      ['✸ Estallido de oferta', function () { E.agregar(nuevaForma(d, 'estallido', { relleno: '#facc15' })); }],
      ['★ Estrella', function () { E.agregar(nuevaForma(d, 'estrella', { relleno: '#facc15' })); }],
      ['▲ Triángulo', function () { E.agregar(nuevaForma(d, 'triangulo')); }],
      ['— Línea', function () { E.agregar(nuevaForma(d, 'rect', { h: px(d, 0.01), w: d.w * 0.6, relleno: '#0f172a' })); }]
    ]);
    if (a === 'fondo') { E.sel = null; E.dibujar(); return E.mostrarPanel(); }
    if (a === 'plantillas') return E.verPlantillas();
    if (a === 'producto') return E.elegirProducto();
    if (a === 'ia') return E.abrirIA();
    if (a === 'deshacer') { if (!E.hist.length) return; E.fut.push(JSON.stringify(d)); E.doc = JSON.parse(E.hist.pop()); E.sel = null; E.ajustarVista(); E.mostrarPanel(); return E.cambio(); }
    if (a === 'rehacer') { if (!E.fut.length) return; E.hist.push(JSON.stringify(d)); E.doc = JSON.parse(E.fut.pop()); E.sel = null; E.ajustarVista(); E.mostrarPanel(); return E.cambio(); }
    if (a === 'vaciar') {
      if (!d.els.length && !(d.fondo && d.fondo.img)) return aviso('La hoja ya está vacía.');
      E.memo(); d.els = []; d.fondo = { color: '#ffffff', color2: '', img: null }; E.sel = null; E.mostrarPanel(); E.cambio();
      return aviso('Hoja en blanco. Si fue sin querer: ↶ Deshacer.');
    }
    if (a === 'guardar') return E.guardar();
    if (a === 'mis') return E.misDisenos();
    if (a === 'png') return E.descargar();
    if (a === 'imprimir') return E.imprimir();
    if (a === 'pantalla') return E.op.pantalla(E);
  };
  Editor.prototype.accionEl = function (a) {
    var E = this, s = E.elSel(), els = E.doc.els;
    if (!s) return;
    var i = els.indexOf(s);
    E.memo();
    if (a === 'borrar') { els.splice(i, 1); E.sel = null; }
    else if (a === 'duplicar') { var c = clon(s); c.id = uid(); c.x += 20 / E.k; c.y += 20 / E.k; els.push(c); E.sel = c.id; }
    else if (a === 'subir' && i < els.length - 1) { els.splice(i, 1); els.splice(i + 1, 0, s); }
    else if (a === 'bajar' && i > 0) { els.splice(i, 1); els.splice(i - 1, 0, s); }
    else if (a === 'frente') { els.splice(i, 1); els.push(s); }
    else if (a === 'fondo') { els.splice(i, 1); els.unshift(s); }
    else if (a === 'bloq') s.bloq = !s.bloq;
    else if (a === 'centrarH') s.x = (E.doc.w - s.w) / 2;
    else if (a === 'centrarV') s.y = (E.doc.h - s.h) / 2;
    else if (a === 'ancho') { s.x = 0; s.w = E.doc.w; }
    E.mostrarPanel();
    E.cambio();
  };
  Editor.prototype.menu = function (ev, items) {
    var m = document.createElement('div');
    m.className = 'est-menu';
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.textContent = it[0];
      b.onclick = function () { m.remove(); it[1](); };
      m.appendChild(b);
    });
    document.body.appendChild(m);
    var r = (ev && ev.currentTarget ? ev.currentTarget : ev.target).getBoundingClientRect();
    m.style.left = Math.min(r.left, window.innerWidth - 240) + 'px';
    m.style.top = (r.bottom + 4) + 'px';
    setTimeout(function () {
      document.addEventListener('pointerdown', function f(e2) { if (!m.contains(e2.target)) { m.remove(); document.removeEventListener('pointerdown', f); } });
    }, 0);
  };
  Editor.prototype.cambiarTam = function (id) {
    var E = this, d = E.doc;
    var t = TAM[E.modo].find(function (x) { return x.id === id; });
    if (id === '_otro') {
      var r = (window.prompt('Medida en centímetros (ancho x alto), por ejemplo 15 x 20.\nO en píxeles agregando px, por ejemplo 1200 x 628 px', '15 x 20') || '').toLowerCase();
      var m = r.match(/([\d.,]+)\s*[x×]\s*([\d.,]+)\s*(px)?/);
      if (!m) { E.selTam.value = d.tam; return; }
      var a = parseFloat(m[1].replace(',', '.')), b = parseFloat(m[2].replace(',', '.'));
      t = m[3] ? { id: '_otro', w: Math.round(a), h: Math.round(b) } : { id: '_otro', w: Math.round(a * 10 * MM), h: Math.round(b * 10 * MM), mm: [a * 10, b * 10] };
      if (t.w < 50 || t.h < 50 || t.w > 8000 || t.h > 8000) { aviso('Esa medida no se puede usar.', 1); E.selTam.value = d.tam; return; }
    }
    E.memo();
    // reacomoda todo en proporción
    var kx = t.w / d.w, ky = t.h / d.h, k = Math.min(kx, ky);
    d.els.forEach(function (e) {
      var cx = (e.x + e.w / 2) * kx, cy = (e.y + e.h / 2) * ky;
      e.w *= k; e.h *= k; if (e.tam) e.tam *= k; if (e.borde) e.borde *= k; if (e.radio) e.radio *= k;
      e.x = cx - e.w / 2; e.y = cy - e.h / 2;
    });
    d.w = t.w; d.h = t.h; d.tam = t.id; d.mm = t.mm || null;
    E.ajustarVista();
    E.cambio();
  };

  // ---------------------------------------------------------------- plantillas
  Editor.prototype.verPlantillas = function () {
    var E = this, lista = PLANTILLAS[E.modo];
    var t = TAM[E.modo].find(function (x) { return x.id === E.doc.tam; }) || { id: E.doc.tam, w: E.doc.w, h: E.doc.h, mm: E.doc.mm };
    var m = E.modal('<h3 style="margin:0 0 4px">🗂️ Elegí una plantilla</h3><p class="est-mut">Todo se puede mover, cambiar o borrar después. La hoja en blanco es la de siempre.</p><div class="est-plant"></div>');
    var g = m.querySelector('.est-plant');
    (E.op.extraPlantillas || []).filter(function (x) { return !x.modo || x.modo === E.modo; }).forEach(function (x) {
      var b = document.createElement('button');
      b.className = 'est-pl';
      b.innerHTML = '<div style="width:150px;height:150px;display:flex;align-items:center;justify-content:center;font-size:54px;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.15)">' + (x.icono || '🏪') + '</div><span>' + esc(x.n) + '</span>';
      b.onclick = function () { m.cerrar(); x.accion(); };
      g.appendChild(b);
    });
    lista.forEach(function (p) {
      var d = p.arma(docVacio(t));
      var c = document.createElement('canvas');
      var k = 150 / Math.max(d.w, d.h);
      c.width = Math.round(d.w * k); c.height = Math.round(d.h * k);
      var x = c.getContext('2d'); x.scale(k, k);
      var pintar = function () { x.setTransform(k, 0, 0, k, 0, 0); dibujarDoc(x, d, pintar); };
      pintar();
      precargarFuentes().then(pintar);
      var b = document.createElement('button');
      b.className = 'est-pl';
      b.appendChild(c);
      var s = document.createElement('span'); s.textContent = p.n; b.appendChild(s);
      b.onclick = function () {
        if (E.doc.els.length && !confirm('La plantilla reemplaza lo que hay en la hoja. ¿Seguir? (Podés volver con ↶ Deshacer)')) return;
        var nuevo = p.arma(docVacio(t)); nuevo.nombre = p.n;
        E.cargar(nuevo); E.cambio(); m.cerrar();
      };
      g.appendChild(b);
    });
  };
  function plata(n) {
    var v = Number(String(n == null ? '' : n).replace(/[^\d.,-]/g, '').replace(/\./g, '').replace(',', '.'));
    if (!isFinite(v) || !String(n).trim()) return '';
    return '$ ' + v.toLocaleString('es-AR', { maximumFractionDigits: 2 });
  }
  Editor.prototype.elegirProducto = function () {
    var E = this, lista = [];
    try { lista = E.op.productos() || []; } catch (e) { }
    if (!lista.length) return aviso('No hay productos cargados.', 1);
    var m = E.modal('<h3 style="margin:0 0 6px">📦 Agregar un producto</h3><p class="est-mut">Se agregan su nombre, su precio y su foto. Después podés moverlos o cambiarlos.</p>' +
      '<input class="est-bus" placeholder="🔎 Buscar producto…" style="width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:9px;padding:9px;font-size:15px;margin:6px 0">' +
      '<div class="est-prods" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px;max-height:55vh;overflow:auto"></div>');
    var g = m.querySelector('.est-prods'), bus = m.querySelector('.est-bus');
    var pintar = function () {
      var q = bus.value.trim().toLowerCase();
      var l = lista.filter(function (p) { return !q || String(p.Nombre || '').toLowerCase().indexOf(q) >= 0 || String(p.Codigo || '').indexOf(q) >= 0; }).slice(0, 120);
      g.innerHTML = l.map(function (p, i) { return '<button class="est-pl" data-i="' + lista.indexOf(p) + '" style="align-items:flex-start;text-align:left"><b style="font-size:13px">' + esc(p.Nombre) + '</b><span class="est-mut">' + esc(plata(p.Precio != null ? p.Precio : p.PrecioUnidad)) + '</span></button>'; }).join('') || '<p class="est-mut">No encontré productos con ese nombre.</p>';
      g.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { m.cerrar(); E.agregarProducto(lista[+b.getAttribute('data-i')]); }; });
    };
    bus.oninput = pintar; pintar(); setTimeout(function () { bus.focus(); }, 50);
  };
  Editor.prototype.agregarProducto = function (p) {
    var E = this, d = E.doc;
    E.memo();
    var nom = nuevoTexto(d, { texto: String(p.Nombre || 'Producto'), y: d.h * 0.62, tam: px(d, 0.065), color: '#0f172a' });
    var pre = plata(p.Precio != null ? p.Precio : p.PrecioUnidad);
    d.els.push(nom);
    if (pre) d.els.push(nuevoTexto(d, { texto: pre, y: d.h * 0.74, tam: px(d, 0.12), color: '#e11d48', fuente: 'Anton', negrita: false }));
    E.sel = nom.id; E.mostrarPanel(); E.cambio();
    if (p.Imagen && E.op.imagenProducto) {
      aviso('Trayendo la foto del producto…');
      Promise.resolve(E.op.imagenProducto(p)).then(function (src) {
        if (!src) return;
        var im = new Image();
        im.onload = function () { var e = nuevaImagen(d, src, im.width, im.height); e.y = d.h * 0.12; e.h = Math.min(e.h, d.h * 0.46); e.w = e.h * im.width / im.height; e.x = (d.w - e.w) / 2; d.els.push(e); E.cambio(); E.mostrarPanel(); };
        im.src = src;
      }).catch(function () { aviso('No se pudo traer la foto. Podés agregarla con 🖼️ Imagen.', 1); });
    }
  };
  // ---------------------------------------------------------------- IA
  function lum(hex) {
    var m = String(hex || '').match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
    if (!m) return 1;
    var c = [m[1], m[2], m[3]].map(function (x) { x = parseInt(x, 16) / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contraste(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function legible(color, fondo) { return contraste(color, fondo) >= 3 ? color : (lum(fondo) > 0.4 ? '#0f172a' : '#ffffff'); }
  var medidor = null;
  function alto(e) { medidor = medidor || document.createElement('canvas').getContext('2d'); medirTexto(medidor, e); return e.h; }

  /** Arma un diseño completo y prolijo a partir de una propuesta de la IA (textos, colores y fotos). */
  // Escena: la foto ocupa todo el fondo (como un aviso de revista) y el texto va sobre bandas de color
  function construirEscena(prop, t, modo, fotos) {
    var d = docVacio(t), c = prop.colores, tx = prop.textos, f = fotos[0], m = Math.min(t.w, t.h), pad = m * 0.06;
    d.nombre = (prop.nombre || 'Diseño con IA') + ' · escena';
    d.fondo = { color: c.fondo || '#111827', color2: '', img: { src: f.src, ajuste: 'cubrir', zoom: 1, px: 0.5, py: 0.5, op: 1, oscuro: 0.18, desenfoque: 0 } };
    var els = [], blanco = '#ffffff';
    var arriba = nuevaForma(d, 'rect', { x: 0, y: 0, w: d.w, h: d.h * 0.27, relleno: c.fondo2 || c.fondo || '#0f172a', op: 0.82 }); els.push(arriba);
    var y = pad * 0.8;
    if (tx.titulo) { var ti = nuevoTexto(d, { texto: tx.titulo, x: pad, y: y, w: d.w - pad * 2, tam: m * (modo === 'cartel' ? 0.12 : 0.1), fuente: prop.fuenteTitulo || 'Anton', negrita: prop.fuenteTitulo === 'Montserrat' || prop.fuenteTitulo === 'Poppins', color: legible(c.texto || blanco, c.fondo2 || c.fondo || '#0f172a'), mayus: prop.estilo === 'impacto' }); els.push(ti); y += alto(ti) + m * 0.01; }
    if (tx.subtitulo) { var su = nuevoTexto(d, { texto: tx.subtitulo, x: pad, y: y, w: d.w - pad * 2, tam: m * 0.04, negrita: false, color: legible(c.texto || blanco, c.fondo2 || c.fondo || '#0f172a') }); els.push(su); y += alto(su); }
    arriba.h = Math.max(d.h * 0.2, y + pad * 0.6);
    var bh = d.h * 0.24, banda = nuevaForma(d, 'rect', { x: 0, y: d.h - bh, w: d.w, h: bh, relleno: c.acento || '#e11d48', op: 0.93 }); els.push(banda);
    var ta = legible(c.textoAcento || blanco, c.acento || '#e11d48'), yb = d.h - bh + pad * 0.5;
    if (tx.producto) { var po = nuevoTexto(d, { texto: tx.producto, x: pad, y: yb, w: d.w * 0.58, tam: m * 0.05, color: ta, alin: 'left' }); els.push(po); yb += alto(po); }
    if (tx.precioAntes) { var pa = nuevoTexto(d, { texto: 'Antes ' + tx.precioAntes.replace(/^antes\s*/i, ''), x: pad, y: yb, w: d.w * 0.58, tam: m * 0.035, negrita: false, color: ta, op: 0.85, alin: 'left' }); els.push(pa); }
    if (tx.precio) { var pr = nuevoTexto(d, { texto: tx.precio, x: d.w * 0.55, y: d.h - bh + pad * 0.3, w: d.w * 0.42, tam: m * 0.13, fuente: 'Anton', negrita: false, color: ta, alin: 'right' }); pr.y = d.h - bh / 2 - alto(pr) / 2; els.push(pr); }
    if (tx.destacado) {
      var lado = m * 0.27, sx = d.w - lado - pad * 0.5, sy = arriba.h + pad * 0.4;
      els.push(nuevaForma(d, 'estallido', { x: sx, y: sy, w: lado, h: lado, relleno: c.acento2 || '#facc15', rot: -10 }));
      var dt = nuevoTexto(d, { texto: tx.destacado, x: sx + lado * 0.1, w: lado * 0.8, tam: lado * (tx.destacado.length <= 4 ? 0.3 : 0.19), fuente: 'Anton', negrita: false, color: '#111827', rot: -10 });
      dt.y = sy + lado / 2 - alto(dt) / 2; els.push(dt);
    }
    if (tx.pie) { var pi = nuevoTexto(d, { texto: tx.pie, x: pad, w: d.w - pad * 2, tam: m * 0.026, negrita: false, color: ta }); pi.y = d.h - pad * 0.45 - alto(pi); els.push(pi); }
    d.els = els; return d;
  }
  // Collage: varias fotos acomodadas (ideal para fotos/videos del local) con el texto en una franja
  function construirCollage(prop, t, modo, fotos) {
    var d = docVacio(t), c = prop.colores, tx = prop.textos, m = Math.min(t.w, t.h), pad = m * 0.05, g = m * 0.015;
    d.nombre = (prop.nombre || 'Diseño con IA') + ' · collage';
    d.fondo = { color: c.fondo || '#ffffff', color2: c.fondo2 || '', img: null };
    var els = [], colTxt = legible(c.texto || '#0f172a', c.fondo || '#ffffff'), y = pad;
    if (prop.emoji) { var em = nuevoTexto(d, { texto: prop.emoji, x: pad, y: y, w: d.w - pad * 2, tam: m * 0.08, negrita: false }); els.push(em); y += alto(em); }
    if (tx.titulo) { var ti = nuevoTexto(d, { texto: tx.titulo, x: pad, y: y, w: d.w - pad * 2, tam: m * 0.095, fuente: prop.fuenteTitulo || 'Montserrat', color: colTxt, mayus: prop.estilo === 'impacto' }); els.push(ti); y += alto(ti) + g; }
    var bh = (tx.precio || tx.producto) ? d.h * 0.2 : d.h * 0.1, areaH = d.h - y - bh - pad, areaW = d.w - pad * 2, F = fotos.slice(0, 3);
    var cajas = F.length === 2 ? [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]] : [[0, 0, 0.6, 1], [0.6, 0, 0.4, 0.5], [0.6, 0.5, 0.4, 0.5]];
    F.forEach(function (f, i) {
      var b = cajas[i]; if (!b) return; var bx = pad + b[0] * areaW + g / 2, by = y + b[1] * areaH + g / 2, bw = b[2] * areaW - g, bhh = b[3] * areaH - g;
      var k = Math.max(bw / f.w, bhh / f.h), w = f.w * k, h = f.h * k;   // cubre la caja (recorte suave: se centra)
      var im = nuevaImagen(d, f.src, f.w, f.h, { w: w, h: h, radio: m * 0.02, borde: m * 0.006, colorBorde: '#ffffff', sombra: true });
      im.x = bx + (bw - w) / 2; im.y = by + (bhh - h) / 2;
      if (w > bw * 1.02 || h > bhh * 1.02) { var kk = Math.min(bw / f.w, bhh / f.h); im.w = f.w * kk; im.h = f.h * kk; im.x = bx + (bw - im.w) / 2; im.y = by + (bhh - im.h) / 2; }
      els.push(im);
    });
    var banda = nuevaForma(d, 'rect', { x: 0, y: d.h - bh, w: d.w, h: bh, relleno: c.acento || '#e11d48' }); els.push(banda);
    var ta = legible(c.textoAcento || '#ffffff', c.acento || '#e11d48');
    if (tx.producto) { var po = nuevoTexto(d, { texto: tx.producto, x: pad, y: d.h - bh + pad * 0.4, w: d.w * 0.55, tam: m * 0.045, color: ta, alin: 'left' }); els.push(po); }
    if (tx.precio) { var pr = nuevoTexto(d, { texto: tx.precio, x: d.w * 0.5, w: d.w * 0.5 - pad, tam: m * 0.12, fuente: 'Anton', negrita: false, color: ta, alin: 'right' }); pr.y = d.h - bh / 2 - alto(pr) / 2; els.push(pr); }
    if (tx.destacado) { var lado = m * 0.24, sx = d.w - lado - pad * 0.3, sy = y - lado * 0.2; els.push(nuevaForma(d, 'estallido', { x: sx, y: sy, w: lado, h: lado, relleno: c.acento2 || '#facc15', rot: 8 })); var dt = nuevoTexto(d, { texto: tx.destacado, x: sx + lado * 0.1, w: lado * 0.8, tam: lado * (tx.destacado.length <= 4 ? 0.3 : 0.19), fuente: 'Anton', negrita: false, color: '#111827', rot: 8 }); dt.y = sy + lado / 2 - alto(dt) / 2; els.push(dt); }
    if (tx.pie) { var pi = nuevoTexto(d, { texto: tx.pie, x: pad, w: d.w - pad * 2, tam: m * 0.025, negrita: false, color: ta }); pi.y = d.h - pad * 0.35 - alto(pi); els.push(pi); }
    d.els = els; return d;
  }
  // Escena lateral: foto de fondo y un panel de color al costado con todo el texto
  function construirLado(prop, t, modo, fotos) {
    var d = docVacio(t), c = prop.colores, tx = prop.textos, f = fotos[0], m = Math.min(t.w, t.h), pad = m * 0.05;
    d.nombre = (prop.nombre || 'Diseño con IA') + ' · panel';
    d.fondo = { color: c.fondo || '#111827', color2: '', img: { src: f.src, ajuste: 'cubrir', zoom: 1, px: 0.7, py: 0.5, op: 1, oscuro: 0, desenfoque: 0 } };
    var pw = d.w * 0.46, panel = nuevaForma(d, 'rect', { x: 0, y: 0, w: pw, h: d.h, relleno: c.acento || '#e11d48', op: 0.92 }), els = [panel];
    var col = legible(c.textoAcento || '#ffffff', c.acento || '#e11d48'), w = pw - pad * 2, y = pad;
    var T = function (o) { var e = nuevoTexto(d, Object.assign({ x: pad, w: w, color: col, alin: 'left' }, o)); e.y = y; y += alto(e) + m * 0.02; els.push(e); return e; };
    if (prop.emoji) T({ texto: prop.emoji, tam: m * 0.08, negrita: false });
    if (tx.titulo) T({ texto: tx.titulo, tam: m * 0.085, fuente: prop.fuenteTitulo || 'Anton', negrita: prop.fuenteTitulo === 'Montserrat' || prop.fuenteTitulo === 'Poppins', mayus: prop.estilo === 'impacto' });
    if (tx.subtitulo) T({ texto: tx.subtitulo, tam: m * 0.036, negrita: false });
    if (tx.destacado) T({ texto: tx.destacado, tam: m * 0.09, fuente: 'Anton', negrita: false, fondo: c.acento2 || '#facc15', color: '#111827' });
    var yb = d.h - pad, ab = [];
    if (tx.pie) { var pi = nuevoTexto(d, { texto: tx.pie, x: pad, w: w, tam: m * 0.024, negrita: false, color: col, alin: 'left' }); yb -= alto(pi); pi.y = yb; ab.push(pi); yb -= m * 0.02; }
    if (tx.precio) { var pr = nuevoTexto(d, { texto: tx.precio, x: pad, w: w, tam: m * 0.11, fuente: 'Anton', negrita: false, color: col, alin: 'left' }); yb -= alto(pr); pr.y = yb; ab.push(pr); }
    if (tx.precioAntes) { var pa = nuevoTexto(d, { texto: 'Antes ' + tx.precioAntes.replace(/^antes\s*/i, ''), x: pad, w: w, tam: m * 0.032, negrita: false, color: col, op: 0.85, alin: 'left' }); yb -= alto(pa); pa.y = yb; ab.push(pa); }
    if (tx.producto) { var po = nuevoTexto(d, { texto: tx.producto, x: pad, w: w, tam: m * 0.045, color: col, alin: 'left' }); yb -= alto(po) + m * 0.01; po.y = yb; ab.push(po); }
    d.els = els.concat(ab); return d;
  }
  function construirIA(prop, t, modo, fotos, idx) {
    fotos = fotos || [];
    var lay = prop.layout || ['clasico', 'escena', 'collage'][(idx || 0) % 3];
    if (lay === 'collage' && fotos.length < 2) lay = fotos.length ? 'lado' : 'clasico';
    if (lay === 'lado' && fotos.length) { try { return construirLado(prop, t, modo, fotos); } catch (e) { } }
    if (lay === 'escena' && fotos.length) { try { return construirEscena(prop, t, modo, fotos); } catch (e) { } }
    if (lay === 'collage') { try { return construirCollage(prop, t, modo, fotos); } catch (e) { } }
    return construirClasico(prop, t, modo, fotos);
  }
  function construirClasico(prop, t, modo, fotos) {
    var d = docVacio(t), c = prop.colores, tx = prop.textos;
    d.nombre = prop.nombre || 'Diseño con IA';
    d.fondo = { color: c.fondo, color2: c.fondo2 || '', img: prop.fondoImg ? { src: prop.fondoImg, ajuste: 'cubrir', zoom: 1, px: 0.5, py: 0.5, op: 1, oscuro: lum(c.fondo) > 0.4 ? 0 : 0.25, desenfoque: 0 } : null };
    var base = c.fondo2 ? c.fondo2 : c.fondo;
    var colTxt = prop.fondoImg ? (lum(c.fondo) > 0.4 ? '#0f172a' : '#ffffff') : legible(c.texto, c.fondo);
    var colAcento = prop.fondoImg ? c.acento : (contraste(c.acento, base) >= 2 ? c.acento : colTxt);
    var m = Math.min(d.w, d.h), pad = m * 0.06, ancho = d.w - pad * 2, hoja = d.w > d.h * 1.25;
    var foto = fotos && fotos[0];
    var els = [], grande = modo === 'cartel' && tx.destacado && tx.destacado.length <= 6;
    var T2 = function (o) { var e = nuevoTexto(d, Object.assign({ x: pad, w: ancho, color: colTxt, sombra: !!prop.fondoImg }, o)); els.push(e); return e; };
    if (hoja) { ancho = d.w * (foto ? 0.52 : 0.88) - pad; }
    var y = pad;
    if (grande) {
      var banda = nuevaForma(d, 'rect', { x: 0, y: 0, w: d.w, h: d.h * 0.42, relleno: c.acento });
      els.push(banda);
      var dz = T2({ texto: tx.destacado, y: d.h * 0.03, tam: m * 0.3, fuente: prop.fuenteTitulo, negrita: prop.fuenteTitulo === 'Montserrat' || prop.fuenteTitulo === 'Poppins', color: legible(c.textoAcento, c.acento), sombra: false });
      if (tx.titulo) { var tt = T2({ texto: tx.titulo, y: d.h * 0.03 + alto(dz), tam: m * 0.06, color: legible(c.textoAcento, c.acento), fuente: 'Montserrat', sombra: false }); }
      y = d.h * 0.42 + pad;
    } else {
      var esquina = tx.destacado && !hoja && foto, lado0 = m * 0.3;
      if (esquina) { ancho = d.w - pad * 2 - lado0 * 0.85; }
      if (prop.emoji) { var em = T2({ texto: prop.emoji, y: y, tam: m * 0.11, negrita: false, sombra: false }); y += alto(em) + m * 0.01; }
      if (tx.titulo) { var ti = T2({ texto: tx.titulo, y: y, tam: m * (modo === 'cartel' ? 0.13 : 0.11), fuente: prop.fuenteTitulo, negrita: prop.fuenteTitulo === 'Montserrat' || prop.fuenteTitulo === 'Poppins', mayus: prop.estilo === 'impacto', alin: hoja ? 'left' : 'center' }); y += alto(ti) + m * 0.015; }
      if (tx.subtitulo) { var su = T2({ texto: tx.subtitulo, y: y, tam: m * 0.042, negrita: false, alin: hoja ? 'left' : 'center' }); y += alto(su) + m * 0.03; }
      if (tx.destacado) {
        var lado = m * 0.3;
        var sx = hoja ? d.w - pad - lado : d.w - lado - pad * 0.4, sy = hoja ? pad : pad * 0.4;
        if (!hoja && !foto) { sx = (d.w - lado) / 2; sy = y; y += lado + m * 0.02; }
        els.push(nuevaForma(d, 'estallido', { x: sx, y: sy, w: lado, h: lado, relleno: c.acento, rot: -8 }));
        var dt = nuevoTexto(d, { texto: tx.destacado, x: sx + lado * 0.1, w: lado * 0.8, tam: lado * (tx.destacado.length <= 4 ? 0.3 : 0.2), fuente: 'Anton', negrita: false, color: legible(c.textoAcento, c.acento), rot: -8 });
        dt.y = sy + lado / 2 - alto(dt) / 2; els.push(dt);
      }
    }
    // pie (abajo de todo)
    var pie = null, yPie = d.h - pad;
    if (tx.pie) { pie = nuevoTexto(d, { texto: tx.pie, x: pad, w: d.w - pad * 2, tam: m * 0.03, color: colTxt, negrita: false, sombra: !!prop.fondoImg }); yPie = d.h - pad * 0.7 - alto(pie); pie.y = yPie; }
    // precio y producto (abajo, sobre el pie)
    var yb = yPie - m * 0.02, abajo = [];
    if (tx.precio) { var pr = nuevoTexto(d, { texto: tx.precio, x: pad, w: hoja ? ancho : d.w - pad * 2, tam: m * (modo === 'cartel' ? 0.2 : 0.14), fuente: 'Anton', negrita: false, color: colAcento, sombra: !!prop.fondoImg, alin: hoja ? 'left' : 'center' }); yb -= alto(pr); pr.y = yb; abajo.push(pr); }
    if (tx.precioAntes) {
      var pa = nuevoTexto(d, { texto: 'Antes ' + tx.precioAntes.replace(/^antes\s*/i, ''), x: pad, w: hoja ? ancho : d.w - pad * 2, tam: m * 0.045, negrita: false, color: colTxt, op: 0.75, alin: hoja ? 'left' : 'center' });
      yb -= alto(pa) + m * 0.005; pa.y = yb; abajo.push(pa);
    }
    if (tx.producto) { var po = nuevoTexto(d, { texto: tx.producto, x: pad, w: hoja ? ancho : d.w - pad * 2, tam: m * 0.06, color: colTxt, sombra: !!prop.fondoImg, alin: hoja ? 'left' : 'center' }); yb -= alto(po) + m * 0.01; po.y = yb; abajo.push(po); }
    // foto del producto en el espacio libre del medio (o a la derecha si la hoja es apaisada)
    if (foto) {
      var fx, fy, fw, fh, k;
      if (hoja) { fw = d.w * 0.4; fh = d.h - pad * 2; fx = d.w - pad - fw; fy = pad; }
      else { fx = pad; fw = d.w - pad * 2; fy = y; fh = Math.max(m * 0.15, yb - y - m * 0.03); }
      k = Math.min(fw / foto.w, fh / foto.h);
      var fe = nuevaImagen(d, foto.src, foto.w, foto.h, { w: foto.w * k, h: foto.h * k, radio: m * 0.02, sombra: true });
      fe.x = fx + (fw - fe.w) / 2; fe.y = fy + (fh - fe.h) / 2;
      els.push(fe);
    }
    d.els = els.concat(abajo.reverse()).concat(pie ? [pie] : []);
    // si algo se pisa por falta de lugar, se achica todo un poco
    var arriba = y, fin = abajo.length ? Math.min.apply(null, abajo.map(function (e) { return e.y; })) : yPie;
    if (!foto && !grande && arriba > fin) {
      var f = Math.max(0.6, fin / arriba);
      d.els.forEach(function (e) { if (e.tipo === 'texto' && e.y < fin) { e.tam *= f; e.y *= f; } });
    }
    return d;
  }

  Editor.prototype.abrirIA = function (inicial) {
    var E = this, ia = E.op.ia, d = E.doc;
    var t = TAM[E.modo].find(function (x) { return x.id === d.tam; }) || { id: d.tam, w: d.w, h: d.h, mm: d.mm };
    E._iaFotos = E._iaFotos || [];
    if (window.__mmIAFotos) { E._iaFotos = window.__mmIAFotos.slice(0, 3); window.__mmIAFotos = null; }
    var ideas = E.modo === 'cartel'
      ? ['2x1 en gaseosas de 2,25 L todo el fin de semana', 'Llevando 2 kilos de asado te regalamos el carbón', 'Liquidación de verano: hasta 50% off', '3x2 en fideos secos', 'Precio especial: yerba 1 kg a $ 4.500']
      : ['Promo del Día del Padre con 20% off en regalos', 'Llegó mercadería nueva, ¡vení a verla!', 'Envío gratis a todo el barrio en compras desde $ 30.000', 'Combo desayuno: café + 2 medialunas a $ 3.000', 'Feriado: abrimos de 9 a 13'];
    var m = E.modal('<h3 style="margin:0 0 2px">🤖 Crear con IA</h3>' +
      '<div class="est-iat"><button data-tab="dis" class="on">✨ Diseño completo</button><button data-tab="img">🖼️ Solo una imagen</button><button data-tab="ord">📌 Orden fija</button></div>' +
      '<div data-p="dis">' +
      '<div class="est-que"><span>Quiero crear:</span><button class="on" data-que="pub">🖼️ Publicación / flyer</button><button data-que="vid">🎬 Video</button></div>' +
      '<div class="est-sub" style="margin-top:4px">1️⃣ <b>¿Qué querés hacer?</b></div>' +
      '<textarea class="est-ta" data-q rows="3" placeholder="Contá qué querés comunicar: producto, precio, promo, fechas, para quién… Ej: 2x1 en helados de 1 kg este sábado y domingo"></textarea>' +
      '<div class="est-chips">' + ideas.map(function (x) { return '<button data-idea>' + esc(x) + '</button>'; }).join('') + '</div>' +
      '<div class="est-ref"><div class="est-sub">2️⃣ 🎯 <b>Inspiración</b> <span class="est-mut">un diseño o video que te guste (foto, video o link de redes): la IA toma la idea</span></div>' +
      '<div class="est-fotos" data-refs></div>' +
      '<div class="est-row"><button class="est-b" data-refadd>📎 Imagen o video de referencia</button><input class="est-in" data-link inputmode="url" placeholder="🔗 Pegá un link de Instagram, Facebook, TikTok, web…"><button class="est-b" data-linkok>Ver link</button></div></div>' +
      '<div class="est-mat"><div class="est-sub">3️⃣ 📸 <b>Tus fotos y videos reales</b> <span class="est-mut">lo que va en el diseño (productos, góndolas, el local): la IA los pone en escena</span></div>' +
      '<div class="est-fotos" data-fotos></div></div>' +
      '<details class="est-apr"><summary>🧠 Lo que la IA aprendió de vos <b data-nap>…</b></summary><p class="est-mut" style="margin:4px 0">Cada referencia que compartís y cada diseño que elegís queda acá. La IA lo usa en los próximos pedidos. Destildá lo que no quieras que tome.</p><div data-apr></div></details>' +
      '<details class="est-base"><summary>📝 Indicación base para la IA <span class="est-mut">(ya viene lista; podés cambiarla)</span></summary><textarea class="est-ta" data-base rows="6"></textarea><div class="est-row"><button class="est-b" data-gbase>💾 Guardar indicación</button><button class="est-b" data-rbase>↺ Volver a la original</button></div></details>' +
      '<label class="est-chk"><input type="checkbox" data-fondo> 🎨 Crear también fondos con IA (tarda un poco más)</label>' +
      '<button class="est-b est-ia" data-go style="width:100%;padding:12px;font-size:16px">✨ Crear 3 propuestas</button>' +
      '<div data-res></div></div>' +
      '<div data-p="img" style="display:none"><textarea class="est-ta" data-qi rows="3" placeholder="Describí la imagen. Ej: canasta navideña con pan dulce, sidra y turrones sobre mesa de madera, luz cálida"></textarea>' +
      '<button class="est-b est-ia" data-goi style="width:100%;padding:12px;font-size:16px;margin-top:6px">🖼️ Crear imagen</button><div data-resi></div></div>' +
      '<div data-p="ord" style="display:none"><p class="est-mut">Lo que escribas acá la IA lo tiene en cuenta <b>siempre</b>, en cada pedido. Por ejemplo: «Somos Supermercado Don José. Usá verde y amarillo. Tono cercano. Siempre poner: Av. San Martín 123 · WhatsApp 3751-123456».</p>' +
      '<label class="est-f"><span>Para flyers y carteles</span><textarea class="est-ta" data-orden rows="4"></textarea></label>' +
      '<label class="est-f"><span>Para videos</span><textarea class="est-ta" data-ordenv rows="3"></textarea></label>' +
      '<button class="est-b est-p" data-gord style="width:100%">💾 Guardar orden fija</button></div>');
    m.querySelectorAll('[data-tab]').forEach(function (b) {
      b.onclick = function () {
        m.querySelectorAll('[data-tab]').forEach(function (x) { x.classList.toggle('on', x === b); });
        m.querySelectorAll('[data-p]').forEach(function (p) { p.style.display = p.getAttribute('data-p') === b.getAttribute('data-tab') ? '' : 'none'; });
      };
    });
    var q = m.querySelector('[data-q]');
    m.querySelectorAll('[data-idea]').forEach(function (b) { b.onclick = function () { q.value = b.textContent; q.focus(); }; });
    // fotos adjuntas
    var fotosBox = m.querySelector('[data-fotos]');
    var pintarFotos = function () {
      fotosBox.innerHTML = E._iaFotos.map(function (f, i) { return '<div class="f" style="background-image:url(' + f.src + ')"><b data-q="' + i + '">✕</b></div>'; }).join('') +
        (E._iaFotos.length < 3 ? '<button class="est-b" data-add>📎 Adjuntar ' + (E._iaFotos.length ? 'más' : 'fotos o un video') + '</button>' : '');
      fotosBox.querySelectorAll('[data-q]').forEach(function (x) { x.onclick = function () { E._iaFotos.splice(+x.getAttribute('data-q'), 1); pintarFotos(); }; });
      var add = fotosBox.querySelector('[data-add]');
      if (add) add.onclick = function () {
        var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*,video/*'; i.multiple = true;
        i.onchange = function () {
          [].slice.call(i.files || [], 0, 3).forEach(function (f) {
            E._iaArch = (E._iaArch || []).concat([f]).slice(-8);
            if (/^video\//.test(f.type)) {
              fotosBox.insertAdjacentHTML('beforeend', '<span class="est-mut" data-cuad>🎞️ Tomando las mejores escenas del video…</span>');
              cuadrosVideo(f, Math.max(1, 3 - E._iaFotos.length), 1600).then(function (L) { L.forEach(function (x) { if (E._iaFotos.length < 3) E._iaFotos.push(x); }); pintarFotos(); if (!L.length) aviso('No se pudo leer ese video. Probá con otro formato (MP4).', 1); });
            } else if (E._iaFotos.length < 3) leerFoto(f, 1600, function (src, w, h) { if (E._iaFotos.length < 3) E._iaFotos.push({ src: src, w: w, h: h }); pintarFotos(); });
          });
        };
        i.click();
      };
    };
    pintarFotos();
    // ---- ¿qué querés crear? Publicación o video (el video sigue en el editor de video con lo mismo)
    m.querySelectorAll('[data-que]').forEach(function (b) {
      b.onclick = function () {
        if (b.getAttribute('data-que') !== 'vid') return;
        if (!E.op.aVideo) return aviso('Para videos andá a Marketing → Videos → 🤖 Armar con IA.');
        var x = { texto: (m.querySelector('[data-q]').value || '').trim(), link: E._iaLink || ((m.querySelector('[data-link]') || {}).value || '').trim(), ref: E._iaRefArch && /^video\//.test(E._iaRefArch.type) ? E._iaRefArch : null, archivos: (E._iaArch || []).slice() };
        if (E._iaRefArch && !x.ref) x.archivos.unshift(E._iaRefArch);
        m.cerrar(); E.op.aVideo(x);
      };
    });
    // ---- indicación base (predeterminada: diseñador de supermercado) ----
    var baseTa = m.querySelector('[data-base]'), kBase = 'mm_ia_base_' + ((typeof S !== 'undefined' && S && S.tc) || 'principal');
    var baseLeer = function () { try { return localStorage.getItem(kBase) || BASE_IA; } catch (x) { return BASE_IA; } };
    baseTa.value = baseLeer();
    m.querySelector('[data-gbase]').onclick = function () { try { localStorage.setItem(kBase, baseTa.value.trim() || BASE_IA); } catch (x) { } aviso('📝 Indicación base guardada ✔'); };
    m.querySelector('[data-rbase]').onclick = function () { baseTa.value = BASE_IA; try { localStorage.removeItem(kBase); } catch (x) { } aviso('Volvió a la indicación original.'); };
    // ---- inspiración: imagen, video o link ----
    E._iaRefs = E._iaRefs || [];
    var refsBox = m.querySelector('[data-refs]');
    var pintarRefs = function () {
      refsBox.innerHTML = E._iaRefs.map(function (f, i) { return '<div class="f" title="' + esc(f.nota || '') + '" style="background-image:url(' + f.src + ')"><b data-qr="' + i + '">✕</b></div>'; }).join('') + (E._iaRefs.length ? '' : '<span class="est-mut">Todavía no agregaste inspiración (es opcional).</span>');
      refsBox.querySelectorAll('[data-qr]').forEach(function (x) { x.onclick = function () { E._iaRefs.splice(+x.getAttribute('data-qr'), 1); pintarRefs(); }; });
    };
    var sumarRef = function (r) { if (E._iaRefs.length >= 2) E._iaRefs.shift(); E._iaRefs.push(r); pintarRefs(); aprender({ tipo: r.tipo, nota: r.nota, url: r.url || '', img: r.src }); };
    pintarRefs();
    m.querySelector('[data-refadd]').onclick = function () {
      var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*,video/*';
      i.onchange = function () {
        var f = i.files && i.files[0]; if (!f) return;
        E._iaRefArch = f;
        if (/^video\//.test(f.type)) { refsBox.insertAdjacentHTML('beforeend', '<span class="est-mut">🎞️ Mirando el video…</span>'); cuadrosVideo(f, 1, 1200).then(function (L) { if (L[0]) sumarRef({ src: L[0].src, w: L[0].w, h: L[0].h, tipo: 'video', nota: 'Video de referencia: ' + f.name }); else { pintarRefs(); aviso('No se pudo leer ese video.', 1); } }); }
        else leerFoto(f, 1200, function (src, w, h) { sumarRef({ src: src, w: w, h: h, tipo: 'imagen', nota: 'Diseño de referencia: ' + f.name }); });
      };
      i.click();
    };
    var linkIn = m.querySelector('[data-link]');
    m.querySelector('[data-linkok]').onclick = function () {
      var u = linkIn.value.trim(), b = this; if (!/^https?:\/\/|^www\./i.test(u)) { linkIn.focus(); return aviso('Pegá un link que empiece con https://', 1); }
      b.disabled = true; b.textContent = 'Mirando…';
      E._iaLink = u;
      api('mkLinkLeer', S.token, u).then(function (r) {
        if (!r.img) { aviso(r.titulo ? 'Ese link no deja ver su imagen. Guardé la idea en texto: «' + r.titulo + '».' : 'Ese link no deja ver su contenido (pasa en algunas cuentas privadas). Probá con una captura de pantalla.', 1); if (r.titulo || r.desc) aprender({ tipo: 'link', nota: 'Link: ' + (r.titulo || '') + (r.desc ? ' — ' + r.desc : ''), url: u, img: '' }); return; }
        var im = new Image(); im.onload = function () { sumarRef({ src: r.img, w: im.width, h: im.height, tipo: 'link', url: u, nota: 'Link' + (r.sitio ? ' de ' + r.sitio : '') + ': ' + (r.titulo || u) + (r.desc ? ' — ' + r.desc.slice(0, 160) : '') }); linkIn.value = ''; }; im.src = r.img;
      }).catch(function (e) { aviso(e.message || 'No se pudo abrir el link.', 1); }).then(function () { b.disabled = false; b.textContent = 'Ver link'; });
    };
    // ---- lo aprendido (se guarda en el servidor de la tienda) ----
    var aprBox = m.querySelector('[data-apr]'), napB = m.querySelector('[data-nap]');
    var APR = E._apr || [];
    var pintarApr = function () {
      napB.textContent = '(' + APR.filter(function (a) { return a.usar; }).length + ')';
      aprBox.innerHTML = APR.length ? APR.map(function (a, i) {
        return '<div class="est-apri"><label><input type="checkbox" data-au="' + i + '"' + (a.usar ? ' checked' : '') + '></label>' + (a.img ? '<img src="' + a.img + '">' : '<span class="est-apric">' + (a.tipo === 'eleccion' ? '⭐' : '🔗') + '</span>') + '<input class="est-in" data-an="' + i + '" value="' + esc(a.nota || '') + '"><button class="est-b" data-ab="' + i + '" title="Olvidar">🗑️</button></div>';
      }).join('') : '<p class="est-mut">Todavía no aprendió nada. Compartí una inspiración o elegí un diseño.</p>';
      aprBox.querySelectorAll('[data-au]').forEach(function (x) { x.onchange = function () { var a = APR[+x.getAttribute('data-au')]; a.usar = x.checked; api('mkRefGuardar', S.token, { id: a.id, usar: a.usar, nota: a.nota }).catch(function () { }); pintarApr(); }; });
      aprBox.querySelectorAll('[data-an]').forEach(function (x) { x.onchange = function () { var a = APR[+x.getAttribute('data-an')]; a.nota = x.value.slice(0, 300); api('mkRefGuardar', S.token, { id: a.id, usar: a.usar, nota: a.nota }).catch(function () { }); }; });
      aprBox.querySelectorAll('[data-ab]').forEach(function (x) { x.onclick = function () { var a = APR[+x.getAttribute('data-ab')]; APR.splice(+x.getAttribute('data-ab'), 1); E._apr = APR; pintarApr(); api('mkRefBorrar', S.token, a.id).catch(function () { }); }; });
    };
    var aprender = function (o) {
      (o.img ? achicar(o.img, 320) : Promise.resolve('')).then(function (mini) {
        return api('mkRefGuardar', S.token, { tipo: o.tipo, nota: String(o.nota || '').slice(0, 300), url: o.url || '', img: mini, usar: true });
      }).then(function (r) { if (r && r.ref) { if (o.tipo !== 'eleccion') { E._aprNuevos = E._aprNuevos || {}; E._aprNuevos[r.ref.id] = 1; } APR.unshift(r.ref); E._apr = APR; pintarApr(); } }).catch(function () { });
    };
    E._aprender = aprender;
    pintarApr();
    if (typeof api === 'function' && typeof S !== 'undefined' && S && S.token) api('mkRefLista', S.token).then(function (L) { APR = L || []; E._apr = APR; pintarApr(); }).catch(function () { napB.textContent = ''; });
    // orden fija
    var ord = m.querySelector('[data-orden]'), ordv = m.querySelector('[data-ordenv]');
    ia.orden().then(function (r) { ord.value = r.orden || ''; ordv.value = r.ordenVideo || ''; }).catch(function () { });
    m.querySelector('[data-gord]').onclick = function () {
      ia.guardarOrden(ord.value, ordv.value).then(function () { aviso('📌 Orden fija guardada ✔'); }).catch(function (e) { aviso(e.message, 1); });
    };
    // diseño completo
    var res = m.querySelector('[data-res]');
    m.querySelector('[data-go]').onclick = function () {
      var b = this;
      if (!q.value.trim() && !E._iaFotos.length) { q.focus(); return aviso('Contá qué querés que diga.', 1); }
      b.disabled = true;
      var fondoIA = m.querySelector('[data-fondo]').checked;
      res.innerHTML = '<div class="est-cargando"><b>🤖</b>Pensando 3 propuestas' + (fondoIA ? ' y pintando los fondos (hasta 40 segundos)…' : '…') + '</div>';
      var mat = E._iaFotos.slice(0, 3), refs = (E._iaRefs || []).slice(0, 2);
      var aprUsar = (E._apr || []).filter(function (a) { return a.usar; });
      var aprImgs = aprUsar.filter(function (a) { return a.img && !(E._aprNuevos || {})[a.id]; }).slice(0, Math.max(0, 4 - mat.length - refs.length));
      var notas = aprUsar.map(function (a) { return '- ' + a.nota; }).filter(function (x) { return x.length > 3; }).slice(0, 12);
      var base = (m.querySelector('[data-base]').value || BASE_IA).trim();
      var roles = [];
      if (mat.length) roles.push('Imágenes 1 a ' + mat.length + ': MATERIAL del comercio (fotos/escenas de video). Usalas como foto principal del diseño.');
      if (refs.length + aprImgs.length) roles.push('Imágenes ' + (mat.length + 1) + ' a ' + (mat.length + refs.length + aprImgs.length) + ': REFERENCIAS DE ESTILO. No son productos: tomá de ellas la idea, la composición, los colores, las tipografías y el tono, y hacé 3 propuestas distintas inspiradas en eso.');
      var pedidoTxt = base + '\n\nLO QUE QUIERO HOY: ' + (q.value.trim() || 'Una publicación atractiva con el material que adjunto.') +
        (roles.length ? '\n\n' + roles.join('\n') : '') +
        (notas.length ? '\n\nLO QUE YA APRENDISTE DE MIS GUSTOS (tenelo en cuenta):\n' + notas.join('\n') : '') +
        '\n\nHacé 3 propuestas bien distintas entre sí.';
      var lista = mat.map(function (f) { return f.src; }).concat(refs.map(function (f) { return f.src; }), aprImgs.map(function (a) { return a.img; }));
      Promise.all(lista.map(function (src) { return achicar(src, 768); })).then(function (imgs) {
        imgs = imgs.filter(Boolean);
        var cuerpo = function (ped, im) { return { pedido: ped, modo: E.modo, fondoIA: fondoIA, imagenes: im, tam: { w: d.w, h: d.h } }; };
        var JSONSOLO = '\n\nIMPORTANTE: respondé únicamente con el JSON pedido, sin ningún texto antes ni después.';
        var corto = (q.value.trim() || 'Una publicación atractiva con el material que adjunto.') + (roles.length ? '\n' + roles.join('\n') : '') + JSONSOLO;
        var esJson = function (e) { return /JSON|position|Unexpected|token/i.test(String(e && e.message || e)); };
        // 1) pedido completo · 2) si la IA contestó mal (texto de más), otra vez pidiendo solo JSON · 3) pedido corto y menos imágenes
        return ia.diseno(cuerpo(pedidoTxt, imgs))
          .catch(function (e) { if (!esJson(e) && imgs.length <= 3) throw e; res.innerHTML = '<div class="est-cargando"><b>🎨</b>Ajustando la respuesta de la IA…</div>'; return ia.diseno(cuerpo(pedidoTxt + JSONSOLO, imgs.slice(0, 3))); })
          .catch(function (e) { if (!esJson(e)) throw e; return ia.diseno(cuerpo(corto, imgs.slice(0, Math.min(3, mat.length + 1)))); })
          .catch(function (e) { if (!esJson(e)) throw e; return ia.diseno(cuerpo((q.value.trim() || 'Publicación de oferta para un supermercado') + JSONSOLO, imgs.slice(0, mat.length ? mat.length : 0).slice(0, 2))); })
          .catch(function (e) { if (esJson(e)) throw new Error('La IA respondió con un error. Probá de nuevo o escribí el pedido más corto.'); throw e; });
      }).then(function (r) {
        res.innerHTML = (r.consejo ? '<p class="est-mut" style="margin:10px 0 0">💡 ' + esc(r.consejo) + '</p>' : '') + '<div class="est-res"></div>';
        var g = res.querySelector('.est-res');
        r.propuestas.forEach(function (p, pi_) {
          var doc = construirIA(p, t, E.modo, E._iaFotos, pi_);
          var box = document.createElement('div'); box.className = 'r';
          var c = document.createElement('canvas'), k = 240 / Math.max(doc.w, doc.h);
          c.width = Math.round(doc.w * k); c.height = Math.round(doc.h * k);
          var x = c.getContext('2d');
          var pintar = function () { x.setTransform(k, 0, 0, k, 0, 0); dibujarDoc(x, doc, pintar); };
          pintar(); precargarFuentes().then(pintar);
          box.appendChild(c);
          box.insertAdjacentHTML('beforeend', '<b style="font-size:13px">' + esc(p.nombre) + '</b><button class="est-b est-p" style="width:100%">Usar este diseño</button>');
          box.querySelector('button').onclick = function () {
            if (E.doc.els.length && !confirm('Reemplaza lo que hay en la hoja (podés volver con ↶ Deshacer). ¿Seguir?')) return;
            E.cargar(doc); E.cambio(); m.cerrar(); aviso('Listo. Ahora podés mover, cambiar o borrar cualquier cosa.');
            try { if (E._aprender) E._aprender({ tipo: 'eleccion', nota: 'Le gustó: «' + (p.nombre || 'diseño') + '» (' + (['estilo clásico', 'foto de fondo en escena', (E._iaFotos.length > 1 ? 'collage de fotos' : 'foto con panel al costado')][pi_ % 3]) + (p.estilo ? ', ' + p.estilo : '') + (p.colores ? ', colores ' + [p.colores.fondo, p.colores.acento].filter(Boolean).join(' y ') : '') + ')', img: c.toDataURL('image/jpeg', 0.8) }); } catch (x) { }
          };
          g.appendChild(box);
        });
      }).catch(function (e) {
        res.innerHTML = '<p style="color:#be123c">⚠️ ' + esc(e.message || 'No se pudo.') + '</p>';
      }).then(function () { b.disabled = false; });
    };
    // solo imagen
    var resi = m.querySelector('[data-resi]'), qi = m.querySelector('[data-qi]');
    m.querySelector('[data-goi]').onclick = function () {
      var b = this;
      if (!qi.value.trim()) { qi.focus(); return; }
      b.disabled = true;
      resi.innerHTML = '<div class="est-cargando"><b>🎨</b>Pintando la imagen…</div>';
      ia.imagen(qi.value.trim()).then(function (r) {
        resi.innerHTML = '<div class="est-res" style="grid-template-columns:1fr"><div class="r"><img src="' + r.imagen + '"><div class="est-row"><button class="est-b est-p" data-ins>➕ Agregar al diseño</button><button class="est-b" data-fon>🖼️ Usar de fondo</button><button class="est-b" data-baj>⬇️ Descargar</button></div></div></div>';
        resi.querySelector('[data-ins]').onclick = function () { var im = new Image(); im.onload = function () { E.agregar(nuevaImagen(E.doc, r.imagen, im.width, im.height)); m.cerrar(); }; im.src = r.imagen; };
        resi.querySelector('[data-fon]').onclick = function () { E.memo(); E.doc.fondo.img = { src: r.imagen, ajuste: 'cubrir', zoom: 1, px: 0.5, py: 0.5, op: 1, oscuro: 0, desenfoque: 0 }; E.sel = null; E.mostrarPanel(); E.cambio(); m.cerrar(); };
        resi.querySelector('[data-baj]').onclick = function () { var a = document.createElement('a'); a.href = r.imagen; a.download = 'imagen-ia.jpg'; document.body.appendChild(a); a.click(); a.remove(); };
      }).catch(function (e) { resi.innerHTML = '<p style="color:#be123c">⚠️ ' + esc(e.message || 'No se pudo.') + '</p>'; })
        .then(function () { b.disabled = false; });
    };
    if (inicial) q.value = inicial;
    setTimeout(function () { q.focus(); }, 60);
  };
  var BASE_IA = 'Sos un diseñador gráfico profesional de publicidad para supermercados y comercios de barrio. Con las fotos y videos que te paso (góndolas, productos, el local, la gente comprando) armá piezas listas para publicar en redes y en la pantalla del local. ' +
    'Composición limpia y equilibrada, como hecha por una agencia: jerarquía clara (titular corto e impactante, producto, precio bien grande y visible), colores vivos que contrasten y combinen con las fotos, tipografías legibles, un sello o estallido para la oferta, márgenes prolijos y nada amontonado. ' +
    'Poné el producto y la oferta en primer plano. Al pie, el nombre y los datos del comercio. Español de Argentina, tono cercano y entusiasta.';
  // Toma n escenas de un video (al 20%, 50% y 80%), como fotos
  function cuadrosVideo(file, n, max) {
    return new Promise(function (ok) {
      var url = URL.createObjectURL(file), v = document.createElement('video'), out = [], marcas = n <= 1 ? [0.35] : n === 2 ? [0.25, 0.7] : [0.2, 0.5, 0.8], i = 0, listo = false;
      var fin = function () { if (listo) return; listo = true; try { URL.revokeObjectURL(url); } catch (x) { } ok(out); };
      v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
      v.onerror = fin; setTimeout(fin, 20000);
      v.onloadedmetadata = function () { if (!v.duration || !isFinite(v.duration)) { v.currentTime = 0.5; } else v.currentTime = v.duration * marcas[0]; };
      v.onseeked = function () {
        try {
          var k = Math.min(1, (max || 1600) / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas');
          c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
          c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); out.push({ src: c.toDataURL('image/jpeg', 0.86), w: c.width, h: c.height });
        } catch (x) { }
        i++; if (i < marcas.length && v.duration && isFinite(v.duration)) v.currentTime = v.duration * marcas[i]; else fin();
      };
    });
  }
  function achicar(src, max) {
    return new Promise(function (ok) {
      var im = new Image();
      im.onload = function () {
        var k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
        ok(c.toDataURL('image/jpeg', 0.8));
      };
      im.onerror = function () { ok(''); };
      im.src = src;
    });
  }

  Editor.prototype.modal = function (html) {
    var f = document.createElement('div');
    f.className = 'est-modal';
    f.innerHTML = '<div class="est-modal-c"><button class="est-x" title="Cerrar">✕</button>' + html + '</div>';
    document.body.appendChild(f);
    f.cerrar = function () { f.remove(); };
    f.querySelector('.est-x').onclick = f.cerrar;
    f.addEventListener('pointerdown', function (e) { if (e.target === f) f.cerrar(); });
    return f;
  };

  // ---------------------------------------------------------------- panel de propiedades
  function campo(et, html) { return '<label class="est-f"><span>' + et + '</span>' + html + '</label>'; }
  function rango(p, min, max, paso, v) { return '<input type="range" data-p="' + p + '" min="' + min + '" max="' + max + '" step="' + paso + '" value="' + v + '">'; }
  function color(p, v) {
    return '<span class="est-cols"><input type="color" data-p="' + p + '" value="' + (v || '#000000') + '">' +
      COLORES.map(function (c) { return '<i data-c="' + p + '" data-v="' + c + '" style="background:' + c + '"></i>'; }).join('') + '</span>';
  }
  Editor.prototype.mostrarPanel = function () {
    var E = this, s = E.elSel(), P = E.panel, h = '';
    if (!s) {
      var f = E.doc.fondo || {}, fi = f.img || {};
      h += '<h4>🎨 Fondo de la hoja</h4>';
      h += campo('Color', color('f.color', f.color || '#ffffff'));
      h += campo('Degradado hasta', '<label class="est-chk"><input type="checkbox" data-p="f.deg"' + (f.color2 ? ' checked' : '') + '> usar degradado</label>' + (f.color2 ? color('f.color2', f.color2) : ''));
      h += '<div class="est-div"></div><h4>🖼️ Imagen de fondo</h4>';
      if (fi.src) {
        h += campo('Ajuste', '<select data-p="fi.ajuste"><option value="cubrir"' + (fi.ajuste !== 'contener' ? ' selected' : '') + '>Cubrir toda la hoja</option><option value="contener"' + (fi.ajuste === 'contener' ? ' selected' : '') + '>Que se vea entera</option></select>');
        h += campo('Zoom', rango('fi.zoom', 0.3, 3, 0.01, fi.zoom || 1));
        h += campo('Mover a los lados', rango('fi.px', 0, 1, 0.01, fi.px == null ? 0.5 : fi.px));
        h += campo('Mover arriba / abajo', rango('fi.py', 0, 1, 0.01, fi.py == null ? 0.5 : fi.py));
        h += campo('Transparencia', rango('fi.op', 0.05, 1, 0.01, fi.op == null ? 1 : fi.op));
        h += campo('Oscurecer (para que se lea el texto)', rango('fi.oscuro', 0, 0.8, 0.01, fi.oscuro || 0));
        h += campo('Desenfoque', rango('fi.desenfoque', 0, 30, 1, fi.desenfoque || 0));
        h += '<div class="est-row"><button class="est-b" data-x="fondoImg">Cambiar imagen</button><button class="est-b est-r" data-x="fondoQuitar">Quitar imagen</button></div>';
      } else h += '<button class="est-b est-p" data-x="fondoImg">+ Poner una imagen de fondo</button>';
      h += '<div class="est-div"></div><h4>📐 Capas (' + E.doc.els.length + ')</h4><div class="est-capas">';
      for (var i = E.doc.els.length - 1; i >= 0; i--) {
        var e = E.doc.els[i];
        var nom = e.tipo === 'texto' ? '🔤 ' + String(e.texto).split('\n')[0].slice(0, 26) : e.tipo === 'imagen' ? '🖼️ Imagen' : '⬛ ' + ({ rect: 'Rectángulo', banda: 'Banda', elipse: 'Círculo', estallido: 'Estallido', estrella: 'Estrella', triangulo: 'Triángulo' }[e.forma] || 'Forma');
        h += '<div class="est-capa" data-id="' + e.id + '"><span>' + esc(nom) + (e.bloq ? ' 🔒' : '') + '</span><button data-ojo="' + e.id + '" title="Mostrar / ocultar">' + (e.oculto ? '🙈' : '👁️') + '</button></div>';
      }
      h += (E.doc.els.length ? '' : '<p class="est-mut">La hoja está vacía. Agregá texto, imágenes o formas con los botones de arriba, o elegí una plantilla.</p>') + '</div>';
    } else {
      var tit = s.tipo === 'texto' ? '🔤 Texto' : s.tipo === 'imagen' ? '🖼️ Imagen' : '⬛ Forma';
      h += '<h4>' + tit + (s.bloq ? ' · 🔒 bloqueado' : '') + '</h4>';
      if (s.tipo === 'texto') {
        h += campo('Texto', '<textarea data-p="texto" rows="3">' + esc(s.texto) + '</textarea>');
        h += campo('Letra', '<select data-p="fuente">' + FUENTES.map(function (f) { return '<option' + (f === s.fuente ? ' selected' : '') + ' style="font-family:\'' + f + '\'">' + f + '</option>'; }).join('') + '</select>');
        h += campo('Tamaño', rango('tam', 6, Math.round(Math.min(E.doc.w, E.doc.h) * 0.6), 1, Math.round(s.tam)));
        h += '<div class="est-row est-tog">' +
          '<button data-t="negrita" class="' + (s.negrita ? 'on' : '') + '"><b>N</b></button>' +
          '<button data-t="cursiva" class="' + (s.cursiva ? 'on' : '') + '"><i>K</i></button>' +
          '<button data-t="mayus" class="' + (s.mayus ? 'on' : '') + '">AA</button>' +
          '<button data-al="left" class="' + (s.alin === 'left' ? 'on' : '') + '">⬅</button>' +
          '<button data-al="center" class="' + (s.alin === 'center' ? 'on' : '') + '">⬌</button>' +
          '<button data-al="right" class="' + (s.alin === 'right' ? 'on' : '') + '">➡</button>' +
          '<button data-t="sombra" class="' + (s.sombra ? 'on' : '') + '" title="Sombra">☁</button></div>';
        h += campo('Color', color('color', s.color));
        h += campo('Contorno', rango('borde', 0, Math.max(4, Math.round(s.tam * 0.15)), 0.5, s.borde || 0) + color('colorBorde', s.colorBorde));
        h += campo('Fondo detrás del texto', '<label class="est-chk"><input type="checkbox" data-p="usaFondo"' + (s.fondo ? ' checked' : '') + '> poner fondo</label>' + (s.fondo ? color('fondo', s.fondo) : ''));
        h += campo('Espacio entre líneas', rango('interlinea', 0.8, 2, 0.05, s.interlinea));
      } else if (s.tipo === 'forma') {
        h += campo('Relleno', color('relleno', s.relleno || '#000000'));
        h += campo('Borde', rango('borde', 0, Math.round(Math.min(s.w, s.h) / 4), 1, s.borde || 0) + color('colorBorde', s.colorBorde));
        if (s.forma === 'rect' || s.forma === 'banda') h += campo('Esquinas redondeadas', rango('radio', 0, Math.round(Math.min(s.w, s.h) / 2), 1, s.radio || 0));
        if (s.forma === 'estallido') h += campo('Puntas', rango('puntas', 6, 30, 1, s.puntas || 14));
      } else {
        h += '<div class="est-row"><button class="est-b" data-x="cambiarImg">Cambiar imagen</button><button class="est-b" data-t="espejo">⇋ Espejar</button></div>';
        h += campo('Esquinas redondeadas', rango('radio', 0, Math.round(Math.min(s.w, s.h) / 2), 1, s.radio || 0));
        h += campo('Borde', rango('borde', 0, 40, 1, s.borde || 0) + color('colorBorde', s.colorBorde));
        h += '<label class="est-chk"><input type="checkbox" data-p="sombra"' + (s.sombra ? ' checked' : '') + '> Sombra</label>';
        h += '<button class="est-b" data-x="aFondo">Usar como fondo de toda la hoja</button>';
      }
      h += campo('Transparencia', rango('op', 0.05, 1, 0.01, s.op == null ? 1 : s.op));
      h += campo('Girar (°)', rango('rot', 0, 359, 1, s.rot || 0));
      h += '<div class="est-div"></div><div class="est-grid">' +
        '<button data-e="centrarH">⬌ Centrar</button><button data-e="centrarV">⬍ Centrar</button>' +
        '<button data-e="frente">⏫ Al frente</button><button data-e="fondo">⏬ Al fondo</button>' +
        '<button data-e="subir">▲ Subir capa</button><button data-e="bajar">▼ Bajar capa</button>' +
        '<button data-e="duplicar">⧉ Duplicar</button><button data-e="bloq">' + (s.bloq ? '🔓 Desbloquear' : '🔒 Bloquear') + '</button>' +
        '<button data-e="ancho">↔ Todo el ancho</button><button data-e="borrar" class="est-r">🗑️ Borrar</button></div>';
      h += '<button class="est-b" data-x="deseleccionar" style="margin-top:8px;width:100%">← Volver al fondo y las capas</button>';
    }
    P.innerHTML = h;
    E.enlazarPanel();
  };
  Editor.prototype.enlazarPanel = function () {
    var E = this, P = E.panel;
    var obj = function (p) {
      if (p.indexOf('f.') === 0) return [E.doc.fondo, p.slice(2)];
      if (p.indexOf('fi.') === 0) return [E.doc.fondo.img, p.slice(3)];
      return [E.elSel(), p];
    };
    var poner = function (p, v, finRedibujo) {
      var o = obj(p), t = o[0], k = o[1];
      if (!t) return;
      if (k === 'deg') { E.memo(); E.doc.fondo.color2 = v ? '#f97316' : ''; E.mostrarPanel(); return E.cambio(); }
      if (k === 'usaFondo') { E.memo(); t.fondo = v ? '#facc15' : ''; E.mostrarPanel(); return E.cambio(); }
      t[k] = v;
      E.cambio();
      if (finRedibujo) E.mostrarPanel();
    };
    P.querySelectorAll('[data-p]').forEach(function (i) {
      var p = i.getAttribute('data-p');
      var ini = function () { if (!i._m) { E.memo(); i._m = 1; } };
      if (i.type === 'checkbox') i.onchange = function () { E.memo(); poner(p, i.checked); };
      else if (i.type === 'range') { i.onpointerdown = ini; i.oninput = function () { ini(); poner(p, parseFloat(i.value)); }; i.onchange = function () { i._m = 0; }; }
      else if (i.tagName === 'SELECT') i.onchange = function () { E.memo(); poner(p, i.value); };
      else { i.onfocus = ini; i.oninput = function () { ini(); poner(p, i.value); }; i.onblur = function () { i._m = 0; }; }
    });
    P.querySelectorAll('[data-c]').forEach(function (b) {
      b.onclick = function () { E.memo(); poner(b.getAttribute('data-c'), b.getAttribute('data-v'), true); };
    });
    P.querySelectorAll('[data-t]').forEach(function (b) {
      b.onclick = function () { var s = E.elSel(); if (!s) return; E.memo(); var k = b.getAttribute('data-t'); s[k] = !s[k]; E.mostrarPanel(); E.cambio(); };
    });
    P.querySelectorAll('[data-al]').forEach(function (b) {
      b.onclick = function () { var s = E.elSel(); if (!s) return; E.memo(); s.alin = b.getAttribute('data-al'); E.mostrarPanel(); E.cambio(); };
    });
    P.querySelectorAll('[data-e]').forEach(function (b) { b.onclick = function () { E.accionEl(b.getAttribute('data-e')); }; });
    P.querySelectorAll('.est-capa').forEach(function (c) {
      c.onclick = function (ev) {
        var oj = ev.target.getAttribute('data-ojo');
        if (oj) { var e = E.doc.els.find(function (x) { return x.id === oj; }); E.memo(); e.oculto = !e.oculto; E.mostrarPanel(); return E.cambio(); }
        E.sel = c.getAttribute('data-id'); E.mostrarPanel(); E.dibujar();
      };
    });
    P.querySelectorAll('[data-x]').forEach(function (b) {
      b.onclick = function () {
        var x = b.getAttribute('data-x');
        if (x === 'deseleccionar') { E.sel = null; E.mostrarPanel(); return E.dibujar(); }
        if (x === 'fondoImg') return elegirArchivo('image/*', function (f) {
          leerFoto(f, 2400, function (src) { E.memo(); E.doc.fondo.img = { src: src, ajuste: 'cubrir', zoom: 1, px: 0.5, py: 0.5, op: 1, oscuro: 0, desenfoque: 0 }; E.mostrarPanel(); E.cambio(); });
        });
        if (x === 'fondoQuitar') { E.memo(); E.doc.fondo.img = null; E.mostrarPanel(); return E.cambio(); }
        if (x === 'cambiarImg') return elegirArchivo('image/*', function (f) {
          leerFoto(f, 1600, function (src, w, h) { var s = E.elSel(); E.memo(); s.src = src; s.h = s.w * h / w; E.cambio(); });
        });
        if (x === 'aFondo') {
          var s = E.elSel(); E.memo();
          E.doc.fondo.img = { src: s.src, ajuste: 'cubrir', zoom: 1, px: 0.5, py: 0.5, op: 1, oscuro: 0, desenfoque: 0 };
          E.doc.els.splice(E.doc.els.indexOf(s), 1); E.sel = null; E.mostrarPanel(); E.cambio();
        }
      };
    });
  };

  // ---------------------------------------------------------------- guardar, abrir, descargar, imprimir
  var CLAVE = 'mm_est_disenos';
  function listaGuardados() { try { return JSON.parse(localStorage.getItem(CLAVE) || '[]'); } catch (e) { return []; } }
  Editor.prototype.guardar = function () {
    var E = this;
    var nom = window.prompt('Nombre del diseño', E.doc.nombre || 'Mi diseño');
    if (nom == null) return;
    E.doc.nombre = nom.trim() || 'Mi diseño';
    renderizar(E.doc, function (c) {
      var k = 220 / Math.max(c.width, c.height), m = document.createElement('canvas');
      m.width = Math.round(c.width * k); m.height = Math.round(c.height * k);
      m.getContext('2d').drawImage(c, 0, 0, m.width, m.height);
      var l = listaGuardados().filter(function (x) { return x.id !== E.doc.id; });
      E.doc.id = E.doc.id || uid();
      l.unshift({ id: E.doc.id, modo: E.modo, nombre: E.doc.nombre, fecha: Date.now(), mini: m.toDataURL('image/jpeg', 0.7), doc: E.doc });
      try { localStorage.setItem(CLAVE, JSON.stringify(l.slice(0, 40))); aviso('Guardado ✔ (en este dispositivo)'); }
      catch (e) { aviso('No entra en la memoria del navegador: borrá diseños viejos o usá fotos más livianas.', 1); }
    });
  };
  Editor.prototype.misDisenos = function () {
    var E = this, l = listaGuardados().filter(function (x) { return x.modo === E.modo; });
    var m = E.modal('<h3 style="margin:0 0 4px">📁 Mis diseños</h3><p class="est-mut">Guardados en este dispositivo.</p><div class="est-plant"></div>');
    var g = m.querySelector('.est-plant');
    if (!l.length) g.innerHTML = '<p class="est-mut">Todavía no guardaste ninguno.</p>';
    l.forEach(function (x) {
      var b = document.createElement('div'); b.className = 'est-pl';
      b.innerHTML = '<img src="' + x.mini + '"><span>' + esc(x.nombre) + '</span><span class="est-mut" style="font-size:11px">' + new Date(x.fecha).toLocaleDateString('es-AR') + '</span><div class="est-row"><button class="est-b" data-o>Abrir</button><button class="est-b est-r" data-b>Borrar</button></div>';
      b.querySelector('[data-o]').onclick = function () { E.cargar(x.doc); E.cambio(); m.cerrar(); };
      b.querySelector('[data-b]').onclick = function () {
        if (!confirm('¿Borrar «' + x.nombre + '»?')) return;
        localStorage.setItem(CLAVE, JSON.stringify(listaGuardados().filter(function (y) { return y.id !== x.id; })));
        b.remove();
      };
      g.appendChild(b);
    });
  };
  Editor.prototype.descargar = function () {
    var E = this;
    renderizar(E.doc, function (c) {
      try {
        c.toBlob(function (b) {
          var a = document.createElement('a');
          a.href = URL.createObjectURL(b);
          a.download = (E.doc.nombre || 'diseño').replace(/[^\wáéíóúñ -]+/gi, '') + '.png';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        }, 'image/png');
      } catch (e) { aviso('Una imagen agregada desde otra página no deja descargar. Subila desde tu equipo.', 1); }
    });
  };
  Editor.prototype.imprimir = function () {
    var E = this, d = E.doc;
    var mm = d.mm || [d.w / MM, d.h / MM];
    var m = E.modal('<h3 style="margin:0 0 6px">🖨️ Imprimir o guardar como PDF</h3>' +
      '<label class="est-f"><span>Hoja</span><select data-h><option value="a4">A4</option><option value="oficio">Oficio</option><option value="carta">Carta</option><option value="a3">A3</option><option value="justo">Justo del tamaño del diseño</option></select></label>' +
      '<label class="est-f"><span>¿Cuántos por hoja?</span><select data-n><option value="0">Los que entren</option><option value="1">1 (lo más grande posible)</option><option value="2">2</option><option value="4">4</option><option value="8">8</option></select></label>' +
      '<label class="est-chk"><input type="checkbox" data-c checked> Líneas de corte</label>' +
      '<p class="est-mut" data-i></p>' +
      '<button class="est-b est-p" data-go style="width:100%">🖨️ Imprimir</button>' +
      '<p class="est-mut" style="font-size:12px;margin-top:8px">Para PDF: en la ventana de impresión elegí «Guardar como PDF». Poné los márgenes en «Ninguno» y la escala en 100 %.</p>');
    var selH = m.querySelector('[data-h]'), selN = m.querySelector('[data-n]'), info = m.querySelector('[data-i]');
    selH.value = d.tam === 'oficio' ? 'oficio' : d.tam === 'carta' ? 'carta' : d.tam === 'a3' ? 'a3' : 'a4';
    if (/^(a4|a4h|oficio|carta|a3)$/.test(d.tam) || mm[0] > 150 || mm[1] > 220) selN.value = '1';
    var calc = function () {
      if (selH.value === 'justo') return { hoja: mm, cols: 1, filas: 1, w: mm[0], h: mm[1] };
      var H = HOJAS[selH.value], n = parseInt(selN.value, 10), mejor = null, margen = 6;
      [false, true].forEach(function (apaisada) {
        var hw = apaisada ? H[1] : H[0], hh = apaisada ? H[0] : H[1];
        for (var cols = 1; cols <= 8; cols++) for (var filas = 1; filas <= 8; filas++) {
          var cant = cols * filas;
          if (n && cant !== n) continue;
          var k = Math.min((hw - margen * 2) / cols / mm[0], (hh - margen * 2) / filas / mm[1]);
          if (!n && k < 0.94) continue;                // «los que entren»: al tamaño real (se achica hasta 6 % por los márgenes de la impresora)
          var usa = n ? k : Math.min(1, k);             // con cantidad fija: lo más grande que entre
          var puntaje = n ? usa : cant;
          if (!mejor || puntaje > mejor.p) mejor = { p: puntaje, hoja: [hw, hh], cols: cols, filas: filas, w: mm[0] * usa, h: mm[1] * usa };
        }
      });
      return mejor;
    };
    var mostrar = function () {
      var c = calc();
      if (!c) { info.textContent = 'El diseño es más grande que la hoja: elegí «1 por hoja» o una hoja más grande.'; return; }
      info.textContent = (c.cols * c.filas) + ' por hoja · cada uno de ' + (c.w / 10).toFixed(1).replace('.', ',') + ' × ' + (c.h / 10).toFixed(1).replace('.', ',') + ' cm';
    };
    selH.onchange = mostrar; selN.onchange = mostrar; mostrar();
    m.querySelector('[data-go]').onclick = function () {
      var c = calc();
      if (!c) return;
      var corte = m.querySelector('[data-c]').checked;
      renderizar(d, function (cv) {
        var url = cv.toDataURL('image/png');
        var celdas = '';
        for (var i = 0; i < c.cols * c.filas; i++) celdas += '<div class="c"><img src="' + url + '"></div>';
        var html = '<!doctype html><html><head><meta charset="utf-8"><style>@page{size:' + c.hoja[0] + 'mm ' + c.hoja[1] + 'mm;margin:0}' +
          'html,body{margin:0;padding:0}body{width:' + c.hoja[0] + 'mm;height:' + c.hoja[1] + 'mm;display:flex;align-items:center;justify-content:center}' +
          '.g{display:grid;grid-template-columns:repeat(' + c.cols + ',' + c.w + 'mm);grid-auto-rows:' + c.h + 'mm}' +
          '.c{width:' + c.w + 'mm;height:' + c.h + 'mm;' + (corte ? 'outline:0.2mm dashed #999;' : '') + '}img{width:100%;height:100%;display:block}</style></head>' +
          '<body><div class="g">' + celdas + '</div></body></html>';
        var fr = document.createElement('iframe');
        fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
        document.body.appendChild(fr);
        var w = fr.contentWindow;
        w.document.open(); w.document.write(html); w.document.close();
        var im = w.document.querySelector('img');
        var go = function () { w.focus(); w.print(); setTimeout(function () { fr.remove(); }, 60000); };
        if (im.complete) setTimeout(go, 200); else im.onload = function () { setTimeout(go, 200); };
      });
      m.cerrar();
    };
  };

  // ---------------------------------------------------------------- estilos
  function estilos() {
    if (document.getElementById('mm_est_css')) return;
    var s = document.createElement('style');
    s.id = 'mm_est_css';
    s.textContent = '' +
      '.est{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a}' +
      '.est-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:12px;position:sticky;top:0;z-index:5}' +
      '.est-b{border:1px solid #cbd5e1;background:#fff;color:#0f172a;border-radius:9px;padding:7px 11px;font-size:14px;cursor:pointer;white-space:nowrap}' +
      '.est-ia{background:linear-gradient(135deg,#7c3aed,#0ea5e9);color:#fff;border:0;font-weight:700}.est-ia:hover{filter:brightness(1.1);background:linear-gradient(135deg,#7c3aed,#0ea5e9)}' +
      '.est-iat{display:flex;gap:6px;margin:6px 0 10px}.est-iat button{flex:1;border:1px solid #cbd5e1;background:#fff;border-radius:10px;padding:8px;cursor:pointer;font-weight:600}.est-iat button.on{background:#0f172a;color:#fff;border-color:#0f172a}' +
      '.est-chk{display:flex!important;gap:8px;align-items:center;font-size:14px;margin:8px 0;grid-template-columns:none!important}.est-chk input{width:auto!important;margin:0!important;flex:none}' +
      '.est-modal .est-ia,.est .est-ia{background:linear-gradient(135deg,#7c3aed,#0ea5e9)!important;color:#fff!important;border:0!important}' +
      '.est-que{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:2px 0 6px}.est-que span{font-weight:700;font-size:14px}.est-que button{border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:7px 12px;font:600 14px system-ui;cursor:pointer}.est-que button.on{background:#12263F;color:#fff;border-color:#12263F}.est-mat{border:1px solid #e2e8f0;border-radius:12px;padding:6px 10px;margin:8px 0;background:#f8fafc}' +
      '.est-sub{margin:10px 0 2px;font-size:14px}.est-ref{border:1px dashed #a78bfa;border-radius:12px;padding:8px 10px;margin:8px 0;background:#faf5ff}.est-ref .est-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.est-ref .est-in{flex:1;min-width:180px}' +
      '.est-in{border:1px solid #cbd5e1;border-radius:9px;padding:7px 9px;font:14px system-ui;box-sizing:border-box}.est-base,.est-apr{border:1px solid #e2e8f0;border-radius:12px;padding:8px 10px;margin:6px 0;background:#f8fafc}.est-base summary,.est-apr summary{cursor:pointer;font-weight:600}' +
      '.est-apri{display:flex;gap:8px;align-items:center;margin:5px 0}.est-apri img,.est-apric{width:44px;height:44px;border-radius:8px;object-fit:cover;flex:none;display:grid;place-items:center;background:#ede9fe;font-size:20px}.est-apri .est-in{flex:1;min-width:0}' +
      '.est-ta{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:10px;font:15px system-ui;resize:vertical}' +
      '.est-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.est-chips button{border:1px solid #e2e8f0;background:#f8fafc;border-radius:999px;padding:5px 10px;font-size:12px;cursor:pointer}.est-chips button:hover{background:#eef2ff}' +
      '.est-fotos{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}.est-fotos .f{position:relative;width:64px;height:64px;border-radius:8px;background:#f1f5f9 center/cover;border:1px solid #cbd5e1}.est-fotos .f b{position:absolute;top:-6px;right:-6px;background:#be123c;color:#fff;border-radius:50%;width:20px;height:20px;font-size:12px;display:flex;align-items:center;justify-content:center;cursor:pointer}' +
      '.est-res{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin-top:10px}.est-res .r{border:1px solid #e2e8f0;border-radius:12px;padding:8px;background:#f8fafc;display:flex;flex-direction:column;gap:6px;align-items:center}.est-res canvas,.est-res img{max-width:100%;max-height:260px;box-shadow:0 2px 8px rgba(0,0,0,.15)}' +
      '.est-cargando{text-align:center;padding:26px;color:#475569}.est-cargando b{display:block;font-size:40px;animation:estlat 1.2s ease-in-out infinite}@keyframes estlat{50%{transform:scale(1.25)}}' +
      '.est-tv{background:#0d9488;border-color:#0d9488;color:#fff}.est-tv:hover{background:#0f766e}' +
      '.est-b:hover{background:#eef2ff}.est-p{background:#2563eb;color:#fff;border-color:#2563eb}.est-p:hover{background:#1d4ed8}' +
      '.est-r{color:#be123c;border-color:#fecdd3}.est-sel{border:1px solid #cbd5e1;border-radius:9px;padding:7px;font-size:14px;max-width:230px}' +
      '.est-sep{width:1px;height:26px;background:#cbd5e1}.est-esp{flex:1}' +
      '.est-cuerpo{display:flex;gap:12px;margin-top:10px;align-items:flex-start}' +
      '.est-lienzo{flex:1;min-width:0;background:repeating-conic-gradient(#e2e8f0 0 25%,#f8fafc 0 50%) 0 0/22px 22px;border-radius:12px;padding:12px;display:flex;flex-direction:column;align-items:center;gap:8px}' +
      '.est-lienzo canvas{box-shadow:0 6px 24px rgba(15,23,42,.18);background:#fff}' +
      '.est-ayuda{font-size:12px;color:#64748b;text-align:center}' +
      '.est-panel{width:300px;flex:none;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px;max-height:80vh;overflow:auto}' +
      '.est-panel h4{margin:4px 0 8px;font-size:15px}.est-f{display:block;margin:8px 0}.est-f>span{display:block;font-size:12px;color:#475569;margin-bottom:4px;font-weight:600}' +
      '.est-f textarea,.est-f select{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:8px;padding:7px;font-size:14px}' +
      '.est-f input[type=range]{width:100%}.est-cols{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.est-cols input{width:34px;height:28px;border:0;padding:0;background:none}' +
      '.est-cols i{width:20px;height:20px;border-radius:50%;border:1px solid #cbd5e1;cursor:pointer;display:inline-block}' +
      '.est-row{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.est-tog button{border:1px solid #cbd5e1;background:#fff;border-radius:7px;min-width:34px;height:32px;cursor:pointer}' +
      '.est-tog button.on{background:#2563eb;color:#fff;border-color:#2563eb}.est-chk{display:flex;gap:6px;align-items:center;font-size:13px;margin:6px 0}' +
      '.est-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}.est-grid button{border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:7px 4px;font-size:13px;cursor:pointer}' +
      '.est-grid button.est-r{color:#be123c;border-color:#fecdd3}.est-div{height:1px;background:#e2e8f0;margin:12px 0}' +
      '.est-capas{display:flex;flex-direction:column;gap:4px}.est-capa{display:flex;justify-content:space-between;align-items:center;border:1px solid #e2e8f0;border-radius:8px;padding:5px 8px;font-size:13px;cursor:pointer}' +
      '.est-capa:hover{background:#eef2ff}.est-capa button{border:0;background:none;cursor:pointer;font-size:15px}' +
      '.est-mut{color:#64748b;font-size:13px}' +
      '.est-menu{position:fixed;z-index:99999;background:#fff;border:1px solid #cbd5e1;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:6px;display:flex;flex-direction:column;min-width:220px}' +
      '.est-menu button{border:0;background:none;text-align:left;padding:8px 10px;border-radius:7px;font-size:14px;cursor:pointer}.est-menu button:hover{background:#eef2ff}' +
      '.est-modal{position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:99998;display:flex;align-items:center;justify-content:center;padding:16px}' +
      '.est-modal-c{background:#fff;border-radius:16px;padding:18px;max-width:880px;width:100%;max-height:88vh;overflow:auto;position:relative;font-family:system-ui,sans-serif;color:#0f172a}' +
      '.est-x{position:absolute;right:10px;top:10px;border:0;background:#f1f5f9;border-radius:50%;width:32px;height:32px;cursor:pointer}' +
      '.est-plant{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;margin-top:10px}' +
      '.est-pl{border:1px solid #e2e8f0;border-radius:12px;background:#f8fafc;padding:8px;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;font-size:13px;font-weight:600}' +
      '.est-pl:hover{border-color:#2563eb}.est-pl canvas,.est-pl img{max-width:150px;max-height:150px;box-shadow:0 2px 8px rgba(0,0,0,.15);background:#fff}' +
      '.est-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#0f172a;color:#fff;padding:10px 16px;border-radius:10px;z-index:99999;font:14px system-ui}.est-toast.err{background:#be123c}' +
      '@media(max-width:820px){.est-cuerpo{flex-direction:column}.est-panel{width:auto;max-height:none}.est-bar{position:static}}';
    document.head.appendChild(s);
  }

  window.mmEstudio = {
    montar: function (cont, op) { estilos(); return new Editor(cont, (op && op.modo) || 'flyer', op); },
    PLANTILLAS: PLANTILLAS, TAM: TAM, construirIA: construirIA, renderizar: renderizar, docVacio: docVacio, nuevoTexto: nuevoTexto, nuevaForma: nuevaForma, nuevaImagen: nuevaImagen
  };
})();
