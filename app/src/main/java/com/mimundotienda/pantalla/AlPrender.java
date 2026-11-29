package com.mimundotienda.pantalla;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Cuando el equipo termina de encender: abre la pantalla de la tienda (si el dueño lo dejó activado). */
public class AlPrender extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        if (!Prefs.vinculado(c)) return;
        Vigia.arrancarSiCorresponde(c);
        if (Prefs.inicioAutomatico(c)) abrir(c);
    }

    static void abrir(Context c) {
        try {
            Intent a = new Intent(c, MainActivity.class);
            a.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
            c.startActivity(a);
        } catch (Exception ignored) {
            // Android 10+ sin el permiso «Mostrar sobre otras apps»: no deja abrirla sola.
        }
    }
}
