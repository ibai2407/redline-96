# Entrega de REDLINE / 96
Leer primero NEXT_SESSION.md. Para el identificador de esta revisión ejecutar git log -1 --format=%H -- HANDOFF.md.

Pages verificado en a55498b, fuentes e3d329d, paquete 5cbeed6.

## Estado y próxima acción
- Navegación con siete accesos y diez modos en Jugar. Tienda de 34 donantes con visor, simulación y montaje reversible. Probadas las 75 plazas, compra y restauración en ambos navegadores. Laboratorio en Chromium con WebGL y sin él y en WebKit.
- Primer lote de 28 coches redibujados. Ver docs/, src/profiles, src/sprite.ts y scripts/review-cars.mjs. Pasan compilación, 6020 variantes, comprobaciones PWA y garaje Chromium y WebKit. Dos navegadores contra el servidor local de salas superan cortes, reconexión y revancha. El sondeo remoto de Render devolvió HTTP 502, pendiente repetir.
- Siguiente acción exacta, incorporar los 42 perfiles restantes y validar cada lote con node tests/sprites.mjs y node scripts/review-cars.mjs. Comprobar la prueba offline del duelo tras diagnosticar que cerrar la sesión de automatización restablecía la red. Publicar solo versiones verificadas.

## Publicación comprobable
1. Con el árbol de preview-urdibai limpio, ejecutar npm ci, npm run build:preview, node scripts/verify-preview.mjs dist y node tests/preview-package.mjs dist. Probar los recorridos modificados en Chromium y WebKit, con URL apuntando a la subruta /preview/ que sirve dist/. En Windows mantener los bytes del paquete.
2. Actualizar los archivos de progreso, hacer commit, subir a preview-urdibai y cotejar git ls-remote. Luego node scripts/stage-preview.mjs dist . local, npm run verify:preview, git add preview y node scripts/verify-preview.mjs preview --index. Crear y subir el commit de paquete a preview-urdibai y comprobar SHA.
3. Crear un worktree limpio separado con git worktree add --detach RUTA origin/main. Desde la rama de desarrollo ejecutar node scripts/stage-preview.mjs preview RUTA origin/preview-urdibai. En RUTA preparar exclusivamente preview/, revisar diff e integridad del índice y subir ese commit a main. Si hay avances remotos detener la publicación y cotejarlos. No usar force push.
4. Verificar los bytes publicados con node scripts/check-pages.mjs tras propagación. Registrar fuente, paquete y publicación. Revisar la consola del navegador, la persistencia y el modo sin red. No confundir la descarga de la raíz con la demo.
