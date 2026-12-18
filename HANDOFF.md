# Entrega de REDLINE / 96
Leer primero NEXT_SESSION.md. Para el identificador de esta revisión ejecutar git log -1 --format=%H -- HANDOFF.md.

Pages verificado en 1963dd5, fuentes 38f7bd2, paquete 5089e41.

## Estado y próxima acción
- Navegación con siete accesos y diez modos. Tienda 3D de 34 donantes, simulación y montaje reversible. Pruebas de almacén en Chromium y WebKit pasan compra 75, persistencia y rechazo de la 76 sin cambios.
- Los 70 coches tienen revisión de perfil, docs/ y capturas. Pasan 6020 variantes, taller, garaje, PWA, compilación y módulos. Revisar siempre láminas de serie, mismo color y aperturas al editar src/profiles y src/sprite.ts. Medidas y llantas son aproximaciones a escala.
- Servidor Render gratuito redline96-online activo, código b65be53 sin cambios. Tras los HTTP 502 volvió a responder con un despliegue correcto. No hay evidencia suficiente para fijar la causa del fallo previo. Duelo desde Pages con Chromium y WebKit, reconexión antes y durante carrera, revancha y tiempos idénticos. Añadido origen Android a Render y recuperación del primer intento bloqueado en src/network.ts.
- Paquete 5089e41 comprobado en Pages, 25 recursos y worker. Segundo duelo Chromium y WebKit desde esa demo tras habilitar Android, con corte de red, revancha y tiempos idénticos. Render gratuito funciona con la rama online-websocket y los dos orígenes permitidos. No se modificó esa rama.
- Demo probada directamente en Pages en ambos navegadores. Con 75 motores se puede intercambiar el de la plaza 75 sin perder piezas ni desgaste. Importar 76 falla de forma segura, importar 75 funciona. Pruebas en tests/stock.mjs. Último /health HTTP 200. No aparecen errores de nivel error o fatal en Render entre las 18:00 y 23:30 UTC.
- Android separado en android-release. [APK 0.96.2](https://github.com/ibai2407/redline-96/releases/download/android-preview-2-1/REDLINE-96.apk) en 0b58ff4. Firma de pruebas temporal, exportar la partida antes de desinstalar. AAB sin firma, ficha española inicial. Comprobados SHA, recursos y duelo con Pages frente al paquete Android servido en navegador. Ver ANDROID.md en la rama nativa.
- Taller actualizado con contador, filtros y sistema común de sobrealimentación. El 1JZ de 363 Nm tiene dos turbos. Kits y G-Lader probados. Pasan PWA, catálogo en Chromium y WebKit, modelo, WebGL y alternativa software.
- Siguiente acción exacta, publicar este cambio de taller con el procedimiento de HANDOFF.md, portar los cambios de fuente a android-release y verificar el APK.

## Publicación comprobable
1. Con el árbol de preview-urdibai limpio, ejecutar npm ci, npm run build:preview, node scripts/verify-preview.mjs dist y node tests/preview-package.mjs dist. Probar los recorridos modificados en Chromium y WebKit, con URL apuntando a la subruta /preview/ que sirve dist/. En Windows mantener los bytes del paquete.
2. Actualizar los archivos de progreso, hacer commit, subir a preview-urdibai y cotejar git ls-remote. Luego node scripts/stage-preview.mjs dist . local, npm run verify:preview, git add preview y node scripts/verify-preview.mjs preview --index. Crear y subir el commit de paquete a preview-urdibai y comprobar SHA.
3. Crear un worktree limpio separado con git worktree add --detach RUTA origin/main. Desde la rama de desarrollo ejecutar node scripts/stage-preview.mjs preview RUTA origin/preview-urdibai. En RUTA preparar exclusivamente preview/, revisar diff e integridad del índice y subir ese commit a main. Si hay avances remotos detener la publicación y cotejarlos. No usar force push.
4. Verificar los bytes publicados con node scripts/check-pages.mjs tras propagación. Registrar fuente, paquete y publicación. Revisar la consola del navegador, la persistencia y el modo sin red. No confundir la descarga de la raíz con la demo.
