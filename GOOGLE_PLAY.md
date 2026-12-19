# Preparación de Google Play

Borrador interno para la persona que publicará REDLINE / 96. La cuenta, la ficha pública, la política de privacidad y la declaración de seguridad de datos siguen pendientes. No se envía nada a la tienda desde GitHub.

## Paquetes y firma

| Uso | Identificador | Distribución |
| --- | --- | --- |
| Pruebas | `com.urdibai.redline96.preview` | APK firmado temporalmente en GitHub Releases |
| Producción prevista | `com.urdibai.redline96` | Android App Bundle con firma de subida propia |

El APK experimental se instala por separado. La partida se traslada desde Ajustes mediante la exportación e importación del JSON. Cada compilación de pruebas puede tener una firma diferente. Antes de desinstalar guarda el JSON fuera de la aplicación.

1. Confirmar la disponibilidad del identificador y revisar el SDK objetivo exigido al enviar. Para esta compilación se usaron API 37 y mínimo 26.
2. Revisar la distribución en Android físico, incluyendo permisos efectivos, notch, botón Atrás, auriculares, multitáctil, suspensión, arranque en modo avión y dos jugadores en redes distintas.
3. Preparar y respaldar fuera de Git la clave de subida. Aplicar las variables de ANDROID.md y un código de versión mayor que el último del canal. Compilar con `./gradlew :app:bundleRelease` desde android/ y comprobar con `jarsigner -verify`. El AAB de comprobación de Actions carece de firma.
4. Revisar licencias, clasificación de contenido, audiencia, requisitos de prueba y declaraciones en Play Console. Someter a revisión el contenido visual y las referencias a marcas y vehículos.
5. Con autorización del titular, probar primero el AAB firmado en un canal interno. Validar la conservación de la partida al actualizar dos versiones con la misma firma.

## Inventario técnico de datos

| Función | Comportamiento del código revisado | Comprobar antes de publicar |
| --- | --- | --- |
| Partida individual | Progreso, ajustes, garaje, historial de duelos y telemetría se guardan en el almacenamiento local del WebView. | Política de copia de Android, borrado y restauración en otro dispositivo. |
| Sala privada | El servicio de Render recibe por WSS el rol y el código de la sala. El rival recibe el coche activo, su configuración, opciones de carrera, controles por pasos de simulación y un resumen del resultado. | Revisar los campos de matrícula y vinilo personalizado. El vinilo puede viajar si la configuración cabe en el mensaje. |
| Infraestructura | El servidor mantiene las salas en memoria y retira la sala al salir el anfitrión. La conexión pasa por infraestructura de Render. | Confirmar tratamiento y plazos de conservación de registros técnicos y direcciones IP con el proveedor. WSS cifra el transporte. |
| Importación y exportación | El usuario elige un JSON mediante el selector del sistema. El juego escribe la copia o foto en su caché y abre el menú de compartir del dispositivo. | Destinos de los archivos, duración de copias temporales y funcionamiento con la aplicación de archivos del sistema. |

Revisar de nuevo src/state.ts, src/multiplayer.ts, src/network.ts, src/androidApp.ts, el manifiesto combinado, los complementos y online-server en la rama online-websocket antes de rellenar los formularios. Este inventario describe el código y deja abiertas las decisiones legales y las de tratamiento de datos del proveedor.

## Material reproducible

Los textos e imágenes de borrador están en `fastlane/metadata/android/es-ES`. Para generar el gráfico de portada desde el garaje, la tipografía y el E30 del juego usa `node scripts/play-feature.mjs` con Chromium de Playwright instalado. Conserva solo capturas revisadas del APK en horizontal. Quita el canal alfa opaco sin escalar las capturas. Ejecuta `node scripts/check-play-metadata.mjs` para comprobar los límites de caracteres, el icono, el gráfico y la galería. Las comprobaciones locales de formato no sustituyen la revisión de Play.
