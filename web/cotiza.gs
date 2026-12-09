
/* ===================== 🧩 PRODUCTO CONFIGURABLE + 📋 COTIZACIONES =====================
   El dueño relaciona complementos (del catálogo) a un producto. El cliente arma su combo,
   ve el total estimado y pide presupuesto (incluye pedidos especiales con medidas). */
function cotTablas_() {
  const c = CacheService.getScriptCache(); if (c.get('COT_T2')) return;
  dbLote_([
    { query: "CREATE TABLE IF NOT EXISTS prod_rel (tienda_id TEXT, producto_id TEXT, rel_id TEXT, orden INT DEFAULT 0, PRIMARY KEY (tienda_id, producto_id, rel_id))" },
    { query: "ALTER TABLE prod_rel ADD COLUMN IF NOT EXISTS extra_tipo TEXT" },
    { query: "ALTER TABLE prod_rel ADD COLUMN IF NOT EXISTS extra_val NUMERIC" },
    { query: "CREATE TABLE IF NOT EXISTS cotizaciones (id TEXT PRIMARY KEY, tienda_id TEXT, producto_id TEXT, producto TEXT, cliente_id TEXT, cliente TEXT, contacto TEXT, items TEXT, especial TEXT, estimado NUMERIC, estado TEXT DEFAULT 'pendiente', precio NUMERIC, respuesta TEXT, ts TIMESTAMPTZ DEFAULT now(), resp_ts TIMESTAMPTZ)" },
    { query: "CREATE INDEX IF NOT EXISTS cot_t ON cotizaciones (tienda_id, ts DESC)" },
    { query: "CREATE INDEX IF NOT EXISTS cot_c ON cotizaciones (cliente_id, ts DESC)" },
    { query: "CREATE TABLE IF NOT EXISTS destacados (tienda_id TEXT, producto_id TEXT, nombre TEXT, precio NUMERIC, img TEXT, tipo TEXT, codigo TEXT, tienda TEXT, orden INT DEFAULT 0, ts TIMESTAMPTZ DEFAULT now(), PRIMARY KEY (tienda_id, producto_id))" }
  ]);
  c.put('COT_T3', '1', 21600);
}
// datos de la tienda (código/nombre) para los destacados
function destTienda_(tid) {
  try { var t = rowsM_('Tiendas').find(function (x) { return x.ID === tid; }) || {}; return { codigo: String(t.Codigo || ''), nombre: String(t.Nombre || '') }; }
  catch (e) { return { codigo: '', nombre: '' }; }
}
function destTabla_() { var c = CacheService.getScriptCache(); if (c.get('DEST_T1')) return; dbSql_("CREATE TABLE IF NOT EXISTS destacados (tienda_id TEXT, producto_id TEXT, nombre TEXT, precio NUMERIC, img TEXT, tipo TEXT, codigo TEXT, tienda TEXT, orden INT DEFAULT 0, ts TIMESTAMPTZ DEFAULT now(), PRIMARY KEY (tienda_id, producto_id))", []); c.put('DEST_T1', '1', 21600); }
// ADMIN: los destacados de mi tienda (máx 3)
function destMios(tok) {
  const u = sesion_(tok); if (!u || (u.Rol !== 'admin' && u.Rol !== 'vendedor')) fail_('Solo el equipo de la tienda.'); destTabla_();
  const items = dbSql_('SELECT producto_id, nombre, precio, img, tipo FROM destacados WHERE tienda_id = $1 ORDER BY orden, producto_id LIMIT 3', [vpTid_()])
    .map(function (r) { return { id: r.producto_id, nombre: r.nombre || '', precio: Number(r.precio) || 0, img: r.img || '', tipo: r.tipo || 'Producto' }; });
  return { max: 3, n: items.length, ids: items.map(function (x) { return x.id; }), items: items };
}
// ADMIN: destacar / sacar un producto de la página principal (máx 3)
function destToggle(tok, o) {
  const u = sesion_(tok); if (!u || u.Rol !== 'admin') fail_('Solo el dueño de la tienda.'); destTabla_(); o = o || {};
  const tid = vpTid_(), pid = String(o.id || ''); if (!pid) fail_('Falta el producto.');
  if (o.on) {
    const n = Number((dbSql_('SELECT count(*) AS c FROM destacados WHERE tienda_id = $1', [tid])[0] || {}).c) || 0;
    const ya = dbSql_('SELECT 1 FROM destacados WHERE tienda_id = $1 AND producto_id = $2', [tid, pid]).length;
    if (!ya && n >= 3) fail_('Ya tenés 3 productos en la página principal. Sacá uno para agregar otro.');
    const ti = destTienda_(tid);
    dbSql_('INSERT INTO destacados (tienda_id, producto_id, nombre, precio, img, tipo, codigo, tienda, orden) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (tienda_id, producto_id) DO UPDATE SET nombre = $3, precio = $4, img = $5, tipo = $6, codigo = $7, tienda = $8',
      [tid, pid, String(o.nombre || '').slice(0, 90), cotNum_(o.precio), String(o.img || '').slice(0, 400), o.tipo === 'Servicio' ? 'Servicio' : 'Producto', ti.codigo, ti.nombre, n]);
  } else {
    dbSql_('DELETE FROM destacados WHERE tienda_id = $1 AND producto_id = $2', [tid, pid]);
  }
  return destMios(tok);
}
// PÚBLICO: destacados de todas las tiendas para la portada (máx 3 por tienda)
function destPortada() {
  destTabla_();
  const rows = dbSql_('SELECT tienda_id, producto_id, nombre, precio, img, tipo, codigo, tienda, orden FROM destacados ORDER BY tienda_id, orden, producto_id', []);
  const grupos = {}, orden = [];
  rows.forEach(function (r) {
    var k = r.tienda_id;
    if (!grupos[k]) { grupos[k] = { codigo: r.codigo || '', tienda: r.tienda || '', principal: r.tienda_id === TENANT_PRINCIPAL, productos: [] }; orden.push(k); }
    if (grupos[k].productos.length < 3) grupos[k].productos.push({ id: r.producto_id, nombre: r.nombre || '', precio: Number(r.precio) || 0, img: r.img || '', tipo: r.tipo || 'Producto' });
  });
  return orden.map(function (k) { return grupos[k]; }).filter(function (g) { return g.productos.length; });
}
// normaliza el recargo: tipo 'monto' | 'pct' | '' , valor >= 0
function cotExtra_(et, ev) {
  et = (et === 'monto' || et === 'pct') ? et : '';
  ev = Math.max(0, cotNum_(ev)); if (!et) ev = 0;
  if (et === 'pct') ev = Math.min(ev, 1000); // tope de cordura 1000%
  return { et: et, ev: ev };
}
// PÚBLICO: complementos de un producto con su recargo -> [{id, et, ev}]
function cotizRel(productoId) {
  cotTablas_();
  return dbSql_('SELECT rel_id, extra_tipo, extra_val FROM prod_rel WHERE tienda_id = $1 AND producto_id = $2 ORDER BY orden, rel_id', [vpTid_(), String(productoId || '')])
    .map(function (r) { return { id: r.rel_id, et: r.extra_tipo || '', ev: Number(r.extra_val) || 0 }; });
}
function cotizRelGuardar(tok, productoId, rels) {
  const u = sesion_(tok); if (!u || u.Rol !== 'admin') fail_('Solo el dueño de la tienda.'); cotTablas_();
  const pid = String(productoId || ''); if (!pid) fail_('Falta el producto.');
  // admite ['id', ...] (sin recargo) o [{id, et, ev}, ...]
  const list = (Array.isArray(rels) ? rels : []).map(function (x) {
    const o = (x && typeof x === 'object') ? x : { id: x };
    const ex = cotExtra_(o.et, o.ev);
    return { id: String(o.id || ''), et: ex.et, ev: ex.ev };
  }).filter(function (x) { return x.id && x.id !== pid; }).slice(0, 40);
  dbSql_('DELETE FROM prod_rel WHERE tienda_id = $1 AND producto_id = $2', [vpTid_(), pid]);
  list.forEach(function (r, i) { try { dbSql_('INSERT INTO prod_rel (tienda_id, producto_id, rel_id, orden, extra_tipo, extra_val) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING', [vpTid_(), pid, r.id, i, r.et, r.ev]); } catch (e) { } });
  try { CacheService.getScriptCache().remove('COT_REL_' + vpTid_() + '_' + pid); } catch (e) { }
  return { ok: 1, n: list.length };
}
function cotNum_(v) { var n = Number(v); return isFinite(n) ? n : 0; }
// PÚBLICO: el cliente pide presupuesto
function cotizarCrear(o) {
  cotTablas_(); o = o || {};
  var u = null; try { if (o.token) u = sesion_(o.token); } catch (e) { u = null; }
  const pid = String(o.productoId || ''), prod = String(o.producto || '').replace(/[<>]/g, '').slice(0, 80);
  const especial = String(o.especial || '').replace(/[<>]/g, '').trim().slice(0, 800);
  var items = [];
  try { items = (Array.isArray(o.items) ? o.items : []).slice(0, 60).map(function (x) { return { id: String(x.id || '').slice(0, 40), nombre: String(x.nombre || '').replace(/[<>]/g, '').slice(0, 80), precio: cotNum_(x.precio), cant: Math.max(1, Math.min(999, Math.floor(cotNum_(x.cant) || 1))) }; }); } catch (e) { }
  if (!items.length && !especial) fail_('Elegí al menos un ítem o escribí qué necesitás.');
  const cli = u ? String(u.Nombre || u.Usuario) : String(o.cliente || '').replace(/[<>]/g, '').trim().slice(0, 60);
  const contacto = u ? String(u.Telefono || u.Email || '') : String(o.contacto || '').replace(/[<>]/g, '').trim().slice(0, 60);
  if (!cli) fail_('Escribí tu nombre.');
  if (!u && contacto.replace(/\D/g, '').length < 6 && !/@/.test(contacto)) fail_('Dejá un WhatsApp o correo para que te contesten.');
  const C = CacheService.getScriptCache(), rk = 'COTR_' + String(u ? u.ID : contacto).replace(/\W/g, '').slice(0, 40), n = Number(C.get(rk) || 0);
  if (n >= 10) fail_('Mandaste muchas cotizaciones. Probá más tarde.'); C.put(rk, String(n + 1), 3600);
  const estimado = items.reduce(function (a, x) { return a + x.precio * x.cant; }, 0);
  const id = id_('COT');
  dbSql_('INSERT INTO cotizaciones (id, tienda_id, producto_id, producto, cliente_id, cliente, contacto, items, especial, estimado, estado) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)',
    [id, vpTid_(), pid, prod, u ? u.ID : '', cli, contacto, JSON.stringify(items), especial, estimado, 'pendiente']);
  try { pushEnviar_({ roles: ['admin'], titulo: '📋 Nueva cotización', cuerpo: cli + ' pide presupuesto' + (prod ? ' de ' + prod : '') + (estimado ? ' (~$' + estimado.toLocaleString('es-AR') + ')' : ''), tag: 'cot-' + id, url: '/?cotiz=1' }); } catch (e) { }
  try { logM_(vpTid_(), cli, 'COTIZACION', prod + ' ~' + estimado); } catch (e) { }
  return { ok: 1, id: id, estimado: estimado };
}
function cotPub_(r) { var items = []; try { items = JSON.parse(r.items || '[]'); } catch (e) { } return { id: r.id, producto: r.producto || '', items: items, especial: r.especial || '', estimado: Number(r.estimado) || 0, estado: r.estado || 'pendiente', precio: r.precio == null || r.precio === '' ? null : Number(r.precio), respuesta: r.respuesta || '', ts: r.ts, resp_ts: r.resp_ts || '' }; }
function cotizMias(tok) {
  const u = sesion_(tok); if (!u) fail_('Iniciá sesión.'); cotTablas_();
  return dbSql_('SELECT * FROM cotizaciones WHERE cliente_id = $1 ORDER BY ts DESC LIMIT 100', [u.ID]).map(cotPub_);
}
function cotizTienda(tok, estado) {
  const u = sesion_(tok); if (!u || (u.Rol !== 'admin' && u.Rol !== 'vendedor')) fail_('Solo el equipo de la tienda.'); cotTablas_();
  const p = [vpTid_()]; var q = 'SELECT * FROM cotizaciones WHERE tienda_id = $1'; if (estado) { p.push(String(estado)); q += ' AND estado = $' + p.length; }
  return dbSql_(q + ' ORDER BY ts DESC LIMIT 200', p).map(function (r) { return Object.assign(cotPub_(r), { cliente: r.cliente || '', contacto: r.contacto || '', clienteId: r.cliente_id || '' }); });
}
function cotizResponder(tok, id, o) {
  const u = sesion_(tok); if (!u || u.Rol !== 'admin') fail_('Solo el dueño de la tienda.'); cotTablas_(); o = o || {};
  const r = dbSql_('SELECT cliente_id, producto FROM cotizaciones WHERE tienda_id = $1 AND id = $2', [vpTid_(), String(id)])[0]; if (!r) fail_('No encontrada.');
  const precio = o.precio === '' || o.precio == null ? null : Math.max(0, cotNum_(o.precio));
  const resp = String(o.respuesta || '').replace(/[<>]/g, '').trim().slice(0, 800);
  const estado = ['pendiente', 'respondida', 'cerrada', 'rechazada'].indexOf(o.estado) >= 0 ? o.estado : ((precio != null || resp) ? 'respondida' : 'pendiente');
  dbSql_('UPDATE cotizaciones SET precio = $3, respuesta = $4, estado = $5, resp_ts = now() WHERE tienda_id = $1 AND id = $2', [vpTid_(), String(id), precio, resp, estado]);
  if (r.cliente_id) try { pushEnviar_({ uids: [r.cliente_id], titulo: '📋 Te respondieron tu presupuesto' + (r.producto ? ' · ' + r.producto : ''), cuerpo: (precio != null ? 'Precio: $' + precio.toLocaleString('es-AR') : '') + (resp ? (precio != null ? ' · ' : '') + resp.slice(0, 90) : ''), tag: 'cot-' + id, url: '/' }); } catch (e) { }
  return { ok: 1, estado: estado };
}
try { PUB_EXTRA_.cotizRel = cotizRel; PUB_EXTRA_.cotizarCrear = cotizarCrear; PUB_EXTRA_.destPortada = destPortada; ['cotizRel', 'cotizarCrear', 'destPortada'].forEach(function (n) { if (PUBLICAS_T_.indexOf(n) < 0) PUBLICAS_T_.push(n); }); } catch (e) { }
try { RPC_PERMITIDAS_.push('cotizRel', 'cotizarCrear', 'cotizRelGuardar', 'cotizMias', 'cotizTienda', 'cotizResponder', 'destMios', 'destToggle', 'destPortada'); } catch (e) { }
