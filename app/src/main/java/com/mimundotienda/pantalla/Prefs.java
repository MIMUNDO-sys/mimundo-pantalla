package com.mimundotienda.pantalla;

import android.content.Context;
import android.content.SharedPreferences;

/** Lo que el televisor recuerda: a qué tienda está vinculado y cómo arranca. */
final class Prefs {
    private Prefs() { }

    private static SharedPreferences p(Context c) { return c.getSharedPreferences("mimundo", Context.MODE_PRIVATE); }

    static String dispositivo(Context c) { return p(c).getString("dev", ""); }
    static String llave(Context c) { return p(c).getString("llave", ""); }
    static String url(Context c) { return p(c).getString("url", ""); }
    static String nombre(Context c) { return p(c).getString("nombre", ""); }
    static String tienda(Context c) { return p(c).getString("tienda", ""); }
    static boolean vinculado(Context c) { return !dispositivo(c).isEmpty() && !llave(c).isEmpty() && !url(c).isEmpty(); }

    static void guardarVinculo(Context c, String dev, String llave, String url, String nombre, String tienda) {
        p(c).edit().putString("dev", dev).putString("llave", llave).putString("url", url)
                .putString("nombre", nombre).putString("tienda", tienda).apply();
    }
    static void actualizar(Context c, String url, String nombre, String tienda) {
        p(c).edit().putString("url", url).putString("nombre", nombre).putString("tienda", tienda).apply();
    }
    static void olvidar(Context c) {
        p(c).edit().remove("dev").remove("llave").remove("url").remove("nombre").remove("tienda").remove("horario").remove("forzado").apply();
    }

    /** Abrirse sola al encender el equipo (por defecto: sí). */
    static boolean inicioAutomatico(Context c) { return p(c).getBoolean("auto", true); }
    static void inicioAutomatico(Context c, boolean v) { p(c).edit().putBoolean("auto", v).apply(); }

    /** Volver a abrirse cuando el televisor sale del modo reposo (por defecto: sí). */
    static boolean alDespertar(Context c) { return p(c).getBoolean("despertar", true); }
    static void alDespertar(Context c, boolean v) { p(c).edit().putBoolean("despertar", v).apply(); }

    /** Horario de encendido/apagado que mandó el servidor (JSON) y hasta cuándo alguien la prendió a mano. */
    static String horario(Context c) { return p(c).getString("horario", ""); }
    static void horario(Context c, String v) { p(c).edit().putString("horario", v).apply(); }
    static long forzadoHasta(Context c) { return p(c).getLong("forzado", 0); }
    static void forzadoHasta(Context c, long v) { p(c).edit().putLong("forzado", v).apply(); }
}
