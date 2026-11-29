package com.mimundotienda.pantalla;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

/**
 * Servicio liviano que se queda escuchando «se prendió la pantalla».
 * Cuando el televisor sale del modo reposo, vuelve a abrir la pantalla de la tienda.
 */
public class Vigia extends Service {
    private static final String CANAL = "vigia";
    private BroadcastReceiver alEncender;

    static void arrancarSiCorresponde(Context c) {
        if (!Prefs.vinculado(c) || !Prefs.alDespertar(c)) return;
        try {
            Intent i = new Intent(c, Vigia.class);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) c.startForegroundService(i); else c.startService(i);
        } catch (Exception ignored) { }
    }

    static void detener(Context c) {
        try { c.stopService(new Intent(c, Vigia.class)); } catch (Exception ignored) { }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        Notification n = aviso();
        try {
            if (Build.VERSION.SDK_INT >= 34) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
            else startForeground(1, n);
        } catch (Exception e) {
            stopSelf();
            return;
        }
        alEncender = new BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent i) {
                if (Prefs.vinculado(c) && Prefs.alDespertar(c)) AlPrender.abrir(c);
            }
        };
        IntentFilter f = new IntentFilter();
        f.addAction(Intent.ACTION_SCREEN_ON);
        f.addAction(Intent.ACTION_USER_PRESENT);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(alEncender, f, Context.RECEIVER_NOT_EXPORTED);
        else registerReceiver(alEncender, f);
    }

    @Override
    public int onStartCommand(Intent i, int flags, int id) {
        if (!Prefs.vinculado(this) || !Prefs.alDespertar(this)) { stopSelf(); return START_NOT_STICKY; }
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        if (alEncender != null) try { unregisterReceiver(alEncender); } catch (Exception ignored) { }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent i) { return null; }

    private Notification aviso() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        PendingIntent abrir = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class),
                PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0));
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(CANAL, "Pantalla de la tienda", NotificationManager.IMPORTANCE_MIN);
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
            b = new Notification.Builder(this, CANAL);
        } else {
            b = new Notification.Builder(this);
        }
        return b.setSmallIcon(R.drawable.ic_frente)
                .setContentTitle("Mi mundo Pantalla")
                .setContentText("Lista para mostrar la pantalla de tu tienda al encender.")
                .setContentIntent(abrir)
                .setOngoing(true)
                .build();
    }
}
