
// =====================================================================
// 👤 CREADOR: cambiar el dueño de una tienda
// =====================================================================
function creadorUsuariosTienda(tok, pc, id) {
  creador_(tok, pc); const t = rowsM_('Tiendas').find(x => x.ID === id); if (!t || t.ID === TENANT_PRINCIPAL) fail_('Tienda no encontrada.');
  entrarTienda_(t.ID);
  const us = rows_(sh_('Usuarios')).filter(x => x.Rol !== 'cliente' || x.Activo !== 'NO').map(x => ({ id: x.ID, usuario: x.Usuario, nombre: x.Nombre, rol: x.Rol, email: x.Email, telefono: x.Telefono, activo: x.Activo !== 'NO' }));
  setTen_(TENANT_PRINCIPAL, MASTER_ID);
  return { tienda: { id: t.ID, nombre: t.Nombre, codigo: t.Codigo, propietario: t.Propietario, email: t.Email, telefono: t.Telefono }, usuarios: us };
}
// o = { usuarioId } (alguien que ya está en la tienda) o { nuevo: { usuario, nombre, email, telefono } }; anterior: 'vendedor' | 'desactivar' | 'mantener'
function creadorCambiarDueno(tok, pc, id, o) {
  const yo = creador_(tok, pc); o = o || {};
  const ts = rowsM_('Tiendas'), t = ts.find(x => x.ID === id); if (!t || t.ID === TENANT_PRINCIPAL) fail_('Tienda no encontrada.');
  const mailOk = m => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m);
  entrarTienda_(t.ID);
  const us = rows_(sh_('Usuarios'));
  let u = null, creado = false;
  if (o.usuarioId) {
    u = us.find(x => x.ID === o.usuarioId); if (!u) fail_('Ese usuario no está en la tienda.');
  } else {
    const n = o.nuevo || {}, usuario = String(n.usuario || '').trim();
    if (!/^[\w.@-]{4,40}$/.test(usuario)) fail_('El usuario debe tener al menos 4 caracteres, sin espacios.');
    if (us.some(x => String(x.Usuario).toLowerCase() === usuario.toLowerCase())) fail_('Ese usuario ya existe en la tienda: elegilo de la lista.');
    const email = String(n.email || '').trim().toLowerCase(); if (!mailOk(email)) fail_('Escribí un correo válido: ahí le va a llegar el código para crear su contraseña.');
    u = { ID: id_('U'), Usuario: usuario, Clave: hash_(Utilities.getUuid()), Rol: 'admin', Nombre: String(n.nombre || usuario).trim().slice(0, 60), Email: email, Telefono: String(n.telefono || '').trim(), Direccion: '', Codigo: Utilities.getUuid().slice(0, 6).toUpperCase(), ReferidoPor: '', Puntos: 0, ComisionPct: 0, Activo: 'SI', Creado: now_() };
    add_('Usuarios', u); u = rows_(sh_('Usuarios')).find(x => x.ID === u.ID); creado = true;
  }
  const usuario = String(u.Usuario), email = String(o.email || u.Email || '').trim().toLowerCase();
  if (!mailOk(email)) fail_('La persona elegida no tiene un correo válido. Escribí su correo.');
  if (ts.some(x => x.ID !== t.ID && String(x.Propietario).toLowerCase() === usuario.toLowerCase())) fail_('Ese usuario ya figura como dueño de otra tienda. Usá otro nombre de usuario.');
  // la persona queda como administradora y activa
  upd_('Usuarios', u._row, { Rol: 'admin', Activo: 'SI', Email: email });
  // el dueño anterior
  const prev = us.find(x => String(x.Usuario).toLowerCase() === String(t.Propietario).toLowerCase() && x.ID !== u.ID);
  if (prev) { if (o.anterior === 'desactivar') upd_('Usuarios', prev._row, { Activo: 'NO' }); else if (o.anterior === 'vendedor') upd_('Usuarios', prev._row, { Rol: 'vendedor' }); }
  setTen_(TENANT_PRINCIPAL, MASTER_ID);
  const tr = rowsM_('Tiendas').find(x => x.ID === t.ID);
  updM_('Tiendas', tr._row, { Propietario: usuario, Email: email, Telefono: String(o.telefono || u.Telefono || t.Telefono || '') });
  invalidarTienda_(t);
  try { logM_(t.ID, yo.Usuario, 'DUENO_CAMBIADO', t.Propietario + ' → ' + usuario); } catch (e) { }
  try {
    MailApp.sendEmail({ to: email, name: 'Mi mundo tienda', subject: 'Ahora sos el dueño de ' + t.Nombre,
      htmlBody: '<div style="font-family:Arial;color:#12263F;max-width:520px"><h2>¡Hola ' + String(u.Nombre || usuario).replace(/</g, '&lt;') + '!</h2><p>Te asignamos como <b>dueño de la tienda «' + String(t.Nombre).replace(/</g, '&lt;') + '»</b> en Mi mundo tienda.</p><p>Tu usuario es: <b>' + usuario.replace(/</g, '&lt;') + '</b></p>' +
        (creado ? '<p>Para crear tu contraseña entrá a <a href="https://www.mimundotienda.com">www.mimundotienda.com</a>, tocá <b>«Soy dueño de tienda»</b>, escribí tu usuario y tocá <b>«¿Olvidaste tu contraseña?»</b>. Te llega un código a este correo.</p>' : '<p>Entrá a <a href="https://www.mimundotienda.com">www.mimundotienda.com</a> con <b>«Soy dueño de tienda»</b> y tu contraseña de siempre.</p>') + '</div>' });
  } catch (e) { }
  return { ok: true, usuario: usuario, email: email, creado: creado, anterior: prev ? prev.Usuario : '' };
}
