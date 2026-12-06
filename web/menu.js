/* =====================================================================
   🧭 Panel ordenado: menú lateral por categorías + accesos rápidos.
   No reemplaza ninguna pestaña: toma los botones que ya arma el panel
   (incluidos los que agregan otros módulos) y los ordena por categoría.
   Cada botón sigue haciendo exactamente lo mismo que antes.
   ===================================================================== */
(function () {
  if (window.__mmMenu) return; window.__mmMenu = 1;
  var GRUPOS = [
    { id: 'inicio', n: '🏠 Inicio', re: /^inicio$/ },
    { id: 'ventas', n: '🛒 Ventas y atención', re: /punto de venta|^pedidos|pedido compartido|mi turno|repartos|expendedora|^mapa$|ubicaci[oó]n en vivo|recorrido|^clientes|^visitas/ },
    { id: 'mensajes', n: '💬 Mensajes y reseñas', re: /^mensajes|rese[nñ]as|^avisos|notificaciones/ },
    { id: 'catalogo', n: '🏷️ Catálogo y precios', re: /^productos|cat[aá]logo|consultar precios|comparar precios|importar precios/ },
    { id: 'compras', n: '🚚 Compras y proveedores', re: /^compras|factura con ia|proveedor/ },
    { id: 'finanzas', n: '💵 Finanzas y caja', re: /egresos|alquileres|comisiones|cobros online|abonos|m[oó]dulos y pagos|informes|desempe[nñ]o|caja/ },
    { id: 'marketing', n: '📣 Marketing y fidelización', re: /marketing|pantalla|redes sociales|juegos y sorteos|^sorteos|canje de puntos|validar premios|premios|puntos/ },
    { id: 'equipo', n: '👥 Equipo', re: /usuarios|vendedores|asistencia|permisos|personal/ },
    { id: 'sistema', n: '⚙️ Mi tienda y sistema', re: /mi tienda|config|perfil|archivos importantes|mis datos|creador|desarrollo/ }
  ];
  var RAPIDOS_DEF = ['punto de venta', 'pedidos', 'mi turno', 'productos'];
  function limpio(t) { return String(t || '').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}⭐⬆↔-↪⌨⏏⏩-⏺Ⓜ▪-◾⤴⤵〰〽㊗㊙]/gu, '').replace(/\s+/g, ' ').trim(); }
  function clave(t) { return limpio(t).replace(/\d+$/, '').trim().toLowerCase(); }
  function grupoDe(k) { for (var i = 0; i < GRUPOS.length; i++) if (GRUPOS[i].re.test(k)) return GRUPOS[i].id; return 'otros'; }
  function usoLeer() { try { return JSON.parse(localStorage.getItem('mm_menu_uso') || '{}'); } catch (e) { return {}; } }
  function usoSumar(k) { var u = usoLeer(); u[k] = (u[k] || 0) + 1; try { localStorage.setItem('mm_menu_uso', JSON.stringify(u)); } catch (e) { } }
  function abiertos() { try { return JSON.parse(localStorage.getItem('mm_menu_abiertos') || '{}'); } catch (e) { return {}; } }
  function abrirGrupo(id, v) { var a = abiertos(); a[id] = v; try { localStorage.setItem('mm_menu_abiertos', JSON.stringify(a)); } catch (e) { } }

  var CSS = '' +
    '#mmn{display:grid;grid-template-columns:250px minmax(0,1fr);gap:14px;align-items:start}' +
    '#mmn_side{position:sticky;top:8px;background:var(--card,#fff);border:1px solid var(--line,#e2e8f0);border-radius:16px;padding:8px;max-height:calc(100vh - 16px);overflow:auto}' +
    '#mmn_side .g{border-radius:12px;margin:2px 0}' +
    '#mmn_side .gh{display:flex;align-items:center;gap:6px;width:100%;border:0;background:none;padding:9px 10px;border-radius:10px;font:inherit;font-weight:800;font-size:14px;color:var(--navy,#12263F);cursor:pointer;text-align:left}' +
    '#mmn_side .gh:hover{background:rgba(0,0,0,.04)}#mmn_side .gh span{flex:1}#mmn_side .gh i{font-style:normal;font-size:11px;opacity:.6;transition:transform .2s}' +
    '#mmn_side .g.on .gh i{transform:rotate(90deg)}#mmn_side .gb{display:none;padding:0 0 4px 10px}#mmn_side .g.on .gb{display:block}' +
    '#mmn_side .it{display:flex;align-items:center;gap:6px;width:100%;border:0;border-left:2px solid var(--line,#e2e8f0);background:none;padding:7px 10px;font:inherit;font-size:14px;color:var(--ink,#0f172a);cursor:pointer;text-align:left;border-radius:0 8px 8px 0}' +
    '#mmn_side .it:hover{background:rgba(0,0,0,.04)}#mmn_side .it.on{border-left-color:var(--orange,#FF7A18);background:rgba(255,122,24,.1);font-weight:800}' +
    '#mmn_side .it b{margin-left:auto;background:#e5484d;color:#fff;border-radius:99px;padding:0 7px;font-size:11px}' +
    '#mmn_side .solo{font-weight:800;color:var(--navy,#12263F);border-left:0;padding:9px 10px;border-radius:10px}' +
    '#mmn_main{min-width:0}' +
    '#mmn_rap{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}' +
    '#mmn_rap button{flex:1 1 150px;border:0;border-radius:14px;padding:12px 10px;font:inherit;font-weight:800;font-size:14px;color:#fff;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.12);display:flex;align-items:center;justify-content:center;gap:6px}' +
    '#mmn_rap button:nth-child(1){background:linear-gradient(135deg,#475569,#64748b)}#mmn_rap button:nth-child(2){background:linear-gradient(135deg,#f97316,#ec4899)}#mmn_rap button:nth-child(3){background:linear-gradient(135deg,#7c3aed,#6366f1)}#mmn_rap button:nth-child(4){background:linear-gradient(135deg,#15803d,#22c55e)}' +
    '#mmn_tit{font-size:13px;color:var(--mut,#64748b);margin:0 0 8px}' +
    '#mmn_menu{display:none}.mmn-cab{display:none!important}' +
    '.mmn-oculto{display:none!important}' +
    '@media(max-width:900px){#mmn{grid-template-columns:1fr}#mmn_side{position:fixed;inset:0 25% 0 0;z-index:9500;max-height:none;border-radius:0 18px 18px 0;transform:translateX(-105%);transition:transform .25s;box-shadow:0 0 0 100vmax rgba(15,23,42,0);padding-top:12px}' +
    '.mmn-cab{display:flex!important}#mmn_side.ab{transform:none;box-shadow:0 0 0 100vmax rgba(15,23,42,.45)}' +
    '#mmn_menu{display:flex;align-items:center;gap:8px;width:100%;border:1px solid var(--line,#e2e8f0);background:var(--card,#fff);border-radius:14px;padding:11px 14px;font:inherit;font-weight:800;font-size:15px;color:var(--navy,#12263F);margin:0 0 10px;cursor:pointer}' +
    '#mmn_menu span{flex:1;text-align:left;font-weight:600;color:var(--mut,#64748b);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}' +
    '@media(max-width:480px){#mmn_side{inset:0 12% 0 0}#mmn_rap button{flex-basis:calc(50% - 4px);padding:11px 6px;font-size:13px}}';
  function estilos() { if (document.getElementById('mmn_css')) return; var s = document.createElement('style'); s.id = 'mmn_css'; s.textContent = CSS; document.head.appendChild(s); }

  // Junta los botones de la barra de pestañas (sin repetir)
  function botones(tabs) {
    var vistos = {}, L = [];
    [].slice.call(tabs.querySelectorAll('button')).forEach(function (b) {
      if (b.closest('#mmn_side')) return;
      var txt = limpio(b.textContent), k = clave(b.textContent); if (!k) return;
      if (window.mmDevOculta && window.mmDevOculta(k)) return;
      var badge = (b.querySelector('b') && b.querySelector('b').textContent) || '';
      if (vistos[k]) { b.classList.add('mmn-dup'); return; }
      vistos[k] = 1;
      L.push({ b: b, k: k, txt: txt.replace(new RegExp(badge.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'), '').trim(), emoji: (String(b.textContent).match(/^[^\wÁÉÍÓÚáéíóúÑñ]+/) || [''])[0].trim(), badge: badge, on: b.classList.contains('on'), g: grupoDe(k) });
    });
    return L;
  }
  function armar() {
    var app = document.getElementById('app'), tabs = app && app.querySelector('.tabs'), pb = document.getElementById('pb');
    if (!tabs || !pb || !(typeof S !== "undefined" && S) || !S.user || S.user.Rol === 'cliente') return;
    var L = botones(tabs); if (L.length < 7) return;   // pocas pestañas: se deja como estaba
    estilos();
    var cont = document.getElementById('mmn');
    if (!cont) {
      cont = document.createElement('div'); cont.id = 'mmn';
      cont.innerHTML = '<aside id="mmn_side"></aside><div id="mmn_main"><button id="mmn_menu" type="button">☰ Menú <span></span></button><div id="mmn_rap"></div></div>';
      tabs.parentNode.insertBefore(cont, tabs);
      var main = cont.querySelector('#mmn_main'), sig = cont.nextSibling, mover = [];
      while (sig) { mover.push(sig); sig = sig.nextSibling; }
      mover.forEach(function (n) { if (n !== tabs) main.appendChild(n); });
      main.insertBefore(tabs, main.querySelector('#mmn_rap').nextSibling);
      cont.querySelector('#mmn_menu').onclick = function () { cont.querySelector('#mmn_side').classList.add('ab'); };
      document.addEventListener('click', function (e) { var s = document.getElementById('mmn_side'); if (s && s.classList.contains('ab') && !s.contains(e.target) && e.target.id !== 'mmn_menu' && !e.target.closest('#mmn_menu')) s.classList.remove('ab'); }, true);
    }
    if (!tabs.classList.contains('mmn-oculto')) tabs.classList.add('mmn-oculto');
    // ¿qué está abierto?
    var act = L.find(function (x) { return x.on; }) || L.find(function (x) { return (typeof S !== "undefined" && S) && S.tab && clave(S.tab) === x.k; });
    var ab = abiertos(), side = cont.querySelector('#mmn_side'), por = {};
    L.forEach(function (x) { (por[x.g] = por[x.g] || []).push(x); });
    var grupos = GRUPOS.concat([{ id: 'otros', n: '➕ Otras herramientas' }]).filter(function (g) { return por[g.id]; });
    side.innerHTML = '<div class="mmn-cab" style="display:flex;align-items:center;justify-content:space-between;padding:2px 6px 8px"><b style="color:var(--navy,#12263F)">Menú</b><button type="button" data-cerrar style="border:0;background:#f1f5f9;border-radius:50%;width:32px;height:32px;cursor:pointer">✕</button></div>' + grupos.map(function (g) {
      var its = por[g.id];
      if (g.id === 'inicio') return its.map(function (x) { return '<button type="button" class="it solo' + (x === act ? ' on' : '') + '" data-k="' + x.k + '">' + x.emoji + ' ' + x.txt + '</button>'; }).join('');
      var abierto = ab[g.id] != null ? ab[g.id] : (act && act.g === g.id);
      if (act && act.g === g.id) abierto = true;
      var badges = its.filter(function (x) { return x.badge; }).length;
      return '<div class="g' + (abierto ? ' on' : '') + '" data-g="' + g.id + '"><button type="button" class="gh"><span>' + g.n + '</span>' + (badges && !abierto ? '<b style="background:#e5484d;color:#fff;border-radius:99px;padding:0 7px;font-size:11px">•</b>' : '') + '<i>▶</i></button><div class="gb">' +
        its.map(function (x) { return '<button type="button" class="it' + (x === act ? ' on' : '') + '" data-k="' + x.k + '">' + (x.emoji ? x.emoji + ' ' : '') + x.txt + (x.badge ? '<b>' + x.badge + '</b>' : '') + '</button>'; }).join('') + '</div></div>';
    }).join('');
    var mapa = {}; L.forEach(function (x) { mapa[x.k] = x; });
    side.querySelector('[data-cerrar]').onclick = function () { side.classList.remove('ab'); };
    side.querySelectorAll('.gh').forEach(function (h) { h.onclick = function () { var g = h.parentNode, v = !g.classList.contains('on'); g.classList.toggle('on', v); abrirGrupo(g.getAttribute('data-g'), v); }; });
    side.querySelectorAll('[data-k]').forEach(function (it) {
      it.onclick = function () { var x = mapa[it.getAttribute('data-k')]; if (!x) return; usoSumar(x.k); side.classList.remove('ab'); x.b.click(); setTimeout(armar, 60); };
    });
    // accesos rápidos: los más usados (o los de siempre)
    var uso = usoLeer(), cand = L.filter(function (x) { return x.g !== 'inicio' && x.g !== 'sistema'; });
    cand.sort(function (a, b) { var ua = uso[a.k] || 0, ub = uso[b.k] || 0, da = RAPIDOS_DEF.indexOf(a.k), db = RAPIDOS_DEF.indexOf(b.k); if (ua !== ub) return ub - ua; return (da < 0 ? 99 : da) - (db < 0 ? 99 : db); });
    var rap = cont.querySelector('#mmn_rap');
    rap.innerHTML = cand.slice(0, 4).map(function (x) { return '<button type="button" data-k="' + x.k + '">' + (x.emoji || '•') + ' ' + x.txt + (x.badge ? ' <span style="background:#fff;color:#e5484d;border-radius:99px;padding:0 6px;font-size:11px">' + x.badge + '</span>' : '') + '</button>'; }).join('');
    rap.querySelectorAll('[data-k]').forEach(function (it) { it.onclick = function () { var x = mapa[it.getAttribute('data-k')]; if (x) { usoSumar(x.k); x.b.click(); setTimeout(armar, 60); } }; });
    var lab = cont.querySelector('#mmn_menu span'); if (lab) lab.textContent = act ? '· ' + act.txt : '';
  }
  // Se rearma cada vez que el panel se dibuja o le agregan botones
  var pend = null;
  function pedir() { clearTimeout(pend); pend = setTimeout(armar, 40); }
  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var t = muts[i].target;
      if (t.id === 'app' || (t.classList && t.classList.contains('tabs')) || (t.closest && t.closest('#app .tabs'))) { pedir(); return; }
    }
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  window.mmMenuArmar = armar;
})();
