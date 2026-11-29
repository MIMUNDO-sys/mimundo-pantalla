package com.mimundotienda.pantalla;

import android.graphics.Color;
import android.service.dreams.DreamService;
import android.util.TypedValue;
import android.view.Gravity;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;

/** Protector de pantalla: cuando el equipo queda quieto, muestra la pantalla de la tienda. */
public class Protector extends DreamService {
    private WebView web;

    @Override
    public void onAttachedToWindow() {
        super.onAttachedToWindow();
        setInteractive(false);   // cualquier botón del control lo cierra
        setFullscreen(true);
        setScreenBright(true);

        if (!Prefs.vinculado(this)) {
            TextView t = new TextView(this);
            t.setText("📺 Abrí la app «Mi mundo Pantalla» y escaneá el código para vincular este televisor a tu tienda.");
            t.setTextColor(Color.WHITE);
            t.setBackgroundColor(Color.BLACK);
            t.setGravity(Gravity.CENTER);
            t.setTextSize(TypedValue.COMPLEX_UNIT_SP, 24);
            t.setPadding(60, 60, 60, 60);
            setContentView(t);
            return;
        }
        web = new WebView(this);
        Web.configurar(web);
        web.setWebViewClient(new WebViewClient());
        setContentView(web);
        web.loadUrl(Web.conApp(Prefs.url(this)));
    }

    @Override
    public void onDetachedFromWindow() {
        if (web != null) { web.stopLoading(); web.destroy(); web = null; }
        super.onDetachedFromWindow();
    }
}
