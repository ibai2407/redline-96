# REDLINE / 96 para Android

La aplicación usa Capacitor, los recursos del juego incluidos en el paquete y el origen local seguro https://redline96.localhost. La partida de Android usa su propio espacio de almacenamiento. Para transferirla, exporta desde Ajustes y luego importa el JSON en el destino. Se puede jugar sin red salvo en las salas WebSocket.

## APK de prueba

La rama android-release genera un APK para Android 8 o posterior con controles horizontales y el identificador com.urdibai.redline96.preview. Cada publicación en GitHub Releases incluye el APK y su SHA-256. La firma de pruebas es efímera. Para cambiar de compilación si Android rechaza la firma, guarda primero una copia externa de la partida, desinstala la anterior, instala la nueva e importa la copia.

## Flujo de trabajo

- Usa Node 24, JDK 21, SDK Android 37 (platforms;android-37.0) y Build Tools 37.0.0. Ejecuta npm ci y npm run android:sync desde la raíz. Abre android/ en Android Studio o ejecuta desde android/ el comando ./gradlew :app:assemblePreview :app:bundleRelease.
- El workflow android.yml solo se ejecuta en android-release sobre el repositorio público con runners Linux estándar. Verifica los recursos locales y firma del APK. Adjunta el AAB sin firma a la ejecución durante tres días. Las publicaciones prerelease apuntan al commit de Android y no sustituyen la rama de producción.
- Para incorporar mejoras trae únicamente los cambios de fuente de preview-urdibai a esta rama y conserva la configuración nativa, el alias de app.ts y las claves de guardado de Android. No publiques dist/ de Android en Pages.

## Preparación para Google Play

El identificador de producción es com.urdibai.redline96. Confirma su disponibilidad antes de reservarlo. El AAB de integración continua es una comprobación sin firma. Para crear el AAB de subida, configura fuera de Git ANDROID_KEYSTORE_PATH, ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD, ANDROID_VERSION_CODE creciente y ANDROID_VERSION_NAME. Ejecuta ./gradlew :app:bundleRelease y verifica la firma con jarsigner -verify desde el JDK. Conserva una copia segura de la clave de subida. La ruta de salida es android/app/build/outputs/bundle/release/app-release.aab.

Antes de publicar revisa en dispositivos reales las áreas seguras, los controles, el audio, las interrupciones y el rendimiento. Prepara la ficha en español, capturas, icono, clasificación de contenido, política de privacidad y declaración de seguridad de datos. Revisa las licencias y el tratamiento del tráfico de las salas. No hay publicación automática en la tienda ni alta de cuenta de pago.
