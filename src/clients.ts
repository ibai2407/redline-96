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
const metricTips:Record<Metric,string>={
 hp:'Revisa admisión, escape, ECU o desgaste del motor. Respeta también el límite máximo del cliente.',
 nm:'Busca par útil y revisa la alimentación; un motor desgastado puede perder fuerza.',
 kg:'El aligerado reduce masa. No hace falta aumentar potencia para cumplir un pesaje.',
 delta:'Embrague, volante motor y caja influyen en el tiempo de cambio.',
 braking:'Revisa o mejora los frenos para recuperar la eficacia.',
 loss:'El desgaste de embrague, caja y diferencial aumenta las pérdidas.',
 cooling:'Repara refrigeración y aceite; un intercooler ayuda si existe presión.',
 risk:'Comprueba temperatura, alimentación y margen de los internos antes de aumentar potencia.',
 grip:'Neumáticos, diferencial y suspensión modifican el agarre.',
 boost:'Revisa el turbo y el control de presión; no instales otro sistema si el cliente exige el original.',
 fuel:'Inyectores y bomba aportan margen de combustible.',
 internal:'Bloque, pistones y bielas permiten soportar más carga.',
 rpm:'Revisa cigüeñal, distribución y margen mecánico.',
}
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
  {"chapter":11,"contact":0,"model":"e30","title":"Una noche sin frenos","request":"El E30 del fotógrafo pierde frenada. Debe volver a la costa sin modificar el motor.","letter":"Las fotos del puerto llegaron a la exposición.","invoice":950,"faults":{"brakes":92,"oil":72},"choices":["@brakes","@oil","filter"],"targets":[["braking",100],["risk",0,0],["hp",171,171]]},
  {"chapter":11,"contact":2,"model":"golf","title":"El turno de reparto","request":"El Golf se calienta en los semáforos. El dueño pide devolver la refrigeración a su estado original.","letter":"El reparto volvió a salir al amanecer.","invoice":900,"faults":{"radiator":90,"oil":85},"choices":["@radiator","@oil","intake"],"targets":[["cooling",100],["risk",0,0],["hp",112,112]]},
  {"chapter":11,"contact":1,"model":"s13","title":"Silbido en la recta","request":"El turbo del S13 pierde presión al acelerar. Recupera la presión original y revisa la alimentación.","letter":"El Silvia volvió a pasar por la recta sin titubeos.","invoice":1650,"faults":{"turbo":92,"injectors":82},"choices":["@turbo","@injectors","filter"],"targets":[["boost",0.65,0.65],["hp",175,175]]},
  {"chapter":11,"contact":0,"model":"106","title":"La escuela de los lunes","request":"Un 106 de aprendizaje tiene los frenos y la lubricación castigados. No admite preparación de potencia.","letter":"La escuela volvió a abrir sus puertas.","invoice":800,"faults":{"brakes":78,"oil":82},"choices":["@brakes","@oil","exhaust"],"targets":[["braking",100],["risk",0,0],["hp",101,101]]},
  {"chapter":11,"contact":2,"model":"m3e36","title":"La tercera marcha","request":"Un M3 llega con embrague y caja agotados. Recupera los tiempos de cambio de origen.","letter":"El propietario dejó las herramientas ordenadas en el banco.","invoice":1950,"faults":{"gearbox":91,"clutch":88},"choices":["@gearbox","@clutch","flywheel"],"targets":[["delta",355,355],["hp",286,286]]},
  {"chapter":11,"contact":0,"model":"civic","title":"Compresión perdida","request":"El Civic del aprendiz ha perdido potencia por los pistones y las levas. Recupera su potencia de serie.","letter":"El aprendiz guardó la gráfica del banco en su carpeta.","invoice":2200,"faults":{"pistons":88,"cams":78},"choices":["@pistons","@cams","intake"],"targets":[["hp",160,160],["nm",150,150]]},
  {"chapter":11,"contact":1,"model":"evo","title":"Polvo en la subida","request":"El Evo termina la subida con el radiador y el turbo dañados. Recupera su refrigeración y presión de serie.","letter":"La siguiente subida salió sin incidentes.","invoice":1750,"faults":{"turbo":79,"radiator":90},"choices":["@turbo","@radiator","intercooler"],"targets":[["boost",1.1,1.1],["cooling",100],["risk",0,0]]},
  {"chapter":11,"contact":2,"model":"190e","title":"El taxi de la estación","request":"El Mercedes tarda en cambiar y pierde eficacia de frenado. El dueño no quiere mejorar la caja.","letter":"El conductor volvió a la parada de la estación.","invoice":1850,"faults":{"gearbox":88,"brakes":94},"choices":["@gearbox","@brakes","clutch"],"targets":[["delta",355,355],["braking",100]]},
  {"chapter":11,"contact":0,"model":"rx7","title":"Rotativo de madrugada","request":"El RX-7 pierde presión y temperatura de servicio. Repara sus circuitos sin instalar mejoras.","letter":"El cliente volvió con una foto del amanecer.","invoice":1900,"faults":{"turbo":90,"radiator":84,"oil":74},"choices":["@turbo","@radiator","@oil","intercooler"],"targets":[["boost",0.7,0.7],["cooling",100],["hp",240,240]]},
  {"chapter":11,"contact":1,"model":"supra","title":"El seis de la final","request":"El Supra necesita recuperar su potencia original y el margen mecánico tras una avería de bielas y lubricación.","letter":"La final tuvo un coche más en la parrilla.","invoice":2050,"faults":{"rods":89,"oil":90},"choices":["@rods","@oil","block"],"targets":[["hp",330,330],["risk",0,0]]},
  {"chapter":11,"contact":2,"model":"rs4","title":"La vuelta a casa","request":"El RS4 llega con la alimentación y los frenos dañados. Devuelve las prestaciones de serie.","letter":"La familia pudo regresar a casa sin cancelar el viaje.","invoice":1900,"faults":{"injectors":90,"pump":88,"brakes":84},"choices":["@injectors","@pump","@brakes","ecu"],"targets":[["hp",380,380],["braking",100],["fuel",27]]},
  {"chapter":11,"contact":0,"model":"m5","title":"Último encargo del año","request":"El V8 de la exposición tiene los pistones, el cigüeñal y los frenos desgastados. Recupera potencia y fiabilidad sin preparación.","letter":"En el calendario del taller ya hay una nueva temporada.","invoice":3200,"faults":{"pistons":91,"crank":88,"brakes":89},"choices":["@pistons","@crank","@brakes","head"],"targets":[["hp",400,400],["risk",0,0],["braking",100]]},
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
    const difference=round(Math.max(0,min-value,value-max))
    const gap=difference/Math.max(1,Math.abs(min),Number.isFinite(max)?Math.abs(max):0)
    return { value, label, unit, goal, met: value >= min && value <= max,gap,
      status:value<min?'Falta '+difference+' '+unit:value>max?'Exceso de '+difference+' '+unit:'✓ Cumplido',
      hint:metricTips[k] }
  })
  const ready = cost <= ticket.invoice && lines.every((l) => l.met)
  return { c, s, cost, lines, options, ready, net: ticket.invoice - cost }
}

// Compare individual proposed operations, not a prewritten answer. Hints never
// spend money, change the mask, or reveal a complete solution automatically.
export function budgetHint(ticket:Ticket,mask:number,tools=0){
 const plan=estimate(ticket,mask,tools)
 if(plan.ready)return null
 const score=(v:ReturnType<typeof estimate>)=>v.lines.filter(l=>!l.met).length
 const distance=(v:ReturnType<typeof estimate>)=>v.lines.reduce((a,l)=>a+l.gap,0)
 const options=plan.options.map((o,i)=>({o,i,after:estimate(ticket,mask^(1<<i),tools)}))
 const useful=options.filter(({after})=>plan.net<0?after.net>plan.net:
   after.net>=0&&(score(after)<score(plan)||score(after)===score(plan)&&distance(after)<distance(plan)-.00001))
 useful.sort((a,b)=>Number(b.after.ready)-Number(a.after.ready)|| (plan.net<0?b.after.net-a.after.net:0)||
   score(a.after)-score(b.after)||distance(a.after)-distance(b.after)||a.after.cost-b.after.cost)
 const first=useful[0]
 if(!first)return {text:plan.net<0?'Quita operaciones no necesarias para reducir el coste.':'Prueba otra combinación y revisa los objetivos que todavía no cumplen.',index:-1}
 return {text:(first.o.active?'Prueba a quitar: ':'Prueba: ')+first.o.label+'. Revisa la columna Previsto antes de entregar.',index:first.i}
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
            if (book !== p.journey || (book.tools || 0) !== tools) return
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
      '<small>Trabajos entregados · ahorro en material '+tools*10+' %</small></div>' +
      (upgrade ? '<div><small>Invertir · −10 % en costes</small>' + upgrade + '</div>' : '') +
      '</div><div class="business-metrics"><article><small>INGRESOS</small><b class="green">'+euro(bill)+'</b><small>Facturas cobradas</small></article><article><small>GASTOS</small><b>'+euro(spent)+'</b><small>Material utilizado</small></article><article><small>INVERSIÓN</small><b>'+euro(investment)+'</b><small>Equipo del taller</small></article><article><small>BENEFICIO NETO</small><b class="'+(bill-spent-investment>=0?'green':'red')+'">'+euro(bill-spent-investment)+'</b><small>Ingresos − gastos − inversión</small></article></div>'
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
  const hint = budgetHint(ticket,mask,tools)
  queueMicrotask(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('#client-car')
    if (canvas) drawCar(canvas.getContext('2d')!, plan.c, 173, 118, 302)
  })
  const toggle = (i: number) => {
    if (book !== p.journey || (book.clientNr || 0) !== index) return
    book.estimate = (book.estimate || 0) ^ (1 << i)
    save()
    render()
  }
  function deliver() {
    if (index !== (book.clientNr || 0) || book !== p.journey) return
    const latest = estimate(ticket, book.estimate || 0, Math.min(2, Math.max(0, Math.floor(book.tools || 0))))
    if (!latest.ready) return notice('El presupuesto ha cambiado. Revisa las operaciones.')
    p.money += latest.net
    p.rep += 20
    trust(ticket.contact, 1)
    book.clientNr = index + 1
    book.estimate = 0
    book.invoices = bill + ticket.invoice
    book.costs = spent + latest.cost
    save()
    sfx('buy')
    render()
    notice('Entregado · +' + euro(latest.net) + ' · +20 REP')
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
        '</b><small class="invoice-status '+(l.met?'green':'gold')+'">'+(l.met?'✓ Cumplido':'Pendiente · '+l.status)+'</small></div>',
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
    '<div class="business-next"><b>'+ (approved?'✓ Presupuesto listo para entregar':'Siguiente paso: completa los objetivos')+'</b><small>'+plan.lines.filter(l=>l.met).length+' / '+plan.lines.length+' objetivos cumplidos · '+(plan.net<0?'Reduce el coste de las operaciones.':'Marca las operaciones necesarias; no pagarás hasta entregar.')+'</small></div>' + (hint?'<details class="business-hint"><summary>¿Necesitas una pista?</summary><p>'+hint.text+'</p>'+plan.lines.filter(l=>!l.met).map(l=>'<small><b>'+l.label+':</b> '+l.hint+'</small>').join('')+'</details>':'')+'<div class="work-list">' +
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
