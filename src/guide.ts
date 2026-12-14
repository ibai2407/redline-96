import { btn, hot } from './ui'
import { icon } from './icons'

// Separate from the campaign: dismissing help never changes money, unlocks or save slots.
// The beta build namespaces this key along with the other local keys.
const key = 'redline96.guide.v1'
type Lesson = [string, string]
export type Guide = { title: string; icon: string; steps: Lesson[] }
export const guides: Record<string, Guide> = {
 garage: { title:'Tu primer proyecto', icon:'garage', steps:[
 ['Empieza por Historia','June te propone la primera entrega. La campaña te enseña a conducir, mejorar tu coche y ganar dinero.'],
 ['Elige una actividad','Garaje compra coches; Taller mejora y repara; Estética cambia el diseño. Banco mide prestaciones; Conducir explora; Correr compite.'],
 ['Cuida tu coche','El combustible y el estado aparecen junto al garaje. Reposta y repara en Taller → Servicio. Tu progreso se guarda localmente.']] },
 market:{title:'Compra y restaura',icon:'garage',steps:[
 ['Selecciona un coche','Mis coches muestra tu colección. Mercado permite comprar coches; Desguace ofrece proyectos dañados más baratos; Subasta tiene pujas.'],
 ['Compara antes de pagar','Revisa potencia, masa, motor, estado, precio y plazas libres. Un coche ligero puede acelerar mejor que otro más potente.'],
 ['Elige tu coche activo','En Mis coches pulsa Conducir para usarlo. Amplía plazas si necesitas espacio. Al vender un coche también vendes sus piezas.']]},
 shop:{title:'Prepara sin gastar a ciegas',icon:'shop',steps:[
 ['Piezas y comparación','Elige una familia y una pieza. Compara el coche actual con la propuesta antes de pulsar Instalar.'],
 ['Equilibra el motor','Más turbo exige combustible, refrigeración e internos resistentes. Si sube el riesgo, baja la presión o mejora esos sistemas.'],
 ['Más herramientas','Swaps contiene motores y recambios. Ajustes guarda reglajes. Servicio diagnostica desgaste y reposta. Motor 3D permite inspeccionar componentes.']]},
 stock:{title:'Motores y recambios',icon:'engine',steps:[
 ['Comprueba el destino','Compatibles muestra motores que puedes montar en tu coche. Tienda permite comprar motores sueltos; Almacén conserva los que ya tienes.'],
 ['Prepara antes de montar','En Almacén puedes mejorar, revisar o reconstruir un motor. Montar guarda el motor saliente con sus mejoras y desgaste.'],
 ['Intercambia piezas','Recambios permite guardar, vender o instalar una pieza en un coche o motor compatible. Las piezas usadas conservan su desgaste.']]},
 tuning:{title:'Reglajes y configuraciones',icon:'dyno',steps:[
 ['Elige un perfil','Usa Drag, Drift, Circuito, Montaña o Velocidad como punto de partida. Guarda ajustes para aplicarlos al coche.'],
 ['Cambia una variable','Compara la curva y los indicadores. Un grupo final corto favorece aceleración; uno largo puede aumentar la velocidad punta.'],
 ['Vigila el riesgo','El turbo a 0 usa el control automático. Presión, mezcla y corte deben respetar los márgenes de combustible e internos. Prueba en Banco.']]},
 service:{title:'Diagnostica y repara',icon:'shop',steps:[
 ['Lee los síntomas','Desgaste alto en rojo indica una avería grave. El diagnóstico identifica el componente y su presupuesto.'],
 ['Repara lo necesario','La carrocería, las piezas usadas y el desgaste individual son conceptos distintos. Selecciona cada avería o revisa todos los sistemas.'],
 ['Comprueba el combustible','Reposta antes de correr. Si no tienes dinero y el depósito está vacío, el servicio ofrece una pequeña reserva de emergencia.']]},
 motor:{title:'Explora el motor 3D',icon:'engine',steps:[
 ['Inspecciona','Arrastra para girar y toca una pieza para seleccionarla. Usa las vistas y el zoom para explorar.'],
 ['Diagnostica','La información de la pieza explica su función y desgaste. En una vista de prueba no puedes pagar reparaciones.'],
 ['Repara y monta','En el motor propio desmonta el componente indicado antes de confirmar la reparación. Vuelve a montarlo al acabar.']]},
 dyno:{title:'Lee el banco de potencia',icon:'dyno',steps:[
 ['Realiza una pasada','Inicia la prueba para medir cómo responde el motor a lo largo del régimen. El banco individual no consume dinero de juego.'],
 ['Interpreta las curvas','CV es potencia; Nm es par. Una buena curva depende de la disciplina, no solo del pico de CV.'],
 ['Compara y ajusta','Cambia una pieza o reglaje, guarda y repite. Vigila temperatura y riesgo; compara las dos últimas pasadas.']]},
 style:{title:'Diseña tu coche',icon:'style',steps:[
 ['Personaliza','Elige color, llantas, carrocería y demás opciones. La vista previa se actualiza sin cobrarte.'],
 ['Crea tu vinilo','Abre Editor de vinilos para crear tu diseño por capas. Revisa los cambios antes de salir.'],
 ['Aplica o descarta','Aplicar muestra el coste total. Restaurar descarta la propuesta; los cambios no se instalan hasta confirmar.']]},
 race:{title:'Tu primera carrera',icon:'race',steps:[
 ['Elige la prueba','Duelo permite elegir distancia, rival, clima y tipo de salida. Copa son tres rondas. Marcas muestra tiempos locales.'],
 ['Prepara la salida','Mantén GAS para calentar neumáticos; suelta, pulsa LISTO y espera al verde. Acelerar antes sin embrague causa salida falsa.'],
 ['Aprende con cada pasada','Empieza en automático. Después prueba manual; cambia cerca de la zona útil del motor. Revisa resultados y telemetría.']]},
 drag:{title:'Controles de drag',icon:'race',steps:[
 ['Salida','Calienta ruedas con GAS, pulsa LISTO y espera el verde. No aceleres antes salvo con embrague pisado.'],
 ['Conducción','En manual usa las flechas de marcha o los botones táctiles. El nitro solo funciona si está instalado.'],
 ['Termina','Cruza la meta y revisa reacción, tiempo y velocidad. El desgaste y la temperatura pueden reducir prestaciones.']]},
 multi:{title:'Juega con otra persona',icon:'team',steps:[
 ['Elige cómo jugar','Usa el modo local o crea una sala privada online. En online ambos necesitáis conexión.'],
 ['Comparte la invitación','Quien crea la sala comparte el código; el otro lo introduce en Tengo invitación. Ambos eligen coche y confirman cuando estén listos.'],
 ['Si falla la conexión','Comprueba el código y la red. Usa Reconectar si aparece esa opción. Las salas no son todavía una clasificación mundial.']]},
 world:{title:'Explora Urdibai',icon:'world',steps:[
 ['Muévete','Usa los controles táctiles o W/A/S/D. Frena antes de una curva; mantén el control para evitar daños.'],
 ['Abre el mapa','Pulsa M o el botón del mapa. Busca el destino de tu misión, servicios y pruebas de la región.'],
 ['Interactúa','Detente cerca de los puntos señalados y usa E o el botón de interacción. Reposta si baja el combustible.']]},
 story:{title:'Tu historia',icon:'message',steps:[
 ['Sigue el objetivo','Lee la petición y el objetivo de cada etapa. El botón principal te lleva al mapa, taller o carrera necesarios.'],
 ['Toma decisiones','Las respuestas pueden modificar dinero y confianza de los personajes; lee las condiciones antes de elegir.'],
 ['Desbloquea Urdibai','Completa Salitre y abre el capítulo 2. Tendrás Encargos, Equipo y Negocio con oportunidades adicionales.']]},
 jobs:{title:'Gana recompensas con encargos',icon:'jobs',steps:[
 ['Busca un objetivo','Los encargos secundarios son opcionales. Se desbloquean por capítulo y piden coches, piezas, carreras o logros.'],
 ['Cumple el requisito','Cada tarjeta explica qué necesitas. Cambia de coche o prepara el actual; el filtro Listos reúne las recompensas disponibles.'],
 ['Cobra una sola vez','Pulsa Cobrar para recibir el dinero, 15 REP y 1 punto de confianza con su contacto. Los encargos cobrados quedan registrados.']]},
 team:{title:'Construye relaciones',icon:'team',steps:[
 ['Conoce a tus contactos','June representa el taller, Unai la competición y Koldo los astilleros. Consulta su confianza y el calendario.'],
 ['Gana confianza','Completa encargos locales y trabajos de clientes o elige respuestas de historia que mejoren tu relación.'],
 ['Influye en el final','Las decisiones sobre el local y la confianza pueden cambiar el desenlace de la historia. La barra orienta; los puntos no tienen un máximo fijo.']]},
 business:{title:'Gestiona el taller',icon:'cash',steps:[
 ['Lee el pedido','El vehículo pertenece al cliente y no a tu garaje. Cada trabajo tiene factura y objetivos técnicos.'],
 ['Prepara un presupuesto','Marca operaciones y mira la columna Previsto. El verde indica objetivo cumplido. Puedes probar sin gastar.'],
 ['Entrega e invierte','Cuando todos los objetivos se cumplan y el coste no supere la factura, entrega. El beneficio es factura menos material; el equipo reduce costes futuros.']]},
 messages:{title:'Mensajes y decisiones',icon:'message',steps:[
 ['Revisa el historial','La bandeja muestra las conversaciones de etapas ya abiertas.'],
 ['Recuerda tus respuestas','Las decisiones previas aparecen junto a los mensajes; vuelve a Historia para avanzar.']]},
 settings:{title:'Ajusta y protege tu partida',icon:'settings',steps:[
 ['Personaliza','Ajusta audio, partículas y controles. Reduce efectos si tu móvil se calienta.'],
 ['Haz una copia','Exportar descarga un JSON. Importar valida una copia y pide confirmación antes de sustituir la partida.'],
 ['Juega a tu ritmo','Instalar prepara la PWA; Sandbox tiene dinero ilimitado y guardado independiente. Volver a campaña recupera tu progreso.']]},
 app:{title:'Instala REDLINE / 96',icon:'settings',steps:[
 ['Instala desde el navegador','Abre la opción de instalación o añadir a pantalla de inicio. Sigue las instrucciones de tu dispositivo.'],
 ['Comprueba el paquete','Espera a que el juego confirme los recursos sin conexión. El modo individual puede usarlos; online necesita red.'],
 ['Actualiza con seguridad','Cierra las ventanas antiguas si existe una actualización pendiente. Exporta una copia de tu partida antes de cambios importantes.']]},
 controls:{title:'Elige tus controles',icon:'settings',steps:[
 ['Teclado','Pulsa una acción y después la nueva tecla. Restablecer recupera la configuración inicial.'],
 ['Móvil y mando','Los controles táctiles aparecen en las escenas. En mando usa gatillos, cruceta y botones indicados.']]},
 result:{title:'Interpreta tu resultado',icon:'race',steps:[
 ['Compara tiempos','Reacción es el tiempo hasta salir; tiempo total incluye la reacción. La velocidad de meta no es la máxima.'],
 ['Mejora la siguiente pasada','Abre Telemetría si está disponible. Si hubo salida falsa, espera al verde o usa el embrague. Repara si baja el estado.']]},
 telemetry:{title:'Aprende de tus tiempos',icon:'dyno',steps:[
 ['Revisa la pasada','Compara las mediciones registradas para detectar salidas lentas, pérdidas de velocidad o problemas de cambio.'],
 ['Cambia una sola cosa','Modifica el reglaje o componente en Taller, repite la prueba y compara con una referencia equivalente.']]},
 profile:{title:'Tu trayectoria',icon:'star',steps:[
 ['Revisa tu progreso','REP aumenta el nivel. Victorias, colección y marcas resumen tu recorrido.'],
 ['Consulta tus logros','El historial conserva tus carreras; los retos señalan objetivos todavía pendientes.']]},
 ranking:{title:'Marcas personales',icon:'race',steps:[
 ['Compara condiciones','Las marcas dependen de distancia, clima, salida y categoría. Compara resultados equivalentes.'],
 ['Supera tu registro','Las clasificaciones son locales: vuelve a correr con una preparación o salida mejor.']]},
 photo:{title:'Fotografía',icon:'style',steps:[['Elige iluminación','Prueba los estilos disponibles y guarda una foto del coche. Los cambios de luz no modifican prestaciones.']]},
}
const steps = new Map<string, number>()
let remembered: Record<string, boolean> | undefined
function seen() {
 if (!remembered) {
  try {
   const value = JSON.parse(localStorage.getItem(key) || '{}')
   remembered = value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch { remembered = {} }
 }
 return remembered!
}
export function guideSeen(id: string) { return seen()[id] === true }
export function finishGuide(id: string) {
 seen()[id] = true
 steps.delete(id)
 try { localStorage.setItem(key, JSON.stringify(seen())) } catch {}
}
export function replayGuide(id: string) {
 delete seen()[id]
 steps.set(id, 0)
 try { localStorage.setItem(key, JSON.stringify(seen())) } catch {}
}
export function guideStep(id: string) { return Math.min(steps.get(id) || 0, (guides[id]?.steps.length || 1) - 1) }
export function nextGuide(id: string) {
 const g = guides[id]
 if (!g) return
 if (guideStep(id) === g.steps.length - 1) finishGuide(id)
 else steps.set(id, guideStep(id) + 1)
}
// Non-modal teaching: the underlying game stays usable. Help can be replayed.
export function guideInline(id: string, render: () => void, always = false) {
 const g = guides[id]
 if (!g) return ''
 if (guideSeen(id)) return always
  ? '<div class="guide-replay">'+btn('Cómo funciona',()=>{replayGuide(id);render()},'guide-link','aria-label="Repetir tutorial"')+'</div>' : ''
 const n = guideStep(id), [title, body] = g.steps[n]
 return '<aside class="guide-inline" aria-label="Tutorial de '+g.title+'"><div class="guide-copy"><small>GUÍA RÁPIDA · '+(n+1)+'/'+g.steps.length+'</small><strong>'+title+'</strong><span>'+body+'</span></div><div class="guide-actions">'+
 (n?btn('Anterior',()=>{steps.set(id,n-1);render()},'guide-link','aria-label="Paso anterior del tutorial"'):'')+
 hot(n+1===g.steps.length?'Entendido':'Siguiente paso',()=>{nextGuide(id);render()})+
 btn('Omitir',()=>{finishGuide(id);render()},'guide-link','aria-label="Omitir tutorial"')+'</div></aside>'
}
// Dense workshop lists keep their first real controls visible; the full
// interactive lesson is only one tap away.
export function guidePrompt(id:string,render:()=>void,open:()=>void){
 const g=guides[id]
 if(!g||guideSeen(id))return ''
 return '<aside class="guide-compact"><div><small>GUÍA RÁPIDA</small><b>'+g.title+'</b></div>'+
 btn('Ver guía',open,'guide-link','aria-label="Abrir tutorial contextual"')+
 btn('Omitir',()=>{finishGuide(id);render()},'guide-link','aria-label="Omitir tutorial"')+'</aside>'
}
export function guideDialog(id:string, render:()=>void, close:()=>void) {
 const g=guides[id] || guides.garage
 const n=guideStep(id), [title,body]=g.steps[n]
 return '<div class="guide-overlay"><div class="guide-dialog" role="dialog" aria-modal="true" aria-label="Ayuda de '+g.title+'" tabindex="-1"><div class="guide-dialog-head">'+icon(g.icon,54)+'<div><small>ACADEMIA REDLINE</small><h2>'+g.title+'</h2></div></div><div class="guide-progress" aria-label="Paso '+(n+1)+' de '+g.steps.length+'">'+g.steps.map((_,i)=>'<i class="'+(i<=n?'done':'')+'"></i>').join('')+'</div><small>PASO '+(n+1)+' / '+g.steps.length+'</small><h3>'+title+'</h3><p>'+body+'</p><div class="row wrap">'+(n?btn('Anterior',()=>{steps.set(id,n-1);render()}):'')+hot(n+1===g.steps.length?'Entendido':'Siguiente paso',()=>{nextGuide(id);if(guideSeen(id))close();else render()})+btn('Cerrar ayuda',()=>{finishGuide(id);close()})+'</div></div></div>'
}
