# Entrega de REDLINE / 96
Leer primero NEXT_SESSION.md. Para el identificador de esta revisión ejecutar git log -1 --format=%H -- HANDOFF.md.

Pages verificado en 863d15d, fuentes f63f57e, paquete baebf73.

## Estado y próxima acción
- Web en preview-urdibai. La demo pública está en https://ibai2407.github.io/redline-96/preview/. Se han cotejado 25 recursos y worker, sin modificar la producción ni Gemini.
- Revisados 70 perfiles y comprobadas 6020 variantes. Dimensiones a escala aproximada y referencias en docs/. Nuevos interiores con apertura móvil en Compact, M3 E36, 325i E30 y M3 E30. Usar node scripts/review-cars.mjs --doors compact m3e36 e30 m3e30 y BROWSER=webkit para la segunda vista.
- Garaje con siete accesos y diez modalidades configurables. Corregidas tarjetas y áreas táctiles en seis tamaños. Taller con 34 donantes, probador 3D, simulación y lectura táctil de CV y Nm. Corregidos el 1JZ biturbo, el G40 y los kits. Almacén de 75 motores, montaje reversible en la última plaza, importación de 75 y rechazo seguro de 76.
- Chromium y WebKit, PWA, guardado, migración, reversión de actualización, banco y garaje comprobados. Render gratuito b65be53, orígenes Pages y redline96.localhost. HTTP 200 y duelo de dos navegadores con reconexión antes y durante la manga. El error 502 anterior se resolvió tras desplegar, sin causa demostrada. Puede dormir en inactividad.
- android-release separado, [APK 0.96.3](https://github.com/ibai2407/redline-96/releases/download/android-preview-3-1/REDLINE-96.apk) en cc35025, Actions 50478660792. Descarga, SHA, firma y contenido de APK y AAB cotejados con la compilación. Firma temporal, exportar la partida antes de desinstalar. AAB de prueba sin firma. Ver ANDROID.md en esa rama.
- Android 15 emulado con el APK 0.96.3, ejecución 50479272455 superada. Sin red, toques, Drag, botón Atrás, taller, encendido, despiece y reinicio. Chrome registró un mensaje interno de variaciones. Ficha en español con gráfico y siete capturas preparada en android-release 9e68bde. Sin publicar en Play.
- Siguiente acción exacta, revisar las referencias en docs/BMW.md para diseñar las butacas de las berlinas E36 y variantes E46 y afinar llantas. Lámina base revisada, regenerar tras editar con node scripts/review-cars.mjs --doors 325i 328i 330i m3e46. Probar todos los perfiles y desplegar solo al superar las comprobaciones.

## Publicación comprobable
1. Con el árbol de preview-urdibai limpio, ejecutar npm ci, npm run build:preview, node scripts/verify-preview.mjs dist y node tests/preview-package.mjs dist. Probar los recorridos modificados en Chromium y WebKit, con URL apuntando a la subruta /preview/ que sirve dist/. En Windows mantener los bytes del paquete.
2. Actualizar los archivos de progreso, hacer commit, subir a preview-urdibai y cotejar git ls-remote. Luego node scripts/stage-preview.mjs dist . local, npm run verify:preview, git add preview y node scripts/verify-preview.mjs preview --index. Crear y subir el commit de paquete a preview-urdibai y comprobar SHA.
3. Crear un worktree limpio separado con git worktree add --detach RUTA origin/main. Desde la rama de desarrollo ejecutar node scripts/stage-preview.mjs preview RUTA origin/preview-urdibai. En RUTA preparar exclusivamente preview/, revisar diff e integridad del índice y subir ese commit a main. Si hay avances remotos detener la publicación y cotejarlos. No usar force push.
4. Verificar los bytes publicados con node scripts/check-pages.mjs tras propagación. Registrar fuente, paquete y publicación. Revisar la consola del navegador, la persistencia y el modo sin red. No confundir la descarga de la raíz con la demo.
