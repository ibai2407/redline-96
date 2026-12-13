# REDLINE / 96 · Referencias de diseño

Investigación del 12 de diciembre de 2026. Estos hallazgos sirven para orientar el diseño y las pruebas. El alcance entregado figura en el README. No se distribuye ningún recurso de los juegos estudiados.

## Del garaje a la pista

**Pixel Car Racer.** En el [avance de Google Play](https://play-games.googleusercontent.com/vp/mp4/1280x720/fHYmZjKeOXY.mp4) se ve el coche en el elevador al principio, la salida de una carrera alrededor del segundo 1, el desfile lateral del concesionario entre los segundos 2 y 5 y la tienda física de recambios hacia el segundo 6. El mismo perfil sirve de referencia visual al cambiar de actividad. La escena permite distinguir el modelo incluso en la escala reducida de la carrera. Las [17 capturas de la ficha](https://play.google.com/store/apps/details?id=com.StudioFurukawa.PixelCarRacer), algunas repetidas a diferente proporción, muestran el humo al calentar neumáticos, las luces de prealineación, la carretera con tráfico, el editor de vinilos y el coche sobre los rodillos del banco. En carrera las posiciones relativas, las agujas y el humo informan de tres fenómenos distintos. Una animación de ruedas por sí sola comunicaría muy mal el patinaje.

La [guía de Tim McNeil](https://www.levelwinner.com/pixel-car-racer-tips-cheats-10-hints-race-way-top/) describe la coordinación de embrague, freno y acelerador para calentar gomas, los desarrollos largos para la milla y el banco para aprender a cambiar. El punto óptimo merece un cálculo propio. A una velocidad dada, importa comparar el par a las ruedas de la marcha actual con el que quedaría después de caer de vueltas en la siguiente. La potencia máxima por sí sola no determina ese punto. Conviene permitir una tanda con relaciones de serie, un cambio pequeño y una segunda medición manteniendo constantes coche y distancia.

**APEX Racer.** La [ficha y sus siete capturas](https://play.google.com/store/apps/details?id=com.pixeldev.APEXRacers) muestran profundidad por superposición de carriles, reflejos de suelo, un garaje con coches a varias escalas, miniaturas clasificadas, progresión del piloto y curvas de potencia y par acompañadas de trazos discontinuos. El [historial de versiones de Apple](https://apps.apple.com/us/app/apex-racer/id1668705222) documenta en la 0.9.70 el trabajo en suspensión, peso del motor, sombras, ruedas y partículas, y en la 0.9.80 los ajustes de grupo final y altura, el agarre y la lluvia. La ficha de Apple presenta fechas y versiones al final de cada bloque. La [web del estudio](https://www.apex.racing/) destaca eventos y personajes. Ideas útiles para la ría son agrupar las actividades por lugar, mantener el coche del jugador en la historia, iluminar las superficies mojadas y enseñar el resultado de una modificación antes de gastar.

**Alcance de la observación.** Se examinaron fotogramas de dos avances breves de Google Play, de Pixel Car Racer y Hill Climb Racing. No se pudo obtener un vídeo reproducible de APEX Racer. Para este último se usaron las imágenes estáticas, las notas del estudio y testimonios. No se midieron aceleraciones en instalaciones de los juegos ni se inspeccionó su código. Los comentarios de jugadores pueden describir versiones antiguas.

## Lo que cuentan los jugadores

Se consultaron las reseñas destacadas de las dos fichas de Google Play y de la App Store ([Pixel Car Racer](https://apps.apple.com/us/app/pixel-car-racer/id1068808996) y [APEX Racer](https://apps.apple.com/us/app/apex-racer/id1668705222)). Además se hizo un recuento en los canales públicos de Apple EE. UU. de [Pixel Car Racer](https://itunes.apple.com/us/rss/customerreviews/page=1/id=1068808996/sortby=mostrecent/json) y [APEX Racer](https://itunes.apple.com/us/rss/customerreviews/page=1/id=1668705222/sortby=mostrecent/json). En cada uno se tomaron las páginas 1 a 10 por orden de actualización descendente y se eliminaron duplicados por identificador. Se encontraron 500 reseñas distintas por título, actualizadas entre el 27 de agosto de 2024 y el 3 de diciembre de 2026 para el primero y entre el 1 de agosto de 2025 y el 11 de diciembre de 2026 para el segundo. Los canales cambian con el tiempo.

| Tema | Prefijos en inglés, sin distinguir mayúsculas | PCR | APEX |
|---|---|---:|---:|
| Historia | story, stories | 35 | 21 |
| Guardado o progreso | save, saving, progress | 30 | 47 |
| Personalización y ajustes | customiz, customis, tune, tuning | 16 | 43 |
| Transmisión | gear, shift, clutch | 6 | 11 |
| Banco de potencia | dyno | 0 | 11 |
| Incidencias | bug, glitch, crash | 26 | 149 |

Cada reseña cuenta como máximo una vez por fila si el título o el texto contienen una palabra que empieza por alguno de esos prefijos. Son menciones, con posibles falsos positivos como «crash» usado en el sentido de choque. La muestra regional y los intervalos distintos impiden inferir tasas de fallos o satisfacción. Se leyeron ejemplos para interpretar las peticiones.

- En PCR se elogia poder distinguir el propio coche por las combinaciones de llantas, carrocería y vinilos. Se piden motivos para seguir jugando después de dominar el drag, una historia y mejor ubicación de los controles. Hay testimonios de recortes en iPhone y pérdida de partidas tras cambiar de teléfono.
- En APEX se valoran la iluminación, los sonidos al cambiar y la posibilidad de preparar un coche del mercado usado. Algunos jugadores quieren guardar varias configuraciones, encontrar menos tráfico, entender los desarrollos y poder repetir escenas. Aparecen casos de relaciones que se restablecen, piezas invisibles y bancos inaccesibles.
- Para REDLINE conviene comprobar que un coche conserva su preparación al comprar otro, que la partida se recupera al recargar, que el usuario puede acceder al banco desde el principio y que los pedales funcionan al pulsar dos a la vez. Una recompensa conocida y un encargo concreto son incentivos compatibles con el dinero inicial limitado.

## Otras referencias

- [Drag Racing](https://play.google.com/store/apps/details?id=com.creativemobile.DragRacing) propone equilibrar potencia y adherencia dentro de la clase y decidir cuándo aplicar nitro. Una salida con exceso de fuerza debería perder tiempo frente a una entrega progresiva en un eje con poco agarre.
- [Hill Climb Racing](https://play.google.com/store/apps/details?id=com.fingersoft.hillclimb) vincula mejoras, combustible y récords. En su [avance](https://play-games.googleusercontent.com/vp/mp4/1280x720/d7GDbVbksa8.mp4) la inclinación del vehículo y la trayectoria hacen visible el movimiento incluso sin mirar instrumentos. En un drag basta una inclinación breve al salir y al cortar gas, con las ruedas apoyadas.

## Alternativas técnicas para web estática

| Tecnología | Utilidad y coste para este proyecto |
|---|---|
| [Phaser](https://github.com/phaserjs/phaser) | Integra gestión de escenas, entradas y renderizado Canvas o WebGL. Sigue siendo necesario modelar transmisión y tracción para el drag. |
| [PixiJS](https://pixijs.com/8.x/guides/components/renderers) | WebGL es la vía recomendada para muchos sprites y filtros. Se necesita lógica de juego propia y conviene medir el beneficio antes de añadir la dependencia. |
| [Godot 4](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html) | Editor y escenas potentes. La exportación web necesita WebAssembly y WebGL 2.0 y añade un binario de motor. Su documentación señala particularidades de Safari. |
| [Canvas 2D](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas) con TypeScript | Adecuado para pocos coches, fondos por capas, baja resolución interna y simulación propia. Permite precalcular elementos repetidos y dibujar a coordenadas enteras, con pocos requisitos de arranque. |

La recomendación para la primera versión es Canvas 2D con TypeScript. Conviene separar la integración física de la frecuencia de dibujo, limitar el tiempo recuperado al volver de una pestaña en segundo plano y comprobar tiempos de fotograma en equipos reales antes de fijar garantías de rendimiento.
