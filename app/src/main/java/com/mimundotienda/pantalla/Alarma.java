package com.mimundotienda.pantalla;

import android.app.admin.DevicePolicyManager;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.PowerManager;

/**
 * Suena a la hora de prender o apagar según el horario.
 *  - Hora de prender: despierta el equipo y abre la pantalla de la tienda.
 *  - Hora de apagar: le avisa a la pantalla (si está abierta) y, si el dueño dio el permiso, apaga la pantalla del todo.
 */
public class Alarma extends BroadcastReceiver {
    static final String ACCION_HORARIO = "com.mimundotienda.pantalla.APLICAR_HORARIO";

    @Override
    public void onReceive(Context c, Intent i) {
        if (!Prefs.vinculado(c)) return;
        Horario.programar(c);   // deja lista la próxima
        if (Horario.enDescanso(c)) {
            c.sendBroadcast(new Intent(ACCION_HORARIO).setPackage(c.getPackageName()));
            apagarPantalla(c);
        } else {
            despertar(c);
            AlPrender.abrir(c);
        }
    }

    /** Prende la pantalla del equipo (aunque esté en reposo) por unos segundos, hasta que abre la app. */
    @SuppressWarnings("deprecation")
    static void despertar(Context c) {
        try {
            PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
            PowerManager.WakeLock wl = pm.newWakeLock(PowerManager.SCREEN_BRIGHT_WAKE_LOCK
                    | PowerManager.ACQUIRE_CAUSES_WAKEUP | PowerManager.ON_AFTER_RELEASE, "mimundo:encender");
            wl.acquire(20000);
        } catch (Exception ignored) { }
    }

    /** Apaga la pantalla ya mismo si el dueño activó «Apagar del todo» (permiso de administrador del equipo). */
    static boolean apagarPantalla(Context c) {
        try {
            DevicePolicyManager dpm = (DevicePolicyManager) c.getSystemService(Context.DEVICE_POLICY_SERVICE);
            if (dpm != null && dpm.isAdminActive(new ComponentName(c, Apagador.class))) {
                dpm.lockNow();
                return true;
            }
        } catch (Exception ignored) { }
        return false;
    }
}
