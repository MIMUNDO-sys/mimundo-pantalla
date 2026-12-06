
// =====================================================================
// 👥 ACCESOS POR PERFIL (dueño de la tienda): qué herramientas del menú ve cada persona del equipo.
//  - Perfiles con nombre (Cajero/a, Encargado/a, Vendedor/a…) y la lista de herramientas que ven.
//  - A cada usuario del equipo se le asigna un perfil; si no tiene, usa el de su rol.
//  - Se suma a «Permisos» (que sigue bloqueando los datos en el servidor), no lo reemplaza.
// =====================================================================
function pmK_() { return 'PERM_MENU_' + String(TEN_.id || TENANT_PRINCIPAL); }
function pmLeer_() {
  let c = null; try { c = JSON.parse(propT_().getProperty(pmK_()) || 'null'); } catch (e) { }
  if (!c) c = {
    perfiles: {
      cajero: { n: 'Cajero/a', ver: ['punto de venta', 'mensajes', 'mi asistencia'] },
      encargado: { n: 'Encargado/a', ver: null },
      vendedor: { n: 'Vendedor/a', ver: null },
      repartidor: { n: 'Repartidor/a', ver: null },
      empleado: { n: 'Empleado/a', ver: null }
    },
    porRol: { vendedor: 'vendedor', delivery: 'repartidor', empleado: 'empleado' },
    usuarios: {}
  };
  return c;
}
// Cualquier persona del equipo: qué puede ver (null = todo lo de su rol)
function permMenuYo(tok) {
  const u = sesion_(tok); if (u.Rol === 'admin' || u.Rol === 'cliente') return { ver: null };
  const c = pmLeer_(), pid = (c.usuarios || {})[u.ID] || (c.porRol || {})[u.Rol], p = pid && c.perfiles[pid];
  return { ver: p && Array.isArray(p.ver) ? p.ver : null, perfil: p ? p.n : '' };
}
function permMenuAdmin(tok) {
  const u = sesion_(tok); if (u.Rol !== 'admin') fail_('Solo el dueño de la tienda.');
  const us = rows_(sh_('Usuarios')).filter(x => ['admin', 'cliente'].indexOf(x.Rol) < 0 && x.Activo !== 'NO').map(x => ({ ID: x.ID, Nombre: x.Nombre || x.Usuario, Usuario: x.Usuario, Rol: x.Rol }));
  return { cfg: pmLeer_(), usuarios: us };
}
function permMenuGuardar(tok, o) {
  const u = sesion_(tok); if (u.Rol !== 'admin') fail_('Solo el dueño de la tienda.');
  o = o || {}; const k = s => String(s || '').toLowerCase().slice(0, 64), id = s => String(s || '').replace(/[^\w-]/g, '').slice(0, 30);
  const perfiles = {}; Object.keys(o.perfiles || {}).slice(0, 20).forEach(pid => { const p = o.perfiles[pid] || {}, n = String(p.n || '').trim().slice(0, 30); if (!n) return; perfiles[id(pid)] = { n: n, ver: Array.isArray(p.ver) ? p.ver.map(k).slice(0, 200) : null }; });
  const porRol = {}; ['vendedor', 'delivery', 'empleado'].forEach(r => { const v = id((o.porRol || {})[r]); if (v && perfiles[v]) porRol[r] = v; });
  const usuarios = {}; Object.keys(o.usuarios || {}).slice(0, 300).forEach(uid => { const v = id(o.usuarios[uid]); if (v && perfiles[v]) usuarios[id(uid)] = v; });
  const c = { perfiles: perfiles, porRol: porRol, usuarios: usuarios }, s = JSON.stringify(c);
  if (s.length > 8500) fail_('Demasiados perfiles o herramientas. Simplificá un poco.');
  propT_().setProperty(pmK_(), s); return c;
}
