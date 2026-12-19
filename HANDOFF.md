# Android · REDLINE / 96

Rama android-release. Base web f63f57e de preview-urdibai. El paquete web baebf73 se mantiene aparte en Pages. Lee ANDROID.md para compilar. Comprueba git log -1 y git status antes de continuar.

- Último APK verificado en compilación, 0.96.3 desde cc35025. [Descargar](https://github.com/ibai2407/redline-96/releases/download/android-preview-3-1/REDLINE-96.apk). [Actions](https://github.com/ibai2407/redline-96/actions/runs/50478660792). El AAB de producción sin firma se conserva tres días por ejecución.
- Firmado para pruebas, Android 8 o posterior. Antes de cambiar la firma exportar la partida y conservar el JSON fuera de la aplicación. La producción usa un identificador distinto. No guardar claves en el repositorio.
- Capacitor y controles nativos, orientación horizontal, guardado aislado, recursos locales sin servicio de caché web, conexión al servidor de Render desde redline96.localhost. La web y Android comparten 70 modelos, 6020 variantes, 34 donantes y almacén de 75 motores.
- Verificados la descarga de GitHub, SHA-256, firma APK, coincidencia de recursos de APK y AAB con dist, arranque sin red, guardado, ajustes y visor en Chromium y WebKit. Duelo real de Pages contra el paquete web de Android servido en navegador con reconexión en sala y carrera.
- Instalación y uso sin conexión verificados en emulador Android 15, Actions 50479272455 desde e02fa98. Garaje, Jugar, Drag, Atrás, taller, encendido y despiece del M43 y reinicio. Chromium registró un aviso interno de variaciones. Sin fallos fatales de Android ni de consola de Capacitor.
- Ficha española con icono, gráfico y siete capturas en fastlane/metadata/android/es-ES. Revisar GOOGLE_PLAY.md. Sin publicación en la tienda.
- Próximo paso, probar en Android físico la exportación, reinstalación e importación de partida, envío de fotos, sonido al volver de suspensión, rendimiento y duelos entre redes distintas. Para sincronizar otra entrega, comparar con f63f57e y conservar los adaptadores nativos de src/main.ts, src/app.ts y src/androidApp.ts. Ejecutar node scripts/check-play-metadata.mjs tras renovar capturas.

Archivos de entrada en capacitor.config.ts, src/androidApp.ts, vite.config.ts y android/app. Los flujos están en .github/workflows/android*.yml. Usa git log -1 --format=%H -- HANDOFF.md para el commit de esta nota. Nunca copies dist de Android a Pages.
