# Laboratorio de motores

En **Taller → Motor actual**, arrastra el modelo para hacerlo girar, toca una pieza para inspeccionarla y usa los botones de zoom, la rueda o dos dedos. Los elementos sólidos se seleccionan antes que las tapas transparentes. Las flechas de inspección permiten llegar a una pieza oculta. La vista de mecanismo retira las cubiertas y el despiece separa los conjuntos.

| Acción | Teclado |
| --- | --- |
| Rayos X, exterior, mecanismo, despiece | 1, 2, 3, 4 |
| Alejar, acercar, centrar | Q, E, Inicio |
| Giro automático, velocidad de animación | R, T |
| Siguiente pieza y anterior | →, ← |
| Avanzar con el cigüeñal parado | F, pasos de 45° |
| Arrancar o apagar, gas | Intro, W o espacio |
| Comparar en la prueba de una pieza | A actual, B propuesta |
| Desmontar o montar la pieza elegida | X |
| Abrir el presupuesto con el motor parado | P |
| Desmontar, confirmar y cancelar en el presupuesto | Intro para cada paso, X para cancelar |

## Diagnóstico y dinero del juego

Los avisos recorren los sistemas del motor que llegan al 35 % de desgaste. A partir del 60 % aparecen en rojo. Las piezas de un mismo sistema comparten diagnóstico y presupuesto. Por ejemplo, reparar las bielas renueva el conjunto. El precio y las estimaciones salen de las mismas funciones que usa el taller.

Con el motor apagado, pulsa **Reparar** y revisa cómo cambiarán potencia y riesgo. Si la pieza sigue en el motor, desmóntala. **Confirmar** descuenta el importe y guarda la reparación. Monta la pieza para poder arrancar. Las operaciones de quitar y colocar son temporales y gratuitas. Al salir del laboratorio se vuelve al montaje completo. Las pruebas A/B de piezas por comprar están separadas del cobro.

## Alcance del modelo

- **Despiece completo (`VACIAR`) y telemetría viva**: con el motor apagado, el botón **VACIAR** extrae todos los elementos desmontables para inspección o reconstrucción integral sin dejar componentes bloqueados. El visor muestra en vivo la temperatura del motor y la presión de aceite según régimen, carga y desgaste de R01-R18.
- **Conjuntos ampliados (18 sistemas)**: junta de culata (`R15`) y distribución (`R16`) independientes de bloque y levas, culata/válvulas (`R17`), bloque (`R18`), enfriador de aceite (`R08`) y compresor volumétrico Roots con correa y polea cuando está equipado.
- Three.js compone cada elemento móvil con geometría agrupada. La escena carga al abrir el laboratorio. Si WebGL 2 no está disponible, un rasterizador por software usa las mismas mallas a menor resolución.
- Los pistones siguen una biela y manivela de longitud finita. La apertura de válvulas y el indicador del ciclo comparten la fase de 720°. La cámara lenta divide el avance visual entre 32 y conserva la frecuencia del sonido y las rpm del cuadro.
- Las mallas son representaciones didácticas originales por arquitectura. Las dimensiones internas, las rutas de tubos y las secuencias de encendido son aproximaciones para el juego. El tren de válvulas se agrupa por admisión y escape de cada cilindro. La simulación del taller no exige desmontar tornillos ni seguir un orden de extracción real.

## Pruebas

Ejecutar `node tests/engine-model.mjs` para comprobar los ciclos y geometrías. Para la prueba del visor en el navegador, arrancar el juego y ejecutar `URL=http://localhost:3000/ node tests/engine-browser.mjs software`. Usar `chromium`, `webkit` o `firefox` para cambiar de motor del navegador, y `SCREENSHOTS` para elegir la carpeta de capturas. La prueba utiliza un perfil temporal, introduce dos averías y comprueba la factura y la persistencia.
