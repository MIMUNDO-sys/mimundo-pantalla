
// =====================================================================
// 🧪 DESARROLLO (panel del creador): qué herramientas ve cada tienda y qué ven los clientes.
//  - Cada herramienta tiene un estado: 'listo' (todas las tiendas), 'prueba' (solo las tiendas piloto) u 'off' (nadie).
//  - Por tienda se puede forzar «mostrar» u «ocultar» cualquier herramienta.
//  - Las herramientas nuevas que todavía no están en la lista quedan ocultas hasta que el creador las habilite.
//  - La tienda principal (la del creador) ve todo siempre, para poder probar.
// =====================================================================
const DEV_K_ = 'DEV_HAB';
function devLeer_() { try { return JSON.parse(propT_().getProperty(DEV_K_) || 'null') || {}; } catch (e) { return {}; } }
function devCalc_(cfg, tid, grupo) {
  const G = (cfg[grupo] || {}), out = { init: !!cfg.init, ocultas: [], conocidas: Object.keys(G), todas: false };
  if (!cfg.init || tid === TENANT_PRINCIPAL) { out.todas = true; return out; }
  const T = (cfg.tiendas || {})[tid] || {}, mo = T.mostrar || [], oc = T.ocultar || [], pr = grupo === 'panel' ? 'p:' : 'c:';
  Object.keys(G).forEach(k => {
    const e = G[k].e || 'listo', ver = e === 'listo' ? oc.indexOf(pr + k) < 0 : mo.indexOf(pr + k) >= 0;
    if (!ver) out.ocultas.push(k);
  });
  return out;
}
// Logueado: lo que no puede ver la tienda del usuario (panel y menú de clientes)
function devVisible(tok) {
  sesion_(tok); const cfg = devLeer_(), tid = TEN_.id;
  return { panel: devCalc_(cfg, tid, 'panel'), cliente: devCalc_(cfg, tid, 'cliente'), nuevasOcultas: !!cfg.init && tid !== TENANT_PRINCIPAL };
}
// Público (clientes sin sesión): lo que se oculta del menú de la tienda que están mirando
function devVisiblePub(cod) {
  const t = tienda_(cod || TENANT_PRINCIPAL); const cfg = devLeer_();
  return { cliente: devCalc_(cfg, t ? t.ID : TENANT_PRINCIPAL, 'cliente'), nuevasOcultas: !!cfg.init };
}
// Creador: configuración completa + tiendas
function devCfg(tok) {
  aboCreador_(tok);
  const T = rowsM_('Tiendas').map(t => ({ id: t.ID, nombre: t.Nombre, codigo: t.Codigo, principal: t.ID === TENANT_PRINCIPAL }));
  return { cfg: devLeer_(), tiendas: T };
}
// Creador: guarda. o = { panel:{k:{n,e}}, cliente:{k:{n,e}}, tiendas:{id:{mostrar:[],ocultar:[]}} }
function devGuardar(tok, o) {
  aboCreador_(tok); o = o || {};
  const limpiaK = k => String(k || '').toLowerCase().slice(0, 64);
  const grupo = g => { const r = {}; Object.keys(g || {}).slice(0, 300).forEach(k => { const x = g[k] || {}, e = ['listo', 'prueba', 'off'].indexOf(x.e) >= 0 ? x.e : 'listo'; r[limpiaK(k)] = { n: String(x.n || k).slice(0, 60), e: e }; }); return r; };
  const ids = {}; rowsM_('Tiendas').forEach(t => { ids[t.ID] = 1; });
  const tiendas = {}; Object.keys(o.tiendas || {}).forEach(id => { if (!ids[id]) return; const x = o.tiendas[id] || {}, a = v => (Array.isArray(v) ? v : []).map(limpiaK).slice(0, 300); const r = { mostrar: a(x.mostrar), ocultar: a(x.ocultar) }; if (r.mostrar.length || r.ocultar.length) tiendas[id] = r; });
  const cfg = { init: true, panel: grupo(o.panel), cliente: grupo(o.cliente), tiendas: tiendas, act: new Date().toISOString() };
  const s = JSON.stringify(cfg); if (s.length > 8500) fail_('Demasiadas excepciones guardadas. Simplificá algunas.');
  propT_().setProperty(DEV_K_, s);
  return cfg;
}
