# Motores y calibración de REDLINE / 96

## Qué datos se usan

Cada registro de [cars.json](src/cars.json) enlaza la ficha de referencia en el campo `source`. La base contiene 70 variantes (incluyendo arquitectura de 5 cilindros en línea para el Audi Ur-Quattro y RS2 Avant, además de diésel BPX TDI). La selección que se ofrece en el concesionario depende de los coches habilitados en el juego. Los swaps de [physics.ts](src/physics.ts) reutilizan la referencia de su donante o incluyen una ficha específica.

La potencia de catálogo se expresa en CV métricos, el par en N·m, la masa en kg y la cilindrada en cm³. El campo `hp` representa CV, a pesar de su abreviatura. La masa de catálogo se toma tal como la comunica cada fuente. El criterio de peso en vacío puede variar según la ficha. El año identifica una variante representativa.

| Modelo | Datos tomados para el juego | Referencia |
|---|---|---|
| BMW E30 325i | 171 CV, 226 N·m, 1.180 kg | [Ultimate Specs, sin catalizador](https://www.ultimatespecs.com/car-specs/BMW/1501/BMW-E30-3-Series-325i.html) |
| BMW 316i Compact | 102 CV, 150 N·m, 1.215 kg | [Ultimate Specs, M43B16](https://www.ultimatespecs.com/car-specs/BMW/157/BMW-E36-3-Series-Compact-316i.html) |
| Golf II GTI | 112 CV, 155 N·m, 920 kg | [Ultimate Specs, 1.8 de ocho válvulas](https://www.ultimatespecs.com/car-specs/Volkswagen/336/Volkswagen-Golf-2-GTI.html) |
| Civic EG | 160 CV, 150 N·m, 1.083 kg | [Ultimate Specs, VTi europeo](https://www.ultimatespecs.com/car-specs/Honda/7874/Honda-Civic-V-3d-16-VTi.html) |
| Supra MK4 | 330 CV, 441 N·m, 1.615 kg | [Ultimate Specs, versión turbo europea](https://www.ultimatespecs.com/car-specs/Toyota/5400/Toyota-Supra-MK4-30i-Turbo.html) |
| Skyline GT-R R34 | 280 CV, 392 N·m, 1.560 kg | [Nissan Heritage, V·spec II](https://www.nissan-global.com/EN/HERITAGE_COLLECTION/280_skyline_gt-r_v-spec_ii.html) |

Se contrastaron variantes con las tablas de [BMW Compact](https://en.wikipedia.org/wiki/BMW_3_Series_Compact), [E30](https://en.wikipedia.org/wiki/BMW_3_Series_(E30)), [E36](https://en.wikipedia.org/wiki/BMW_3_Series_(E36)), [Golf II](https://en.wikipedia.org/wiki/Volkswagen_Golf_Mk2), [Honda B](https://en.wikipedia.org/wiki/Honda_B_engine) y [Supra](https://en.wikipedia.org/wiki/Toyota_Supra). Hay diferencias entre recopilaciones. Para el Golf II se usó la ficha que declara 155 N·m, aunque otras fuentes dan 153. El E30 incorpora la Getrag 260 con [relaciones de cambio](https://www.e30zone.net/e30wiki/index.php/Gearbox) y [grupo 3,73](https://www.e30zone.net/e30wiki/index.php/Differential) documentados por E30 Zone. También se consultaron las tablas de [ZF S5-31](https://en.wikipedia.org/wiki/ZF_S5-31_transmission) y [Getrag 420G](https://en.wikipedia.org/wiki/Getrag_420G_transmission).

## Qué se simula

Se han calibrado para el juego el corte de encendido, la presión, la respuesta del turbo, los precios, la adherencia, el estado mecánico y los efectos de las piezas. Las relaciones de transmisión y grupos sin contraste completo son aproximaciones por familia. También hay estimaciones de resistencia aerodinámica cuando falta el coeficiente, área frontal, radio dinámico y pérdidas mecánicas. Las curvas entre los puntos de par y potencia máximos son interpolaciones. Estos resultados no predicen el comportamiento ni la seguridad de preparaciones reales.

El banco y la carrera comparten la conversión `CV = par × rpm / 7023,5`. El banco representa carga estabilizada al cigüeñal. La carrera aplica además la presión instantánea, las pérdidas, la temperatura y el agarre. El nitro suministra potencia temporal solo en pista. El ajuste de 0 bar selecciona la presión automática. Sin sobrealimentación, el control de presión carece de efecto.

La demanda de aire compite con la capacidad de bomba e inyectores. Si la demanda supera el caudal disponible, disminuye el rendimiento y aumenta el riesgo. Las piezas internas elevan la carga admisible. El conjunto de sobrealimentación se calcula como un sistema agregado que admite varias etapas. El modelo simplifica el diseño de las tuberías y el circuito de aire.

El cambio de motor conserva caja y tracción del receptor. Los costes dependen del motor, la adaptación entre marcas y el tipo de tracción. La compatibilidad es una regla lúdica basada en la disposición del motor y el tamaño del coche. Los cambios de masa se estiman a partir de arquitectura, cilindrada y sobrealimentación. La compatibilidad de las piezas de mejora después de un cambio de motor se presupone.

## Comprobaciones automáticas

Tras instalar dependencias, ejecuta `node tests/physics.mjs`. Recorre 2454 configuraciones de chasis y motor (70 coches × 34 donantes + origen), comprueba los picos del banco cada 10 rpm, compara la respuesta del E30 con y sin refuerzos, y prueba adherencia, reducción de peso, tiempos de cambio, diagnóstico de 18 sistemas y compatibilidad de motores. Una combinación con todas las mejoras al máximo sirve para probar límites numéricos.
