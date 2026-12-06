package com.mimundotienda.pantalla;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

/**
 * Horario de encendido y apagado que el dueño configura en Panel › Pantalla › Mis televisores.
 * Llega del servidor así:  {"activo":true,"encender":"08:00","apagar":"22:00","dias":[1,2,3,4,5,6]}
 * (dias: 0 = domingo … 6 = sábado; son los días en que la pantalla se prende).
 * Si "apagar" es antes que "encender" (por ejemplo 18:00 a 02:00), se apaga al día siguiente.
 */
final class Horario {
    private Horario() { }

    private static final String[] DIAS = {"domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"};

    // ---------------------------------------------------------------- guardar y leer
    static JSONObject leer(Context c) {
        try { return new JSONObject(Prefs.horario(c)); } catch (Exception e) { return new JSONObject(); }
    }

    /** Guarda el horario que mandó el servidor. Devuelve true si cambió. */
    static boolean guardar(Context c, JSONObject h) {
        String nuevo = h == null ? "" : h.toString();
        if (nuevo.equals(Prefs.horario(c))) return false;
        Prefs.horario(c, nuevo);
        Prefs.forzadoHasta(c, 0);
        programar(c);
        return true;
    }

    static boolean activo(Context c) {
        JSONObject h = leer(c);
        return h.optBoolean("activo") && minutos(h.optString("encender")) >= 0 && minutos(h.optString("apagar")) >= 0;
    }

    // ---------------------------------------------------------------- cuentas
    /** "08:30" → 510. Devuelve -1 si no es una hora válida. */
    static int minutos(String hhmm) {
        try {
            String[] p = hhmm.trim().split(":");
            int hh = Integer.parseInt(p[0]), mm = Integer.parseInt(p[1]);
            if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return -1;
            return hh * 60 + mm;
        } catch (Exception e) {
            return -1;
        }
    }

    private static boolean diaActivo(JSONObject h, int dia) {
        JSONArray d = h.optJSONArray("dias");
        if (d == null || d.length() == 0) return true;   // sin días elegidos = todos los días
        for (int i = 0; i < d.length(); i++) if (d.optInt(i, -1) == dia) return true;
        return false;
    }

    /** Inicio del día (00:00) de "base" corrido k días. */
    private static Calendar inicioDia(long base, int k) {
        Calendar c = Calendar.getInstance();
        c.setTimeInMillis(base);
        c.set(Calendar.HOUR_OF_DAY, 0);
        c.set(Calendar.MINUTE, 0);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        c.add(Calendar.DAY_OF_MONTH, k);
        return c;
    }

    /** Tramo encendido que empieza el día corrido k: {desde, hasta} en milisegundos, o null si ese día no prende. */
    private static long[] tramo(JSONObject h, long ahora, int k) {
        int on = minutos(h.optString("encender")), off = minutos(h.optString("apagar"));
        if (on < 0 || off < 0 || on == off) return null;
        Calendar d = inicioDia(ahora, k);
        if (!diaActivo(h, d.get(Calendar.DAY_OF_WEEK) - 1)) return null;
        Calendar desde = (Calendar) d.clone();
        desde.add(Calendar.MINUTE, on);
        Calendar hasta = (Calendar) d.clone();
        if (off < on) hasta.add(Calendar.DAY_OF_MONTH, 1);   // termina al día siguiente
        hasta.add(Calendar.MINUTE, off);
        return new long[]{desde.getTimeInMillis(), hasta.getTimeInMillis()};
    }

    /** ¿En este momento la pantalla tiene que estar apagada según el horario? */
    static boolean enDescanso(Context c) {
        if (!activo(c)) return false;
        long ahora = System.currentTimeMillis();
        if (ahora < Prefs.forzadoHasta(c)) return false;   // alguien la prendió a mano con el control
        JSONObject h = leer(c);
        for (int k = -1; k <= 0; k++) {
            long[] t = tramo(h, ahora, k);
            if (t != null && ahora >= t[0] && ahora < t[1]) return false;
        }
        return true;
    }

    /** Próximo momento en que se prende o se apaga (milisegundos), o -1 si no hay horario. */
    static long proximoCambio(Context c) {
        if (!activo(c)) return -1;
        long ahora = System.currentTimeMillis(), mejor = Long.MAX_VALUE;
        JSONObject h = leer(c);
        for (int k = -1; k <= 8; k++) {
            long[] t = tramo(h, ahora, k);
            if (t == null) continue;
            if (t[0] > ahora && t[0] < mejor) mejor = t[0];
            if (t[1] > ahora && t[1] < mejor) mejor = t[1];
        }
        long forzado = Prefs.forzadoHasta(c);
        if (forzado > ahora && forzado < mejor) mejor = forzado;
        return mejor == Long.MAX_VALUE ? -1 : mejor;
    }

    /** Texto como "lunes 08:00" para el próximo encendido. */
    static String proximoEncendido(Context c) {
        if (!activo(c)) return "";
        long ahora = System.currentTimeMillis();
        JSONObject h = leer(c);
        for (int k = 0; k <= 8; k++) {
            long[] t = tramo(h, ahora, k);
            if (t == null || t[0] <= ahora) continue;
            Calendar d = Calendar.getInstance();
            d.setTimeInMillis(t[0]);
            String hora = String.format(java.util.Locale.US, "%02d:%02d", d.get(Calendar.HOUR_OF_DAY), d.get(Calendar.MINUTE));
            if (k == 0) return "hoy a las " + hora;
            if (k == 1) return "mañana a las " + hora;
            return "el " + DIAS[d.get(Calendar.DAY_OF_WEEK) - 1] + " a las " + hora;
        }
        return "";
    }

    /** Texto para Ajustes: "Se prende 08:00 y se apaga 22:00 · lun a sáb". */
    static String resumen(Context c) {
        if (!activo(c)) return "Sin horario (siempre encendida)";
        JSONObject h = leer(c);
        StringBuilder dias = new StringBuilder();
        JSONArray d = h.optJSONArray("dias");
        if (d == null || d.length() == 0 || d.length() == 7) dias.append("todos los días");
        else for (int i = 0; i < d.length(); i++) {
            int x = d.optInt(i, -1);
            if (x < 0 || x > 6) continue;
            if (dias.length() > 0) dias.append(", ");
            dias.append(DIAS[x].substring(0, 3));
        }
        return "Se prende " + h.optString("encender") + " y se apaga " + h.optString("apagar") + " · " + dias;
    }

    // ---------------------------------------------------------------- alarma
    /** Deja programada la alarma del próximo cambio (o la borra si no hay horario). */
    static void programar(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent i = new Intent(c, Alarma.class).setAction("com.mimundotienda.pantalla.HORARIO");
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent pi = PendingIntent.getBroadcast(c, 7, i, fl);
        am.cancel(pi);
        long cuando = Prefs.vinculado(c) ? proximoCambio(c) : -1;
        if (cuando < 0) return;
        try {
            boolean exacta = true;
            if (Build.VERSION.SDK_INT >= 31) exacta = am.canScheduleExactAlarms();
            if (Build.VERSION.SDK_INT >= 23) {
                if (exacta) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cuando, pi);
                else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cuando, pi);   // sin permiso: puede atrasarse unos minutos
            } else {
                am.setExact(AlarmManager.RTC_WAKEUP, cuando, pi);
            }
        } catch (SecurityException e) {
            am.set(AlarmManager.RTC_WAKEUP, cuando, pi);
        }
    }
}
