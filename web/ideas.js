/* =====================================================================
   💡 Ideas y fechas: calendario comercial argentino, estación del año
   e ideas con IA (usa lo más buscado hoy en Argentina en Google).
   window.mmIdeas.render(cont, { ia, accion(tipo, texto) })
   ===================================================================== */
(function () {
  if (window.mmIdeas) return;
  var MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pascua(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mes - 1, dia);
  }
  function enesimo(y, mes, diaSem, n) { var d = new Date(y, mes, 1), off = (diaSem - d.getDay() + 7) % 7; return new Date(y, mes, 1 + off + 7 * (n - 1)); }
  function mas(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  // [día, mes(1-12), nombre, idea, tipo, feriado, nota]
  var FIJAS = [
    [1, 1, 'Año Nuevo', 'Horario especial del 1° y promo para la resaca: gaseosas, agua y sándwiches de miga.', 'flyer', 1],
    [6, 1, 'Día de Reyes', 'Juguetes, golosinas y pasto para los camellos: armá un combo para los chicos.', 'flyer'],
    [14, 2, 'San Valentín', 'Combo para dos: vino + chocolates + picada. Cartel con corazones en la caja.', 'flyer'],
    [8, 3, 'Día de la Mujer', 'Saludo especial y una promo en flores, bombones o cuidado personal.', 'flyer'],
    [24, 3, 'Día de la Memoria', 'Avisá el horario del feriado con anticipación.', 'flyer', 1],
    [2, 4, 'Día de Malvinas', 'Avisá el horario del feriado.', 'flyer', 1],
    [1, 5, 'Día del Trabajador', 'Feriado largo: promo asado (carne + carbón + bebida) y horario especial.', 'flyer', 1],
    [25, 5, 'Revolución de Mayo', 'Locro, empanadas y pastelitos: combo patrio con ingredientes.', 'cartel', 1],
    [17, 6, 'Paso a la Inmortalidad de Güemes', 'Horario del feriado (puede trasladarse).', 'flyer', 1, 'feriado trasladable'],
    [20, 6, 'Día de la Bandera', 'Promo celeste y blanca + horario del feriado.', 'flyer', 1],
    [30, 6, 'Medio aguinaldo', 'La gente cobra: buen momento para ofertas en cantidad y combos grandes.', 'cartel'],
    [9, 7, 'Día de la Independencia', 'Locro y pastelitos, combo patrio y horario del feriado.', 'cartel', 1],
    [20, 7, 'Día del Amigo', 'Combos para juntadas: picada, pizzas, bebidas y helado.', 'flyer'],
    [1, 8, 'Día de la Pachamama', 'Caña con ruda y ofrenda a la tierra: ideal para el NOA.', 'flyer'],
    [17, 8, 'Paso a la Inmortalidad de San Martín', 'Horario del feriado (puede trasladarse).', 'flyer', 1, 'feriado trasladable'],
    [11, 9, 'Día del Maestro', 'Regalitos para la seño: bombones, tazas, flores.', 'flyer'],
    [21, 9, 'Día de la Primavera y del Estudiante', 'Picnic: bebidas, galletitas, sándwiches y helado.', 'flyer'],
    [26, 9, 'Día del Empleado de Comercio', 'Avisá si cerrás o cambiás el horario.', 'flyer'],
    [12, 10, 'Día de la Diversidad Cultural', 'Horario del feriado (puede trasladarse).', 'flyer', 1, 'feriado trasladable'],
    [31, 10, 'Halloween', 'Golosinas sueltas y por bolsa para los chicos que piden dulces.', 'flyer'],
    [10, 11, 'Día de la Tradición', 'Mate, yerba, facturas y tortas fritas: promo criolla.', 'cartel'],
    [20, 11, 'Día de la Soberanía Nacional', 'Horario del feriado (puede trasladarse).', 'flyer', 1, 'feriado trasladable'],
    [8, 12, 'Inmaculada Concepción', 'Se arma el arbolito: decoración, luces y pan dulce.', 'flyer', 1],
    [18, 12, 'Cobro del aguinaldo', 'Gente con plata para las fiestas: canastas navideñas y combos.', 'cartel'],
    [24, 12, 'Nochebuena', 'Canastas, sidra, pan dulce, turrón y garrapiñada. Horario del 24.', 'cartel'],
    [25, 12, 'Navidad', 'Saludo de Navidad y horario del 25.', 'flyer', 1],
    [31, 12, 'Fin de año', 'Bebidas frías, hielo y todo para la mesa del 31. Horario especial.', 'cartel']
  ];
  function fechasDe(y) {
    var L = FIJAS.map(function (f) { return { d: new Date(y, f[1] - 1, f[0]), n: f[2], idea: f[3], tipo: f[4], fer: !!f[5], nota: f[6] || '' }; });
    var p = pascua(y);
    L.push({ d: mas(p, -48), n: 'Carnaval', idea: 'Espuma, bombitas y papel picado; avisá el horario de los feriados.', tipo: 'flyer', fer: true });
    L.push({ d: mas(p, -47), n: 'Carnaval (martes)', idea: 'Último día del fin de semana largo: promo de bebidas.', tipo: 'flyer', fer: true });
    L.push({ d: mas(p, -3), n: 'Jueves Santo', idea: 'Pescados, roscas de Pascua y horario de Semana Santa.', tipo: 'cartel' });
    L.push({ d: mas(p, -2), n: 'Viernes Santo', idea: 'Feriado: atún, pescado y pastas. Avisá el horario.', tipo: 'flyer', fer: true });
    L.push({ d: p, n: 'Pascuas', idea: 'Huevos de Pascua y roscas: hacé un cartel con precios.', tipo: 'cartel' });
    L.push({ d: enesimo(y, 5, 0, 3), n: 'Día del Padre', idea: 'Regalos para papá: fernet, vino, parrilla, accesorios. Combo asado.', tipo: 'flyer' });
    L.push({ d: enesimo(y, 7, 0, 3), n: 'Día de las Infancias', idea: 'Juguetes, golosinas y combos para chicos.', tipo: 'flyer' });
    L.push({ d: enesimo(y, 9, 0, 3), n: 'Día de la Madre', idea: 'Flores, bombones, perfumes y desayuno para mamá.', tipo: 'flyer' });
    L.push({ d: mas(enesimo(y, 10, 4, 4), 1), n: 'Black Friday', idea: 'Un día de ofertas fuertes: elegí 5 productos estrella con descuento.', tipo: 'cartel' });
    L.push({ d: enesimo(y, 4, 1, 2), n: 'Hot Sale (aprox.)', idea: 'Semana de descuentos online: sumate con ofertas en la tienda.', tipo: 'flyer', nota: 'fecha aproximada, confirmá la oficial' });
    L.push({ d: enesimo(y, 10, 1, 1), n: 'CyberMonday (aprox.)', idea: 'Descuentos online por 3 días: pedidos por la tienda en línea.', tipo: 'flyer', nota: 'fecha aproximada, confirmá la oficial' });
    L.push({ d: new Date(y, 1, 15), n: 'Vuelta a clases', idea: 'Útiles, mochilas, galletitas y jugos para la merienda escolar.', tipo: 'cartel', nota: 'según la provincia' });
    return L;
  }
  function estacion(d) {
    var m = d.getMonth() + 1, x = m * 100 + d.getDate();
    if (x >= 1221 || x < 321) return { n: 'Verano', e: '☀️', tips: ['Bebidas bien frías, hielo y helados', 'Protector solar, repelente y pileta', 'Ensaladas, frutas y verduras de estación', 'Todo para el asado y la pileta del finde'] };
    if (x < 621) return { n: 'Otoño', e: '🍂', tips: ['Vuelta a la rutina: desayunos y meriendas', 'Guisos, sopas y legumbres', 'Yerba, café y galletitas', 'Primeros abrigos y paraguas'] };
    if (x < 921) return { n: 'Invierno', e: '❄️', tips: ['Locro, guisos, sopas y polenta', 'Chocolate, café y yerba', 'Vacaciones de invierno: juegos y golosinas', 'Garrafas, leña y estufas'] };
    return { n: 'Primavera', e: '🌸', tips: ['Picnic: sándwiches, jugos y galletitas', 'Plantas, semillas y jardín', 'Limpieza a fondo de la casa', 'Ropa liviana y primeras salidas'] };
  }
  function proximas(dias) {
    var hoy = new Date(); hoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    var fin = mas(hoy, dias), y = hoy.getFullYear();
    return fechasDe(y).concat(fechasDe(y + 1)).filter(function (f) { return f.d >= hoy && f.d <= fin; })
      .sort(function (a, b) { return a.d - b.d; })
      .map(function (f) { f.falta = Math.round((f.d - hoy) / 864e5); return f; });
  }
  function cuando(f) { return f.falta === 0 ? '¡Hoy!' : f.falta === 1 ? 'Mañana' : 'En ' + f.falta + ' días'; }
  var ICO = { flyer: '🎨 Flyer', cartel: '🏷️ Cartel', video: '🎬 Video' };

  var css = '.mmi h3{margin:0;color:var(--navy,#0f172a)}.mmi .mut{color:#64748b}' +
    '.mmi-top{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-bottom:12px}' +
    '.mmi-box{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px}' +
    '.mmi-est{background:linear-gradient(135deg,#fef3c7,#e0f2fe)}' +
    '.mmi-est ul{margin:6px 0 0;padding-left:18px}.mmi-est li{margin:3px 0}' +
    '.mmi-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px;margin-top:10px}' +
    '.mmi-c{border:1px solid #e2e8f0;border-radius:14px;padding:12px;background:#fff;display:flex;flex-direction:column;gap:6px}' +
    '.mmi-c.pronto{border-color:#f59e0b;box-shadow:0 0 0 3px rgba(245,158,11,.15)}' +
    '.mmi-f{display:flex;gap:8px;align-items:center}.mmi-cal{flex:0 0 52px;text-align:center;border-radius:10px;background:#0f172a;color:#fff;padding:4px 0;line-height:1.1}.mmi-cal b{display:block;font-size:20px}.mmi-cal span{font-size:11px;text-transform:uppercase}' +
    '.mmi-chip{display:inline-block;font-size:11px;padding:2px 8px;border-radius:999px;background:#f1f5f9;color:#334155;margin-right:4px}.mmi-chip.fer{background:#dcfce7;color:#166534}.mmi-chip.hoy{background:#fef3c7;color:#92400e}' +
    '.mmi-acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:auto}.mmi-acts button{flex:1 1 auto;border:1px solid #cbd5e1;background:#f8fafc;border-radius:10px;padding:7px 8px;font:inherit;font-size:13px;cursor:pointer}.mmi-acts button:hover{background:#eef2ff}.mmi-acts button.p{background:#0f172a;color:#fff;border-color:#0f172a}' +
    '.mmi-ia{background:linear-gradient(135deg,#7c3aed,#0ea5e9);color:#fff;border:0;border-radius:12px;padding:11px 16px;font:inherit;font-weight:700;cursor:pointer}.mmi-ia:disabled{opacity:.6}' +
    '.mmi-tend{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.mmi-tend span{font-size:12px;background:#fff;border:1px solid #e2e8f0;border-radius:999px;padding:3px 9px}' +
    '.mmi input.mmi-q{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:9px;font:inherit;margin:8px 0}';
  function estilos() { if (document.getElementById('mmi_css')) return; var s = document.createElement('style'); s.id = 'mmi_css'; s.textContent = css; document.head.appendChild(s); }

  var ULT = null; // últimas ideas de IA (se guardan en el día)
  try { var g = JSON.parse(localStorage.getItem('mm_ideas_ia') || 'null'); if (g && g.dia === new Date().toDateString()) ULT = g; } catch (e) { }

  function botones(tipo, pedido) {
    var orden = [tipo].concat(['flyer', 'cartel', 'video'].filter(function (t) { return t !== tipo; }));
    return '<div class="mmi-acts">' + orden.map(function (t, i) { return '<button type="button" class="' + (i === 0 ? 'p' : '') + '" data-t="' + t + '" data-q="' + esc(pedido) + '">' + ICO[t] + '</button>'; }).join('') + '</div>';
  }

  // ---------------- 📆 Una publicación nueva cada día (marketing argentino, sin esperar a la IA) ----------------
  var RECETAS = ['Milanesas con puré', 'Fideos con tuco', 'Guiso de lentejas', 'Empanadas caseras', 'Pastel de papa', 'Tortilla de papas', 'Pizza casera', 'Ñoquis del 29', 'Tarta de jamón y queso', 'Arroz con pollo', 'Chipá', 'Budín de limón', 'Alfajores de maicena', 'Chocotorta', 'Hamburguesas caseras', 'Ensalada rusa', 'Polenta con salsa', 'Pollo al horno con papas', 'Sopa de verduras', 'Panqueques con dulce de leche'];
  var PREGUNTAS = ['¿Qué te gustaría comer hoy? 🍝 Fideos con tuco · 🥩 Milanesa con papas fritas · 🍕 Pizza casera. ¡Votá en comentarios y te armamos el combo!', '¿Mate dulce o amargo? 🧉 Contanos y te dejamos una promo en yerba.', '¿Qué no puede faltar en tu asado? 🔥 Elegí: chorizo, morcilla, vacío o provoleta.', '¿Dulce de leche clásico o repostero? 🍮 El que gane tiene precio especial el finde.', '¿Qué cocinás cuando llueve? ☔ Torta fritas, guiso o pastelitos. Comentá y te mandamos los ingredientes.', 'Completá la frase: «El mejor desayuno es…» ☕🥐', '¿Pizza con o sin aceitunas? 🍕 ¡Se arma el debate!', '¿Qué te falta para la cena de hoy? Decinos y te lo llevamos 🛵'];
  var MUESTRAS = ['Llegó mercadería nueva: mostrá la góndola recién repuesta 📦', 'Así arrancamos el día: foto del local abierto y ordenado ☀️', 'Las frutas y verduras más frescas de la semana 🍅🥬', 'Detrás de escena: cómo armamos los pedidos con cuidado 🛒', 'Conocé al equipo: presentá a quien te atiende 👋', 'El rincón de las ofertas: foto de los carteles de hoy 🏷️'];
  var CONSEJOS = ['Truco: cómo conservar el pan fresco más días 🍞', '5 ideas de viandas para la semana con productos de la tienda 🥪', 'Cómo armar una picada para 6 sin gastar de más 🧀', 'Lista de compras inteligente: ahorrá armando el menú semanal 📝', 'Qué llevar a la escuela: colaciones ricas y rápidas 🍎', 'Cómo elegir la carne para el asado según el corte 🥩'];
  var DIAS_TIPO = ['comunidad', 'producto', 'receta', 'pregunta', 'anticipo', 'promo', 'muestra'];   // domingo..sábado
  var TIPOS = { producto: ['🛒', 'Mostrar un producto', 'flyer'], anticipo: ['👀', 'Anticipo de precio', 'flyer'], receta: ['🍳', 'Receta con tus productos', 'flyer'], pregunta: ['❓', 'Pregunta a la gente', 'flyer'], promo: ['🔥', 'Promo del finde', 'cartel'], muestra: ['📸', 'Mostrar el local', 'video'], consejo: ['💡', 'Consejo útil', 'flyer'], comunidad: ['🤝', 'Comunidad y humor', 'flyer'] };
  function prods() { try { return ((typeof S !== 'undefined' && S && S.tienda && S.tienda.productos) || []).filter(function (p) { return p.Visible !== 'NO' && p.Nombre; }); } catch (e) { return []; } }
  function $p(n) { return '$ ' + Number(n || 0).toLocaleString('es-AR', { maximumFractionDigits: 0 }); }
  function semilla(d, k) { return d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate() + (k || 0) * 7; }
  function elegir(L, n) { return L.length ? L[Math.abs(n) % L.length] : null; }
  function ideaDe(tipo, d, k) {
    var n = semilla(d, k), P = prods(), p = elegir(P, n * 13), nom = p ? p.Nombre : 'tu producto estrella', pr = p && Number(p.PrecioUnidad) ? $p(p.PrecioUnidad) : '';
    var t = TIPOS[tipo] || TIPOS.producto, txt;
    switch (tipo) {
      case 'producto': txt = 'Mostrá «' + nom + '»' + (pr ? ' a ' + pr : '') + ': foto grande, precio bien visible y una frase que tiente («Ideal para la merienda», «El que no falla»). Cerrá con «Pedilo por la tienda en línea 🛵».'; break;
      case 'anticipo': txt = '¡Se viene! 👀 Anticipo: este finde «' + nom + '»' + (pr ? ' a precio especial (hoy ' + pr + ')' : ' con precio especial') + '. Pedí que activen las notificaciones o que te escriban «QUIERO» para reservar.'; break;
      case 'receta': var r = elegir(RECETAS, n); txt = 'Receta fácil: ' + r + '. Paso a paso corto y la lista de ingredientes con «Todo lo conseguís acá» y el precio del combo.'; break;
      case 'pregunta': txt = elegir(PREGUNTAS, n); break;
      case 'promo': txt = 'Promo del finde: 2x1 o combo con «' + nom + '». Cartel bien llamativo, fecha de validez y «hasta agotar stock».'; break;
      case 'muestra': txt = elegir(MUESTRAS, n) + '. Grabá 10 segundos con el celular y armá el video con música.'; break;
      case 'consejo': txt = elegir(CONSEJOS, n) + '. Terminá recomendando 2 o 3 productos de la tienda.'; break;
      default: txt = elegir(PREGUNTAS.concat(CONSEJOS), n) + ' Respondé los comentarios: así la publicación llega a más gente.';
    }
    return { tipo: tipo, ico: t[0], nombre: t[1], hacer: t[2], texto: txt };
  }
  var OTRA = 0;
  function diaria(cont, op) {
    var hoy = new Date(), box = cont.querySelector('[data-dia]'); if (!box) return;
    var tipo = OTRA ? Object.keys(TIPOS)[(semilla(hoy) + OTRA) % Object.keys(TIPOS).length] : DIAS_TIPO[hoy.getDay()];
    var i = ideaDe(tipo, hoy, OTRA);
    box.innerHTML = '<div class="mmi-c pronto"><div><span class="mmi-chip hoy">' + i.ico + ' ' + esc(i.nombre) + '</span></div><div style="font-size:15px;margin:6px 0">' + esc(i.texto) + '</div>' + botones(i.hacer, i.nombre + ': ' + i.texto) + '</div>';
  }
  function semana(cont) {
    var hoy = new Date(), out = [];
    for (var k = 0; k < 7; k++) { var d = mas(hoy, k), i = ideaDe(DIAS_TIPO[d.getDay()], d, 0); out.push('<div class="mmi-c"><b>' + DIA[d.getDay()] + ' ' + d.getDate() + '</b><div><span class="mmi-chip">' + i.ico + ' ' + esc(i.nombre) + '</span></div><div style="font-size:13px">' + esc(i.texto) + '</div>' + botones(i.hacer, i.nombre + ': ' + i.texto) + '</div>'); }
    cont.querySelector('[data-sem]').innerHTML = '<div class="mmi-grid">' + out.join('') + '</div>';
  }
  function recetaFoto(op) {
    var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.capture = 'environment';
    f.onchange = function () {
      var a = f.files && f.files[0]; if (!a) return;
      var rd = new FileReader(); rd.onload = function () {
        var im = new Image(); im.onload = function () {
          var k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          window.__mmIAFotos = [{ src: c.toDataURL('image/jpeg', 0.86), w: c.width, h: c.height }];
          op.accion('flyer', 'Mirá la foto: reconocé los productos y proponé una receta argentina fácil y rica que se pueda hacer con ellos. Título tentador, ingredientes en lista corta, «Todo lo conseguís acá» y una invitación a comprar el combo de ingredientes.');
        }; im.src = rd.result;
      }; rd.readAsDataURL(a);
    };
    f.click();
  }
  function render(cont, op) {
    estilos();
    var hoy = new Date(), est = estacion(hoy), L = proximas(75);
    var html = '<div class="mmi">' +
      '<div class="mmi-top"><div class="mmi-box mmi-est"><h3>' + est.e + ' Es ' + est.n.toLowerCase() + '</h3><p class="mut" style="margin:4px 0 0">Hoy es ' + DIA[hoy.getDay()] + ' ' + hoy.getDate() + ' de ' + MES[hoy.getMonth()] + '. Lo que más se mueve en esta época:</p><ul>' + est.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="mmi-box"><h3>🤖 Ideas para hoy con IA</h3><p class="mut" style="margin:4px 0 0">Mira tus próximas fechas, la estación y lo más buscado hoy en Argentina, y te propone 6 publicaciones listas para armar.</p>' +
      '<input class="mmi-q" data-q placeholder="Opcional: contale algo (ej: tengo mucho stock de gaseosas, quiero vender más fiambre)">' +
      '<button type="button" class="mmi-ia" data-ia>✨ Darme ideas</button><div data-iares></div></div></div>' +
      '<div class="mmi-box"><h3>📆 Tu publicación de hoy</h3><p class="mut" style="margin:4px 0 0">Una idea nueva cada día para mantener tus redes activas y vender más: productos, anticipos de precio, recetas, preguntas a la gente, promos y fotos del local.</p><div data-dia></div>' +
      '<div class="mmi-acts" style="margin-top:6px"><button type="button" data-otra>🔄 Otra idea</button><button type="button" data-rec>📷 Receta a partir de una foto</button><button type="button" data-vsem>🗓️ Plan de la semana</button></div>' +
      '<div class="mmi-tend" style="margin-top:8px">' + Object.keys(TIPOS).map(function (k) { return '<span data-tipo="' + k + '" style="cursor:pointer">' + TIPOS[k][0] + ' ' + TIPOS[k][1] + '</span>'; }).join('') + '</div><div data-sem></div></div>' +
      '<div class="mmi-box"><h3>📅 Próximas fechas para vender más</h3><p class="mut" style="margin:4px 0 0">Conviene publicar entre 3 y 7 días antes. Tocá un botón y se abre el editor con la idea lista para crear con IA.</p><div class="mmi-grid">' +
      L.map(function (f) {
        var pedido = f.n + ': ' + f.idea;
        return '<div class="mmi-c' + (f.falta <= 7 ? ' pronto' : '') + '"><div class="mmi-f"><div class="mmi-cal"><b>' + f.d.getDate() + '</b><span>' + MES[f.d.getMonth()].slice(0, 3) + '</span></div><div><b>' + esc(f.n) + '</b><div><span class="mmi-chip' + (f.falta <= 7 ? ' hoy' : '') + '">' + cuando(f) + '</span>' + (f.fer ? '<span class="mmi-chip fer">Feriado</span>' : '') + (f.nota ? '<span class="mmi-chip">' + esc(f.nota) + '</span>' : '') + '</div></div></div>' +
          '<div style="font-size:14px">' + esc(f.idea) + '</div>' + botones(f.tipo, pedido) + '</div>';
      }).join('') + '</div></div></div>';
    cont.innerHTML = html;
    var res = cont.querySelector('[data-iares]');
    function pintarIA(r) {
      res.innerHTML = (r.tendencias && r.tendencias.length ? '<p class="mut" style="margin:10px 0 0;font-size:12px">🔥 Lo más buscado hoy en Argentina (Google):</p><div class="mmi-tend">' + r.tendencias.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
        '<div class="mmi-grid">' + r.ideas.map(function (i) {
          return '<div class="mmi-c"><b>' + esc(i.titulo) + '</b><div style="font-size:13px" class="mut">' + esc(i.porque) + '</div>' + (i.cuando ? '<div><span class="mmi-chip">🕒 ' + esc(i.cuando) + '</span></div>' : '') + botones(i.tipo, i.pedido) + '</div>';
        }).join('') + '</div>';
    }
    if (ULT) pintarIA(ULT);
    diaria(cont, op);
    cont.querySelector('[data-otra]').onclick = function () { OTRA++; diaria(cont, op); };
    cont.querySelector('[data-rec]').onclick = function () { recetaFoto(op); };
    cont.querySelector('[data-vsem]').onclick = function () { var sm = cont.querySelector('[data-sem]'); if (sm.innerHTML) sm.innerHTML = ''; else semana(cont); };
    cont.querySelectorAll('[data-tipo]').forEach(function (x) { x.onclick = function () { var i = ideaDe(x.getAttribute('data-tipo'), new Date(), ++OTRA), box = cont.querySelector('[data-dia]'); box.innerHTML = '<div class="mmi-c pronto"><div><span class="mmi-chip hoy">' + i.ico + ' ' + esc(i.nombre) + '</span></div><div style="font-size:15px;margin:6px 0">' + esc(i.texto) + '</div>' + botones(i.hacer, i.nombre + ': ' + i.texto) + '</div>'; }; });
    cont.querySelector('[data-ia]').onclick = function () {
      var b = this; if (!op.ia || !op.ia.ideas) return;
      b.disabled = true; res.innerHTML = '<p class="mut" style="text-align:center;padding:14px">🤖 Pensando ideas…</p>';
      var fechas = L.slice(0, 10).map(function (f) { return { fecha: f.d.getDate() + ' de ' + MES[f.d.getMonth()], nombre: f.n }; });
      var extra = 'Pensá como un community manager argentino (español rioplatense, cercano). Variá los tipos: mostrar un producto, anticipo de precio o lanzamiento, receta con productos de la tienda, pregunta a la gente (ej: «¿qué te gustaría comer hoy?») o encuesta, promo, foto o video del local, consejo útil y humor. Todas tienen que invitar a comprar en la tienda.';
      op.ia.ideas({ fechas: fechas, estacion: est.n, pedido: (cont.querySelector('[data-q]').value.trim() + '\n' + extra).trim() }).then(function (r) {
        ULT = { dia: new Date().toDateString(), ideas: r.ideas, tendencias: r.tendencias };
        try { localStorage.setItem('mm_ideas_ia', JSON.stringify(ULT)); } catch (e) { }
        pintarIA(ULT);
      }).catch(function (e) { res.innerHTML = '<p style="color:#be123c">⚠️ ' + esc(e.message) + '</p>'; })
        .then(function () { b.disabled = false; });
    };
    cont.addEventListener('click', function (e) {
      var x = e.target.closest && e.target.closest('.mmi-acts button[data-t]'); if (!x) return;
      op.accion(x.getAttribute('data-t'), x.getAttribute('data-q'));
    });
  }
  window.mmIdeas = { render: render, proximas: proximas, estacion: estacion };
})();
