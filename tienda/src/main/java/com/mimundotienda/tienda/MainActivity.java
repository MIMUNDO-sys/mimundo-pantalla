package com.mimundotienda.tienda;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.webkit.CookieManager;
import android.webkit.GeolocationPermissions;
import android.webkit.MimeTypeMap;
import android.webkit.PermissionRequest;
import android.webkit.ServiceWorkerClient;
import android.webkit.ServiceWorkerController;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.core.content.FileProvider;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.HashMap;
import java.util.Map;

/**
 * «Mi mundo»: la tienda y el panel de www.mimundotienda.com en una app.
 * Además aparece en «Compartir» de la Galería, WhatsApp, etc.: las fotos y videos
 * que se comparten se abren en /compartir para mandarlos a la 📺 Pantalla de la tienda.
 */
public class MainActivity extends Activity {
    static final String BASE = "https://www.mimundotienda.com";
    static final String INICIO = BASE + "/app?app=1";
    private static final int REQ_ARCHIVO = 11, REQ_PERMISOS_GPS = 12, REQ_PERMISO_CAMARA = 13, REQ_PERMISO_CAMARA_FOTO = 14;

    /**
     * Reemplazo de google.script.run que la app pone ANTES de que cargue cada página de mimundotienda.com.
     * Así la tienda funciona aunque el celular muestre una copia vieja guardada (service worker) que no lo trae:
     * antes eso daba «google is not defined». Si la página ya trae el suyo, no hace nada.
     */
    static final String SHIM = """
        (function(){
          try{ if(window.google&&google.script&&google.script.run)return; }catch(e){}
          var APP='https://script.google.com/macros/s/AKfycbyPbWqg4NTqhmZvcP4fkMdlTLgRPMF5Z62ftVvuWn86DIdnfPgJDpK3iW5UPcGWkT3J/exec';
          var API=location.origin+'/rpc';
          function leerW(){try{return Number(localStorage.getItem('mm_w')||0)}catch(e){return 0}}
          function marcarW(){try{localStorage.setItem('mm_w',String(Date.now()))}catch(e){}}
          function correr(fn,args,ok,ko,uo){
            var intento=0;
            function ir(){
              var url=intento===0?API:APP;
              fetch(url,{method:'POST',credentials:'omit',redirect:'follow',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({__rpc:1,fn:fn,args:args,w:leerW()})})
                .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);if(r.headers.get('X-Cache')==='no')marcarW();return r.json()})
                .then(function(j){if(j&&j.ok){if(ok)ok(j.r,uo);return}if(ko)ko(new Error((j&&j.e)||'Error en el servidor.'),uo)})
                .catch(function(){if(++intento<2)return setTimeout(ir,1200);if(ko)ko(new Error('Sin conexión con la tienda. Revisá tu internet y probá de nuevo.'),uo)});
            }
            ir();
          }
          function corredor(ok,ko,uo){return new Proxy({},{get:function(_,k){
            if(k==='withSuccessHandler')return function(f){return corredor(f,ko,uo)};
            if(k==='withFailureHandler')return function(f){return corredor(ok,f,uo)};
            if(k==='withUserObject')return function(o){return corredor(ok,ko,o)};
            if(typeof k!=='string'||k==='then')return undefined;
            return function(){correr(k,Array.prototype.slice.call(arguments),ok,ko,uo)};
          }})}
          function ubicacion(){var p={},ps={};new URLSearchParams(location.search).forEach(function(v,k){if(!(k in p))p[k]=v;(ps[k]=ps[k]||[]).push(v)});return{parameter:p,parameters:ps,hash:(location.hash||'').replace(/^#/,'')}}
          window.google=window.google||{};
          window.google.script={
            run:corredor(null,null,null),
            url:{getLocation:function(cb){setTimeout(function(){cb(ubicacion())},0)}},
            host:{close:function(){},setHeight:function(){},setWidth:function(){},editor:{focus:function(){}},origin:location.origin},
            history:{push:function(){},replace:function(){},setChangeHandler:function(){}}
          };
        })();
        """;

    private WebView web;
    private ValueCallback<Uri[]> elegir;
    private WebChromeClient.FileChooserParams elegirParams;
    private Uri fotoUri;
    private GeolocationPermissions.Callback gpsCallback;
    private String gpsOrigen;
    private PermissionRequest pedidoCamara;

    /** Archivos que llegaron por «Compartir», guardados en la caché de la app. */
    private final ArrayList<File> compartidos = new ArrayList<>();
    private final ArrayList<String> tipos = new ArrayList<>();
    private final ArrayList<String> nombres = new ArrayList<>();

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle guardado) {
        super.onCreate(guardado);
        web = new WebView(this);
        web.setBackgroundColor(Color.WHITE);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setGeolocationEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setAllowFileAccess(false);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setUserAgentString(s.getUserAgentString() + " MiMundoApp/1.0");
        CookieManager.getInstance().setAcceptCookie(true);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);

        web.setWebViewClient(new Cliente());
        web.setWebChromeClient(new Cromo());
        // El sitio registra un service worker (sw.js). Cuando una página está controlada por él, sus pedidos
        // NO pasan por Cliente.shouldInterceptRequest sino por este cliente: sin esto, /__app_compartir/lista
        // salía a internet, volvía una página común y /compartir decía «No llegó ninguna foto ni video».
        if (Build.VERSION.SDK_INT >= 24) {
            ServiceWorkerController.getInstance().setServiceWorkerClient(new ServiceWorkerClient() {
                @Override
                public WebResourceResponse shouldInterceptRequest(WebResourceRequest r) {
                    return interceptar(r.getUrl());
                }
            });
        }
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            try {
                WebViewCompat.addDocumentStartJavaScript(web, SHIM, new HashSet<>(Arrays.asList("https://www.mimundotienda.com", "https://mimundotienda.com")));
            } catch (Exception e) { /* WebView viejo: queda el reemplazo que trae la propia página */ }
        }
        web.setDownloadListener((url, ua, disposicion, mime, largo) -> bajar(url, disposicion, mime));

        if (guardado != null) web.restoreState(guardado);
        else if (!tomarCompartido(getIntent())) web.loadUrl(abrirLink(getIntent()));
    }

    /** Si la app se abrió desde un link de mimundotienda.com, va directo a ese link. */
    private String abrirLink(Intent i) {
        Uri u = i != null ? i.getData() : null;
        if (u != null && "https".equals(u.getScheme()) && u.getHost() != null && u.getHost().endsWith("mimundotienda.com")) return u.toString();
        return INICIO;
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        if (!tomarCompartido(i) && i.getData() != null) web.loadUrl(abrirLink(i));
    }

    @Override
    protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        web.saveState(b);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    // ---------- «Compartir › Mi mundo» ----------

    /** Copia lo compartido a la caché (en otro hilo) y abre la página para mandarlo a la pantalla. */
    private boolean tomarCompartido(Intent i) {
        if (i == null) return false;
        String a = i.getAction();
        if (!Intent.ACTION_SEND.equals(a) && !Intent.ACTION_SEND_MULTIPLE.equals(a)) return false;
        final ArrayList<Uri> uris = new ArrayList<>();
        if (Intent.ACTION_SEND.equals(a)) {
            Uri u = i.getParcelableExtra(Intent.EXTRA_STREAM);
            if (u != null) uris.add(u);
        } else {
            ArrayList<Uri> l = i.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
            if (l != null) uris.addAll(l);
        }
        ClipData cd = i.getClipData();
        if (uris.isEmpty() && cd != null) for (int k = 0; k < cd.getItemCount(); k++) if (cd.getItemAt(k).getUri() != null) uris.add(cd.getItemAt(k).getUri());
        if (uris.isEmpty()) {
            Toast.makeText(this, "Compartí fotos o videos para mandarlos a la pantalla.", Toast.LENGTH_LONG).show();
            if (web.getUrl() == null) web.loadUrl(INICIO);
            return true;
        }
        web.loadDataWithBaseURL(BASE + "/", "<meta name='viewport' content='width=device-width,initial-scale=1'><body style='font:18px sans-serif;display:flex;align-items:center;justify-content:center;height:90vh;color:#12263F'>Preparando lo que compartiste…</body>", "text/html", "utf-8", null);
        new Thread(() -> {
            borrarCompartidos();
            File dir = new File(getCacheDir(), "compartir");
            dir.mkdirs();
            for (int k = 0; k < uris.size() && k < 30; k++) {
                Uri u = uris.get(k);
                try {
                    String tipo = getContentResolver().getType(u);
                    if (tipo == null) tipo = "application/octet-stream";
                    File f = new File(dir, "a" + k);
                    try (InputStream in = getContentResolver().openInputStream(u); OutputStream out = new FileOutputStream(f)) {
                        if (in == null) continue;
                        byte[] buf = new byte[64 * 1024];
                        int n;
                        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                    }
                    synchronized (compartidos) {
                        compartidos.add(f);
                        tipos.add(tipo);
                        nombres.add(nombre(u, k, tipo));
                    }
                } catch (Exception e) { /* se saltea el archivo que no se pudo leer */ }
            }
            runOnUiThread(() -> web.loadUrl(BASE + "/compartir?app=1&r=" + System.currentTimeMillis()));
        }).start();
        return true;
    }

    private String nombre(Uri u, int k, String tipo) {
        try (Cursor c = getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                String n = c.getString(0);
                if (n != null && !n.isEmpty()) return n;
            }
        } catch (Exception e) { /* sin nombre */ }
        String ext = MimeTypeMap.getSingleton().getExtensionFromMimeType(tipo);
        return "archivo-" + (k + 1) + (ext != null ? "." + ext : "");
    }

    private void borrarCompartidos() {
        synchronized (compartidos) {
            for (File f : compartidos) f.delete();
            compartidos.clear();
            tipos.clear();
            nombres.clear();
        }
    }

    /** La página /compartir pide la lista y los archivos a estas direcciones internas (no salen a internet). */
    private WebResourceResponse respuestaCompartir(String camino) {
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-store");
        try {
            if (camino.endsWith("/lista")) {
                JSONArray l = new JSONArray();
                synchronized (compartidos) {
                    for (int k = 0; k < compartidos.size(); k++) {
                        JSONObject o = new JSONObject();
                        o.put("k", "/__app_compartir/a" + k);
                        o.put("n", nombres.get(k));
                        o.put("t", tipos.get(k));
                        o.put("s", compartidos.get(k).length());
                        l.put(o);
                    }
                }
                JSONObject r = new JSONObject();
                r.put("lista", l);
                return new WebResourceResponse("application/json", "utf-8", 200, "OK", h, new ByteArrayInputStream(r.toString().getBytes(StandardCharsets.UTF_8)));
            }
            if (camino.endsWith("/borrar")) {
                borrarCompartidos();
                return new WebResourceResponse("application/json", "utf-8", 200, "OK", h, new ByteArrayInputStream("{\"ok\":1}".getBytes(StandardCharsets.UTF_8)));
            }
            int k = Integer.parseInt(camino.substring(camino.lastIndexOf("/a") + 2));
            File f;
            String t;
            synchronized (compartidos) {
                f = compartidos.get(k);
                t = tipos.get(k);
            }
            h.put("Content-Length", String.valueOf(f.length()));
            return new WebResourceResponse(t, null, 200, "OK", h, new FileInputStream(f));
        } catch (Exception e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "No encontrado", h, new ByteArrayInputStream(new byte[0]));
        }
    }

    // ---------- Navegador ----------

    /** Direcciones internas de «Compartir» (/__app_compartir/...): las contesta la app, no internet. */
    private WebResourceResponse interceptar(Uri u) {
        if (u != null && u.getPath() != null && u.getPath().startsWith("/__app_compartir/") && u.getHost() != null && u.getHost().endsWith("mimundotienda.com"))
            return respuestaCompartir(u.getPath());
        return null;
    }

    private class Cliente extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            WebResourceResponse x = interceptar(r.getUrl());
            return x != null ? x : super.shouldInterceptRequest(v, r);
        }

        @Override
        public void onPageFinished(WebView v, String url) {
            super.onPageFinished(v, url);
            // /compartir: la regla «.ok b{font-size:56px}» agrandaba también «Compartir» y «Mi mundo» del aviso.
            Uri u = Uri.parse(url);
            if (u.getPath() != null && u.getPath().startsWith("/compartir"))
                v.evaluateJavascript("(function(){if(document.getElementById('mm_fix_ok'))return;var s=document.createElement('style');s.id='mm_fix_ok';s.textContent='.ok b{font-size:inherit}.ok>b{font-size:56px}';document.head.appendChild(s);})()", null);
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            return afuera(r.getUrl());
        }

        @SuppressWarnings("deprecation")
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, String url) {
            return afuera(Uri.parse(url));
        }
    }

    /** Las páginas del sistema quedan en la app; WhatsApp, teléfono, mapas y otros sitios se abren afuera. */
    private boolean afuera(Uri u) {
        if (u == null) return false;
        String esq = u.getScheme() == null ? "" : u.getScheme(), host = u.getHost() == null ? "" : u.getHost();
        if (("https".equals(esq) || "http".equals(esq)) && (host.endsWith("mimundotienda.com") || host.endsWith("mimundotienda.pages.dev") || host.endsWith("script.google.com") || host.endsWith("googleusercontent.com") || host.endsWith("mercadopago.com.ar") || host.endsWith("mercadopago.com") || host.endsWith("mercadolibre.com")))
            return false;
        try {
            Intent i;
            if ("intent".equals(esq)) {
                i = Intent.parseUri(u.toString(), Intent.URI_INTENT_SCHEME);
                i.addCategory(Intent.CATEGORY_BROWSABLE);
                i.setComponent(null);
                i.setSelector(null);
            } else i = new Intent(Intent.ACTION_VIEW, u);
            startActivity(i);
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "No hay una app para abrir este link.", Toast.LENGTH_SHORT).show();
        } catch (Exception e) { /* link inválido */ }
        return true;
    }

    private class Cromo extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (elegir != null) elegir.onReceiveValue(null);
            elegir = cb;
            elegirParams = p;
            String[] acepta = p.getAcceptTypes();
            boolean foto = false;
            for (String a : acepta) if (a != null && (a.startsWith("image") || a.isEmpty())) foto = true;
            if (p.isCaptureEnabled() && foto) {
                if (pedirPermiso(Manifest.permission.CAMERA, REQ_PERMISO_CAMARA_FOTO)) abrirCamara();
                return true;
            }
            abrirElegir(foto && tienePermiso(Manifest.permission.CAMERA));
            return true;
        }

        @Override
        public void onGeolocationPermissionsShowPrompt(String origen, GeolocationPermissions.Callback cb) {
            if (tienePermiso(Manifest.permission.ACCESS_FINE_LOCATION)) {
                cb.invoke(origen, true, false);
                return;
            }
            gpsOrigen = origen;
            gpsCallback = cb;
            if (Build.VERSION.SDK_INT >= 23) requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, REQ_PERMISOS_GPS);
        }

        @Override
        public void onPermissionRequest(PermissionRequest r) {
            // la cámara para leer códigos de barras desde la página
            for (String x : r.getResources()) {
                if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x)) {
                    if (tienePermiso(Manifest.permission.CAMERA)) r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                    else {
                        pedidoCamara = r;
                        pedirPermiso(Manifest.permission.CAMERA, REQ_PERMISO_CAMARA);
                    }
                    return;
                }
            }
            r.deny();
        }
    }

    private boolean tienePermiso(String p) {
        return Build.VERSION.SDK_INT < 23 || checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED;
    }

    /** Devuelve true si ya estaba concedido; si no, lo pide y sigue en onRequestPermissionsResult. */
    private boolean pedirPermiso(String p, int req) {
        if (tienePermiso(p)) return true;
        requestPermissions(new String[]{p}, req);
        return false;
    }

    private Intent intentCamara() {
        try {
            File dir = new File(getCacheDir(), "fotos");
            dir.mkdirs();
            File f = new File(dir, "foto-" + System.currentTimeMillis() + ".jpg");
            fotoUri = FileProvider.getUriForFile(this, "com.mimundotienda.tienda.archivos", f);
            Intent c = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
            c.putExtra(MediaStore.EXTRA_OUTPUT, fotoUri);
            c.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            return c;
        } catch (Exception e) {
            fotoUri = null;
            return null;
        }
    }

    private void abrirCamara() {
        Intent c = intentCamara();
        if (c == null) {
            abrirElegir(false);
            return;
        }
        try {
            startActivityForResult(c, REQ_ARCHIVO);
        } catch (ActivityNotFoundException e) {
            abrirElegir(false);
        }
    }

    private void abrirElegir(boolean conCamara) {
        try {
            Intent i = elegirParams != null ? elegirParams.createIntent() : new Intent(Intent.ACTION_GET_CONTENT).setType("*/*");
            i.addCategory(Intent.CATEGORY_OPENABLE);
            if (elegirParams != null && elegirParams.getMode() == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE)
                i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
            Intent ch = Intent.createChooser(i, "Elegí un archivo");
            fotoUri = null;
            if (conCamara) {
                Intent c = intentCamara();
                if (c != null) ch.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{c});
            }
            startActivityForResult(ch, REQ_ARCHIVO);
        } catch (Exception e) {
            if (elegir != null) elegir.onReceiveValue(null);
            elegir = null;
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req != REQ_ARCHIVO) {
            super.onActivityResult(req, res, data);
            return;
        }
        if (elegir == null) return;
        Uri[] r = null;
        if (res == RESULT_OK) {
            if (data != null && data.getClipData() != null) {
                ClipData cd = data.getClipData();
                r = new Uri[cd.getItemCount()];
                for (int k = 0; k < cd.getItemCount(); k++) r[k] = cd.getItemAt(k).getUri();
            } else if (data != null && data.getData() != null) r = new Uri[]{data.getData()};
            else if (fotoUri != null) r = new Uri[]{fotoUri};
        }
        elegir.onReceiveValue(r);
        elegir = null;
        fotoUri = null;
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] permisos, int[] res) {
        boolean ok = res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED;
        if (req == REQ_PERMISOS_GPS && gpsCallback != null) {
            gpsCallback.invoke(gpsOrigen, ok, false);
            gpsCallback = null;
        } else if (req == REQ_PERMISO_CAMARA && pedidoCamara != null) {
            if (ok) pedidoCamara.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
            else pedidoCamara.deny();
            pedidoCamara = null;
        } else if (req == REQ_PERMISO_CAMARA_FOTO) {
            if (ok) abrirCamara();
            else abrirElegir(false);
        }
    }

    // ---------- Descargas (PDF de pedidos, planillas, etc.) ----------

    private void bajar(String url, String disposicion, String mime) {
        if (url == null || !(url.startsWith("http://") || url.startsWith("https://"))) {
            Toast.makeText(this, "Para descargar este archivo abrilo desde el navegador.", Toast.LENGTH_LONG).show();
            return;
        }
        try {
            String nombre = URLUtil.guessFileName(url, disposicion, mime);
            DownloadManager.Request r = new DownloadManager.Request(Uri.parse(url));
            r.setMimeType(mime);
            String cookies = CookieManager.getInstance().getCookie(url);
            if (cookies != null) r.addRequestHeader("Cookie", cookies);
            r.setTitle(nombre);
            r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            r.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, nombre);
            DownloadManager dm = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
            if (dm != null) dm.enqueue(r);
            Toast.makeText(this, "Descargando " + nombre + "…", Toast.LENGTH_SHORT).show();
        } catch (Exception e) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            } catch (Exception x) { /* nada para abrirlo */ }
        }
    }
}
