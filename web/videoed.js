/* =====================================================================
   Mi mundo · ✂️ Editor de video
   Escenas (fotos, videos, flyers, diseños, imágenes con IA), textos
   animados, stickers, fotos encima, estilos, música, grabación de voz con
   efectos y exportación a video. Todo se guarda en este aparato (IndexedDB).
   window.mmVideoEd.montar(cont, { ia, flyers(), dibujarFlyer(f,cv), estudio })
   ===================================================================== */
(function () {
  if (window.mmVideoEd) return;

  // ------------------------------------------------------------------ datos fijos
  var FMT = {
    vertical: { n: 'Vertical 9:16 (Estados, Reels, TikTok)', w: 720, h: 1280 },
    tv: { n: 'Horizontal 16:9 (TV, YouTube, Facebook)', w: 1280, h: 720 },
    cuadrado: { n: 'Cuadrado 1:1 (Instagram)', w: 1080, h: 1080 }
  };
  var ESTILOS = {
    limpio: { n: '⬜ Limpio', d: 'Fondo blanco, letras prolijas y fundidos suaves.', fondo: '#ffffff', txt: '#0f172a', caja: '', fuente: 'Montserrat', peso: '900', anim: 'subir', trans: 'fundido', mov: 'zoom', ajuste: 'contener' },
    dinamico: { n: '⚡ Dinámico', d: 'Oscuro, textos que rebotan y escenas que se deslizan.', fondo: '#0f172a', txt: '#ffffff', caja: '#7c3aed', fuente: 'Poppins', peso: '900', anim: 'rebote', trans: 'deslizar', mov: 'zoom', ajuste: 'cubrir' },
    oferta: { n: '🔥 Oferta', d: 'Amarillo y rojo, precios que laten y flashes.', fondo: '#facc15', txt: '#b91c1c', caja: '#ffffff', fuente: 'Anton', peso: '400', anim: 'pulso', trans: 'flash', mov: 'zoom', ajuste: 'contener' },
    elegante: { n: '✨ Elegante', d: 'Negro, letra fina y transiciones lentas.', fondo: '#111827', txt: '#f8fafc', caja: '', fuente: 'Georgia', peso: '700', anim: 'fundido', trans: 'lento', mov: 'lento', ajuste: 'cubrir' },
    clasico: { n: '🟩 Clásico (el de antes)', d: 'La foto entera sobre un fondo desenfocado, como los videos de siempre.', fondo: '#0E7A34', txt: '#ffffff', caja: 'rgba(0,0,0,.45)', fuente: 'Montserrat', peso: '900', anim: 'fundido', trans: 'fundido', mov: 'zoom', ajuste: 'desenfoque' }
  };
  var ANIMS = { subir: 'Sube y aparece', rebote: 'Rebote', pulso: 'Late (para precios)', fundido: 'Aparece suave', deslizar: 'Entra de costado', maquina: 'Máquina de escribir', nada: 'Sin animación' };
  var MOVS = { zoom: 'Acercar despacio', alejar: 'Alejar despacio', lento: 'Casi quieto', izq: 'Moverse a la izquierda', der: 'Moverse a la derecha', nada: 'Quieto' };
  var AJUSTES = { contener: 'Entera (con bordes)', cubrir: 'Llenar la pantalla', desenfoque: 'Entera con fondo desenfocado' };
  var TRANS = { estilo: 'La del estilo', fundido: 'Fundido', deslizar: 'Deslizar', flash: 'Flash', lento: 'Fundido lento', corte: 'Corte directo' };
  var EFECTOS = { normal: '🙂 Normal', ardilla: '🐿️ Ardilla (aguda)', grave: '🧔 Grave', monstruo: '👹 Monstruo', robot: '🤖 Robot', eco: '🏔️ Eco', estadio: '🏟️ Estadio', radio: '📻 Radio', megafono: '📢 Megáfono' };
  var FUENTES = ['Montserrat', 'Poppins', 'Anton', 'Bebas Neue', 'Oswald', 'Roboto', 'Pacifico', 'Lobster', 'Georgia', 'Arial'];
  var STICKERS = ['🔥', '⭐', '💥', '🎉', '🛒', '💲', '🏷️', '❤️', '👉', '✅', '🎁', '🥩', '🍕', '🍺', '🥤', '🍦', '☀️', '❄️', '🎄', '🧉'];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function uid() { return Math.random().toString(36).slice(2, 10); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function aviso(t, mal) { try { if (typeof toast === 'function') return toast(t, mal); } catch (e) { } console.log(t); }
  function seg(t) { t = Math.max(0, t); var m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + (s < 10 ? '0' : '') + s; }

  // ------------------------------------------------------------------ almacenamiento (IndexedDB)
  var DBP = null;
  function db() {
    if (!DBP) DBP = new Promise(function (ok, ko) {
      var r = indexedDB.open('mm_videoed', 1);
      r.onupgradeneeded = function () { var d = r.result; d.createObjectStore('proy', { keyPath: 'id' }); d.createObjectStore('media'); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { ko(r.error); };
    });
    return DBP;
  }
  function tx(store, modo, fn) {
    return db().then(function (d) {
      return new Promise(function (ok, ko) {
        var t = d.transaction(store, modo), s = t.objectStore(store), r = fn(s);
        t.oncomplete = function () { ok(r && r.result); }; t.onerror = function () { ko(t.error); }; t.onabort = function () { ko(t.error); };
      });
    });
  }
  var DBX = {
    guardarProy: function (p) { return tx('proy', 'readwrite', function (s) { return s.put(p); }); },
    proyectos: function () { return tx('proy', 'readonly', function (s) { return s.getAll(); }); },
    borrarProy: function (id) { return tx('proy', 'readwrite', function (s) { return s.delete(id); }); },
    guardarMedia: function (k, b) { return tx('media', 'readwrite', function (s) { return s.put(b, k); }); },
    media: function (k) { return tx('media', 'readonly', function (s) { return s.get(k); }); }
  };

  // ------------------------------------------------------------------ medios en memoria
  var MEDIA = {}; // key -> {tipo:'img'|'video'|'audio', el, buf, url}
  function cargarMedia(key) {
    if (!key) return Promise.resolve(null);
    if (MEDIA[key]) return MEDIA[key].p;
    var m = MEDIA[key] = {};
    m.p = DBX.media(key).then(function (blob) {
      if (!blob) return null;
      return desdeBlob(key, blob);
    }).catch(function () { return null; });
    return m.p;
  }
  function desdeBlob(key, blob) {
    var m = MEDIA[key] || (MEDIA[key] = {});
    var url = URL.createObjectURL(blob); m.url = url; m.blob = blob;
    var t = blob.type || '';
    if (/^video\//.test(t)) {
      m.tipo = 'video';
      return new Promise(function (ok) {
        var v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
        v.onloadeddata = function () { m.el = v; ok(m); }; v.onerror = function () { ok(null); };
      });
    }
    if (/^audio\//.test(t) || key.indexOf('aud_') === 0) {
      m.tipo = 'audio';
      return blob.arrayBuffer().then(function (ab) { return ctxAudio().decodeAudioData(ab); }).then(function (buf) { m.buf = buf; return m; }).catch(function () { return null; });
    }
    m.tipo = 'img';
    return new Promise(function (ok) {
      var im = new Image(); im.onload = function () { m.el = im; ok(m); }; im.onerror = function () { ok(null); }; im.src = url;
    });
  }
  function agregarBlob(blob, pref) {
    var key = (pref || 'm_') + Date.now().toString(36) + uid();
    MEDIA[key] = {};
    MEDIA[key].p = desdeBlob(key, blob);
    return DBX.guardarMedia(key, blob).catch(function () { aviso('No hay lugar para guardar en este aparato; el video funciona igual mientras no cierres.', 1); })
      .then(function () { return MEDIA[key].p; }).then(function () { return key; });
  }
  function dataUrlABlob(du) { return fetch(du).then(function (r) { return r.blob(); }); }
  function canvasABlob(cv) { return new Promise(function (ok) { cv.toBlob(ok, 'image/jpeg', 0.9); }); }
  function achicarImagen(file, max) {
    if (/^video\//.test(file.type)) return Promise.resolve(file);
    return new Promise(function (ok) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var k = Math.min(1, max / Math.max(im.width, im.height)); if (k >= 1 && file.size < 2.5e6) { URL.revokeObjectURL(u); return ok(file); }
        var c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        c.toBlob(function (b) { ok(b || file); }, /png/.test(file.type) ? 'image/png' : 'image/jpeg', 0.9);
      };
      im.onerror = function () { ok(file); }; im.src = u;
    });
  }
  var AC = null;
  function ctxAudio() { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); return AC; }

  // ------------------------------------------------------------------ efectos de voz
  function mono(buf) {
    var n = buf.length, out = new Float32Array(n), ch = buf.numberOfChannels;
    for (var c = 0; c < ch; c++) { var d = buf.getChannelData(c); for (var i = 0; i < n; i++) out[i] += d[i] / ch; }
    return out;
  }
  // Cambia el tono sin cambiar la duración (estirar con ventanas + re-muestrear)
  function cambiarTono(x, f) {
    var N = 2048, Hs = 512, Ha = Hs / f, win = new Float32Array(N);
    for (var i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
    var largo = Math.ceil(x.length * f) + N, y = new Float32Array(largo), w = new Float32Array(largo);
    for (var m = 0; ; m++) {
      var pin = Math.round(m * Ha), pout = m * Hs; if (pin + N > x.length) break;
      for (var j = 0; j < N; j++) { y[pout + j] += x[pin + j] * win[j]; w[pout + j] += win[j]; }
    }
    for (var k = 0; k < largo; k++) if (w[k] > 1e-3) y[k] /= w[k];
    var out = new Float32Array(x.length);
    for (var n = 0; n < out.length; n++) { var p = n * f, a = Math.floor(p), b = p - a; out[n] = (y[a] || 0) * (1 - b) + (y[a + 1] || 0) * b; }
    return out;
  }
  function curvaDist(k) { var n = 1024, c = new Float32Array(n); for (var i = 0; i < n; i++) { var x = i * 2 / n - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } return c; }
  function procesarVoz(buf, ef) {
    if (!buf) return Promise.resolve(null);
    var sr = buf.sampleRate, x = mono(buf);
    if (ef === 'ardilla') x = cambiarTono(x, 1.5); else if (ef === 'grave') x = cambiarTono(x, 0.78); else if (ef === 'monstruo') x = cambiarTono(x, 0.6);
    var extra = ef === 'eco' ? 1.5 : ef === 'estadio' ? 2.5 : 0;
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    var oc = new OAC(1, x.length + Math.round(extra * sr), sr);
    var b = oc.createBuffer(1, x.length, sr); b.getChannelData(0).set(x);
    var s = oc.createBufferSource(); s.buffer = b;
    var fin = oc.createGain(); fin.connect(oc.destination);
    if (ef === 'robot') {
      var g = oc.createGain(); g.gain.value = 0; var o = oc.createOscillator(); o.frequency.value = 55; o.connect(g.gain); o.start();
      s.connect(g); g.connect(fin); fin.gain.value = 1.6;
    } else if (ef === 'eco') {
      var d = oc.createDelay(1); d.delayTime.value = 0.28; var fb = oc.createGain(); fb.gain.value = 0.42;
      s.connect(fin); s.connect(d); d.connect(fb); fb.connect(d); d.connect(fin);
    } else if (ef === 'estadio') {
      var cv = oc.createConvolver(), L = Math.round(sr * 2.2), ir = oc.createBuffer(2, L, sr);
      for (var c = 0; c < 2; c++) { var dd = ir.getChannelData(c); for (var i = 0; i < L; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3); }
      cv.buffer = ir; var seco = oc.createGain(); seco.gain.value = 0.8; var mojado = oc.createGain(); mojado.gain.value = 0.5;
      s.connect(seco); seco.connect(fin); s.connect(cv); cv.connect(mojado); mojado.connect(fin);
    } else if (ef === 'radio' || ef === 'megafono') {
      var hp = oc.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = ef === 'radio' ? 500 : 700;
      var lp = oc.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = ef === 'radio' ? 3200 : 2800;
      var ws = oc.createWaveShaper(); ws.curve = curvaDist(ef === 'radio' ? 4 : 20);
      s.connect(hp); hp.connect(lp); lp.connect(ws); ws.connect(fin); fin.gain.value = ef === 'radio' ? 0.9 : 0.7;
    } else s.connect(fin);
    s.start();
    return oc.startRendering();
  }

  // ------------------------------------------------------------------ dibujo
  function pinta(c, im, x, y, w, h, aj) {
    var iw = im.videoWidth || im.naturalWidth || im.width, ih = im.videoHeight || im.naturalHeight || im.height; if (!iw || !ih) return;
    var k = aj === 'cubrir' ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih);
    var dw = iw * k, dh = ih * k;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); c.restore();
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function lineas(c, t, maxW) {
    var out = [];
    String(t || '').split('\n').forEach(function (par) {
      var ws = par.split(/\s+/).filter(Boolean), cur = '';
      ws.forEach(function (w) { var p = cur ? cur + ' ' + w : w; if (!cur || c.measureText(p).width <= maxW) cur = p; else { out.push(cur); cur = w; } });
      out.push(cur);
    });
    return out;
  }
  function easeBack(a) { var s = 1.70158; a -= 1; return a * a * ((s + 1) * a + s) + 1; }
  function estiloDe(P) { return ESTILOS[P.estilo] || ESTILOS.limpio; }

  // Dibuja un texto; devuelve su caja (para tocarlo y moverlo)
  function dibTexto(c, W, H, el, lt, st, alfa) {
    var m = Math.min(W, H), desde = +el.desde || 0;
    if (lt < desde) return null;
    if (el.hasta && lt > +el.hasta) return null;
    var a = clamp((lt - desde) / 0.6, 0, 1), anim = el.anim || st.anim, tam = (el.tam || 0.08) * m;
    var fuente = el.fuente || st.fuente, peso = el.peso || st.peso, col = el.color || st.txt, caja = el.caja != null ? el.caja : st.caja;
    var esEmoji = /^\p{Extended_Pictographic}/u.test(el.texto || '') && (el.texto || '').length <= 4;
    if (esEmoji) caja = '';
    c.font = peso + ' ' + Math.round(tam) + 'px "' + fuente + '", Arial, sans-serif';
    var txt = el.mayus ? String(el.texto || '').toUpperCase() : String(el.texto || '');
    if (anim === 'maquina') { var n = Math.floor(txt.length * clamp((lt - desde) / Math.max(0.4, txt.length * 0.045), 0, 1)); txt = txt.slice(0, n); a = 1; }
    var L = lineas(c, txt, W * (el.ancho || 0.86)), lh = tam * 1.15;
    var w = Math.max.apply(null, L.map(function (l) { return c.measureText(l).width; }).concat([1])), h = L.length * lh;
    var cx = (el.x != null ? el.x : 0.5) * W, cy = (el.y != null ? el.y : 0.5) * H;
    var op = alfa, sc = 1, dx = 0, dy = 0;
    if (anim === 'subir') { op *= a; dy = (1 - a) * m * 0.05; }
    else if (anim === 'rebote') { sc = a < 1 ? Math.max(0.01, easeBack(a)) : 1; op *= clamp(a * 3, 0, 1); }
    else if (anim === 'pulso') { sc = (a < 1 ? Math.max(0.01, easeBack(a)) : 1) * (1 + 0.045 * Math.sin((lt - desde) * 6)); op *= clamp(a * 3, 0, 1); }
    else if (anim === 'fundido') { op *= clamp((lt - desde) / 0.9, 0, 1); }
    else if (anim === 'deslizar') { dx = -(1 - easeBack(a)) * W * 0.7; op *= clamp(a * 2, 0, 1); }
    if (op <= 0.001) return { x: cx - w / 2, y: cy - h / 2, w: w, h: h };
    c.save(); c.globalAlpha = op; c.translate(cx + dx, cy + dy); c.scale(sc, sc);
    var pad = tam * 0.3;
    if (caja) { c.fillStyle = caja; rr(c, -w / 2 - pad, -h / 2 - pad * 0.6, w + pad * 2, h + pad * 1.2, tam * 0.25); c.fill(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (!caja && !esEmoji) { c.lineJoin = 'round'; c.lineWidth = tam * 0.08; c.strokeStyle = (lum(col) > 0.5) ? 'rgba(0,0,0,.35)' : 'rgba(255,255,255,.55)'; L.forEach(function (l, i) { c.strokeText(l, 0, -h / 2 + lh * (i + 0.5)); }); }
    c.fillStyle = col; L.forEach(function (l, i) { c.fillText(l, 0, -h / 2 + lh * (i + 0.5)); });
    c.restore();
    return { x: cx - w / 2 - pad, y: cy - h / 2 - pad, w: w + pad * 2, h: h + pad * 2 };
  }
  function lum(hex) { var m = String(hex).match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i); if (!m) return 0.5; return (0.299 * parseInt(m[1], 16) + 0.587 * parseInt(m[2], 16) + 0.114 * parseInt(m[3], 16)) / 255; }
  function dibFoto(c, W, H, el, lt, alfa) {
    var md = MEDIA[el.src]; if (!md || !md.el) return null;
    var desde = +el.desde || 0; if (lt < desde) return null;
    var a = clamp((lt - desde) / 0.5, 0, 1), im = md.el, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
    var w = (el.w || 0.35) * W, h = w * ih / iw, cx = (el.x != null ? el.x : 0.5) * W, cy = (el.y != null ? el.y : 0.5) * H;
    c.save(); c.globalAlpha = alfa * a; c.translate(cx, cy); var s = a < 1 ? Math.max(0.01, easeBack(a)) : 1; c.scale(s, s);
    if (el.sombra !== false) { c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = w * 0.05; c.shadowOffsetY = w * 0.02; }
    if (el.redondo) { c.beginPath(); c.arc(0, 0, Math.min(w, h) / 2, 0, 7); c.clip(); }
    c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
    return { x: cx - w / 2, y: cy - h / 2, w: w, h: h };
  }
  // Dibuja una escena completa a su tiempo local
  function dibEscena(c, W, H, P, e, lt, alfa, cajas) {
    var st = estiloDe(P), m = MEDIA[e.src];
    c.save(); c.globalAlpha = alfa;
    c.fillStyle = e.fondo || st.fondo; c.fillRect(0, 0, W, H);
    var med = m && m.el, p = clamp(lt / Math.max(0.1, e.dur), 0, 1), z = 1, dx = 0, mov = e.mov || st.mov;
    if (mov === 'zoom') z = 1 + 0.08 * p; else if (mov === 'alejar') z = 1.08 - 0.08 * p; else if (mov === 'lento') z = 1 + 0.035 * p;
    else if (mov === 'izq') { z = 1.08; dx = 0.03 - 0.06 * p; } else if (mov === 'der') { z = 1.08; dx = -0.03 + 0.06 * p; }
    if (med) {
      var aj = e.ajuste || st.ajuste;
      c.save(); c.translate(W / 2 + dx * W, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
      if (aj === 'desenfoque') {
        c.save(); try { c.filter = 'blur(28px) brightness(0.6) saturate(1.2)'; } catch (x) { } pinta(c, med, -W * 0.05, -H * 0.05, W * 1.1, H * 1.1, 'cubrir'); c.restore();
        c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = W * 0.02; pinta(c, med, W * 0.03, H * 0.03, W * 0.94, H * 0.94, 'contener'); c.restore();
      } else pinta(c, med, 0, 0, W, H, aj);
      c.restore();
    }
    c.restore();
    (e.capas || []).forEach(function (el) {
      var b = el.tipo === 'foto' ? dibFoto(c, W, H, el, lt, alfa) : dibTexto(c, W, H, el, lt, st, alfa);
      if (b && cajas) cajas.push({ id: el.id, b: b });
    });
  }
  function total(P) { return P.escenas.reduce(function (a, e) { return a + Math.max(0.5, +e.dur || 3); }, 0); }
  function escenaEn(P, t) {
    var acc = 0;
    for (var i = 0; i < P.escenas.length; i++) { var d = Math.max(0.5, +P.escenas[i].dur || 3); if (t < acc + d || i === P.escenas.length - 1) return { i: i, lt: Math.min(t - acc, d), ini: acc }; acc += d; }
    return null;
  }
  function transDe(P, e) { var t = e.trans && e.trans !== 'estilo' ? e.trans : estiloDe(P).trans; return t; }
  // Cuadro completo en el tiempo t
  function cuadro(c, W, H, P, t, cajas) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    if (!P.escenas.length) { c.fillStyle = estiloDe(P).fondo; c.fillRect(0, 0, W, H); return; }
    var q = escenaEn(P, t), e = P.escenas[q.i], prev = q.i > 0 ? P.escenas[q.i - 1] : null, tr = transDe(P, e);
    var T = tr === 'lento' ? 1 : tr === 'corte' ? 0 : 0.5, k = T ? clamp(q.lt / T, 0, 1) : 1;
    sincVideo(e, q.lt);
    if (prev && k < 1) {
      var plt = Math.max(0.5, +prev.dur || 3);
      if (tr === 'deslizar') {
        var ek = 1 - Math.pow(1 - k, 3);
        c.save(); c.translate(-ek * W, 0); dibEscena(c, W, H, P, prev, plt, 1); c.restore();
        c.save(); c.translate((1 - ek) * W, 0); dibEscena(c, W, H, P, e, q.lt, 1, cajas); c.restore();
      } else if (tr === 'flash') {
        dibEscena(c, W, H, P, e, q.lt, 1, cajas);
        c.fillStyle = 'rgba(255,255,255,' + (1 - k) + ')'; c.fillRect(0, 0, W, H);
      } else {
        dibEscena(c, W, H, P, prev, plt, 1); dibEscena(c, W, H, P, e, q.lt, k, cajas);
      }
    } else dibEscena(c, W, H, P, e, q.lt, 1, cajas);
    if (q.i === 0 && q.lt < 0.4 && tr !== 'corte') { c.fillStyle = 'rgba(0,0,0,' + (1 - q.lt / 0.4) * 0.9 + ')'; c.fillRect(0, 0, W, H); }
  }
  // Mantiene el video de la escena en el tiempo correcto
  var REPRO = false;
  function sincVideo(e, lt) {
    var m = MEDIA[e.src]; if (!m || m.tipo !== 'video' || !m.el) return;
    var v = m.el, d = v.duration || 0, objetivo = d ? (e.vIni || 0) + (lt % Math.max(0.1, d - (e.vIni || 0))) : lt;
    if (REPRO) {
      if (v.paused) { try { v.currentTime = objetivo; } catch (x) { } v.play().catch(function () { }); }
      else if (Math.abs(v.currentTime - objetivo) > 0.35) { try { v.currentTime = objetivo; } catch (x) { } }
    } else { if (!v.paused) v.pause(); if (Math.abs(v.currentTime - objetivo) > 0.05) { try { v.currentTime = objetivo; } catch (x) { } } }
  }
  function pausarVideos() { Object.keys(MEDIA).forEach(function (k) { var m = MEDIA[k]; if (m && m.tipo === 'video' && m.el && !m.el.paused) m.el.pause(); }); }

  // ------------------------------------------------------------------ audio (música + voz)
  var VOZ_CACHE = {};
  function vozProcesada(P) {
    var v = P.voz; if (!v || !v.src) return Promise.resolve(null);
    return cargarMedia(v.src).then(function (m) {
      if (!m || !m.buf) return null;
      var k = v.src + '|' + (v.efecto || 'normal');
      if (!VOZ_CACHE[k]) VOZ_CACHE[k] = (v.efecto && v.efecto !== 'normal') ? procesarVoz(m.buf, v.efecto) : Promise.resolve(m.buf);
      return VOZ_CACHE[k];
    });
  }
  // Arranca música y voz desde el segundo t0 hacia 'destino'. Devuelve una función para pararlos.
  function sonar(ac, destino, P, t0, vozBuf) {
    var fuentes = [], dur = total(P), ahora = ac.currentTime;
    var mu = P.musica && MEDIA[P.musica.src];
    if (mu && mu.buf) {
      var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = mu.buf; s.loop = true;
      var vol = P.musica.vol != null ? +P.musica.vol : 0.6;
      g.gain.setValueAtTime(vol, ahora);
      var fin = ahora + Math.max(0, dur - t0);
      if (dur - t0 > 1.2) { g.gain.setValueAtTime(vol, fin - 1.2); g.gain.linearRampToValueAtTime(0, fin); }
      s.connect(g); g.connect(destino); s.start(ahora, t0 % mu.buf.duration); s.stop(fin + 0.05); fuentes.push(s);
    }
    if (vozBuf) {
      var desde = +(P.voz.desde || 0), off = t0 - desde;
      if (off < vozBuf.duration) {
        var sv = ac.createBufferSource(), gv = ac.createGain(); sv.buffer = vozBuf; gv.gain.value = P.voz.vol != null ? +P.voz.vol : 1;
        sv.connect(gv); gv.connect(destino);
        if (off >= 0) sv.start(ahora, off); else sv.start(ahora - off, 0);
        fuentes.push(sv);
      }
    }
    return function () { fuentes.forEach(function (s) { try { s.stop(); } catch (e) { } }); };
  }

  // ------------------------------------------------------------------ estilos de la pantalla
  var CSS = '' +
    '.mve{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a}' +
    '.mve *{box-sizing:border-box}' +
    '.mve-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:8px;margin-bottom:10px}' +
    '.mve-b{border:1px solid #cbd5e1;background:#fff;border-radius:10px;padding:8px 11px;font:inherit;font-size:14px;cursor:pointer;color:#0f172a;white-space:nowrap}' +
    '.mve-b:hover{background:#eef2ff}.mve-b:disabled{opacity:.5;cursor:default}' +
    '.mve-p{background:#2563eb;border-color:#2563eb;color:#fff}.mve-p:hover{background:#1d4ed8}' +
    '.mve-ia{background:linear-gradient(135deg,#7c3aed,#0ea5e9);color:#fff;border:0;font-weight:700}' +
    '.mve-rojo{background:#be123c;border-color:#be123c;color:#fff}' +
    '.mve-in{border:1px solid #cbd5e1;border-radius:10px;padding:8px;font:inherit;font-size:14px;background:#fff;color:#0f172a}' +
    '.mve-cuerpo{display:grid;grid-template-columns:230px 1fr 300px;gap:10px;align-items:start}' +
    '@media(max-width:1100px){.mve-cuerpo{grid-template-columns:1fr 1fr}.mve-esc{grid-column:1/3;order:2}.mve-vis{grid-column:1/3;order:1;position:static!important}.mve-pan{grid-column:1/3;order:3}.mve-lienzo canvas{max-height:55vh}}' +
    '.mve-caja{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:10px}' +
    '.mve-caja h4{margin:0 0 8px;font-size:15px}' +
    '.mve-lista{display:flex;flex-direction:column;gap:6px;max-height:560px;overflow:auto}' +
    '@media(max-width:1100px){.mve-lista{flex-direction:row;overflow-x:auto;max-height:none}.mve-it{flex:0 0 150px}}' +
    '.mve-it{border:2px solid #e2e8f0;border-radius:10px;padding:5px;cursor:pointer;background:#f8fafc;position:relative}' +
    '.mve-it.on{border-color:#2563eb;background:#eff6ff}' +
    '.mve-it canvas{width:100%;border-radius:6px;display:block;background:#000}' +
    '.mve-it .d{display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-top:4px;gap:4px}' +
    '.mve-it .d button{border:0;background:#e2e8f0;border-radius:6px;padding:2px 6px;cursor:pointer;font-size:12px}' +
    '.mve-vis{position:sticky;top:8px}' +
    '.mve-lienzo{background:repeating-conic-gradient(#e2e8f0 0 25%,#f8fafc 0 50%) 0 0/20px 20px;border-radius:14px;display:flex;justify-content:center;align-items:center;padding:8px;min-height:300px}' +
    '.mve-lienzo canvas{max-width:100%;max-height:68vh;box-shadow:0 4px 18px rgba(0,0,0,.25);border-radius:6px;touch-action:none;cursor:pointer}' +
    '.mve-ctrl{display:flex;gap:8px;align-items:center;margin-top:8px}.mve-ctrl input[type=range]{flex:1}' +
    '.mve-f{display:flex;flex-direction:column;gap:3px;margin-bottom:8px;font-size:12px;color:#475569}' +
    '.mve-f>span{font-weight:600}' +
    '.mve-f input,.mve-f select,.mve-f textarea{border:1px solid #cbd5e1;border-radius:8px;padding:7px;font:inherit;font-size:14px;color:#0f172a;background:#fff;width:100%}' +
    '.mve-f input[type=color]{padding:2px;height:36px}.mve-f input[type=range]{padding:0}' +
    '.mve-fila{display:flex;gap:8px}.mve-fila>*{flex:1;min-width:0}' +
    '.mve-tabs{display:flex;gap:4px;margin-bottom:8px}.mve-tabs button{flex:1;border:1px solid #cbd5e1;background:#fff;border-radius:9px;padding:7px 4px;font:inherit;font-size:13px;cursor:pointer}.mve-tabs button.on{background:#0f172a;color:#fff;border-color:#0f172a}' +
    '.mve-capa{display:flex;align-items:center;gap:6px;border:1px solid #e2e8f0;border-radius:8px;padding:6px;margin-bottom:5px;cursor:pointer;font-size:13px}.mve-capa.on{border-color:#2563eb;background:#eff6ff}.mve-capa span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.mve-stk{display:flex;flex-wrap:wrap;gap:4px}.mve-stk button{font-size:22px;border:1px solid #e2e8f0;background:#fff;border-radius:8px;width:40px;height:40px;cursor:pointer}' +
    '.mve-est{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.mve-est button{text-align:left;border:2px solid #e2e8f0;border-radius:12px;padding:10px;background:#fff;cursor:pointer;font:inherit}.mve-est button.on{border-color:#2563eb;box-shadow:0 0 0 3px rgba(37,99,235,.15)}.mve-est b{display:block}.mve-est small{color:#64748b}' +
    '.mve-chk{display:flex!important;gap:8px;align-items:center;font-size:14px;margin:4px 0 10px;grid-template-columns:none!important}.mve-chk input{width:auto!important;margin:0!important;flex:none}' +
    '.mve-mod{position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:99980;display:flex;align-items:center;justify-content:center;padding:12px}' +
    '.mve-modc{background:#fff;border-radius:16px;padding:16px;max-width:720px;width:100%;max-height:90vh;overflow:auto;position:relative}' +
    '.mve-x{position:absolute;top:8px;right:10px;border:0;background:#f1f5f9;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:16px}' +
    '.mve-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px}.mve-grid .g{border:2px solid #e2e8f0;border-radius:10px;padding:4px;cursor:pointer;text-align:center;font-size:12px}.mve-grid .g.on{border-color:#2563eb;background:#eff6ff}.mve-grid canvas{width:100%;border-radius:6px}' +
    '.mve-mut{color:#64748b;font-size:13px}' +
    '.mve-rec{display:inline-block;width:10px;height:10px;border-radius:50%;background:#dc2626;margin-right:6px;animation:mverec 1s infinite}@keyframes mverec{50%{opacity:.2}}' +
    '.mve-prog{height:8px;background:#e2e8f0;border-radius:99px;overflow:hidden;margin:8px 0}.mve-prog i{display:block;height:100%;background:#2563eb;width:0}';
  function estilos() { if (document.getElementById('mve_css')) return; var s = document.createElement('style'); s.id = 'mve_css'; s.textContent = CSS; document.head.appendChild(s); }
  function modal(html) {
    var d = document.createElement('div'); d.className = 'mve-mod';
    d.innerHTML = '<div class="mve-modc"><button class="mve-x" data-cerrar>✕</button>' + html + '</div>';
    document.body.appendChild(d);
    d.cerrar = function () { d.remove(); };
    d.querySelector('[data-cerrar]').onclick = d.cerrar;
    d.addEventListener('click', function (e) { if (e.target === d) d.cerrar(); });
    return d;
  }

  // ------------------------------------------------------------------ editor
  function nuevoProy() {
    return { id: 'v' + Date.now().toString(36), nombre: 'Mi video ' + new Date().toLocaleDateString('es-AR'), fmt: 'vertical', estilo: 'limpio', escenas: [], musica: null, voz: null, creado: Date.now() };
  }
  function nuevaEscena(o) { return Object.assign({ id: uid(), src: '', dur: 3, mov: '', ajuste: '', fondo: '', trans: 'estilo', capas: [] }, o || {}); }
  function nuevoTexto(o) { return Object.assign({ id: uid(), tipo: 'texto', texto: 'Tu texto', x: 0.5, y: 0.5, tam: 0.08, color: '', caja: null, fuente: '', anim: '', desde: 0.2, hasta: 0, mayus: false, ancho: 0.86 }, o || {}); }

  function Ed(cont, op) {
    var E = this; E.op = op || {}; E.cont = cont; E.P = null; E.esc = 0; E.sel = null; E.t = 0; E.play = false; E.tab = 'escena';
    estilos();
    cont.innerHTML = '<div class="mve">' +
      '<div class="mve-bar">' +
      ' <input class="mve-in" data-nom style="flex:1 1 180px;min-width:140px" title="Nombre del video">' +
      ' <select class="mve-in" data-fmt>' + Object.keys(FMT).map(function (k) { return '<option value="' + k + '">' + FMT[k].n + '</option>'; }).join('') + '</select>' +
      ' <button class="mve-b" data-a="deshacer" title="Deshacer (Ctrl+Z)">↶ Deshacer</button>' +
      ' <button class="mve-b" data-a="rehacer" title="Rehacer (Ctrl+Y)">↷ Rehacer</button>' +
      ' <button class="mve-b" data-a="estilo">🎨 Estilo</button>' +
      ' <button class="mve-b mve-ia" data-a="ia">🤖 Armar con IA</button>' +
      ' <button class="mve-b" data-a="nuevo">➕ Nuevo</button>' +
      ' <button class="mve-b" data-a="mis">📁 Mis videos</button>' +
      ' <button class="mve-b mve-p" data-a="exportar">🎬 Exportar video</button>' +
      (op && op.pantalla ? ' <button class="mve-b" data-a="pantalla" style="background:#0d9488;border-color:#0d9488;color:#fff">🖥️ A la pantalla</button>' : '') +
      '</div>' +
      '<div class="mve-cuerpo">' +
      ' <div class="mve-caja mve-esc"><h4>🎞️ Escenas</h4><div class="mve-lista" data-lista></div>' +
      '  <div style="display:flex;flex-direction:column;gap:5px;margin-top:8px">' +
      '   <button class="mve-b" data-a="addfoto">📷 Foto o video del celu</button>' +
      '   <button class="mve-b" data-a="addflyer">🖼️ Mis flyers</button>' +
      '   <button class="mve-b" data-a="adddis">✏️ Diseñar una escena</button>' +
      '   <button class="mve-b" data-a="addiaimg">🎨 Imagen con IA</button>' +
      '   <button class="mve-b" data-a="addtexto">🔤 Escena solo con texto</button>' +
      '  </div></div>' +
      ' <div class="mve-vis"><div class="mve-lienzo"><canvas data-cv></canvas></div>' +
      '  <div class="mve-ctrl"><button class="mve-b mve-p" data-a="play" style="min-width:52px">▶</button><input type="range" data-tl min="0" max="1" step="0.01" value="0"><span data-tiempo class="mve-mut" style="min-width:78px;text-align:right">0:00 / 0:00</span></div>' +
      '  <p class="mve-mut" style="margin:6px 0 0;text-align:center">Tocá un texto o una foto en la pantalla para elegirlo y arrastralo para moverlo.</p></div>' +
      ' <div class="mve-caja mve-pan"><div class="mve-tabs"><button data-tab="escena">🎞️ Escena</button><button data-tab="textos">🔤 Textos</button><button data-tab="audio">🎵 Audio</button></div><div data-panel></div></div>' +
      '</div></div>';
    E.cv = cont.querySelector('[data-cv]'); E.ctx = E.cv.getContext('2d');
    E.tl = cont.querySelector('[data-tl]'); E.lblT = cont.querySelector('[data-tiempo]');
    E.panel = cont.querySelector('[data-panel]'); E.lista = cont.querySelector('[data-lista]');
    cont.querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { E.accion(b.getAttribute('data-a')); }; });
    cont.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { E.tab = b.getAttribute('data-tab'); E.mostrarPanel(); }; });
    cont.querySelector('[data-nom]').oninput = function () { E.P.nombre = this.value; E.guardar(); };
    cont.querySelector('[data-fmt]').onchange = function () { E.P.fmt = this.value; E.medidas(); E.cambio(true); };
    E.tl.oninput = function () { if (!E.P) return; if (E.play) E.parar(); E.t = +this.value; E.irA(E.t); };
    E.instalarPuntero();
    var lk = document.getElementById('mm_est_fonts');
    if (!lk) { lk = document.createElement('link'); lk.id = 'mm_est_fonts'; lk.rel = 'stylesheet'; lk.href = 'https://fonts.googleapis.com/css2?family=Anton&family=Bebas+Neue&family=Lobster&family=Montserrat:wght@400;700;900&family=Oswald:wght@400;700&family=Pacifico&family=Poppins:wght@400;700;900&family=Roboto:wght@400;700;900&display=swap'; document.head.appendChild(lk); }
    try { Promise.all(FUENTES.map(function (f) { return document.fonts.load('900 40px "' + f + '"'); })).then(function () { E.dibujar(); }); } catch (e) { }
    // abre el último video
    var ult = null; try { ult = localStorage.getItem('mm_ve_ult'); } catch (e) { }
    DBX.proyectos().then(function (L) {
      var p = (L || []).find(function (x) { return x.id === ult; });
      E.cargar(p || nuevoProy());
    }).catch(function () { E.cargar(nuevoProy()); });
  }
  Ed.prototype.medidas = function () { var f = FMT[this.P.fmt] || FMT.vertical; this.W = f.w; this.H = f.h; this.cv.width = f.w; this.cv.height = f.h; };
  Ed.prototype.cargar = function (p) {
    var E = this; E.parar(); E.P = p; E.esc = 0; E.sel = null; E.t = 0;
    E.hist = []; E.fut = []; E._ult = JSON.stringify(p); E._tH = 0; E.botonesHist();
    if (!E._tecla) {
      E._tecla = function (ev) {
        if (!document.body.contains(E.cont) || !(ev.ctrlKey || ev.metaKey)) return;
        var t = ev.target && ev.target.tagName; if (t === 'INPUT' || t === 'TEXTAREA' || (ev.target && ev.target.isContentEditable)) return;
        var k = String(ev.key).toLowerCase();
        if (k === 'z') { ev.preventDefault(); E.accion(ev.shiftKey ? 'rehacer' : 'deshacer'); }
        else if (k === 'y') { ev.preventDefault(); E.accion('rehacer'); }
      };
      document.addEventListener('keydown', E._tecla);
    }
    try { localStorage.setItem('mm_ve_ult', p.id); } catch (e) { }
    E.cont.querySelector('[data-nom]').value = p.nombre; E.cont.querySelector('[data-fmt]').value = p.fmt;
    E.medidas();
    var keys = [];
    p.escenas.forEach(function (e) { if (e.src) keys.push(e.src); (e.capas || []).forEach(function (c) { if (c.src) keys.push(c.src); }); });
    if (p.musica && p.musica.src) keys.push(p.musica.src); if (p.voz && p.voz.src) keys.push(p.voz.src);
    E.mostrarTodo();
    Promise.all(keys.map(cargarMedia)).then(function () { E.mostrarTodo(); });
  };
  Ed.prototype.guardar = function () {
    var E = this; clearTimeout(E._g);
    E._g = setTimeout(function () { E.P.cambiado = Date.now(); DBX.guardarProy(JSON.parse(JSON.stringify(E.P))).catch(function () { }); }, 500);
  };
  // ---------- deshacer / rehacer (guarda cada cambio; los movimientos seguidos cuentan como uno solo)
  Ed.prototype.botonesHist = function () {
    var E = this, d = E.cont && E.cont.querySelector('[data-a="deshacer"]'), r = E.cont && E.cont.querySelector('[data-a="rehacer"]');
    if (d) { d.disabled = !(E.hist && E.hist.length); d.style.opacity = d.disabled ? 0.45 : 1; }
    if (r) { r.disabled = !(E.fut && E.fut.length); r.style.opacity = r.disabled ? 0.45 : 1; }
  };
  Ed.prototype.anotar = function () {
    var E = this; if (!E.P || E._volviendo) return;
    var s = JSON.stringify(E.P); if (s === E._ult) return;
    var ahora = Date.now();
    if (!E._tH || ahora - E._tH > 400) { E.hist.push(E._ult); if (E.hist.length > 80) E.hist.shift(); }
    E._tH = ahora; E.fut = []; E._ult = s; E.botonesHist();
  };
  Ed.prototype.volver = function (desde, hacia) {
    var E = this; if (!desde.length) return;
    hacia.push(JSON.stringify(E.P)); var prev = JSON.parse(desde.pop());
    E._volviendo = true;
    try { E.parar(); E.P = prev; E.esc = Math.max(0, Math.min(E.esc, E.P.escenas.length - 1)); E.sel = null; E._ult = JSON.stringify(prev); E._tH = 0; E.cambio(true); } finally { E._volviendo = false; }
    E.botonesHist();
  };
  Ed.prototype.cambio = function (todo) { this.anotar(); this.guardar(); if (todo) this.mostrarTodo(); else { this.dibujar(); this.miniaturas(); this.actualizarTL(); } };
  Ed.prototype.mostrarTodo = function () { this.lista && this.listaEscenas(); this.mostrarPanel(); this.actualizarTL(); this.irA(this.t); };
  Ed.prototype.actualizarTL = function () {
    if (!this.P) return;
    var d = total(this.P); this.tl.max = Math.max(0.01, d); this.tl.value = Math.min(this.t, d);
    this.lblT.textContent = seg(this.t) + ' / ' + seg(d);
  };
  Ed.prototype.inicioEscena = function (i) { var a = 0; for (var k = 0; k < i; k++) a += Math.max(0.5, +this.P.escenas[k].dur || 3); return a; };
  Ed.prototype.irA = function (t) {
    var E = this; E.t = clamp(t, 0, total(E.P));
    var q = escenaEn(E.P, E.t); if (q && q.i !== E.esc) { E.esc = q.i; E.sel = null; E.listaEscenas(); if (E.tab !== 'audio') E.mostrarPanel(); }
    E.dibujar(); E.actualizarTL();
    var m = q && MEDIA[E.P.escenas[q.i].src]; if (m && m.tipo === 'video' && m.el) m.el.onseeked = function () { if (!E.play) E.dibujar(); };
  };
  Ed.prototype.dibujar = function () {
    var E = this, c = E.ctx; E.cajas = []; if (!E.P) return;
    cuadro(c, E.W, E.H, E.P, E.t, E.cajas);
    if (!E.P.escenas.length) {
      c.fillStyle = '#64748b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 ' + Math.round(Math.min(E.W, E.H) * 0.045) + 'px system-ui';
      c.fillText('Agregá escenas desde la izquierda 👈', E.W / 2, E.H / 2);
    }
    if (E.sel && !E.play) {
      var b = E.cajas.find(function (x) { return x.id === E.sel; });
      if (b) { c.save(); c.setLineDash([12, 8]); c.lineWidth = 4; c.strokeStyle = '#2563eb'; c.strokeRect(b.b.x - 6, b.b.y - 6, b.b.w + 12, b.b.h + 12); c.restore(); }
    }
  };
  Ed.prototype.miniaturas = function () {
    var E = this;
    E.lista.querySelectorAll('canvas[data-i]').forEach(function (cv) {
      var i = +cv.getAttribute('data-i'), e = E.P.escenas[i]; if (!e) return;
      var k = 160 / Math.max(E.W, E.H); cv.width = Math.round(E.W * k); cv.height = Math.round(E.H * k);
      var x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0);
      dibEscena(x, E.W, E.H, E.P, e, Math.min(+e.dur || 3, 2.2), 1);
    });
  };
  Ed.prototype.listaEscenas = function () {
    var E = this, P = E.P;
    E.lista.innerHTML = P.escenas.length ? P.escenas.map(function (e, i) {
      return '<div class="mve-it' + (i === E.esc ? ' on' : '') + '" data-i="' + i + '"><canvas data-i="' + i + '"></canvas><div class="d"><b>' + (i + 1) + '</b><span>' + (+e.dur || 3) + ' s</span><span>' +
        '<button data-m="-1" title="Subir">↑</button><button data-m="1" title="Bajar">↓</button><button data-c title="Duplicar">⧉</button><button data-x title="Borrar">✕</button></span></div></div>';
    }).join('') : '<p class="mve-mut" style="margin:4px">Todavía no hay escenas.</p>';
    E.lista.querySelectorAll('.mve-it').forEach(function (it) {
      var i = +it.getAttribute('data-i');
      it.onclick = function (ev) {
        var b = ev.target.closest('button');
        if (b) {
          ev.stopPropagation();
          if (b.hasAttribute('data-x')) { if (!confirm('¿Borrar la escena ' + (i + 1) + '?')) return; P.escenas.splice(i, 1); E.esc = Math.max(0, Math.min(E.esc, P.escenas.length - 1)); }
          else if (b.hasAttribute('data-c')) { var cp = JSON.parse(JSON.stringify(P.escenas[i])); cp.id = uid(); (cp.capas || []).forEach(function (c) { c.id = uid(); }); P.escenas.splice(i + 1, 0, cp); E.esc = i + 1; }
          else { var j = i + +b.getAttribute('data-m'); if (j < 0 || j >= P.escenas.length) return; var t = P.escenas[i]; P.escenas[i] = P.escenas[j]; P.escenas[j] = t; E.esc = j; }
          E.sel = null; E.t = E.inicioEscena(E.esc) + 0.05; E.cambio(true); return;
        }
        E.esc = i; E.sel = null; E.parar(); E.t = E.inicioEscena(i) + Math.min(1.5, (+P.escenas[i].dur || 3) * 0.6); E.listaEscenas(); E.mostrarPanel(); E.irA(E.t);
      };
    });
    E.miniaturas();
  };

  // ---------- panel derecho
  function campo(t, html) { return '<label class="mve-f"><span>' + t + '</span>' + html + '</label>'; }
  function opciones(obj, v) { return Object.keys(obj).map(function (k) { return '<option value="' + k + '"' + (k === v ? ' selected' : '') + '>' + obj[k] + '</option>'; }).join(''); }
  Ed.prototype.mostrarPanel = function () {
    var E = this, P = E.P; if (!P) return; var e = P.escenas[E.esc], h = '';
    E.cont.querySelectorAll('[data-tab]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === E.tab); });
    if (E.tab === 'audio') return E.panelAudio();
    if (!e) { E.panel.innerHTML = '<p class="mve-mut">Agregá una escena para empezar.</p>'; return; }
    var st = estiloDe(P);
    if (E.tab === 'escena') {
      var md = MEDIA[e.src];
      h += '<div class="mve-fila">' + campo('Duración (seg)', '<input type="number" min="0.5" max="60" step="0.5" data-e="dur" value="' + (+e.dur || 3) + '">') + campo('Fondo', '<input type="color" data-e="fondo" value="' + (e.fondo || st.fondo) + '">') + '</div>';
      h += campo('Cómo se ve la foto', '<select data-e="ajuste"><option value="">La del estilo (' + AJUSTES[st.ajuste] + ')</option>' + opciones(AJUSTES, e.ajuste) + '</select>');
      h += campo('Movimiento', '<select data-e="mov"><option value="">El del estilo (' + MOVS[st.mov] + ')</option>' + opciones(MOVS, e.mov) + '</select>');
      h += campo('Entrada de esta escena', '<select data-e="trans">' + opciones(TRANS, e.trans || 'estilo') + '</select>');
      if (md && md.tipo === 'video') h += campo('Empezar el video en el segundo', '<input type="number" min="0" step="0.5" data-e="vIni" value="' + (+e.vIni || 0) + '">');
      h += '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px"><button class="mve-b" data-x="cambiar">🔁 Cambiar foto/video</button>' + (e.src ? '<button class="mve-b" data-x="quitar">Quitar foto</button>' : '') + '<button class="mve-b" data-x="todas">⏱️ Misma duración a todas</button></div>';
      E.panel.innerHTML = h;
      E.panel.querySelectorAll('[data-e]').forEach(function (inp) {
        inp.oninput = inp.onchange = function () {
          var k = inp.getAttribute('data-e'), v = inp.value;
          if (k === 'dur') v = clamp(+v || 3, 0.5, 60); if (k === 'vIni') v = Math.max(0, +v || 0);
          e[k] = v; E.cambio(k === 'dur');
        };
      });
      E.panel.querySelector('[data-x="cambiar"]').onclick = function () { E.elegirArchivo('image/*,video/*', false, function (keys) { e.src = keys[0]; E.cambio(true); }); };
      var q = E.panel.querySelector('[data-x="quitar"]'); if (q) q.onclick = function () { e.src = ''; E.cambio(true); };
      E.panel.querySelector('[data-x="todas"]').onclick = function () { P.escenas.forEach(function (x) { x.dur = e.dur; }); E.cambio(true); aviso('Todas las escenas duran ' + e.dur + ' s'); };
      return;
    }
    // textos y fotos encima
    var capas = e.capas || (e.capas = []);
    h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"><button class="mve-b mve-p" data-x="txt">🔤 Agregar texto</button><button class="mve-b" data-x="foto">🖼️ Foto o logo</button><button class="mve-b" data-x="stk">😀 Sticker</button></div>';
    h += capas.length ? capas.map(function (c) { return '<div class="mve-capa' + (c.id === E.sel ? ' on' : '') + '" data-c="' + c.id + '">' + (c.tipo === 'foto' ? '🖼️' : '🔤') + '<span>' + esc(c.tipo === 'foto' ? 'Foto' : c.texto) + '</span><button class="mve-b" style="padding:2px 7px" data-del="' + c.id + '">✕</button></div>'; }).join('') : '<p class="mve-mut">Esta escena no tiene textos. Agregá uno.</p>';
    var s = capas.find(function (c) { return c.id === E.sel; });
    if (s && s.tipo === 'foto') {
      h += '<hr style="border:0;border-top:1px solid #e2e8f0;margin:10px 0">' +
        campo('Tamaño', '<input type="range" min="0.08" max="1" step="0.01" data-s="w" value="' + (s.w || 0.35) + '">') +
        '<div class="mve-fila">' + campo('Aparece en el seg', '<input type="number" min="0" step="0.1" data-s="desde" value="' + (+s.desde || 0) + '">') + campo('Forma', '<select data-s="redondo"><option value="">Normal</option><option value="1"' + (s.redondo ? ' selected' : '') + '>Redonda</option></select>') + '</div>';
    } else if (s) {
      h += '<hr style="border:0;border-top:1px solid #e2e8f0;margin:10px 0">' +
        campo('Texto', '<textarea rows="2" data-s="texto">' + esc(s.texto) + '</textarea>') +
        '<div class="mve-fila">' + campo('Tamaño', '<input type="range" min="0.03" max="0.25" step="0.005" data-s="tam" value="' + (s.tam || 0.08) + '">') + campo('Color', '<input type="color" data-s="color" value="' + (s.color || st.txt) + '">') + '</div>' +
        '<div class="mve-fila">' + campo('Letra', '<select data-s="fuente"><option value="">La del estilo</option>' + FUENTES.map(function (f) { return '<option' + (f === s.fuente ? ' selected' : '') + '>' + f + '</option>'; }).join('') + '</select>') +
        campo('Recuadro', '<select data-s="caja"><option value="__">El del estilo</option><option value=""' + (s.caja === '' ? ' selected' : '') + '>Sin recuadro</option>' + ['#ffffff', '#0f172a', '#facc15', '#e11d48', '#7c3aed', '#16a34a', 'rgba(0,0,0,.45)'].map(function (k) { return '<option value="' + k + '"' + (s.caja === k ? ' selected' : '') + '>' + ({ '#ffffff': 'Blanco', '#0f172a': 'Negro', '#facc15': 'Amarillo', '#e11d48': 'Rojo', '#7c3aed': 'Violeta', '#16a34a': 'Verde', 'rgba(0,0,0,.45)': 'Sombra' })[k] + '</option>'; }).join('') + '</select>') + '</div>' +
        campo('Animación', '<select data-s="anim"><option value="">La del estilo (' + ANIMS[st.anim] + ')</option>' + opciones(ANIMS, s.anim) + '</select>') +
        '<div class="mve-fila">' + campo('Aparece en el seg', '<input type="number" min="0" step="0.1" data-s="desde" value="' + (+s.desde || 0) + '">') + campo('Se va en el seg (0 = no)', '<input type="number" min="0" step="0.1" data-s="hasta" value="' + (+s.hasta || 0) + '">') + '</div>' +
        '<label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" data-s="mayus"' + (s.mayus ? ' checked' : '') + '> TODO EN MAYÚSCULAS</label>';
    }
    E.panel.innerHTML = h;
    E.panel.querySelector('[data-x="txt"]').onclick = function () {
      var y = 0.2 + 0.15 * (capas.filter(function (c) { return c.tipo !== 'foto'; }).length % 5);
      var t = nuevoTexto({ y: y, texto: capas.length ? 'Otro texto' : 'Tu texto acá' }); capas.push(t); E.sel = t.id; E.cambio(true);
      setTimeout(function () { var ta = E.panel.querySelector('[data-s="texto"]'); if (ta) { ta.focus(); ta.select(); } }, 50);
    };
    E.panel.querySelector('[data-x="foto"]').onclick = function () { E.elegirArchivo('image/*', false, function (keys) { var f = { id: uid(), tipo: 'foto', src: keys[0], x: 0.5, y: 0.5, w: 0.35, desde: 0.2 }; capas.push(f); E.sel = f.id; E.cambio(true); }, 900); };
    E.panel.querySelector('[data-x="stk"]').onclick = function () {
      var m = modal('<h3 style="margin:0 0 8px">😀 Elegí un sticker</h3><div class="mve-stk">' + STICKERS.map(function (s) { return '<button>' + s + '</button>'; }).join('') + '</div>');
      m.querySelectorAll('.mve-stk button').forEach(function (b) { b.onclick = function () { var t = nuevoTexto({ texto: b.textContent, tam: 0.14, x: 0.8, y: 0.2, anim: 'rebote' }); capas.push(t); E.sel = t.id; m.cerrar(); E.cambio(true); }; });
    };
    E.panel.querySelectorAll('[data-c]').forEach(function (d) {
      d.onclick = function (ev) {
        var id = d.getAttribute('data-c');
        if (ev.target.hasAttribute('data-del')) { e.capas = capas.filter(function (c) { return c.id !== id; }); if (E.sel === id) E.sel = null; E.cambio(true); return; }
        E.sel = id; E.irAVisible(); E.mostrarPanel(); E.dibujar();
      };
    });
    E.panel.querySelectorAll('[data-s]').forEach(function (inp) {
      inp.oninput = inp.onchange = function () {
        var k = inp.getAttribute('data-s'), v = inp.type === 'checkbox' ? inp.checked : inp.value;
        if (['tam', 'w', 'desde', 'hasta'].indexOf(k) >= 0) v = +v || 0;
        if (k === 'caja' && v === '__') v = null;
        if (k === 'redondo') v = !!v;
        s[k] = v; E.irAVisible(); E.cambio(false);
        if (k === 'texto') { var sp = E.panel.querySelector('.mve-capa.on span'); if (sp) sp.textContent = v; }
      };
    });
  };
  // si el elemento elegido todavía no apareció en el tiempo actual, adelanta hasta que se vea
  Ed.prototype.irAVisible = function () {
    var E = this, e = E.P.escenas[E.esc]; if (!e) return;
    var s = (e.capas || []).find(function (c) { return c.id === E.sel; }); if (!s) return;
    var ini = E.inicioEscena(E.esc), lt = E.t - ini, quiero = (+s.desde || 0) + 0.9;
    if (lt < quiero || (s.hasta && lt > +s.hasta)) { E.t = ini + Math.min(quiero, (+e.dur || 3) - 0.05); E.actualizarTL(); }
  };
  Ed.prototype.panelAudio = function () {
    var E = this, P = E.P, mu = P.musica, vz = P.voz, h = '';
    h += '<h4>🎵 Música</h4>' + (mu && mu.src ? '<p class="mve-mut" style="margin:0 0 6px">♪ ' + esc(mu.nombre || 'Música') + '</p>' + campo('Volumen de la música', '<input type="range" min="0" max="1" step="0.05" data-mu="vol" value="' + (mu.vol != null ? mu.vol : 0.6) + '">') : '<p class="mve-mut" style="margin:0 0 6px">Sin música.</p>') +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="mve-b" data-x="mus">🎵 ' + (mu && mu.src ? 'Cambiar música' : 'Elegir música del celu') + '</button>' + (mu && mu.src ? '<button class="mve-b" data-x="musq">Quitar</button>' : '') + '</div>' +
      '<p class="mve-mut" style="font-size:12px">Usá música propia o libre de derechos (por ejemplo, la biblioteca de audio de YouTube).</p>' +
      '<hr style="border:0;border-top:1px solid #e2e8f0;margin:12px 0">' +
      '<h4>🎙️ Tu voz</h4>' +
      (vz && vz.src ? '<p class="mve-mut" style="margin:0 0 6px">✔ Voz grabada' + (vz.dur ? ' (' + seg(vz.dur) + ')' : '') + '</p>' +
        campo('Efecto de voz', '<select data-vz="efecto">' + opciones(EFECTOS, vz.efecto || 'normal') + '</select>') +
        '<div class="mve-fila">' + campo('Volumen', '<input type="range" min="0" max="2" step="0.05" data-vz="vol" value="' + (vz.vol != null ? vz.vol : 1) + '">') + campo('Empieza en el seg', '<input type="number" min="0" step="0.1" data-vz="desde" value="' + (+vz.desde || 0) + '">') + '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="mve-b" data-x="oir">🔊 Escuchar con el efecto</button><button class="mve-b" data-x="vzq">Quitar voz</button></div>' : '<p class="mve-mut" style="margin:0 0 6px">Grabá tu voz mientras mirás el video: arranca desde el principio y se corta sola al final.</p>') +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="mve-b mve-rojo" data-x="rec">🎙️ ' + (vz && vz.src ? 'Grabar de nuevo' : 'Grabar mi voz') + '</button><button class="mve-b" data-x="vzarch">📁 Subir un audio</button></div>' +
      '<p class="mve-mut" style="font-size:12px">Consejo: grabá con auriculares y en un lugar sin ruido. Mientras grabás, la música no suena para que no se mezcle.</p>';
    E.panel.innerHTML = h;
    var q = function (s) { return E.panel.querySelector(s); };
    q('[data-x="mus"]').onclick = function () { E.elegirArchivo('audio/*', false, function (keys, files) { P.musica = { src: keys[0], nombre: files[0].name, vol: 0.6 }; E.cambio(true); }); };
    if (q('[data-x="musq"]')) q('[data-x="musq"]').onclick = function () { P.musica = null; E.cambio(true); };
    E.panel.querySelectorAll('[data-mu]').forEach(function (i) { i.oninput = function () { P.musica.vol = +i.value; E.guardar(); }; });
    E.panel.querySelectorAll('[data-vz]').forEach(function (i) {
      i.onchange = i.oninput = function () { var k = i.getAttribute('data-vz'); P.voz[k] = k === 'efecto' ? i.value : +i.value; E.guardar(); };
    });
    if (q('[data-x="oir"]')) q('[data-x="oir"]').onclick = function () {
      var b = this; b.disabled = true; b.textContent = '⏳ Aplicando efecto…';
      vozProcesada(P).then(function (buf) {
        b.disabled = false; b.textContent = '🔊 Escuchar con el efecto'; if (!buf) return;
        var ac = ctxAudio(); ac.resume(); if (E._oir) try { E._oir.stop(); } catch (x) { }
        var s = ac.createBufferSource(); s.buffer = buf; var g = ac.createGain(); g.gain.value = P.voz.vol != null ? P.voz.vol : 1; s.connect(g); g.connect(ac.destination); s.start(); E._oir = s;
      });
    };
    if (q('[data-x="vzq"]')) q('[data-x="vzq"]').onclick = function () { P.voz = null; E.cambio(true); };
    q('[data-x="rec"]').onclick = function () { E.grabarVoz(); };
    q('[data-x="vzarch"]').onclick = function () { E.elegirArchivo('audio/*', false, function (keys) { var m = MEDIA[keys[0]]; P.voz = { src: keys[0], efecto: 'normal', vol: 1, desde: 0, dur: m && m.buf ? m.buf.duration : 0 }; E.cambio(true); }); };
  };

  // ---------- tocar y arrastrar textos y fotos
  Ed.prototype.instalarPuntero = function () {
    var E = this, cv = E.cv, drag = null;
    var pt = function (ev) { var r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * E.W, y: (ev.clientY - r.top) / r.height * E.H }; };
    cv.addEventListener('pointerdown', function (ev) {
      if (E.play) { E.parar(); return; }
      var p = pt(ev), pad = Math.min(E.W, E.H) * 0.02, hit = null;
      for (var i = (E.cajas || []).length - 1; i >= 0; i--) { var b = E.cajas[i].b; if (p.x >= b.x - pad && p.x <= b.x + b.w + pad && p.y >= b.y - pad && p.y <= b.y + b.h + pad) { hit = E.cajas[i]; break; } }
      if (!hit) { if (E.sel) { E.sel = null; E.mostrarPanel(); E.dibujar(); } return; }
      var e = E.P.escenas[E.esc], el = (e.capas || []).find(function (c) { return c.id === hit.id; }); if (!el) return;
      ev.preventDefault(); try { cv.setPointerCapture(ev.pointerId); } catch (x) { }
      if (E.sel !== el.id || E.tab !== 'textos') { E.sel = el.id; E.tab = 'textos'; E.mostrarPanel(); }
      drag = { p: p, x: el.x != null ? el.x : 0.5, y: el.y != null ? el.y : 0.5, el: el };
      E.dibujar();
    });
    cv.addEventListener('pointermove', function (ev) {
      if (!drag) return; var p = pt(ev);
      drag.el.x = clamp(drag.x + (p.x - drag.p.x) / E.W, -0.2, 1.2); drag.el.y = clamp(drag.y + (p.y - drag.p.y) / E.H, -0.2, 1.2);
      if (!drag.raf) drag.raf = requestAnimationFrame(function () { if (drag) drag.raf = 0; E.dibujar(); });
    });
    var fin = function () { if (!drag) return; drag = null; E.guardar(); E.miniaturas(); };
    cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
  };

  // ---------- agregar escenas
  Ed.prototype.elegirArchivo = function (accept, multiple, cb, max) {
    var E = this, i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = !!multiple;
    i.onchange = function () {
      var files = [].slice.call(i.files || []); if (!files.length) return;
      aviso('Cargando…');
      Promise.all(files.map(function (f) {
        if (/^audio\//.test(f.type) || /\.(mp3|m4a|wav|ogg|aac)$/i.test(f.name)) return agregarBlob(f, 'aud_');
        return achicarImagen(f, max || 1920).then(function (b) { return agregarBlob(b); });
      })).then(function (keys) {
        keys = keys.filter(function (k) { return MEDIA[k] && MEDIA[k].tipo; });
        if (!keys.length) return aviso('No se pudo leer el archivo.', 1);
        cb(keys, files);
      });
    };
    i.click();
  };
  Ed.prototype.agregarEscenas = function (lista) {
    var E = this, st = estiloDe(E.P), pos = E.P.escenas.length ? E.esc + 1 : 0;
    lista.forEach(function (o, k) { E.P.escenas.splice(pos + k, 0, nuevaEscena(o)); });
    E.esc = pos; E.sel = null; E.t = E.inicioEscena(pos) + 0.6; E.cambio(true);
    aviso(lista.length === 1 ? 'Escena agregada ✔' : lista.length + ' escenas agregadas ✔');
  };
  Ed.prototype.accion = function (a) {
    var E = this, P = E.P;
    if (a === 'play') return E.play ? E.parar() : E.reproducir();
    if (a === 'deshacer') { if (!E.hist || !E.hist.length) return aviso('No hay nada para deshacer.'); return E.volver(E.hist, E.fut); }
    if (a === 'rehacer') { if (!E.fut || !E.fut.length) return aviso('No hay nada para rehacer.'); return E.volver(E.fut, E.hist); }
    if (a === 'addfoto') return E.elegirArchivo('image/*,video/*', true, function (keys) {
      E.agregarEscenas(keys.map(function (k) { var m = MEDIA[k], d = 3; if (m.tipo === 'video' && m.el && m.el.duration) d = Math.min(15, Math.round(m.el.duration * 2) / 2); return { src: k, dur: d }; }));
    });
    if (a === 'addtexto') return E.agregarEscenas([{ capas: [nuevoTexto({ texto: '¡OFERTAS!', tam: 0.14, y: 0.42, anim: 'rebote', mayus: true }), nuevoTexto({ texto: 'Solo por esta semana', tam: 0.06, y: 0.58, desde: 0.6 })] }]);
    if (a === 'addflyer') return E.elegirFlyers();
    if (a === 'adddis') return E.disenar();
    if (a === 'addiaimg') return E.imagenIA();
    if (a === 'estilo') return E.elegirEstilo();
    if (a === 'ia') return E.armarIA();
    if (a === 'nuevo') { if (P.escenas.length && !confirm('¿Empezar un video nuevo? El actual queda guardado en «Mis videos».')) return; return E.cargar(nuevoProy()); }
    if (a === 'mis') return E.misVideos();
    if (a === 'exportar') return E.exportar();
    if (a === 'pantalla') return E.exportar(true);
  };
  Ed.prototype.elegirEstilo = function () {
    var E = this;
    var m = modal('<h3 style="margin:0 0 4px">🎨 Estilo del video</h3><p class="mve-mut" style="margin:0 0 10px">Cambia colores, letras, animaciones y transiciones de todo el video. Lo que cambiaste a mano en cada texto se respeta.</p><div class="mve-est">' +
      Object.keys(ESTILOS).map(function (k) { var s = ESTILOS[k]; return '<button data-k="' + k + '" class="' + (E.P.estilo === k ? 'on' : '') + '" style="background:linear-gradient(180deg,' + s.fondo + ' 0 38%,#fff 38%)"><b style="color:' + s.txt + ';font-family:\'' + s.fuente + '\';text-shadow:0 1px 2px rgba(0,0,0,.15);margin-bottom:14px">' + s.n + '</b><small>' + s.d + '</small></button>'; }).join('') + '</div>');
    m.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { E.P.estilo = b.getAttribute('data-k'); m.cerrar(); E.cambio(true); aviso('Estilo: ' + ESTILOS[E.P.estilo].n); }; });
  };
  Ed.prototype.elegirFlyers = function () {
    var E = this, L = [];
    try { L = (E.op.flyers && E.op.flyers()) || []; } catch (e) { }
    if (!L.length) return aviso('Todavía no tenés flyers guardados en «Flyers de productos».', 1);
    var sel = {};
    var m = modal('<h3 style="margin:0 0 8px">🖼️ Elegí tus flyers</h3><div class="mve-grid">' + L.map(function (f, i) { return '<div class="g" data-i="' + i + '"><canvas></canvas><div>' + esc(f.nombre) + '</div></div>'; }).join('') + '</div><button class="mve-b mve-p" data-ok style="width:100%;margin-top:10px">Agregar los elegidos</button>');
    m.querySelectorAll('.g').forEach(function (g) {
      var i = +g.getAttribute('data-i'), cv = g.querySelector('canvas');
      Promise.resolve(E.op.dibujarFlyer(L[i], cv, 0.12)).catch(function () { });
      g.onclick = function () { sel[i] = !sel[i]; g.classList.toggle('on', sel[i]); };
    });
    m.querySelector('[data-ok]').onclick = function () {
      var ids = Object.keys(sel).filter(function (k) { return sel[k]; }).map(Number); if (!ids.length) return aviso('Tocá los flyers que querés.', 1);
      var b = this; b.disabled = true; b.textContent = 'Preparando…';
      var out = [];
      ids.reduce(function (pr, i) {
        return pr.then(function () {
          var cv = document.createElement('canvas');
          return Promise.resolve(E.op.dibujarFlyer(L[i], cv, 0.7)).then(function () { return canvasABlob(cv); }).then(agregarBlob).then(function (k) { out.push({ src: k, dur: 4, ajuste: 'desenfoque' }); });
        });
      }, Promise.resolve()).then(function () { m.cerrar(); E.agregarEscenas(out); }).catch(function () { b.disabled = false; aviso('No se pudo preparar algún flyer.', 1); });
    };
  };
  Ed.prototype.disenar = function () {
    var E = this, E0 = window.mmEstudio; if (!E0) return aviso('El editor de diseño está cargando. Probá en unos segundos.', 1);
    var W = E.W, H = E.H, doc = E0.docVacio({ id: '_video', w: W, h: H }), m = Math.min(W, H);
    doc.nombre = 'Escena de video';
    doc.els.push(E0.nuevoTexto(doc, { texto: 'Tu título', y: H * 0.38, tam: Math.round(m * 0.12), fuente: 'Anton', negrita: false, color: '#0f172a' }));
    var ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:99990;background:#fff;overflow:auto;padding:8px';
    ov.innerHTML = '<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;flex-wrap:wrap"><b style="flex:1;min-width:200px;font-size:17px">✏️ Diseñar una escena <span class="mve-mut">(' + W + '×' + H + ')</span></b><button class="mve-b mve-p" data-ok>✅ Agregar al video</button><button class="mve-b" data-x>Cancelar</button></div><div data-ed></div>';
    document.body.appendChild(ov);
    var ed = E0.montar(ov.querySelector('[data-ed]'), Object.assign({ modo: 'flyer', sinAuto: true, doc: doc }, E.op.estudio || {}));
    var cerrar = function () { try { document.removeEventListener('keydown', ed.teclado); if (ed.ro) ed.ro.disconnect(); } catch (x) { } ov.remove(); };
    ov.querySelector('[data-x]').onclick = cerrar;
    ov.querySelector('[data-ok]').onclick = function () {
      this.disabled = true;
      E0.renderizar(JSON.parse(JSON.stringify(ed.doc)), function (cv) { canvasABlob(cv).then(agregarBlob).then(function (k) { cerrar(); E.agregarEscenas([{ src: k, dur: 4, ajuste: 'cubrir', mov: 'lento' }]); }); });
    };
  };
  Ed.prototype.imagenIA = function () {
    var E = this; if (!E.op.ia) return aviso('La IA no está disponible.', 1);
    var m = modal('<h3 style="margin:0 0 6px">🎨 Imagen con IA</h3><textarea class="mve-in" rows="3" style="width:100%" placeholder="Describí la imagen. Ej: canasta navideña con pan dulce y sidra sobre mesa de madera, luz cálida"></textarea><button class="mve-b mve-ia" style="width:100%;margin-top:8px;padding:11px">✨ Crear imagen</button><div data-r></div>');
    var ta = m.querySelector('textarea'), r = m.querySelector('[data-r]');
    m.querySelector('.mve-ia').onclick = function () {
      var b = this; if (!ta.value.trim()) return ta.focus(); b.disabled = true; r.innerHTML = '<p class="mve-mut" style="text-align:center">🎨 Pintando… (unos segundos)</p>';
      E.op.ia.imagen(ta.value.trim()).then(function (j) { return dataUrlABlob(j.imagen); }).then(agregarBlob).then(function (k) { m.cerrar(); E.agregarEscenas([{ src: k, dur: 3.5, ajuste: 'cubrir' }]); })
        .catch(function (e) { r.innerHTML = '<p style="color:#be123c">⚠️ ' + esc(e.message || 'No se pudo.') + '</p>'; b.disabled = false; });
    };
    setTimeout(function () { ta.focus(); }, 50);
  };
  // Analiza un video de referencia: detecta los cortes (cambios de escena), sus duraciones, un cuadro de cada escena y el brillo
  function analizarVideo(file, alAvance) {
    return new Promise(function (ok) {
      var url = URL.createObjectURL(file), v = document.createElement('video'), W = 64, H = 36, c = document.createElement('canvas'); c.width = W; c.height = H;
      var cx = c.getContext('2d', { willReadFrequently: true }), prev = null, t = 0, paso = 0.25, cortes = [0], lums = [], fin = 0, hecho = false;
      v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
      var cerrar = function (res) { if (hecho) return; hecho = true; ok(res); };
      v.onerror = function () { cerrar(null); };
      setTimeout(function () { cerrar(null); }, 90000);
      v.onloadedmetadata = function () {
        if (!v.duration || !isFinite(v.duration)) return cerrar(null);
        fin = Math.min(v.duration, 90); paso = fin > 45 ? 0.5 : 0.25; v.currentTime = 0.05;
      };
      v.onseeked = function () {
        try {
          cx.drawImage(v, 0, 0, W, H); var d = cx.getImageData(0, 0, W, H).data, dif = 0, lum = 0;
          for (var i = 0; i < d.length; i += 4) { lum += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; if (prev) dif += Math.abs(d[i] - prev[i]) + Math.abs(d[i + 1] - prev[i + 1]) + Math.abs(d[i + 2] - prev[i + 2]); }
          lums.push(lum / (W * H));
          if (prev && dif / (W * H * 3) > 32 && t - cortes[cortes.length - 1] >= 0.8) cortes.push(t);
          prev = d;
        } catch (x) { }
        if (alAvance) alAvance(Math.min(1, t / fin));
        t += paso; if (t < fin - 0.05) { v.currentTime = t; return; }
        // escenas: entre cortes (máximo 8; se juntan las más cortas)
        var esc = cortes.map(function (ini, k) { var f = k + 1 < cortes.length ? cortes[k + 1] : fin; return { ini: ini, dur: Math.max(0.6, f - ini) }; });
        while (esc.length > 8) { var mi = 0; esc.forEach(function (x, k) { if (x.dur < esc[mi].dur) mi = k; }); var j = mi > 0 ? mi - 1 : 1; var a = Math.min(mi, j), b2 = Math.max(mi, j); esc[a] = { ini: esc[a].ini, dur: esc[a].dur + esc[b2].dur }; esc.splice(b2, 1); }
        var brillo = lums.reduce(function (x, y) { return x + y; }, 0) / Math.max(1, lums.length);
        // un cuadro de cada escena (para ver la idea)
        var fotos = [], k2 = 0, cc = document.createElement('canvas'), escala = Math.min(1, 480 / Math.max(v.videoWidth, v.videoHeight));
        cc.width = Math.round(v.videoWidth * escala); cc.height = Math.round(v.videoHeight * escala);
        v.onseeked = function () {
          try { cc.getContext('2d').drawImage(v, 0, 0, cc.width, cc.height); fotos.push(cc.toDataURL('image/jpeg', 0.7)); } catch (x) { fotos.push(''); }
          k2++; if (k2 < esc.length) v.currentTime = esc[k2].ini + Math.min(esc[k2].dur / 2, 1); else { try { URL.revokeObjectURL(url); } catch (x) { } cerrar({ duracion: fin, escenas: esc, brillo: brillo, fotos: fotos, ancho: v.videoWidth, alto: v.videoHeight }); }
        };
        v.currentTime = esc[0].ini + Math.min(esc[0].dur / 2, 1);
      };
    });
  }
  Ed.prototype.armarIA = function (inicial) {
    var E = this; if (!E.op.ia || !E.op.ia.guion) return aviso('La IA no está disponible.', 1);
    var m = modal('<h3 style="margin:0 0 4px">🤖 Armar el video con IA</h3>' +
      '<div style="font-weight:700;margin:6px 0 2px">1️⃣ ¿Qué querés hacer?</div>' +
      '<textarea class="mve-in" rows="3" style="width:100%" placeholder="Ej: ofertas del fin de semana: asado a $ 9.000 el kg, carbón de regalo llevando 2 kg, gaseosas 2x1"></textarea>' +
      '<div style="border:1px dashed #a78bfa;background:#faf5ff;border-radius:12px;padding:8px 10px;margin:8px 0">' +
      '<b>2️⃣ 🎯 Inspiración</b> <span class="mve-mut">(opcional): el diseño o video que te gusta</span>' +
      '<p class="mve-mut" style="margin:2px 0 6px;font-size:13px">Subí el video (o grabación de pantalla de un reel/TikTok) y la IA copia su ritmo: misma cantidad de escenas y duraciones. Si es tu propio video, lo puede usar de base y le pone los textos.</p>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><button class="mve-b" data-rv>📎 Subir video de referencia</button><input class="mve-in" data-lk placeholder="🔗 o pegá un link (Instagram, TikTok, YouTube…)" style="flex:1;min-width:170px"><button class="mve-b" data-lkok>Ver link</button></div>' +
      '<div data-insp style="margin-top:6px"></div></div>' +
      '<div style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:12px;padding:8px 10px;margin:8px 0">' +
      '<b>3️⃣ 📸 Tus fotos y videos reales</b> <span class="mve-mut">(opcional): lo que va en el video (productos, el local, góndolas)</span>' +
      '<div data-mat style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px"></div></div>' +
      '<div class="mve-fila" style="margin-top:8px">' + campo('Cantidad de escenas', '<select data-n><option>3</option><option selected>4</option><option>5</option><option>6</option><option>7</option><option>8</option></select>') + campo('Imágenes', '<select data-img><option value="1">Crear imágenes con IA</option><option value="0">Solo textos (yo pongo las fotos)</option><option value="base" disabled>Usar mi video de referencia de base</option></select>') + '</div>' +
      '<label class="mve-chk"><input type="checkbox" data-rep checked> Reemplazar las escenas actuales</label>' +
      '<button class="mve-b mve-ia" style="width:100%;padding:11px">✨ Armar video</button><div data-r></div>');
    var ta = m.querySelector('textarea'), r = m.querySelector('[data-r]'), ins = m.querySelector('[data-insp]'), selN = m.querySelector('[data-n]'), selImg = m.querySelector('[data-img]');
    var REF = null, REFV = null, LINK = null, MAT = [];
    var extra = E._iaExtra || null; E._iaExtra = null;
    if (inicial) ta.value = inicial;
    var matBox = m.querySelector('[data-mat]');
    var pintarMat = function () {
      matBox.innerHTML = MAT.map(function (x, i) { return '<div style="position:relative;width:62px;height:62px;border-radius:8px;background:#e2e8f0 center/cover;' + (x.prev ? 'background-image:url(' + x.prev + ')' : '') + '">' + (x.video ? '<span style="position:absolute;left:3px;bottom:2px;font-size:14px">🎬</span>' : '') + '<b data-qm="' + i + '" style="position:absolute;top:-6px;right:-6px;background:#be123c;color:#fff;border-radius:50%;width:20px;height:20px;font-size:12px;display:flex;align-items:center;justify-content:center;cursor:pointer">✕</b></div>'; }).join('')
        + (MAT.length < 8 ? '<button class="mve-b" data-addm>📎 Agregar fotos o videos</button>' : '') + (MAT.length ? '<span class="mve-mut" style="font-size:12px">Van en orden, una por escena.</span>' : '');
      matBox.querySelectorAll('[data-qm]').forEach(function (x) { x.onclick = function () { MAT.splice(+x.getAttribute('data-qm'), 1); pintarMat(); }; });
      var ad = matBox.querySelector('[data-addm]'); if (ad) ad.onclick = function () {
        var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*,video/*'; i.multiple = true;
        i.onchange = function () { sumarMat([].slice.call(i.files || [])); }; i.click();
      };
      if (MAT.length) { selImg.value = '0'; }
    };
    var sumarMat = function (files) {
      files.slice(0, 8 - MAT.length).forEach(function (f) {
        var x = { file: f, video: /^video\//.test(f.type), prev: '' }; MAT.push(x);
        if (x.video) { var u = URL.createObjectURL(f), v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.src = u; v.onloadeddata = function () { v.currentTime = Math.min(1, (v.duration || 2) / 2); }; v.onseeked = function () { try { var c = document.createElement('canvas'); c.width = 120; c.height = Math.round(120 * v.videoHeight / v.videoWidth) || 120; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); x.prev = c.toDataURL('image/jpeg', 0.7); } catch (y) { } URL.revokeObjectURL(u); pintarMat(); }; }
        else { var rd = new FileReader(); rd.onload = function () { x.prev = rd.result; pintarMat(); }; rd.readAsDataURL(f); }
      });
      pintarMat();
    };
    var pintarInsp = function () {
      var h = '';
      if (REF) h += '<div style="display:flex;gap:4px;overflow-x:auto;padding:2px 0">' + REF.fotos.map(function (f, i) { return f ? '<div style="text-align:center;flex:none"><img src="' + f + '" style="height:64px;border-radius:6px;display:block"><small class="mve-mut">' + REF.escenas[i].dur.toFixed(1) + ' s</small></div>' : ''; }).join('') + '</div><p style="margin:4px 0 0;font-size:13px">✅ Video de ' + Math.round(REF.duracion) + ' s con <b>' + REF.escenas.length + ' escenas</b>. La IA va a seguir ese ritmo.</p>';
      if (LINK) h += '<div style="display:flex;gap:8px;align-items:center;margin-top:6px">' + (LINK.img ? '<img src="' + LINK.img + '" style="height:56px;border-radius:6px">' : '') + '<span style="font-size:13px">🔗 <b>' + esc(LINK.titulo || LINK.sitio || 'Link') + '</b>' + (LINK.desc ? '<br><span class="mve-mut">' + esc(LINK.desc.slice(0, 140)) + '</span>' : '') + '</span></div><p class="mve-mut" style="margin:4px 0 0;font-size:12px">De un link solo se puede leer el título, la descripción y la portada. Para copiar el ritmo exacto, subí el video (podés grabar la pantalla del celular mientras se reproduce).</p>';
      ins.innerHTML = h;
    };
    m.querySelector('[data-rv]').onclick = function () {
      var i = document.createElement('input'); i.type = 'file'; i.accept = 'video/*';
      i.onchange = function () {
        var f = i.files && i.files[0]; if (!f) return;
        ins.innerHTML = '<p class="mve-mut" style="margin:0">🎞️ Mirando el video y buscando los cortes… <b data-pr>0%</b></p>';
        analizarVideo(f, function (p) { var x = ins.querySelector('[data-pr]'); if (x) x.textContent = Math.round(p * 100) + '%'; }).then(function (res) {
          if (!res) { ins.innerHTML = ''; return aviso('No se pudo leer ese video. Probá con un MP4.', 1); }
          REF = res; REFV = f;
          var n = Math.max(3, Math.min(8, res.escenas.length)); selN.value = String(n);
          var o = selImg.querySelector('[value=base]'); o.disabled = false;
          if (confirm('¿Es tu propio video (grabado por vos)?\n\nSi tocás «Aceptar», la IA lo usa de base: cada escena es un tramo de tu video y le pone los textos.\nSi es de otra cuenta, tocá «Cancelar» y solo se copia el ritmo.')) selImg.value = 'base';
          pintarInsp();
        });
      };
      i.click();
    };
    m.querySelector('[data-lkok]').onclick = function () {
      var u = m.querySelector('[data-lk]').value.trim(), b = this; if (!/^https?:\/\/|^www\./i.test(u)) return aviso('Pegá un link que empiece con https://', 1);
      if (typeof api !== 'function' || typeof S === 'undefined' || !S || !S.token) return aviso('Iniciá sesión para leer links.', 1);
      b.disabled = true; b.textContent = 'Mirando…';
      api('mkLinkLeer', S.token, u).then(function (j) { LINK = Object.assign({ url: u }, j); pintarInsp(); })
        .catch(function (e) { aviso(e.message || 'No se pudo abrir el link.', 1); }).then(function () { b.disabled = false; b.textContent = 'Ver link'; });
    };
    m.querySelector('.mve-ia').onclick = function () {
      var b = this; if (!ta.value.trim() && !REF && !LINK && !MAT.length) return ta.focus(); b.disabled = true;
      var modoImg = selImg.value, base = modoImg === 'base' && REF && REFV, conImg = modoImg === '1' && !MAT.length;
      var n = base ? REF.escenas.length : +selN.value;
      if (MAT.length && !base && !REF) n = Math.max(3, Math.min(8, MAT.length));
      var ped = ta.value.trim() || 'Un video promocional atractivo para mi comercio, inspirado en la referencia.';
      if (REF) ped += '\n\nINSPIRACIÓN (copiá el ritmo y la estructura): un video de ' + Math.round(REF.duracion) + ' segundos con ' + REF.escenas.length + ' escenas de ' + REF.escenas.map(function (x) { return x.dur.toFixed(1) + 's'; }).join(', ') + '. Es un video ' + (REF.brillo < 90 ? 'oscuro y con contraste' : REF.brillo > 170 ? 'muy luminoso y claro' : 'de luz normal') + (REF.alto > REF.ancho ? ', vertical (para historias/reels)' : '') + '. Textos cortos y con gancho, uno por escena, como en los reels.';
      if (LINK) ped += '\n\nINSPIRACIÓN DE UN LINK (' + (LINK.sitio || 'redes') + '): «' + (LINK.titulo || '') + '»' + (LINK.desc ? ' — ' + LINK.desc.slice(0, 300) : '') + '. Tomá la idea, el tono y el gancho de esa publicación, adaptado a mi comercio.';
      r.innerHTML = '<p class="mve-mut" style="text-align:center">🤖 Escribiendo el guion' + (conImg ? ' y pintando las imágenes (hasta 1 minuto)' : '') + (base ? ' sobre tu video' : '') + '…</p>';
      if (MAT.length) ped += '\n\nTengo ' + MAT.length + ' fotos/videos propios (' + MAT.filter(function (x) { return x.video; }).length + ' videos) que van de fondo, uno por escena y en ese orden: escribí textos que acompañen esas imágenes.';
      var keyBase = base ? agregarBlob(REFV, 'v_') : Promise.resolve('');
      var keysMat = Promise.all(MAT.map(function (x) { return agregarBlob(x.file, x.video ? 'v_' : 'm_'); }));
      Promise.all([E.op.ia.guion({ pedido: ped, n: n, imagenes: conImg, fmt: E.P.fmt }), keyBase, keysMat]).then(function (rr) {
        var j = rr[0], kb = rr[1], km = rr[2] || [], L = j.escenas || [];
        if (km.length && !base) { while (L.length < Math.min(8, km.length)) L.push({ titulo: '', texto: '' }); }
        if (base) { while (L.length < REF.escenas.length) L.push({ titulo: '', texto: '' }); L = L.slice(0, REF.escenas.length); }
        return Promise.all(L.map(function (s, i) { if (!base && km.length) return Promise.resolve(km[i % km.length]); return !base && s.imagen ? dataUrlABlob(s.imagen).then(agregarBlob) : Promise.resolve(''); })).then(function (keys) {
          var esc2 = L.map(function (s, i) {
            var conFondo = base || !!keys[i], capas = [];
            if (s.titulo) capas.push(nuevoTexto({ texto: s.titulo, tam: s.titulo.length > 22 ? 0.075 : 0.1, y: conFondo ? 0.2 : 0.42, mayus: true, desde: 0.2 }));
            if (s.texto) capas.push(nuevoTexto({ texto: s.texto, tam: 0.055, y: conFondo ? 0.8 : 0.58, desde: 0.7 }));
            if (s.emoji) capas.push(nuevoTexto({ texto: s.emoji, tam: 0.13, x: 0.82, y: conFondo ? 0.36 : 0.25, anim: 'rebote', desde: 0.4 }));
            if (base) return { src: kb, vIni: Math.round(REF.escenas[i].ini * 10) / 10, dur: Math.max(0.6, Math.round(REF.escenas[i].dur * 10) / 10), ajuste: 'cubrir', capas: capas };
            var dur = REF && REF.escenas[i] ? Math.max(0.8, Math.round(REF.escenas[i].dur * 10) / 10) : (+s.duracion || 3.5);
            return { src: keys[i], dur: dur, ajuste: 'cubrir', capas: capas };
          });
          if (m.querySelector('[data-rep]').checked) { E.P.escenas = []; E.esc = 0; }
          m.cerrar(); E.agregarEscenas(esc2);
          if (j.estilo && ESTILOS[j.estilo] && m.querySelector('[data-rep]').checked) { E.P.estilo = j.estilo; E.cambio(true); }
          if (REF) aviso(base ? '🎬 Listo: tu video con ' + esc2.length + ' escenas y los textos de la IA.' : '🎬 Listo: mismo ritmo que la referencia (' + esc2.length + ' escenas).');
        });
      }).catch(function (e) { r.innerHTML = '<p style="color:#be123c">⚠️ ' + esc(e.message || 'No se pudo.') + '</p>'; b.disabled = false; });
    };
    pintarMat();
    if (extra) {
      if (extra.archivos && extra.archivos.length) sumarMat(extra.archivos);
      if (extra.link) { m.querySelector('[data-lk]').value = extra.link; m.querySelector('[data-lkok]').click(); }
      if (extra.ref) { var dt = extra.ref; ins.innerHTML = '<p class="mve-mut" style="margin:0">🎞️ Mirando el video de inspiración… <b data-pr>0%</b></p>'; analizarVideo(dt, function (p) { var x = ins.querySelector('[data-pr]'); if (x) x.textContent = Math.round(p * 100) + '%'; }).then(function (res) { if (res) { REF = res; REFV = dt; selN.value = String(Math.max(3, Math.min(8, res.escenas.length))); selImg.querySelector('[value=base]').disabled = false; } pintarInsp(); }); }
    }
    setTimeout(function () { ta.focus(); }, 50);
  };
  Ed.prototype.misVideos = function () {
    var E = this;
    DBX.proyectos().then(function (L) {
      L = (L || []).sort(function (a, b) { return (b.cambiado || 0) - (a.cambiado || 0); });
      var m = modal('<h3 style="margin:0 0 4px">📁 Mis videos</h3><p class="mve-mut" style="margin:0 0 10px">Guardados en este aparato.</p>' +
        (L.length ? L.map(function (p) { return '<div class="mve-capa" data-id="' + p.id + '"><span><b>' + esc(p.nombre) + '</b> · ' + p.escenas.length + ' escenas · ' + seg(total(p)) + (p.id === E.P.id ? ' · (abierto)' : '') + '</span><button class="mve-b" data-ab>Abrir</button><button class="mve-b" data-cp>⧉</button><button class="mve-b" data-del>🗑️</button></div>'; }).join('') : '<p class="mve-mut">No hay videos guardados.</p>'));
      m.querySelectorAll('[data-id]').forEach(function (d) {
        var p = L.find(function (x) { return x.id === d.getAttribute('data-id'); });
        d.querySelector('[data-ab]').onclick = function () { m.cerrar(); E.cargar(p); };
        d.querySelector('[data-cp]').onclick = function () { var c = JSON.parse(JSON.stringify(p)); c.id = 'v' + Date.now().toString(36); c.nombre += ' (copia)'; DBX.guardarProy(c).then(function () { m.cerrar(); E.cargar(c); }); };
        d.querySelector('[data-del]').onclick = function () { if (!confirm('¿Borrar «' + p.nombre + '»?')) return; DBX.borrarProy(p.id).then(function () { m.cerrar(); if (p.id === E.P.id) E.cargar(nuevoProy()); else E.misVideos(); }); };
      });
    });
  };

  // ---------- reproducir
  Ed.prototype.reproducir = function () {
    var E = this; if (!E.P.escenas.length) return;
    if (E.t >= total(E.P) - 0.05) E.t = 0;
    var ac = ctxAudio(); ac.resume();
    E.play = true; REPRO = true; E.sel = null; E.cont.querySelector('[data-a="play"]').textContent = '⏸';
    var t0 = E.t;
    vozProcesada(E.P).then(function (vb) {
      if (!E.play) return;
      var inicio = ac.currentTime; E._stopAudio = sonar(ac, ac.destination, E._grabando ? Object.assign({}, E.P, { musica: null }) : E.P, t0, E._grabando ? null : vb);
      var paso = function () {
        if (!E.play) return;
        E.t = t0 + (ac.currentTime - inicio);
        if (E.t >= total(E.P)) { E.t = total(E.P); E.dibujar(); E.parar(); if (E._finRep) E._finRep(); return; }
        E.dibujar(); E.actualizarTL();
        var q = escenaEn(E.P, E.t); if (q && q.i !== E.esc) { E.esc = q.i; E.listaEscenas(); }
        E._raf = requestAnimationFrame(paso);
      };
      paso();
    });
  };
  Ed.prototype.parar = function () {
    var E = this; E.play = false; REPRO = false; cancelAnimationFrame(E._raf);
    if (E._stopAudio) { E._stopAudio(); E._stopAudio = null; }
    pausarVideos();
    var b = E.cont && E.cont.querySelector('[data-a="play"]'); if (b) b.textContent = '▶';
    if (E._recStop) E._recStop();
  };
  Ed.prototype.grabarVoz = function () {
    var E = this; if (!E.P.escenas.length) return aviso('Primero agregá escenas.', 1);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return aviso('Este navegador no permite grabar audio.', 1);
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (stream) {
      var m = modal('<h3 style="margin:0 0 6px">🎙️ Grabar tu voz</h3><p class="mve-mut">Cuando toques <b>Empezar</b>, el video arranca desde el principio y se graba lo que digas. Se corta solo al terminar el video.</p><div data-est style="text-align:center;font-size:18px;margin:10px 0">Listo para grabar</div><div style="display:flex;gap:8px"><button class="mve-b mve-rojo" data-go style="flex:1;padding:12px">⏺ Empezar</button><button class="mve-b" data-stop style="flex:1;padding:12px" disabled>⏹ Terminar</button></div>');
      var cerrarTodo = function () { stream.getTracks().forEach(function (t) { t.stop(); }); };
      var cerrar0 = m.cerrar; m.cerrar = function () { if (rec && rec.state === 'recording') rec.stop(); E._grabando = false; E.parar(); cerrarTodo(); cerrar0(); };
      m.querySelector('[data-cerrar]').onclick = m.cerrar;
      var rec = null, partes = [], est = m.querySelector('[data-est]');
      m.querySelector('[data-go]').onclick = function () {
        this.disabled = true; m.querySelector('[data-stop]').disabled = false;
        partes = []; rec = new MediaRecorder(stream);
        rec.ondataavailable = function (e) { if (e.data && e.data.size) partes.push(e.data); };
        rec.onstop = function () {
          E._recStop = null; E._finRep = null;
          var blob = new Blob(partes, { type: rec.mimeType || 'audio/webm' });
          cerrarTodo(); est.textContent = '⏳ Guardando…';
          agregarBlob(blob, 'aud_').then(function (k) {
            var md = MEDIA[k]; if (!md || !md.buf) { aviso('No se pudo leer la grabación.', 1); return; }
            E.P.voz = { src: k, efecto: (E.P.voz && E.P.voz.efecto) || 'normal', vol: 1, desde: 0, dur: md.buf.duration };
            cerrar0(); E.tab = 'audio'; E.cambio(true); aviso('🎙️ Voz grabada ✔ Probá los efectos.');
          });
        };
        var cuenta = 3; est.textContent = 'Empieza en 3…';
        var iv = setInterval(function () {
          cuenta--; if (cuenta > 0) { est.textContent = 'Empieza en ' + cuenta + '…'; return; }
          clearInterval(iv);
          est.innerHTML = '<span class="mve-rec"></span>Grabando… hablá ahora';
          rec.start(250); E._grabando = true; E.t = 0;
          E._finRep = function () { if (rec.state === 'recording') rec.stop(); };
          E._recStop = function () { E._recStop = null; E._grabando = false; if (rec.state === 'recording') rec.stop(); };
          E.reproducir();
        }, 1000);
      };
      m.querySelector('[data-stop]').onclick = function () { E.parar(); };
    }).catch(function () { aviso('No se pudo usar el micrófono. Revisá el permiso del navegador.', 1); });
  };

  // ---------- exportar
  function tipoVideo() {
    var L = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    for (var i = 0; i < L.length; i++) if (window.MediaRecorder && MediaRecorder.isTypeSupported(L[i])) return L[i];
    return '';
  }
  Ed.prototype.exportar = function (aPantalla) {
    var E = this, P = E.P; if (!P.escenas.length) return aviso('Agregá escenas primero.', 1);
    var mime = tipoVideo(); if (!mime || !E.cv.captureStream) return aviso('Este navegador no puede crear videos. Probá con Chrome.', 1);
    E.parar();
    var dur = total(P), ext = /mp4/.test(mime) ? 'mp4' : 'webm';
    var m = modal('<h3 style="margin:0 0 6px">🎬 Creando tu video</h3><p class="mve-mut">Se graba en tiempo real (' + seg(dur) + '). No cierres ni cambies de pantalla hasta que termine.</p><div class="mve-prog"><i></i></div><div data-est class="mve-mut" style="text-align:center">Preparando…</div><div data-out style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:10px"></div>');
    var barra = m.querySelector('.mve-prog i'), est = m.querySelector('[data-est]'), out = m.querySelector('[data-out]');
    var cancelado = false; var cerrar0 = m.cerrar; m.cerrar = function () { cancelado = true; try { if (rec && rec.state === 'recording') rec.stop(); } catch (x) { } E.parar(); cerrar0(); };
    m.querySelector('[data-cerrar]').onclick = m.cerrar;
    var cv = document.createElement('canvas'); cv.width = E.W; cv.height = E.H; var c = cv.getContext('2d');
    var ac = ctxAudio(), rec = null;
    ac.resume().then(function () { return vozProcesada(P); }).then(function (vb) {
      if (cancelado) return;
      var dest = ac.createMediaStreamDestination();
      var stream = cv.captureStream(30);
      dest.stream.getAudioTracks().forEach(function (t) { stream.addTrack(t); });
      var partes = []; rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4e6, audioBitsPerSecond: 128000 });
      rec.ondataavailable = function (e) { if (e.data && e.data.size) partes.push(e.data); };
      rec.onstop = function () {
        REPRO = false; pausarVideos(); if (cancelado) return;
        var blob = new Blob(partes, { type: mime.split(';')[0] }), url = URL.createObjectURL(blob), nombre = (P.nombre || 'video').replace(/[^\wáéíóúñÁÉÍÓÚÑ -]+/g, '').trim().replace(/\s+/g, '_') + '.' + ext;
        barra.style.width = '100%'; est.textContent = '✔ Listo (' + (blob.size / 1048576).toFixed(1) + ' MB)';
        out.innerHTML = '<video src="' + url + '" controls playsinline style="flex:1 1 100%;max-width:100%;max-height:50vh;border-radius:10px;display:block;margin:0 auto 8px"></video>' +
          '<a class="mve-b mve-p" href="' + url + '" download="' + esc(nombre) + '" style="text-decoration:none">⬇️ Descargar</a>' +
          (navigator.canShare ? '<button class="mve-b" data-share>📲 Compartir</button>' : '') +
          (E.op.pantalla ? '<button class="mve-b" data-tv style="background:#0d9488;border-color:#0d9488;color:#fff">🖥️ Enviar a la pantalla</button>' : '');
        var tvb = out.querySelector('[data-tv]');
        var enviarTv = function () { E.op.pantalla({ tipo: 'video', blob: blob, titulo: P.nombre, id: P.id, dur: dur, alListo: function () { m.cerrar(); } }); };
        if (tvb) tvb.onclick = enviarTv;
        if (aPantalla && E.op.pantalla) setTimeout(enviarTv, 300);
        var sh = out.querySelector('[data-share]');
        if (sh) sh.onclick = function () { var f = new File([blob], nombre, { type: blob.type }); if (navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: P.nombre }).catch(function () { }); else aviso('Este aparato no deja compartir videos directo. Descargalo y compartilo.', 1); };
        if (ext === 'webm') out.insertAdjacentHTML('beforeend', '<p class="mve-mut" style="width:100%;text-align:center;font-size:12px">El video sale en formato WebM. WhatsApp e Instagram en el celular lo aceptan; si alguna app no, abrilo y compartilo desde la galería.</p>');
      };
      // en marcha
      REPRO = true; var stop = sonar(ac, dest, P, 0, vb);
      // precalentar el primer cuadro
      cuadro(c, E.W, E.H, P, 0); rec.start(500);
      var inicio = ac.currentTime;
      var paso = function () {
        if (cancelado) { stop(); return; }
        var t = ac.currentTime - inicio;
        if (t >= dur) { cuadro(c, E.W, E.H, P, dur - 0.001); setTimeout(function () { stop(); rec.stop(); }, 150); return; }
        cuadro(c, E.W, E.H, P, t);
        barra.style.width = (t / dur * 100).toFixed(1) + '%'; est.textContent = 'Grabando… ' + seg(t) + ' de ' + seg(dur);
        setTimeout(paso, 1000 / 30);
      };
      paso();
    }).catch(function (e) { est.textContent = '⚠️ No se pudo crear el video: ' + (e && e.message || ''); });
  };

  window.mmVideoEd = {
    montar: function (cont, op) { return new Ed(cont, op); },
    ESTILOS: ESTILOS, _cuadro: cuadro, _procesarVoz: procesarVoz
  };
})();
