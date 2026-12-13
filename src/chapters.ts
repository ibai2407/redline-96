import { current, p } from './state'
import { stats } from './physics'
import type { Car, Result } from './types'

export const titles = [
  'El polígono',
  'Hierro y gasolina',
  'Los reyes de la montaña',
  'Más allá de Urdibai',
  'La guerra de talleres',
  'El campeonato del norte',
  'Proyecto imposible',
  'Viejas cuentas',
  'REDLINE',
]
export const contacts = ['June · Taller Itsas', 'Unai · Marea Roja', 'Koldo · Astilleros']

type Choice = { label: string; trust: [number, number, number]; bonus?: number }
type Order = {
  title: string
  from: number
  message: string | (() => string)
  goal: string
  pay: number
  check?: (c: Car) => boolean
  page?: string
  race?: {
    id: string
    meters: number
    roll?: boolean
    rain?: boolean
    night?: boolean
    parts?: Record<string, number>
    pass?: (r: Result) => boolean
  }
  options?: Choice[]
  destination?: string
  threshold?: number
  rewardCar?: string
}
const job = (
  title: string,
  from: number,
  message: Order['message'],
  goal: string,
  pay: number,
  task: Partial<Order>,
): Order => ({ title, from, message, goal, pay, ...task })
const pick = (label: string, trust: Choice['trust'], bonus = 0) => ({ label, trust, bonus })
const has = (c: Car, ...ids: string[]) => ids.every((id) => c.parts[id] > 0)
const clean = (c: Car) => stats(c).risk < 0.01
export const orders: Order[] = [
  // 2. Dos talleres de la ría comparten una única línea de crédito.
  job(
    'Turno de noche',
    0,
    () =>
      p.route === 1
        ? 'Koldo me ha mandado el recibo de aquella admisión. Los de Box 7 ofrecen alquilarnos el elevador por las noches. Unai necesita esas mismas horas para su gente.'
        : 'Koldo dice que cuidaste bien las gomas. Unai necesita el elevador para el equipo y Box 7 ofrece pagar por esas mismas horas. Tendremos que elegir.',
    'Decide quién tendrá las llaves del taller.',
    350,
    { options: [pick('Unai · confianza', [1, 2, 0]), pick('Box 7 · +900 €', [0, -1, 1], 900)] },
  ),
  job(
    'Nave cuatro',
    2,
    'La calle de las prensas sigue sin placas. Busca el taller naranja al suroeste. Le he dejado al encargado los planos del colector de tu coche.',
    'Llega al Taller del polígono en conducción libre.',
    650,
    { destination: 'shop' },
  ),
  job(
    'La lanzadera',
    1,
    'Maialen, la aprendiz del turno de tarde, pierde medio segundo al salir. Dale una referencia con tu coche. El crono se para en cien metros.',
    'Reacciona en 0,75 s o menos y termina la prueba.',
    900,
    { race: { id: 'corsaa', meters: 100, pass: (r) => r.reaction <= 0.75 } },
  ),
  job(
    'Una garganta más',
    0,
    'La junta del colector fugaba por un borde. Maialen ha repasado el plano y quiere que estrenes su primera pieza. Si queda bien, montaremos una serie pequeña.',
    'Monta colectores y escape en el mismo coche.',
    1200,
    { check: (c) => has(c, 'headers', 'exhaust') },
  ),
  job(
    'La última prensa',
    1,
    'El jefe de Box 7 lleva un Ibiza azul con el turbo de serie. Dice que una aprendiz no puede fabricar nada que le dé alcance. Maialen está escuchando por radio.',
    'Vence al Ibiza en 201 m de noche.',
    2300,
    { race: { id: 'ibiza', meters: 201.168, night: true, parts: { tires: 1 } } },
  ),
  // 3. La restauración produce un coche real, conservado por el jugador.
  job(
    'Lote 47',
    2,
    'Han llamado del desguace. Un Kadett que corría con el padre de June va a la prensa. Ya he pagado la grúa. Tú trae los papeles.',
    'Acércate al Desguace para recuperar el Kadett GSi.',
    1000,
    { destination: 'scrap', rewardCar: 'kadett' },
  ),
  job(
    'Años de agua',
    0,
    'Qué olor a humedad. El asiento de atrás tiene hasta mejillones. Vamos a revisar la mecánica antes de pensar en la carrocería.',
    'Selecciona el Kadett y déjalo con al menos 95 % de estado en Servicio.',
    1650,
    { check: (c) => c.id === 'kadett' && c.damage <= 5 },
  ),
  job(
    'Bajo la pintura',
    0,
    'Al lijar el portón ha salido un dorsal. Mi aita siempre decía que el número lo escogía su copiloto. Era Koldo, aunque hace veinte años que no se hablan.',
    'Personaliza la matrícula del Kadett y añade un vinilo.',
    850,
    {
      check: (c) => c.id === 'kadett' && !!c.look.decal && !!c.look.plate && c.look.plate !== 'BI 0096',
      page: 'style',
    },
  ),
  job(
    'La guantera',
    2,
    'Ese cuaderno con la columna de gastos lo llevaba yo. Hay una hoja arrancada, justo la del último rally. Quería enseñárselo a June en persona.',
    'Decide a quién entregas el cuaderno.',
    300,
    { options: [pick('Dárselo a June', [2, 0, -1]), pick('Dejar que hable Koldo', [0, 0, 2])] },
  ),
  job(
    'Segunda vida',
    2,
    'En la copa de la ría todos se reían de la tracción delantera hasta que apareció este Opel. A ver si todavía nos echa una mano.',
    'Gana al Golf GTI desde 50 km/h con el Kadett.',
    2400,
    { check: (c) => c.id === 'kadett', page: 'market', race: { id: 'golf', meters: 402.336, roll: true } },
  ),
  // 4
  job(
    'Notas de Laia',
    1,
    'Mi hermana Maialen organiza las tandas en Laia. Se reúnen al sur de la ciudad. No le digas que te mando yo o te tocará barrer el aparcamiento.',
    'Visita el punto Encuentro.',
    600,
    { destination: 'meet' },
  ),
  job(
    'Mirar la salida',
    1,
    'Primero, círculos en la explanada. Mantén gas, freno de mano y giro. Si te sales de la zona de pintura, deja de contar el marcador.',
    'Suma al menos 120 puntos en un reto de Drift.',
    1100,
    { destination: 'drift', threshold: 120 },
  ),
  job(
    'Cielo de plomo',
    0,
    'Con lluvia la primera frenada llega enseguida. Hemos montado dos juegos de pastillas en el coche de Maialen. Quiero que subas con frenos y suspensión revisados.',
    'Instala frenos y suspensión y ajusta la presión entre 1,7 y 2,1 bar.',
    1300,
    { check: (c) => has(c, 'brakes', 'suspension') && c.tune.pressure >= 1.7 && c.tune.pressure <= 2.1 },
  ),
  job(
    'Las veintiséis',
    2,
    'A la salida de la última horquilla verás un caserío blanco. Allí cosimos las primeras fundas para los asientos. Antes de llegar, acuérdate de levantar el pie.',
    'Completa los 26 pasos del Crono del Alto de Laia.',
    1900,
    { destination: 'hill', threshold: 9999 },
  ),
  job(
    'Fuera de la niebla',
    1,
    'Maialen ha bajado con el Williams. En el puerto sigue lloviendo. Si la ganas te enseña la pista que hay pasada la cala de Lur.',
    'Gana al Clio Williams bajo la lluvia. Desbloquea la costa.',
    2700,
    { race: { id: 'clio', meters: 201.168, rain: true, parts: { tires: 1 } } },
  ),
  // 5
  job(
    'Una carretera azul',
    0,
    'Al otro lado de Laia está Lur. La escuela de allí ha pedido un lote de cascos. Deja las cajas en la plaza del pueblo y saluda a la profesora de mi parte.',
    'Lleva los cascos a Lur por la carretera costera.',
    1100,
    { destination: 'village' },
  ),
  job(
    'Puesta de sol',
    2,
    'La farera era quien cronometraba las pruebas del puerto. Dice que aún guarda una copia de nuestra última hoja de tiempos. Termina su guardia al caer la noche.',
    'Visita el Faro de Lur después de las 19:00 en el reloj del mapa.',
    1500,
    { destination: 'light' },
  ),
  job(
    'Fotocopia',
    1,
    'En esa hoja pone que el coche de Koldo se retiró por avería y en la clasificación aparece descalificado. Si lo publicamos ahora, podría costarnos la licencia.',
    'Elige cómo conservar la prueba.',
    450,
    { options: [pick('Compartir con el equipo', [1, 2, -1]), pick('Custodiar el original', [0, -1, 2])] },
  ),
  job(
    'Ronda del arenal',
    0,
    'Las familias han montado la cantina al lado de boxes. Una vuelta de reconocimiento, sin atajos. El primer avituallamiento corre de nuestra cuenta.',
    'Completa una vuelta al circuito de Lur.',
    1800,
    { destination: 'circuit', threshold: 9999 },
  ),
  job(
    'El correo',
    1,
    'El del S13 reparte recambios por la costa. Mañana lleva nuestro expediente a la federación. Me ha dicho que si le ganas hoy no cobra el viaje.',
    'Gana la media milla lanzada al Silvia.',
    3200,
    { race: { id: 's13', meters: 804.672, roll: true, parts: { exhaust: 1 } } },
  ),
  // 6
  job(
    'Oferta de compra',
    0,
    () =>
      p.journey.pick0 === 2
        ? 'Box 7 ya conoce cada centímetro del local después de tantos turnos de noche. Nos compran la marca y nos dejan al frente.'
        : 'Unai quiere comprar un segundo elevador entre los dos talleres. Box 7 también ha puesto dinero encima de la mesa y exige exclusividad.',
    'Elige el futuro de Itsas. Tus socios intervendrán en la final.',
    650,
    {
      options: [
        pick('Cooperativa', [1, 2, 0]),
        pick('Box 7 · +2.500 €', [-2, -1, 0], 2500),
        pick('Independencia', [2, -1, 1]),
      ],
    },
  ),
  job(
    'Más espacio',
    0,
    'Las colas llegan a la carretera. Hay dos elevadores de segunda mano que todavía podemos salvar si conseguimos sitio en el local.',
    'Amplía el garaje a cuatro plazas o más.',
    2150,
    { check: () => p.space >= 4, page: 'market' },
  ),
  job(
    'Calor residual',
    2,
    'Ayer un motor perdió presión de aceite con la temperatura por las nubes. Si nos pasa en un coche de cliente cerramos mañana mismo.',
    'Instala radiador y refrigeración de aceite. Deja el riesgo por debajo del 1 %.',
    1450,
    { check: (c) => has(c, 'radiator', 'oil') && clean(c) },
  ),
  job(
    'El límite del banco',
    0,
    'Ha llegado una oferta de la escuela para un motor de prácticas. Piden algo con turbo y entre 190 y 300 CV que pueda rodar sin forzar los internos.',
    'Presenta 190–300 CV, sobrealimentación y riesgo inferior al 1 %.',
    2000,
    {
      check: (c) => {
        const s = stats(c)
        return s.hp >= 190 && s.hp <= 300 && s.boost > 0 && clean(c)
      },
    },
  ),
  job(
    'Dos facturas',
    1,
    'Al mismo proveedor le han pagado dos veces por las mismas bielas. El delegado de Box 7 lleva las dos facturas en la guantera del León. Si gano yo, dice que es un favor. Corre tú.',
    'Bate al Cupra R en el cuarto de milla.',
    3700,
    { race: { id: 'leon', meters: 402.336, night: true, parts: { ecu: 1, tires: 1 } } },
  ),
  // 7
  job(
    'Control de peso',
    2,
    'En el regional hacen la verificación con media carga. Si vamos por debajo de 1.150 kilos entramos en la categoría de ligeros.',
    'Termina 100 m en menos de 9,5 s con un coche de hasta 1.150 kg.',
    1500,
    { check: (c) => stats(c).kg <= 1150, race: { id: '106', meters: 100, pass: (r) => r.time < 9.5 } },
  ),
  job(
    'La vuelta limpia',
    1,
    'Esta vez el circuito puntúa. En el paso por boxes se te va a ir medio segundo si entras de lado. No persigas el crono en la primera curva.',
    'Completa una vuelta en Lur en 110 s o menos.',
    2200,
    { destination: 'circuit', threshold: 110 },
  ),
  job(
    'Humo de colores',
    0,
    'La escuela de Lur ha pintado el círculo del puerto. Tienes veinte segundos. La puntuación cuenta para el regional aunque la pintura dure dos tardes.',
    'Alcanza 260 puntos en Drift.',
    2300,
    { destination: 'drift', threshold: 260 },
  ),
  job(
    'El descenso',
    2,
    'La niebla ha levantado y puedes ver el mar desde el último paso. Nos sacan dos puntos. Una subida por debajo de dos minutos nos mete en la final.',
    'Completa el Alto de Laia en 120 s o menos.',
    2500,
    { destination: 'hill', threshold: 120 },
  ),
  job(
    'La chaqueta roja',
    1,
    'Hoy corro yo. June me ha conseguido un M3 y la chaqueta roja de mi padre. No dejes que te gane por pena, que te conozco.',
    'Vence al M3 de Unai en 402 m de noche.',
    4600,
    {
      race: { id: 'm3e30', meters: 402.336, night: true, parts: { ecu: 1, exhaust: 1, tires: 2, clutch: 1 } },
    },
  ),
  // 8
  job(
    'Solo el cascarón',
    0,
    'Han echado un Compact al montón de chatarra. El vano está vacío y la torreta izquierda doblada. Voy a reservar una plaza. Quiero que lo preparemos entre todos.',
    'Recoge el proyecto Compact en el Desguace.',
    3400,
    { destination: 'scrap', rewardCar: 'compact' },
  ),
  job(
    'El donante',
    2,
    'Mide los soportes antes de pedir el motor. Yo corro con la grúa y te dejo el manual del cableado. Tú elige qué bloque te convence.',
    'Repara el Compact al 95 % o más e instala un motor distinto al M43.',
    3100,
    { check: (c) => c.id === 'compact' && c.damage <= 5 && !!c.swap },
  ),
  job(
    'Bajo presión',
    0,
    '¿Recuerdas el motor que perdió aceite? Esta vez vamos a montar alimentación y refuerzos antes de buscar la cifra grande.',
    'Compact con bomba, inyectores, pistones y al menos 250 CV. Riesgo inferior al 1 %.',
    3100,
    {
      check: (c) =>
        c.id === 'compact' &&
        !!c.swap &&
        has(c, 'pump', 'injectors', 'pistons') &&
        stats(c).hp >= 250 &&
        clean(c),
    },
  ),
  job(
    'Patrocinio',
    1,
    'Nos ofrecen cubrir la inscripción si el Compact lleva sus colores. Tu nombre irá en las listas y el nuestro desaparecerá del coche.',
    'Decide quién firma el proyecto.',
    650,
    { options: [pick('Itsas y Marea Roja', [1, 1, 1]), pick('Patrocinador · +3.500 €', [-1, -1, 0], 3500)] },
  ),
  job(
    'El primer latido',
    0,
    'Cuando arrancó, Koldo llamó a mi padre. Puso el teléfono junto al escape durante unos segundos. Ninguno de los dos dijo una palabra.',
    'Con el Compact preparado alcanza 150 km/h en la media milla.',
    3800,
    {
      check: (c) => c.id === 'compact' && !!c.swap && stats(c).hp >= 250,
      race: { id: 's15', meters: 804.672, pass: (r) => r.speed >= 150 },
    },
  ),
  // 9
  job(
    'La caja de las cintas',
    2,
    () =>
      p.journey.pick8 === 1
        ? 'June ha encontrado el número de la cinta en el cuaderno que le entregaste. La farera sabe dónde está.'
        : 'Por fin le he dado el cuaderno a June. Hemos repasado treinta años de cuentas hasta encontrar una referencia al archivo del faro.',
    'Recoge la cinta en el Faro de Lur después de las 19:00.',
    1900,
    { destination: 'light' },
  ),
  job(
    'La voz de Maialen',
    1,
    'Mi hermana consiguió limpiar el ruido de la cinta. Se oye al delegado de Box 7 ordenar que borren una pasada. La misma firma aparece en las dos facturas.',
    'Elige a quién entregar la cinta.',
    700,
    { options: [pick('A la federación', [1, -1, 2]), pick('A Maialen', [0, 2, -1])] },
  ),
  job(
    'La prueba de carga',
    0,
    'Nos acusan de declarar menos potencia de la que llevamos. Repitamos la medición delante de los comisarios. El coche y su curva tienen que coincidir.',
    'Haz una pasada en Banco con la preparación actual y vuelve aquí.',
    1700,
    { page: 'dyno', check: (c) => dynoMatches(c) },
  ),
  job(
    'A puerta cerrada',
    2,
    () =>
      p.journey.pick17 === 1
        ? 'Como ya habías compartido los tiempos, hay más testigos. La sanción de la vieja carrera ha quedado anulada. Tengo que hablar con el padre de June.'
        : 'El original del faro se ha conservado intacto. Hoy han devuelto al padre de June el segundo puesto. Quiere verme, después de tantos años.',
    'Decide cómo respondes a la petición de Koldo.',
    800,
    { options: [pick('Llevarlos al taller', [2, 0, 2]), pick('Que hablen solos', [0, 1, 0])] },
  ),
  job(
    'Ajuste de cuentas',
    1,
    'Box 7 ha apelado. Su piloto quiere decidir la plaza de la final en el asfalto. Hagas lo que hagas, no aceptes ese acuerdo sobre las facturas.',
    'Gana al Evo en 804 m con lluvia y salida lanzada.',
    5000,
    {
      race: {
        id: 'evo',
        meters: 804.672,
        roll: true,
        rain: true,
        night: true,
        parts: { ecu: 1, exhaust: 1 },
      },
    },
  ),
  // 10
  job(
    'Parque cerrado',
    0,
    'Los comisarios han precintado las cajas del campeonato. Quieren coches aptos para tres pruebas distintas. Nos dejan cambiar de montura entre una y otra.',
    'Presenta un coche con al menos 300 CV, embrague, frenos y riesgo inferior al 1 %.',
    2300,
    { check: (c) => has(c, 'clutch', 'brakes') && stats(c).hp >= 300 && clean(c) },
  ),
  job(
    'La pole',
    1,
    'El árbitro ha cambiado la secuencia del semáforo desde el entrenamiento. Espera al verde. Si te comes la salida nos borran de la lista.',
    'Cruza los 100 m en menos de 8 s con reacción máxima de 0,55 s.',
    2800,
    { race: { id: 'm5', meters: 100, pass: (r) => r.time < 8 && r.reaction <= 0.55 } },
  ),
  job(
    'Una vuelta más',
    2,
    'He guardado el cuaderno y he sacado el cronómetro. Por primera vez en veinte años me han pedido que vuelva a tomar tiempos en Lur.',
    'Baja de 95 s en el circuito costero.',
    3200,
    { destination: 'circuit', threshold: 95 },
  ),
  job(
    'Línea de crédito',
    0,
    () =>
      p.journey.pick20 === 2
        ? 'Box 7 quiere cobrar su inversión esta noche. Podemos recomprar el nombre de Itsas o cederles el taller y correr sin deudas.'
        : 'La final coincide con la fecha de renovación del local. Podemos pagar entre todos o guardar el dinero y entregar las llaves el lunes.',
    'El taller necesita 4.000 €. La elección cambia el desenlace.',
    0,
    {
      options: [
        pick('Conservar Itsas · −4.000 €', [2, 1, 1], -4000),
        pick('Entregar las llaves', [-1, 0, -1]),
      ],
    },
  ),
  job(
    'REDLINE',
    1,
    'Ahí fuera están los de la escuela, los del puerto y hasta el padre de June. El R34 luce el dorsal que llevabas en el Kadett. A partir de aquí, todo tuyo.',
    'Vence al Skyline preparado en la milla nocturna.',
    12000,
    {
      race: {
        id: 'r34',
        meters: 1609.344,
        night: true,
        parts: { exhaust: 2, ecu: 1, gearbox: 2, tires: 2, filter: 1, clutch: 2 },
      },
    },
  ),
]
function dynoMatches(c: Car) {
  try {
    const history = JSON.parse(localStorage.getItem('r96.dyno.v1.' + c.id) || 'null')
    return (
      !!history &&
      Math.abs(Math.max(...history.current.cv) - stats(c).hp) < 2 &&
      history.current.limit === stats(c).limit
    )
  } catch {
    return false
  }
}
