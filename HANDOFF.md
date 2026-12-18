# Entrega de REDLINE / 96
Leer primero NEXT_SESSION.md. Para el identificador de esta revisión ejecutar git log -1 --format=%H -- HANDOFF.md.

Pages verificado en 9c211fc, fuentes ec78a48, paquete 4ccffc6.

## Estado y próxima acción
- Navegación con siete accesos y diez modos. Tienda 3D de 34 donantes, simulación y montaje reversible. Pruebas de almacén en Chromium y WebKit pasan compra 75, persistencia y rechazo de la 76 sin cambios.
- Los 70 coches tienen revisión de perfil, docs/ y capturas. Pasan 6020 variantes, taller, garaje, PWA, compilación y módulos. Revisar siempre láminas de serie, mismo color y aperturas al editar src/profiles y src/sprite.ts. Medidas y llantas son aproximaciones a escala.
- Servidor Render gratuito redline96-online activo, código b65be53 sin cambios. Tras los HTTP 502 volvió a responder con un despliegue correcto. No hay evidencia suficiente para fijar la causa del fallo previo. Duelo desde Pages con Chromium y WebKit, reconexión antes y durante carrera, revancha y tiempos idénticos. Añadido origen Android a Render y recuperación del primer intento bloqueado en src/network.ts.
- Siguiente acción exacta, verificar el paquete de 70 perfiles en Pages y repetir tests/duels.mjs online desde la demo, luego preparar android-release con Capacitor y Actions. No copiar fuentes de Android a preview-urdibai. Pendientes equipos físicos, pruebas térmicas y afinado mecánico por motor.

## Publicación comprobable
1. Con el árbol de preview-urdibai limpio, ejecutar npm ci, npm run build:preview, node scripts/verify-preview.mjs dist y node tests/preview-package.mjs dist. Probar los recorridos modificados en Chromium y WebKit, con URL apuntando a la subruta /preview/ que sirve dist/. En Windows mantener los bytes del paquete.
2. Actualizar los archivos de progreso, hacer commit, subir a preview-urdibai y cotejar git ls-remote. Luego node scripts/stage-preview.mjs dist . local, npm run verify:preview, git add preview y node scripts/verify-preview.mjs preview --index. Crear y subir el commit de paquete a preview-urdibai y comprobar SHA.
3. Crear un worktree limpio separado con git worktree add --detach RUTA origin/main. Desde la rama de desarrollo ejecutar node scripts/stage-preview.mjs preview RUTA origin/preview-urdibai. En RUTA preparar exclusivamente preview/, revisar diff e integridad del índice y subir ese commit a main. Si hay avances remotos detener la publicación y cotejarlos. No usar force push.
4. Verificar los bytes publicados con node scripts/check-pages.mjs tras propagación. Registrar fuente, paquete y publicación. Revisar la consola del navegador, la persistencia y el modo sin red. No confundir la descarga de la raíz con la demo.

## Rama Android
android-release deriva de 38f7bd2. Ver ANDROID.md y .github/workflows/android.yml. Siguiente paso, verificar la compilación, firma, APK en Releases y AAB de la ejecución. Nunca enviar el paquete nativo a Pages.
