# Estado de REDLINE / 96

## Punto de recuperación del 13 de diciembre de 2026

La última versión pública verificada es 1034c8f. La rama de desarrollo recupera el trabajo local tras la interrupción. Contiene los primeros perfiles, simulación de comparativas, geometría y renderizador de motor, y el módulo de dos jugadores. Todavía no debe desplegarse. Faltan la escena engine3d y los estilos de tuning. Faltan integrar perfiles y versus, ejecutar pruebas y comprobar la web pública. No sobrescribir las claves de guardado de la versión anterior.

## Reanudación · aplicación instalable
Se ha conservado la instantánea de desarrollo, incluidos los cambios locales de perfiles, visor, preparación, guardado y duelos. Están conectados el visor 3D y el menú 1 contra 1. En curso, manifiesto, arranque, caché, prueba de actualización, validación de campaña, red y perfiles. Mantener el despliegue anterior hasta comprobar la compilación estática.

## Comprobación de la aplicación
El manifiesto pasa la comprobación de instalación de Chromium en un perfil persistente aislado. Se ha probado la recarga sin red con una pieza comprada. Integrados Ajustes → Instalar y jugar sin conexión, detección del dispositivo, áreas seguras, estado del paquete y comprobación de versiones. Continúan las pruebas de actualización incompleta, telemetría y dispositivos táctiles. El sitio público sigue en la versión anterior.

## 14 de diciembre · Unificación tras las dos sesiones
- Comparadas las cinco ramas de GitHub. La raíz estable de main c1dd1d1 se conserva. Único destino de demostración en Pages, preview/. La rama gh-pages corresponde a la descarga anterior.
- Integradas las correcciones de fuentes de Safari y ResizeObserver de preview-urdibai b6d741f, cliente WebSocket, servidor de online-websocket b65be53, cambios locales recuperados de perfiles, vinilos, campaña y carreras. Servidor de Render sin cambios de configuración. Respuesta pública de salud correcta, protocolo 1. Prueba del hub superada.
- Próximo bloque de trabajo, pruebas de partida y duelo real, servicio de desgaste e inventario, pruebas táctiles y publicación aislada.

## 14 de diciembre · Recuperación posterior a df626fc
- El commit remoto 03c1f55 ya incluía el taller de clientes, motores independientes y cinco reglajes por coche. Se recuperaron los trabajos locales siguientes sobre reconexión, reparación en 3D, capas de carrocería y almacén de piezas.
- En la ronda anterior pasaron las pruebas del juego completo, la recuperación de partidas, las gráficas y el garaje táctil en Chromium y WebKit. Dos clientes Chromium completaron 100 m en lluvia vía Render con resultados iguales, revancha y reingreso.
- Se está verificando la demo con guardados de preview aislados. Pendientes publicación en preview/, verificación de instalación en la URL publicada, pruebas de conexiones heterogéneas y de operadores físicos. Estable protegida en c1dd1d1 fuera de preview/.

## 14 de diciembre · Bloque experimental de taller y estabilidad
- Rama separada desde 177cc4f. 12 nuevas órdenes de taller (24 en total, poscampaña); se conservan los índices existentes. Control de pulsaciones al cambiar de escena y comprobación íntegra del paquete PWA reforzados.
- Pendiente validar CI y pruebas físicas antes de publicar; la versión estable no se modifica.

## 14 de diciembre · Encargos locales
- 80 encargos nuevos escritos, 100 en total. Objetivos de colección, preparación, mantenimiento, competición y negocio; filtros Todos/Pendientes/Cobrados. Los 20 índices originales se conservan para no repetir cobros en partidas existentes. Validación automática añadida; falta probar la interfaz en móviles físicos.

## 14 de diciembre · Navegación de encargos y presupuestos
- Encargos paginados (12), contador de progreso, filtros de listos y bloqueados; los listos se muestran primero. Validación de capítulo y cobro único desde el estado actual. No cambian los índices de guardado.
- Los presupuestos de clientes se recalculan al entregar; callbacks antiguos no pueden duplicar compras de equipo ni modificar un encargo distinto. Regresión de desbloqueo y cobro añadida. Pendiente ejecución CI y validación visual antes de publicar.

## 15 de diciembre · Actualizaciones PWA, estabilidad 3D y recuperación en carrera
- Corregido el botón **Comprobar** en `src/app.ts` para buscar nuevas versiones de `sw.js` sin bloquear la reparación de la caché activa.
- Reforzado `scripts/worker.js` para verificar SHA-256 en cada comprobación de integridad y limpiar cachés parciales cuando falla una actualización dañada.
- Corregido el corte por pérdida de sincronía en carrera online (`src/multiplayer.ts` y `src/network.ts`): el anfitrión conserva la sala abierta y los 45 s de espera cubren el barrido del servidor WebSocket.
- Ampliado `tests/update.mjs`, corregida la condición de carrera en `tests/engine-browser.mjs` y preparado `npm run build:preview` para generar `preview/` aislado sin tocar `src/`.

## Bloque 2 · Mecánica avanzada, laboratorio 3D y tienda de swaps
- Ampliado el diagnóstico y desgaste persistente de 14 a **18 sistemas** (`R15` junta de culata, `R16` distribución, `R17` culata/válvulas, `R18` bloque) afectando a flujo, compresión, refrigeración, régimen seguro y resistencia estructural.
- Añadidos 10 motores donantes al catálogo (**30 swaps en total**): `b18c`, `f7r`, `z20let`, `4g63`, `ej20`, `n5e`, `m102`, `13b`, `asj` y `s62`, junto con cálculo de masa por arquitectura (rotativo 42 kg, bóxer 66 kg).
- Mejorado el visor 3D (`src/engineModel.ts`, `src/engine3d.ts`): junta de culata y distribución inspeccionables por separado, conjunto enfriador de aceite, compresor volumétrico Roots con correa y polea, acción **VACIAR** para despiece completo y lecturas vivas de temperatura y presión de aceite.
- Rediseñada la tienda de swaps en **cuadrícula visual de tarjetas** (`src/stock.ts`, `src/stock.css`) con ilustración vectorial por arquitectura, potencia, par, cilindrada, masa del motor, fiabilidad, ficha técnica de 6 métricas y compatibilidad con los coches del garaje.
- Verificados en local (`dist/` servido por HTTP): compilación `tsc + vite`, `physics.mjs` (1326 combinaciones), `engine-model.mjs`, `stock.mjs` en Chromium y WebKit, `engine-browser.mjs software`, `economy.mjs` y `comparison.mjs`.

## Bloque 3 · Vehículos, gráficos pixel art, físicas y sonido sintetizado
- Ampliado el catálogo de **43 a 58 vehículos** documentados en `src/cars.json` (`BMW M5 E34`, `Opel Manta B GSi`, `VW Corrado VR6`, `VW Polo G40`, `Audi Ur-Quattro 20V`, `Audi TT 1.8T Quattro`, `SEAT Córdoba SX 16V`, `Ford Sierra RS Cosworth`, `Ford Fiesta XR2i 16V`, `Peugeot 306 GTI-6`, `Renault Mégane 2.0 16V`, `Honda S2000 AP1`, `Nissan 350Z Z33`, `Toyota Celica GT-Four` y `Mercedes-Benz C36 AMG`), ampliando el máximo de plazas del garaje de 50 a 70.
- Añadidos **15 perfiles pixel art** originales y diferenciados (`src/profiles/bmw.ts`, `opel.ts`, `japan.ts`, `euro.ts`, `src/sprite.ts`), soporte generalizado de roadsters sin capota (`s2000`, `mx5`), bisagras de portón/capó en `lids` y protección contra coordenadas no finitas en `line()`.
- Implementada arquitectura de **5 cilindros en línea (`i5`)** con orden de encendido real `1-2-4-5-3` (144°) en el visor 3D (`src/engineModel.ts`), masa en `src/physics.ts`, tarjeta SVG en `src/stock.ts` y síntesis acústica en `src/audio.ts`.
- Refinada la física en pista (`src/race.ts`): carga aerodinámica progresiva dependiente de velocidad, reglaje de alerón y alerón estético, respuesta instantánea para compresor mecánico/G40 e influencia de la presión de neumáticos sobre rodadura y calentamiento.
- Mejorada la síntesis Web Audio (`src/audio.ts`): silbido de compresor volumétrico proporcional al régimen, realce de distribución/VTEC a altas vueltas, petardeos y burbujeo en retención según escape/ECU y fallos de encendido por desgaste de junta o distribución.
- Verificados: `npm run build`, `physics.mjs` (1796 combinaciones), `autovia-physics.mjs` (58 vehículos detenidos en tramo de seguridad), `engine-model.mjs` (58 vehículos y 30 donantes), `sprites.mjs` (58 modelos, 4988 variantes, `missing: []`, `dupes: []`, `hover: []`), `play.mjs`, `economy.mjs`, `garage.mjs`, `comparison.mjs`, `engine-browser.mjs software` y `stock.mjs`.

## Bloque 4 · Campaña (50 etapas), carreras por clase, mundo abierto y restauración
- Validación automatizada integral de las **50 etapas narrativas** (`tests/story-50.mjs`): 5 etapas de Salitre + 45 órdenes de capítulos 2–10 recorriendo ramas de decisión alternativas (`Puertas abiertas` y `La furgoneta`), entregas en Urdibai/Costa de Lur, prueba en banco (`dynoMatches`) y requisitos mecánicos.
- Ampliado `src/career.ts`: rival dinámico **Adaptado** desde todo el catálogo de 58 coches según clase (`D..S`) y preparación, **Copa por Categoría (`Clase D..S`)** de 3 rondas con trofeos/coronas acumulables en **Marcas** y premios escalados sin romper la Copa Regional clásica.
- Enriquecido el mundo abierto (`src/world.ts`): 3.ª actividad en el **Encuentro de Urdibai** (`[W] Sprint al Muelle · 34 s` punto a punto hasta Muelle 3), dos nuevos destinos activos en Costa de Lur (**Mirador · Subida al Faro** y **Varadero** con reparación/reserva de urgencia en ruta) y dos rutas de tráfico adicionales.
- Reequilibrada la economía de restauración y negocio (`src/workshop.ts`, `src/clients.ts`): compras en **Desguace** al 42 % con desgaste mecánico real, prima de reventa tras restauración limpia hasta un máximo estricto del 85 % (sin margen de reventa especulativa desde Mercado nuevo) y 3.er nivel de equipamiento en **Negocio** (**Elevador · 1.600 €**, 30 % de ahorro).
- Verificados: `npm run build`, `story-50.mjs`, `physics.mjs`, `routes.mjs`, `campaign.mjs`, `clients.mjs`, `play.mjs`, `economy.mjs` y `autovia.mjs`.

## Bloque 5 · Catálogo a 70 vehículos, 34 swaps y endurecimiento multijugador
- Ampliado el catálogo de **58 a 70 vehículos** (`BMW 2002 Turbo`, `Opel Lotus Omega`, `VW Scirocco II 16V`, `Audi RS2 Avant` I5 turbo, `SEAT Ibiza Cupra TDI` diésel `BPX`, `Ford Focus RS MK1`, `Peugeot 405 Mi16`, `Renault 21 Turbo`, `Honda CRX 1.6i-VT`, `Nissan 300ZX Z32 TT`, `Toyota MR2 Turbo SW20` con faros escamoteables y `Mercedes-Benz 500E` V8), ampliando el máximo del garaje y almacenamiento a **75 plazas**.
- Incorporados 4 motores donantes adicionales (**34 swaps en total**): `bpx` (TDI 160 CV transversal), `s38` (340 CV), `rr` (Audi 20V I5 turbo) y `m119` (V8 326 CV), con soporte diésel `BPX` en física, audio y visor 3D.
- Endurecido el servidor de salas (`online-server/hub.mjs`, `server.mjs`, `hub.test.mjs`) con validación de longitud mínima de paquete, expiración automática de salas inactivas y métricas en `/health`, además de comparativa de clase (`D..S`) y `CV/t` en sala (`src/multiplayer.ts`) y margen de espera realista en `tests/duels.mjs` para sondeos en vivo en Render.
- Verificada la regresión completa en local (`dist/`): `physics.mjs` (2454 configuraciones), `autovia-physics.mjs` (70 vehículos), `engine-model.mjs` (70×34), `story-50.mjs`, `sprites.mjs` (70 modelos, 6020 variantes, `missing: []`, `dupes: []`, `hover: []`), `online-server` (2/2), todas las pruebas Playwright en Chromium y WebKit (17/17 en verde) y ambas pruebas online reales contra Render (`WebKit ↔ Chromium DROP=1` + `DROP_DURING_RACE=1`).

## 15 de diciembre · Recuperación Gemini y revisión de publicación
- Conservados los ocho commits locales de desarrollo de Gemini y el commit local de la demo. Rama Gemini independiente; paquete experimental de 70 vehículos y 34 donantes.
- Corregida la discrepancia SHA-256 de manifest.json tras la conversión CRLF/LF de Git en Windows. `.gitattributes` protege los bytes de `preview/` y normaliza la fuente del manifiesto y del worker. Regenerado el identificador de caché del paquete.
- Añadidos `scripts/verify-preview.mjs` y `tests/preview-package.mjs`: comprobación de hashes en el árbol de trabajo e índice/commit, guardado aislado, URL del servidor, corrupción y reparación de caché, rechazo de actualización dañada, reutilización de recursos y navegación offline simulada.
- TypeScript 5.8.3 y pruebas del hub superadas; pruebas de física (2454 configuraciones), autovía (70 coches), modelos 3D (70×34), historia (50 etapas), rutas y clientes superadas usando un cargador TS de prueba alternativo. No se recompiló Vite: el archivo contiene bindings nativos de Windows, no Linux, y el entorno no puede descargar dependencias. Chromium bloqueó la navegación local; pendiente repetir las pruebas completas de navegador, PWA y Render en un entorno con acceso.
- La demo Gemini utiliza claves de guardado exclusivas `redline96.gemini.*` y `r96.gemini.dyno.*` para convivir con la beta anterior; fuentes de compilación, pruebas y paquete estático actualizados. Se conserva la compilación original salvo las claves y los metadatos de identidad; las firmas del paquete se han recalculado.

## Gemini · Corrección de carga del visor 3D
- El módulo de Three.js conservaba una importación al nombre original del bundle tras aislar las claves de guardado de Gemini. Añadido un módulo puente que reexporta el mismo bundle activo (sin inicializar una segunda partida), incorporado al manifiesto SHA-256 y nueva versión de caché. El verificador comprueba imports relativos y la entrada HTML real. Se mantienen los modelos, la física y los guardados. Pendiente prueba física en iPhone.

## Recuperación en preview-urdibai
- Desde b8a514d se incorporan las fuentes y pruebas de dc0099b, incluidas las de 6de7c52. Se reconstruye desde TypeScript con las claves de la beta existente. Se comprueban los imports relativos del visor, sin renombrar paquetes compilados.
- Pasan compilación, integridad de 25 recursos, recuperación PWA, 2454 configuraciones, 70 modelos, 34 donantes, 50 etapas, 100 encargos, rutas y pruebas del hub. Chromium con y sin WebGL y WebKit con WebGL pasan diagnóstico y reparación. La prueba espera la rotación real del lienzo antes de tocar.
- El RAR mencionado no está disponible en el entorno. Pendiente cotejar cambios ajenos a GitHub.

## Navegación horizontal y pruebas de conducción
- Verificados en Pages el paquete 7cb2798 y su worker. La publicación 3b30043 afectó únicamente a preview/.
- Garaje con siete accesos, diez tarjetas de pixel art, retorno por modo y acceso al banco desde Taller. Garaje abre la colección y Concesionario el mercado. El contador de Perfil usa el catálogo actual.
- Configuración específica de drag, rápida, copa, contrarreloj y entrenamiento. Se mantienen los récords de 1/8 de milla además de los 200 m. Inicio directo de drift y trazados, hora y lluvia en Urdibai. Lur conserva su requisito de progreso.
- Pasan compilación, física, autovía, historia, rutas, drag-setup, revisión de imports y caché simulada. Chromium, diez tarjetas distintas, controles de mando simulados, navegación y capturas de 667×375 a 1280×720 y vertical, accesos a zonas y meteorología.

## Tienda y laboratorio
- Navegación de 5ebb270 empaquetada en e88ffa3 y publicada en 8e2baa9 bajo /preview/. Comprobados SHA de 25 recursos y worker en Pages. Pasan Chromium y WebKit en entrenamiento, contrarreloj, drag, drift, mundo y trazados, además de campaña y actualización con retroceso por corrupción.
- Catálogo a pantalla completa con 34 ilustraciones originales, búsqueda y filtros, ficha 3D interactiva, despiece, sonido, encendido, curvas, pista, presupuesto y compatibilidad. Compra suelta o montada. Se conservan componentes y desgaste del motor saliente. Límite de 75 motores coherente entre interfaz y guardado.
- Visor integrado con rotación, zoom, cinemática por arquitectura y rotativo de dos rotores. Pasan TypeScript, física, modelos 70+34, tienda en ambos navegadores, laboratorio WebKit y alternativa Chromium sin WebGL. La punta usa 120 s de simulación. Se mantienen los módulos diferidos y el servidor de Render.

## Carrocerías · Primer lote
- Publicación a55498b limitada a /preview/, paquete 5cbeed6 de e3d329d. Verificados 25 recursos y worker en Pages. Pasan tienda hasta la plaza 75 en ambos navegadores, laboratorio Chromium con y sin WebGL y WebKit, PWA, economía y carrera.
- 11 BMW, 8 Opel, 3 Golf, 2 Civic, Supra y 3 Skyline con referencias en docs/. Nuevas proporciones, llantas de origen, neumáticos por perfil y detalles de interiores y aperturas. Corregidos cuatro enlaces. Script de láminas de serie, mismo color y aperturas.
- Pasan compilación, los 70 perfiles y 6020 variantes, garaje, vinilos, foto, apertura y recuperación de guardado en Chromium y WebKit, PWA sin conexión e integridad. Duelo en relay local Chromium y WebKit con interrupción en carrera, mismo resultado, reconexión y revancha. La consulta remota de salud de Render devolvió 502.
- Prueba de duelo offline corregida. Cerrar la sesión CDP usada para simular los dedos reactivaba navigator.onLine en Chromium. Conservando la sesión pasan duelo local, aviso de falta de internet, multitáctil, repetición y fantasma.

## 70 carrocerías y conexión pública
- El primer lote se comprobó en Pages, paquete 4ccffc6, publicación 9c211fc. Integrado el resto del catálogo con 15 japoneses, 12 franceses y Ford, 8 Audi y Mercedes y 7 SEAT y VW. Se corrigen 23 enlaces sin alterar las prestaciones, varios portones, el vano delantero del MR2 y el alerón del S15. Referencias y limitaciones en docs/.
- 70 estilos y 70 perfiles, 6020 variantes sin duplicados, ausencias o ruedas flotantes. Revisadas láminas Chromium y WebKit. Compilación, módulos y worker, apertura, foto, guardado, simulación y tienda en ambos navegadores. Confirmadas plazas 75 y rechazo de 76.
- La demo pública 4ccffc6 completó un duelo real con Chromium y WebKit en Render, reconexión antes y durante carrera, anulación sin registrar tiempo y revancha. El servicio había vuelto a estar live en b65be53. Se habilitó el origen exacto del WebView conservando Pages. Se reparó la espera de un único socket bloqueado y se probó el límite global de reintentos, cancelación y recuperación.

## Comprobación tras publicar los 70 perfiles
- Fuentes 38f7bd2, paquete 5089e41, Pages 1963dd5. SHA de los 25 recursos y del worker coinciden. El cambio está limitado a /preview/. El servidor gratuito responde en /health con protocolo 1. Tras activar el origen de Android se completó otra carrera desde la URL pública con Chromium y WebKit en dos perfiles, cortes de red en sala y en carrera, anulación sin registrar marcas, tiempos idénticos en la carrera válida y revancha.
- Pasan las diez tarjetas en cuatro tamaños y navegación de regreso con controles táctiles y mando simulado, ambos navegadores. Se mantiene la copia offline ante actualizaciones corruptas.
- android-release parte de 38f7bd2. APK de prueba, AAB para futura firma y configuración de Capacitor en esa rama. Primera ejecución de Actions corregida para usar platforms;android-37.0.

## Almacén completo e importación de copias
- Chromium y WebKit en Pages. Con 75 motores se ha montado el número 75 filtrando por M43. Se conserva el resto de las plazas, el biturbo y su desgaste del 77 %. La importación JSON de 76 unidades se rechaza sin modificar la partida y la de 75 se acepta. El sandbox conserva su copia independiente.
- Compilación, verificación de paquete, rollback PWA y cotejo de 25 recursos y worker en Pages correctos. No cambió ningún archivo del juego.
- GitHub Actions 50409863193 publicó el APK 0.96.2 de la rama independiente android-release. Se han verificado el APK y el AAB sin firma, incluidos sus módulos 3D. Duelo real en Render entre Pages y el juego Android servido en navegador, con caídas en la sala y en la manga y revancha. Registro de instalación nativa en esa rama.

## Taller · catálogo y banco 3D
- Unificada la identificación de sobrealimentación en src/induction.ts. El [1JZ-GTE](https://en.wikipedia.org/wiki/Toyota_JZ_engine#1JZ-GTE) de 363 Nm a 4800 rpm del catálogo corresponde a la generación con dos CT12A. El visor dibujaba uno y el catálogo dos. La sustitución por turbo, biturbo o compresor prevalece sobre la configuración original. Miniaturas de compresor por correa y G-Lader.
- Se muestran plazas ocupadas y capacidad total. Añadidos filtros específicos y flechas SVG en lugar de glifos ausentes. Pruebas de geometría en 70 modelos y 34 donantes, conversiones, filtros, regreso de Análisis y montaje en plaza 75. Validar siempre la importación JSON al cambiar el almacén.
- Publicación confirmada en b717f1f bajo /preview/ con código 89bbc9c y paquete e74c36a. Actions y Pages pasaron y coincidieron los hashes de los 25 recursos y el worker. La partida estable sigue separada.

## Curvas y controles horizontales
- src/swapBench.ts usa power y torque del simulador para leer ambos motores por rpm. Marcadores sincronizados, aviso de corte, valor accesible y posición retenida al cambiar de pestaña. Las pruebas de tests/stock.mjs comprueban unidades, toque, arrastre, teclado y límite individual. Lectura del 1JZ a 4800 rpm en Chromium y WebKit, 248 CV y 363 Nm a cuatro tamaños.
- src/navigation.css evita el recorte lateral de las tarjetas. tests/view.mjs verifica las diez ilustraciones, acceso por mando emulado, navegación en seis resoluciones y controles principales de al menos 32 píxeles CSS en horizontal en las pantallas comprobadas.

## Habitáculos BMW
- src/profiles/bmw.ts aporta cuatro interiores a la proyección opcional de src/sprite.ts. Los demás perfiles conservan su interior. Comparadas cinco posiciones de puerta, reflejos, jaula y tintado en Chromium y WebKit. Referencias y límites en docs/BMW.md.
- Pasan las 6020 variantes de 70 perfiles, sin duplicados, ausencias o pérdida de contacto con el suelo. Compilación, comprobación del paquete, importación 3D y pruebas PWA correctas.

## Comprobación de la entrega f63f57e
- Paquete baebf73 publicado en 863d15d. Sin cambios fuera de /preview/. Coinciden los SHA del worker y los 25 recursos. Pruebas de garaje, 6020 variantes, modo offline, retorno de actualización defectuosa e importación diferida superadas.
- Curvas de Pages en Chromium y WebKit a 667×375, 960×360, 1366×768 y 390×844, 1JZ con 248 CV y 363 Nm a 4800 rpm. Duelo desde Pages con el juego de Android en navegador y servidor de Render real. Cortes en lobby y carrera, anulación sin registro, nueva carrera con tiempos iguales y revancha.
- Añadida opción --doors a scripts/review-cars.mjs y probada en Chromium y WebKit con cuatro perfiles. Mantiene el modo original sin argumentos.

## Comprobación pública de la PWA y Android 0.96.3
- Ejecutado tests/pwa.mjs contra la URL pública con un perfil limpio de Chromium. Manifest, alcance de preview, instalación disponible, caché d1fc77e3, sesión sin red con compra persistente, visor 3D y mundo abierto correctos. Sin errores de consola ni guardado en la clave de producción.
- GitHub Actions 50478660792 en android-release generó el APK firmado para pruebas y el AAB sin firma a partir de cc35025. Descarga y SHA-256 verificados. Los archivos integrados en ambos paquetes coinciden con la compilación local. Solo difieren respecto a la web los adaptadores de plataforma dentro de src.

## Cierre de la verificación Android 0.96.3
- Android 15 emulado, 1920 × 1080, ejecución 50479272455. Descarga pública, modo avión, garaje, Jugar, Drag, Atrás, taller, visor 3D con arranque del M43, despiece y reinicio correctos. Un mensaje interno de Chromium sobre la semilla de variaciones, sin errores de consola de Capacitor ni cierres fatales. Ficha en español con icono, gráfico y siete capturas guardada en android-release 9e68bde.
- Repetición del recorrido integral de tests/stock.mjs directamente en Pages en ambos navegadores superada. Revisada la lámina de partida de las berlinas E36 y variantes E46, siguiente lote para sustituir los asientos genéricos. La orden --doors se ha probado con sus cuatro identificadores reales.
