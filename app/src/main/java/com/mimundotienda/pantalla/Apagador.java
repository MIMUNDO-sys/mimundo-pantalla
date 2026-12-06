package com.mimundotienda.pantalla;

import android.app.admin.DeviceAdminReceiver;

/**
 * Permiso opcional «Apagar la pantalla a la hora programada».
 * Solo usa la función de bloquear/apagar la pantalla (force-lock); no puede borrar ni cambiar nada del equipo.
 */
public class Apagador extends DeviceAdminReceiver { }
