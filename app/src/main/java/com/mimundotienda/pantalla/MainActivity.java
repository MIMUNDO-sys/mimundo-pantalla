package com.mimundotienda.pantalla;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.admin.DevicePolicyManager;
import android.content.ActivityNotFoundException;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.IntentFilter;
import android.content.ComponentName;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;

import org.json.JSONObject;

import java.util.EnumMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Pantalla principal:
 *  - Sin vincular: muestra un QR. El dueño lo escanea con el celular, entra con su usuario y toca «Vincular».
 *  - Vinculado: reproduce la pantalla de la tienda a pantalla completa y se mantiene encendida.
 *  - Botón Atrás / Menú / mantener OK: ajustes (inicio automático, modo inicio, protector, desvincular).
 */
public class MainActivity extends Activity {
    private static final long CADA_CONSULTA = 3000;          // pregunta si ya lo vincularon
    private static final long VIDA_CODIGO = 18 * 60 * 1000;  // el código vence a los 20 min: se renueva antes
    private static final long CADA_VERIFICACION = 60 * 1000;      // revisa cada 1 minuto si sigue vinculado (al desvincular vuelve rápido al QR)
    private static final long CADA_RECARGA = 6 * 60 * 60 * 1000;
    private static final long CADA_REVISION_PAUSA = 3 * 60 * 1000;   // con el abono vencido, revisa cada 3 minutos si ya pagó

    private final Handler h = new Handler(Looper.getMainLooper());
    private final ExecutorService fondo = Executors.newSingleThreadExecutor();
    private FrameLayout raiz;
    private WebView web;
    private TextView estado, codigoTxt, linkTxt, aviso;
    private ImageView qr;
    private String codigo = "", secreto = "";
    private long codigoDesde = 0;
    private boolean mostrandoQr = false, pausada = false, descansando = false;
    private BroadcastReceiver alCambiarHorario;

    // ---------------------------------------------------------------- ciclo de vida
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                | WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
                | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        raiz = new FrameLayout(this);
        raiz.setBackgroundColor(Color.BLACK);
        setContentView(raiz);
        pantallaCompleta();

        if (Prefs.vinculado(this)) {
            if (Horario.enDescanso(this)) mostrarDescanso(); else mostrarPantalla(Prefs.url(this));
            verificar();
        } else {
            mostrarQr();
        }
        Vigia.arrancarSiCorresponde(this);
        Horario.programar(this);
        alCambiarHorario = new BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent i) { aplicarHorario(); }
        };
        IntentFilter f = new IntentFilter(Alarma.ACCION_HORARIO);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(alCambiarHorario, f, Context.RECEIVER_NOT_EXPORTED);
        else registerReceiver(alCambiarHorario, f);
        h.postDelayed(revisarHorario, 60 * 1000);
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        aplicarHorario();
    }

    @Override
    protected void onResume() {
        super.onResume();
        pantallaCompleta();
        if (web != null) web.onResume();
        aplicarHorario();
    }

    @Override
    public void onWindowFocusChanged(boolean conFoco) {
        super.onWindowFocusChanged(conFoco);
        if (conFoco) pantallaCompleta();
    }

    @Override
    protected void onDestroy() {
        h.removeCallbacksAndMessages(null);
        if (alCambiarHorario != null) try { unregisterReceiver(alCambiarHorario); } catch (Exception ignored) { }
        fondo.shutdownNow();
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }

    @SuppressWarnings("deprecation")
    private void pantallaCompleta() {
        View d = getWindow().getDecorView();
        d.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    private int dp(float v) { return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics()); }

    // ---------------------------------------------------------------- 1) QR para vincular
    private void mostrarQr() {
        h.removeCallbacksAndMessages(null);
        mostrandoQr = true;
        pausada = false;
        if (web != null) { raiz.removeView(web); web.destroy(); web = null; }
        raiz.removeAllViews();

        GradientDrawable fondoQr = new GradientDrawable(GradientDrawable.Orientation.TL_BR, new int[]{0xFF0E5E55, 0xFF16413B, 0xFF7A4A22});
        raiz.setBackground(fondoQr);

        boolean horizontal = getResources().getDisplayMetrics().widthPixels > getResources().getDisplayMetrics().heightPixels;
        LinearLayout caja = new LinearLayout(this);
        caja.setOrientation(horizontal ? LinearLayout.HORIZONTAL : LinearLayout.VERTICAL);
        caja.setGravity(Gravity.CENTER);
        caja.setPadding(dp(32), dp(24), dp(32), dp(24));

        int lado = (int) (Math.min(getResources().getDisplayMetrics().widthPixels, getResources().getDisplayMetrics().heightPixels) * (horizontal ? 0.62f : 0.55f));
        FrameLayout marco = new FrameLayout(this);
        GradientDrawable blanco = new GradientDrawable();
        blanco.setColor(Color.WHITE);
        blanco.setCornerRadius(dp(18));
        marco.setBackground(blanco);
        marco.setPadding(dp(14), dp(14), dp(14), dp(14));
        qr = new ImageView(this);
        qr.setScaleType(ImageView.ScaleType.FIT_CENTER);
        marco.addView(qr, new FrameLayout.LayoutParams(lado, lado));
        caja.addView(marco);

        LinearLayout textos = new LinearLayout(this);
        textos.setOrientation(LinearLayout.VERTICAL);
        textos.setPadding(horizontal ? dp(36) : 0, horizontal ? 0 : dp(20), 0, 0);
        textos.setGravity(horizontal ? Gravity.START : Gravity.CENTER_HORIZONTAL);

        textos.addView(texto("📺 Mi mundo Pantalla", 30, true, Color.WHITE));
        textos.addView(texto("Para mostrar la pantalla de tu tienda en este equipo:", 18, false, 0xFFE6F2EF));
        textos.addView(texto("1.  Escaneá el código con la cámara del celular\n2.  Entrá con tu usuario de dueño de la tienda\n3.  Tocá «✅ Vincular»", 20, false, Color.WHITE));
        textos.addView(texto("Código del televisor", 15, false, 0xFFFFD54A));
        codigoTxt = texto("······", 46, true, Color.WHITE);
        codigoTxt.setTypeface(Typeface.MONOSPACE, Typeface.BOLD);
        codigoTxt.setLetterSpacing(0.25f);
        textos.addView(codigoTxt);
        linkTxt = texto("", 15, false, 0xFFCFE3DF);
        textos.addView(linkTxt);
        estado = texto("Pidiendo un código…", 15, false, 0xFFFFE0B2);
        textos.addView(estado);
        textos.addView(texto("Botón Atrás o Menú del control: ajustes", 13, false, 0x99FFFFFF));
        caja.addView(textos);

        raiz.addView(caja, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        pedirCodigo();
    }

    private TextView texto(String t, float sp, boolean negrita, int color) {
        TextView v = new TextView(this);
        v.setText(t);
        v.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        v.setTextColor(color);
        if (negrita) v.setTypeface(Typeface.DEFAULT_BOLD);
        v.setPadding(0, dp(6), 0, dp(6));
        v.setLineSpacing(dp(3), 1f);
        return v;
    }

    private void pedirCodigo() {
        if (!mostrandoQr) return;
        estado.setText("Pidiendo un código…");
        final String modelo = (Build.MANUFACTURER + " " + Build.MODEL).trim();
        fondo.execute(() -> {
            try {
                JSONObject info = new JSONObject().put("modelo", modelo);
                JSONObject r = Api.llamar("tvaPedirCodigo", info);
                final String cod = r.getString("codigo"), sec = r.getString("secreto"), link = r.optString("vincularUrl");
                final Bitmap img = dibujarQr(link, 600);
                h.post(() -> {
                    if (!mostrandoQr) return;
                    codigo = cod; secreto = sec; codigoDesde = System.currentTimeMillis();
                    codigoTxt.setText(cod);
                    linkTxt.setText("o entrá a " + link.replaceFirst("^https?://", ""));
                    if (img != null) qr.setImageBitmap(img);
                    estado.setText("Esperando que lo vincules desde el celular…");
                    h.postDelayed(consultar, CADA_CONSULTA);
                });
            } catch (Exception e) {
                h.post(() -> {
                    if (!mostrandoQr) return;
                    estado.setText("Sin conexión a internet. Reintentando… (" + e.getMessage() + ")");
                    h.postDelayed(this::pedirCodigo, 10000);
                });
            }
        });
    }

    private final Runnable consultar = new Runnable() {
        @Override public void run() {
            if (!mostrandoQr || codigo.isEmpty()) return;
            if (System.currentTimeMillis() - codigoDesde > VIDA_CODIGO) { pedirCodigo(); return; }
            final String cod = codigo, sec = secreto;
            fondo.execute(() -> {
                try {
                    JSONObject r = Api.llamar("tvaEstado", cod, sec);
                    String st = r.optString("st");
                    h.post(() -> {
                        if (!mostrandoQr || !cod.equals(codigo)) return;
                        if ("ok".equals(st)) {
                            Prefs.guardarVinculo(MainActivity.this, r.optString("id"), sec, r.optString("url"), r.optString("nombre"), r.optString("tienda"));
                            Toast.makeText(MainActivity.this, "✅ Vinculado a " + r.optString("tienda"), Toast.LENGTH_LONG).show();
                            if (r.optBoolean("pausada")) mostrarPausa(r.optString("mensaje"));
                            else mostrarPantalla(r.optString("url"));
                            h.postDelayed(MainActivity.this::verificar, r.optBoolean("pausada") ? CADA_REVISION_PAUSA : CADA_VERIFICACION);
                        } else if ("vencido".equals(st)) {
                            pedirCodigo();
                        } else {
                            h.postDelayed(consultar, CADA_CONSULTA);
                        }
                    });
                } catch (Exception e) {
                    h.post(() -> { if (mostrandoQr) h.postDelayed(consultar, CADA_CONSULTA * 3); });
                }
            });
        }
    };

    private static Bitmap dibujarQr(String texto, int lado) {
        try {
            Map<EncodeHintType, Object> op = new EnumMap<>(EncodeHintType.class);
            op.put(EncodeHintType.MARGIN, 1);
            op.put(EncodeHintType.CHARACTER_SET, "UTF-8");
            BitMatrix m = new QRCodeWriter().encode(texto, BarcodeFormat.QR_CODE, lado, lado, op);
            int w = m.getWidth(), hh = m.getHeight();
            int[] px = new int[w * hh];
            for (int y = 0; y < hh; y++) for (int x = 0; x < w; x++) px[y * w + x] = m.get(x, y) ? Color.BLACK : Color.WHITE;
            Bitmap b = Bitmap.createBitmap(w, hh, Bitmap.Config.RGB_565);
            b.setPixels(px, 0, w, 0, 0, w, hh);
            return b;
        } catch (Exception e) {
            return null;
        }
    }

    // ---------------------------------------------------------------- 2) Reproducir la pantalla
    private void mostrarPantalla(String url) {
        h.removeCallbacks(consultar);
        mostrandoQr = false;
        pausada = false;
        descansando = false;
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        raiz.removeAllViews();
        raiz.setBackgroundColor(Color.BLACK);
        if (web != null) web.destroy();
        web = new WebView(this);
        Web.configurar(web);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String u) { return false; }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest req, WebResourceError err) {
                if (req.isForMainFrame()) sinConexion();
            }

            @SuppressWarnings("deprecation")
            @Override
            public void onReceivedError(WebView v, int codigo, String desc, String u) {
                if (u != null && u.equals(v.getUrl())) sinConexion();
            }

            @Override
            public void onPageFinished(WebView v, String u) { if (aviso != null) aviso.setVisibility(View.GONE); }
        });
        raiz.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));

        aviso = texto("", 16, true, Color.WHITE);
        aviso.setBackgroundColor(0xCC000000);
        aviso.setPadding(dp(16), dp(10), dp(16), dp(10));
        aviso.setVisibility(View.GONE);
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
        lp.bottomMargin = dp(24);
        raiz.addView(aviso, lp);

        web.loadUrl(Web.conApp(url));
        h.removeCallbacks(recargar);
        h.postDelayed(recargar, CADA_RECARGA);
    }

    /** Abono vencido: deja de reproducir y muestra un aviso (vuelve sola al pagarse). */
    private void mostrarPausa(String mensaje) {
        h.removeCallbacks(consultar);
        h.removeCallbacks(recargar);
        mostrandoQr = false;
        pausada = true;
        descansando = false;
        if (web != null) { raiz.removeView(web); web.destroy(); web = null; }
        raiz.removeAllViews();
        raiz.setBackgroundColor(0xFF16413B);
        LinearLayout caja = new LinearLayout(this);
        caja.setOrientation(LinearLayout.VERTICAL);
        caja.setGravity(Gravity.CENTER);
        caja.setPadding(dp(48), dp(32), dp(48), dp(32));
        TextView t1 = texto("⏸️ Pantalla pausada", 40, true, Color.WHITE);
        t1.setGravity(Gravity.CENTER);
        TextView t2 = texto(mensaje == null || mensaje.isEmpty() ? "El abono mensual de la pantalla está vencido. Apenas se pague, vuelve sola." : mensaje, 22, false, 0xFFE6F2EF);
        t2.setGravity(Gravity.CENTER);
        TextView t3 = texto("El dueño de la tienda lo paga en Panel › 💳 Abonos.", 18, false, 0xFFFFD54A);
        t3.setGravity(Gravity.CENTER);
        caja.addView(t1); caja.addView(t2); caja.addView(t3);
        raiz.addView(caja, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
    }

    private void sinConexion() {
        if (aviso == null) return;
        aviso.setText("Sin conexión. Reintentando en 20 segundos…");
        aviso.setVisibility(View.VISIBLE);
        h.removeCallbacks(recargar);
        h.postDelayed(recargar, 20000);
    }

    private final Runnable recargar = new Runnable() {
        @Override public void run() {
            if (web == null) return;
            web.loadUrl(Web.conApp(Prefs.url(MainActivity.this)));
            h.postDelayed(this, CADA_RECARGA);
        }
    };

    /** Confirma que sigue vinculado (y toma el enlace nuevo si cambió). */
    private void verificar() {
        if (!Prefs.vinculado(this)) return;
        final String dev = Prefs.dispositivo(this), llave = Prefs.llave(this);
        fondo.execute(() -> {
            try {
                JSONObject r = Api.llamar("tvaDispositivo", dev, llave);
                h.post(() -> {
                    if ("ok".equals(r.optString("st"))) {
                        String nueva = r.optString("url");
                        boolean cambio = !nueva.isEmpty() && !nueva.equals(Prefs.url(this));
                        Prefs.actualizar(this, nueva.isEmpty() ? Prefs.url(this) : nueva, r.optString("nombre"), r.optString("tienda"));
                        if (r.has("horario")) Horario.guardar(this, r.optJSONObject("horario"));
                        if (r.optBoolean("pausada")) {   // abono vencido: muestra el aviso y revisa seguido
                            if (!pausada) mostrarPausa(r.optString("mensaje"));
                            h.postDelayed(this::verificar, CADA_REVISION_PAUSA);
                            return;
                        }
                        if (pausada) { if (Horario.enDescanso(this)) mostrarDescanso(); else mostrarPantalla(Prefs.url(this)); }
                        else if (cambio && web != null) web.loadUrl(Web.conApp(nueva));
                        aplicarHorario();
                    } else if ("desvinculado".equals(r.optString("st"))) {
                        Prefs.olvidar(this);
                        Toast.makeText(this, "Este televisor fue desvinculado de la tienda.", Toast.LENGTH_LONG).show();
                        mostrarQr();
                        return;
                    }
                    h.postDelayed(this::verificar, CADA_VERIFICACION);
                });
            } catch (Exception e) {
                h.post(() -> h.postDelayed(this::verificar, 5 * 60 * 1000));   // sin internet: sigue mostrando lo último
            }
        });
    }

    // ---------------------------------------------------------------- 2b) Horario de encendido y apagado
    private final Runnable revisarHorario = new Runnable() {
        @Override public void run() {
            aplicarHorario();
            h.postDelayed(this, 60 * 1000);
        }
    };

    /** Pone la pantalla en descanso o la vuelve a prender según el horario configurado en el panel. */
    private void aplicarHorario() {
        if (!Prefs.vinculado(this) || mostrandoQr || pausada) return;
        boolean toca = Horario.enDescanso(this);
        if (toca && !descansando) mostrarDescanso();
        else if (!toca && descansando) mostrarPantalla(Prefs.url(this));
    }

    /** Fuera de horario: deja de reproducir, deja que la pantalla se apague y, si hay permiso, la apaga ya. */
    private void mostrarDescanso() {
        h.removeCallbacks(recargar);
        mostrandoQr = false;
        descansando = true;
        if (web != null) { raiz.removeView(web); web.destroy(); web = null; }
        raiz.removeAllViews();
        raiz.setBackgroundColor(Color.BLACK);
        LinearLayout caja = new LinearLayout(this);
        caja.setOrientation(LinearLayout.VERTICAL);
        caja.setGravity(Gravity.CENTER);
        caja.setPadding(dp(48), dp(32), dp(48), dp(32));
        TextView t1 = texto("🌙 Pantalla apagada por horario", 26, true, 0xFF9AA4B2);
        t1.setGravity(Gravity.CENTER);
        String prox = Horario.proximoEncendido(this);
        TextView t2 = texto((prox.isEmpty() ? "" : "Se prende sola " + prox + ".\n") + "Apretá OK en el control (o tocá la pantalla) para prenderla ahora.", 18, false, 0xFF6B7280);
        t2.setGravity(Gravity.CENTER);
        caja.addView(t1); caja.addView(t2);
        caja.setOnClickListener(v -> encenderAhora());
        raiz.addView(caja, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);   // el equipo se apaga solo con su tiempo de reposo
        h.postDelayed(() -> { if (descansando) Alarma.apagarPantalla(this); }, 15000);
    }

    /** Alguien la prendió a mano fuera de horario: queda prendida hasta el próximo cambio (como mucho 2 horas). */
    private void encenderAhora() {
        if (!descansando) return;
        long ahora = System.currentTimeMillis();
        long hasta = Horario.proximoCambio(this);
        if (hasta < 0 || hasta > ahora + 2 * 60 * 60 * 1000) hasta = ahora + 2 * 60 * 60 * 1000;
        Prefs.forzadoHasta(this, hasta);
        Horario.programar(this);
        mostrarPantalla(Prefs.url(this));
        aviso("Encendida a mano. Vuelve a su horario en un rato.");
    }

    @Override
    public boolean onKeyUp(int k, KeyEvent e) {
        if (descansando && (k == KeyEvent.KEYCODE_DPAD_CENTER || k == KeyEvent.KEYCODE_ENTER) && !e.isCanceled()
                && (e.getFlags() & KeyEvent.FLAG_CANCELED_LONG_PRESS) == 0) { encenderAhora(); return true; }
        return super.onKeyUp(k, e);
    }

    private void verHorario() {
        final boolean admin = esAdmin();
        String msg = Horario.resumen(this) + "\n\n"
                + "El horario se configura desde el celular o la computadora, en Panel › 📺 Pantalla › Mis televisores.\n\n"
                + (admin ? "✅ Apagar del todo: activado. A la hora de apagar, la pantalla se apaga enseguida."
                         : "Fuera de horario la pantalla queda en negro y el equipo se apaga solo con su tiempo de reposo. "
                           + "Para que se apague enseguida, activá «Apagar del todo».");
        AlertDialog.Builder b = new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
                .setTitle("🕒 Horario de encendido")
                .setMessage(msg)
                .setNegativeButton("Cerrar", null);
        if (!admin) b.setPositiveButton("Apagar del todo", (d, i) -> pedirAdmin());
        b.show();
    }

    private boolean esAdmin() {
        try {
            DevicePolicyManager dpm = (DevicePolicyManager) getSystemService(DEVICE_POLICY_SERVICE);
            return dpm != null && dpm.isAdminActive(new ComponentName(this, Apagador.class));
        } catch (Exception e) {
            return false;
        }
    }

    private void pedirAdmin() {
        try {
            Intent i = new Intent(DevicePolicyManager.ACTION_ADD_DEVICE_ADMIN);
            i.putExtra(DevicePolicyManager.EXTRA_DEVICE_ADMIN, new ComponentName(this, Apagador.class));
            i.putExtra(DevicePolicyManager.EXTRA_ADD_EXPLANATION, "Solo para apagar la pantalla a la hora que elegiste en el panel. No puede borrar ni cambiar nada del equipo.");
            startActivity(i);
        } catch (Exception e) {
            aviso("Este equipo no deja dar ese permiso. Igual se apaga solo con su tiempo de reposo.");
        }
    }

    // ---------------------------------------------------------------- 3) Ajustes (control remoto)
    @Override
    public boolean onKeyDown(int k, KeyEvent e) {
        if (k == KeyEvent.KEYCODE_MENU || k == KeyEvent.KEYCODE_SETTINGS || k == KeyEvent.KEYCODE_INFO) { ajustes(); return true; }
        if (k == KeyEvent.KEYCODE_DPAD_CENTER || k == KeyEvent.KEYCODE_ENTER) { e.startTracking(); return true; }   // mantener apretado = ajustes
        return super.onKeyDown(k, e);
    }

    @Override
    public boolean onKeyLongPress(int k, KeyEvent e) {
        if (k == KeyEvent.KEYCODE_DPAD_CENTER || k == KeyEvent.KEYCODE_ENTER) { ajustes(); return true; }
        return super.onKeyLongPress(k, e);
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() { ajustes(); }

    private boolean modoInicioActivo() {
        int s = getPackageManager().getComponentEnabledSetting(new ComponentName(this, getPackageName() + ".ModoInicio"));
        return s == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
    }

    private void ajustes() {
        final boolean vinc = Prefs.vinculado(this);
        final String[] op = {
                "🔄  Recargar la pantalla",
                "🕒  Horario: " + Horario.resumen(this),
                (Prefs.inicioAutomatico(this) ? "✅" : "⬜") + "  Abrirse sola al prender el equipo",
                (Prefs.alDespertar(this) ? "✅" : "⬜") + "  Volver a abrirse al salir del reposo",
                (modoInicioActivo() ? "✅" : "⬜") + "  Usar como pantalla de inicio (modo cartel)",
                "🌙  Elegir como protector de pantalla",
                vinc ? "🔗  Desvincular este televisor" : "📷  Mostrar un código nuevo",
                "🚪  Salir de la app"
        };
        String titulo = vinc ? "📺 " + Prefs.nombre(this) + " · " + Prefs.tienda(this) : "📺 Mi mundo Pantalla";
        new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
                .setTitle(titulo)
                .setItems(op, (d, i) -> {
                    switch (i) {
                        case 0: if (web != null) web.reload(); else if (descansando) encenderAhora(); else pedirCodigo(); break;
                        case 1: verHorario(); break;
                        case 2: cambiarInicioAutomatico(); break;
                        case 3:
                            Prefs.alDespertar(this, !Prefs.alDespertar(this));
                            if (Prefs.alDespertar(this)) { Vigia.arrancarSiCorresponde(this); pedirPermisoSuperponer(); } else Vigia.detener(this);
                            aviso(Prefs.alDespertar(this) ? "Se va a abrir sola cuando el televisor salga del reposo." : "Listo, ya no se abre sola al salir del reposo.");
                            break;
                        case 4: cambiarModoInicio(); break;
                        case 5: elegirProtector(); break;
                        case 6:
                            if (vinc) confirmarDesvincular(); else mostrarQr();
                            break;
                        default: finish();
                    }
                })
                .show();
    }

    private void cambiarInicioAutomatico() {
        boolean v = !Prefs.inicioAutomatico(this);
        Prefs.inicioAutomatico(this, v);
        if (v) pedirPermisoSuperponer();
        aviso(v ? "Se va a abrir sola cada vez que prendas el equipo." : "Listo, ya no se abre sola al prender.");
    }

    /** Android 10 o más nuevo no deja abrir apps solas si no tienen el permiso «Mostrar sobre otras apps». */
    private void pedirPermisoSuperponer() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q || Settings.canDrawOverlays(this)) return;
        new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
                .setTitle("Falta un permiso")
                .setMessage("Para que se abra sola, activá «Mostrar sobre otras apps» para Mi mundo Pantalla en la pantalla que se abre a continuación.")
                .setPositiveButton("Abrir", (d, i) -> {
                    try {
                        startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName())));
                    } catch (ActivityNotFoundException e) {
                        aviso("Este equipo no muestra ese ajuste. Usá «Usar como pantalla de inicio» para que arranque sola.");
                    }
                })
                .setNegativeButton("Ahora no", null)
                .show();
    }

    private void cambiarModoInicio() {
        boolean activar = !modoInicioActivo();
        getPackageManager().setComponentEnabledSetting(new ComponentName(this, getPackageName() + ".ModoInicio"),
                activar ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                PackageManager.DONT_KILL_APP);
        if (!activar) { aviso("Listo. Volvé a elegir tu pantalla de inicio de siempre con el botón Inicio del control."); return; }
        aviso("Ahora apretá el botón Inicio (🏠) del control y elegí «Mi mundo Pantalla» → «Siempre».");
        try { startActivity(new Intent(Settings.ACTION_HOME_SETTINGS)); } catch (Exception ignored) { }
    }

    private void elegirProtector() {
        try {
            startActivity(new Intent(Settings.ACTION_DREAM_SETTINGS));
            aviso("Elegí «Mi mundo Pantalla (tu tienda)» como protector de pantalla.");
        } catch (ActivityNotFoundException e) {
            new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
                    .setTitle("Protector de pantalla")
                    .setMessage("Este equipo no deja elegir protectores desde los ajustes (pasa en Google TV).\n\n" +
                            "Opción fácil: activá «Usar como pantalla de inicio».\n\n" +
                            "Opción técnica (una sola vez, desde una computadora con ADB):\n" +
                            "adb shell settings put secure screensaver_components " + getPackageName() + "/.Protector")
                    .setPositiveButton("Entendido", null)
                    .show();
        }
    }

    private void confirmarDesvincular() {
        new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
                .setTitle("¿Desvincular este televisor?")
                .setMessage("Deja de mostrar la pantalla de " + Prefs.tienda(this) + " y vuelve a aparecer el código QR.")
                .setPositiveButton("Desvincular", (d, i) -> { Prefs.olvidar(this); Horario.programar(this); mostrarQr(); })
                .setNegativeButton("Cancelar", null)
                .show();
    }

    private void aviso(String t) { Toast.makeText(this, t, Toast.LENGTH_LONG).show(); }
}
