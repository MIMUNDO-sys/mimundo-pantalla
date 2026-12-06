// =====================================================================
//  mimundo-vending · Cloudflare Worker
//  Expendedoras de Mi mundo: placas ESP32, pantalla de la heladera y
//  cobro con QR de Mercado Pago (API de Orders) + devoluciones solas.
//  Secreto necesario: NEON_URL (postgres://usuario:clave@host/base)
// =====================================================================

const MP = 'https://api.mercadopago.com';
const QR_SEGUNDOS = 120;            // validez del QR de cada carrito
const OFFLINE_MIN = 5;              // minutos sin latido = sin conexión

// ---------------------------------------------------------------------
// Base de datos (Neon por HTTPS)
// ---------------------------------------------------------------------
// valores para Postgres: listas -> {a,b}, objetos -> JSON
function pg(v) {
  if (v === undefined || v === null) return null;
  if (Array.isArray(v)) return '{' + v.map(x => '"' + String(x).replace(/["\\]/g, '\\$&') + '"').join(',') + '}';
  if (typeof v === 'object') return JSON.stringify(v);
  return v;
}
async function sql(env, query, params = []) {
  if (!env.NEON_URL) throw new Error('db: falta el secreto NEON_URL');
  const host = new URL(env.NEON_URL).hostname;
  let r, j = {};
  for (let i = 0; i < 3; i++) {   // Neon duerme la base cuando no se usa: se reintenta mientras despierta
    r = await fetch(`https://${host}/sql`, {
      method: 'POST',
      headers: { 'Neon-Connection-String': env.NEON_URL, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, params: params.map(pg) }),
    });
    j = await r.json().catch(() => ({}));
    if (r.status < 500) break;
    await new Promise(ok => setTimeout(ok, 800 * (i + 1)));
  }
  if (!r.ok) throw new Error('db: ' + (j.message || r.status));
  return j.rows || [];
}
const n2 = v => Math.round(Number(v || 0) * 100) / 100;
const precio = v => n2(v).toFixed(2);
function id(pre) { const a = new Uint8Array(6); crypto.getRandomValues(a); return pre + Date.now().toString(36).toUpperCase() + [...a].map(b => (b % 36).toString(36)).join('').toUpperCase(); }

// ---------------------------------------------------------------------
// Firma HMAC de las placas
// ---------------------------------------------------------------------
async function hmacHex(clave, msg) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg));
  return [...new Uint8Array(s)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function igual(a, b) { if (a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; }

async function placa(req, env) {
  const cod = req.headers.get('X-Maquina') || '', ts = req.headers.get('X-Ts') || '', firma = (req.headers.get('X-Firma') || '').toLowerCase();
  const cuerpo = await req.text();
  const m = (await sql(env, 'SELECT * FROM vd_maquinas WHERE id = $1 AND borrado IS NULL', [cod]))[0];
  if (!m || !ts || !igual(firma, await hmacHex(m.clave, `${cod}|${ts}|${cuerpo}`))) return { error: new Response('firma', { status: 401 }) };
  let body = {}; try { body = JSON.parse(cuerpo || '{}'); } catch (e) { }
  const responder = async (obj) => {
    const txt = JSON.stringify(obj);
    return new Response(txt, { headers: { 'Content-Type': 'application/json', 'X-Firma': await hmacHex(m.clave, `${ts}|${txt}`) } });
  };
  return { m, body, responder };
}

// ---------------------------------------------------------------------
// Mercado Pago
// ---------------------------------------------------------------------
async function mpToken(env, tienda) {
  const pre = tienda === 'principal' ? '' : `TN_${tienda}_`;
  const r = await sql(env, 'SELECT k, v FROM props WHERE k = ANY($1)', [[pre + 'MP_TOKEN_TIENDA', ...(tienda === 'principal' ? ['MP_TOKEN'] : [])]]);
  const t = (r.find(x => x.k === pre + 'MP_TOKEN_TIENDA') || r.find(x => x.k === 'MP_TOKEN') || {}).v;
  if (!t) throw new Error('La tienda todavía no conectó su Mercado Pago (Panel › Configuración › Pagos).');
  return t;
}
async function mp(tok, metodo, ruta, cuerpo, idem) {
  const h = { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
  if (metodo !== 'GET') h['X-Idempotency-Key'] = idem || crypto.randomUUID();
  const r = await fetch(MP + ruta, { method: metodo, headers: h, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo) });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, j };
}
const alnum = s => String(s || '').replace(/[^A-Za-z0-9]/g, '');

// Sucursal + caja de Mercado Pago para la máquina (una sola vez)
async function asegurarCaja(env, tok, m) {
  if (m.mp_pos) return m.mp_pos;
  const d = m.direccion || {};
  if (!d.calle || !d.ciudad || !d.provincia || m.lat == null || m.lng == null) throw new Error('Falta la dirección completa de la máquina (calle, ciudad, provincia y punto en el mapa).');
  const yo = await mp(tok, 'GET', '/users/me');
  if (!yo.ok) throw new Error('Mercado Pago rechazó la cuenta de la tienda.');
  const ext = 'MMVD' + alnum(m.id), nombre = ('Mi mundo ' + String(m.nombre || '')).replace(/[^\w ñÑáéíóúÁÉÍÓÚ-]/g, '').slice(0, 40).trim();
  let st = await mp(tok, 'POST', `/users/${yo.j.id}/stores`, { name: nombre, external_id: ext, location: { street_number: String(d.numero || '0'), street_name: String(d.calle), city_name: String(d.ciudad), state_name: String(d.provincia), latitude: Number(m.lat), longitude: Number(m.lng), reference: String(d.referencia || 'Expendedora Mi mundo').slice(0, 100) } });
  let storeId = st.j && st.j.id;
  if (!st.ok) {
    const b = await mp(tok, 'GET', `/users/${yo.j.id}/stores/search?external_id=${ext}`);
    storeId = b.ok && b.j.results && b.j.results[0] && b.j.results[0].id;
    if (!storeId) throw new Error('No se pudo crear la sucursal en Mercado Pago: ' + (st.j.message || st.status));
  }
  const pos = await mp(tok, 'POST', '/v2/pos', { name: nombre, store_id: String(storeId), external_store_id: ext, external_id: ext + 'P', config: { qr: { operating_mode: 'pdv' } } }, 'pos-' + ext);
  if (!pos.ok && pos.status !== 409 && !/exist/i.test(JSON.stringify(pos.j))) throw new Error('No se pudo crear la caja en Mercado Pago: ' + (pos.j.message || pos.status));
  await sql(env, 'UPDATE vd_maquinas SET mp_pos = $2 WHERE id = $1', [m.id, ext + 'P']);
  return ext + 'P';
}

// Consulta si el carrito ya se pagó (como mucho cada 2,5 s por venta)
async function revisarVenta(env, v) {
  if (v.estado !== 'creada' || !v.mp_order) return v;
  if (v.revisado && Date.now() - new Date(v.revisado).getTime() < 2500) return v;
  await sql(env, 'UPDATE vd_ventas SET revisado = now() WHERE id = $1', [v.id]);
  let tok; try { tok = await mpToken(env, v.tienda_id); } catch (e) { return v; }
  const o = await mp(tok, 'GET', '/v1/orders/' + v.mp_order);
  if (!o.ok) return v;
  const pago = (((o.j.transactions || {}).payments) || [])[0] || {};
  if (o.j.status === 'processed' || pago.status === 'processed' || o.j.status_detail === 'accredited') {
    const r = await sql(env, "UPDATE vd_ventas SET estado = 'pagada', pagado = now(), mp_pago = $2 WHERE id = $1 AND estado = 'creada' RETURNING *", [v.id, pago.id || null]);
    return r[0] || v;
  }
  if (['expired', 'canceled', 'cancelled'].includes(o.j.status) || new Date(v.vence).getTime() + 60000 < Date.now()) return await vencer(env, v);
  return v;
}
async function vencer(env, v) {
  const r = await sql(env, "UPDATE vd_ventas SET estado = 'vencida' WHERE id = $1 AND estado = 'creada' RETURNING *", [v.id]);
  await sql(env, "UPDATE vd_despachos SET estado = 'cancelado' WHERE venta_id = $1 AND estado = 'espera'", [v.id]);
  return r[0] || v;
}

async function devolver(env, venta, monto, motivo) {
  try {
    const tok = await mpToken(env, venta.tienda_id);
    const parcial = n2(monto) < n2(venta.total) - n2(venta.devuelto);
    const body = parcial && venta.mp_pago ? { transactions: [{ id: venta.mp_pago, amount: precio(monto) }] } : undefined;
    const r = await mp(tok, 'POST', `/v1/orders/${venta.mp_order}/refund`, body, `ref-${venta.id}-${motivo}`);
    if (!r.ok) throw new Error(r.j.message || r.status);
    await sql(env, 'UPDATE vd_ventas SET devuelto = devuelto + $2 WHERE id = $1', [venta.id, n2(monto)]);
    return true;
  } catch (e) {
    await evento(env, venta.maquina_id, venta.tienda_id, 'devolucion_fallida', `Venta ${venta.id}: no se pudo devolver $${precio(monto)} (${String(e.message || e).slice(0, 120)}). Devolvé a mano desde Mercado Pago.`);
    return false;
  }
}
async function evento(env, maq, tienda, tipo, detalle) {
  await sql(env, 'INSERT INTO vd_eventos (maquina_id, tienda_id, tipo, detalle) VALUES ($1, $2, $3, $4)', [maq, tienda, tipo, String(detalle || '').slice(0, 500)]);
}
async function cerrarVentaSiTermino(env, ventaId) {
  const p = await sql(env, "SELECT count(*)::int AS n FROM vd_despachos WHERE venta_id = $1 AND estado IN ('espera','enviado')", [ventaId]);
  if (p[0].n) return;
  await sql(env, "UPDATE vd_ventas SET estado = CASE WHEN devuelto <= 0 AND NOT EXISTS (SELECT 1 FROM vd_despachos x WHERE x.venta_id = $1 AND x.estado IN ('sin_caida','motor_trabado')) THEN 'completa' WHEN devuelto >= total THEN 'devuelta' ELSE 'parcial' END WHERE id = $1 AND estado IN ('pagada')", [ventaId]);
}

// ---------------------------------------------------------------------
// Rutas de la placa
// ---------------------------------------------------------------------
async function latido(req, env) {
  const p = await placa(req, env); if (p.error) return p.error;
  const { m, body, responder } = p;
  await sql(env, 'UPDATE vd_maquinas SET ultimo_latido = now(), estado = $2 WHERE id = $1', [m.id, body]);
  // ¿se pagó algún carrito de esta máquina?
  const abiertas = await sql(env, "SELECT * FROM vd_ventas WHERE maquina_id = $1 AND estado = 'creada' ORDER BY creado LIMIT 3", [m.id]);
  for (const v of abiertas) await revisarVenta(env, v);
  // productos por entregar (solo de ventas pagadas)
  const desp = await sql(env, "SELECT d.id, d.canal FROM vd_despachos d JOIN vd_ventas v ON v.id = d.venta_id WHERE d.maquina_id = $1 AND d.estado IN ('espera','enviado') AND v.estado = 'pagada' ORDER BY v.pagado, d.orden LIMIT 10", [m.id]);
  if (desp.length) await sql(env, "UPDATE vd_despachos SET estado = 'enviado' WHERE id = ANY($1) AND estado = 'espera'", [desp.map(d => d.id)]);
  const cmds = await sql(env, 'UPDATE vd_cmds SET enviado = now() WHERE maquina_id = $1 AND enviado IS NULL RETURNING id, tipo, datos', [m.id]);
  const cfg = Object.assign({ poll_ms: 2000, motor_ms_max: 6000, caida_ms: 2500, sirena_s: 30, golpe_g: 1.8, inclinacion: 20 }, m.cfg || {});
  return responder({ ok: 1, despachos: desp.map(d => ({ id: d.id, canal: d.canal })), cmd: cmds.map(c => Object.assign({ id: c.id, tipo: c.tipo }, c.datos || {})), cfg });
}

async function resultado(req, env) {
  const p = await placa(req, env); if (p.error) return p.error;
  const { m, body, responder } = p;
  const res = String(body.resultado || ''), did = String(body.id || '');
  if (did.startsWith('P')) {   // prueba de motor desde el panel
    await evento(env, m.id, m.tienda_id, 'prueba', `Canal ${body.canal}: ${res}${body.ms ? ' en ' + body.ms + ' ms' : ''}`);
    return responder({ ok: 1 });
  }
  const d = (await sql(env, "UPDATE vd_despachos SET estado = $2, intentos = $3, ms = $4, terminado = now() WHERE id = $1 AND maquina_id = $5 AND estado IN ('espera','enviado') RETURNING *", [did, res === 'OK' ? 'ok' : (res === 'MOTOR_TRABADO' ? 'motor_trabado' : 'sin_caida'), Number(body.intentos || 0), Number(body.ms || 0), m.id]))[0];
  if (!d) return responder({ ok: 1, repetido: 1 });
  if (res === 'OK') await sql(env, 'UPDATE vd_canales SET stock = GREATEST(stock - 1, 0) WHERE maquina_id = $1 AND canal = $2', [m.id, d.canal]);
  else {
    const v = (await sql(env, 'SELECT * FROM vd_ventas WHERE id = $1', [d.venta_id]))[0];
    await evento(env, m.id, m.tienda_id, res === 'MOTOR_TRABADO' ? 'motor_trabado' : 'sin_caida', `Canal ${d.canal}: el producto no salió. Se devuelve $${precio(d.precio)} al cliente.`);
    if (v && await devolver(env, v, d.precio, d.id)) await sql(env, "UPDATE vd_despachos SET estado = 'devuelto' WHERE id = $1", [d.id]);
  }
  await cerrarVentaSiTermino(env, d.venta_id);
  return responder({ ok: 1 });
}

async function eventoPlaca(req, env) {
  const p = await placa(req, env); if (p.error) return p.error;
  const { m, body, responder } = p;
  const tipos = { arranque: 'arranque', golpe: 'golpe', inclinada: 'inclinada', puerta: 'puerta', mano_en_boca: 'mano_en_boca' };
  await evento(env, m.id, m.tienda_id, tipos[body.tipo] || 'otro', body.detalle || '');
  return responder({ ok: 1 });
}

// ---------------------------------------------------------------------
// Pantalla de la heladera / celular del cliente (público)
// ---------------------------------------------------------------------
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
async function maquinaPublica(env, cod) {
  const m = (await sql(env, 'SELECT * FROM vd_maquinas WHERE id = $1 AND borrado IS NULL', [String(cod).toUpperCase()]))[0];
  if (!m) throw new Error('Esta máquina no existe.');
  return m;
}
async function reservas(env, maq) {
  const r = await sql(env, "SELECT d.canal, count(*)::int AS n FROM vd_despachos d JOIN vd_ventas v ON v.id = d.venta_id WHERE d.maquina_id = $1 AND d.estado IN ('espera','enviado') AND (v.estado = 'pagada' OR (v.estado = 'creada' AND v.vence > now())) GROUP BY d.canal", [maq]);
  const o = {}; r.forEach(x => o[x.canal] = x.n); return o;
}
async function catalogo(env, cod) {
  const m = await maquinaPublica(env, cod);
  const t = (await sql(env, 'SELECT "Nombre" AS nombre FROM tiendas WHERE "ID" = $1', [m.tienda_id]).catch(() => []))[0];
  const res = await reservas(env, m.id);
  const ch = await sql(env, 'SELECT canal, nombre, foto, precio, stock FROM vd_canales WHERE maquina_id = $1 AND activo AND nombre IS NOT NULL ORDER BY canal', [m.id]);
  const vivo = m.ultimo_latido && Date.now() - new Date(m.ultimo_latido).getTime() < OFFLINE_MIN * 60000;
  return { maquina: { id: m.id, nombre: m.nombre, filas: m.filas, columnas: m.columnas }, tienda: t ? t.nombre : '', conectada: !!vivo,
    productos: ch.map(c => ({ canal: c.canal, nombre: c.nombre, foto: c.foto || '', precio: n2(c.precio), disponible: Math.max(0, Number(c.stock) - (res[c.canal] || 0)) })) };
}
async function comprar(env, cod, body) {
  const m = await maquinaPublica(env, cod);
  if (!m.ultimo_latido || Date.now() - new Date(m.ultimo_latido).getTime() > OFFLINE_MIN * 60000) throw new Error('La máquina está sin conexión en este momento.');
  const pedido = (Array.isArray(body.items) ? body.items : []).map(x => ({ canal: Number(x.canal), cant: Math.max(0, Math.min(10, Number(x.cant) || 0)) })).filter(x => x.cant > 0);
  if (!pedido.length) throw new Error('El carrito está vacío.');
  const ch = await sql(env, 'SELECT * FROM vd_canales WHERE maquina_id = $1 AND activo', [m.id]);
  const res = await reservas(env, m.id);
  const items = []; let total = 0;
  for (const p of pedido) {
    const c = ch.find(x => Number(x.canal) === p.canal);
    if (!c || !c.nombre) throw new Error('Un producto ya no está disponible.');
    const disp = Number(c.stock) - (res[c.canal] || 0);
    if (p.cant > disp) throw new Error(`De «${c.nombre}» quedan ${Math.max(0, disp)}.`);
    items.push({ canal: c.canal, nombre: c.nombre, precio: n2(c.precio), cant: p.cant }); total += n2(c.precio) * p.cant;
  }
  total = n2(total);
  if (total <= 0) throw new Error('El total no puede ser cero.');
  const tok = await mpToken(env, m.tienda_id);
  const pos = await asegurarCaja(env, tok, m);
  const vid = id('V');
  const o = await mp(tok, 'POST', '/v1/orders', {
    type: 'qr', total_amount: precio(total), description: ('Mi mundo ' + m.nombre).slice(0, 150), external_reference: vid, expiration_time: `PT${QR_SEGUNDOS}S`,
    config: { qr: { external_pos_id: pos, mode: 'dynamic' } },
    transactions: { payments: [{ amount: precio(total) }] },
    items: items.map(i => ({ title: i.nombre.slice(0, 120), unit_price: precio(i.precio), quantity: i.cant, unit_measure: 'unit', external_code: `${m.id}-${i.canal}` })),
  }, 'ord-' + vid);
  const qr = o.j && o.j.type_response && o.j.type_response.qr_data;
  if (!o.ok || !qr) throw new Error('Mercado Pago no pudo crear el QR: ' + (o.j.message || (o.j.errors && JSON.stringify(o.j.errors).slice(0, 160)) || o.status));
  await sql(env, "INSERT INTO vd_ventas (id, maquina_id, tienda_id, items, total, mp_order, qr_data, estado, vence) VALUES ($1, $2, $3, $4, $5, $6, $7, 'creada', now() + make_interval(secs => $8))", [vid, m.id, m.tienda_id, items, total, o.j.id, qr, QR_SEGUNDOS]);
  let orden = 0;
  for (const i of items) for (let k = 0; k < i.cant; k++) await sql(env, 'INSERT INTO vd_despachos (id, venta_id, maquina_id, canal, precio, orden) VALUES ($1, $2, $3, $4, $5, $6)', [`${vid}-${++orden}`, vid, m.id, i.canal, i.precio, orden]);
  return { venta: vid, total, qr_data: qr, segundos: QR_SEGUNDOS, items };
}
async function estadoVenta(env, vid) {
  let v = (await sql(env, 'SELECT * FROM vd_ventas WHERE id = $1', [vid]))[0];
  if (!v) throw new Error('Venta no encontrada.');
  v = await revisarVenta(env, v);
  const d = await sql(env, 'SELECT d.canal, d.estado, c.nombre FROM vd_despachos d LEFT JOIN vd_canales c ON c.maquina_id = d.maquina_id AND c.canal = d.canal WHERE d.venta_id = $1 ORDER BY d.orden', [vid]);
  return { estado: v.estado, total: n2(v.total), devuelto: n2(v.devuelto), despachos: d };
}
async function cancelar(env, vid) {
  const v = (await sql(env, "SELECT * FROM vd_ventas WHERE id = $1 AND estado = 'creada'", [vid]))[0];
  if (!v) return { ok: 1 };
  try { const tok = await mpToken(env, v.tienda_id); await mp(tok, 'POST', `/v1/orders/${v.mp_order}/cancel`, undefined, 'can-' + vid); } catch (e) { }
  const v2 = await revisarVenta(env, Object.assign({}, v, { revisado: null }));   // por si se pagó justo
  if (v2.estado === 'creada') await vencer(env, v);
  return { ok: 1, estado: v2.estado === 'creada' ? 'vencida' : v2.estado };
}
async function deseo(env, cod, body) {
  const m = await maquinaPublica(env, cod);
  const t = String(body.texto || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  if (t.length < 2) throw new Error('Escribí el producto.');
  await sql(env, 'INSERT INTO vd_deseos (maquina_id, tienda_id, texto) VALUES ($1, $2, $3)', [m.id, m.tienda_id, t]);
  return { ok: 1 };
}

// ---------------------------------------------------------------------
// Aviso de "máquina sin conexión" (cron cada 5 min)
// ---------------------------------------------------------------------
async function vigilar(env) {
  const caidas = await sql(env, `SELECT id, tienda_id, nombre FROM vd_maquinas WHERE borrado IS NULL AND ultimo_latido < now() - interval '${OFFLINE_MIN} minutes' AND ultimo_latido > now() - interval '${OFFLINE_MIN + 6} minutes'`);
  for (const m of caidas) await evento(env, m.id, m.tienda_id, 'sin_conexion', `«${m.nombre}» dejó de responder hace más de ${OFFLINE_MIN} minutos.`);
  const viejas = await sql(env, "SELECT * FROM vd_ventas WHERE estado = 'creada' AND vence < now() - interval '1 minute' LIMIT 20");
  for (const v of viejas) await revisarVenta(env, Object.assign({}, v, { revisado: null }));
}

// ---------------------------------------------------------------------
export default {
  async fetch(req, env) {
    const u = new URL(req.url), p = u.pathname.replace(/\/+$/, '');
    try {
      if (req.method === 'POST' && p === '/vd/api/latido') return await latido(req, env);
      if (req.method === 'POST' && p === '/vd/api/resultado') return await resultado(req, env);
      if (req.method === 'POST' && p === '/vd/api/evento') return await eventoPlaca(req, env);
      let m;
      if (req.method === 'GET' && (m = p.match(/^\/k\/([A-Za-z0-9]+)$/))) return new Response(KIOSCO.replace('__COD__', m[1].toUpperCase()), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
      if (req.method === 'GET' && (m = p.match(/^\/vd\/k\/([A-Za-z0-9]+)\/cat$/))) return json(await catalogo(env, m[1]));
      if (req.method === 'POST' && (m = p.match(/^\/vd\/k\/([A-Za-z0-9]+)\/comprar$/))) return json(await comprar(env, m[1], await req.json()));
      if (req.method === 'POST' && (m = p.match(/^\/vd\/k\/([A-Za-z0-9]+)\/deseo$/))) return json(await deseo(env, m[1], await req.json()));
      if (req.method === 'GET' && (m = p.match(/^\/vd\/v\/([A-Za-z0-9]+)$/))) return json(await estadoVenta(env, m[1]));
      if (req.method === 'POST' && (m = p.match(/^\/vd\/v\/([A-Za-z0-9]+)\/cancelar$/))) return json(await cancelar(env, m[1]));
      if (p.startsWith('/ia/')) return await rutaIA(req, env, p);
      if (p === '' || p === '/salud') return json({ ok: 1, servicio: 'mimundo-vending' });
      return json({ e: 'No encontrado' }, 404);
    } catch (e) {
      return json({ e: String(e.message || e).replace(/^db: .*/, 'Error en el servidor, probá de nuevo.') }, 400);
    }
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(vigilar(env)); },
};

// ---------------------------------------------------------------------
// Pantalla de la heladera (tablet en modo kiosco o celular del cliente)
// ---------------------------------------------------------------------
const KIOSCO = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Mi mundo · Expendedora</title>
<script src="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js"></script>
<style>
*{box-sizing:border-box}body{margin:0;font:16px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#0b1626;color:#fff;-webkit-user-select:none;user-select:none}
header{display:flex;align-items:center;gap:12px;padding:14px 18px;background:linear-gradient(90deg,#12263F,#1d4568)}header b{font-size:22px}header small{color:#9fb3c8;display:block}
#est{margin-left:auto;font-size:13px;padding:5px 10px;border-radius:99px;background:#14532d}#est.off{background:#7f1d1d}
main{padding:14px 14px 120px}h2{margin:4px 4px 12px;font-size:24px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px}
.p{background:#fff;color:#12263F;border-radius:18px;overflow:hidden;display:flex;flex-direction:column;position:relative}
.p .im{aspect-ratio:1;background:#eef2f7 center/contain no-repeat;display:flex;align-items:center;justify-content:center;font-size:48px}
.p .bd{padding:10px 12px 12px}.p .n{font-weight:700;min-height:40px}.p .pr{font-size:22px;font-weight:800;color:#FF7A18}
.p button{margin-top:8px;width:100%;border:0;border-radius:12px;padding:12px;font:800 16px inherit;background:#12263F;color:#fff}
.p .c{position:absolute;top:8px;right:8px;background:#FF7A18;color:#fff;border-radius:99px;min-width:30px;height:30px;display:none;align-items:center;justify-content:center;font-weight:800}
.p.agot{opacity:.45}.p.agot button{background:#94a3b8}
#bar{position:fixed;left:0;right:0;bottom:0;background:#fff;color:#12263F;padding:12px 16px calc(12px + env(safe-area-inset-bottom));display:flex;gap:10px;align-items:center;box-shadow:0 -8px 24px rgba(0,0,0,.35)}
#bar .t{font-size:22px;font-weight:800;flex:1}#bar button{border:0;border-radius:14px;padding:16px 22px;font:800 18px inherit}
.pagar{background:#009ee3;color:#fff}.vac{background:#eef2f7;color:#12263F}
#mod{position:fixed;inset:0;background:rgba(3,10,20,.8);display:none;align-items:center;justify-content:center;padding:16px;z-index:9}
#mod .c{background:#fff;color:#12263F;border-radius:22px;width:min(460px,100%);padding:22px;text-align:center;max-height:94vh;overflow:auto}
#qr{display:flex;justify-content:center;margin:12px 0}#qr img{width:min(300px,70vw);height:auto;image-rendering:pixelated}
.big{font-size:30px;font-weight:800}.mut{color:#64748b}.li{display:flex;justify-content:space-between;padding:8px 4px;border-bottom:1px solid #e2e8f0;text-align:left}
.ok{color:#16a34a}.mal{color:#b91c1c}.esp{color:#64748b}
.btn{display:block;width:100%;border:0;border-radius:14px;padding:14px;margin-top:10px;font:800 17px inherit;background:#eef2f7;color:#12263F}
#des{position:fixed;left:14px;bottom:96px;border:0;border-radius:99px;padding:10px 14px;background:#1d4568;color:#fff;font:700 14px inherit}
input{width:100%;padding:14px;border:1px solid #cbd5e1;border-radius:12px;font-size:18px;margin-top:10px}
</style></head><body>
<header><div><b id="tn">Cargando…</b><small id="ti"></small></div><span id="est">●</span></header>
<main><h2>Elegí tus productos</h2><div class="grid" id="g"></div></main>
<button id="des">💡 ¿Qué producto querés que agreguemos?</button>
<div id="bar"><span class="t" id="tot">$0</span><button class="vac" id="vac">Vaciar</button><button class="pagar" id="pag">Pagar con QR</button></div>
<div id="mod"><div class="c" id="mc"></div></div>
<script>
var COD='__COD__',P=[],C={},V=null,T=null,ocio=0;
function $(i){return document.getElementById(i)}
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function plata(n){return '$'+Number(n||0).toLocaleString('es-AR',{maximumFractionDigits:2})}
function api(u,b){return fetch(u,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){if(j.e)throw new Error(j.e);return j})}
function cargar(){api('/vd/k/'+COD+'/cat').then(function(j){P=j.productos;$('tn').textContent=j.maquina.nombre;$('ti').textContent=j.tienda?'by '+j.tienda:'Mi mundo';$('est').className=j.conectada?'':'off';$('est').textContent=j.conectada?'● En línea':'● Sin conexión';pintar()}).catch(function(e){$('g').innerHTML='<p>'+E(e.message)+'</p>'})}
function pintar(){$('g').innerHTML=P.map(function(p){var q=C[p.canal]||0,ag=p.disponible<=0;return '<div class="p'+(ag?' agot':'')+'"><span class="c" style="display:'+(q?'flex':'none')+'">'+q+'</span><div class="im" style="'+(p.foto?'background-image:url('+E(p.foto)+')':'')+'">'+(p.foto?'':'🛍️')+'</div><div class="bd"><div class="n">'+E(p.nombre)+'</div><div class="pr">'+plata(p.precio)+'</div><button data-c="'+p.canal+'"'+(ag?' disabled':'')+'>'+(ag?'Agotado':'+ Agregar')+'</button></div></div>'}).join('');
[].forEach.call(document.querySelectorAll('.p button'),function(b){b.onclick=function(){var c=+b.getAttribute('data-c'),p=P.find(function(x){return x.canal===c});if((C[c]||0)<p.disponible){C[c]=(C[c]||0)+1;pintar()}}});
var t=0;P.forEach(function(p){t+=(C[p.canal]||0)*p.precio});$('tot').textContent=plata(t);$('pag').disabled=!t}
function modal(h){$('mc').innerHTML=h;$('mod').style.display='flex'}function cerrar(){$('mod').style.display='none';clearInterval(T);T=null}
$('vac').onclick=function(){C={};pintar()};
$('pag').onclick=function(){var items=Object.keys(C).filter(function(k){return C[k]>0}).map(function(k){return{canal:+k,cant:C[k]}});if(!items.length)return;
modal('<div class="big">Preparando el QR…</div>');
api('/vd/k/'+COD+'/comprar',{items:items}).then(function(r){V=r;var q=qrcode(0,'M');q.addData(r.qr_data);q.make();var fin=Date.now()+r.segundos*1000;
modal('<div class="mut">Escaneá con la app de Mercado Pago o tu banco</div><div class="big">'+plata(r.total)+'</div><div id="qr">'+q.createImgTag(8,8)+'</div><div class="mut">Vence en <b id="cd"></b></div><button class="btn" id="cn">Cancelar</button>');
$('cn').onclick=function(){api('/vd/v/'+r.venta+'/cancelar',{}).finally(function(){cerrar();cargar()})};
T=setInterval(function(){var s=Math.max(0,Math.round((fin-Date.now())/1000));var cd=$('cd');if(cd)cd.textContent=s+' s';seguir(r.venta)},2000);seguir(r.venta)}).catch(function(e){modal('<div class="big">😕</div><p>'+E(e.message)+'</p><button class="btn" onclick="cerrar()">Volver</button>')})};
function seguir(v){api('/vd/v/'+v).then(function(s){ocio=0;
if(s.estado==='creada')return;
if(s.estado==='vencida'){clearInterval(T);T=null;modal('<div class="big">⏱️ El QR venció</div><p class="mut">No se cobró nada.</p><button class="btn" onclick="cerrar()">Volver</button>');return}
var l=s.despachos.map(function(d){var t=d.estado==='ok'?'<span class="ok">✔ Retiralo abajo</span>':(d.estado==='devuelto'?'<span class="mal">Devuelto</span>':(d.estado==='sin_caida'||d.estado==='motor_trabado'?'<span class="mal">No salió</span>':'<span class="esp">Saliendo…</span>'));return '<div class="li"><span>'+E(d.nombre||('Canal '+d.canal))+'</span>'+t+'</div>'}).join('');
var fin=['completa','parcial','devuelta'].indexOf(s.estado)>=0;
modal('<div class="big">'+(fin?(s.devuelto?'Listo':'¡Gracias! 🎉'):'✅ Pago aprobado')+'</div><p class="mut">'+(fin?'Retirá tus productos de la bandeja de abajo.':'Tus productos están saliendo, uno por uno.')+'</p>'+l+(s.devuelto?'<p class="mal"><b>Te devolvimos '+plata(s.devuelto)+' a tu Mercado Pago.</b></p>':'')+(fin?'<input id="dq" placeholder="💡 ¿Qué te gustaría encontrar acá? (opcional)"><button class="btn" id="fin">Listo</button>':''));
if(fin){clearInterval(T);T=null;C={};$('fin').onclick=function(){var t=$('dq').value.trim();if(t)api('/vd/k/'+COD+'/deseo',{texto:t}).catch(function(){});cerrar();cargar()}}}).catch(function(){})}
$('des').onclick=function(){modal('<div class="big">💡</div><p>¿Qué producto te gustaría encontrar en esta heladera?</p><input id="dq" maxlength="80" placeholder="Ej.: agua saborizada sin azúcar"><button class="btn" id="dok" style="background:#FF7A18;color:#fff">Enviar</button><button class="btn" onclick="cerrar()">Cancelar</button>');
$('dok').onclick=function(){var t=$('dq').value.trim();if(!t)return;api('/vd/k/'+COD+'/deseo',{texto:t}).then(function(){modal('<div class="big">¡Gracias! 🙌</div><p class="mut">Se lo pasamos al dueño.</p><button class="btn" onclick="cerrar()">Volver</button>')}).catch(function(e){alert(e.message)})}};
document.addEventListener('pointerdown',function(){ocio=0});
setInterval(function(){ocio++;if(ocio>=60&&!T){C={};cerrar();cargar();ocio=0}},1000);
setInterval(function(){if(!T)cargar()},30000);
cargar();
</script></body></html>`;


// =====================================================================
// IA de diseño para Marketing (flyers, carteles e imágenes)
// Usa Workers AI (binding «AI»). Solo para usuarios con sesión iniciada en el panel.
// =====================================================================
const IA_TEXTO = '@cf/meta/llama-4-scout-17b-16e-instruct';
const IA_IMAGEN = '@cf/black-forest-labs/flux-1-schnell';
const IA_LIMITE_DIA = 80;
const IA_ORIGEN = /^https:\/\/((www\.)?mimundotienda\.com|([\w-]+\.)?mimundotienda\.pages\.dev|[\w-]+\.googleusercontent\.com)$/;

function corsIA(req) {
  const o = req.headers.get('Origin') || '';
  return {
    'Access-Control-Allow-Origin': IA_ORIGEN.test(o) ? o : 'https://www.mimundotienda.com',
    'Access-Control-Allow-Headers': 'Content-Type, X-Token',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}
function jsonIA(req, o, s = 200) {
  return new Response(JSON.stringify(o), { status: s, headers: Object.assign({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, corsIA(req)) });
}
let iaTablas = false;
async function tablasIA(env) {
  if (iaTablas) return;
  await sql(env, `CREATE TABLE IF NOT EXISTS ia_orden (usuario text PRIMARY KEY, orden text NOT NULL DEFAULT '', orden_video text NOT NULL DEFAULT '', actualizado timestamptz NOT NULL DEFAULT now())`);
  await sql(env, `CREATE TABLE IF NOT EXISTS ia_uso_mm (usuario text NOT NULL, dia date NOT NULL, n int NOT NULL DEFAULT 0, PRIMARY KEY (usuario, dia))`);
  iaTablas = true;
}
/** La sesión del panel (el token que el sistema ya usa) se busca en la copia de la caché en Neon. */
async function usuarioIA(env, req) {
  const tok = String(req.headers.get('X-Token') || '').trim();
  if (tok.length < 10 || tok.length > 200) throw new Error('Iniciá sesión en el panel para usar la IA.');
  const r = await sql(env, 'SELECT v FROM cache_kv WHERE k = $1 AND vence > now()', ['T_' + tok]);
  if (!r.length) throw new Error('Tu sesión venció. Volvé a entrar al panel.');
  return String(r[0].v);
}
async function contarUso(env, u, cuanto) {
  const r = await sql(env, `INSERT INTO ia_uso_mm (usuario, dia, n) VALUES ($1, (now() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date, $2::int)
    ON CONFLICT (usuario, dia) DO UPDATE SET n = ia_uso_mm.n + $2::int RETURNING n`, [u, Math.max(1, Math.round(+cuanto || 1))]);
  if (Number(r[0].n) > IA_LIMITE_DIA) throw new Error('Llegaste al límite de pedidos a la IA por hoy. Mañana se renueva.');
}
function sacarJSON(t) {
  if (t && typeof t === 'object') return t;
  t = String(t || '');
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('La IA no devolvió un diseño. Probá de nuevo con otras palabras.');
  return JSON.parse(t.slice(a, b + 1));
}
const HEX = /^#[0-9a-f]{6}$/i;
const FUENTES_IA = ['Anton', 'Bebas Neue', 'Montserrat', 'Poppins', 'Oswald', 'Pacifico', 'Lobster', 'Roboto'];
function limpiarPropuesta(p) {
  p = p || {};
  const c = p.colores || {}, t = p.textos || {};
  const col = (v, d) => HEX.test(String(v || '')) ? String(v) : d;
  const tx = (v, n) => String(v == null ? '' : v).replace(/\s+\n/g, '\n').slice(0, n || 120);
  return {
    nombre: tx(p.nombre, 40) || 'Propuesta',
    estilo: ['impacto', 'elegante', 'fresco', 'minimal', 'festivo'].includes(p.estilo) ? p.estilo : 'impacto',
    colores: { fondo: col(c.fondo, '#ffffff'), fondo2: col(c.fondo2, ''), acento: col(c.acento, '#e11d48'), texto: col(c.texto, '#0f172a'), textoAcento: col(c.textoAcento, '#ffffff') },
    fuenteTitulo: FUENTES_IA.includes(p.fuenteTitulo) ? p.fuenteTitulo : 'Anton',
    textos: { titulo: tx(t.titulo, 60), subtitulo: tx(t.subtitulo, 110), destacado: tx(t.destacado, 14), producto: tx(t.producto, 70), precio: tx(t.precio, 20), precioAntes: tx(t.precioAntes, 20), pie: tx(t.pie, 120) },
    emoji: tx(p.emoji, 8),
    imagenFondo: tx(p.imagenFondo, 400),
  };
}
async function textoIA(env, sistema, usuario, imagenes) {
  const contenido = [{ type: 'text', text: usuario }];
  (imagenes || []).slice(0, 3).forEach(u => { if (/^data:image\//.test(u) && u.length < 1600000) contenido.push({ type: 'image_url', image_url: { url: u } }); });
  const r = await env.AI.run(IA_TEXTO, {
    messages: [{ role: 'system', content: sistema }, { role: 'user', content: contenido.length > 1 ? contenido : usuario }],
    max_tokens: 1800, temperature: 0.8,
  });
  return r && (r.response !== undefined ? r.response : r);
}
async function imagenIA(env, prompt, semilla) {
  const r = await env.AI.run(IA_IMAGEN, { prompt: String(prompt).slice(0, 1800), steps: 6, seed: semilla || Math.floor(Math.random() * 1e9) });
  if (!r || !r.image) throw new Error('No se pudo crear la imagen.');
  return 'data:image/jpeg;base64,' + r.image;
}
function hoyAR() {
  const f = new Date(Date.now() - 3 * 3600e3);
  const m = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  return f.getUTCDate() + ' de ' + m[f.getUTCMonth()] + ' de ' + f.getUTCFullYear();
}

async function rutaIA(req, env, p) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsIA(req) });
  try {
    if (!env.AI) throw new Error('La IA todavía no está conectada en el servidor.');
    await tablasIA(env);
    if (p === '/ia/_diag_7f3k') { const out = {}; try { out.img = (await imagenIA(env, 'christmas basket with panettone, advertising photo')).slice(0, 40); } catch (e) { out.img = 'ERR ' + e.message; } try { out.tend = (await tendenciasAR()).slice(0, 5); } catch (e) { out.tend = 'ERR ' + e.message; } try { const r = await guionIA(env, '_diag_', { pedido: 'Ofertas de Navidad: pan dulce a $ 5.000', n: 2, imagenes: false }); out.guion = JSON.stringify(r).slice(0, 300); } catch (e) { out.guion = 'ERR ' + e.message; } return jsonIA(req, out); }
    const u = await usuarioIA(env, req);
    if (p === '/ia/orden' && req.method === 'GET') {
      const r = await sql(env, 'SELECT orden, orden_video FROM ia_orden WHERE usuario = $1', [u]);
      return jsonIA(req, { ok: 1, orden: r[0] ? r[0].orden : '', ordenVideo: r[0] ? r[0].orden_video : '' });
    }
    if (p === '/ia/orden' && req.method === 'POST') {
      const b = await req.json();
      await sql(env, `INSERT INTO ia_orden (usuario, orden, orden_video) VALUES ($1, $2, $3)
        ON CONFLICT (usuario) DO UPDATE SET orden = $2, orden_video = $3, actualizado = now()`,
        [u, String(b.orden || '').slice(0, 1500), String(b.ordenVideo || '').slice(0, 1500)]);
      return jsonIA(req, { ok: 1 });
    }
    if (p === '/ia/diseno' && req.method === 'POST') return jsonIA(req, await disenoIA(env, u, await req.json()));
    if (p === '/ia/guion' && req.method === 'POST') return jsonIA(req, await guionIA(env, u, await req.json()));
    if (p === '/ia/ideas' && req.method === 'POST') return jsonIA(req, await ideasIA(env, u, await req.json()));
    if (p === '/ia/imagen' && req.method === 'POST') {
      const b = await req.json();
      const pedido = String(b.pedido || '').trim();
      if (!pedido) throw new Error('Contá qué imagen querés.');
      await contarUso(env, u, 1);
      const tr = await textoIA(env, 'Convertís pedidos en español en un prompt en inglés para un generador de imágenes. Devolvé SOLO JSON: {"prompt":"..."}. El prompt describe la escena con detalle, estilo fotográfico o ilustración según el pedido, iluminación y composición. Nunca pidas texto, letras ni logos dentro de la imagen.', pedido);
      const pr = sacarJSON(tr).prompt || pedido;
      return jsonIA(req, { ok: 1, imagen: await imagenIA(env, pr + ', high quality, no text, no letters, no watermark'), prompt: pr });
    }
    return jsonIA(req, { e: 'No encontrado' }, 404);
  } catch (e) {
    console.log('IA error', p, String(e && e.stack || e));
    return jsonIA(req, { e: String(e.message || e).replace(/^db: .*/, 'Error en el servidor, probá de nuevo.') }, 400);
  }
}

async function disenoIA(env, u, b) {
  const pedido = String(b.pedido || '').trim().slice(0, 1500);
  if (!pedido && !(b.imagenes || []).length) throw new Error('Contá qué querés que diga el flyer o el cartel.');
  const modo = b.modo === 'cartel' ? 'cartel' : 'flyer';
  const fondos = !!b.fondoIA;
  await contarUso(env, u, fondos ? 4 : 1);
  const r = await sql(env, 'SELECT orden FROM ia_orden WHERE usuario = $1', [u]);
  const orden = String(b.orden != null ? b.orden : (r[0] ? r[0].orden : '')).slice(0, 1500);
  const sistema = `Sos diseñador gráfico de comercios minoristas en Argentina. Armás ${modo === 'cartel' ? 'carteles de ofertas para imprimir y pegar en el local' : 'flyers para redes sociales (Instagram, Facebook, WhatsApp)'}.
Hoy es ${hoyAR()}. Escribí en español rioplatense, corto y vendedor, con ortografía perfecta. No inventes precios: usá solo los que diga el pedido; si no hay precio, dejá "precio" vacío.
${orden ? 'INDICACIONES FIJAS DEL COMERCIO (respetalas siempre): ' + orden : ''}
Devolvé SOLO un JSON válido, sin texto antes ni después, con esta forma:
{"propuestas":[{"nombre":"nombre corto del estilo","estilo":"impacto|elegante|fresco|minimal|festivo","colores":{"fondo":"#rrggbb","fondo2":"#rrggbb o vacío","acento":"#rrggbb","texto":"#rrggbb","textoAcento":"#rrggbb"},"fuenteTitulo":"Anton|Bebas Neue|Montserrat|Poppins|Oswald|Pacifico|Lobster","textos":{"titulo":"máx 4 palabras","subtitulo":"máx 12 palabras","destacado":"lo que va en grande dentro de un sello: 2x1, 3x2, -30%, NUEVO, GRATIS o vacío","producto":"nombre del producto o vacío","precio":"$ 1.234 o vacío","precioAntes":"precio anterior o vacío","pie":"vigencia, condiciones, dirección o redes; máx 14 palabras"},"emoji":"un emoji o vacío","imagenFondo":"prompt en inglés para una foto o ilustración de fondo, sin texto"}],"consejo":"un consejo corto para publicarlo o usarlo"}
Hacé exactamente 3 propuestas bien distintas entre sí (colores, estilo y fuente). Usá contrastes que se lean bien: texto claro sobre fondo oscuro o al revés.${(b.imagenes || []).length ? ' Hay fotos adjuntas: mirá qué producto o situación muestran y usalo en los textos.' : ''}`;
  const res = sacarJSON(await textoIA(env, sistema, pedido || 'Armá un diseño con las fotos adjuntas.', b.imagenes));
  const props = (Array.isArray(res.propuestas) ? res.propuestas : []).slice(0, 3).map(limpiarPropuesta);
  if (!props.length) throw new Error('La IA no devolvió diseños. Probá de nuevo.');
  if (fondos) {
    await Promise.all(props.map(async (pp, i) => {
      if (!pp.imagenFondo) return;
      try { pp.fondoImg = await imagenIA(env, pp.imagenFondo + ', ' + (modo === 'cartel' ? 'clean background with empty space for text' : 'social media advertising background with empty space for text') + ', high quality, no text, no letters, no watermark', 1000 + i); } catch (e) { }
    }));
  }
  return { ok: 1, propuestas: props, consejo: String(res.consejo || '').slice(0, 300) };
}

// ---------- Ideas de contenido: fechas, estación y lo que se busca hoy en Argentina ----------
async function tendenciasAR() {
  try {
    const r = await fetch('https://trends.google.com/trending/rss?geo=AR', { headers: { 'User-Agent': 'Mozilla/5.0' }, cf: { cacheTtl: 3600, cacheEverything: true } });
    if (!r.ok) return [];
    const x = await r.text();
    const t = [...x.matchAll(/<item>[\s\S]*?<title>([\s\S]*?)<\/title>/g)].map(m => m[1].replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim());
    return t.filter(Boolean).slice(0, 20);
  } catch (e) { return []; }
}
async function ideasIA(env, u, b) {
  await contarUso(env, u, 1);
  const r = await sql(env, 'SELECT orden FROM ia_orden WHERE usuario = $1', [u]);
  const orden = r[0] ? String(r[0].orden || '').slice(0, 1200) : '';
  const tend = await tendenciasAR();
  const fechas = (Array.isArray(b.fechas) ? b.fechas : []).slice(0, 12).map(f => String(f.fecha || '') + ' ' + String(f.nombre || '').slice(0, 80)).join('\n');
  const extra = String(b.pedido || '').slice(0, 500);
  const sistema = `Sos un especialista en marketing para comercios de barrio de Argentina (almacenes, supermercados, tiendas). Hoy es ${hoyAR()}. Estación: ${String(b.estacion || '')}.
Proponés ideas de publicaciones y promociones concretas, realistas y vendedoras, en español rioplatense (vos).
${orden ? 'Datos fijos del comercio (respetalos siempre): ' + orden : ''}
Devolvé SOLO JSON válido: {"ideas":[{"titulo":"...","porque":"...","pedido":"...","tipo":"flyer|cartel|video","cuando":"..."}]}
- 6 ideas variadas: aprovechá las próximas fechas, la estación y, si alguna tendencia sirve para un comercio, usala con buen gusto (nunca tragedias, política ni temas sensibles).
- "titulo": corto (máx 8 palabras). "porque": 1 oración que explica por qué funciona ahora. "cuando": cuándo publicarla (ej. "Viernes a la tarde").
- "pedido": instrucción completa para que otra IA arme el flyer, cartel o video (producto o rubro, oferta concreta, tono). Máx 40 palabras.
- "tipo": flyer para redes, cartel para imprimir en el local, video para estados/reels.`;
  const usuario = `Próximas fechas:\n${fechas || '(sin datos)'}\n\nLo más buscado hoy en Argentina (Google): ${tend.length ? tend.join(', ') : '(no disponible)'}${extra ? '\n\nPedido del comercio: ' + extra : ''}`;
  const t = await textoIA(env, sistema, usuario);
  const j = sacarJSON(t);
  const ideas = (Array.isArray(j.ideas) ? j.ideas : []).slice(0, 8).map(i => ({
    titulo: String(i.titulo || '').slice(0, 90), porque: String(i.porque || '').slice(0, 240), pedido: String(i.pedido || '').slice(0, 400),
    tipo: ['flyer', 'cartel', 'video'].includes(i.tipo) ? i.tipo : 'flyer', cuando: String(i.cuando || '').slice(0, 60)
  })).filter(i => i.titulo && i.pedido);
  if (!ideas.length) throw new Error('La IA no devolvió ideas. Probá de nuevo.');
  return { ok: 1, ideas, tendencias: tend.slice(0, 12) };
}

// ---------- Guion de video: escenas con textos y (opcional) imágenes ----------
async function guionIA(env, u, b) {
  const pedido = String(b.pedido || '').trim().slice(0, 1200);
  if (!pedido) throw new Error('Contá qué querés promocionar en el video.');
  const n = Math.max(2, Math.min(6, +b.n || 4)), conImg = !!b.imagenes;
  await contarUso(env, u, conImg ? n + 1 : 1);
  const r = await sql(env, 'SELECT orden, orden_video FROM ia_orden WHERE usuario = $1', [u]);
  const orden = r[0] ? [r[0].orden, r[0].orden_video].filter(Boolean).join(' ').slice(0, 1500) : '';
  const sistema = `Sos guionista de videos cortos de promoción para comercios de Argentina (estados de WhatsApp, reels). Hoy es ${hoyAR()}.
Escribís en español rioplatense, con frases cortas y vendedoras.
${orden ? 'Datos fijos del comercio (respetalos siempre): ' + orden : ''}
Devolvé SOLO JSON válido: {"estilo":"limpio|dinamico|oferta|elegante","escenas":[{"titulo":"...","texto":"...","emoji":"...","duracion":3.5,"imagen":"..."}]}
- Exactamente ${n} escenas. La primera engancha, las del medio muestran productos u ofertas con precio si lo hay, la última invita a venir o pedir (con dirección o WhatsApp si están en los datos fijos).
- "titulo": máx 5 palabras. "texto": máx 12 palabras (puede ir vacío). "emoji": 1 emoji o vacío. "duracion": entre 2.5 y 5 segundos.
- "imagen": descripción EN INGLÉS de una foto para esa escena (producto o ambiente, fotografía publicitaria, sin texto ni letras).
- "estilo": oferta para promociones de precio, elegante para regalos o productos finos, dinamico para lanzamientos, limpio para lo demás.`;
  const t = await textoIA(env, sistema, pedido);
  const j = sacarJSON(t);
  let escenas = (Array.isArray(j.escenas) ? j.escenas : []).slice(0, n).map(e => ({
    titulo: String(e.titulo || '').slice(0, 60), texto: String(e.texto || '').slice(0, 120), emoji: String(e.emoji || '').slice(0, 8),
    duracion: Math.max(2, Math.min(6, +e.duracion || 3.5)), prompt: String(e.imagen || '').slice(0, 400)
  })).filter(e => e.titulo || e.texto);
  if (!escenas.length) throw new Error('La IA no devolvió el guion. Probá de nuevo.');
  if (conImg) {
    const imgs = await Promise.all(escenas.map((e, i) => e.prompt ? imagenIA(env, e.prompt + ', advertising photography, high quality, no text, no letters, no watermark').catch(() => '') : ''));
    escenas = escenas.map((e, i) => Object.assign(e, { imagen: imgs[i] || '' }));
  }
  escenas.forEach(e => delete e.prompt);
  return { ok: 1, estilo: ['limpio', 'dinamico', 'oferta', 'elegante'].includes(j.estilo) ? j.estilo : 'limpio', escenas };
}
