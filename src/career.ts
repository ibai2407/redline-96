import { stats, category, cars } from './physics'
import { notice, current, p, save, createCar, euro, clamp } from './state'
import { btn, hot, panel, face, field, tabs } from './ui'
import { fuelUse, wearAfterRace } from './condition'
import { activeOrder, chapterNr, enterJourney, ongoing, eventForOrder, finishOrder, journal } from './journey'
import { sfx } from './audio'
import type { Car, Result } from './types'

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
export type Event = { rival: Car; meters: number; rolling: boolean; night: boolean; rain: boolean }
const distances = [100, 201.168, 402.336, 804.672, 1609.344]
const lengths = ['100 m', '1/8 mi', '1/4 mi', '1/2 mi', '1 mi']
const league = ['compact', 'golf', 'civic', '325i', 'r34', 'supra']
const classPrizes: Record<string, [number, number]> = {
  D: [1100, 3200],
  C: [1400, 4000],
  B: [1700, 4800],
  A: [2200, 6200],
  S: [2900, 8200],
}
let mode = 0,
  distance = 2,
  rolling = 0,
  night = 0,
  rain = 0,
  opponent = 1,
  cupMode = 0,
  round = 0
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
        mode = 0
        go('race')
      }),
  )
}
let rank = 'C'
const sec = (n: number) => (n ? n.toFixed(3) + ' s' : '—')
export function finish(r: Result) {
  const c = current()
  const key = [category(stats(c)), c.id, event.meters, event.rolling, event.rain].join('-')
  const best = p.records[key] || Infinity
  const record = !r.falseStart && r.time > 0 && r.time < best
  if (record) p.records[key] = r.time
  if (!r.falseStart && c.used)
    for (const part of Object.keys(c.used)) c.used[part] = Math.min(65, c.used[part] + 1)
  const chapter = mode === 2
  const cls = category(stats(c))
  const [cupStep, cupFinal] = cupMode ? classPrizes[cls] : [1100, 3900]
  const cupFresh = mode === 1 && !!cupMode && round === 2 && r.won && !r.falseStart && !p.journey['cup_' + cls]
  const reward =
    r.falseStart || mode === 3
      ? 0
      : r.won
        ? chapter
          ? 2800
          : mode === 1
            ? round === 2
              ? cupFinal + (cupFresh ? 1500 : 0)
              : cupStep
            : prize()
        : 250
  const rep = r.falseStart || mode === 3 ? 0 : r.won ? (chapter ? 150 : 30 + round * 10 + (cupFresh ? 60 : 0)) : 5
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
  stageResult = mode === 3 ? finishOrder(r) : undefined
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
  if (mode === 1) {
    const [cupStep] = cupMode ? classPrizes[category(stats(current()))] : [1100, 3900]
    return cupStep
  }
  const bonus = opponent >= league.length ? ['D', 'C', 'B', 'A', 'S'].indexOf(category(stats(current()))) * 180 + 300 : opponent * 150
  return 700 + distance * 170 + bonus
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
  const start = () => {
    if (c.fuel < 1) {
      notice('Depósito vacío. Reposta en el taller.')
      return
    }
    if (mode === 3) {
      event = eventForOrder()
      run(event)
      return
    }
    const rival =
      mode === 2
        ? createCar('golf3')
        : mode === 1
          ? cupMode
            ? adaptiveRival(c, round)
            : createCar(['golf', 'civic', '325i'][round])
          : opponent >= league.length
            ? adaptiveRival(c, 0)
            : createCar(league[opponent])
    if (mode === 2) rival.look.color = '#fafafa'
    else if (mode === 0 && opponent < league.length) rival.look.color = '#48afff'
    else if (mode === 1 && !cupMode) rival.look.color = '#48afff'
    event = {
      rival,
      meters: mode === 2 ? distances[2] : distances[distance],
      rolling: !mode && !!rolling,
      night: mode === 2 || !!night,
      rain: mode !== 2 && !!rain,
    }
    run(event)
  }
  if (page === 'story') {
    if (ongoing())
      return journal(go, render, () => {
        mode = 3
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
          mode = 2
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
          mode = 1
          round = 0
          go('race')
        })
    return panel(
      `<div class="row" style="gap:32px">${face(i, true)}<div><div class="kicker">Capítulo 01 · ${n === 5 ? 'Completado' : 'Salitre'}</div><h1>${chapters[n]}</h1><h3>${names[i]}</h3><p>${text}</p><div class="row wrap">${buttons}</div></div></div>`,
    )
  }
  if (page === 'race') {
    if (mode >= 2) mode = 0
    round = 0
    const opts = (k: string, a: string[], n: number, f: (n: number) => void) =>
      '<div class="item"><span>' + k + '</span>' + tabs(a, n, (i) => set(() => f(i))) + '</div>'
    const cls = category(stats(c))
  const [cupStep, cupFinal] = cupMode ? classPrizes[cls] : [1100, 3900]
  const cupTotal = cupStep * 2 + cupFinal
  return panel(`<div class="split"><h2>Recta del puerto · ${cls}</h2>${tabs(
      ['Duelo', 'Copa del norte', 'Marcas', '1 contra 1'],
      mode,
      (i) => {
        if (i === 3) return go('multi')
        if (i === 2) {
          rank = cls
          go('ranking')
        } else set(() => (mode = i))
      },
    )}</div>
  ${opts('Distancia', lengths, distance, (i) => (distance = i))}
  ${!mode ? opts('Salida', ['Parado', 'Lanzada'], rolling, (i) => (rolling = i)) : opts('Nivel', ['Regional', 'Clase ' + cls], cupMode, (i) => (cupMode = i))}
  ${opts('Cambio', ['Automático', 'Manual'], +!p.auto, (i) => (p.auto = !i))}
  ${opts('Hora', ['Atardecer', 'Noche'], night, (i) => (night = i))}
  ${opts('Pista', ['Seca', 'Lluvia'], rain, (i) => (rain = i))}
  ${!mode ? opts('Rival', ['316i', 'GTI', 'Civic', '325i', 'R34', 'Supra', 'Adaptado'], opponent, (i) => (opponent = i)) : '<div class="item">' + (cupMode ? 'Tres rondas adaptadas a Clase ' + cls : 'Tres rondas seguidas · GTI → Civic → 325i') + '</div>'}
  <p>Calienta con GAS y pulsa LISTO. Espera al verde para acelerar. En manual cambia con ← / →. Usa N para el nitro.</p>
  <div class="split"><span class="green">${mode ? 'Copa · ' + euro(cupTotal) : 'Victoria · ' + euro(prize())}</span>${hot('Ir a la parrilla', start)}</div>`)
  }
  const { result: r, best, record, rep, reward } = report
  const next = mode === 1 && r.won && round < 2
  return panel(`<div class="kicker">${stageResult?.title ?? (mode === 2 ? 'Salitre' : mode === 1 ? 'Copa · Ronda ' + (round + 1) : 'Duelo')} · ${Math.round(event.meters)} m · ${stats(event.rival).name}</div>
 <div class="split"><h1>${r.falseStart ? 'Salida falsa' : stageResult ? (stageResult.passed ? 'Prueba superada' : 'Objetivo pendiente') : r.won ? (mode === 1 && round === 2 ? '¡Copa ganada!' : '¡Victoria!') : 'Derrota'}</h1><h2 class="green">+${euro(reward)}　+${rep} REP</h2></div>
 <div class="grid">${field('Tiempo total', sec(r.time))}${field('Rival', sec(r.rival))}${field('Reacción', r.falseStart ? '—' : r.reaction.toFixed(3) + ' s')}${field(record ? 'Nuevo récord' : 'Mejor marca', sec(best))}
 ${field('0 – 100 km/h', sec(r.t100))}${field('100 – 200 km/h', sec(r.t200))}${field('Paso por meta', Math.round(r.speed) + ' km/h')}${field('Máxima', Math.round(r.top) + ' km/h')}</div>
 <p>${r.falseStart ? 'Mantén el embrague al acelerar antes del verde.' : (stageResult ? stageResult.goal + ' · ' : '') + r.splits.join('　')}</p>
 <div class="split">${fields('Estado', Math.round(100 - c.damage) + ' %')}<div class="row">${btn('Garaje', () => go('garage'))}${r.time > 0 && !r.falseStart ? btn('Telemetría', () => go('telemetry')) : ''}
 ${
   next
     ? hot('Siguiente ronda', () => {
         if (c.fuel < 1) return notice('Depósito vacío')
         round++
         start()
       })
     : (mode === 2 && r.won) || stageResult?.passed
       ? hot('Continuar', () => go('story'))
       : mode === 1
         ? hot('Volver a la copa', () => go('race'))
         : hot('Repetir', start)
 }</div></div>`)
}
