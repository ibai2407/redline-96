# Historial
## En desarrollo
- Recuperación de los cambios en curso de taller, modelos, motor y duelos.

## Salitre · 1034c8f
- Primera versión pública en Urdibai con 43 coches, banco, carreras, historia, taller, guardado y exploración.

## 13 de diciembre · Desarrollo
- Iconos originales, manifiesto, arranque animado y generación del paquete sin conexión. El worker separa la caché por versión y ruta, sin tocar las partidas.
- El desgaste del turbo reduce también la presión cuando la consigna está por debajo del tope del sistema.
- Recuperados los perfiles, duelos y el visor. La partida de campaña y el sandbox utilizan claves distintas.

## 14 de diciembre · Integración en desarrollo
- Las salas usan el servidor WebSocket de Render de la demo. Se ha retirado la dependencia PeerJS del cliente y se ha integrado el servidor en el árbol de desarrollo.
- Se conservan el límite de espera de fuentes en Safari y la reprogramación del gráfico al girar el móvil.
- Se recuperan aperturas, fotografía con cuatro iluminaciones, pintura libre por capas, telemetría y pruebas de la costa.

## Almacén y mantenimiento
- Tienda con 20 motores donantes, compra independiente, intercambio con conservación del motor saliente y de sus piezas, servicio individual y recambios desmontables.
- El visor 3D permite presupuestar y reparar con desmontaje. Las propuestas del banco se prueban sin gasto.
- Cinco configuraciones por coche, 12 trabajos para clientes, reconexión a salas y adaptación del retardo de entrada.

## Beta de taller y estabilidad · en validación
- 24 órdenes de taller, conservando el progreso previo.
- Verificación de integridad PWA bajo demanda; se evita que un gesto de conducción active un botón de otro menú.
- Pruebas de solvencia y entrega única de todos los encargos del taller integradas en la compilación.

- 100 encargos locales con filtros de estado, desbloqueo por capítulo y recompensas no repetibles.

- Panel de encargos con progreso, páginas, listos para cobrar y próximos desbloqueos; validación del cobro en el estado vigente. Protección de presupuestos y compras de equipo del taller.

## 15 de diciembre · Recuperación PWA y duelos en línea
- **Comprobar** verifica actualizaciones reales de `sw.js` en paralelo a la reparación de la caché, valida SHA-256 al comprobar el paquete y descarta cachés incompletas si falla una descarga.
- Al perder la sincronía durante un duelo online, la sala permanece abierta para que el invitado pueda reconectar con el mismo código tras recuperarse la red.
- Añadido `npm run build:preview` con aislamiento de claves en tiempo de compilación y compatibilidad multiplataforma en los lanzadores de pruebas Playwright.

## Bloque 2 · Mecánica avanzada y swaps (local)
- Diagnóstico ampliado a 18 sistemas (`gasket`, `timing`, `head`, `block`) con impacto físico directo en compresión, refrigeración, riesgo y corte de rpm.
- Catálogo ampliado de 20 a 30 motores donantes con masa real diferenciada para rotativos y bóxer.
- Laboratorio 3D con junta de culata, distribución, enfriador de aceite, compresor Roots animado, botón **VACIAR** y telemetría viva de temperatura y aceite.
- Tienda de swaps rediseñada en tarjetas visuales con ilustración SVG por motor y ficha técnica comparativa.

## Bloque 3 · Catálogo a 58 coches, arquitectura i5, físicas y audio (local)
- 15 nuevos vehículos reales documentados con sus perfiles pixel art por capas, aperturas animadas y colores de serie (`finishes`).
- Soporte completo de motores 5 cilindros en línea (`i5`) en simulación, SVG del taller, modelo 3D con cigüeñal calado a 72° y síntesis de escape.
- Físicas de carrera ampliadas con carga aerodinámica cuadrática, respuesta directa de compresor mecánico (`polo` G40 y kit Roots) y efecto de presión en rodadura/temperatura.
- Audio procedural con silbido de compresor volumétrico, alzada de leva en altas rpm, burbujeos de escape y rateo por desgaste de junta o distribución.
- Capacidad máxima del garaje ampliada de 50 a 70 plazas para dar cabida a todo el catálogo.

## Bloque 4 · Historia (50 etapas), copas por categoría, Costa de Lur y restauración (local)
- Nueva prueba integral `tests/story-50.mjs` que valida Salitre (1–5) + las 45 órdenes completas en ambas ramas finales.
- Añadido rival **Adaptado** y **Copa por Categoría (`Clase D..S`)** con coronas persistentes en `src/career.ts`.
- Mundo abierto ampliado (`src/world.ts`) con **Sprint al Muelle**, **Mirador (Subida al Faro)**, **Varadero** de asistencia costera y más tráfico.
- Reequilibrio anti-exploit de compraventa/restauración en `src/workshop.ts` y 3.er nivel de equipamiento (**Elevador**, 30 % ahorro) en `src/clients.ts`.

## Bloque 5 · 70 coches, 34 swaps y endurecimiento online (local)
- 12 nuevos vehículos documentados (`2002`, `omega`, `scirocco`, `rs2`, `ibiza6l`, `focus`, `405`, `r21`, `crx`, `300zx`, `mr2`, `e500`) con perfiles pixel art propios, capós/portones y soporte diésel `BPX`.
- 4 nuevos donantes (`bpx`, `s38`, `rr`, `m119` -> 34 swaps) y ampliación de capacidad máxima del garaje/almacén a 75 plazas.
- `online-server`: limpieza automática de salas inactivas, validación de tramas y métricas en `/health`, más vista previa de clase/`CV/t` en `src/multiplayer.ts`.

## Gemini · Revisión de publicación
- Restaurados código, commits locales y demo de Gemini. Corregida la integridad del manifiesto en Git y protegido el paquete estático frente a conversiones de fin de línea. Añadidas verificaciones reproducibles de hashes y del protocolo de caché.
- Separadas las partidas y marcas de Gemini de la versión estable y de la beta previa.

- Corregida la dependencia del visor 3D en la edición Gemini; recuperación de carga online y offline mediante módulo puente y caché versionada.

## Urdibai · Base recuperada
- Integración de los 70 vehículos, 34 donantes, historia de 50 etapas, taller y mundo ampliados. Vite aísla los datos de preview antes de calcular los nombres de módulos y la caché. El CI comprueba la compilación sin reescribir fuentes ni publicar automáticamente.

## Urdibai · Jugar
- Nuevo garaje y diez modos ilustrados. Drag Racing configura pista, hora, ayudas, transmisión, dificultad, rivales y distancias. El entrenamiento conserva la partida. Se puede entrar a Drift y al cronómetro desde el menú.

## Urdibai · Motor y swaps
- Catálogo de 34 donantes, vistas 3D y ensayo antes de pagar. Presupuesto separado, cifras y curvas comparadas, recuperación del motor al desmontar y 75 plazas de almacén.

## Perfiles de serie
- Revisión individual de BMW, Opel, Golf, Civic, Supra y Skyline. Se distinguen las carrocerías del E36 y las generaciones de cada modelo. Llantas y neumáticos de serie específicos y captura por variante.

## Catálogo completo y salas
- Segunda tanda de 42 perfiles ajustados con referencias, correcciones de portones y 23 enlaces de fichas. El servidor de salas se puede volver a solicitar si la primera conexión se bloquea, conservando código y plazo.

## Taller · sobrealimentación
- El 1JZ-GTE de 363 Nm muestra dos turbos en el visor. Al instalar kits se actualizan en conjunto el despiece, el dibujo y la ficha, incluido el G-Lader de serie del Polo.
- Filtros para biturbo y compresor, contador de plazas del almacén e iconos vectoriales para Banco 3D y Análisis.

## Lectura del banco y navegación horizontal
- Toca o arrastra sobre las curvas para comparar CV y Nm a las mismas revoluciones. El indicador se detiene en el corte de cada motor. Admite flechas, Inicio, Fin y avances de 500 rpm.
- Jugar conserva la ilustración completa del coche en las tarjetas de móvil. Se amplían las zonas táctiles de la barra y el garaje.

## Habitáculos BMW
- Asientos, apoyacabezas, mandos y tapicerías propios en 316i Compact, M3 Coupé E36, 325i E30 y M3 E30. La butaca queda anclada al abrir la puerta y el cristal conserva el tintado en movimiento.
