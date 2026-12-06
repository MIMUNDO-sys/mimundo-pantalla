# Mi mundo Pantalla — app para televisores

App para Android TV, Google TV, TV Box, tablets y celulares. Muestra a pantalla completa la **📺 Pantalla** de una tienda de www.mimundotienda.com.

## Cómo la usa el dueño de la tienda
1. Instala la app en el televisor y la abre. Aparece un **código QR** y un código de 6 letras.
2. Escanea el QR con el celular, entra con su usuario de dueño y toca **✅ Vincular**. Puede ponerle un nombre, por ejemplo "TV caja 1".
3. En unos segundos el televisor empieza a mostrar la pantalla de **su** tienda. No hace falta escribir ningún link.
4. En **Panel › 📺 Pantalla › Mis televisores** ve todos sus televisores y puede renombrarlos o desvincularlos.

## Ajustes en el televisor
Se abren con el botón **Atrás** o **Menú**, o manteniendo apretado **OK**.
- **Abrirse sola al prender el equipo** (activado de fábrica).
- **Volver a abrirse al salir del reposo** (activado de fábrica).
- **Usar como pantalla de inicio (modo cartel)**: el televisor arranca siempre en la pantalla de la tienda.
- **Elegir como protector de pantalla**: cuando el equipo queda quieto, muestra la pantalla de la tienda.
- **Horario**: muestra el horario de encendido y apagado configurado en el panel, y permite activar **Apagar del todo** (permiso de administrador solo para apagar la pantalla).
- **Desvincular este televisor** o **Salir**.

## Horario de encendido y apagado
Se configura en **Panel › 📺 Pantalla › Mis televisores** y el televisor lo recibe solo (lo revisa cada minuto).
- A la hora de apagar: deja de reproducir, queda en negro y el equipo se apaga con su tiempo de reposo. Con **Apagar del todo** activado, se apaga enseguida.
- A la hora de prender: el equipo se despierta y abre la pantalla de la tienda. Si el TV Box está conectado por HDMI y el televisor tiene **HDMI-CEC** activado (Anynet+, Bravia Sync, SimpLink…), el televisor también se apaga y se prende con él.
- Fuera de horario, **OK** en el control (o tocar la pantalla) la prende a mano hasta el próximo cambio, como mucho 2 horas.

> En Android 10 o más nuevo, para que se abra sola hay que activar **"Mostrar sobre otras apps"**. La app lo pide sola.
> Google TV no deja elegir protectores ni pantallas de inicio de otras apps desde el menú. Ahí conviene dejar activado "Volver a abrirse al salir del reposo", o usar este comando por ADB:
> `adb shell settings put secure screensaver_components com.mimundotienda.pantalla/.Protector`

## Cómo compilarla (Android Studio)
1. Instalá **Android Studio** (gratis): https://developer.android.com/studio
2. **File › Open** y elegí esta carpeta (`mimundo-pantalla`). La primera vez descarga lo que falta, y tarda unos minutos.
3. Para probar: conectá el TV Box o el celular por USB o Wi-Fi con la depuración activada y tocá ▶ **Run**.
4. Para generar el instalador: **Build › Generate Signed App Bundle / APK**.
   - **APK**: para instalar directo o descargar desde tu sistema.
   - **Android App Bundle (.aab)**: para subir a **Play Store**.
   - La primera vez te pide crear una **llave de firma (.jks)**. **Guardala bien junto con su contraseña**: sin ella no se pueden publicar actualizaciones.

## Publicar en Play Store
1. Creá la cuenta de desarrollador en https://play.google.com/console (pago único de USD 25).
2. **Crear app** con el nombre "Mi mundo Pantalla", tipo App, gratis.
3. Subí el `.aab` en **Producción** (o primero en **Prueba interna**).
4. Completá la ficha: descripción, ícono de 512×512, capturas de pantalla, **banner de TV de 1280×720**, **política de privacidad** (podés usar la página de bases y condiciones de tu sitio), clasificación de contenido y "Seguridad de los datos" (la app no junta datos personales; solo guarda el vínculo con la tienda).
5. En **Configuración avanzada › Factores de forma** agregá **Android TV**. Google revisa las apps de TV aparte.
6. Declaraciones que te va a pedir:
   - **Servicio en primer plano (uso especial)**: "Vuelve a abrir la cartelería digital de la tienda cuando el televisor sale del modo reposo, a pedido del dueño".
   - **Mostrar sobre otras apps**: "Abrir la cartelería de la tienda automáticamente al encender el equipo".

## Técnico
- Paquete: `com.mimundotienda.pantalla`. Java, sin librerías aparte de ZXing (para dibujar el QR).
- Servidor: `https://mimundo-api.mimundo-154.workers.dev/rpc`, que pasa a Apps Script las funciones `tvaPedirCodigo`, `tvaEstado`, `tvaDispositivo`, `tvaVincular`, `tvaLista`, `tvaRenombrar` y `tvaDesvincular` (están en MarketingPantalla.gs).
- `tvaDispositivo` puede devolver `horario: {activo, encender:"HH:MM", apagar:"HH:MM", dias:[0..6]}` (0 = domingo). La app programa una alarma para cada cambio (`Horario.java`, `Alarma.java`).
- El televisor muestra `www.mimundotienda.com/?t=<tienda>&tv=1&app=1`. Cada 30 minutos confirma que sigue vinculado. Cada 6 horas recarga la página, y si se corta internet reintenta solo.

---

# Mi mundo — app de la tienda para el celular (carpeta `tienda/`)

App para celulares y tablets Android con la tienda y el panel de www.mimundotienda.com (`com.mimundotienda.tienda`).

- Abre el panel (`/app`) a pantalla completa, con GPS, cámara, subida de archivos y descargas.
- **Aparece en «Compartir»** de la Galería, WhatsApp y cualquier app como **«Mandar a mi pantalla»**: las fotos y videos compartidos se abren en `/compartir` para agregarlos a la 📺 Pantalla de la tienda (el celular se activa una vez desde Panel › 📺 Pantalla › 📲 Activar este celular).
- Los links de WhatsApp, teléfono, mapas y otros sitios se abren afuera de la app.
- Se descarga desde **www.mimundotienda.com/apk**. Cada vez que se sube un cambio a `main`, GitHub arma `mimundo-tienda.apk` (y `.aab` para Play Store) junto con la app del televisor, firmados con la misma llave.
