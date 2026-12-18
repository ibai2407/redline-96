import { stats, cars, category } from './physics'
import { p, notice, current, createCar, parse } from './state'
import { btn, hot, panel, tabs } from './ui'
import { drawCar } from './sprite'
import { Room, token, type Message } from './network'
import { versus, readPedals, unpack } from './versus'
import { sfx } from './audio'
import type { Car, Scene, Result } from './types'
import './multiplayer.css'

type Config = {
  distance: number
  auto: boolean
  night: boolean
  rain: boolean
}
type RaceData = { drivers: [Car, Car]; options: Config }
type RaceResult = [Result, Result]
type RecordData = RaceData & { inputs: number[]; result: RaceResult }
type Start = (id: 'online' | 'versus', make: (ctx: CanvasRenderingContext2D) => Scene) => void
const historyKey = 'redline96.duels.v1'
const courses = [100, 201.168, 402.336, 804.672, 1609.344]
const names = ['100 m', '1/8 mi', '1/4 mi', '1/2 mi', '1 mi']
const labels = ['Puerto', 'Puerto de noche']
const paint = ['#00b9e8', '#ff334c']
function isConfig(v: any): v is Config {
  return (
    !!v &&
    Number.isInteger(v.distance) &&
    courses[v.distance] !== undefined &&
    ['auto', 'night', 'rain'].every((k) => typeof v[k] === 'boolean')
  )
}
function clone<T>(x: T): T {
  return JSON.parse(JSON.stringify(x))
}
function withoutSetups(c: Car) {
  const copy = clone(c)
  delete copy.setups
  return copy
}
function checked(c: unknown, local = false): Car {
  // Reuse the save validator without loading any remote progress or money.
  const car = c as Car
  if (!car || JSON.stringify(car).length > (local ? 115000 : 12000) || typeof car.id !== 'string')
    throw Error()
  const valid = parse(JSON.stringify({ ...p, owned: [car], active: car.id }))
  return withoutSetups(valid.owned[0])
}
function load(): RecordData[] {
  try {
    const records = JSON.parse(localStorage.getItem(historyKey) || '[]')
    if (!Array.isArray(records)) return []
    return records
      .filter(
        (rec) =>
          isConfig(rec.options) &&
          rec.drivers.length === 2 &&
          rec.drivers.every((c: unknown) => checked(c, true)) &&
          rec.result.length === 2 &&
          rec.result.every((r: Result) => Number.isFinite(r.time)) &&
          rec.inputs.length < 20000 &&
          rec.inputs.every((n: number) => Number.isInteger(n) && n >= 0 && n < 4194304),
      )
      .slice(0, 6)
  } catch {
    return []
  }
}
const rankingKey = 'redline96.duels.best.v1'
type Mark = {
  model: string
  hp: number
  time: number
  speed: number
  lane: number
  online: boolean
  auto: boolean
}
function leaderboard(): Record<string, Mark[]> {
  const result: Record<string, Mark[]> = {}
  try {
    const data = JSON.parse(localStorage.getItem(rankingKey) || '{}')
    for (const [key, value] of Object.entries(data)) {
      if (!/^[0-4]-[01]$/.test(key) || !Array.isArray(value)) continue
      result[key] = value
        .filter(
          (m) =>
            m &&
            cars.some((c) => c.id === m.model) &&
            [1, 2].includes(m.lane) &&
            [m.time, m.speed, m.hp].every((n) => Number.isFinite(n) && n > 0),
        )
        .slice(0, 5)
    }
  } catch {
    /* Damaged rankings never affect game saves or replays. */
  }
  return result
}
function updateBoard(data: RecordData) {
  tableCourse = data.options.distance
  tableRain = +data.options.rain
  const key = tableCourse + '-' + tableRain
  const board = leaderboard()
  const current = board[key] ?? []
  for (const [i, result] of data.result.entries()) {
    if (!result.time || result.falseStart) continue
    const c = data.drivers[i]
    current.push({
      model: c.id,
      hp: stats(c).hp,
      time: result.time,
      speed: result.speed,
      lane: i + 1,
      online: !!room,
      auto: data.options.auto,
    })
  }
  board[key] = current.sort((a, b) => a.time - b.time).slice(0, 5)
  try {
    localStorage.setItem(rankingKey, JSON.stringify(board))
  } catch {
    notice('No hay espacio para la clasificación.')
  }
}
function showBoard() {
  const marks = leaderboard()[tableCourse + '-' + tableRain] || []
  const rows = marks
    .map((m, i) => {
      const model = cars.find((c) => c.id === m.model)!
      return `<div class="item"><span class="gold">0${i + 1}</span><div class="flex">${model.name}<br><small>${m.online ? 'En línea' : 'Local'} · J${m.lane} · ${m.hp} CV · ${m.auto ? 'Auto' : 'Manual'} · ${Math.round(m.speed)} km/h</small></div><b class="green">${sec(m.time)}</b></div>`
    })
    .join('')
  return (
    '<div class="mp-settings">' +
    tabs(names, tableCourse, (i) => {
      tableCourse = i
      refresh()
    }) +
    tabs(['Seco', 'Lluvia'], tableRain, (i) => {
      tableRain = i
      refresh()
    }) +
    '</div><div class="mp-history">' +
    (rows || '<p>Sin registros en esta categoría.</p>') +
    '</div><small>Cinco mejores tiempos del dispositivo por distancia y pista. Ambos carriles cuentan. Incluye la reacción.</small>'
  )
}
function record(data: RecordData) {
  updateBoard(data)
  // Preserve storage for saves and backups even for long sessions with custom liveries.
  const list = [data, ...load().slice(0, 5)]
  while (list.length > 1 && JSON.stringify(list).length > 500000) list.pop()
  try {
    localStorage.setItem(historyKey, JSON.stringify(list))
  } catch {
    notice('No hay espacio para guardar la repetición.')
  }
}
function sec(t: number) {
  return t ? t.toFixed(3).replace('.', ',') + ' s' : '—'
}
let tableCourse = 0,
  tableRain = 0
let mode = 0,
  room: Room | undefined,
  guestCar: Car | undefined,
  localCars: Car[] = [],
  ready = false,
  otherReady = false
let options: Config = { distance: 0, auto: true, night: false, rain: false }
let remoteRace: ((msg: Message) => void) | undefined
let result: RecordData | undefined
let overlay = ''
let refresh = () => {},
  route = (page: string) => {},
  run: Start = () => {}
let previous = '',
  revision = ''
let onlineScore = [0, 0]
let uiPing = 0

function reset() {
  ready = otherReady = false
  remoteRace = undefined
}
export function leaveMultiplayer() {
  clearInterval(uiPing)
  room?.close()
  room = guestCar = result = undefined
  revision = ''
  reset()
  overlay = ''
  localCars = []
  mode = 0
  onlineScore = [0, 0]
}

function nowCar() {
  const c = withoutSetups(current())
  // Keep the entire setup under the conservative 16 KiB room message limit.
  if (room && JSON.stringify(c).length > 12000) delete c.look.livery
  return c
}
function session(): RaceData {
  const cars = room ? (room.host ? [nowCar(), guestCar] : [guestCar, nowCar()]) : localCars
  return clone({ options, drivers: cars as [Car, Car] })
}
function sendSetup(retry = false) {
  if (room?.state === 'connected') {
    if (room.host && (!retry || !revision)) revision = token()
    room.send(['setup', nowCar(), room.host ? options : null, revision])
  }
}
function connect(isHost: boolean, code: string) {
  if (!navigator.onLine) {
    notice('Necesitas internet para abrir una sala. Local y Repeticiones funcionan sin conexión.')
    return
  }
  room?.close()
  reset()
  result = guestCar = undefined
  previous = isHost ? '' : code
  const changed = () => {
    const running = !!remoteRace
    reset()
    guestCar = result = undefined
    revision = ''
    onlineScore = [0, 0]
    if (room?.state === 'connected' && room.host) sendSetup()
    if (running) {
      route('multi')
      notice('Conexión interrumpida. Manga anulada sin registrar tiempos.')
    } else refresh()
  }
  room = new Room(isHost, code, changed, receive)
  clearInterval(uiPing)
  uiPing = window.setInterval(() => {
    const el = document.querySelector('#mp-latency')
    if (el && room) el.textContent = room.rtt < 0 ? '…' : room.rtt + ' ms'
    if (room?.host && room.state === 'connected' && !guestCar && revision) sendSetup(true)
  }, 500)
  refresh()
}
function receive(msg: Message) {
  if (!room || room.state !== 'connected') return
  if (remoteRace) return remoteRace(msg)
  if (msg[0] === 'setup') {
    try {
      if (!room.host) {
        if (!isConfig(msg[2]) || typeof msg[3] !== 'string' || !/^[A-HJ-NP-Z2-9]{10}$/.test(msg[3]))
          throw Error()
        if (guestCar && revision === msg[3]) {
          sendSetup(true)
          return
        }
        options = msg[2]
        revision = msg[3]
      } else if (msg[3] !== revision || guestCar) return
      guestCar = checked(msg[1])
      if (!room.host) sendSetup()
      ready = otherReady = false
      refresh()
    } catch {
      leaveMultiplayer()
      refresh()
      notice('El coche rival requiere otra versión del juego.')
    }
  }
  if (!guestCar || msg[2] !== revision) return
  if (msg[0] === 'ready') {
    otherReady = msg[1] === true
    if (ready && otherReady && room.host) begin()
    else refresh()
  }
  if (
    msg[0] === 'begin' &&
    !room.host &&
    ready &&
    otherReady &&
    typeof msg[1] === 'string' &&
    /^[A-HJ-NP-Z2-9]{10}$/.test(msg[1])
  )
    begin(msg[1])
}
function begin(id = token()) {
  if (!room || !guestCar) return
  if (room.host) room.send(['begin', id, revision])
  launch(session(), 'online', id)
}
function confirm() {
  if (!room) {
    launch(session(), 'local')
    return
  }
  if (!guestCar) return
  ready = !ready
  room.send(['ready', ready, revision])
  if (ready && otherReady && room.host) begin()
  else refresh()
}
function launch(data: RaceData, kind: 'local' | 'online' | 'watch' | 'ghost', id = '', replay?: RecordData) {
  const online = kind === 'online'
  const owner = online ? (room?.host ? 0 : 1) : kind === 'ghost' ? 0 : -1
  const {
    drivers: [a, b],
    options: o,
  } = data
  const inputs: number[] = []
  const us = readPedals(a, 0, o.auto, 0)
  const them = readPedals(b, 1, o.auto, online ? 0 : 1)
  const remote: number[] = [],
    local: number[] = []
  let previousReady = 0,
    held = 0,
    tapped = 0,
    pending = 0,
    clock = 0,
    completed: RaceResult | undefined,
    verified = '',
    watching = true,
    lastPacket = performance.now()
  function end(r: RaceResult) {
    if (!watching) return
    watching = false
    reset()
    if (online) {
      onlineScore[0] += Number(r[0].won)
      onlineScore[1] += Number(r[1].won)
    }
    if (kind === 'watch') {
      result = undefined
    } else {
      result = { ...data, result: r, inputs }
      if (kind !== 'ghost') record(result)
      sfx(owner === -1 ? 'beep' : r[owner === 0 ? 0 : 1].won ? 'win' : 'lose')
    }
    route('multi')
  }
  const digest = (r: RaceResult) =>
    JSON.stringify(r.map((x) => [x.won, x.falseStart, Math.round(x.time * 1000), Math.round(x.speed * 10)]))
  function check() {
    if (!completed || !verified) return
    if (verified === digest(completed)) end(completed)
    else {
      leaveMultiplayer()
      route('multi')
      notice('Resultados distintos. Manga anulada.')
    }
  }
  if (online)
    remoteRace = (msg) => {
      if (msg[1] !== id || !watching) return
      if (
        msg[0] === 'frames' &&
        msg[2] === remote.length &&
        Array.isArray(msg[3]) &&
        msg[3].length <= 6 &&
        msg[3].every((n) => Number.isInteger(n) && n >= 0 && n < 2048) &&
        remote.length - inputs.length < 90
      ) {
        remote.push(...msg[3])
        lastPacket = performance.now()
      }
      if (msg[0] === 'finish' && typeof msg[2] === 'string') {
        verified = msg[2]
        check()
      }
    }
  run(online ? 'online' : 'versus', (ctx) => {
    const match = versus(
      ctx,
      a,
      b,
      courses[o.distance],
      o.auto,
      o.night,
      o.rain,
      (a, b) => {
        if (!online) return end([a, b])
        completed = [a, b]
        room?.send(['finish', id, digest(completed)])
        check()
      },
      true,
      owner,
      kind,
    )
    match.frame(0, unpack(0, 0))
    return {
      frame(dt, input) {
        if (!watching) return
        if (online && performance.now() - lastPacket > 13000) {
          watching = false
          reset()
          result = undefined
          if (room?.state === 'connected' && room.host) {
            guestCar = undefined
            sendSetup()
          }
          route('multi')
          notice('Se perdió la sincronía. Manga anulada.')
          return
        }
        if (completed) return
        // Numbered input streams, no positions or finish times supplied by a rival.
        // Each peer advances the same 60 Hz simulation only after both inputs arrive.
        const sample = kind === 'watch' ? 0 : owner === 1 ? them(input) : us(input)
        const pair = sample | (kind === 'local' ? them(input) << 11 : 0)
        held = pair & (31 | (31 << 11))
        tapped |= pair & ~(31 | (31 << 11))
        clock = Math.min(0.1, clock + dt)
        const start = local.length
        // Bound unsimulated input on slow links. Permit a little more
        // jitter above 250 ms, without increasing the steady-state delay.
        const lead = online ? Math.max(20, Math.min(40, Math.ceil(room!.rtt * 0.06) + 5)) : 20
        while (clock >= 1 / 60 && local.length - inputs.length < lead) {
          clock -= 1 / 60
          local.push(held | tapped)
          tapped = 0
        }
        if (online && local.length > start) room?.send(['frames', id, start, local.slice(start)])
        const available = Math.min(inputs.length + 6, local.length, online ? remote.length : Infinity)
        while (inputs.length < available && watching && !completed) {
          const i = inputs.length
          let bits = local[i]
          if (online) {
            bits = owner === 0 ? local[i] | (remote[i] << 11) : remote[i] | (local[i] << 11)
            previousReady |= ((bits >> 10) & 1) | (((bits >> 21) & 1) << 1)
            bits &= ~(1024 | (1024 << 11))
            if (previousReady === 3 && !pending) {
              bits |= 1024
              pending = 1
            }
          } else if (kind === 'watch' || kind === 'ghost') {
            const rec = replay!.inputs[i]
            if (rec === undefined && kind === 'watch') {
              route('multi')
              notice('La repetición pertenece a otra versión de la física.')
              return
            }
            if (kind === 'watch') bits = rec
            else bits = (bits & 1023) | (rec & ~1023)
          }
          inputs.push(bits)
          match.frame(1 / 60, unpack(bits & 2047, bits >> 11), i === available - 1)
        }
        if (!watching || completed) return
        if (inputs.length > 19000) {
          leaveMultiplayer()
          route('multi')
          notice('Tiempo de sesión agotado.')
          return
        }
        if (online) {
          ctx.save()
          ctx.font = '700 18px "Chakra Petch"'
          ctx.fillStyle = '#f1dd9f'
          ctx.textAlign = 'center'
          ctx.fillText(room!.rtt < 0 ? '…' : room!.rtt + ' ms', 723, 45)
          if (!pending) {
            ctx.fillStyle = '#0c1125'
            ctx.fillRect(488, 160, 304, 80)
            ctx.fillStyle = previousReady & (1 << owner) ? '#25344d' : '#ed2544'
            ctx.fillRect(492, 164, 296, 72)
            ctx.fillStyle = 'white'
            ctx.font = 'italic 800 24px "Barlow Condensed"'
            ctx.fillText(
              previousReady & (1 << owner) ? 'ESPERANDO AL RIVAL' : 'ESTOY LISTO  /  INTRO',
              640,
              208,
            )
          }
          ctx.restore()
        }
      },
      dispose() {
        watching = false
      },
    }
  })
}

function driverCard(c: Car, i: number, showResult?: Result) {
  const s = stats(c)
  const control = i
    ? '↑ gas · ↓ embrague · L nitro · ←/→ cambio'
    : 'W gas · C embrague · F nitro · A/D cambio'
  const own = room && Number(!room.host) === i
  const tag = room ? (own ? 'Tú' : 'Rival') : 'Piloto'
  return `<section class="mp-car mp-${i}">
 <div class="split"><span class="kicker">${tag} 0${i + 1}</span><b>${s.engine} · ${s.drive}</b></div>
 <canvas width="476" height="148" data-pilot="${i}"></canvas>
 <div class="split"><h3>${s.name}</h3>${
   !room && !showResult
     ? btn('Cambiar', () => {
         overlay = 'select' + i
         refresh()
       })
     : ''
 }</div>
 <div class="mp-stats">${s.hp} CV · ${s.nm} Nm · ${s.kg} kg · ${s.boost.toFixed(2)} bar · Clase ${category(s)} (${Math.round((s.hp * 1000) / s.kg)} CV/t)</div>
 ${
   showResult
     ? '<div class="split"><h2>' +
       (showResult.falseStart ? 'Salida falsa' : sec(showResult.time)) +
       '</h2><b>' +
       Math.round(showResult.speed) +
       ' km/h</b></div><small>Reacción ' +
       sec(showResult.reaction) +
       ' · 0–100 ' +
       sec(showResult.t100) +
       '</small>'
     : '<small>' +
       (room && !own
         ? 'Nitro ' + s.nitro + ' CV · ' + s.gears.length + ' marchas · Corte ' + s.limit + ' rpm'
         : control) +
       '</small>'
 }
 </section>`
}
function cards(data: RaceData, r?: RaceResult) {
  queueMicrotask(() =>
    document.querySelectorAll<HTMLCanvasElement>('[data-pilot]').forEach((el) => {
      const index = Number(el.dataset.pilot)
      drawCar(el.getContext('2d')!, data.drivers[index], 238, 137, 360)
    }),
  )
  return (
    '<div class="mp-cards">' + data.drivers.map((car, i) => driverCard(car, i, r?.[i])).join('') + '</div>'
  )
}
function configure() {
  const allow = !room || room.host
  const change = (f: () => void) => {
    f()
    reset()
    if (room) {
      guestCar = undefined
      sendSetup()
    }
    refresh()
  }
  const setting = (arr: string[], n: number, cb: (i: number) => void) =>
    allow ? tabs(arr, n, (i) => change(() => cb(i))) : '<b>' + arr[n] + '</b>'
  return (
    '<div class="mp-settings">' +
    setting(names, options.distance, (i) => (options.distance = i)) +
    setting(labels, +options.night, (i) => (options.night = !!i)) +
    setting(['Seco', 'Lluvia'], +options.rain, (i) => (options.rain = !!i)) +
    setting(['Auto', 'Manual'], +!options.auto, (i) => (options.auto = !i)) +
    '</div>'
  )
}
function safeStatus(text: string) {
  const node = document.createElement('span')
  node.textContent = text.slice(0, 200)
  return node.innerHTML
}
function updateLobby() {
  const leave = () => {
    leaveMultiplayer()
    mode = 1
    refresh()
  }
  if (result) {
    const rec = result
    const winner = rec.result.findIndex((x) => x.won)
    const text =
      winner === -1
        ? 'Empate'
        : room
          ? winner === +!room.host
            ? 'Victoria'
            : 'Derrota'
          : 'Gana J' + (winner + 1)
    return `<div class="split"><h2>${text}</h2><small>${room ? 'Verificado por ambos · ' + onlineScore.join(' – ') : 'Resultado local'} · ${names[rec.options.distance]}</small></div>${cards(rec, rec.result)}
   <div class="split">${btn('Salir', () => {
     leaveMultiplayer()
     route('race')
   })}
   ${
     room
       ? '<span class="gold">' + (otherReady ? 'Tu rival quiere revancha' : 'Misma configuración') + '</span>'
       : btn('Ver repetición', () => {
           result = undefined
           launch(rec, 'watch', '', rec)
         })
   }
   ${
     room
       ? hot(ready ? 'Cancelar revancha' : 'Revancha', confirm)
       : hot('Nueva carrera', () => {
           result = undefined
           refresh()
         })
   }</div>`
  }
  if (overlay) {
    const i = +overlay.slice(-1)
    const available = [
      ...p.owned,
      ...cars.filter((c) => !p.owned.some((m) => m.id === c.id)).map((c) => createCar(c.id)),
    ]
    queueMicrotask(() =>
      document.querySelectorAll<HTMLCanvasElement>('[data-choice]').forEach((el) => {
        drawCar(el.getContext('2d')!, available[Number(el.dataset.choice)], 124, 84, 219)
      }),
    )
    return (
      '<div class="split"><h2>Coche J' +
      (i + 1) +
      '</h2>' +
      btn('Cancelar', () => {
        overlay = ''
        refresh()
      }) +
      '</div><div class="mp-choices">' +
      available
        .map((car, j) => {
          const s = stats(car)
          return btn(
            '<canvas width="248" height="90" data-choice="' +
              j +
              '"></canvas><div>' +
              s.name +
              '<br><small>' +
              s.hp +
              ' CV · ' +
              (j < p.owned.length ? 'Garaje' : 'Invitado') +
              '</small></div>',
            () => {
              localCars[i] = withoutSetups(car)
              if (localCars[0].look.color === localCars[1].look.color) localCars[i].look.color = paint[i]
              overlay = ''
              refresh()
            },
          )
        })
        .join('') +
      '</div>'
    )
  }
  const heading =
    '<div class="split"><h2>Uno contra uno</h2>' +
    (room
      ? btn('Cerrar sala', leave)
      : tabs(['Local', 'En línea', 'Repeticiones', 'Marcas'], mode, (i) => {
          mode = i
          refresh()
        })) +
    '</div>'
  if (mode === 3) return heading + showBoard()
  if (mode === 2) {
    const records = load()
    return (
      heading +
      '<div class="mp-history">' +
      (records
        .map((rec, i) => {
          const t = rec.result
          return (
            '<div class="item"><div class="flex">' +
            stats(rec.drivers[0]).name +
            ' · ' +
            stats(rec.drivers[1]).name +
            '<br><small>' +
            names[rec.options.distance] +
            ' · J1 ' +
            sec(t[0].time) +
            ' / J2 ' +
            sec(t[1].time) +
            '</small></div>' +
            btn('Ver', () => launch(rec, 'watch', '', rec)) +
            (t[1].time > 0
              ? btn('Fantasma', () =>
                  launch(
                    {
                      drivers: [nowCar(), rec.drivers[1]],
                      options: rec.options,
                    },
                    'ghost',
                    '',
                    rec,
                  ),
                )
              : '') +
            '</div>'
          )
        })
        .join('') || '<p>Aquí se guardan hasta seis duelos en este dispositivo.</p>') +
      '</div><small>En Fantasma compites con tu coche actual contra la grabación de J2. El semáforo sigue la grabación.</small>'
    )
  }
  if (!mode)
    return (
      heading +
      cards(session()) +
      configure() +
      '<div class="split"><small>Teclado compartido, dos mandos o pantalla táctil. Sin premios ni desgaste.</small>' +
      hot('Ir a la parrilla', confirm) +
      '</div>'
    )
  if (!room) {
    const join = () => {
      const code = document
        .querySelector<HTMLInputElement>('#mp-code')!
        .value.toUpperCase()
        .replace(/[\s-]+/g, '')
      if (!/^[A-HJ-NP-Z2-9]{10}$/.test(code)) {
        notice('Introduce los diez caracteres de tu invitación.')
        return
      }
      connect(false, code)
    }
    queueMicrotask(() => {
      const el = document.querySelector<HTMLInputElement>('#mp-code')
      if (el) {
        el.value = previous
        el.onkeydown = (e) => {
          if (e.key === 'Enter') join()
        }
      }
    })
    const s = stats(current())
    return (
      heading +
      `<div class="kicker">Sala privada · ${s.name} · ${s.hp} CV${navigator.onLine ? '' : ' · SIN CONEXIÓN'}</div>
     <div class="mp-cards">
      <section class="mp-car mp-0"><h3>J1 · Crear sala</h3><p>Elige la pista y comparte tu código con un amigo.</p>${hot('Crear sala', () => connect(true, token()))}</section>
      <section class="mp-car mp-1"><h3>J2 · Tengo invitación</h3><input id="mp-code" aria-label="Código de sala" placeholder="CÓDIGO" maxlength="16" spellcheck="false" autocorrect="off" autocapitalize="characters" autocomplete="off" enterkeyhint="go">${btn('Unirme', join)}</section>
     </div><small>El coche activo se comparte con tu rival. Servidor REDLINE · WebSocket seguro. Juega con alguien de confianza.${JSON.stringify(nowCar()).length > 12000 ? ' Se omitirá el vinilo por su tamaño.' : ''}</small>`
    )
  }
  if (room.state === 'error') {
    return (
      heading +
      '<p>' +
      safeStatus(room.problem) +
      '</p><div class="row">' +
      btn('Volver', leave) +
      hot('Reconectar', () => {
        const { host, code } = room!
        connect(host, code)
      }) +
      '</div>'
    )
  }
  if (room.state === 'waiting') {
    return (
      heading +
      '<p>' +
      (safeStatus(room.problem) || 'Tu rival debe pulsar «En línea» e introducir esta invitación.') +
      '</p><div class="mp-key">' +
      room.code +
      '</div><div class="split"><span class="kicker">Esperando a J2… · Mantén esta pantalla abierta</span>' +
      hot('Copiar código', async () => {
        try {
          await navigator.clipboard.writeText(room!.code)
          notice('Código copiado')
        } catch {
          notice('Selecciona el código para copiarlo manualmente.')
        }
      }) +
      '</div>'
    )
  }
  if (!guestCar)
    return (
      heading +
      '<p>' +
      (safeStatus(room.problem) ||
        (room.state === 'opening'
          ? 'Solicitando sala al servidor REDLINE…'
          : 'Conectando con el otro piloto…')) +
      '</p><small>Mantén el juego abierto en ambos móviles hasta que aparezcan los dos coches.</small>'
    )
  return (
    heading +
    cards(session()) +
    configure() +
    '<div class="split"><div><span class="green" id="mp-latency">' +
    (room.rtt < 0 ? '…' : room.rtt + ' ms') +
    '</span> · ' +
    (otherReady ? 'Rival listo' : room.host ? 'Configura la prueba' : 'J1 elige la pista') +
    '</div>' +
    hot(ready ? 'Cancelar' : 'Estoy listo', confirm) +
    '</div>'
  )
}

export function multiplayer(go: (page: string) => void, render: () => void, start: Start) {
  route = go
  refresh = render
  run = start
  if (!localCars.length) {
    const first = nowCar(),
      second = withoutSetups(p.owned.find((c) => c !== current()) || first)
    if (first.look.color === second.look.color) second.look.color = '#ff9f3f'
    localCars = [first, second]
  }
  return panel('<div class="mp">' + updateLobby() + '</div>')
}
