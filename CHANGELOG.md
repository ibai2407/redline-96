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

## Academia REDLINE · UX en desarrollo
- Nueva central de Urdibai con navegación diferenciada, recompensas y estados explícitos, tarjetas de relaciones y contabilidad de negocio, tutoriales por pasos omitibles y repetibles.

- Accesos de Urdibai en garaje, subtítulos de navegación, Academia desde la barra y ayuda contextual por pantalla. Explicaciones de 30 piezas, diagnóstico, recambios y reglajes; navegación táctil adaptada.

- Primeros pasos, pistas de negocio basadas en resultados de simulación, consejos de encargos, conservación de desplazamiento y mejoras táctiles.

- Pruebas UX en navegador con capturas; ayuda de multijugador conserva el código introducido.

- Pulido visual tras revisar capturas: ayuda compacta en taller/mercado, controles sugeridos destacados, primer fotograma del garaje antes de ocultar la carga y capturas estabilizadas.

## Escuela REDLINE · tutorial guiado
- Seis etapas prácticas con ayuda contextual, objetivos cumplidos mediante acciones, reintentos sin penalización, salida opcional y perfil temporal independiente.
