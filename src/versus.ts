import { estuary, prepareLaunch, racer, shift, step } from './race'
import { drawCar } from './sprite'
import { motor, sfx } from './audio'
import { p } from './state'
import type { Car, Input, Result } from './types'

type Ctx = CanvasRenderingContext2D
const cyan = '#5be6ff',
  coral = '#ff5a6e',
  white = '#f6fbff',
  gold = '#ffd275',
  green = '#59ffad',
  grey = '#9cafce',
  navy = '#0a0e1a'
const time = (x: number) => x.toFixed(3).replace('.', ',') + ' s'
const keys = [
  { gas: 'KeyW', clutch: 'KeyC', nitro: 'KeyF', up: 'KeyD', down: 'KeyA' },
  { gas: 'ArrowUp', clutch: 'ArrowDown', nitro: 'KeyL', up: 'ArrowRight', down: 'ArrowLeft' },
]
type Pedal = keyof (typeof keys)[number]
type Pad = {
  name: Pedal
  label: string
  hint: string
  x: number
  y: number
  w: number
  h: number
  button: number
}
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
const hit = (pos: { x: number; y: number }, x: number, y: number, w: number, h: number) =>
  pos.x >= x && pos.x <= x + w && pos.y >= y && pos.y <= y + h

function lane(car: Car, i: number, auto: boolean) {
  const r = racer(car, false)
  const pads: Pad[] = []
  function pad(
    name: Pedal,
    label: string,
    hint: string,
    x: number,
    y: number,
    w: number,
    h: number,
    button: number,
  ) {
    // Mirror the pedal groups so each player's outside thumb stays on the gas.
    pads.push({ name, label, hint, x: i ? 1280 - x - w : x, y, w, h, button })
  }
  pad('gas', 'GAS', i ? '↑' : 'W', 14, 558, 134, 148, 7)
  pad('clutch', 'EMBR.', i ? '↓' : 'C', 157, 558, 98, r.s.nitro > 0 ? 70 : 148, 6)
  if (r.s.nitro > 0) pad('nitro', 'NITRO', i ? 'L' : 'F', 157, 636, 98, 70, 2)
  if (!auto) {
    pad('up', '+', i ? '→' : 'D', 264, 558, 81, 75, 5)
    pad('down', '−', i ? '←' : 'A', 264, 641, 81, 65, 4)
  }
  return {
    r,
    i,
    pads,
    accent: i ? coral : cyan,
    base: i ? 652 : 371,
    held: new Set<Pedal>(),
    tapped: new Set<Pedal>(),
    previous: new Set<number>(),
    cue: '',
    cueTime: 0,
    speed: 0,
    ignore: false,
    foul: false,
    splits: [] as string[],
    clouds: [] as { age: number; origin: number; drift: number }[],
  }
}
type Lane = ReturnType<typeof lane>

// Compact input format. Each peer may only control its own lane.
// Five held bits, five new presses, plus one ready bit.
export function readPedals(car: Car, i: number, auto: boolean, padNumber: number) {
  const l = lane(car, i, auto)
  return (input: Input) => {
    const ready = controls(l, input, false, padNumber)
    let mask =
      Number(
        ready ||
          input.pressed.has('Enter') ||
          input.pressed.has('NumpadEnter') ||
          input.taps.some((pt) => hit(pt, 499, 162, 282, 75)),
      ) << 10
    Object.keys(keys[i]).forEach((key, j) => {
      if (l.held.has(key as Pedal)) mask |= 1 << j
      if (l.tapped.has(key as Pedal)) mask |= 32 << j
    })
    return mask
  }
}
export function unpack(a: number, b: number): Input {
  const held = new Set<string>(),
    pressed = new Set<string>()
  for (const [i, n] of [a, b].entries())
    Object.values(keys[i]).forEach((code, j) => {
      if (n & (1 << j)) held.add(code)
      if (n & (32 << j)) pressed.add(code)
    })
  if ((a | b) & 1024) pressed.add('Enter')
  return { keys: held, pressed, taps: [], pointers: [] }
}
function controls(l: Lane, input: Input, network: boolean, padNumber = l.i) {
  let gamepad: Gamepad | null = null
  try {
    if (!network) gamepad = Array.from(navigator.getGamepads?.() || []).filter(Boolean)[padNumber]
  } catch {
    /* Optional API */
  }
  l.held.clear()
  l.tapped.clear()
  for (const pad of l.pads) {
    const { x, y, w, h, button, name } = pad
    const key = keys[l.i][name]
    const game = gamepad?.buttons[button]?.pressed
    if (input.keys.has(key) || game || input.pointers.some((pt) => hit(pt, x, y, w, h))) l.held.add(name)
    if (
      input.pressed.has(key) ||
      (game && !l.previous.has(button)) ||
      input.taps.some((pt) => hit(pt, x, y, w, h))
    )
      l.tapped.add(name)
    if (game) l.previous.add(button)
    else l.previous.delete(button)
  }
  if (!l.held.has('gas') || l.held.has('clutch')) l.ignore = false
  if (l.ignore) l.held.delete('gas')
  return gamepad?.buttons[0]?.pressed
}

// Both drivers share a clock and the same physics as the solo race.
// Interpolation keeps finish order independent of the order of the two loops.
export function versus(
  ctx: Ctx,
  a: Car,
  b: Car,
  meters: number,
  auto: boolean,
  night: boolean,
  rain: boolean,
  finish: (a: Result, b: Result) => void,
  network = false,
  owner = -1,
  kind: 'local' | 'online' | 'watch' | 'ghost' = 'local',
) {
  const lanes = [lane(a, 0, auto), lane(b, 1, auto)]
  const drawTrack = estuary(night)
  const splits = [18.288, 100, 201.168, 402.336, 804.672].filter((x) => x + 1 < meters)
  const wait = 2.2
  let phase: 'grid' | 'tree' | 'race' | 'foul' | 'done' = 'grid'
  let clock = 0,
    elapsed = 0,
    cutoff = Infinity,
    smokeClock = 0
  function result(l: Lane, opponent: Lane): Result {
    const r = l.r,
      other = opponent.r
    const tie = Math.round(r.end * 1000) === Math.round(other.end * 1000)
    return {
      won: !l.foul && (opponent.foul || (!!r.end && (!other.end || (!tie && r.end < other.end)))),
      falseStart: l.foul,
      time: r.end,
      rival: other.end,
      reaction: Math.max(0, r.reaction),
      speed: l.speed,
      top: r.top * 3.6,
      t100: r.t100,
      t200: r.t200,
      splits: l.splits,
      damage: Math.min(100, r.damage + r.wear * 0.13),
    }
  }
  let dispatched = false
  function close() {
    dispatched = true
    phase = 'done'
    const [l, h] = lanes
    finish(result(l, h), result(h, l))
  }
  function message(l: Lane, msg: string) {
    if (msg) {
      l.cue = msg
      l.cueTime = elapsed + 0.8
    }
  }
  function advance(l: Lane, dt: number) {
    const r = l.r
    if (r.end) {
      r.x += r.v * dt
      r.turn += (r.v * dt) / 0.304
      r.v = Math.max(0, r.v - 2 * dt)
      r.flame = 0
      r.nos = false
      return
    }
    const gas = l.held.has('gas'),
      clutch = l.held.has('clutch')
    if (r.reaction < 0 && gas && !clutch) r.reaction = clock
    const x0 = r.x,
      v0 = r.v
    message(l, step(r, dt, gas, clutch, l.held.has('nitro'), auto, rain, false))
    const speedAt = (k: number) => clock + (dt * (k / 3.6 - v0)) / (r.v - v0) - Math.max(r.reaction, 0)
    if (!r.t100 && v0 < 100 / 3.6 && r.v >= 100 / 3.6) r.t100 = speedAt(100)
    if (!r.t200 && v0 < 200 / 3.6 && r.v >= 200 / 3.6) r.t200 = speedAt(200) - r.t100
    const crossed = (x: number) => clock + (dt * (x - x0)) / (r.x - x0)
    const marker = splits[l.splits.length]
    if (r.x >= marker)
      l.splits.push((marker < 20 ? '60 ft' : Math.round(marker) + ' m') + ' · ' + time(crossed(marker)))
    if (r.x >= meters) {
      r.end = crossed(meters)
      l.speed = r.v * 3.6
      cutoff = Math.min(cutoff, r.end + 10)
      sfx('beep')
    }
  }
  function update(dt: number, input: Input) {
    elapsed += dt
    const ready =
      lanes.map((l) => controls(l, input, network)).some(Boolean) ||
      input.pressed.has('Enter') ||
      input.pressed.has('NumpadEnter') ||
      input.taps.some((pt) => hit(pt, 499, 162, 282, 75))
    if (phase === 'foul') {
      clock += dt
      if (clock > 0.9) close()
      return
    }
    if (phase === 'grid' && ready) {
      phase = 'tree'
      clock = -wait
      for (const l of lanes)
        if (l.held.has('gas') && !l.held.has('clutch')) {
          l.ignore = true
          l.held.delete('gas')
        }
      sfx('beep')
    }
    if (phase === 'tree') {
      for (const l of lanes) l.foul = l.held.has('gas') && !l.held.has('clutch')
      if (lanes.some((l) => l.foul)) {
        phase = 'foul'
        clock = 0
        sfx('lose')
        return
      }
      const n = Math.floor((clock + wait) / 0.62)
      clock += dt
      if (clock >= 0) {
        phase = 'race'
        clock = 0
        sfx('go')
      } else if (n < 2 && Math.floor((clock + wait) / 0.62) > n) sfx('beep')
    }
    if (phase === 'race') {
      if (!auto)
        for (const l of lanes) {
          const dir = Number(l.tapped.has('up')) - Number(l.tapped.has('down'))
          if (dir && !l.r.end) message(l, shift(l.r, dir, l.held.has('clutch'), true))
        }
      const count = Math.ceil(dt * 120)
      for (let i = 0; i < count; i++) {
        for (const l of lanes) advance(l, dt / count)
        clock += dt / count
      }
      if (lanes.every((l) => l.r.end) || clock > cutoff || clock > 180) {
        close()
        return
      }
    } else
      for (const l of lanes) {
        const gas = l.held.has('gas')
        prepareLaunch(l.r, dt, phase === 'grid' && gas, gas, l.held.has('clutch'))
      }
    // The mixer has one engine voice. Follow the active throttle, then the leader.
    const score = (l: Lane) => (l.r.end ? -1 : l.held.has('gas') ? meters + l.r.x : l.r.x)
    const lead = lanes[owner] ?? (score(lanes[0]) >= score(lanes[1]) ? lanes[0] : lanes[1])
    const r = lead.r
    motor(
      r.s.sound,
      r.rpm,
      lead.held.has('gas') && !r.shift ? 1 : 0.06,
      r.boost,
      r.car.parts.exhaust || 0,
      r.car,
    )
    smokeClock -= dt
    for (const l of lanes) {
      const r = l.r,
        burn = phase === 'grid' && l.held.has('gas')
      if (!r.end && (burn || r.slip > 0.18)) {
        sfx(burn ? 'burnout' : 'skid')
        if (p.particles && smokeClock <= 0) l.clouds.push({ age: 0, origin: r.x, drift: 1 + Math.random() })
      }
      for (const cloud of l.clouds) cloud.age += dt
      while (l.clouds.length && l.clouds[0].age > 0.85) l.clouds.shift()
    }
    if (smokeClock <= 0) smokeClock = 0.032
  }

  function rect(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  function text(
    label: string,
    x: number,
    y: number,
    size: number,
    color = white,
    italic = false,
    align: CanvasTextAlign = 'center',
    max = 1280,
  ) {
    ctx.font = italic
      ? 'italic 800 ' + size + 'px "Barlow Condensed",sans-serif'
      : '700 ' + size + 'px "Chakra Petch",sans-serif'
    ctx.fillStyle = color
    ctx.textBaseline = 'middle'
    ctx.textAlign = align
    ctx.fillText(label, x, y, max)
  }
  function track() {
    const [a, b] = lanes.map((l) => l.r.x)
    const gap = Math.abs(a - b)
    // Keep the side silhouettes legible when the cars separate. Inside the
    // interval between both front bumpers, map the line with the same scale.
    const span = gap < 4 ? gap * 85 : 340 + 215 * (1 - Math.exp(-(gap - 4) * 0.36))
    const min = Math.min(a, b),
      max = Math.max(a, b)
    const project = (x: number) =>
      x <= min
        ? 738 - span / 2 + (x - min) * 85
        : x >= max
          ? 738 + span / 2 + (x - max) * 85
          : 738 - span / 2 + ((x - min) * span) / gap
    const px = 1280 / 480
    ctx.save()
    ctx.scale(px, px)
    drawTrack(ctx, ((min + max) * 42.5) / px, project(0) / px, project(meters) / px)
    ctx.restore()
    if (rain) rect(0, 0, 1280, 546, '#24334977')
    for (const l of lanes) {
      const r = l.r,
        y = l.i ? 516 : 409,
        w = l.i ? 361 : 333
      const nose = Math.round(project(r.x)) - (1 - l.i) * 20
      if (night || rain) {
        const lamp = ctx.createLinearGradient(nose, 0, nose + 230, 0)
        lamp.addColorStop(0, '#ffecb88a')
        lamp.addColorStop(1, '#ffda7100')
        ctx.fillStyle = lamp
        ctx.beginPath()
        ctx.moveTo(nose - 10, y - w * 0.115)
        ctx.lineTo(nose + 230, y - w * 0.13)
        ctx.lineTo(nose + 230, y)
        ctx.lineTo(nose - 10, y - w * 0.09)
        ctx.fill()
      }
      drawCar(
        ctx,
        r.car,
        nose - w / 2,
        y,
        w,
        r.turn,
        Math.sin(elapsed * 21) * clamp(r.v * 0.055, 0.12, 0.8) +
          (r.shift > 0 ? 1.55 : Math.min(1.05, r.a * 0.13)),
        r.flame > 0 || r.nos,
      )
      for (const c of l.clouds) {
        const rad = (11 + 14 * c.age) * c.drift,
          x = nose - w * (r.s.drive === 'FWD' ? 0.18 : 0.81) - (r.x - c.origin) * 85 - c.age * 48 * c.drift
        ctx.globalAlpha = 0.62 * (1 - c.age / 0.85)
        for (let i = -2; i <= 2; i++) {
          const width = rad * (2 - Math.abs(i) * 0.45)
          rect(
            x - width / 2,
            y - 14 - 35 * c.age + i * 0.24 * rad,
            width,
            rad * 0.33,
            i > 0 ? '#aaa8bb' : '#e0e6f4',
          )
        }
      }
      ctx.globalAlpha = 1
      const tagX = nose - w - 57
      rect(tagX, y - 65, 44, 32, navy)
      rect(tagX, y - 65, 4, 32, l.accent)
      text('J' + (l.i + 1), tagX + 23, y - 49, 23, l.accent, true)
    }
    if (rain)
      for (let i = 0; i < (p.particles ? 150 : 30); i++) {
        const x = (i * 57.17 + 50000 - ((elapsed * 145 + (min + max) * 31) % 1280)) % 1280
        const y = (i * 111.3 + elapsed * 710) % 529
        rect(x, y, 2, 7, '#e1efff77')
        rect(x - 2, y + 7, 2, 7, '#e1efff55')
      }
  }
  function header() {
    rect(0, 0, 1280, 83, navy)
    for (const l of lanes) {
      const x = l.i ? 770 : 24,
        r = l.r
      rect(x, 16, 5, 50, l.accent)
      text(owner === l.i ? 'TÚ' : 'J' + (l.i + 1), x + 38, 33, 33, l.accent, true)
      text(r.s.name, x + 72, 32, 26, white, true, 'left', 244)
      text(Math.min(Math.round(r.x), Math.round(meters)) + ' m', x + 393, 33, 21, grey, false, 'right')
      rect(x + 18, 59, 372, 5, '#2d384e')
      const width = clamp(r.x / meters, 0, 1) * 372
      rect(x + 18, 59, width, 5, l.accent)
      rect(x + 15 + width, 56, 8, 11, l.accent)
    }
    text(
      (kind === 'watch' ? 'REPETICIÓN' : kind === 'ghost' ? 'FANTASMA' : '1 VS 1') +
        '   /   ' +
        Math.round(meters) +
        ' M',
      590,
      20,
      19,
      grey,
    )
    text(time(phase === 'race' ? clock : 0), 590, 54, 39, white, true)
  }
  function center() {
    if (phase === 'grid') {
      rect(431, 100, 418, 154, '#0b101ef2')
      if (kind === 'watch' || kind === 'ghost') {
        text(kind === 'watch' ? 'REPETICIÓN' : 'J2 · FANTASMA', 640, 146, 34, cyan, true)
        text('SEMÁFORO AUTOMÁTICO', 640, 202, 25, white, true)
        return
      }
      text('CALIENTA CON GAS HASTA 65 °C', 640, 132, 27, white, true)
      rect(499, 162, 282, 74, '#e9213d')
      rect(499, 231, 282, 5, '#a21237')
      text('LISTOS', 589, 198, 36, white, true)
      text('INTRO', 714, 199, 21)
    } else if (phase === 'tree' || phase === 'foul' || clock < 0.72) {
      rect(503, 104, 274, 80, '#070d1af6')
      for (let i = 0; i < 4; i++) {
        const off = '#293248'
        const c =
          phase === 'foul'
            ? coral
            : phase === 'race'
              ? i === 3
                ? green
                : off
              : i < 3 && clock + wait >= 0.62 * i
                ? gold
                : off
        ctx.fillStyle = c
        ctx.shadowBlur = c === off ? 0 : 20
        ctx.shadowColor = c
        ctx.beginPath()
        ctx.arc(548 + i * 61, 144, 22, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
        rect(537 + i * 61, 131, 16, 4, '#ffffff3b')
      }
      const t = phase === 'foul' ? 'SALIDA FALSA' : phase === 'race' ? '¡GAS!' : 'ESPERA AL VERDE'
      rect(524, 194, 232, 44, navy)
      text(t, 640, 215, 29, phase === 'race' ? green : phase === 'foul' ? coral : gold, true)
    } else if (cutoff < Infinity) {
      rect(451, 106, 378, 54, navy)
      text('CIERRE DE META  ·  ' + Math.ceil(cutoff - clock) + ' s', 640, 132, 26, gold, true)
    } else {
      const gap = lanes[0].r.x - lanes[1].r.x
      if (Math.abs(gap) > 0.1) {
        rect(543, 105, 194, 43, '#0b101ee8')
        text(
          (gap > 0 ? 'J1' : 'J2') + '   + ' + Math.abs(gap).toFixed(1) + ' m',
          640,
          127,
          23,
          gap > 0 ? cyan : coral,
        )
      }
    }
  }
  function pedal(l: Lane, pad: Pad) {
    const { name, label, hint, x, y, w, h } = pad
    const on = l.held.has(name),
      gas = name === 'gas'
    const edge = on || gas ? l.accent : '#445575'
    rect(x, y, w, h, edge)
    rect(x + 2, y + 2, w - 4, h - 4, on ? l.accent : gas ? (l.i ? '#ac2646' : '#006585') : '#1c2a43')
    rect(x + 2, y + h - 8, w - 4, 6, '#06081550')
    const color = on ? navy : name === 'up' ? green : white
    const line = y + h / 2 + (on ? 4 : 0)
    text(
      label,
      x + w / 2,
      line - (h > 100 ? 14 : 11),
      gas ? 43 : name === 'down' || name === 'up' ? 34 : 23,
      color,
      true,
    )
    text(hint, x + w / 2, line + (h > 100 ? 24 : 12), gas ? 23 : 19, on ? navy : white)
    if (name === 'nitro') rect(x + 5, y + h - 8, ((w - 10) * l.r.bottle) / 3.5, 4, cyan)
  }
  function dash(l: Lane) {
    if (kind !== 'watch' && (owner === -1 || l.i === owner)) for (const pad of l.pads) pedal(l, pad)
    else {
      const px = l.i ? 1110 : 170
      text(
        (kind === 'watch' ? 'GRABACIÓN' : kind === 'ghost' ? 'FANTASMA' : 'RIVAL') + '   /   J' + (l.i + 1),
        px,
        600,
        26,
        l.accent,
        true,
      )
      text(
        l.held.has('clutch') ? 'EMBRAGUE' : l.held.has('gas') ? 'ACELERANDO' : 'SIN GAS',
        px,
        651,
        29,
        white,
        true,
      )
    }
    const { r, accent } = l
    const ratio = r.rpm / r.s.limit,
      optimal = ratio >= 0.91 && ratio <= 0.988
    const x = l.base,
      mid = x + 124
    const warning = r.end
      ? 'META  ' + time(r.end)
      : l.foul
        ? 'SALIDA FALSA'
        : l.ignore
          ? 'SUELTA EL GAS'
          : elapsed < l.cueTime
            ? l.cue
            : r.heat > 112
              ? '¡TEMPERATURA!'
              : r.slip > 0.25
                ? 'PATINA'
                : !auto && ratio > 0.91 && r.gear + 1 < r.s.gears.length
                  ? '¡SUBE MARCHA!'
                  : ''
    const top = warning || 'J' + (l.i + 1) + '   /   ' + Math.round(r.rpm) + ' RPM'
    text(top, mid, 566, 24, warning ? (r.end || warning.includes('PERFECTO') ? green : gold) : accent, true)
    for (let i = 0; i < 24; i++)
      rect(
        x + 4 + i * 10,
        586,
        8,
        14,
        i >= ratio * 24 ? '#25334b' : i === 23 ? coral : i >= 21 ? green : accent,
      )
    text(String(Math.round(r.v * 3.6)).padStart(3, '0'), x + 103, 644, 67, white, true, 'right')
    text('KM/H', x + 141, 654, 18, grey)
    rect(x + 177, 613, 63, 59, '#222b41')
    rect(x + 177, 669, 63, 3, optimal ? green : accent)
    text(String(r.gear + 1), x + 208, 642, 47, optimal ? green : white, true)
    const tyre = phase === 'race' ? 'MOTOR ' + Math.round(r.heat) + '°' : 'GOMA ' + Math.round(r.tyre) + '°'
    text(tyre, x + 5, 692, 17, phase !== 'race' && r.tyre >= 52 && r.tyre < 85 ? green : grey, false, 'left')
    text(r.boost.toFixed(2) + ' BAR', x + 242, 692, 17, grey, false, 'right')
    if (auto && kind !== 'watch' && (owner === -1 || l.i === owner)) {
      const j = l.i ? 962 : 314
      text('AUTO', j, 601, 23, accent, true)
      text('J' + (l.i + 1), j, 651, 43, white, true)
    }
  }
  return {
    frame(dt: number, input: Input, paint = true) {
      if (dispatched) return
      if (dt > 0) update(clamp(dt, 0, 0.1), input)
      if (dispatched || !paint) return
      ctx.save()
      ctx.imageSmoothingEnabled = false
      track()
      header()
      center()
      rect(0, 546, 1280, 174, navy)
      rect(639, 546, 2, 174, '#28334c')
      for (const l of lanes) {
        rect(l.i ? 641 : 0, 545, 639, 3, l.accent)
        dash(l)
      }
      ctx.restore()
    },
  }
}
