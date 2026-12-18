# Entrega de REDLINE / 96
Leer primero NEXT_SESSION.md. Para el identificador de esta revisión ejecutar git log -1 --format=%H -- HANDOFF.md.

Pages verificado en 8e2baa9, fuentes 5ebb270, paquete e88ffa3.

## Estado y próxima acción
- Navegación 5ebb270 verificada. Garaje con siete accesos y diez modos en Jugar. Pasan Chromium y WebKit en carrera, entrenamiento, contrarreloj y accesos al mundo. Actualización, conservación del guardado de preview, paquete offline y 25 recursos verificados.
- Integrada la tienda completa de 34 donantes, montaje reversible y prueba 3D con simulación. Ver src/stock.ts, swap*.ts, engine3d.ts y engineModel.ts. Pasan modelos, tienda y persistencia hasta la plaza 75 en ambos navegadores, laboratorio WebKit y Chromium sin WebGL. El potencial y las velocidades son estimaciones, las miniaturas son interpretaciones.
- Siguiente acción exacta, publicar el paquete de swaps verificado. Después integrar perfiles BMW, Opel, Golf, Civic, Supra y Skyline con documentación y capturas. Revisión individual de los demás coches pendiente.

## Publicación comprobable
1. Con el árbol de preview-urdibai limpio, ejecutar npm ci, npm run build:preview, node scripts/verify-preview.mjs dist y node tests/preview-package.mjs dist. Probar los recorridos modificados en Chromium y WebKit, con URL apuntando a la subruta /preview/ que sirve dist/. En Windows mantener los bytes del paquete.
2. Actualizar los archivos de progreso, hacer commit, subir a preview-urdibai y cotejar git ls-remote. Luego node scripts/stage-preview.mjs dist . local, npm run verify:preview, git add preview y node scripts/verify-preview.mjs preview --index. Crear y subir el commit de paquete a preview-urdibai y comprobar SHA.
3. Crear un worktree limpio separado con git worktree add --detach RUTA origin/main. Desde la rama de desarrollo ejecutar node scripts/stage-preview.mjs preview RUTA origin/preview-urdibai. En RUTA preparar exclusivamente preview/, revisar diff e integridad del índice y subir ese commit a main. Si hay avances remotos detener la publicación y cotejarlos. No usar force push.
4. Verificar los bytes publicados con node scripts/check-pages.mjs tras propagación. Registrar fuente, paquete y publicación. Revisar la consola del navegador, la persistencia y el modo sin red. No confundir la descarga de la raíz con la demo.
