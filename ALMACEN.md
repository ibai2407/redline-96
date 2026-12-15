# Taller y almacén de Urdibai

## Proyecto independiente

Desde **Taller → Swaps → Tienda** se puede elegir en una cuadrícula visual entre los 34 motores donantes disponibles y comprar una unidad antes incluso de adquirir el coche que la usará. Cada tarjeta muestra el esquema del motor, tipo de inducción, potencia, par, cilindrada, masa estimada del propulsor, fiabilidad base y precio; al seleccionarlo se abre la ficha completa con compatibilidad sobre el garaje actual. Al elegir **Usado** el banco y la prueba de sonido muestran el motor con desgaste. El importe de reconstrucción se presenta por separado y se puede reparar solo lo que interesa. Si el coche activo es incompatible, la pantalla identifica el vehículo de referencia del ensayo.

En **Almacén** el botón **Preparar** abre las piezas del motor seleccionado. **Revisar** enseña los síntomas, presupuestos y acceso al banco 3D. Montar una unidad guardada solo cobra la instalación y las adaptaciones. El motor retirado pasa al mismo puesto del almacén, con sus piezas, su desgaste y su calibración de encendido, combustible, presión, límite y salida. Las relaciones, el diferencial, los frenos y los neumáticos permanecen en el coche.

En **Compatibles** la compra directa incluye el motor y la instalación. El desplegable **Adaptaciones y destino** desglosa el coste y el destino del motor anterior. El taller comprueba orientación, par, potencia, origen y periféricos. Son reglas de juego aproximadas. El banco proyecta el rendimiento según la simulación.

## Recambios

- En **Taller → Piezas** o en un motor guardado, pulsa **Desmontar** en una mejora instalada. Si hace falta reacondicionar el equipo de serie, el taller pregunta antes de cobrar. La pieza retirada mantiene su estado.
- **Swaps → Recambios** permite comprar, guardar, vender y restaurar hasta 200 recambios. Los motores cuentan con 75 puestos independientes.
- **Comprar pieza → Ocasión** muestra material de primer nivel. La condición y el precio cambian después de las carreras. El banco muestra la pérdida real de rendimiento. La venta y la restauración tienen presupuestos diferentes.
- Elige el coche activo o un motor guardado como destino. La comparación cambia con la selección. Cuando hay una mejora instalada, **Intercambiar** deja la anterior en la misma plaza de la estantería.
- Los kits turbo, biturbo y compresor son mutuamente excluyentes. Desmonta el actual antes de cambiar de tecnología. Comparten el diagnóstico R02. Los rotativos tienen restricciones de piezas internas y los motores en almacén carecen de componentes del chasis.

## Persistencia y pruebas

El guardado de versión 1 admite partidas sin los campos de almacén. `motors` contiene unidades compatibles con el simulador y `spares` conserva la referencia, nivel, desgaste de servicio y pérdida de rendimiento del material usado. Cada operación económica guarda el perfil de inmediato.

Con la compilación servida en localhost, ejecuta `URL=http://localhost:3000/ node tests/stock.mjs`. Para WebKit añade `webkit` como último argumento y especifica `BROWSER_PATH` si la instalación usa un ejecutable propio. La prueba usa perfiles temporales y separa campaña, demo y sandbox. La prueba de R02 carga una avería conocida en el sandbox para verificar el ciclo completo de desmontaje y reinstalación.
