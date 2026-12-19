# Hoja de ruta de REDLINE / 96

## P0 · Versión instalable y estabilidad
- Validación emulada de instalación, actualización, integridad SHA-256, recuperación de archivos dañados y subruta completada (`tests/update.mjs`, `tests/pwa.mjs`). Pendiente validar en iPhone, Android y PC físicos (gestión de espacio, audio tras bloqueo, gestos, mandos, rotación y coste térmico).
- Validada la recuperación de sala tras corte en carrera en pruebas automatizadas contra el servidor WebSocket (`DROP=1`, `DROP_DURING_RACE=1`, `GUEST_DELAY_MS=60..80`). Pendiente validar en conexiones reales entre operadores independientes.
- Comprobar migración de partidas de Salitre, diagnóstico de fallos y recuperación de copias.
- Conservar la campaña, la economía, el mundo y todas las carreras durante el desarrollo. Revisar rendimiento con cada lote.

## P1 · Taller, conducción y narrativa
- Consolidado el diagnóstico de 18 sistemas, 30 motores donantes en cuadrícula visual y despiece completo 3D en `desarrollo-urdibai`. Sigue abierta la ampliación de perfiles por coche y audio por arquitectura.
- Consolidados 58 perfiles con aperturas, soporte i5 en 3D/audio y capacidad de garaje hasta 70 plazas; sigue abierta la ampliación progresiva hacia 100 vehículos con interior/vinilos.
- Físicas de carga aerodinámica, presión de goma y respuesta de compresor mejoradas; continuar afinando consumo, suspensión en trazado y trazados de circuito/montaña.
- Consolidados 70 vehículos reales (75 plazas de garaje), 34 motores donantes, 50 etapas validadas y servidor WebSocket endurecido; continuar hacia 100+ coches y ampliar trazados de circuito/montaña.
- Probar manualmente en dispositivos físicos iPhone/Android antes de publicar en GitHub Pages (`main/preview/` y posterior paso a estable tras autorización).
- Verificar las 50 etapas y ramificaciones de Urdibai de principio a fin. Ampliar personajes, retratos, llamadas y calendario. Validar los 100 encargos secundarios escritos y la navegación paginada, ampliar secretos y contenido posterior al final.
- Añadir más regiones, navegación, tráfico y actividades. Extender drift, montaña, circuito, frenada, velocidad y campeonatos con reglamentos, trazados, rivales y telemetría.
- Progresión económica del taller propio, almacén de piezas sueltas, negociación y trabajo para clientes. Incorporar vehículos económicos documentados tras las revisiones artísticas.

## P2 · Red
- Validar salas entre operadores y dispositivos. Ampliar el servidor WebSocket actual con validación autoritativa, autenticación y clasificación global. Mantener el modo individual sin dependencias de conexión.
- Planificar clubes, torneos, comercio, reuniones y sincronización de partidas únicamente cuando exista infraestructura fiable. Sin publicidad, pagos ni servicios contratados.

## Urdibai · Demo
- Base integrada y compilada en preview-urdibai. Comprobar la publicación limitada a /preview/, incluidos los módulos 3D.
- Siguiente bloque de navegación horizontal, selección visual y configuración real por modo. Después, catálogo de motores, detalle técnico, revisión de mecánica y carrocerías por modelo.
- Demo de recuperación verificada. Implementados garaje y Jugar con diez modos, cinco configuraciones en recta y acceso a pruebas de Urdibai. Completar la regresión de navegador antes de actualizar la demo.
- Siguiente objetivo, probar tienda con motor interactivo e inventario reversible, revisar perfiles de carrocerías por lotes y comprobar funcionamiento offline tras cada publicación.
- Completados navegación y configurador de carrera. Tienda de 34 donantes, ficha 3D y simulación integradas. Revisar perfiles por modelo y registrar fuentes, después completar validación en equipos reales y entre operadores.
- 28/70 perfiles revisados y documentados. Completar segundo lote japonés y europeo, comprobar anclajes y actualizar fichas que apuntaban a otro coche. Pendiente comprobar la conexión pública del relay desde distintas redes.
- Pasan duelo local sin conexión y reconexión entre navegadores con el servidor local. Pendiente comprobar disponibilidad del relay público.
- Revisión inicial de perfil 70/70 completada. Próximas pasadas de fidelidad con atención a interiores y detalles de llantas. Probar todos los modos en hardware móvil y con mandos físicos.
- Servicio gratuito en Render activo y duelo web completado. Preparar APK e infraestructura para Play en android-release, mantener la distribución separada del canal web.

## Android
- Completados empaquetado con Capacitor, publicación experimental en GitHub y estructura de Play. Mantener el origen seguro del WebView, los datos separados y la carga sin conexión.
- Verificar instalación y navegación. Antes de distribuir en Play probar hardware, completar los materiales y revisar licencias, privacidad y firma según ANDROID.md.
- Validar en un teléfono Android emulado la actualización de f63f57e, el visor sin red y el botón Atrás. Confirmar la huella descargada y la integridad del AAB.
- 0.96.3 generada y descargada. El flujo de instalación de esta etiqueta comprobará la versión publicada en Android 15 emulado.
- Preparados gráfico promocional e inventario técnico para la declaración de datos. Pendientes capturas finales del APK, revisión de privacidad y validación física.
- 0.96.3 comprobada en Android 15 emulado. Próximo paso, probar en teléfonos físicos la transferencia del JSON y las fotos, audio al reanudar, tacto y sesión multijugador entre redes. No crear credenciales ni publicar en Play sin autorización.
