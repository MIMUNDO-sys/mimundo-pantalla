
// =====================================================================
// 🗑️ CREADOR: eliminar tiendas (primero se archiva 30 días; después se puede borrar para siempre)
// =====================================================================
function elimLeer_() { try { return JSON.parse(propT_().getProperty('TIENDAS_ELIM') || '{}'); } catch (e) { return {}; } }
function elimGuardar_(o) { propT_().setProperty('TIENDAS_ELIM', JSON.stringify(o)); }
function creadorEliminadas(tok, pc) { creador_(tok, pc); return elimLeer_(); }
function creadorEliminarTienda(tok, pc, id, codigo) {
  const yo = creador_(tok, pc), t = rowsM_('Tiendas').find(x => x.ID === id);
  if (!t || t.ID === TENANT_PRINCIPAL) fail_('Tienda no encontrada.');
  if (String(codigo || '').trim().toLowerCase() !== String(t.Codigo).toLowerCase()) fail_('Para confirmar, escribí exactamente el código de la tienda: ' + t.Codigo);
  const E = elimLeer_(); if (E[t.ID]) fail_('Esa tienda ya está eliminada.');
  E[t.ID] = { fecha: new Date().toISOString(), por: yo.Usuario, estado: t.Estado, nombre: t.Nombre, codigo: t.Codigo, propietario: t.Propietario };
  elimGuardar_(E);
  updM_('Tiendas', t._row, { Estado: 'bloqueada' });   // nadie entra y deja de figurar en el directorio
  invalidarTienda_(t);
  logM_(t.ID, yo.Usuario, 'TIENDA_ELIMINADA', t.Nombre + ' (' + t.Codigo + ')');
  return { ok: true };
}
function creadorRestaurarTienda(tok, pc, id) {
  const yo = creador_(tok, pc), E = elimLeer_(), e = E[id]; if (!e) fail_('Esa tienda no está eliminada.');
  const t = rowsM_('Tiendas').find(x => x.ID === id); if (!t) fail_('La tienda ya fue borrada para siempre.');
  updM_('Tiendas', t._row, { Estado: e.estado && e.estado !== 'bloqueada' ? e.estado : 'prueba' });
  delete E[id]; elimGuardar_(E); invalidarTienda_(t);
  logM_(t.ID, yo.Usuario, 'TIENDA_RESTAURADA', t.Nombre);
  return { ok: true };
}
function creadorBorrarTiendaDefinitivo(tok, pc, id, codigo) {
  const yo = creador_(tok, pc), E = elimLeer_(), e = E[id];
  if (!e) fail_('Primero eliminala (queda archivada). Después la podés borrar para siempre.');
  const t = rowsM_('Tiendas').find(x => x.ID === id); if (!t || t.ID === TENANT_PRINCIPAL) fail_('Tienda no encontrada.');
  if (String(codigo || '').trim().toLowerCase() !== String(t.Codigo).toLowerCase()) fail_('Para confirmar, escribí exactamente el código de la tienda: ' + t.Codigo);
  let planilla = 'sin planilla';
  if (t.SheetID && t.SheetID !== MASTER_ID) { try { DriveApp.getFileById(t.SheetID).setTrashed(true); planilla = 'enviada a la papelera de Drive'; } catch (x) { planilla = 'no se pudo enviar a la papelera (' + String(x.message || x).slice(0, 60) + ')'; } }
  shM_('Tiendas').deleteRow(t._row);
  invalidarTienda_(t);
  e.borrada = new Date().toISOString(); e.planilla = planilla; E[id] = e; elimGuardar_(E);
  logM_(t.ID, yo.Usuario, 'TIENDA_BORRADA', t.Nombre + ' (' + t.Codigo + ') · planilla ' + planilla);
  return { ok: true, planilla: planilla };
}
