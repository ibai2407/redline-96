# Duelos de REDLINE / 96

## Jugar

1. Abre la [demo experimental](https://ibai2407.github.io/redline-96/preview/) en ambos dispositivos. Deja que termine la descarga. Si se ha publicado una actualización, cierra las demás pestañas del juego y vuelve a entrar.
2. Elige un coche en el garaje. Entra en **Correr → 1 contra 1 → En línea**.
3. J1 crea una sala y comparte el código de diez caracteres. J2 introduce la invitación y pulsa **Unirme**. Se admiten espacios, guiones y minúsculas. Mantén el juego abierto en ambos dispositivos.
4. J1 elige distancia, hora, clima y cambio. Se puede inspeccionar la ficha del otro coche. Ambos confirman **Estoy listo** en la sala y de nuevo en la parrilla. Acelera al encenderse el verde.
5. Cada pantalla muestra el tiempo de respuesta de ida y vuelta estimado en milisegundos. Tras confirmar ambos resultados, se puede pedir la revancha o salir.

En un móvil juega en horizontal. En teclado, J1 usa W para acelerar, C para el embrague, F para el nitro y A/D para cambiar. J2 usa ↑, ↓, L y ←/→. Intro confirma la salida. En modo local, dos jugadores pueden usar el mismo teclado, dos mandos o la pantalla táctil. El duelo local, las repeticiones y los fantasmas están disponibles sin conexión después de instalar el paquete.

## Sincronización y límites

- El servicio de [Render](https://redline96-online.onrender.com/health) gestiona invitaciones privadas por WebSocket seguro. La dirección predeterminada es `wss://redline96-online.onrender.com/ws`. El servidor gratuito puede tardar en despertar. Las salas solo existen en memoria.
- Comparte el código con alguien de confianza. Al entrar se transmite la configuración del vehículo activo, incluida la matrícula. Los reglajes guardados como perfiles, el dinero y el avance de campaña no viajan. Si la ficha ocupa más de 12 000 caracteres se omite el vinilo para respetar el límite de mensajes.
- Ambos navegadores intercambian entradas numeradas del acelerador, embrague, cambio y nitro. Calculan la física a 60 pasos por segundo con el mismo orden y comparan ganador, salida falsa, tiempo y velocidad de meta. Si hay discrepancias se anula la manga. El servidor de salas limita el tamaño y la frecuencia de mensajes, pero todavía no ejecuta una simulación autoritativa.
- El teléfono intenta recuperar la sala cuando vuelve la conexión. Un corte durante una carrera anula la manga si interrumpe la sincronización. No se repone un vehículo con IA. Si J2 sale, J1 puede utilizar el mismo código. Si J1 sale, la sala desaparece y J2 debe volver a unirse cuando se abra otra sala.
- Las marcas guardan los cinco mejores registros del dispositivo, incluidos ambos carriles, por distancia y pista seca o mojada. Se conservan hasta seis repeticiones según su tamaño. Los duelos no alteran premios ni desgaste. Todavía no hay clasificación mundial.

## Verificación

Para probar el servidor del repositorio en la misma máquina, instala sus dependencias y habilita el origen local únicamente en la sesión de desarrollo. Ejecuta cada proceso en su propia terminal desde la raíz.

```sh
npm ci --prefix online-server
npm test --prefix online-server
PORT=5361 ALLOWED_ORIGINS=http://localhost:5362 npm start --prefix online-server
VITE_REDLINE_RELAY_URL=ws://localhost:5361/ws npm run dev -- --port 5362
URL=http://localhost:5362/ MOBILE=1 DROP=1 node tests/duels.mjs online
```

En producción la URL del servidor debe usar WSS. El servidor acepta por defecto el origen de GitHub Pages. La prueba de dos clientes se ejecuta en perfiles temporales de Playwright. Cada orden abre y cierra sus propias salas, sin utilizar partidas reales.

```sh
# Vista publicada y servidor público
URL=https://ibai2407.github.io/redline-96/preview/ MOBILE=1 DROP=1 node tests/duels.mjs online

# Comprobación antes de publicar, usando la compilación local con el servidor público.
# Solo se interceptan recursos HTTP estáticos de la demo en el navegador de prueba.
npm run build
URL=https://ibai2407.github.io/redline-96/preview/ FRONT_DIR=dist node tests/duels.mjs online

# Modo local sin conexión desde una compilación servida en localhost
URL=http://localhost:3000/ OFFLINE=1 node tests/duels.mjs
```

`DROP=1` interrumpe la red del invitado en la sala y comprueba la recuperación del clima y los dos vehículos. `MOBILE=1` cambia las dimensiones de pantalla durante la sesión y utiliza gas táctil en Chromium. La emulación no prueba la cobertura, el cambio de antena o el consumo en un teléfono físico.
