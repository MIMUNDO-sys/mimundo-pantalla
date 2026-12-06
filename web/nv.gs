
// =====================================================================
// 📸 NOVEDADES: aviso al dueño cuando comentan una foto, y editar texto/tipo de una foto.
// (las fotos y comentarios viven en Neon: nv_fotos / nv_coment)
// =====================================================================
function nvComentAviso(fid) {
  fid = String(fid || ''); if (!/^[\w-]{4,40}$/.test(fid)) fail_('Foto inválida.');
  const f = dbSql_('SELECT tienda_id, texto FROM nv_fotos WHERE id = $1', [fid])[0]; if (!f) return { enviados: 0 };
  const cs = dbSql_("SELECT id, nombre, texto FROM nv_coment WHERE foto_id = $1 AND ts > now() - interval '15 minutes' ORDER BY id DESC LIMIT 5", [fid]);
  const ch = CacheService.getScriptCache(), nuevos = cs.filter(c => !ch.get('NVC_' + c.id));
  if (!nuevos.length) return { enviados: 0 };
  nuevos.forEach(c => ch.put('NVC_' + c.id, '1', 21600));
  entrarTienda_(f.tienda_id);
  const c = nuevos[0], mas = nuevos.length > 1 ? ' (y ' + (nuevos.length - 1) + ' más)' : '';
  const pr = pushEnviar_({ roles: ['admin'], titulo: '💬 ' + String(c.nombre).slice(0, 40) + ' comentó tu novedad' + mas, cuerpo: String(c.texto).slice(0, 140), tag: 'nvc-' + fid, url: '/app?nv=1' });
  return { enviados: nuevos.length, push: pr && { destinatarios: pr.destinatarios, enviados: pr.enviados } };
}
function nvEditar(tok, fid, o) {
  const u = sesion_(tok); if (u.Rol !== 'admin') fail_('Solo el dueño de la tienda puede editar las novedades.');
  o = o || {}; fid = String(fid || ''); if (!/^[\w-]{4,40}$/.test(fid)) fail_('Foto inválida.');
  const tipos = ['producto', 'exhibicion', 'local', 'oferta', 'novedad'], tipo = tipos.indexOf(o.tipo) >= 0 ? o.tipo : null;
  const texto = String(o.texto || '').replace(/\s+/g, ' ').trim().slice(0, 200);
  const r = dbSql_('UPDATE nv_fotos SET texto = $1, tipo = COALESCE($2, tipo) WHERE id = $3 AND tienda_id = $4 RETURNING id, texto, tipo', [texto, tipo, fid, String(TEN_.id || TENANT_PRINCIPAL)]);
  if (!r.length) fail_('No se encontró esa foto en tu tienda.');
  return r[0];
}
