# Recta de Urdibai

En **Conducir**, abre el mapa y toca **Autovía**. También puedes conducir hasta el extremo sureste de la ciudad, al pie del Alto de Laia, y pulsar **E**. La prueba está disponible entre encargos de reparto y fuera de otros retos. El tramo se cierra al tráfico y mantiene el estado del firme durante toda la sesión.

Acelera con **W** o el pedal verde hasta que suene el radar a los 200 m. Suelta el gas y mantén **S** o el pedal rojo hasta parar. La escapatoria mide 140 m. **E** repite la medición y **M** vuelve al lugar del mapa donde entraste.

| Medición | Objetivo |
| --- | --- |
| Salida de 0 a 60 km/h | 5,4 s o menos |
| Velocidad al paso por el radar | 96 km/h o más |
| Distancia de frenada de 60 a 0 km/h | 17 m o menos |

Cada meta entrega 300 € y 10 REP la primera vez en la partida. Salirse de la escapatoria, agotar el depósito, parar antes del radar o superar 40 s invalida la tanda. Para que cuente la frenada debes bajar de 60 km/h después del radar y mantener el freno desde ese punto hasta que se detenga el coche. La velocidad punta y la reacción al aviso se muestran aparte.

## Simulación y guardado

- La prueba comparte el simulador de drag, la caja automática y las curvas de par de cada motor. La integración usa pasos de 1/120 s y cruces interpolados. Los neumáticos parten de la temperatura de reposo.
- La frenada depende del compuesto, temperatura, firme, reparto del pedal y eficacia de los frenos según sus mejoras y desgaste. Se descuentan combustible, desgaste y daño mecánico. Las cifras son estimaciones del juego.
- Los récords personales se guardan por modelo y estado del firme en `records`. El cobro se registra en `journey`, con claves independientes de la historia y sin cambiar el formato de la partida.

## Pruebas

Ejecuta `node tests/autovia-physics.mjs` para comprobar los efectos de la preparación, la lluvia y los frenos desgastados, la invariancia de los tiempos a distintas tasas de cuadros y la protección frente al cobro repetido. `node tests/routes.mjs` comprueba las rutas existentes.

Con la compilación servida en localhost, `URL=http://localhost:3000/ node tests/autovia.mjs` recorre el mapa, completa una tanda con entrada táctil en Chromium y comprueba la conservación de marcas tras recargar. El argumento `webkit` usa gestos de navegación y teclado para gas y freno.
