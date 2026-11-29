package com.mimundotienda.pantalla;

import android.annotation.SuppressLint;
import android.graphics.Color;
import android.os.Build;
import android.webkit.WebSettings;
import android.webkit.WebView;

/** Configuración del navegador interno que reproduce la pantalla de la tienda. */
final class Web {
    private Web() { }

    @SuppressLint("SetJavaScriptEnabled")
    static void configurar(WebView w) {
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);   // videos que arrancan solos
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) s.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        s.setUserAgentString(s.getUserAgentString() + " MiMundoPantalla/1.0");
        w.setBackgroundColor(Color.BLACK);
        w.setVerticalScrollBarEnabled(false);
        w.setHorizontalScrollBarEnabled(false);
        w.setFocusable(false);   // el control remoto abre los ajustes, no navega dentro de la página
    }

    /** Agrega app=1 al enlace para que la página sepa que la abrió la app. */
    static String conApp(String url) {
        if (url == null) return "";
        if (url.contains("app=1")) return url;
        return url + (url.contains("?") ? "&" : "?") + "app=1";
    }
}
