/* =====================================================================
   👤 Perfil público de cada tienda: una sola página con sus datos,
   promociones, productos, servicios, sorteos y opiniones.
   - Al tocar una tienda en el mapa se abre su perfil.
   - Enlace para compartir:  …/app?perfil=<codigo>
   window.mmPerfilAbrir(codigo, datosDelMapa?)
   ===================================================================== */
(function () {
  if (window.mmPerfilAbrir) return;
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function plata(v) { try { if (typeof $$ === 'function') return $$(v); } catch (e) { } var n = Number(v) || 0; return '$ ' + n.toLocaleString('es-AR', { maximumFractionDigits: 2 }); }
  function foto(u) { if (!u) return ''; try { if (typeof img === 'function') return img(u); } catch (e) { } return u; }
  function llamar(fn, args) { return api.apply(null, [fn].concat(args || [])); }
  function pub(cod, fn, args) { return llamar('publicoT', [cod || '', fn, args || []]); }
  function estrellas(p) { if (p == null) return ''; var r = Math.round(p * 2) / 2, s = ''; for (var i = 1; i <= 5; i++) s += r >= i ? '★' : r >= i - 0.5 ? '⯪' : '☆'; return s; }
  function aviso(t, m) { try { toast(t, m); } catch (e) { } }

  var CSS = '' +
    '#pf_ov{position:fixed;inset:0;z-index:9000;background:#f1f5f9;overflow:auto;-webkit-overflow-scrolling:touch;font-family:inherit;color:#0f172a}' +
    '#pf_ov *{box-sizing:border-box}' +
    '.pf-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;padding:8px 12px;background:rgba(255,255,255,.92);backdrop-filter:blur(8px);border-bottom:1px solid #e2e8f0}' +
    '.pf-top b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:16px}' +
    '.pf-b{border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:8px 14px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;color:#0f172a;text-decoration:none;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}' +
    '.pf-b:hover{background:#f8fafc}.pf-b.p{background:var(--pf,#12263F);border-color:var(--pf,#12263F);color:#fff}.pf-b.wa{background:#16a34a;border-color:#16a34a;color:#fff}' +
    '.pf-in{max-width:1100px;margin:0 auto;padding:0 12px 40px}' +
    '.pf-hero{position:relative;margin:12px 0;border-radius:22px;overflow:hidden;background:#fff;box-shadow:0 6px 24px rgba(15,23,42,.08)}' +
    '.pf-ban{height:150px;background:linear-gradient(135deg,var(--pf,#12263F),var(--pf2,#FF7A18))}' +
    '.pf-ban:after{content:"";display:block;height:100%;background:radial-gradient(circle at 80% 10%,rgba(255,255,255,.35),transparent 45%),repeating-linear-gradient(45deg,rgba(255,255,255,.06) 0 14px,transparent 14px 28px)}' +
    '.pf-cab{display:flex;gap:16px;align-items:flex-end;padding:0 20px;margin-top:-56px;flex-wrap:wrap}' +
    '.pf-logo{width:112px;height:112px;border-radius:26px;background:#fff;border:5px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,.18);object-fit:cover;flex:none;display:grid;place-items:center;font-size:46px;font-weight:900;color:#fff;overflow:hidden}' +
    '.pf-nom{flex:1;min-width:200px;padding-bottom:6px}.pf-nom h1{margin:0;font-size:clamp(22px,4vw,32px);line-height:1.1}' +
    '.pf-rub{color:#64748b;font-weight:600;margin-top:2px}.pf-est{color:#f59e0b;font-size:18px;letter-spacing:1px}' +
    '.pf-det{padding:12px 20px 18px}.pf-desc{font-size:15px;line-height:1.5;margin:6px 0 10px;color:#334155}' +
    '.pf-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.pf-chip{font-size:13px;border-radius:999px;padding:4px 10px;background:#f1f5f9;color:#334155}.pf-chip.o{background:#fff7ed;color:#c2410c;font-weight:700}.pf-chip.g{background:#ecfdf5;color:#047857}' +
    '.pf-acc{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
    '.pf-nav{position:sticky;top:53px;z-index:4;display:flex;gap:6px;overflow-x:auto;padding:8px 2px;margin:0 0 6px;background:#f1f5f9;scrollbar-width:none}' +
    '.pf-nav::-webkit-scrollbar{display:none}.pf-nav a{flex:none;text-decoration:none;color:#0f172a;background:#fff;border:1px solid #e2e8f0;border-radius:999px;padding:7px 13px;font-weight:700;font-size:14px}' +
    '.pf-sec{background:#fff;border-radius:20px;padding:16px;margin:12px 0;box-shadow:0 2px 10px rgba(15,23,42,.05);scroll-margin-top:110px}' +
    '.pf-sec h2{margin:0 0 10px;font-size:20px;display:flex;align-items:center;gap:8px}.pf-sec h2 small{font-size:13px;color:#64748b;font-weight:600}' +
    '.pf-promo{border-radius:16px;padding:14px 16px;background:linear-gradient(135deg,#fff7ed,#fef3c7);border:2px dashed #f59e0b;font-size:16px;font-weight:700;color:#9a3412;margin-bottom:12px;white-space:pre-line}' +
    '.pf-gal{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px;scroll-snap-type:x mandatory}.pf-gal>div{flex:0 0 clamp(150px,38vw,220px);scroll-snap-align:start;border-radius:14px;overflow:hidden;background:#0f172a;aspect-ratio:3/4;cursor:zoom-in;position:relative}' +
    '.pf-gal img,.pf-gal video{width:100%;height:100%;object-fit:cover;display:block}.pf-gal .t{position:absolute;inset:auto 0 0 0;padding:8px;background:linear-gradient(transparent,rgba(0,0,0,.7));color:#fff;font-size:13px;font-weight:700}' +
    '.pf-gal>.pf-txt{cursor:default;padding:14px;color:#fff;display:flex;flex-direction:column;justify-content:center}' +
    '.pf-fil{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;align-items:center}.pf-fil input{flex:1 1 200px;border:1px solid #cbd5e1;border-radius:999px;padding:9px 14px;font:inherit}' +
    '.pf-cat{border:1px solid #e2e8f0;background:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;cursor:pointer}.pf-cat.on{background:var(--pf,#12263F);color:#fff;border-color:var(--pf,#12263F)}' +
    '.pf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}' +
    '.pf-p{border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;background:#fff;display:flex;flex-direction:column}' +
    '.pf-p .im{aspect-ratio:1;background:#f8fafc center/cover no-repeat;display:grid;place-items:center;font-size:40px}' +
    '.pf-p .bd{padding:9px;display:flex;flex-direction:column;gap:4px;flex:1}.pf-p .n{font-weight:700;font-size:14px;line-height:1.25}.pf-p .d{font-size:12px;color:#64748b;line-height:1.3;max-height:3.9em;overflow:hidden}' +
    '.pf-p .pr{font-weight:900;font-size:18px;color:var(--pf,#12263F);margin-top:auto}.pf-p .pf-b{justify-content:center;padding:7px;font-size:13px}' +
    '.pf-srv{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}.pf-srv .pf-p{flex-direction:row}.pf-srv .im{width:96px;aspect-ratio:auto;flex:none}' +
    '.pf-jg{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.pf-j{border-radius:18px;overflow:hidden;border:1px solid #e2e8f0;background:linear-gradient(160deg,#faf5ff,#fff)}' +
    '.pf-j .im{height:140px;background:#7c3aed center/cover;display:grid;place-items:center;font-size:48px}.pf-j .bd{padding:12px;display:flex;flex-direction:column;gap:6px}' +
    '.pf-op{border-left:4px solid #f59e0b;padding:8px 12px;margin:8px 0;background:#fffbeb;border-radius:8px}' +
    '.pf-vacio{color:#64748b;font-size:14px;padding:6px 0}.pf-mas{display:block;margin:12px auto 0}' +
    '.pf-zoom{position:fixed;inset:0;z-index:9100;background:rgba(0,0,0,.9);display:flex;align-items:center;justify-content:center;padding:10px}.pf-zoom img,.pf-zoom video{max-width:100%;max-height:100%;border-radius:8px}' +
    '.pf-carga{padding:60px 0;text-align:center;color:#64748b;font-size:16px}.pf-carga b{display:block;font-size:46px;animation:pfp 1s ease-in-out infinite}@keyframes pfp{50%{transform:scale(1.2)}}' +
    '@media(max-width:600px){.pf-ban{height:110px}.pf-logo{width:88px;height:88px;border-radius:22px;font-size:36px}.pf-cab{margin-top:-44px;padding:0 14px}.pf-det{padding:10px 14px 16px}.pf-grid{grid-template-columns:repeat(2,1fr)}}';
  function estilos() { if (document.getElementById('pf_css')) return; var s = document.createElement('style'); s.id = 'pf_css'; s.textContent = CSS; document.head.appendChild(s); }

  var P = null;
  function datosMapa(cod) {
    try { var L = (window.MP && MP.data && MP.data.tiendas) || []; return L.find(function (x) { return (x.codigo || '') === (cod || ''); }) || null; } catch (e) { return null; }
  }
  function datosDir(cod) {
    try { var L = (window.DIR && DIR.lista) || []; return L.find(function (x) { return x.codigo === cod; }) || null; } catch (e) { return null; }
  }
  function enlace(cod) {
    var b = location.origin + location.pathname;
    return b + '?perfil=' + encodeURIComponent(cod || 'principal');
  }

  function cerrar(sinHistoria) {
    var o = document.getElementById('pf_ov'); if (o) o.remove();
    document.documentElement.style.overflow = '';
    if (!sinHistoria && P && P.empujado) { P.empujado = false; try { history.back(); } catch (e) { } }
    P = null;
  }
  window.addEventListener('popstate', function () { if (document.getElementById('pf_ov')) { if (P) P.empujado = false; cerrar(true); } });

  window.mmPerfilAbrir = function (cod, tm) {
    estilos(); cod = cod === 'principal' ? '' : (cod || '');
    var viejo = document.getElementById('pf_ov'); if (viejo) viejo.remove();
    var base = tm || datosMapa(cod) || {}, dir = datosDir(cod) || {};
    P = { cod: cod, base: base, dir: dir, empujado: false };
    var o = document.createElement('div'); o.id = 'pf_ov';
    o.innerHTML = '<div class="pf-top"><button class="pf-b" data-x>← Volver</button><b>' + E(base.nombre || dir.nombre || 'Tienda') + '</b><button class="pf-b" data-sh>🔗 Compartir</button></div><div class="pf-in"><div class="pf-carga"><b>🏪</b>Cargando la tienda…</div></div>';
    document.body.appendChild(o); document.documentElement.style.overflow = 'hidden';
    try { if (!/[?&]perfil=/.test(location.search)) { history.pushState({ pf: 1 }, '', enlace(cod).replace(location.origin, '')); P.empujado = true; } } catch (e) { }
    o.querySelector('[data-x]').onclick = function () { cerrar(); if (/[?&]perfil=/.test(location.search)) try { history.replaceState({}, '', location.pathname); } catch (e) { } };
    o.querySelector('[data-sh]').onclick = function () { compartir(); };
    var p0 = P;
    Promise.all([
      pub(cod, 'getTienda', []).catch(function () { return null; }),
      pub(cod, 'juegosActivos', []).catch(function () { return null; }),
      llamar('tiendaOpiniones', [cod]).catch(function () { return null; }),
      pub(cod, 'pantallaPublica', []).catch(function () { return null; }),
      llamar('tiendaInfo', [cod]).catch(function () { return null; })
    ]).then(function (r) {
      if (P !== p0) return;
      P.tienda = r[0]; P.juegos = r[1]; P.op = r[2]; P.pant = r[3]; P.info = r[4];
      if (!P.tienda) { o.querySelector('.pf-in').innerHTML = '<div class="pf-carga"><b>😕</b>No se pudo abrir esta tienda. Probá de nuevo en un rato.</div>'; return; }
      pintar(o);
    });
  };

  function compartir() {
    if (!P) return;
    var nom = (P.base.nombre || (P.tienda && P.tienda.empresa && P.tienda.empresa.nombre) || 'esta tienda'), u = enlace(P.cod);
    if (navigator.share) { navigator.share({ title: nom, text: 'Mirá ' + nom + ' en Mi mundo', url: u }).catch(function () { }); return; }
    try { navigator.clipboard.writeText(u); aviso('🔗 Enlace copiado: ' + u); } catch (e) { prompt('Copiá el enlace:', u); }
  }
  function entrarTienda(despues) {
    var cod = P && P.cod; cerrar();
    if (/[?&]perfil=/.test(location.search)) try { history.replaceState({}, '', location.pathname); } catch (e) { }
    if (typeof mbIrTienda0 === 'function') mbIrTienda0(cod ? { codigo: cod } : { codigo: '', nombre: '' });
    else if (cod && typeof dirIr === 'function') dirIr(cod);
    else if (typeof go === 'function') go('shop');
    if (despues) setTimeout(despues, 1500);
  }
  function abrirJuegos() {
    var b = [].slice.call(document.querySelectorAll('#nav button, nav button, .nb')).find(function (x) { return /Juegos|sorteos/i.test(x.textContent); });
    if (b) b.click();
  }

  function pintar(o) {
    var T = P.tienda, base = P.base, dir = P.dir, info = P.info || {}, tema = info.tema || {};
    var emp = T.empresa || {}, nombre = base.nombre || tema.nombreMostrar || dir.nombre || info.nombre || emp.nombre || 'Tienda';
    var rubro = base.rubro || dir.rubro || info.rubro || '';
    var col = base.color || dir.color || (tema.colores && (tema.colores.navy || tema.colores.orange)) || '#12263F';
    var col2 = (tema.colores && tema.colores.orange) || '#FF7A18';
    var logo = base.logo || dir.logo || tema.logoUrl || T.logo || '';
    var desc = dir.descripcion || '', direc = base.direccion || dir.direccion || '';
    var prods = (T.productos || []).filter(function (p) { return p.Visible !== 'NO'; });
    var serv = prods.filter(function (p) { return p.Tipo === 'Servicio'; }), bienes = prods.filter(function (p) { return p.Tipo !== 'Servicio'; });
    var jg = (P.juegos && P.juegos.activos) || [];
    var pant = (Array.isArray(P.pant) ? P.pant : (P.pant && P.pant.items) || []).filter(function (x) { return x && (x.tipo === 'imagen' || x.tipo === 'video' || x.tipo === 'texto') && x.activo !== false; }).slice(0, 20);
    var op = P.op || {}, ben = base.beneficios || [];
    var wa = String(emp.wa || '').replace(/\D/g, ''), tel = String(emp.tel || '').trim();
    if (wa && wa.length <= 10) wa = '549' + wa.replace(/^0/, '');
    o.style.setProperty('--pf', col); o.style.setProperty('--pf2', col2);
    o.querySelector('.pf-top b').textContent = nombre;
    var hayPromo = !!(T.promo || pant.length || ben.length || base.promo);
    var secs = [];
    if (hayPromo) secs.push(['pf_s_pro', '🔥 Promociones']);
    if (bienes.length) secs.push(['pf_s_prod', '🛍️ Productos']);
    if (serv.length) secs.push(['pf_s_serv', '🧰 Servicios']);
    if (jg.length) secs.push(['pf_s_jg', '🎁 Sorteos']);
    secs.push(['pf_s_op', '⭐ Opiniones']);
    var h = '<div class="pf-hero"><div class="pf-ban"></div><div class="pf-cab">' +
      (logo ? '<img class="pf-logo" src="' + E(foto(logo)) + '" alt="" style="background:' + E(col) + '" onerror="this.removeAttribute(\'src\')">' : '<div class="pf-logo" style="background:' + E(col) + '">' + (base.principal ? '★' : E(nombre.charAt(0).toUpperCase())) + '</div>') +
      '<div class="pf-nom"><h1>' + E(nombre) + '</h1>' + (rubro ? '<div class="pf-rub">' + E(rubro) + '</div>' : '') +
      (op.prom != null ? '<div><span class="pf-est">' + estrellas(op.prom) + '</span> <span style="color:#64748b;font-size:13px">' + op.prom + ' de 5 · ' + (op.n || 0) + ' opiniones</span></div>' : '') + '</div></div>' +
      '<div class="pf-det">' + (desc ? '<p class="pf-desc">' + E(desc) + '</p>' : '') +
      '<div class="pf-chips">' + (direc ? '<span class="pf-chip">📍 ' + E(direc) + '</span>' : '') + (emp.ciudad && !direc ? '<span class="pf-chip">📍 ' + E(emp.ciudad) + '</span>' : '') +
      (base.promo ? '<span class="pf-chip o">🔥 Ofertas activas</span>' : '') + ben.map(function (b) { return '<span class="pf-chip g">🎁 ' + E(b) + '</span>'; }).join('') +
      (bienes.length ? '<span class="pf-chip">🛍️ ' + bienes.length + ' productos</span>' : '') + (serv.length ? '<span class="pf-chip">🧰 ' + serv.length + ' servicios</span>' : '') + (jg.length ? '<span class="pf-chip">🎁 ' + jg.length + ' sorteo' + (jg.length === 1 ? '' : 's') + '</span>' : '') + '</div>' +
      '<div class="pf-acc"><button class="pf-b p" data-ent>🛒 Entrar a la tienda y comprar</button>' +
      (wa ? '<a class="pf-b wa" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + encodeURIComponent('Hola ' + nombre + ', te escribo desde Mi mundo 👋') + '">💬 WhatsApp</a>' : '') +
      (tel ? '<a class="pf-b" href="tel:' + E(tel.replace(/[^\d+]/g, '')) + '">📞 Llamar</a>' : '') +
      (base.lat != null && base.lat !== '' ? '<a class="pf-b" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + base.lat + ',' + base.lng + '">📍 Cómo llegar</a>' : '') +
      '<button class="pf-b" data-sh2>🔗 Compartir</button></div></div></div>' +
      '<nav class="pf-nav">' + secs.map(function (s) { return '<a href="#' + s[0] + '" data-go="' + s[0] + '">' + s[1] + '</a>'; }).join('') + '</nav>';
    // promociones
    if (hayPromo) {
      h += '<section class="pf-sec" id="pf_s_pro"><h2>🔥 Promociones' + (pant.length > 2 ? ' <small>deslizá para ver más →</small>' : '') + '</h2>' + (T.promo ? '<div class="pf-promo">' + E(T.promo) + '</div>' : '') +
        (pant.length ? '<div class="pf-gal">' + pant.map(function (x, i) {
          if (x.tipo === 'texto') return '<div class="pf-txt">' + (x.titulo ? '<b style="font-size:18px">' + E(x.titulo) + '</b>' : '') + '<span>' + E(x.texto || '') + '</span></div>';
          if (x.tipo === 'video') return '<div data-z="' + i + '"><video src="' + E(vidSrc(x.url)) + '" muted playsinline loop autoplay preload="metadata"></video>' + (x.titulo ? '<div class="t">' + E(x.titulo) + '</div>' : '') + '</div>';
          return '<div data-z="' + i + '"><img loading="lazy" src="' + E(foto(x.url)) + '" alt="">' + (x.titulo ? '<div class="t">' + E(x.titulo) + '</div>' : '') + '</div>';
        }).join('') + '</div>' : '') +
        (!T.promo && !pant.length && ben.length ? '<p class="pf-vacio">Beneficios de la tienda: ' + ben.map(E).join(' · ') + '</p>' : '') + '</section>';
    }
    if (bienes.length) h += '<section class="pf-sec" id="pf_s_prod"><h2>🛍️ Productos <small>' + bienes.length + '</small></h2><div class="pf-fil"><input data-q placeholder="🔎 Buscar en esta tienda…"></div><div class="pf-fil" data-cats></div><div class="pf-grid" data-gp></div><button class="pf-b pf-mas" data-mas style="display:none">Ver más productos</button></section>';
    if (serv.length) h += '<section class="pf-sec" id="pf_s_serv"><h2>🧰 Servicios <small>' + serv.length + '</small></h2><div class="pf-srv">' + serv.slice(0, 40).map(function (p) { return tarjeta(p, true); }).join('') + '</div></section>';
    if (jg.length) h += '<section class="pf-sec" id="pf_s_jg"><h2>🎁 Sorteos y juegos</h2><div class="pf-jg">' + jg.map(function (g) {
      var ico = { ruleta: '🎡', rasca: '🎟️', rifa: '🎫', sorteo: '🎁' }[g.Tipo] || '🎁', prem = (g.Premios || []).map(function (x) { return typeof x === 'string' ? x : x.n; }).filter(Boolean).slice(0, 4);
      return '<div class="pf-j"><div class="im" style="' + (g.Imagen ? 'background-image:url(\'' + E(foto(g.Imagen)) + '\')' : '') + '">' + (g.Imagen ? '' : ico) + '</div><div class="bd"><b style="font-size:16px">' + ico + ' ' + E(g.Titulo || 'Sorteo') + '</b>' +
        (g.Descripcion ? '<div style="font-size:13px;color:#475569">' + E(String(g.Descripcion).slice(0, 180)) + '</div>' : '') +
        (prem.length ? '<div style="font-size:13px"><b>Premios:</b> ' + prem.map(E).join(' · ') + '</div>' : '') +
        (g.HastaL ? '<div style="font-size:12px;color:#7c3aed;font-weight:700">⏰ Hasta ' + E(g.HastaL) + '</div>' : '') +
        '<button class="pf-b p" data-jg style="justify-content:center">Participar</button></div></div>';
    }).join('') + '</div></section>';
    h += '<section class="pf-sec" id="pf_s_op"><h2>⭐ Opiniones</h2>' + (op.prom != null ? '<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><b style="font-size:34px">' + op.prom + '</b><div><div class="pf-est">' + estrellas(op.prom) + '</div><div style="color:#64748b;font-size:13px">' + (op.n || 0) + ' opiniones</div></div></div>' : '<p class="pf-vacio">Todavía no tiene opiniones. ¡Comprá y contá cómo te fue!</p>') +
      ((op.comentarios || []).slice(0, 6).map(function (c) {
        var tx = c.c || c.comentario || c.Comentario || c.texto || '', qn = c.u || c.usuario || c.Usuario || c.nombre || '', st = c.e || c.estrellas || c.Estrellas;
        return tx ? '<div class="pf-op">' + (st ? '<span class="pf-est" style="font-size:14px">' + estrellas(+st) + '</span> ' : '') + '<b>' + E(qn) + '</b><div style="font-size:14px">' + E(tx) + '</div></div>' : '';
      }).join('')) + '</section>' +
      '<p style="text-align:center;color:#94a3b8;font-size:12px;margin-top:20px">Perfil de ' + E(nombre) + ' en <b>Mi mundo tienda en línea</b></p>';
    var cont = o.querySelector('.pf-in'); cont.innerHTML = h;
    cont.querySelector('[data-ent]').onclick = function () { entrarTienda(); };
    cont.querySelector('[data-sh2]').onclick = compartir;
    cont.querySelectorAll('[data-jg]').forEach(function (b) { b.onclick = function () { entrarTienda(abrirJuegos); }; });
    cont.querySelectorAll('[data-go]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var s = document.getElementById(a.getAttribute('data-go')); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
    cont.querySelectorAll('[data-z]').forEach(function (d) {
      d.onclick = function () {
        var x = pant[+d.getAttribute('data-z')], z = document.createElement('div'); z.className = 'pf-zoom';
        z.innerHTML = x.tipo === 'video' ? '<video src="' + E(vidSrc(x.url)) + '" controls autoplay playsinline></video>' : '<img src="' + E(foto(x.url).replace(/sz=w\d+/, 'sz=w1600')) + '" alt="">';
        z.onclick = function (e) { if (e.target === z || e.target.tagName === 'IMG') z.remove(); }; document.body.appendChild(z);
      };
    });
    cont.addEventListener('click', function (e) { var b = e.target.closest('[data-comprar]'); if (b) entrarTienda(); });
    if (bienes.length) productos(cont, bienes);
  }
  function vidSrc(u) { var m = String(u || '').match(/(?:\/d\/|id=)([\w-]{20,})/); return m && /drive\.google/.test(u) ? 'https://drive.google.com/uc?export=download&id=' + m[1] : u; }
  function tarjeta(p, srv) {
    var im = p.Imagen ? foto(p.Imagen) : '';
    return '<div class="pf-p"><div class="im" style="' + (im ? 'background-image:url(\'' + E(im) + '\')' : '') + '">' + (im ? '' : (srv ? '🧰' : '📦')) + '</div><div class="bd"><div class="n">' + E(p.Nombre) + '</div>' +
      (p.Descripcion ? '<div class="d">' + E(p.Descripcion) + '</div>' : '') + (Number(p.PrecioUnidad) > 0 ? '<div class="pr">' + E(plata(p.PrecioUnidad)) + '</div>' : '<div class="pr" style="font-size:14px">Consultar</div>') +
      '<button class="pf-b" data-comprar>' + (srv ? '📅 Pedir' : '🛒 Comprar') + '</button></div></div>';
  }
  function productos(cont, L) {
    var cats = Array.from(new Set(L.map(function (p) { return p.Categoria; }).filter(Boolean))).sort(), cat = '', q = '', ver = 24;
    var gp = cont.querySelector('[data-gp]'), mas = cont.querySelector('[data-mas]'), cb = cont.querySelector('[data-cats]');
    cb.innerHTML = cats.length > 1 ? '<button class="pf-cat on" data-c="">Todo</button>' + cats.map(function (c) { return '<button class="pf-cat" data-c="' + E(c) + '">' + E(c) + '</button>'; }).join('') : '';
    if (!cb.innerHTML) cb.style.display = 'none';
    function pinta() {
      var f = L.filter(function (p) { return (!cat || p.Categoria === cat) && (!q || (p.Nombre + ' ' + (p.Descripcion || '') + ' ' + (p.Categoria || '')).toLowerCase().indexOf(q) >= 0); });
      gp.innerHTML = f.length ? f.slice(0, ver).map(function (p) { return tarjeta(p); }).join('') : '<p class="pf-vacio">No hay productos con ese filtro.</p>';
      mas.style.display = f.length > ver ? '' : 'none';
    }
    cb.onclick = function (e) { var b = e.target.closest('[data-c]'); if (!b) return; cat = b.getAttribute('data-c'); cb.querySelectorAll('.pf-cat').forEach(function (x) { x.classList.toggle('on', x === b); }); ver = 24; pinta(); };
    cont.querySelector('[data-q]').oninput = function () { q = this.value.trim().toLowerCase(); ver = 24; pinta(); };
    mas.onclick = function () { ver += 24; pinta(); };
    pinta();
  }

  // ---------- Al tocar una tienda en el mapa se abre su perfil ----------
  (function engancharMapa() {
    if (typeof window.mbIrTienda !== 'function') return setTimeout(engancharMapa, 700);
    if (window.mbIrTienda.__perfil) return;
    window.mbIrTienda0 = window.mbIrTienda;
    window.mbIrTienda = function (t) {
      try { if (window.MP && MP.iw && MP.iw.close) MP.iw.close(); } catch (e) { }
      window.mmPerfilAbrir((t && t.codigo) || '', t || {});
    };
    window.mbIrTienda.__perfil = 1;
  })();
  // ---------- Botón «Ver perfil» en las tarjetas de tiendas de la portada ----------
  new MutationObserver(function () {
    var box = document.getElementById('dir_box'); if (!box || box.__pf) return; box.__pf = 1;
    box.querySelectorAll('button[onclick^="dirIr("]').forEach(function (b) {
      var m = String(b.getAttribute('onclick')).match(/dirIr\('([^']*)'\)/); if (!m) return;
      var v = document.createElement('button'); v.className = 'btn ghost sm'; v.textContent = '👤 Ver perfil'; v.onclick = function () { window.mmPerfilAbrir(m[1]); };
      b.parentNode.insertBefore(v, b);
    });
  }).observe(document.documentElement, { childList: true, subtree: true });
  // ---------- Enlace directo: …/app?perfil=codigo ----------
  (function enlaceDirecto() {
    var m = location.search.match(/[?&]perfil=([^&]+)/); if (!m) return;
    var cod = decodeURIComponent(m[1]), n = 0;
    (function esperar() {
      if (typeof api === 'function' && typeof S !== 'undefined' && document.getElementById('app')) return setTimeout(function () { window.mmPerfilAbrir(cod); }, 600);
      if (++n < 60) setTimeout(esperar, 300);
    })();
  })();
})();
