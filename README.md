# REDLINE / 96

[**Jugar en el navegador**](https://ibai2407.github.io/redline-96/) · [Investigación de referencias](INVESTIGACION.md) · [Datos y calibración](DATOS.md)

Juego independiente de conducción y preparación en Urdibai, una ría ficticia del norte de España. Funciona en estático, sin cuentas, servicios externos de juego, anuncios, pagos ni claves privadas.

## Primeros minutos

Empiezas con un BMW E30 325i, 3.250 € y tres plazas. Pulsa **Primer encargo** junto al retrato de June. En la entrega, avanza recto hacia el oeste hasta el muelle 3 y elige qué le pides a Koldo. Instala la pieza en el taller y vuelve a Historia. Para ganar el duelo contra Unai puedes probar primero la recta del puerto en automático.

En la parrilla, mantén GAS para calentar las ruedas hasta unos 65 °C. Suelta el gas, pulsa LISTO y vuelve a acelerar en verde. Para precargar el motor durante la cuenta atrás, mantén pisado el embrague hasta el verde. Si aceleras antes sin embrague, tendrás una salida falsa. Los tiempos totales incluyen la reacción.

| Acción | Teclado |
| --- | --- |
| Acelerar | W o ↑. En drag también Espacio |
| Frenar y marcha atrás en el mapa | S o ↓ |
| Girar o bajar y subir marcha | A y D o ← y → |
| Embrague en drag | C |
| Listo | Intro |
| Nitro instalado | N o Mayús izquierda |
| Derrapar en el mapa | Espacio o C |
| Interactuar, mapa y recolocar coche | E, M y R |
| Iniciar o parar el banco | Espacio o Intro |
| Inspeccionar curvas | Arrastra sobre la gráfica o usa ← y → |
| Pausa o volver | Esc |

Los botones de pantalla admiten pulsaciones simultáneas. En móvil se recomienda horizontal. Con el teléfono vertical, las escenas de conducción y el banco giran dentro de la pantalla. Ajustes permite reasignar teclas, exportar la partida y ajustar volumen y partículas. El soporte de mando usa la asignación estándar del navegador. Los gatillos controlan los pedales, la cruceta cambia marchas o gira, A confirma, B activa el nitro, X embraga, Y interactúa y Start pausa. El primer sonido requiere una pulsación de teclado o pantalla.

## Qué incluye esta versión

- **Garaje.** 70 coches de calle (capacidad ampliable hasta 75 plazas) con perfiles dibujados por capas, mercado, venta, ampliaciones, proyectos dañados (restauración rentable al 42 % en desguace sin lucro especulativo desde Mercado) y subasta local contra dos talleres. Cada coche conserva su preparación. Solo se puede poseer una unidad de cada modelo.
- **Taller.** 30 tipos de pieza con tres niveles, 34 motores donantes en cuadrícula visual con ficha de prestaciones, costes de adaptación, piezas usadas seleccionadas, combustible, diagnóstico y reparación en 18 sistemas (junta, distribución, culata, bloque, compresor Roots, enfriador de aceite) y ajustes de transmisión, salida, motor, nitro y chasis. Una pieza usada pierde eficacia tras las carreras. Puedes renovarla en Servicio. El riesgo mecánico sube al sobrepasar los límites de alimentación, presión y régimen.
- **Estética.** Elige pintura, acabados, llantas, carrocería, ópticas, vinilos, cristales, jaula y matrícula. La vista lateral se actualiza antes de pagar. Altura y caída se encuentran en Taller → Ajustes.
- **Banco.** El banco estima potencia y par mediante el mismo modelo de motor que usa la carrera. Haz una pasada, modifica el coche y repite para comparar las curvas. Las dos últimas pasadas de cada modelo se guardan en el dispositivo.
- **Drag.** Duelos contra la IA (incluyendo rival adaptado) a 100 m, 1/8, 1/4, 1/2 y 1 milla. Salida parada o a 50 km/h, lluvia, noche, copa regional y copa escalada de tres rondas por categoría (`Clase D..S`). Las marcas locales se agrupan por distancia, superficie, salida y categoría. La clase depende de los CV por tonelada con nitro equipado. Los umbrales de D a S son 110, 150, 200 y 300.
- **Urdibai.** Dos regiones conectadas (Urdibai y Costa de Lur) con ciudad, puerto, tráfico, servicios, autovía de pruebas, circuito de Lur y montaña. En el aparcamiento puedes elegir Drift del puerto, Alto de Laia o Sprint al Muelle; en la costa esperan el Mirador (Subida al Faro) y asistencia en el Varadero. La hora y el clima cambian mientras conduces.
- **Historia.** 50 etapas completas (5 de Salitre + 45 órdenes en capítulos 2–10 con múltiples finales), 100 encargos secundarios y 24 trabajos para clientes con tres niveles de equipamiento de taller (Prensa, Torno, Elevador). Se conservan reputación, victorias, colección, logros y récords locales.

## Guardado

La clave principal de localStorage es `redline96.urdibai.1`. Hay una copia de respaldo en el mismo origen. Usa **Ajustes → Exportar partida** para conservar un JSON fuera del navegador. Al importar se validan los modelos, piezas, datos y ajustes antes de pedir confirmación. El guardado del servidor local y el de GitHub Pages son independientes. Las mediciones del banco se almacenan aparte y no viajan en el JSON. No se guarda la posición en el mapa ni una carrera o copa a medias.

La [demo anterior](https://ibai2407.github.io/redline-96/demo-anterior.html) sigue disponible. Usa otra clave de guardado y su progreso no se convierte automáticamente a este capítulo.

## Instalación y desarrollo

Se recomienda Node.js 24 con npm. Desde una terminal ejecuta

```sh
git clone https://github.com/ibai2407/redline-96.git
cd redline-96
npm ci
npm run dev
```

Abre http://localhost:3000/ . Vite sirve `play.html` como entrada de desarrollo. No edites el `index.html` generado. Si el puerto está ocupado, usa el que muestre Vite.

| Módulo | Responsabilidad |
| --- | --- |
| src/main.ts, ui.ts, icons.ts, style.css | Arranque, control de escenas, entradas e interfaz |
| src/cars.json, parts.json, physics.ts | Catálogo, preparación, compatibilidad y curvas |
| src/sprite.ts, public/ | Carrocerías, ruedas, capas, fondo de taller y retratos |
| src/workshop.ts, auction.ts, state.ts | Taller, economía y persistencia |
| src/career.ts, race.ts, world.ts, dyno.ts | Historia, eventos, simulación y banco |
| src/audio.ts | Motores, efectos, ambientes y música mediante Web Audio |

## Compilación y pruebas

`npm run build` comprueba TypeScript y genera `dist/` con rutas relativas. Sirve ese directorio por HTTP. Con el servidor de desarrollo cerrado puedes usar

```sh
npx vite preview --port 3000
```

En otra terminal, instala los navegadores gratuitos de Playwright y ejecuta las pruebas

```sh
npx playwright install chromium firefox webkit
npm test
node tests/compat.mjs firefox
node tests/compat.mjs webkit
```

En Linux, Playwright también ofrece `npx playwright install --with-deps` si faltan bibliotecas. El script de integración usa Chromium del sistema si está en /usr/bin/chromium. La variable CHROME permite indicar otro ejecutable. La variable URL permite probar otro servidor. Los tests usan perfiles de navegador desechables y guardan imágenes en `screenshots/`. Incluyen un fallo de carga deliberado para verificar el botón Reintentar.

Para probar los perfiles de carrocería, ejecuta `node tests/sprites.mjs` contra el servidor de desarrollo. Usa DEV_URL para cambiar el destino. `node tests/physics.mjs` comprueba las configuraciones de motor sin navegador.

## Publicación

GitHub Pages sirve la raíz de la rama **main** con `.nojekyll`. El comando `npm run pages` compila y sincroniza los archivos de producción con la raíz. No necesita GitHub Actions. Tras probar los cambios

```sh
npm run pages
git add src public scripts tests play.html package.json package-lock.json vite.config.ts tsconfig.json
git add index.html assets demo-anterior.html faces.png garage.png licenses .nojekyll
git diff --cached --stat
git commit -m "Actualizar REDLINE / 96"
git push origin main
```

En otra copia del proyecto configura Pages con **Deploy from a branch**, **main** y **/(root)**. Para otro alojamiento estático basta con subir el contenido de `dist/`. Comprueba la página pública y que el nombre del archivo JavaScript coincida con el de la compilación.

## Alcance y créditos

Esta primera versión tiene un capítulo, una zona y competición local. Quedan fuera una campaña de varias regiones desbloqueables, una red de autopistas y circuitos independientes, más jefes y un editor libre de pegatinas. El desguace permite comprar y reparar proyectos con daño agregado. La subasta no es multijugador. Las piezas se compran y montan directamente. La vista superior simplifica las carrocerías por familia y muestra parte de los cambios estéticos. Los perfiles laterales son interpretaciones estilizadas. Los datos no contrastados en su totalidad y las simplificaciones de física se detallan en DATOS.md.

Arte de taller y personajes generado para el proyecto, sprites y entornos realizados por código, sonido y música de síntesis original. Las fuentes Barlow Condensed, Chakra Petch, Russo One y Silkscreen se distribuyen localmente con sus [licencias OFL](licenses/). Las marcas y nombres de vehículos pertenecen a sus titulares. Proyecto independiente sin afiliación a fabricantes ni a los juegos de referencia.
