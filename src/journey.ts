import { orders, contacts, titles } from './chapters'
import { p, current, createCar, save, notice, euro } from './state'
import { stats } from './physics'
import { btn, hot, panel, face, tabs, field } from './ui'
import { sfx } from './audio'
import { drawCar } from './sprite'
import type { Car, Result } from './types'
import type { Event } from './career'
import './journey.css'
import { clientBay } from './clients'

let phone = 0
export const stage = () => Math.min(orders.length, Math.max(0, Math.floor(p.journey?.stage || 0)))
export const ongoing = () => p.mission === 5 && !!p.journey?.begin
export const activeOrder = () => (ongoing() ? orders[stage()] : undefined)
export const chapterNr = () => Math.min(10, 2 + Math.floor(stage() / 5))
const trust = (i: number) => p.journey['bond' + i] || 0
const adjust = (i: number, v: number) => (p.journey['bond' + i] = trust(i) + v)
const done = (id: number) => p.journey['job' + id]
const stageTitle = () => titles[chapterNr() - 2]
export function enterJourney() {
  p.journey.begin = 1
  adjust(2, p.route === 1 ? 1 : 2)
  save()
  phone = 0
}
function grant(id: string) {
  let car = p.owned.find((c) => c.id === id)
  if (!car) {
    if (p.owned.length >= 50) return false
    car = createCar(id)
    car.damage = id === 'compact' ? 79 : 54
    car.wear = { clutch: 40, radiator: 56, brakes: 41 }
    p.owned.push(car)
    p.space = Math.max(p.space, p.owned.length)
  }
  p.active = car.id
  p.slot = p.owned.indexOf(car)
  return true
}

function complete(pick?: number) {
  const o = activeOrder()
  if (!o) return
  if (o.rewardCar && !grant(o.rewardCar)) {
    notice('Necesitas una plaza libre. Vende un coche.')
    return
  }
  let amount = o.pay
  if (o.options) {
    if (pick === undefined) return
    const path = o.options[pick]
    if (p.money + (path.bonus || 0) < 0) {
      notice('Reúne ' + euro(-(path.bonus || 0)) + ' para conservar el local')
      return
    }
    p.journey['pick' + stage()] = pick + 1
    path.trust.forEach((v, i) => adjust(i, v))
    amount += path.bonus || 0
  } else adjust(o.from, 1)
  const rep = stage() % 5 === 4 ? 90 : 25
  p.journey.stage = stage() + 1
  p.rep += rep
  p.money += amount
  p.journey.handoff = 0
  save()
  if (!o.race) sfx('buy')
  notice(
    (stage() === 15 ? 'Costa de Lur abierta · ' : '') +
      (amount ? euro(amount) + ' · ' : '') +
      '+' +
      rep +
      ' REP',
  )
}
export const destination = () => activeOrder()?.destination
export function recordVisit(id: string, value: number) {
  const o = activeOrder()
  if (!o || o.destination !== id) return false
  if (id === 'light' && value < 19 * 60 && value > 6 * 60) {
    notice('La farera sigue de guardia hasta las 19:00')
    return false
  }
  if (o.threshold && (id === 'drift' ? value < o.threshold : value > o.threshold)) return false
  p.journey.handoff = stage() + 1
  save()
  return true
}
function challenger() {
  const o = activeOrder()!.race!
  const rival = createCar(o.id)
  rival.parts = { ...o.parts }
  rival.look.decal = 2
  rival.look.rims = 1
  rival.look.kit = 1
  return rival
}
export function eventForOrder(): Event {
  const race = activeOrder()!.race!
  return {
    rival: challenger(),
    meters: race.meters,
    rolling: !!race.roll,
    rain: !!race.rain,
    night: !!race.night,
  }
}
export function finishOrder(r: Result) {
  const o = activeOrder()!
  const passed = !r.falseStart && r.time > 0 && (o.race!.pass ? o.race!.pass(r) : r.won)
  const result = {
    passed,
    pay: passed ? o.pay : 0,
    rep: passed ? (stage() % 5 === 4 ? 90 : 25) : 0,
    goal: o.goal,
    title: o.title,
  }
  if (passed) {
    p.journey.podium = (p.journey.podium || 0) + (r.won ? 1 : 0)
    complete()
  } else p.journey.retries = (p.journey.retries || 0) + 1
  return result
}

// Optional jobs are independently authored. They only pay once, even after a reload.
type Contract = [number, number, string, string, number, (c: Car) => boolean]
const jobs: Contract[] = [
  [
    2,
    0,
    'El primer sueldo',
    'Presenta un coche de menos de 1.000 kg y al menos 125 CV.',
    800,
    (c) => stats(c).kg < 1000 && stats(c).hp >= 125,
  ],
  [
    2,
    1,
    'La firma de Unai',
    'Monta una jaula roja y el vinilo diagonal en un coche con tracción trasera.',
    620,
    (c) => c.look.cage === 2 && c.look.decal === 2 && stats(c).drive === 'RWD',
  ],
  [
    2,
    2,
    'La caja de retales',
    'Lleva dos componentes usados montados en un solo coche.',
    750,
    (c) => Object.keys(c.used || {}).length >= 2,
  ],
  [
    3,
    0,
    'Álbum de familia',
    'Reúne un coche de los años 80 y otro del 2000 o posterior.',
    1650,
    () => p.owned.some((c) => stats(c).year < 1990) && p.owned.some((c) => stats(c).year >= 2000),
  ],
  [
    3,
    2,
    'Copa de barrio',
    'Presenta un 106 o un 205 con admisión y escape, sin turbo.',
    1200,
    (c) => ['106', '205'].includes(c.id) && !!c.parts.intake && !!c.parts.exhaust && !stats(c).boost,
  ],
  [
    4,
    1,
    'Caligrafía de goma',
    'Consigue 500 puntos en la explanada de drift.',
    1350,
    () => p.records.drift >= 500,
  ],
  [
    4,
    2,
    'El reloj suizo',
    'Sube al Alto de Laia en 85 s o menos.',
    1500,
    () => p.records.hill > 0 && p.records.hill <= 85,
  ],
  [
    5,
    0,
    'Patrulla de costa',
    'Prepara un coche de tracción total con ópticas xenón y frenos de nivel dos.',
    1700,
    (c) => stats(c).drive === 'AWD' && c.look.lights === 2 && c.parts.brakes >= 2,
  ],
  [
    5,
    2,
    'Guardia de madrugada',
    'Recorre la costa y descubre el escondite de la playa al oeste.',
    1100,
    () => !!p.journey.shell,
  ],
  [
    6,
    0,
    'Caja cerrada',
    'Presenta un motor atmosférico de cuatro cilindros de más de 175 CV.',
    2150,
    (c) => stats(c).sound === 'i4' && !stats(c).boost && stats(c).hp > 175,
  ],
  [
    6,
    1,
    'Sin cortar gas',
    'Baja de 180 ms de cambio con embrague, caja y volante motor.',
    1800,
    (c) => stats(c).shift < 0.18 && !!c.parts.clutch && !!c.parts.gearbox && !!c.parts.flywheel,
  ],
  [
    7,
    1,
    'Línea interior',
    'Consigue una vuelta en Lur en 70 s o menos.',
    2900,
    () => p.records.circuit > 0 && p.records.circuit <= 70,
  ],
  [
    7,
    2,
    'La segunda llave',
    'Entrega las llaves de cinco plazas de garaje, todas ocupadas.',
    2650,
    () => p.owned.length >= 5,
  ],
  [
    8,
    0,
    'Cartas de Japón',
    'Muestra un rotativo con escape nivel dos, radiador y refrigeración de aceite.',
    3900,
    (c) => stats(c).sound === 'rotary' && c.parts.exhaust >= 2 && !!c.parts.radiator && !!c.parts.oil,
  ],
  [
    8,
    1,
    'El seis perfecto',
    'Prepara un seis en línea con más de 400 Nm y menos de un 1 % de riesgo.',
    3200,
    (c) => stats(c).sound === 'i6' && stats(c).nm > 400 && stats(c).risk < 0.01,
  ],
  [9, 0, 'Rama de olivo', 'Alcanza doce puntos de confianza con June.', 2100, () => trust(0) >= 12],
  [
    9,
    2,
    'Corazón prestado',
    'Instala un motor japonés en un chasis europeo.',
    3500,
    (c) => stats(c).country !== 'JP' && ['k20', 'k24', '1jz', '2jz', 'rb26', 'sr20'].includes(c.swap),
  ],
  [
    10,
    1,
    'El club de los once',
    'Consigue un cuarto de milla en seco desde parado por debajo de 12 s.',
    5000,
    () => Object.entries(p.records).some(([k, v]) => k.endsWith('-402.336-false-false') && v < 12),
  ],
  [
    11,
    0,
    'Exposición permanente',
    'Colecciona diez modelos distintos.',
    6500,
    () => new Set(p.owned.map((c) => c.id)).size >= 10,
  ],
  [
    11,
    2,
    'Dos kilos por caballo',
    'Prepara un coche con menos de 2 kg/CV sin nitro ni riesgo.',
    7500,
    (c) => stats(c).kg / stats(c).hp < 2 && !stats(c).nitro && stats(c).risk < 0.01,
  ],
]
function ending() {
  const own = p.journey.pick43 === 1,
    allies = trust(0) >= 12 && trust(1) >= 9 && trust(2) >= 9
  const [title, body] = !own
    ? [
        'La furgoneta',
        'El lunes entregamos las llaves. Los de Lur dejaron una furgoneta en la puerta, cargada de herramientas. Ahora el taller recorre la costa. No hay dos mañanas iguales.',
      ]
    : allies
      ? [
          'Puertas abiertas',
          'June y Koldo recuperaron el letrero del desguace. Unai colgó debajo los horarios de la escuela. En cada promoción reservamos una plaza para alguien que venga sin coche.',
        ]
      : [
          'La llave de Itsas',
          'June dejó la segunda llave encima del banco y se fue a comer con su padre. En el buzón ya había tres encargos. El primero lo firmé con mi nombre.',
        ]
  return (
    '<div class="kicker">REDLINE · Final</div><h1>' +
    title +
    '</h1><p>' +
    body +
    '</p><p>' +
    ((p.journey.podium || 0) >= 9
      ? 'Los comisarios nos dieron también la copa por equipos.'
      : 'Maialen se quedó con la copa por equipos. Al año que viene volvemos.') +
    '</p><small>La historia continúa con los encargos del teléfono y las pruebas libres.</small>'
  )
}
export function journal(go: (page: string) => void, render: () => void, race: () => void) {
  const o = activeOrder(),
    c = current()
  const set = (n: number) => {
    phone = n
    render()
  }
  const change = () => {
    complete()
    render()
  }
  const tabsBar = tabs(['Historia', 'Encargos', 'Mensajes', 'Equipo', 'Negocio'], phone, set)
  const available = jobs.map((j, i) => ({ j, i })).filter(({ j }) => j[0] <= (!o ? 11 : chapterNr()))
  let body = ''
  if (phone === 4) body = clientBay(o ? chapterNr() : 11, render, adjust)
  else if (phone === 1) {
    body =
      '<div class="kicker">Ofertas locales · ' +
      available.filter(({ i }) => done(i)).length +
      ' / ' +
      available.length +
      '</div>' +
      available
        .map(({ j, i }) => {
          const met = j[5](c),
            paid = done(i)
          return (
            '<div class="item"><div><h3>' +
            j[2] +
            '</h3><small>' +
            contacts[j[1]].split(' · ')[0] +
            ' · ' +
            j[3] +
            '</small></div>' +
            (paid
              ? '<span class="green">Cobrado</span>'
              : met
                ? hot('Cobrar ' + euro(j[4]), () => {
                    if (done(i) || !j[5](current())) return
                    p.money += j[4]
                    p.rep += 15
                    adjust(j[1], 1)
                    p.journey['job' + i] = 1
                    save()
                    sfx('buy')
                    render()
                  })
                : '<span class="gold">' + euro(j[4]) + '</span>') +
            '</div>'
          )
        })
        .join('')
  } else if (phone === 2) {
    body =
      '<div class="kicker">Bandeja de entrada</div>' +
      orders
        .slice(0, stage() + 1)
        .map(
          (m, i) =>
            '<div class="item">' +
            face(m.from) +
            '<div class="flex"><h3>' +
            m.title +
            '</h3><small>' +
            (typeof m.message === 'function' ? m.message() : m.message) +
            '</small>' +
            (m.options && p.journey['pick' + i]
              ? '<div class="green">Tu respuesta · ' + m.options[p.journey['pick' + i] - 1]?.label + '</div>'
              : '') +
            '</div></div>',
        )
        .reverse()
        .join('')
  } else if (phone === 3) {
    body =
      '<div class="kicker">Confianza</div>' +
      contacts
        .map(
          (x, i) =>
            '<div class="item">' +
            face(i) +
            '<div class="flex">' +
            field(x, String(trust(i))) +
            '<div style="background:#3c4358"><div style="height:5px;width:' +
            Math.max(0, Math.min(100, trust(i) * 6)) +
            '%;background:#79edbf"></div></div></div></div>',
        )
        .join('') +
      '<div class="kicker">Calendario regional</div>' +
      titles
        .map((name, i) =>
          field(
            '0'.concat(String(i + 2)).slice(-2) + ' · ' + name,
            stage() >= 5 * i + 5 ? 'Superado' : stage() >= 5 * i ? 'En curso' : 'Pendiente',
          ),
        )
        .join('')
  } else if (!o) body = ending() + hot('Ver encargos', () => set(1))
  else {
    const ready = o.check ? o.check(c) : true
    const settled = o.destination && p.journey.handoff === stage() + 1
    const action = o.options
      ? o.options
          .map((x, i) =>
            btn(
              x.label,
              () => {
                complete(i)
                render()
              },
              i ? '' : 'hot',
            ),
          )
          .join('')
      : o.destination
        ? settled
          ? hot('Confirmar entrega', change)
          : hot('Ir al mapa', () => go('world'))
        : !ready
          ? hot(
              (
                {
                  shop: 'Abrir taller',
                  market: 'Elegir coche',
                  dyno: 'Abrir banco',
                  style: 'Abrir estética',
                } as Record<string, string>
              )[o.page || 'shop'],
              () => go(o.page || 'shop'),
            )
          : o.race
            ? btn(p.auto ? 'Automático' : 'Manual', () => {
                p.auto = !p.auto
                save()
                render()
              }) + hot('Ir a la parrilla', race)
            : hot('Presentar coche', change)
    let car = c
    if (o.race) car = challenger()
    const s = stats(car)
    queueMicrotask(() => {
      const el = document.querySelector<HTMLCanvasElement>('#story-car')
      if (el) drawCar(el.getContext('2d')!, car, 176, 132, 309)
    })
    body =
      '<div class="mission-body"><aside>' +
      face(o.from, true) +
      '<canvas id="story-car" width="352" height="148"></canvas><h3>' +
      s.name +
      '</h3><small>' +
      (o.race ? 'Rival' : 'Tu coche') +
      ' · ' +
      s.hp +
      ' CV · ' +
      s.kg +
      ' kg</small></aside><div class="flex"><div class="kicker">' +
      stageTitle() +
      ' · ' +
      ((stage() % 5) + 1) +
      '/5</div><h1>' +
      o.title +
      '</h1><h3>' +
      contacts[o.from] +
      '</h3><p>' +
      (typeof o.message === 'function' ? o.message() : o.message) +
      '</p><div class="mission-goal">' +
      o.goal +
      (o.pay ? '<span class="green">　+' + euro(o.pay) + '</span>' : '') +
      '</div><div class="row wrap">' +
      action +
      '</div></div></div>'
  }
  return panel('<div class="journey">' + tabsBar + '<section>' + body + '</section></div>')
}
