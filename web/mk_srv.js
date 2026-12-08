

/* ===================== 🎯 MARKETING: INSPIRACIÓN Y LO QUE LA IA APRENDE =====================
   Referencias (imagen/video/link) y diseños elegidos: quedan guardados por tienda y la IA los usa en los próximos pedidos. */
function mkTabla_() {
  const c = CacheService.getScriptCache(); if (c.get('MK_REF1')) return;
  dbLote_([
    { query: "CREATE TABLE IF NOT EXISTS mk_refs (id TEXT PRIMARY KEY, tienda_id TEXT, ts TIMESTAMPTZ DEFAULT now(), tipo TEXT, nota TEXT, url TEXT, img TEXT, usar BOOLEAN DEFAULT true)" },
    { query: 'CREATE INDEX IF NOT EXISTS mk_refs_t ON mk_refs (tienda_id, ts DESC)' }
  ]);
  c.put('MK_REF1', '1', 21600);
}
function mkStaff_(tok) { const u = sesion_(tok); if (!u || u.Rol === 'cliente') fail_('Solo el equipo de la tienda.'); return u; }
function mkPub_(r) { return { id: r.id, tipo: r.tipo || '', nota: r.nota || '', url: r.url || '', img: r.img || '', usar: !(r.usar === false || r.usar === 'false' || r.usar === 'f'), ts: r.ts }; }
function mkRefLista(tok) {
  mkStaff_(tok); mkTabla_();
  return dbSql_('SELECT id, tipo, nota, url, img, usar, ts FROM mk_refs WHERE tienda_id = $1 ORDER BY ts DESC LIMIT 60', [vpTid_()]).map(mkPub_);
}
function mkRefGuardar(tok, o) {
  mkStaff_(tok); mkTabla_(); o = o || {};
  const nota = String(o.nota || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 300), usar = o.usar !== false;
  if (o.id) {
    const r = dbSql_('UPDATE mk_refs SET nota = $3, usar = $4 WHERE tienda_id = $1 AND id = $2 RETURNING id, tipo, nota, url, img, usar, ts', [vpTid_(), String(o.id), nota, usar ? 'true' : 'false']);
    if (!r.length) fail_('No encontrado.'); return { ok: 1, ref: mkPub_(r[0]) };
  }
  let img = String(o.img || ''); if (img && (!/^data:image\/(jpeg|png|webp);base64,/.test(img) || img.length > 160000)) img = '';
  const url = /^https?:\/\//i.test(String(o.url || '')) ? String(o.url).slice(0, 400) : '';
  const tipo = ['imagen', 'video', 'link', 'eleccion', 'nota'].indexOf(o.tipo) >= 0 ? o.tipo : 'nota';
  if (!nota && !img) fail_('Nada para guardar.');
  const id = id_('MKR');
  const r = dbSql_('INSERT INTO mk_refs (id, tienda_id, tipo, nota, url, img, usar) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, tipo, nota, url, img, usar, ts', [id, vpTid_(), tipo, nota, url, img, usar ? 'true' : 'false']);
  try { dbSql_('DELETE FROM mk_refs WHERE tienda_id = $1 AND id IN (SELECT id FROM mk_refs WHERE tienda_id = $1 ORDER BY ts DESC OFFSET 60)', [vpTid_()]); } catch (e) { }
  return { ok: 1, ref: mkPub_(r[0]) };
}
function mkRefBorrar(tok, id) { mkStaff_(tok); mkTabla_(); dbSql_('DELETE FROM mk_refs WHERE tienda_id = $1 AND id = $2', [vpTid_(), String(id || '')]); return { ok: 1 }; }
// Lee un link (Instagram, Facebook, TikTok, YouTube, web): título, descripción y su imagen de vista previa
function mkLinkLeer(tok, url) {
  mkStaff_(tok);
  let u = String(url || '').trim(); if (/^www\./i.test(u)) u = 'https://' + u;
  if (!/^https?:\/\/[^\s]+\.[^\s]+/i.test(u) || u.length > 600) fail_('El link no es válido.');
  const C = CacheService.getScriptCache(), ck = 'MKL_' + hash_(u).slice(0, 24), g = C.get(ck); if (g) { try { return JSON.parse(g); } catch (e) { } }
  const H = { 'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)', 'Accept-Language': 'es-AR,es;q=0.9' };
  const host = (u.match(/^https?:\/\/([^\/?#]+)/i) || [])[1] || '';
  const sitio = host.replace(/^www\./, '').replace(/^m\./, '');
  const traerImg = src => {
    try {
      const r = UrlFetchApp.fetch(src, { muteHttpExceptions: true, followRedirects: true, headers: H });
      if (r.getResponseCode() !== 200) return '';
      const ct = String(r.getHeaders()['Content-Type'] || r.getHeaders()['content-type'] || 'image/jpeg').split(';')[0];
      if (!/^image\//.test(ct)) return ''; const b = r.getBlob().getBytes(); if (b.length > 2500000) return '';
      return 'data:' + ct + ';base64,' + Utilities.base64Encode(b);
    } catch (e) { return ''; }
  };
  let out = { titulo: '', desc: '', img: '', sitio: sitio };
  try {
    const r = UrlFetchApp.fetch(u, { muteHttpExceptions: true, followRedirects: true, headers: H });
    const ct = String(r.getHeaders()['Content-Type'] || r.getHeaders()['content-type'] || '');
    if (/^image\//i.test(ct)) { out.img = traerImg(u); }
    else {
      const html = r.getContentText().slice(0, 500000);
      const meta = k => { const re1 = new RegExp('<meta[^>]+(?:property|name)=["\']' + k + '["\'][^>]*content=["\']([^"\']*)["\']', 'i'), re2 = new RegExp('<meta[^>]+content=["\']([^"\']*)["\'][^>]*(?:property|name)=["\']' + k + '["\']', 'i'); const m = html.match(re1) || html.match(re2); return m ? m[1] : ''; };
      const dec = s => String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
      out.titulo = dec(meta('og:title') || meta('twitter:title') || ((html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || '')).trim().slice(0, 160);
      out.desc = dec(meta('og:description') || meta('twitter:description') || meta('description')).trim().slice(0, 400);
      let im = dec(meta('og:image') || meta('og:image:url') || meta('twitter:image') || meta('twitter:image:src'));
      if (im && !/^https?:/i.test(im)) im = im.indexOf('//') === 0 ? 'https:' + im : 'https://' + host + (im.charAt(0) === '/' ? '' : '/') + im;
      if (im) out.img = traerImg(im);
    }
  } catch (e) { }
  if (!out.img && !out.titulo) fail_('No pudimos ver ese link (puede ser una cuenta privada). Probá con una captura de pantalla de la publicación.');
  try { const s = JSON.stringify(out); if (s.length < 95000) C.put(ck, s, 3600); } catch (e) { }
  return out;
}
