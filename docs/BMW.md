# BMW · Guía de revisión de perfiles

La tabla enlaza las fotos y fichas de época de BMW Group Classic consultadas antes del dibujo. El año identifica el coche del juego. Cada foto orienta la carrocería y el acabado de esa variante, aunque BMW no siempre fecha la unidad fotografiada.

| Modelo | Largo × ancho × alto (mm) | Batalla (mm / px) | Rasgos reconocibles en el lateral |
| --- | --- | --- | --- |
| [316i Compact E36, 1995](https://www.bmwgroup-classic.com/en/models/bmw-classics/product-description-page.ad-74-2.bmw-316i-compact-e36.html) | 4210 × 1698 × 1378 | 2700 / 144 | Portón corto, curva de la luna fija, zócalo negro, tapacubos |
| [M3 Coupé E36, 1994](https://www.bmwgroup-classic.com/en/models/bmw-classics/product-description-page.ad-463-7.bmw-m3-coupe-e36-286-hp.html) | 4433 × 1710 × 1335 | 2700 / 136 | Puerta larga, techo bajo, espejos de dos brazos, talonera, labio en el maletero |
| [325i E36, 1992](https://www.bmwgroup-classic.com/en/models/bmw-classics/product-description-page.ad-464-7.bmw-325i-e36.html) | 4433 × 1698 × 1393 | 2700 / 136 | Berlina de cuatro puertas, guía del cristal trasero, intermitentes ámbar |
| [328i E36, 1996](https://www.bmwgroup-classic.com/en/models/bmw-classics/product-description-page.ad-464-10.bmw-328i-e36.html) | 4433 × 1698 × 1393 | 2700 / 136 | Berlina con cerco brillante, ópticas claras y llanta de siete radios |
| [325i E30, 1986](https://www.bmwgroup-classic.com/en/models/bmw-classics/product-description-page.ad-110-1.bmw-325i-e30.html) | 4325 × 1645 × 1380 | 2570 / 133 | Dos puertas, faro redondo, moldura cromada, capó con bisagras delante |
| [M3 E30, 1987](https://www.bmwgroup-classic.com/en/models/bmw-classics/product-description-page.ad-239-1.bmw-m3-e30.html) | 4360 × 1675 × 1365 | 2562 / 132 | Aletas cuadradas, tapa trasera elevada y alerón |
| [330i E46, 2000](https://www.bmwgroup-classic.com/en/models/bmw-classics/product-description-page.ad-867-1.bmw-330i-e46.html) | 4471 × 1739 × 1415 | 2725 / 137 | Techo arqueado, dos manillas, moldura negra y ópticas ámbar |
| [M3 Coupé E46, 2002](https://www.bmwgroup-classic.com/en/models/bmw-classics/product-description-page.ad-843-1.bmw-m3-coupe-e46.html) | 4492 × 1780 × 1372 | 2731 / 136 | Capó elevado, rejilla de aleta, línea lateral pintada y radios dobles |
| [M5 E34, 1992](https://www.bmwgroup-classic.com/en/models/bmw-classics/product-description-page.ad-1525-1.bmw-m5-e34-340-hp.html) | 4720 × 1751 × 1392 | 2761 / 131 | Llanta direccional de cinco aspas, capó de apertura delantera |
| [M5 E39, 1999](https://www.bmwgroup-classic.com/en/models/bmw-classics/product-description-page.ad-243-1.bmw-m5-e39.html) | 4784 × 1800 × 1432 | 2830 / 133 | Alerón de labio, doble soporte de espejo y radios dobles |
| [2002 turbo, 1973](https://www.bmwgroup-classic.com/en/models/bmw-classics/product-description-page.ad-45-1.bmw-2002-turbo.html) | 4220 × 1620 × 1410 | 2500 / 133 | Dos puertas, ventanilla delantera triangular, remaches en las aletas y franjas tricolores |

## Criterios de dibujo

La vista lateral usa 224 píxeles de longitud. La batalla y la altura del techo se redondean a esa escala. Se usan las medidas y neumáticos de las fichas UltimateSpecs enlazadas en `src/cars.json`. Se revisaron las fichas del [M5 E34 de 1992](https://www.ultimatespecs.com/car-specs/BMW/174/BMW-E34-5-Series-M5-38.html) y del [2002 turbo de cuatro marchas](https://www.ultimatespecs.com/car-specs/BMW/221543/BMW-E20-2002-Turbo-4-speed.html). El ancho sirve de referencia para las aletas. Un perfil lateral no determina el ancho real.

El diámetro aproximado del neumático en milímetros suma el diámetro de llanta en pulgadas × 25,4 y dos veces el alto del flanco. El dibujo reserva un píxel central y redondea cada radio. Los accesorios, asientos y tapacubos interpretan acabados disponibles en la época. Las ilustraciones se dibujan en Canvas sin incrustar las fotografías.

Para contrastar otros ángulos se consultaron las galerías de [E30](https://en.wikipedia.org/wiki/BMW_3_Series_(E30)), [E36](https://en.wikipedia.org/wiki/BMW_3_Series_(E36)), [Compact](https://en.wikipedia.org/wiki/BMW_3_Series_Compact), [E46](https://en.wikipedia.org/wiki/BMW_3_Series_(E46)), [M3](https://en.wikipedia.org/wiki/BMW_M3) y [M5](https://en.wikipedia.org/wiki/BMW_M5).

## Interiores de dos puertas

- E30. Asiento tabaco y reposacabezas sobre dos varillas en el 325i. El M3 lleva refuerzos laterales y bandas de color. Se contrastaron el [325 Baur](https://commons.wikimedia.org/wiki/File:1989_Baur_TC2_E30_325_-_View_into_interior.jpg), el [salpicadero del M3](https://commons.wikimedia.org/wiki/File:BMW_M3_E30_black_interior.jpg) y el [perfil de BMW M](https://www.bmw-m.com/en/topics/magazine-article-pool/bmw-m3-e30-portraet.html).
- E36. Respaldo recto y tejido azulado en el Compact. El M3 Coupé lleva reposacabezas ensanchado, hombreras y apoyo para muslos. Referencias de [BMW M](https://www.bmw-m.com/en/topics/magazine-article-pool/bmw-m3-e36-portraet.html), del [habitáculo del 325is de 1993](https://commons.wikimedia.org/wiki/File:1993_bmw_325is_interior.jpg) y de las carrocerías de BMW Group Classic enlazadas arriba.
- Los coches de referencia de la misma generación orientan la posición de los mandos. Los tejidos y colores son interpretaciones de época. El asiento permanece fijo al abrir la puerta, mientras se desplazan su cristal tintado y el retrovisor.

## Capturas reproducibles

- `node scripts/review-cars.mjs compact m3e36 325i 328i` genera una lámina al doble de tamaño con tres vistas por coche. La columna central iguala la pintura para comparar perfiles.
- Sin identificadores recorre el catálogo completo. Con `BROWSER=webkit` se usa el motor de WebKit. Las capturas se guardan bajo `screenshots/perfiles-<motor>/`.
- `node tests/sprites.mjs` comprueba variantes, contacto con el suelo y duplicados. Hace falta revisar visualmente las láminas para juzgar las proporciones.
- `node scripts/review-cars.mjs --doors compact m3e36 e30 m3e30` amplía el habitáculo a escala triple con apertura del 0, 25, 50, 75 y 100 %. La última columna añade el cristal oscuro y la jaula. Compara la posición de la butaca y el barrido del espejo entre columnas.
