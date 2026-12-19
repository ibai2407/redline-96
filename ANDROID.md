# REDLINE / 96 para Android

La aplicación usa Capacitor, los recursos del juego incluidos en el paquete y el origen local seguro https://redline96.localhost. La partida de Android usa su propio espacio de almacenamiento. Para transferirla, exporta desde Ajustes y luego importa el JSON en el destino. Se puede jugar sin red salvo en las salas WebSocket.

## APK de prueba

[Descargar Android 0.96.3](https://github.com/ibai2407/redline-96/releases/download/android-preview-3-1/REDLINE-96.apk) · [SHA-256](https://github.com/ibai2407/redline-96/releases/download/android-preview-3-1/REDLINE-96.apk.sha256) · [Compilación 50478660792](https://github.com/ibai2407/redline-96/actions/runs/50478660792)

La rama android-release genera un APK para Android 8 o posterior con controles horizontales y el identificador com.urdibai.redline96.preview. Cada publicación en GitHub Releases incluye el APK y su SHA-256. La firma de pruebas es efímera. Para cambiar de compilación si Android rechaza la firma, guarda primero una copia externa de la partida, desinstala la anterior, instala la nueva e importa la copia.

## Flujo de trabajo

- Usa Node 24, JDK 21, SDK Android 37 (platforms;android-37.0) y Build Tools 37.0.0. Ejecuta npm ci y npm run android:sync desde la raíz. Abre android/ en Android Studio o ejecuta desde android/ el comando ./gradlew :app:assemblePreview :app:bundleRelease.
- El workflow android.yml solo se ejecuta en android-release sobre el repositorio público con runners Linux estándar. Verifica los recursos locales y firma del APK. Adjunta el AAB sin firma a la ejecución durante tres días. Las publicaciones prerelease apuntan al commit de Android y no sustituyen la rama de producción.
- Para incorporar mejoras trae únicamente los cambios de fuente de preview-urdibai a esta rama y conserva la configuración nativa, el alias de app.ts y las claves de guardado de Android. No publiques dist/ de Android en Pages.

## Preparación para Google Play

El identificador de producción es com.urdibai.redline96. Confirma su disponibilidad antes de reservarlo. El AAB de integración continua es una comprobación sin firma. Para crear el AAB de subida, configura fuera de Git ANDROID_KEYSTORE_PATH, ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD, ANDROID_VERSION_CODE creciente y ANDROID_VERSION_NAME. Ejecuta ./gradlew :app:bundleRelease y verifica la firma con jarsigner -verify desde el JDK. Conserva una copia segura de la clave de subida. La ruta de salida es android/app/build/outputs/bundle/release/app-release.aab.

Antes de publicar revisa en dispositivos reales las áreas seguras, los controles, el audio, las interrupciones y el rendimiento. Lee GOOGLE_PLAY.md, revisa los materiales y completa la clasificación de contenido, la política de privacidad y la declaración de seguridad de datos. Revisa las licencias y el tratamiento del tráfico de las salas. No hay publicación automática en la tienda ni alta de cuenta de pago.

## Comprobaciones y material de tienda

La ficha española de borrador vive en fastlane/metadata/android/es-ES. Contiene textos, icono y gráfico promocional de 1024 × 500. Ejecuta node scripts/play-feature.mjs para generar otra portada con el E30 del juego. Comprueba los textos y las capturas en la consola de Play antes de enviar nada. Pendientes las declaraciones de datos y la revisión legal y de contenido.

El test cruzado usa el código de la web pública como anfitrión y el paquete local de Android como invitado, en navegadores distintos. Después de npm run android:sync ejecuta lo siguiente con Playwright instalado.

```sh
URL=https://ibai2407.github.io/redline-96/preview/ ANDROID_GUEST=1 BROWSER=webkit GUEST_BROWSER=chromium MOBILE=1 node tests/duels.mjs online
```

La ruta HTTPS del WebView se simula para servir los ficheros locales. La conexión de salas WebSocket y la web del anfitrión son reales. La comprobación de la aplicación instalada se realiza por separado.

Comprueba el arranque offline, las compras y la vista de motor con node tests/android-web.mjs y node tests/android-web.mjs webkit. Para interrumpir al invitado en la sala y durante la manga, añade DROP=1 y DROP_DURING_RACE=1 al comando anterior.

## Prueba de instalación

Para probar otra versión publicada actualiza tests/android-release.txt con su etiqueta de GitHub Releases. El flujo android-device.yml se ejecuta en android-release al cambiar esa etiqueta, el propio flujo o tests/android-device.py. Usa un emulador Android 15 limpio y el archivo APK público. Comprueba SHA-256, instalación, modo avión, orientación, navegación por toques, botón Atrás del sistema y arranque tras cerrar el proceso. Guarda capturas y diagnóstico durante tres días. Revisa las capturas antes de seleccionar material para Play.

## Comprobación de 0.96.3

[Prueba de instalación en Actions](https://github.com/ibai2407/redline-96/actions/runs/50479272455). El emulador Android 15 instaló la descarga pública y en modo avión probó garaje, Jugar, Drag, botón Atrás, taller, catálogo, encendido, despiece y reinicio. El archivo device.log mostró un mensaje interno de Chromium sobre la semilla de variaciones. No se registraron excepciones fatales ni errores de la consola de Capacitor. El APK superó por separado la verificación de firma con apksigner.

Las siete capturas de 1920 × 1080 de fastlane/metadata/android/es-ES/images/phoneScreenshots proceden de esta ejecución. Se guardó la imagen RGB sin el canal alfa opaco. La revisión de formato se puede repetir con `node scripts/check-play-metadata.mjs`.
