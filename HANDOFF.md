# Entrega de REDLINE / 96
Leer primero NEXT_SESSION.md. Para el identificador de esta revisión ejecutar git log -1 --format=%H -- HANDOFF.md.

Pages verificado en b717f1f, fuentes 89bbc9c, paquete e74c36a.

## Estado y próxima acción
- Web en preview-urdibai. Demo publicada y verificada en /preview/. El paquete anterior al nuevo trabajo se identifica arriba. No tocar la raíz ni Gemini.
- Revisados 70 perfiles y comprobadas 6020 variantes. Dimensiones a escala aproximada y referencias en docs/. Garaje de siete accesos y diez modalidades con configuración. Taller con 34 donantes, simulación y despiece 3D. Almacén de 75, montaje reversible en la última plaza, importación de 75 y rechazo seguro de 76. Pruebas en Chromium y WebKit.
- Último bloque verificado en Pages, dos turbos del 1JZ de 363 Nm, G-Lader, kits, filtros, contador de plazas e iconos. SHA de 25 recursos y worker, compilación Actions y Pages correctos.
- Render gratuito con b65be53, orígenes Pages y redline96.localhost. HTTP 200 y duelo de dos navegadores con reconexión antes y durante la manga. El error 502 anterior se resolvió tras desplegar, sin causa demostrada. Puede dormir en inactividad.
- android-release separado. APK 0.96.2 en 0b58ff4 con firma temporal, exportar la partida antes de desinstalar. AAB de prueba sin firma. Ver ANDROID.md de esa rama.
- Completados gráfico interactivo de potencia y par y ajustes de las tarjetas de Jugar y botones táctiles. Tests en Chromium y WebKit.
- Interiores específicos de Compact, M3 E36, 325i E30 y M3 E30 en src/profiles/bmw.ts. Comprobadas cinco aperturas y 6020 variantes completas.
- Siguiente paso, publicar el conjunto, portar cambios de fuente a android-release y verificar el APK con android-device.yml. Luego interiores de berlinas E36 y E46 y llantas de origen.

## Publicación comprobable
1. Con el árbol de preview-urdibai limpio, ejecutar npm ci, npm run build:preview, node scripts/verify-preview.mjs dist y node tests/preview-package.mjs dist. Probar los recorridos modificados en Chromium y WebKit, con URL apuntando a la subruta /preview/ que sirve dist/. En Windows mantener los bytes del paquete.
2. Actualizar los archivos de progreso, hacer commit, subir a preview-urdibai y cotejar git ls-remote. Luego node scripts/stage-preview.mjs dist . local, npm run verify:preview, git add preview y node scripts/verify-preview.mjs preview --index. Crear y subir el commit de paquete a preview-urdibai y comprobar SHA.
3. Crear un worktree limpio separado con git worktree add --detach RUTA origin/main. Desde la rama de desarrollo ejecutar node scripts/stage-preview.mjs preview RUTA origin/preview-urdibai. En RUTA preparar exclusivamente preview/, revisar diff e integridad del índice y subir ese commit a main. Si hay avances remotos detener la publicación y cotejarlos. No usar force push.
4. Verificar los bytes publicados con node scripts/check-pages.mjs tras propagación. Registrar fuente, paquete y publicación. Revisar la consola del navegador, la persistencia y el modo sin red. No confundir la descarga de la raíz con la demo.
