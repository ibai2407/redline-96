import { p, createCar, euro, save, notice } from './state'
import { baseTune, parts, stats } from './physics'
import { diagnosis, repair } from './condition'
import { btn, hot } from './ui'
import { drawCar } from './sprite'
import { sfx } from './audio'

// Workshop orders are a separate stream of income. Every offer owns a customer's
// car with real damage and tuning, never a reference to the player's collection.
const metrics = {
  hp: ['Potencia', 'CV'],
  nm: ['Par', 'Nm'],
  kg: ['Masa', 'kg'],
  delta: ['Cambio', 'ms'],
  braking: ['Frenada', '%'],
  loss: ['Pérdidas', '%'],
  cooling: ['Refrigeración', '%'],
  risk: ['Riesgo', '%'],
  grip: ['Agarre', '%'],
  boost: ['Presión', 'bar'],
  fuel: ['Margen de caudal', '%'],
  internal: ['Margen interno', '%'],
  rpm: ['Corte seguro', 'rpm'],
}
type Metric = keyof typeof metrics
type Target = [Metric, number, number?]
type Ticket = {
  chapter: number
  contact: number
  model: string
  swap?: string
  title: string
  request: string
  letter: string
  invoice: number
  faults?: Record<string, number>
  fitted?: Record<string, number>
  choices: string[]
  targets: Target[]
}
export const tickets: Ticket[] = [
  {
    chapter: 2,
    contact: 0,
    model: '205',
    title: 'Último autobús',
    request:
      'June necesita el 205 para llevar a dos aprendices a casa. El pedal se hunde al llegar a la rotonda.',
    letter:
      'Los chicos llegaron a tiempo. En el asiento trasero han dejado una bolsa de cruasanes para el turno de mañana.',
    invoice: 670,
    faults: { brakes: 86, tires: 32 },
    choices: ['@brakes', '@tires', 'suspension'],
    targets: [['braking', 100]],
  },
  {
    chapter: 2,
    contact: 2,
    model: 'golf3',
    title: 'La marcha que rasca',
    request:
      'El VR6 de Koldo tarda en meter tercera. En cuesta, el motor sube de vueltas sin ganar velocidad. Quiere la transmisión de fábrica.',
    letter:
      'Koldo consiguió subir la rampa del varadero por sus propios medios y nos encargó revisar el resto de la flota.',
    invoice: 1650,
    faults: { clutch: 88, gearbox: 74, diff: 23 },
    choices: ['@clutch', '@gearbox', '@diff', 'flywheel'],
    targets: [
      ['loss', 0, 12],
      ['delta', 355, 355],
    ],
  },
  {
    chapter: 3,
    contact: 1,
    model: 'kadett',
    title: 'Pesaje del sábado',
    request:
      'Unai encontró otro Kadett. La comisión lo admite en la copa ligera si supera el pesaje y respeta el tope de potencia.',
    letter:
      'El comisario guardó la ficha y pidió una foto con los dos Kadett. A June se le escapó una sonrisa.',
    invoice: 1450,
    choices: ['headers', 'weight', 'head', 'filter', 'intake'],
    targets: [
      ['kg', 0, 950],
      ['hp', 154, 156],
    ],
  },
  {
    chapter: 3,
    contact: 0,
    model: 'rx7',
    title: 'Dos agujas en rojo',
    request:
      'El rotativo de Ainhoa iba bien hasta que fallaron los dos circuitos de refrigeración. June pide una comprobación antes de cerrar el capó.',
    letter:
      'Al abrir el radiador viejo encontramos arena salada. Ainhoa recordó que el coche durmió en el garaje inundado del puerto.',
    invoice: 1050,
    faults: { oil: 83, radiator: 97, turbo: 24 },
    choices: ['intercooler', '@oil', '@turbo', '@radiator'],
    targets: [
      ['cooling', 100],
      ['risk', 0, 0],
    ],
  },
  {
    chapter: 4,
    contact: 1,
    model: 'ae86',
    title: 'Coche escoba',
    request:
      'El último coche de la subida recoge las balizas. El diferencial se queda abierto en la horquilla y los neumáticos han envejecido.',
    letter:
      'La organización ha devuelto las balizas. Falta una, la lleva Maialen en el maletero como recuerdo de su primer tramo.',
    invoice: 1550,
    faults: { tires: 82, diff: 75 },
    choices: ['@diff', '@tires', 'suspension', 'flywheel', 'tires'],
    targets: [
      ['grip', 103],
      ['loss', 0, 15],
    ],
  },
  {
    chapter: 5,
    contact: 2,
    model: 'golf',
    swap: 'tdi',
    title: 'A primera hora',
    request:
      'En el Golf de reparto montaron un ASZ. El turbo silba pero no hay presión. El pedido de la lonja pesa tanto que necesitamos recuperar el par.',
    letter:
      'A las seis en punto llegó el primer reparto. La pescadera de Lur ha vuelto a abrir el puesto que llevaba su madre.',
    invoice: 1700,
    faults: { turbo: 88, injectors: 87 },
    choices: ['@injectors', 'intercooler', '@turbo', 'filter', 'pump'],
    targets: [
      ['boost', 1.25],
      ['nm', 310],
      ['fuel', 22],
    ],
  },
  {
    chapter: 5,
    contact: 0,
    model: 'mx5',
    title: 'El cabrio de la farera',
    request:
      'La farera lleva el MX-5 al encuentro. Quiere algo más de empuje manteniendo el motor atmosférico y una cifra redonda en el banco.',
    letter:
      'En la carretera de la cala adelantó al autobús de línea. Su marido dice que en veinte años nunca había pasado.',
    invoice: 1360,
    choices: ['exhaust', 'turbo', 'filter', 'intake', 'cams'],
    targets: [
      ['boost', 0, 0],
      ['hp', 96, 98],
      ['nm', 135],
    ],
  },
  {
    chapter: 6,
    contact: 2,
    model: 's14',
    title: 'El silencio del copiloto',
    request:
      'La caja del Silvia va bien, pero el copiloto asegura que se pierde toda la ventaja entre marchas. Koldo ha cronometrado el cambio.',
    letter:
      'El copiloto llega con dos cronómetros y una libreta. Quiere organizar el primer curso de apuntes de Laia.',
    invoice: 2030,
    choices: ['flywheel', 'diff', 'clutch', 'gearbox', 'weight'],
    targets: [
      ['delta', 0, 286],
      ['loss', 0, 13.8],
      ['kg', 0, 1220],
    ],
  },
  {
    chapter: 7,
    contact: 1,
    model: 'clio',
    title: 'Precinto amarillo',
    request:
      'Unai encontró limaduras al cambiar el aceite. El reglamento de montaña exige conservar el motor atmosférico y una reserva a 6.650 vueltas.',
    letter:
      'Los precintos llevan ahora el nombre de la escuela. Unai cuelga el primero en la pared de su box.',
    invoice: 1800,
    faults: { crank: 80, oil: 65 },
    choices: ['@crank', 'head', '@oil', 'crank', 'turbo'],
    targets: [
      ['rpm', 6650],
      ['risk', 0, 0],
      ['boost', 0, 0],
    ],
  },
  {
    chapter: 8,
    contact: 0,
    model: 'compact',
    swap: 'm57',
    title: 'El otro Compact',
    request:
      'June tiene un encargo propio. El seis diésel del aprendiz necesita más de 410 Nm con la caja original, sin agotar la alimentación.',
    letter:
      'El aprendiz presenta su proyecto de fin de curso. Su primera diapositiva es una foto de nuestra persiana con la luz encendida.',
    invoice: 2100,
    choices: ['intake', 'filter', 'pump', 'exhaust', 'injectors', 'gearbox'],
    targets: [
      ['nm', 411],
      ['fuel', 29],
      ['delta', 355, 355],
    ],
  },
  {
    chapter: 9,
    contact: 2,
    model: 'corsaa',
    title: 'Una deuda antigua',
    request:
      'Koldo prometió dejar listo el Corsa de su antiguo compañero. Ya lleva turbo, pero el caudal y los internos están al límite.',
    letter:
      'En el sobre con el pago hay una foto del primer campeonato del puerto. Por detrás pone «Esta vez cumpliste».',
    invoice: 2140,
    fitted: { turbo: 1 },
    choices: ['pump', 'injectors', 'block', 'pistons', 'ecu'],
    targets: [
      ['hp', 135],
      ['risk', 0, 0],
      ['fuel', 5],
      ['internal', 5],
    ],
  },
  {
    chapter: 10,
    contact: 1,
    model: 'r32',
    title: 'El relevo',
    request:
      'Maialen quiere correr de nuevo con Unai. El Skyline debe pasar el pesaje de la final, conservar agarre y entrar en la clase de 300 CV.',
    letter:
      'Maialen ha firmado como jefa de mecánicos en la hoja de carrera. Al día siguiente un cartel en Itsas anuncia plazas de aprendizaje.',
    invoice: 3120,
    choices: ['weight', 'tires', 'ecu', 'cams', 'intake', 'flywheel'],
    targets: [
      ['kg', 0, 1370],
      ['hp', 300, 304],
      ['grip', 110],
      ['risk', 0, 0],
    ],
  },
]

const round = (n: number) => Math.round(n * 100) / 100
export function estimate(ticket: Ticket, mask: number, tools = 0) {
  const c = createCar(ticket.model)
  c.swap = ticket.swap || ''
  c.tune = baseTune(c.id, c.swap)
  c.parts = { ...ticket.fitted }
  c.wear = { ...ticket.faults }
  const diagnosisList = diagnosis(c)
  let cost = 0
  const options = ticket.choices.map((key, i) => {
    const replacement = key.startsWith('@'),
      id = replacement ? key.slice(1) : key
    const fault = diagnosisList.find((d) => d.id === id)
    const part = parts.find((part) => part.id === id)!
    const price = Math.ceil((replacement ? fault!.cost : part.price) * (1 - tools * 0.1))
    const label = replacement
      ? 'Reparar ' + fault!.name.toLowerCase() + ' · ' + Math.round(fault!.wear) + ' % desgaste'
      : 'Mejorar ' + part.name.toLowerCase()
    const active = !!(mask & (1 << i))
    if (active) {
      if (replacement) repair(c, id)
      else c.parts[id] = (c.parts[id] || 0) + 1
      cost += price
    }
    return { price, label, active }
  })
  const s = stats(c)
  const values: Record<Metric, number> = {
    hp: s.hp,
    nm: s.nm,
    kg: s.kg,
    delta: Math.round(s.shift * 1000),
    braking: 100 * (s.brakeFactor ?? 1),
    loss: s.loss * 100,
    cooling: (s.cooling ?? 1) * 100,
    risk: s.risk * 100,
    grip: s.grip * 100,
    boost: s.boost,
    fuel: s.fuelReserve,
    internal: s.strengthReserve,
    rpm: s.safeRpm,
  }
  const lines = ticket.targets.map(([k, min, max = Infinity]) => {
    const value = round(values[k])
    const [label, unit] = metrics[k]
    const goal = min === max ? min : !isFinite(max) ? '≥ ' + min : min === 0 ? '≤ ' + max : min + '–' + max
    return { value, label, unit, goal, met: value >= min && value <= max }
  })
  const ready = cost <= ticket.invoice && lines.every((l) => l.met)
  return { c, s, cost, lines, options, ready, net: ticket.invoice - cost }
}

export function clientBay(chapter: number, render: () => void, trust: (i: number, v: number) => void) {
  const book = p.journey
  const index = Math.max(0, Math.floor(book.clientNr || 0))
  const ticket = tickets[index]
  const tools = Math.min(2, Math.max(0, Math.floor(book.tools || 0)))
  const mask = book.estimate || 0
  const bill = book.invoices || 0
  const spent = book.costs || 0
  const investment = [0, 350, 1250][tools]
  const toolPrice = [350, 900][tools]
  const accounting = () => {
    const upgrade =
      toolPrice && ticket
        ? btn((tools ? 'Torno' : 'Prensa') + ' · ' + euro(toolPrice), () => {
            if (p.money < toolPrice) return notice('Saldo insuficiente para ampliar el equipo.')
            p.money -= toolPrice
            book.tools = tools + 1
            save()
            sfx('buy')
            render()
          })
        : ''
    return (
      '<div class="item"><div><h3>' +
      (chapter === 11 && book.pick43 === 2 ? 'Taller móvil' : 'Taller Itsas') +
      ' · ' +
      index +
      ' / ' +
      tickets.length +
      '</h3>' +
      '<small>Balance ' +
      euro(bill - spent - investment) +
      ' · Ahorro en piezas ' +
      tools * 10 +
      ' %</small></div>' +
      (upgrade ? '<div><small>Invertir · −10 % en costes</small>' + upgrade + '</div>' : '') +
      '</div>'
    )
  }
  const letter = index
    ? '<div class="customer-letter">' + tickets[Math.min(index, tickets.length) - 1].letter + '</div>'
    : ''
  if (!ticket || ticket.chapter > chapter)
    return (
      accounting() +
      letter +
      '<h3>' +
      (ticket ? 'Próxima cita · Capítulo ' + ticket.chapter : 'Turno completo · Escuela de mecánica') +
      '</h3>' +
      '<div class="split">Facturación ' +
      euro(bill) +
      ' · Material ' +
      euro(spent) +
      ' · Equipo ' +
      euro(investment) +
      '</div>'
    )
  const plan = estimate(ticket, mask, tools)
  const before = estimate(ticket, 0, tools)
  const approved = plan.ready
  queueMicrotask(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('#client-car')
    if (canvas) drawCar(canvas.getContext('2d')!, plan.c, 173, 118, 302)
  })
  const toggle = (i: number) => {
    book.estimate = mask ^ (1 << i)
    save()
    render()
  }
  function deliver() {
    if (!approved || index !== (book.clientNr || 0) || book !== p.journey) return
    p.money += plan.net
    p.rep += 20
    trust(ticket.contact, 1)
    book.clientNr = index + 1
    book.estimate = 0
    book.invoices = bill + ticket.invoice
    book.costs = spent + plan.cost
    save()
    sfx('buy')
    render()
    notice('Entregado · +' + euro(plan.net) + ' · +20 REP')
  }
  const compare = plan.lines
    .map(
      (l, i) =>
        '<div class="invoice-line"><span>' +
        l.label +
        ' <small>' +
        l.unit +
        '</small></span><b>' +
        before.lines[i].value +
        '</b><b class="' +
        (l.met ? 'green' : 'red') +
        '">' +
        l.value +
        '</b><b>' +
        l.goal +
        '</b></div>',
    )
    .join('')
  const choices = plan.options
    .map((o, i) =>
      btn(
        o.label + '<span>' + euro(o.price) + '</span>',
        () => toggle(i),
        o.active ? 'active' : '',
        'aria-pressed="' + o.active + '"',
      ),
    )
    .join('')
  return (
    accounting() +
    '<div class="bay"><aside><div class="kicker">Vehículo de cliente</div><canvas width="346" height="130" id="client-car"></canvas><h3>' +
    plan.s.name +
    '</h3><small>' +
    plan.s.engine +
    ' · ' +
    plan.s.hp +
    ' CV · ' +
    plan.s.kg +
    ' kg</small></aside>' +
    '<article><h3>' +
    ticket.title +
    '</h3><p>' +
    ticket.request +
    '</p><div class="invoice-line"><small>Control</small><small>Entrada</small><small>Previsto</small><small>Objetivo</small></div>' +
    compare +
    '</article></div>' +
    '<div class="work-list">' +
    choices +
    '</div><div class="item"><div>Factura ' +
    euro(ticket.invoice) +
    ' − ' +
    euro(plan.cost) +
    ' = <span class="' +
    (plan.net >= 0 ? 'green' : 'red') +
    '">' +
    euro(plan.net) +
    '</span><small>Marca las operaciones y cumple cada objetivo. Los costes se descuentan al entregar.</small></div>' +
    (approved
      ? hot('Entregar', deliver)
      : '<span class="gold">' + (plan.net < 0 ? 'Fuera de presupuesto' : 'Pendiente') + '</span>') +
    '</div>' +
    letter
  )
}
