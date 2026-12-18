# REDLINE / 96 · preview-urdibai

Pages verificado en a55498b, fuentes e3d329d, paquete 5cbeed6. Punto de partida anterior a esta anotación, 5cbeed6. Consultar HEAD con git log -1 y cotejarlo con origin/preview-urdibai.

## Estado y próxima acción
- Navegación con siete accesos y diez modos en Jugar. Tienda de 34 donantes con visor, simulación y montaje reversible. Probadas las 75 plazas, compra y restauración en ambos navegadores. Laboratorio en Chromium con WebGL y sin él y en WebKit.
- Primer lote de 28 coches redibujados. Ver docs/, src/profiles, src/sprite.ts y scripts/review-cars.mjs. Pasan compilación, 6020 variantes, comprobaciones PWA y garaje Chromium y WebKit. Dos navegadores contra el servidor local de salas superan cortes, reconexión y revancha. El sondeo remoto de Render devolvió HTTP 502, pendiente repetir.
- Siguiente acción exacta, incorporar los 42 perfiles restantes y validar cada lote con node tests/sprites.mjs y node scripts/review-cars.mjs. Comprobar la prueba offline del duelo tras diagnosticar que cerrar la sesión de automatización restablecía la red. Publicar solo versiones verificadas.

## Condiciones de continuidad
- Solo desarrollo en preview-urdibai. Estable y Gemini intactos. Conservar claves redline96.preview y r96.preview.dyno, import diferido del visor, Render, modo offline y alternativa sin WebGL. Presupuesto adicional de 0 €.
- No se ha recibido el contenido del RAR en el entorno. Pendiente cotejarlo si se monta. Pendientes iPhone, Android y mando físicos y duelo real entre redes. Las pruebas de navegador son emuladas.
- Leer AGENTS.md y el procedimiento en HANDOFF.md, después solo las últimas entradas de PROGRESS.md y ROADMAP.md.
