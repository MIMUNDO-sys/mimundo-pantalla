
/* ===================== 🖥️ SOPORTE REMOTO (RustDesk) =====================
   Cada tienda instala RustDesk, pone una clave fija y comparte su ID/clave al creador,
   que así puede entrar cuando lo necesiten (consentimiento dado una vez). */
function sopTabla_() {
  const c = CacheService.getScriptCache(); if (c.get('SOP_T1')) return;
  dbLote_([
    { query: "CREATE TABLE IF NOT EXISTS sop_equipos (tienda_id TEXT PRIMARY KEY, nombre TEXT, rd_id TEXT, rd_clave TEXT, equipo TEXT, nota TEXT, por TEXT, ts TIMESTAMPTZ DEFAULT now())" }
  ]);
  c.put('SOP_T1', '1', 21600);
}
function sopNombreTienda_() { try { const t = rowsM_('Tiendas').find(x => x.ID === vpTid_()); return t ? String(t.Nombre || t.Codigo) : vpTid_(); } catch (e) { return vpTid_(); } }
function sopLimpiar_(s, n) { return String(s == null ? '' : s).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n); }
function sopMio(tok) {
  const u = sesion_(tok); if (!u || u.Rol === 'cliente') fail_('Solo el equipo de la tienda.'); sopTabla_();
  const r = dbSql_('SELECT rd_id, rd_clave, equipo, nota, ts FROM sop_equipos WHERE tienda_id = $1', [vpTid_()])[0];
  return r ? { id: r.rd_id || '', clave: r.rd_clave || '', equipo: r.equipo || '', nota: r.nota || '', ts: r.ts } : { id: '', clave: '', equipo: '', nota: '' };
}
function sopGuardar(tok, o) {
  const u = sesion_(tok); if (!u || u.Rol !== 'admin') fail_('Solo el dueño de la tienda puede cargar el acceso.'); sopTabla_(); o = o || {};
  const rid = sopLimpiar_(o.id, 40).replace(/\s/g, ''), clave = sopLimpiar_(o.clave, 60), equipo = sopLimpiar_(o.equipo, 60), nota = sopLimpiar_(o.nota, 200);
  if (!/^[0-9 ]{6,}$/.test(sopLimpiar_(o.id, 40))) fail_('Escribí tu ID de RustDesk: son los números que muestra el programa (ej: 123 456 789).');
  dbSql_("INSERT INTO sop_equipos (tienda_id, nombre, rd_id, rd_clave, equipo, nota, por) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (tienda_id) DO UPDATE SET nombre=$2, rd_id=$3, rd_clave=$4, equipo=$5, nota=$6, por=$7, ts=now()",
    [vpTid_(), sopNombreTienda_(), rid, clave, equipo, nota, u.Usuario]);
  try {
    const prev = { id: TEN_.id, sheet: TEN_.sheet }; setTen_(TENANT_PRINCIPAL, MASTER_ID);
    try { pushEnviar_({ roles: ['admin'], titulo: '🖥️ Acceso remoto compartido', cuerpo: sopNombreTienda_() + ' cargó su RustDesk (ID ' + rid + ') para soporte.', tag: 'sop-' + vpTid_(), url: '/?soporte=1' }); } finally { setTen_(prev.id, prev.sheet); }
  } catch (e) { }
  try { logM_(TENANT_PRINCIPAL, u.Usuario, 'SOPORTE_RD', sopNombreTienda_() + ' · ID ' + rid); } catch (e) { }
  return { ok: 1 };
}
function sopBorrarMio(tok) { const u = sesion_(tok); if (!u || u.Rol !== 'admin') fail_('Solo el dueño.'); sopTabla_(); dbSql_('DELETE FROM sop_equipos WHERE tienda_id = $1', [vpTid_()]); return { ok: 1 }; }
function creadorSoporte(tok, pc) {
  creador_(tok, pc); sopTabla_();
  return dbSql_("SELECT tienda_id, nombre, rd_id, rd_clave, equipo, nota, por, ts FROM sop_equipos WHERE rd_id <> '' ORDER BY ts DESC LIMIT 300", [])
    .map(r => ({ tid: r.tienda_id, nombre: r.nombre || r.tienda_id, id: r.rd_id, clave: r.rd_clave || '', equipo: r.equipo || '', nota: r.nota || '', por: r.por || '', ts: r.ts }));
}
function creadorSoporteBorrar(tok, pc, tid) { creador_(tok, pc); sopTabla_(); dbSql_('DELETE FROM sop_equipos WHERE tienda_id = $1', [String(tid || '')]); return { ok: 1 }; }
