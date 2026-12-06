
// =====================================================================
// 🧾 TOMA DE PEDIDOS DEL VENDEDOR · 📋 RECLAMOS Y SUGERENCIAS · 🔥 OFERTAS · 📲 APP DEL CLIENTE
// Datos nuevos en Neon: vp_reclamos, vp_ofertas, vp_pedcli (pedido ↔ cliente de la cartera)
// =====================================================================
function vpTid_() { return String((TEN_ && TEN_.id) || TENANT_PRINCIPAL); }
function vpTablas_() {
  const c = CacheService.getScriptCache(); if (c.get('VP_TAB3')) return;
  dbLote_([
    { query: "CREATE TABLE IF NOT EXISTS vp_reclamos (id TEXT PRIMARY KEY, tienda_id TEXT, ts TIMESTAMPTZ DEFAULT now(), tipo TEXT, autor_id TEXT, autor TEXT, autor_rol TEXT, cliente_id TEXT, cliente TEXT, producto TEXT, pedido_id TEXT, texto TEXT, foto TEXT, estado TEXT DEFAULT 'pendiente', respuesta TEXT, resuelto TIMESTAMPTZ)" },
    { query: 'CREATE INDEX IF NOT EXISTS vp_reclamos_t ON vp_reclamos (tienda_id, ts DESC)' },
    { query: 'CREATE TABLE IF NOT EXISTS vp_ofertas (tienda_id TEXT, producto_id TEXT, texto TEXT, precio_ant NUMERIC, hasta TEXT, ts TIMESTAMPTZ DEFAULT now(), PRIMARY KEY (tienda_id, producto_id))' },
    { query: 'CREATE TABLE IF NOT EXISTS vp_pedcli (pedido_id TEXT PRIMARY KEY, tienda_id TEXT, cliente_id TEXT, vendedor_id TEXT, ts TIMESTAMPTZ DEFAULT now())' },
    { query: 'CREATE INDEX IF NOT EXISTS vp_pedcli_c ON vp_pedcli (tienda_id, cliente_id)' }
  ]);
  c.put('VP_TAB3', '1', 21600);
}
function vpHoy_() { return Utilities.formatDate(new Date(), 'America/Argentina/Buenos_Aires', 'yyyy-MM-dd'); }

// ---------------- 🔥 Ofertas ----------------
function ofMapa_() {
  const ck = 'VP_OF_' + vpTid_(), c = CacheService.getScriptCache(), g = c.get(ck); if (g) return JSON.parse(g);
  vpTablas_(); const h = vpHoy_(), o = {};
  dbSql_('SELECT producto_id, texto, precio_ant, hasta FROM vp_ofertas WHERE tienda_id = $1', [vpTid_()]).forEach(r => {
    if (r.hasta && String(r.hasta) < h) return;
    o[r.producto_id] = { t: r.texto || '🔥 Oferta', ant: Number(r.precio_ant) || 0, h: r.hasta || '' };
  });
  try { c.put(ck, JSON.stringify(o), 120); } catch (e) { }
  return o;
}
function ofListar(tok) { sesion_(tok); return ofMapa_(); }
function ofGuardar(tok, pid, o, avisar) {
  const u = sesion_(tok); if (u.Rol !== 'admin') fail_('Solo el dueño puede marcar ofertas.'); vpTablas_();
  pid = String(pid || ''); const p = rows_(sh_('Productos')).find(x => x.ID === pid); if (!p) fail_('Producto no encontrado.');
  CacheService.getScriptCache().remove('VP_OF_' + vpTid_());
  if (!o) { dbSql_('DELETE FROM vp_ofertas WHERE tienda_id = $1 AND producto_id = $2', [vpTid_(), pid]); return { ok: 1 }; }
  const t = String(o.texto || '').replace(/\s+/g, ' ').trim().slice(0, 40) || '🔥 Oferta', ant = Math.max(0, num_(o.ant)), h = /^\d{4}-\d{2}-\d{2}$/.test(String(o.hasta || '')) ? o.hasta : '';
  dbSql_('INSERT INTO vp_ofertas (tienda_id, producto_id, texto, precio_ant, hasta) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (tienda_id, producto_id) DO UPDATE SET texto = EXCLUDED.texto, precio_ant = EXCLUDED.precio_ant, hasta = EXCLUDED.hasta, ts = now()', [vpTid_(), pid, t, ant || null, h]);
  let push = null;
  if (avisar) {
    const ti = tienda_(vpTid_()), url = ti && ti.ID !== TENANT_PRINCIPAL ? '/p/' + encodeURIComponent(ti.Codigo) : '/app?app=1';
    push = pushEnviar_({ todos: true, titulo: '🔥 ' + t + ' · ' + p.Nombre, cuerpo: 'Ahora a $' + num_(p.PrecioUnidad).toLocaleString('es-AR') + (ant ? ' (antes $' + ant.toLocaleString('es-AR') + ')' : '') + '. ¡Pedilo desde la app!', tag: 'of-' + pid, url: url });
  }
  return { ok: 1, enviados: push ? (push.enviados || 0) : null };
}
(function () { try { const _gt = getTienda; getTienda = function () { const r = _gt.apply(this, arguments); try { if (r && typeof r === 'object' && !Array.isArray(r)) r.ofertas = ofMapa_(); } catch (e) { } return r; }; } catch (e) { } })();

// ---------------- historial de compras ----------------
function vpHistorial_(peds) {
  const ids = {}; peds.forEach(p => { ids[p.ID] = 1; });
  const det = rows_(sh_('Detalle')).filter(d => ids[d.Pedido]);
  const por = {}, frec = {};
  det.forEach(d => {
    (por[d.Pedido] = por[d.Pedido] || []).push({ id: d.ProductoID, n: d.Nombre, modo: String(d.Modo || '').toLowerCase() === 'bulto' ? 'bulto' : 'unidad', cant: num_(d.Cantidad), pu: num_(d.PrecioUnit) });
    const f = frec[d.ProductoID] || (frec[d.ProductoID] = { id: d.ProductoID, n: d.Nombre, veces: 0, cant: 0, ult: '' });
    f.veces++; f.cant += num_(d.Cantidad);
  });
  peds.sort((a, b) => String(b.Fecha).localeCompare(String(a.Fecha)));
  peds.forEach(p => (por[p.ID] || []).forEach(it => { const f = frec[it.id]; if (f && !f.ult) f.ult = p.Fecha; }));
  return {
    pedidos: peds.slice(0, 30).map(p => ({ id: p.ID, fecha: p.Fecha, total: num_(p.Total), estado: p.Estado, items: por[p.ID] || [] })),
    frecuentes: Object.keys(frec).map(k => frec[k]).sort((a, b) => b.veces - a.veces || b.cant - a.cant).slice(0, 24)
  };
}

// ---------------- 🧾 Toma de pedidos (vendedor y dueño) ----------------
function vpCli_(u, cid) {
  const c = rows_(sh_('Clientes')).find(x => x.ID === cid); if (!c) fail_('Cliente no encontrado.');
  if (u.Rol !== 'admin' && c.VendedorID !== u.ID) fail_('Ese cliente pertenece a otro vendedor.'); return c;
}
function vpInicio(tok) {
  const u = sesion_(tok); exigir_(u, ['vendedor']);
  let cl = rows_(sh_('Clientes')); if (u.Rol !== 'admin') cl = cl.filter(x => x.VendedorID === u.ID);
  const prods = rows_(sh_('Productos')).filter(p => p.Visible === 'SI').map(p => ({
    ID: p.ID, Codigo: p.Codigo, Nombre: p.Nombre, Tipo: p.Tipo, Categoria: p.Categoria, Descripcion: String(p.Descripcion || '').slice(0, 160),
    PrecioUnidad: num_(p.PrecioUnidad), PrecioBulto: num_(p.PrecioBulto), UnidadesBulto: num_(p.UnidadesBulto), Stock: p.Stock === '' || p.Stock == null ? '' : num_(p.Stock), Imagen: p.Imagen
  }));
  const ck = 'VP_TOP_' + vpTid_(), cc = CacheService.getScriptCache(); let top = null; try { top = JSON.parse(cc.get(ck) || 'null'); } catch (e) { }
  if (!top) { top = {}; rows_(sh_('Detalle')).slice(-2000).forEach(d => { top[d.ProductoID] = (top[d.ProductoID] || 0) + 1; }); try { cc.put(ck, JSON.stringify(top), 900); } catch (e) { } }
  return {
    yo: { rol: u.Rol, nombre: u.Nombre || u.Usuario },
    clientes: cl.filter(c => String(c.Estado || '').toLowerCase() !== 'inactivo').map(c => ({ ID: c.ID, Nombre: c.Nombre, Telefono: c.Telefono, Direccion: c.Direccion, Notas: String(c.Notas || '').slice(0, 200), ubic: c.Lat !== '' && c.Lat != null && c.Lng !== '' && c.Lng != null })),
    productos: prods, ofertas: ofMapa_(), top: top, radio: (typeof radioVisita_ === 'function' ? radioVisita_() : 0)
  };
}
function vpCliente(tok, cid) {
  const u = sesion_(tok); exigir_(u, ['vendedor']); const c = vpCli_(u, cid); vpTablas_();
  const map = {}; dbSql_('SELECT pedido_id FROM vp_pedcli WHERE tienda_id = $1 AND cliente_id = $2', [vpTid_(), cid]).forEach(r => { map[r.pedido_id] = 1; });
  const nom = String(c.Nombre || '').trim().toLowerCase();
  const peds = rows_(sh_('Pedidos')).filter(p => map[p.ID] || (nom && String(p.Cliente || '').trim().toLowerCase() === nom && (!c.VendedorID || !p.VendedorID || p.VendedorID === c.VendedorID)));
  const h = vpHistorial_(peds);
  const rec = dbSql_('SELECT id, ts, tipo, texto, estado, respuesta FROM vp_reclamos WHERE tienda_id = $1 AND cliente_id = $2 ORDER BY ts DESC LIMIT 10', [vpTid_(), cid]);
  return { cliente: { ID: c.ID, Nombre: c.Nombre, Telefono: c.Telefono, Direccion: c.Direccion, Notas: c.Notas }, pedidos: h.pedidos, frecuentes: h.frecuentes, reclamos: rec };
}
function vpPedido(tok, d) {
  const u = sesion_(tok); exigir_(u, ['vendedor']); d = d || {};
  if (!d.clienteId) fail_('Elegí el cliente.');
  let r;
  if (u.Rol === 'admin') {   // el dueño carga sin control de distancia
    const c = vpCli_(u, d.clienteId);
    d.clienteNombre = c.Nombre; d.direccion = d.direccion || c.Direccion; d.telefono = d.telefono || c.Telefono; d.email = d.email || c.Email;
    d.lat = num_(c.Lat) || ''; d.lng = num_(c.Lng) || ''; if (c.VendedorID) d.vendedorId = c.VendedorID;
    r = crearPedido(tok, d);
  } else r = crearPedidoVendedor(tok, d);
  try { vpTablas_(); dbSql_('INSERT INTO vp_pedcli (pedido_id, tienda_id, cliente_id, vendedor_id) VALUES ($1, $2, $3, $4) ON CONFLICT (pedido_id) DO NOTHING', [r.id, vpTid_(), d.clienteId, u.ID]); } catch (e) { Logger.log(e); }
  return r;
}
function vpAppLink(tok) {
  const u = sesion_(tok); const t = tienda_(vpTid_());
  const base = 'https://www.mimundotienda.com' + (t && t.ID !== TENANT_PRINCIPAL ? '/p/' + encodeURIComponent(t.Codigo) : '/');
  const ref = u.Rol === 'vendedor' && u.Codigo ? 'ref=' + encodeURIComponent(u.Codigo) + '&' : '';
  return { web: base + '?' + ref + 'instalar=1', apk: 'https://github.com/MIMUNDO-sys/mimundo-pantalla/releases/latest/download/mimundo-tienda.apk', tienda: (t && (t.Nombre || t.Codigo)) || CFG.EMPRESA, vendedor: u.Nombre || u.Usuario };
}

// ---------------- 📲 App del cliente: frecuentes y último pedido ----------------
function vpMiHistorial(tok) {
  const u = sesion_(tok);
  const h = vpHistorial_(rows_(sh_('Pedidos')).filter(p => p.ClienteID === u.ID));
  return { pedidos: h.pedidos.slice(0, 10), frecuentes: h.frecuentes.slice(0, 12), ofertas: ofMapa_() };
}

// ---------------- 📋 Reclamos, sugerencias y observaciones ----------------
const REC_TIPOS_ = { reclamo: '⚠️ Reclamo', sugerencia: '💡 Sugerencia', observacion: '📝 Observación' };
function recCrear(tok, o) {
  const u = sesion_(tok); o = o || {}; vpTablas_();
  const tipo = REC_TIPOS_[o.tipo] ? o.tipo : 'observacion', texto = String(o.texto || '').trim().slice(0, 1000);
  if (texto.length < 3) fail_('Escribí qué pasó o qué sugerís.');
  const foto = String(o.foto || ''); if (foto && (!/^data:image\/(jpeg|png|webp);base64,/.test(foto) || foto.length > 450000)) fail_('La foto no es válida o es muy pesada.');
  let cid = '', cli = '';
  if (u.Rol === 'cliente') { cid = u.ID; cli = u.Nombre || u.Usuario; }
  else if (o.clienteId) { const c = rows_(sh_('Clientes')).find(x => x.ID === o.clienteId); if (c && (u.Rol === 'admin' || c.VendedorID === u.ID)) { cid = c.ID; cli = c.Nombre; } }
  const id = id_('REC'), autor = u.Nombre || u.Usuario;
  dbSql_('INSERT INTO vp_reclamos (id, tienda_id, tipo, autor_id, autor, autor_rol, cliente_id, cliente, producto, pedido_id, texto, foto) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)',
    [id, vpTid_(), tipo, u.ID, autor, u.Rol, cid, cli, String(o.producto || '').slice(0, 120), String(o.pedidoId || '').slice(0, 40), texto, foto]);
  try { pushEnviar_({ roles: ['admin'], titulo: REC_TIPOS_[tipo] + (cli ? ' · ' + cli : '') + (u.Rol !== 'cliente' ? ' (por ' + autor + ')' : ''), cuerpo: texto.slice(0, 140), tag: 'rec-' + id, url: '/app?rec=1' }); } catch (e) { }
  return { id: id };
}
function recListar(tok, estado) {
  const u = sesion_(tok); vpTablas_();
  let q = "SELECT id, ts, tipo, autor_id, autor, autor_rol, cliente_id, cliente, producto, pedido_id, texto, (foto IS NOT NULL AND foto <> '') AS hay_foto, estado, respuesta, resuelto FROM vp_reclamos WHERE tienda_id = $1";
  const p = [vpTid_()];
  if (u.Rol !== 'admin') { q += ' AND autor_id = $2'; p.push(u.ID); }
  if (estado === 'pendiente' || estado === 'resuelto') { p.push(estado); q += ' AND estado = $' + p.length; }
  return dbSql_(q + ' ORDER BY ts DESC LIMIT 200', p);
}
function recFoto(tok, id) {
  const u = sesion_(tok); vpTablas_();
  const r = dbSql_('SELECT foto, autor_id FROM vp_reclamos WHERE tienda_id = $1 AND id = $2', [vpTid_(), String(id || '')])[0];
  if (!r) fail_('No encontrado.'); if (u.Rol !== 'admin' && r.autor_id !== u.ID) fail_('Sin permiso.');
  return r.foto || '';
}
function recResolver(tok, id, estado, respuesta) {
  const u = sesion_(tok); if (u.Rol !== 'admin') fail_('Solo el dueño puede responder.'); vpTablas_();
  estado = estado === 'pendiente' ? 'pendiente' : 'resuelto'; respuesta = String(respuesta || '').trim().slice(0, 600);
  const r = dbSql_("UPDATE vp_reclamos SET estado = $1, respuesta = $2, resuelto = CASE WHEN $1 = 'resuelto' THEN now() ELSE NULL END WHERE tienda_id = $3 AND id = $4 RETURNING autor_id, tipo", [estado, respuesta, vpTid_(), String(id || '')])[0];
  if (!r) fail_('No encontrado.');
  if (respuesta) { try { pushEnviar_({ uids: [String(r.autor_id)], titulo: '✅ Te respondieron', cuerpo: respuesta.slice(0, 140), tag: 'rec-' + id }); } catch (e) { } }
  return { ok: 1 };
}
