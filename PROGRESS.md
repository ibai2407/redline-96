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

## UX · Bloque 1: Central de Urdibai y Academia REDLINE
- Identidades visuales, tarjetas, estados, recompensas, confianza, contabilidad y guías breves interactivas para Historia, Encargos, Equipo, Mensajes y Negocio. Guías reutilizables para el resto de interfaces, progreso de aprendizaje local independiente del guardado de campaña.
- Añadidas regresiones de guías y resumen de oportunidades. Pendiente integrar accesos globales y validación de CI, visual y móvil.

## UX · Bloque 2: ayuda contextual, atajos y aprendizaje mecánico
- Accesos directos a Encargos, Equipo y Negocio desde garaje tras desbloquear Urdibai. Navegación con subtítulos, oportunidades y ayudas reabribles; guías inline no bloqueantes en menús y ayuda de escena local pausada en motor/banco/conducción. No se pausa ni altera una carrera online.
- Explicaciones de función, beneficio y riesgos para las 30 piezas, servicio y recambios; indicaciones para todos los reglajes. Contenedores del teléfono ajustados al escenario escalado, navegación táctil y controles de ayuda con teclado.
- Pendiente validar compilación, automatización de regresión, capturas y dispositivos físicos.

## UX · Bloque 3: aprendizaje práctico y móvil
- Primeros pasos visibles en garaje, consejos para cumplir encargos, pistas de presupuesto calculadas desde la simulación sin modificar el trabajo y explicación de objetivos incumplidos. Conservación de scroll al cambiar operaciones, objetivos de pulsación física de 44 px y texto más legible en móvil.

## UX · Verificación automatizada
- Añadido tests/ux.mjs: recorridos de navegador en escritorio Chromium, móvil Chromium y WebKit, comprobación de desbordamiento horizontal, tutoriales, filtros, taller, conservación de guardado y capturas. Requiere compilar con claves aisladas de beta. No equivale a pruebas físicas.
- Ayuda de multijugador no borra códigos de invitación al cerrarse.

## UX · Revisión de capturas y pulido
- CI 49270956736 superó física, 24 trabajos, 100 encargos, 26 guías, 30 piezas, reglajes y recorridos en Chromium escritorio/móvil y WebKit móvil. Capturas revisadas: se redujo la ocupación de ayuda en listas densas, se destacan controles sugeridos y se dibuja un fotograma antes de retirar la carga en WebKit. Ampliadas comprobaciones de primer fotograma y ayuda compacta; pendiente segunda CI y publicación.

## Escuela REDLINE · recorrido práctico de seis pasos
- Nuevo tutorial opcional de ~5 minutos, con coche y saldo de prácticas temporales, compra real de admisión, carrera de 100 m con objetivos de calentamiento/salida, cobro de encargo, confianza y trabajo de cliente. Usa sistemas reales de física, encargos y presupuesto; no registra partidas ni telemetría de prácticas. Acceso inicial y repetición desde garaje/ajustes. Pendiente CI y comprobación visual.

- Pruebas añadidas: completar las seis etapas en escritorio y móviles emulados, comparar guardado y telemetría byte a byte, repetir y salir del tutorial. Se conserva la entrada permanente en Ajustes para evitar saturar la barra móvil.
