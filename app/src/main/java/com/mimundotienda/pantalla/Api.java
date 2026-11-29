package com.mimundotienda.pantalla;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/** Habla con el servidor de Mi mundo (Cloudflare «mimundo-api», que pasa las funciones a Apps Script). */
final class Api {
    static final String RPC = "https://mimundo-api.mimundo-154.workers.dev/rpc";

    private Api() { }

    /** Llama a una función del sistema y devuelve su resultado (o lanza un error con el mensaje del servidor). */
    static JSONObject llamar(String funcion, Object... args) throws Exception {
        JSONObject cuerpo = new JSONObject();
        cuerpo.put("__rpc", 1);
        cuerpo.put("fn", funcion);
        JSONArray a = new JSONArray();
        for (Object o : args) a.put(o == null ? JSONObject.NULL : o);
        cuerpo.put("args", a);

        HttpURLConnection c = (HttpURLConnection) new URL(RPC).openConnection();
        try {
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            c.setRequestMethod("POST");
            c.setDoOutput(true);
            c.setRequestProperty("Content-Type", "text/plain;charset=utf-8");
            byte[] datos = cuerpo.toString().getBytes(StandardCharsets.UTF_8);
            try (OutputStream os = c.getOutputStream()) { os.write(datos); }
            int codigo = c.getResponseCode();
            InputStream is = codigo >= 400 ? c.getErrorStream() : c.getInputStream();
            String txt = leer(is);
            JSONObject j = new JSONObject(txt);
            if (j.optInt("ok", 0) == 1) {
                Object r = j.opt("r");
                return r instanceof JSONObject ? (JSONObject) r : new JSONObject();
            }
            throw new Exception(j.optString("e", "Error del servidor (" + codigo + ")"));
        } finally {
            c.disconnect();
        }
    }

    private static String leer(InputStream is) throws Exception {
        if (is == null) return "{}";
        try (InputStream in = is) {
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
            return new String(b.toByteArray(), StandardCharsets.UTF_8);
        }
    }
}
