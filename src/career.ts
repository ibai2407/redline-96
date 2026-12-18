import { stats, category, cars } from './physics'
import { notice, current, p, save, select, createCar, euro, clamp } from './state'
import { btn, hot, panel, face, field, tabs } from './ui'
import { fuelUse, wearAfterRace } from './condition'
import { activeOrder, chapterNr, enterJourney, ongoing, eventForOrder, finishOrder, journal } from './journey'
import { sfx } from './audio'
import type { Car, Result } from './types'
import type { DragOptions } from './race'
import { conditions, distances, lengths, league, dragSetup, initialSetup, type DragPage } from './dragSetup'

export const chapters = [
  'Primer encargo',
  'Muelle 3',
  'El trato',
  'Puesta a punto',
  'Duelo en la ría',
  'La copa del norte',
]
export const storyLabel = () => activeOrder()?.title ?? (ongoing() ? 'Epílogo' : chapters[p.mission])
export const storyNumber = () => String(ongoing() ? chapterNr() : 1).padStart(2, '0')
export const speaker = () => activeOrder()?.from ?? [0, 0, 2, 0, 1, 0][p.mission]
const names = ['June · Taller Itsas', 'Unai · Marea Roja', 'Koldo · Astilleros']
export type Event = {
  rival: Car
  meters: number
  rolling: boolean
  night: boolean
  rain: boolean
  car?: Car
  auto?: boolean
  options?: DragOptions
}
const classPrizes: Record<string, [number, number]> = {
  D: [1100, 3200],
  C: [1400, 4000],
  B: [1700, 4800],
  A: [2200, 6200],
  S: [2900, 8200],
}
type RaceMode = DragPage | 'salitre' | 'journey'
let mode: RaceMode = 'dragSetup'
let setup = initialSetup('dragSetup')
let round = 0
// Local ranking filters do not change a race that is already in progress.
let distance = 3, rolling = 0, rain = 0
function recordKey(c: Car, meters: number, rolling: boolean, rain: boolean) {
  return [category(stats(c)), c.id, meters, rolling, rain].join('-')
}
function adaptiveRival(playerCar: Car, step = 0) {
  const cls = category(stats(playerCar))
  const bands = ['D', 'C', 'B', 'A', 'S']
  const idx = bands.indexOf(cls)
  const pool = cars.filter((m) => {
    const k = bands.indexOf(category(stats(createCar(m.id))))
    return m.id !== playerCar.id && k >= Math.max(0, idx - 1) && k <= Math.min(4, idx + (step > 0 ? 1 : 0))
  })
  const chosen = pool[(p.races + step * 7) % (pool.length || 1)] || cars[0]
  const rival = createCar(chosen.id)
  const stockCls = bands.indexOf(category(stats(rival)))
  const gap = Math.max(0, idx - stockCls) + (step > 1 ? 1 : 0)
  if (gap >= 1) Object.assign(rival.parts, { filter: 1, exhaust: 1, intake: 1, ecu: 1, tires: 1 })
  if (gap >= 2) Object.assign(rival.parts, { turbo: 1, intercooler: 1, pump: 1, injectors: 1, pistons: 1 })
  if (gap >= 3) Object.assign(rival.parts, { turbo: 2, head: 2, cams: 2, gearbox: 2, clutch: 2, weight: 2 })
  rival.look.color = ['#48afff', '#ff8c3a', '#f24b5d', '#34c9a3'][step % 4]
  rival.look.rims = 1
  return rival
}
let report = { result: {} as Result, reward: 0, rep: 0, best: 0, record: false }
let stageResult: ReturnType<typeof finishOrder> | undefined
let event: Event
const fields = (k: string, t: string) =>
  '<div class="split"><span class="dim">' + k + '</span><b>' + t + '</b></div>'
export function ranking(go: (page: string) => void, render: () => void) {
  const rows = Object.entries(p.records)
    .filter(
      ([key]) =>
        key.startsWith(rank + '-') &&
        key.endsWith('-' + distances[distance] + '-' + !!rolling + '-' + !!rain),
    )
    .sort((a, b) => a[1] - b[1])
  const opts = (a: string[], n: number, f: (n: number) => void) =>
    tabs(a, n, (i) => {
      f(i)
      render()
    })
  const groups = ['D', 'C', 'B', 'A', 'S']
  const crowns = groups
    .map((g) => (p.journey['cup_' + g] ? '<span class="green">Copa ' + g + '</span>' : '<span class="dim">' + g + '</span>'))
    .join(' · ')
  return panel(
    '<h2>Clasificación local · Clase ' +
      rank +
      '</h2><p>Mejor tiempo de cada coche por categoría, distancia y condiciones. Tu coche está en clase ' +
      category(stats(current())) +
      ' · Coronas: ' +
      crowns +
      '.</p><div class="item">' +
      opts(groups, groups.indexOf(rank), (i) => (rank = groups[i])) +
      opts(lengths, distance, (i) => (distance = i)) +
      '</div><div class="item">' +
      opts(['Parado', 'Lanzada'], rolling, (i) => (rolling = i)) +
      opts(['Seca', 'Lluvia'], rain, (i) => (rain = i)) +
      '</div><div style="max-height:210px;overflow:auto">' +
      (rows
        .map(([key, t], i) =>
          field(i + 1 + ' · ' + (cars.find((x) => x.id === key.split('-')[1])?.name || 'Coche'), sec(t)),
        )
        .join('') || '<p>Sin tiempos en esta categoría.</p>') +
      '</div><br>' +
      hot('Correr', () => {
        setup = { ...initialSetup('dragSetup'), distance, rolling: !!rolling, rain: !!rain }
        go('dragSetup')
      }),
  )
}
let rank = 'C'
const sec = (n: number) => (n ? n.toFixed(3) + ' s' : '—')
export function finish(r: Result) {
  const c = event.car ?? current()
  const key = recordKey(c, event.meters, event.rolling, event.rain)
  const best = p.records[key] || Infinity
  const record = mode !== 'training' && !r.falseStart && r.time > 0 && r.time < best
  if (record) p.records[key] = r.time
  if (mode === 'training' || mode === 'timeTrial') {
    // No race wins, money, reputation or wear for laps against the clock.
    stageResult = undefined
    report = { result: r, reward: 0, rep: 0, best: p.records[key], record }
    if (record) save()
    sfx(r.falseStart ? 'lose' : 'win')
    return
  }
  if (!r.falseStart && c.used)
    for (const part of Object.keys(c.used)) c.used[part] = Math.min(65, c.used[part] + 1)
  const chapter = mode === 'salitre'
  const cls = category(stats(c))
  const [cupStep, cupFinal] = setup.cupByClass ? classPrizes[cls] : [1100, 3900]
  const cupFresh = mode === 'cup' && setup.cupByClass && round === 2 && r.won && !r.falseStart && !p.journey['cup_' + cls]
  const reward =
    r.falseStart || mode === 'journey'
      ? 0
      : r.won
        ? chapter
          ? 2800
          : mode === 'cup'
            ? round === 2
              ? cupFinal + (cupFresh ? 1500 : 0)
              : cupStep
            : prize()
        : 250
  const rep = r.falseStart || mode === 'journey' ? 0 : r.won ? (chapter ? 150 : 30 + round * 10 + (cupFresh ? 60 : 0)) : 5
  wearAfterRace(c, r, event.meters)
  c.damage = clamp(c.damage + r.damage, 0, 100)
  c.fuel = Math.max(0, c.fuel - (r.falseStart ? 0 : fuelUse(c, event.meters)))
  p.races++
  if (r.won) {
    p.wins++
    if (chapter) p.mission = 5
    if (cupFresh) p.journey['cup_' + cls] = 1
  }
  p.money += reward
  p.rep += rep
  stageResult = mode === 'journey' ? finishOrder(r) : undefined
  report = {
    result: r,
    reward: stageResult?.pay ?? reward,
    rep: stageResult?.rep ?? rep,
    best: p.records[key],
    record,
  }
  save()
  sfx((stageResult?.passed ?? r.won) ? 'win' : 'lose')
}
function prize() {
  const { car, opponent, skill, distance } = setup
  const bonus = opponent >= league.length
    ? ['D', 'C', 'B', 'A', 'S'].indexOf(category(stats(car))) * 180 + 300
    : opponent * 150
  // Keep the 1/8 mile payout and above unchanged. 200 m has its own record.
  return 700 + [0, 170, 170, 340, 510, 680][distance] + bonus + [-200, 0, 300][skill]
}
function opponentCar(c: Car) {
  if (mode === 'salitre') {
    const rival = createCar('golf3')
    rival.look.color = '#fafafa'
    return rival
  }
  if (mode === 'timeTrial') {
    const color = c.look.color === '#ffb627' ? '#48afff' : '#ffb627'
    return { ...c, look: { ...c.look, color, livery: undefined } }
  }
  if (mode === 'cup' && setup.cupByClass) return adaptiveRival(c, round)
  if (mode !== 'cup' && setup.opponent >= league.length) return adaptiveRival(c)
  const rival = createCar(mode === 'cup' ? ['golf', 'civic', '325i'][round] : league[setup.opponent])
  rival.look.color = '#48afff'
  return rival
}
function stakes(c: Car, best: number) {
  if (mode === 'training') return '<strong>Práctica libre</strong>Sin gasto, desgaste ni récords'
  if (mode === 'timeTrial') return '<strong>' + (best ? 'Objetivo · ' + sec(best) : 'Primera marca') + '</strong>Sin premio ni desgaste'
  if (mode === 'cup') {
    const cls = category(stats(c))
    const [step, final] = setup.cupByClass ? classPrizes[cls] : [1100, 3900]
    const extra = setup.cupByClass && !p.journey['cup_' + cls] ? 1500 : 0
    return '<strong>Copa · ' + euro(step * 2 + final + extra) + '</strong>' + (extra ? 'Incluye primera corona' : 'Tres victorias')
  }
  return '<strong>Victoria · ' + euro(prize()) + '</strong>+30 REP'
}
export function delivered() {
  if (p.mission === 1) {
    p.mission = 2
    p.rep += 20
    p.money += 600
    save()
    sfx('buy')
    notice('Entrega completada · +600 € · +20 REP')
  }
}
export function career(
  page: string,
  go: (page: string) => void,
  render: () => void,
  run: (event: Event) => void,
) {
  const c = current()
  const set = (f: () => void) => {
    f()
    save()
    render()
  }
  const target = () => p.records[recordKey(setup.car, distances[setup.distance], setup.rolling, setup.rain)]
  const start = () => {
    const story = mode === 'journey' || mode === 'salitre'
    const free = mode === 'training' || mode === 'timeTrial'
    const driver = story ? current() : setup.car
    if (!free && driver.fuel < 1) {
      notice('Depósito vacío. Reposta en el taller.')
      return
    }
    if (mode === 'journey') event = eventForOrder()
    else if (mode === 'salitre') {
      event = { rival: opponentCar(driver), meters: 402.336, rolling: false, night: true, rain: false }
    } else {
      if (!free) {
        select(driver)
        setup.baseCar = driver
        p.auto = setup.auto
        save()
      }
      event = {
        car: driver,
        rival: opponentCar(driver),
        meters: distances[setup.distance],
        rolling: setup.rolling,
        night: setup.hour === 2,
        rain: setup.rain,
        auto: setup.auto,
        options: { ...conditions(setup), target: mode === 'timeTrial' ? target() : undefined },
      }
      distance = setup.distance
      rolling = +setup.rolling
      rain = +setup.rain
      rank = category(stats(driver))
    }
    run(event)
  }
  if (page === 'story') {
    if (ongoing())
      return journal(go, render, () => {
        mode = 'journey'
        round = 0
        start()
      })
    const n = p.mission,
      i = speaker(),
      part = p.route === 1 ? 'intake' : 'tires'
    const text = [
      'Este taller era de mi aita. Si conseguimos que vuelvan los coches al elevador, podremos mantenerlo abierto. ¿Le llevas esta caja de juntas a Koldo? Está en el muelle 3.',
      'Sal del taller y sigue la carretera hacia el oeste. Koldo lleva toda la tarde esperando las juntas junto a la grúa amarilla. Te pagaré 600 €.',
      'Con estas juntas puedo cerrar el motor antes de que suba la marea. Unai anda diciendo que tu coche no aguanta un cuarto de milla. ¿Qué necesitas para plantarle cara?',
      'Unai ha reservado la recta del puerto. ' +
        (part === 'intake'
          ? 'Monta una admisión en Taller → Piezas → Flujo. Quiero oír ese motor desde el puente.'
          : 'Monta neumáticos en Taller → Piezas → Chasis. La salida puede decidir el duelo.') +
        ' Vuelve aquí cuando esté listo.',
      '¿Tú eres el fichaje de June? Si ganas a mi VR6 en la recta, Marea Roja llevará sus coches a vuestro taller. Una pasada. Cuatrocientos dos metros.',
      'A primera hora tenía tres mensajes de Marea Roja pidiendo cita. Koldo ya ha traído café. Tenemos trabajo para todo el invierno. ¿Nos apuntamos a la copa?',
    ][n]
    const advance = () => set(() => p.mission++)
    let buttons = ''
    if (n <= 1)
      buttons = hot(n ? 'Ir al muelle' : 'Aceptar entrega', () => {
        p.mission = 1
        save()
        go('world')
      })
    if (n === 2)
      buttons = ['Admisión · 400 €', 'Neumáticos · 40 REP']
        .map((l, j) =>
          btn(
            l,
            () => {
              p.route = j + 1
              if (j) p.rep += 40
              else p.money += 400
              advance()
            },
            j ? '' : 'hot',
          ),
        )
        .join('')
    if (n === 3)
      buttons = c.parts[part] ? hot('Avisar a Unai', advance) : hot('Abrir taller', () => go('shop'))
    if (n === 4)
      buttons =
        btn(p.auto ? 'Automático' : 'Manual', () => set(() => (p.auto = !p.auto))) +
        hot('Correr · 2.800 €', () => {
          mode = 'salitre'
          round = 0
          start()
        })
    if (n === 5)
      buttons =
        hot('Capítulo 02 · El polígono', () => {
          enterJourney()
          render()
        }) +
        btn('Copa del norte', () => {
          go('cup')
        })
    return panel(
      `<div class="row" style="gap:32px">${face(i, true)}<div><div class="kicker">Capítulo 01 · ${n === 5 ? 'Completado' : 'Salitre'}</div><h1>${chapters[n]}</h1><h3>${names[i]}</h3><p>${text}</p><div class="row wrap">${buttons}</div></div></div>`,
    )
  }
  if (page === 'dragSetup' || page === 'quick' || page === 'cup' || page === 'timeTrial' || page === 'training') {
    mode = page
    round = 0
    if (setup.page !== page || !p.owned.includes(setup.car)) setup = initialSetup(page)
    if (setup.baseCar !== c) { setup.car = c; setup.baseCar = c }
    return dragSetup(setup, opponentCar(setup.car), stakes(setup.car, target()), render, start)
  }
  const { result: r, best, record, rep, reward } = report
  const next = mode === 'cup' && r.won && round < 2
  const practice = mode === 'training', trial = mode === 'timeTrial'
  const timed = practice || trial
  const timedTitle = practice ? 'Práctica completada' : record ? '¡Nueva marca!' : 'Pasada completada'
  const raceName = practice ? 'Entrenamiento' : trial ? 'Contrarreloj' : mode === 'quick' ? 'Carrera rápida' : 'Duelo'
  const badge = timed ? sec(r.time) : '+' + euro(reward) + '　+' + rep + ' REP'
  return panel(`<div class="kicker">${stageResult?.title ?? (mode === 'salitre' ? 'Salitre' : mode === 'cup' ? 'Copa · Ronda ' + (round + 1) : raceName)} · ${Math.round(event.meters)} m · ${stats(event.rival).name}</div>
 <div class="split"><h1>${r.falseStart ? 'Salida falsa' : timed ? timedTitle : stageResult ? (stageResult.passed ? 'Prueba superada' : 'Objetivo pendiente') : r.won ? (mode === 'cup' && round === 2 ? '¡Copa ganada!' : '¡Victoria!') : 'Derrota'}</h1><h2 class="green">${badge}</h2></div>
 <div class="grid">${field('Tiempo total', sec(r.time))}${field(trial ? 'Referencia IA' : 'Rival', sec(r.rival))}${field('Reacción', r.falseStart ? '—' : r.reaction.toFixed(3) + ' s')}${field(record ? 'Nuevo récord' : 'Mejor marca', sec(best))}
 ${field('0 – 100 km/h', sec(r.t100))}${field('100 – 200 km/h', sec(r.t200))}${field('Paso por meta', Math.round(r.speed) + ' km/h')}${field('Máxima', Math.round(r.top) + ' km/h')}</div>
 <p>${r.falseStart ? 'Mantén el embrague al acelerar antes del verde.' : (stageResult ? stageResult.goal + ' · ' : '') + r.splits.join('　')}</p>
 <div class="split">${fields('Estado', Math.round(100 - (event.car ?? c).damage) + ' %')}<div class="row">${btn('Garaje', () => go('garage'))}${r.time > 0 && !r.falseStart ? btn('Telemetría', () => go('telemetry')) : ''}
 ${
   next
     ? hot('Siguiente ronda', () => {
         if (c.fuel < 1) return notice('Depósito vacío')
         round++
         start()
       })
     : (mode === 'salitre' && r.won) || stageResult?.passed
       ? hot('Continuar', () => go('story'))
       : mode === 'cup'
         ? hot('Volver a la copa', () => go('cup'))
         : (mode === 'salitre' || mode === 'journey' ? '' : btn('Configurar', () => go(mode))) + hot('Repetir', start)
 }</div></div>`)
}
