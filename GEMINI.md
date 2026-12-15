# REDLINE / 96 — Gemini

Esta rama conserva los ocho commits originales de Gemini y el paquete experimental local. La demo está en `preview/` (no abrir `index.html` desde `file://`).

Para probar la compilación incluida, desde la raíz de la rama:

```sh
python -m http.server 8765
```

Abrir http://localhost:8765/preview/ en el navegador. Los guardados usan el espacio de nombres experimental. Para reconstruir el juego, usar la versión de Node compatible con el proyecto y `npm ci`, `npm run build:preview`. La compilación revisada procede del paquete de Gemini; no se ha recompilado en Linux por falta de bindings nativos y red.

Verificar los bytes de la demo y el comportamiento simulado del worker:

```sh
node scripts/verify-preview.mjs preview HEAD
node tests/preview-package.mjs
```

El archivo `.gitattributes` desactiva la conversión de saltos de línea para la demo: un cambio CRLF/LF invalidaba el SHA-256 del manifiesto. El nuevo worker usa los bytes almacenados en Git.

El servidor Render existente no se ha modificado ni desplegado de nuevo. Los cambios de servidor de Gemini se conservan en `online-server/` y deberán revisarse antes de desplegarlos.

GitHub Pages no publica automáticamente una rama nueva si la fuente de publicación sigue siendo `main`. Mantener la versión estable y su demo original intactas; una publicación aparte puede copiar exclusivamente el contenido experimental a una subruta nueva.
