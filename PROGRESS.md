# Estado de REDLINE / 96

## Punto de recuperación del 13 de diciembre de 2026

La última versión pública verificada es 1034c8f. La rama de desarrollo recupera el trabajo local tras la interrupción. Contiene los primeros perfiles, simulación de comparativas, geometría y renderizador de motor, y el módulo de dos jugadores. Todavía no debe desplegarse. Faltan la escena engine3d y los estilos de tuning. Faltan integrar perfiles y versus, ejecutar pruebas y comprobar la web pública. No sobrescribir las claves de guardado de la versión anterior.

## Reanudación · aplicación instalable
Se ha conservado la instantánea de desarrollo, incluidos los cambios locales de perfiles, visor, preparación, guardado y duelos. Están conectados el visor 3D y el menú 1 contra 1. En curso, manifiesto, arranque, caché, prueba de actualización, validación de campaña, red y perfiles. Mantener el despliegue anterior hasta comprobar la compilación estática.

## Comprobación de la aplicación
El manifiesto pasa la comprobación de instalación de Chromium en un perfil persistente aislado. Se ha probado la recarga sin red con una pieza comprada. Integrados Ajustes → Instalar y jugar sin conexión, detección del dispositivo, áreas seguras, estado del paquete y comprobación de versiones. Continúan las pruebas de actualización incompleta, telemetría y dispositivos táctiles. El sitio público sigue en la versión anterior.

## 14 de diciembre · Unificación tras las dos sesiones
- Comparadas las cinco ramas de GitHub. La raíz estable de main c1dd1d1 se conserva. Único destino de demostración en Pages, preview/. La rama gh-pages corresponde a la descarga anterior.
- Integradas las correcciones de fuentes de Safari y ResizeObserver de preview-urdibai b6d741f, cliente WebSocket, servidor de online-websocket b65be53, cambios locales recuperados de perfiles, vinilos, campaña y carreras. Servidor de Render sin cambios de configuración. Respuesta pública de salud correcta, protocolo 1. Prueba del hub superada.
- Próximo bloque de trabajo, pruebas de partida y duelo real, servicio de desgaste e inventario, pruebas táctiles y publicación aislada.
