// The estuary is made of independent, seamless strips. Only the cars, track
// markings, smoke and HUD need to be drawn each frame.
import type { Car, Input, Scene, Result } from './types'
type Ctx = CanvasRenderingContext2D
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi))
const tau = Math.PI * 2

export type DragOptions = {
  day?: boolean
  airfield?: boolean
  skill?: number
  tractionControl?: boolean
  launchAssist?: boolean
  training?: boolean
  timeTrial?: boolean
  target?: number
}

export function estuary(night: boolean, { day, airfield }: DragOptions = {}) {
  let seed = 33909
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const int = (n: number) => Math.floor(n * rand())
  function strip(width: number) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = 205
    return canvas.getContext('2d')!
  }
  let g = strip(480)
  const sky = g.canvas
  function box(x: number, y: number, w: number, h: number, c: string) {
    g.fillStyle = c
    g.fillRect(x | 0, y | 0, w | 0, h | 0)
  }
  function line(x: number, y: number, u: number, v: number, c: string, s = 1) {
    const steps = Math.max(Math.abs(x - u), Math.abs(y - v)) || 1
    for (let i = 0; i <= steps; i++) box(x + ((u - x) * i) / steps, y + ((v - y) * i) / steps, s, s, c)
  }
  function disc(x: number, y: number, r: number, c: string) {
    for (let i = -r; i <= r; i++) {
      const n = Math.round(Math.sqrt(r * r - i * i))
      box(x - n, y + i, n * 2 + 1, 1, c)
    }
  }
  const gradient = g.createLinearGradient(0, 0, 0, 105)
  ;(night
    ? ['#0b1130', '#262855', '#514775', '#e68984']
    : day ? ['#266ca9', '#4ca8ce', '#a8d7e3', '#ffe6ad'] : ['#514a87', '#dd7193', '#ff9869', '#ffde87']
  ).forEach((col, i) => gradient.addColorStop(i / 3, col))
  g.fillStyle = gradient
  g.fillRect(0, 0, 480, 108)
  const glow = g.createRadialGradient(242, 58, 15, 242, 58, 105)
  glow.addColorStop(0, night ? '#98caff88' : '#ffdf89de')
  glow.addColorStop(1, night ? '#98caff00' : '#ffdc6b00')
  g.fillStyle = glow
  g.fillRect(0, 0, 480, 108)
  if (night) for (let i = 0; i < 130; i++) box(int(480), int(92), 1, 1, '#d7f0ff88')
  disc(242, 58, night ? 15 : 19, night ? '#ddf5ff' : '#fff7c0')
  for (let i = 0; i < 35; i++) {
    const x = int(480),
      y = 8 + int(70)
    for (let j = 0; j < 7; j++) {
      const n = x + 8 * j
      const h = 1 + int(4) * Math.sin(j * 0.5)
      box(n, y - h, int(24) + 8, h + 1, night ? '#7b87bf1a' : '#ffe6b623')
      box(n, y + 1, int(19), 1, night ? '#7b87bf24' : '#ffde9625')
    }
  }
  // An uneven ridge line, faraway houses and the warm windows of the ría.
  g = strip(960)
  const hills = g.canvas
  for (let layer = 0; layer < 3; layer++) {
    const color = (night ? ['#423d65', '#322e57', '#252648'] : day ? ['#89a5b0', '#5a8797', '#376472'] : ['#bc6683', '#995879', '#764c72'])[layer]
    for (let x = 0; x < 960; x++) {
      const a = (x * tau) / 960 + layer * 0.8
      const y =
        76 +
        layer * 7 -
        6 * Math.cos(3 * a) -
        4 * Math.sin(6 * a) -
        3 * Math.cos(13 * a) -
        1.5 * Math.sin(47 * a) -
        int(2)
      box(x, y, 1, 108 - y, color)
      if (int(6) === 0) box(x, y + 3 + int(10), 1 + int(2), 1, '#ffb47855')
    }
  }
  for (let i = 0; i < 140; i++) {
    const x = int(960),
      y = 86 + int(11),
      w = 4 + int(12)
    box(x, y, w, 106 - y, night ? '#1e213e' : '#61416a')
    box(x, y, 2, 106 - y, night ? '#34365a' : '#825079')
    if (!int(3)) box(x + w - 3, y - 2, 2, 3, '#52365b')
    for (let j = y + 2; j < 99; j += 3)
      for (let k = x + 2; k < x + w; k += 3) if (!int(4)) box(k, j, 1, 1, '#ffb877')
  }
  box(0, 99, 960, 14, night ? '#343755' : '#a2648a')
  for (let i = 0; i < 500; i++) box(int(960), 99 + int(14), int(24), 1, int(2) ? '#ffb18866' : '#49385b88')
  // Distant flats, office tower and ferries.
  for (const [a, top, w] of [
    [150, 84, 11],
    [165, 72, 8],
    [174, 77, 5],
    [185, 85, 11],
    [318, 79, 10],
    [330, 85, 9],
    [862, 69, 9],
  ]) {
    box(a, top, w, 100 - top, night ? '#1f213e' : '#65436b')
    box(a + w - 2, top, 2, 100 - top, night ? '#35335b' : '#8c5975')
    for (let i = top + 3; i < 98; i += 3)
      for (let j = 1; j < w - 2; j += 3) if (!int(3)) box(a + j, i, 1, 1, '#ffb88b')
    box(a + 2, top - 2, w / 2, 2, night ? '#27284e' : '#65436b')
  }
  for (const x of [259, 745]) {
    box(x, 98, 27, 3, '#493252')
    box(x + 15, 95, 9, 3, '#7c5265')
    box(x + 17, 92, 3, 3, '#663355')
    box(x + 15, 96, 7, 1, '#ffc794')
    box(x + 4, 91, 1, 7, '#674065')
  }
  // Quay cranes with open lattice booms and cables.
  g = strip(1072)
  const docks = g.canvas
  const dark = night ? '#15182b' : '#392f50',
    light = night ? '#292345' : '#66415e',
    glint = night ? '#ff5368' : '#ffae79'
  function crane(x: number, y: number, f: number) {
    const l = (a: number, b: number, u: number, v: number, c = light, s = 1) =>
      line(x + a * f, y + b, x + u * f, y + v, c, s)
    l(-12, 103 - y, 0, 0, dark, 3)
    l(11, 103 - y, 0, 0, dark, 3)
    l(0, 0, -12, -12)
    l(-12, -12, 35, -20)
    l(-12, -12, -16, 3)
    l(33, -17, 33, 12)
    l(-4, 1, 36, -21, dark, 2)
    l(-4, 4, 36, -18, dark, 2)
    for (let i = 0; i < 36; i += 4) l(i, 2 - i * 0.55, i + 2, -1 - i * 0.55, dark)
    box(x - 8, y - 3, 16, 9, light)
    box(x - 5, y - 5, 9, 3, dark)
    box(x - 5, y - 4, 2, 1, '#ffb470')
    box(x + 35 * f, y - 21, 2, 1, '#ff7377')
    box(x - 13, y + 12, 27, 3, light)
    box(x + 33 * f - 1, y + 11, 3, 3, dark)
    box(x - 15, y, 30, 1, glint)
  }
  crane(415, 76, 1)
  crane(114, 79, 1)
  crane(60, 70, -1)
  crane(922, 66, -1)
  crane(965, 74, 1)
  for (const x of [15, 348, 861, 952]) {
    const y = 82 + int(8)
    for (let i = 0; i < 5; i++) {
      const a = x + i * 11
      box(a, y + int(6), 10, 105 - y, light)
      box(a, y + 9, 10, 1, glint)
      box(a, y + 10, 10, 10, dark)
    }
    box(x + 7, y - 14, 4, 20, light)
    for (let i = 0; i < 3; i++) box(x + 7, y - 14 + i * 5, 4, 2, dark)
    box(x + 7, y - 15, 2, 1, '#ff7377')
  }
  // A transporter bridge, inspired by the industrial towns on the Nervión.
  for (const x of [536, 780]) {
    for (const f of [-1, 1]) {
      line(x + 6 * f, 16, x + 13 * f, 110, dark, 3)
      line(x + 6 * f, 16, x + 72 * f, 108, light)
      box(x + 6 * f, 14, 3, 2, '#ff5c69')
    }
    for (let i = 0; i < 7; i++) {
      const w = 6 + i,
        y = 17 + 13 * i
      line(x - w, y, x + w, y, dark, 2)
      line(x - w, y, x + w + 1, y + 13, dark)
      line(x + w, y, x - w - 1, y + 13, dark)
    }
  }
  for (let x = 521; x < 793; x += 12) {
    line(x, 51, x + 6, 43, dark)
    line(x + 6, 43, x + 12, 51, dark)
  }
  for (let i = 0; i <= 244; i++) {
    const h = 16 + 25 * Math.sin((i * Math.PI) / 244)
    box(i + 536, h, 1, 1, light)
    if (i % 8 === 0) box(i + 536, h, 1, 44 - h, light)
  }
  box(520, 42, 283, 2, dark)
  box(520, 51, 283, 2, dark)
  box(599, 53, 1, 39, light)
  box(620, 53, 1, 39, light)
  box(595, 91, 30, 6, dark)
  for (let i = 0; i < 9; i++) box(597 + i * 3, 92, 2, 2, '#ffcd94')
  box(0, 105, 1072, 7, dark)
  if (airfield) {
    // Replace the harbour silhouette with hangars, a windsock and the control tower.
    g.clearRect(0, 0, docks.width, docks.height)
    const metal = night ? '#384263' : day ? '#91b5c3' : '#9a7182'
    const glass = night ? '#a5d6e8' : day ? '#235467' : '#423650'
    box(0, 99, docks.width, 13, dark)
    for (const x of [10, 391, 505, 803, 923]) {
      box(x, 78, 100, 23, light)
      for (let i = 0; i < 9; i++) box(x + i * 5, 78 - i, 100 - 10 * i, 1, metal)
      for (let i = 0; i < 9; i++) {
        const a = x + 5 + i * 10
        box(a, 81, 9, 17, dark)
        box(a + 1, 82, 8, 3, glass)
        box(a, 87, 2, 10, metal)
      }
      box(x + 49, 68, 2, 2, glint)
    }
    for (const x of [160, 723]) {
      box(x - 9, 53, 18, 46, light)
      box(x - 8, 51, 5, 48, metal)
      for (let j = 0; j < 5; j++) box(x + 1, 59 + j * 8, 6, 3, glass)
      box(x - 16, 47, 32, 7, dark)
      for (let j = 0; j < 10; j++) box(x - 20 + j / 2, 37 + j, 40 - j, 1, light)
      for (let j = 0; j < 6; j++) box(x - 17 + j * 6, 38, 4, 7, glass)
      box(x - 23, 34, 46, 3, metal)
      box(x - 6, 30, 12, 4, dark)
      line(x, 17, x, 29, light)
      box(x - 1, 16, 3, 2, '#ff555f')
      box(x + 41, 68, 2, 31, metal)
      for (let j = 0; j < 8; j++)
        box(x + 43 + j * 3, 68 + Math.floor(j / 3), 3, 7 - Math.floor(j / 2), j % 2 ? '#f5ebca' : '#fa574d')
    }
    // Parked twin-engine commuter aircraft, in profile.
    for (const x of [262, 596]) {
      const paint = night ? '#8385a6' : '#ebdfcc'
      for (let j = 0; j < 12; j++) box(x + j, 68 + 12 - j, 17 - j, j + 2, glint)
      box(x + 7, 81, 91, 10, paint)
      line(x + 96, 81, x + 107, 88, paint, 3)
      box(x + 97, 86, 9, 5, paint)
      box(x + 4, 81, 10, 6, paint)
      box(x + 90, 83, 8, 2, glass)
      for (let j = 0; j < 16; j++) box(x + 13 + j * 5, 84, 3, 2, glass)
      box(x + 22, 87, 36, 3, metal)
      box(x + 44, 90, 15, 5, light)
      for (const offset of [31, 83]) {
        box(x + offset, 91, 2, 7, metal)
        disc(x + offset + 1, 97, 2, '#181423')
      }
    }
    for (let x = 0; x < docks.width; x += 16) box(x, 101, 2, 2, '#7ce5ff')
  }
  // Barriers, sodium lamps, road.
  g = strip(768)
  const fence = g.canvas
  for (let x = 0; x < 768; x += 192) {
    box(x + 19, 68, 2, 47, '#18192c')
    box(x + 20, 68, 1, 47, '#514560')
    line(x + 19, 68, x + 25, 62, '#18192c', 2)
    box(x + 25, 62, 12, 2, '#17192a')
    box(x + 27, 64, 10, 1, '#fffada')
    const bulb = g.createRadialGradient(x + 31, 65, 1, x + 31, 65, 15)
    bulb.addColorStop(0, '#ffda9088')
    bulb.addColorStop(1, '#ffda9000')
    g.fillStyle = bulb
    g.fillRect(x + 14, 51, 34, 32)
  }
  for (let x = 0; x < 768; x += 24) {
    box(x, 98, 1, 17, '#17182a')
    for (let j = 0; j < 6; j++) {
      line(x + 4 * j, 99, x + 4 * j + 9, 108, '#13132455')
      line(x + 4 * j, 108, x + 4 * j + 9, 99, '#13132455')
    }
  }
  box(0, 99, 768, 1, '#251f32')
  box(0, 110, 768, 15, '#2c283e')
  box(0, 110, 768, 2, '#847388')
  box(0, 112, 768, 1, '#453a50')
  box(0, 121, 768, 4, '#13152b')
  for (let x = 0; x < 768; x += 48) {
    box(x, 112, 1, 10, '#161426')
    box(x + 3, 115, 2, 1, '#13152b')
    box(x + 44, 115, 2, 1, '#13152b')
    if (x % 192 === 0)
      for (let i = 0; i < 4; i++) {
        const u = x + i * 7 + 9
        line(u, 114, u + 3, 117, '#f84851', 2)
        line(u + 3, 117, u, 120, '#f84851', 2)
      }
    box(x + 28, 110, 7, 2, '#ffb578')
  }
  g = strip(720)
  const road = g.canvas
  box(0, 124, 720, 81, night ? '#222236' : '#433d53')
  for (let y = 125; y < 205; y++) if (int(3) === 0) box(0, y, 720, 1, int(2) ? '#10122233' : '#ffd1b80b')
  for (let i = 0; i < 1400; i++)
    box(int(720), 124 + int(81), 1 + int(7), 1, int(2) ? '#15142244' : '#e6c6d81f')
  for (const y of [145, 153, 181, 192]) {
    box(0, y - 1, 720, 4, '#14122252')
    for (let j = 0; j < 55; j++) box(int(720), y + int(4) - 1, int(61), 1, '#15132655')
  }
  for (let i = 0; i < 720; i += 120) box(i, 160, 79, 2, '#dac7b6')
  box(0, 125, 720, 1, '#b1a2a3')
  box(0, 199, 720, 2, '#e0cdbc')
  for (let i = 0; i < 720; i += 48) {
    box(i, 126, 24, 2, '#d64850')
    box(i + 24, 126, 24, 2, '#eee1c6')
    box(i, 202, 24, 3, '#d64850')
    box(i + 24, 202, 24, 3, '#eee1c6')
  }
  if (airfield) {
    for (let x = 0; x < 720; x += 120) {
      box(x, 127, 6, 7, '#c6e7ed')
      box(x, 194, 6, 5, '#c6e7ed')
      box(x, 159, 79, 4, '#e8e2cd')
      box(x, 143, 2, 8, '#d7c8ae')
    }
    for (let x = 0; x < 720; x += 24) {
      box(x, 126, 24, 2, '#f4cc4b')
      box(x, 202, 24, 3, '#f4cc4b')
    }
  }
  return (ctx: Ctx, x: number, start: number, finish: number) => {
    ctx.drawImage(sky, 0, 0)
    for (const [img, scale] of [
      [hills, 0.018],
      [docks, 0.085],
      [fence, 0.52],
      [road, 1],
    ] as const) {
      const px = Math.round(x * scale) % img.width
      ctx.drawImage(img, -px, 0)
      if (px + 480 > img.width) ctx.drawImage(img, img.width - px, 0)
    }
    for (let y = 128; y < 200; y++) {
      const a = Math.round((y - 192) * 0.2)
      if (start > -10) {
        ctx.fillStyle = '#ffae48'
        ctx.fillRect(Math.round(start) + a, y, 2, 1)
      }
      if (finish < 510 && finish > -20) {
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = (i + Math.floor(y / 4)) % 2 ? '#19192b' : '#f0ebe6'
          ctx.fillRect(Math.round(finish) + a + 4 * i, y, 4, 1)
        }
      }
    }
  }
}

import { stats, torque, boostAt } from './physics'
import { p as preferences, sandbox } from './state'
import { drawCar } from './sprite'
import { motor, sfx } from './audio'

// SI units internally. 0.304 m effective rolling radius; CD multiplied by
// the estimated frontal area. The engine is coupled through a slipping clutch
// at launch. Rear axle load rises as h/L * a/g during acceleration.
const radius = 0.304,
  wheelRpm = 60 / (tau * radius)
export function racer(car: Car, rolling: boolean) {
  const s = stats(car)
  const v = rolling ? 50 / 3.6 : 0
  let gear = 0
  const rpmAt = (i: number) => wheelRpm * v * s.gears[i] * s.final
  while (rpmAt(gear) > s.limit * 0.78 && gear < s.gears.length - 1) gear++
  return {
    car,
    s,
    gear,
    v,
    x: 0,
    rpm: Math.max(900, rpmAt(gear)),
    a: 0,
    turn: 0,
    boost: 0,
    heat: 82,
    tyre: rolling ? 59 : 27,
    damage: 0,
    overrevs: 0,
    atLimit: 0,
    wear: 0,
    shift: 0,
    flame: 0,
    bottle: s.nitro > 0 ? 3.5 : 0,
    nos: false,
    slip: 0,
    top: v,
    t100: 0,
    t200: 0,
    reaction: -1,
    end: 0,
  }
}
export type Racer = ReturnType<typeof racer>

export function shift(r: Racer, dir: number, clutch: boolean, player: boolean) {
  if (r.shift > 0 || r.gear + dir < 0 || r.gear + dir >= r.s.gears.length) return ''
  if (player) sfx('shift')
  const ratio = r.rpm / r.s.limit
  r.gear += dir
  r.shift = r.s.shift * (clutch ? 0.8 : 1)
  r.flame = 0.14
  if (dir < 0) return 'REDUCCIÓN'
  if (ratio < 0.91) {
    r.shift += 0.08
    return 'CAMBIO TEMPRANO'
  }
  if (ratio > 0.988) {
    r.shift += 0.07
    return 'CAMBIO TARDE'
  }
  r.shift *= 0.74
  return '¡PERFECTO!'
}

export function step(
  r: Racer,
  dt: number,
  gas: boolean,
  clutch: boolean,
  nitro: boolean,
  auto: boolean,
  rain: boolean,
  ai: boolean,
  tractionControl = false,
) {
  const { s, car } = r,
    p = car.parts
  const prev = r.v
  let feedback = ''
  r.shift = Math.max(0, r.shift - dt)
  r.flame = Math.max(0, r.flame - dt)
  if (auto && !clutch && !r.shift) {
    const nextRPM = r.v * wheelRpm * s.final * s.gears[r.gear + 1]
    if (
      r.rpm > s.limit * (ai ? 0.925 : 0.932) &&
      nextRPM < r.rpm &&
      r.slip < 0.28 &&
      r.v * wheelRpm * s.final * s.gears[r.gear] > s.limit * 0.9
    )
      feedback = shift(r, 1, false, !ai)
    else if (
      r.rpm < s.limit * 0.29 &&
      r.gear > 0 &&
      r.v * wheelRpm * s.final * s.gears[r.gear - 1] < s.limit * 0.88
    )
      feedback = shift(r, -1, false, !ai)
  }
  const ratio = s.gears[r.gear] * s.final
  const linked = r.v * wheelRpm * ratio
  const fed = gas && !r.shift
  const coupled = !clutch && !r.shift
  const launch = r.gear === 0 ? clamp(car.tune.launch, 1400, s.limit * 0.95) : 1300
  // Rev into a launch, free rev with C. At speed the road drives the crankshaft.
  const floor = coupled ? (fed ? launch : 900) : clutch && fed ? s.limit : 900
  const target = coupled ? Math.max(floor, linked * (1 + r.slip * 0.19)) : floor
  const slew =
    dt * (s.control ?? 1) * (linked < launch && coupled ? 7200 : 13500) * (1 + 0.12 * (p.flywheel || 0))
  r.rpm += clamp(target - r.rpm, -slew * 1.6, slew)
  const overspeed = linked > s.limit * 1.025 && coupled
  const limiter = linked >= s.limit * 0.998
  if (overspeed) r.overrevs += dt
  if (limiter && fed && coupled) r.atLimit += dt
  if (overspeed) r.damage += dt * Math.min(9, 30 * (linked / s.limit - 1))
  r.rpm = Math.min(s.limit, r.rpm)
  const spool = fed ? boostAt(s, r.rpm) : 0
  const lag = fed
    ? p.supercharger || r.car.id === 'polo'
      ? 0.02
      : (0.19 + 0.21 * s.boost) * (p.twin ? 0.59 : 1)
    : 0.12 + 0.08 * (p.blowoff || 0)
  r.boost += ((spool - r.boost) * dt) / lag
  const burning = fed && coupled && !limiter
  const nos = nitro && burning && r.bottle > 0 && r.rpm >= car.tune.nitroRpm
  if (nos) {
    if (!r.nos && !ai) sfx('nitro')
    r.bottle = Math.max(0, r.bottle - dt * Math.max(0.2, car.tune.nitro / 100))
  }
  r.nos = nos
  const load = gas ? r.rpm / s.limit : 0
  const heatIn =
    (load * (1.3 + r.boost * 1.8 + 3 * s.risk + (nos ? 3 : 0))) / (1 + 0.22 * (p.intercooler || 0))
  const cooling = (r.heat - 82) * (0.036 + r.v * 0.0015 + 0.026 * (p.radiator || 0) + 0.013 * (p.oil || 0))
  r.heat += dt * (heatIn - cooling * (s.cooling ?? 1))
  r.damage +=
    (dt * (load * s.risk * 1.7 + Math.max(0, r.heat - 110) * 0.085 + (limiter && fed ? 0.66 : 0))) /
    (1 + 0.15 * (p.oil || 0))
  const safety = clamp(1 - Math.max(0, r.heat - 109) * 0.016 - r.damage * 0.004 - r.wear * 0.003, 0.47, 1)
  const driveTorque = torque(s, r.rpm, r.boost) + (nos ? (7023 * s.nitro) / r.rpm : 0)
  const force = burning ? (driveTorque * safety * ratio * (1 - s.loss)) / radius : 0
  const transfer = clamp((0.19 * r.a) / 9.81, -0.09, 0.23)
  const driven =
    s.drive === 'FWD'
      ? (s.frontLoad ?? 0.62) - transfer
      : s.drive === 'RWD'
        ? 1 - (s.frontLoad ?? 0.48) + transfer
        : 0.95
  const downforce =
    0.5 *
    1.225 *
    (0.05 + Math.max(0, ((car.tune.aero ?? 50) - 50) / 50) * 0.24 + (car.look?.wing || 0) * 0.08) *
    r.v *
    r.v
  const grip = clamp(1 - Math.abs(r.tyre - 67) * 0.0057, 0.58, 1)
  const traction = (s.kg * 9.81 * driven + downforce * driven) * s.grip * grip * (rain ? 0.77 : 1)
  // Extra wheel speed means smoke, heat and reduced friction past peak grip.
  // A soft torque cut targets low slip without increasing the tyre's grip.
  const delivered = tractionControl ? Math.min(force, traction * 1.035) : force
  r.slip += (clamp(delivered / traction - 1, 0, 1) - r.slip) * dt * 13
  const tractionForce = Math.min(delivered, traction * (1 - r.slip * 0.19))
  const pFactor = (2.2 / Math.max(1.2, car.tune.pressure || 2.2)) ** 0.35
  const rolling = s.kg * 0.014 * 9.81 * pFactor
  const drag = 0.5 * 1.225 * s.cd * 2.03 * r.v * r.v
  const brake = !gas && coupled ? Math.min(r.v * 110, ratio * 45) : 0
  const a = (tractionForce - drag - rolling - brake) / (s.kg * 1.045)
  r.a += (a - r.a) * dt * 12
  r.v = Math.max(0, r.v + a * dt)
  if (coupled && fed && linked < launch)
    r.wear += (dt * (1 - linked / launch) * 3) / (1 + 0.5 * (p.clutch || 0))
  r.turn += dt * (r.v / radius + r.slip * 38)
  r.tyre += dt * (r.slip * 15 + r.v * 0.018 * pFactor - (r.tyre - 27) * (rain ? 0.04 : 0.02))
  r.x += dt * (r.v + prev) * 0.5
  r.top = Math.max(r.top, r.v)
  return feedback
}

export function prepareLaunch(r: Racer, dt: number, burnout: boolean, gas: boolean, clutch: boolean) {
  const c = r.car.tune,
    p = r.car.parts
  const optimal = r.s.drive === 'FWD' ? 42 : r.s.drive === 'AWD' ? 54 : 76
  const brake = 1 - Math.abs(c.bias - optimal) / 92
  const heat = 17 * brake * (1 + (p.brakes || 0) * 0.1)
  r.tyre = clamp(r.tyre + dt * (burnout ? heat : -1.6), 27, 136)
  if (burnout) {
    r.turn += dt * 42
    r.wear += (dt * 0.32) / (1 + (p.clutch || 0))
    r.heat = Math.min(120, r.heat + dt * 1.35)
  }
  const rpm = burnout ? r.s.limit * 0.87 : clutch && gas ? Math.min(r.s.limit, c.launch) : 890
  r.rpm += (rpm - r.rpm) * Math.min(1, dt * 8)
  r.boost += ((gas ? r.s.boost * 0.72 : 0) - r.boost) * Math.min(1, dt * 4)
}

type Keypad = [number, number, number, number, ...string[]]
const pads: Record<string, Keypad> = {
  ready: [780, 187, 276, 65, 'Enter', 'NumpadEnter'],
  clutch: [20, 562, 154, 136, 'KeyC'],
  down: [185, 562, 100, 136, 'KeyA', 'ArrowLeft'],
  up: [295, 562, 108, 136, 'KeyD', 'ArrowRight'],
  nos: [944, 562, 126, 136, 'KeyN', 'ShiftLeft'],
  gas: [1082, 562, 178, 136, 'Space', 'ArrowUp', 'KeyW'],
}
function active(input: Input, which: string, tap = false) {
  const [x, y, w, h, ...codes] = pads[which]
  return (
    codes.some((code) => (tap ? input.pressed : input.keys).has(code)) ||
    (tap ? input.taps : input.pointers).some((p) => p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h)
  )
}
const timeStr = (sec: number) => sec.toFixed(3).replace('.', ',')
const green = '#68ffc1',
  cyan = '#57dfff',
  red = '#ff354e',
  gold = '#ffd070',
  white = '#f6f7ff',
  gray = '#9aabc5',
  bg = '#0b101e'

// A trace samples simulated time after the green light, independent of RAF.
// Quantised units keep the record compact, even for long, low-power runs.
export type Reading = [
  ms: number,
  kmh10: number,
  rpm: number,
  boost100: number,
  heat10: number,
  tyre10: number,
  slip100: number,
  acceleration100: number,
  metres10: number,
  gear: number,
]
export type Trace = {
  id: string
  hp: number
  limit: number
  reaction: number
  end: number
  damage: number
  overrevs: number
  atLimit: number
  wheelspin: number
  count: number
  peakHeat: number
  peakBoost: number
  samples: Reading[]
  splits: number[]
  changes: [ms: number, gear: number, rpm: number, quality: number][]
}
export type Pass = {
  stamp: number
  training?: boolean
  meters: number
  auto: boolean
  rolling: boolean
  rain: boolean
  night: boolean
  player: Trace
  rival: Trace
}
const historyKey = () => 'redline96.traces.1' + (sandbox ? '.sandbox' : '')
let sessionLast: Pass | undefined,
  sessionKey = ''
export function pastPasses(includePractice = false) {
  const key = historyKey()
  const records: Pass[] = []
  // Storage is independent of the save. Malformed samples must never affect progress.
  const numbers = (row: unknown, width: number) =>
    Array.isArray(row) && row.length === width && row.every(Number.isFinite)
  function valid(t: Trace) {
    return (
      typeof t.id === 'string' &&
      [
        t.hp,
        t.limit,
        t.reaction,
        t.end,
        t.damage,
        t.overrevs,
        t.atLimit,
        t.wheelspin,
        t.count,
        t.peakHeat,
        t.peakBoost,
      ].every(Number.isFinite) &&
      t.end > 0 &&
      Array.isArray(t.samples) &&
      t.samples.length >= 2 &&
      t.samples.length <= 641 &&
      t.samples.every((row) => numbers(row, 10)) &&
      t.samples[0][0] === 0 && t.samples[t.samples.length-1][0] === Math.round(t.end*1000) &&
      Array.isArray(t.changes) &&
      t.changes.length <= 100 &&
      t.changes.every((row) => numbers(row, 4)) &&
      Array.isArray(t.splits) &&
      t.splits.length <= 6 &&
      t.splits.every(Number.isFinite)
    )
  }
  try {
    const rows = JSON.parse(localStorage.getItem(key) || '[]')
    if (Array.isArray(rows))
      for (const r of rows.slice(0, 8)) {
        if (
          r?.player &&
          r.rival &&
          Number.isFinite(r.stamp) &&
          Number.isFinite(r.meters) &&
          valid(r.player) &&
          valid(r.rival) && r.player.splits.length===r.rival.splits.length &&
          [r.auto,r.rolling,r.rain,r.night].every(flag=>typeof flag==='boolean')
        )
          records.push(r)
      }
  } catch {
    /* Private mode or invalid history */
  }
  if (key === sessionKey && sessionLast && (includePractice || !sessionLast.training) && sessionLast.stamp !== records[0]?.stamp)
    records.unshift(sessionLast)
  return records.slice(0, 8)
}
function archive(pass: Pass) {
  const key = historyKey()
  const rows = [pass, ...pastPasses().slice(0, 7)]
  sessionKey = key
  sessionLast = pass
  if (pass.training) return
  try {
    localStorage.setItem(key, JSON.stringify(rows))
  } catch {
    // Do not compete for storage with the career or its recovery copy.
    try {
      localStorage.removeItem(key)
    } catch {}
  }
}
function recorder(r: Racer, splits: number[]) {
  const trace: Trace = {
    id: r.car.id,
    hp: r.s.hp,
    limit: r.s.limit,
    reaction: 0,
    end: 0,
    damage: 0,
    overrevs: 0,
    atLimit: 0,
    wheelspin: 0,
    count: 0,
    peakHeat: 0,
    peakBoost: 0,
    changes: [],
    samples: [],
    splits: [],
  }
  let period = 0.1,
    nextSample = 0
  function mark(t: number, rpm: number, feedback: string) {
    trace.count++
    if (trace.changes.length === 100) return
    const quality =
      feedback === 'REDUCCIÓN'
        ? -2
        : feedback === 'CAMBIO TEMPRANO'
          ? -1
          : feedback === 'CAMBIO TARDE'
            ? 1
            : 0
    trace.changes.push([Math.round(t * 1000), r.gear + 1, Math.round(rpm), quality])
  }
  function frame(t: number, dt: number, prev: number) {
    const sec = r.end || t + dt
    trace.peakHeat = Math.max(trace.peakHeat, r.heat)
    trace.peakBoost = Math.max(trace.peakBoost, r.boost)
    if (r.slip > 0.18) trace.wheelspin += Math.max(0, sec - t)
    const split = splits[trace.splits.length]
    if (r.x >= split && r.x > prev) trace.splits.push(t + (dt * (split - prev)) / (r.x - prev))
    if (r.end) {
      trace.end = r.end
      trace.damage = Math.min(100, r.damage + r.wear * 0.13)
      trace.reaction = Math.max(r.reaction, 0)
      trace.overrevs = r.overrevs
      trace.atLimit = r.atLimit
    }
    if (sec < nextSample && !r.end) return
    if (trace.samples.length >= 640) {
      // A stalled car or a long wait at the lights must not allocate without bound.
      trace.samples = trace.samples.filter((_, i) => !(i % 2))
      period *= 2
    }
    nextSample += period
    trace.samples.push([
      Math.round(sec * 1000),
      Math.round(r.v * 36),
      Math.round(r.rpm),
      Math.round(r.boost * 100),
      Math.round(r.heat * 10),
      Math.round(r.tyre * 10),
      Math.round(r.slip * 100),
      Math.round(r.a * 100),
      Math.round(r.x * 10),
      r.gear + 1,
    ])
  }
  return { trace, mark, frame }
}

export function race(
  ctx: Ctx,
  car: Car,
  rival: Car,
  meters: number,
  auto: boolean,
  rolling: boolean,
  finish: (r: Result) => void,
  night = false,
  rain = false,
  options: DragOptions = {},
): Scene {
  const drawStrip = estuary(night, options)
  const me = racer(car, rolling),
    other = racer(rival, rolling)
  // Same vehicle and physics at every level. Only reaction time, tyre prep
  // and traction management depend on the driver's experience.
  const skill = options.skill ?? 1
  const aiDelay = skill === 0 ? 0.66 + Math.random() * 0.26
    : skill === 2 ? 0.12 + Math.random() * 0.075 : 0.27 + Math.random() * 0.19
  other.tyre = skill === 0 ? 29 : skill === 2 ? 65 : 48
  const splits: string[] = []
  const splitMeters = [18.288, 100, 201.168, 402.336, 804.672].filter((x) => x + 1 < meters)
  const playerLog = recorder(me, splitMeters),
    rivalLog = recorder(other, splitMeters)
  let phase: 'grid' | 'tree' | 'run' | 'foul' | 'done' = 'grid'
  let clock = 0,
    worldTime = 0,
    scroll = 0,
    cue = '',
    cueUntil = 0,
    ignoreGas = false
  const lightDelay = 1.95 + Math.random() * 0.35
  const smoke: { x: number; y: number; age: number; drift: number; size: number }[] = []
  let smokeTimer = 0,
    delivered = false

  function announce(message: string, duration = 0.75) {
    cue = message
    cueUntil = worldTime + duration
  }
  function result(foul: boolean): Result {
    // When the player wins, complete the AI's run offline using the same model.
    let cursor = clock
    while (!foul && !other.end && cursor < clock + 120) {
      opponent(1 / 120, cursor)
      cursor += 1 / 120
    }
    return {
      won: !foul && (!other.end || me.end < other.end),
      falseStart: foul,
      time: me.end,
      rival: other.end,
      reaction: Math.max(0, me.reaction),
      speed: me.v * 3.6,
      top: me.top * 3.6,
      t100: rolling ? 0 : me.t100,
      t200: me.t200,
      splits,
      peakHeat: playerLog.trace.peakHeat,
      wheelspin: playerLog.trace.wheelspin,
      shifts: playerLog.trace.count,
      overrevs: me.overrevs,
      damage: Math.min(100, me.damage + me.wear * 0.13),
    }
  }
  function opponent(dt: number, t: number) {
    if (other.end) {
      other.x += other.v * dt
      other.turn += (other.v * dt) / radius
      other.v = Math.max(0, other.v - 1.6 * dt)
      return
    }
    const prev = other.x
    if (t >= aiDelay || rolling) {
      if (t >= aiDelay && other.reaction < 0) other.reaction = t
      const rpm = other.rpm
      const feedback = step(other, dt, t >= aiDelay, false, other.v > 23, true, rain, true, skill === 2)
      if (feedback) rivalLog.mark(t, rpm, feedback)
      if (other.x >= meters) other.end = t + (dt * (meters - prev)) / (other.x - prev)
    }
    rivalLog.frame(t, dt, prev)
  }
  function run(dt: number, gas: boolean, clutch: boolean, nitro: boolean) {
    if (me.reaction === -1 && gas && !clutch) me.reaction = clock
    opponent(dt, clock)
    const prev = me.x,
      v0 = me.v,
      rpm = me.rpm
    const feedback = step(me, dt, gas, clutch, nitro, auto, rain, false, options.tractionControl)
    if (feedback) {
      playerLog.mark(clock, rpm, feedback)
      announce(feedback)
    }
    const crosses = (kph: number) => v0 * 3.6 < kph && me.v * 3.6 >= kph
    const timeAt = (kph: number) => clock + (dt * (kph / 3.6 - v0)) / (me.v - v0) - Math.max(me.reaction, 0)
    if (!me.t100 && crosses(100)) me.t100 = timeAt(100)
    if (!me.t200 && crosses(200)) me.t200 = timeAt(200) - me.t100
    const crossing = (d: number) => clock + (dt * (d - prev)) / (me.x - prev)
    const split = splitMeters[splits.length]
    if (me.x >= split) {
      const label = split < 20 ? '60 ft' : Math.round(split) + ' m'
      splits.push(label + '  ·  ' + timeStr(crossing(split)) + ' s')
    }
    if (me.x >= meters) {
      me.end = crossing(meters)
      phase = 'done'
    }
    playerLog.frame(clock, dt, prev)
    scroll += me.x - prev
    clock += dt
  }

  function tick(dt: number, input: Input) {
    worldTime += dt
    const gasRaw = active(input, 'gas'),
      clutch = active(input, 'clutch') ||
        (!!options.launchAssist && !rolling && (phase === 'tree' || (phase === 'grid' && active(input, 'ready', true))))
    if (!gasRaw || clutch) ignoreGas = false
    const gas = gasRaw && !ignoreGas
    const nitro = active(input, 'nos')
    if (phase === 'done') return
    if (phase === 'foul') {
      clock += dt
      if (clock > 0.8) {
        phase = 'done'
        finish(result(true))
      }
      return
    }
    if (phase === 'grid' && active(input, 'ready', true)) {
      phase = 'tree'
      clock = -lightDelay
      ignoreGas = gas && !clutch
      sfx('beep')
    }
    if (phase === 'tree') {
      if (!rolling && gas && !clutch) {
        phase = 'foul'
        clock = 0
        sfx('beep')
        return
      }
      const n = Math.floor((clock + lightDelay) / 0.62)
      clock += dt
      if (clock >= 0) {
        phase = 'run'
        clock = 0
        playerLog.frame(0, 0, 0)
        rivalLog.frame(0, 0, 0)
        sfx('go')
      } else if (n < 2 && Math.floor((clock + lightDelay) / 0.62) > n) sfx('beep')
    }
    if (phase === 'run' && !auto) {
      const direction = Number(active(input, 'up', true)) - Number(active(input, 'down', true))
      if (direction) {
        const msg = shift(me, direction, clutch, true)
        if (msg) {
          playerLog.mark(clock, me.rpm, msg)
          announce(msg)
        }
      }
    }
    const burnout = phase === 'grid' && !rolling && gas
    if (phase === 'run') {
      // Substeps keep the wheel and clutch response stable at low frame rates.
      const count = Math.ceil(dt * 120)
      for (let i = 0; i < count && !me.end; i++) run(dt / count, gas, clutch, nitro)
    } else if (rolling) {
      scroll += dt * me.v
      me.turn += (dt * me.v) / radius
      other.turn = me.turn
    } else {
      prepareLaunch(me, dt, burnout, gas, clutch)
    }
    motor(me.s.sound, me.rpm, gas && !me.shift ? 1 : 0.06, me.boost, car.parts.exhaust || 0, car)
    if (burnout || me.slip > 0.18) sfx(burnout ? 'burnout' : 'skid')
    smokeTimer -= dt
    if (preferences.particles && smokeTimer < 0) {
      smokeTimer = 0.028
      for (const r of [me, other])
        if ((r === me && burnout) || r.slip > 0.18) {
          smoke.push({
            x: r.x - me.x - (r.s.drive === 'FWD' ? 0.65 : 3.47),
            y: r === me ? 187 : 148,
            age: 0,
            drift: 1 + Math.random() * 1.8,
            size: 5 + Math.random() * 6,
          })
        }
    }
    for (const puff of smoke) {
      puff.x -= dt * (me.v + puff.drift)
      puff.age += dt
      puff.y -= dt * (11 + 2 * puff.drift)
    }
    while (smoke.length && smoke[0].age > 0.88) smoke.shift()
  }

  function rect(x: number, y: number, w: number, h: number, c: string) {
    ctx.fillStyle = c
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h))
  }
  function text(
    str: string,
    x: number,
    y: number,
    size: number,
    color = white,
    align: CanvasTextAlign = 'center',
    italic = false,
  ) {
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.font = italic
      ? 'italic 800 ' + size + 'px "Barlow Condensed",sans-serif'
      : '700 ' + size + 'px "Chakra Petch",sans-serif'
    ctx.fillText(str, x, y)
  }
  function drawStage() {
    const px = 1280 / 480
    // Track the leading pair while they are close enough for a duel.
    // In the last metres the camera settles back onto the player's finish line.
    const gap = other.x - me.x
    const focus = clamp((meters - me.x - 9) / 20, 0, 1)
    const pan = clamp(-gap * 13, -11, 140) * focus
    const front = 222 - clamp(me.v * 0.78, 0, 45) + pan
    const start = front - me.x * 33
    const end = front + (meters - me.x) * 33
    ctx.save()
    ctx.scale(px, px)
    drawStrip(ctx, scroll * 33 + (222 - front), start, end)
    if (rain) rect(0, 0, 480, 205, '#24334977')
    ctx.restore()
    function carAt(r: Racer, y: number, size: number, nose: number) {
      if (nose < -40 || nose > 500 + size) return
      if (night || rain) {
        const lamp = ctx.createLinearGradient(nose * px, 0, (nose + 98) * px, 0)
        lamp.addColorStop(0, '#ffecb88a')
        lamp.addColorStop(1, '#ffda7100')
        ctx.fillStyle = lamp
        ctx.beginPath()
        ctx.moveTo((nose - 6) * px, (y - size * 0.125) * px)
        ctx.lineTo((nose + 98) * px, (y - size * 0.13) * px)
        ctx.lineTo((nose + 98) * px, (y + 4) * px)
        ctx.lineTo((nose - 6) * px, (y - size * 0.09) * px)
        ctx.fill()
        rect((nose - size - 5) * px, (y - size * 0.17) * px, 30, 7, '#ff334d88')
      }
      const shake = Math.sin(worldTime * 21) * clamp(r.v * 0.055, 0.12, 0.8)
      const sink = r.shift > 0 ? 1.55 : Math.min(1.05, r.a * 0.13)
      drawCar(
        ctx,
        r.car,
        (nose - size * 0.5) * px,
        y * px,
        size * px,
        r.turn,
        shake + sink,
        r.flame > 0 || r.nos,
        {pitch:r.a/8},
      )
      for (const puff of smoke) {
        if (Math.round(puff.size) < 1) continue
        const x = front + puff.x * 33 - (r === other ? 17 * gap * focus : 0)
        if (x < -30 || puff.y + puff.age * (11 + 2 * puff.drift) < 165 !== (r === other)) continue
        ctx.globalAlpha = 0.68 * (1 - puff.age / 0.88)
        const radius = puff.size * (0.4 + puff.age)
        for (let i = -2; i <= 2; i++) {
          const w = (6 - Math.abs(i)) * radius * 0.23
          rect(
            (x - w) * px,
            (puff.y + i * radius * 0.4) * px,
            w * px * 2,
            radius * px * 0.5,
            i > 0 ? '#aaa8bb' : '#e0e6f4',
          )
        }
        ctx.globalAlpha = 1
      }
    }
    const rivalNose = front - 8 + gap * (33 - 17 * focus)
    carAt(other, 153, 126, rivalNose)
    carAt(me, 193, 148, front)
    if (rain)
      for (let i = 0; i < (preferences.particles ? 165 : 36); i++) {
        const y = (i * 111.3 + worldTime * 700) % 546
        const x = (i * 57.17 + 50000 - ((worldTime * 140 + scroll * 65) % 1280)) % 1280
        rect(x, y, 2, 7, '#e1efff77')
        rect(x - 2, y + 7, 2, 7, '#e1efff55')
      }
    if (phase === 'run' && (rivalNose < 10 || rivalNose > 592)) {
      const ahead = rivalNose > 592,
        x = ahead ? 1203 : 77
      rect(x - 66, 324, 132, 42, '#0e1222e8')
      text((ahead ? '+ ' : '− ') + Math.round(Math.abs(other.x - me.x)) + ' m', x, 345, 23, gold)
    }
  }

  function drawTop() {
    rect(0, 0, 1280, 82, '#0b101ef5')
    rect(0, 82, 1280, 2, '#77819a66')
    rect(27, 21, 6, 40, red)
    text(options.timeTrial ? 'CRONO' : options.training ? 'TEST' : 'DRAG', 49, 40, options.timeTrial ? 31 : 39, white, 'left', true)
    text(Math.round(meters) + ' M', 141, 42, 29, gray, 'left', true)
    const width = 536
    for (const [r, y, col, label] of [
      [other, 27, gold, options.timeTrial ? 'REF.' : 'RIVAL'],
      [me, 57, cyan, 'TÚ'],
    ] as const) {
      const offset = clamp(r.x / meters, 0, 1) * width
      text(label, 338, y, 17, col, 'right')
      rect(358, y - 3, width, 6, '#283349')
      rect(358, y - 3, offset, 6, col)
      rect(354 + offset, y - 7, 10, 14, col)
    }
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 3; j++) rect(911 + j * 8, 18 + i * 8, 8, 8, (i + j) % 2 ? white : '#343c54')
    text(timeStr(clock > 0 && phase === 'run' ? clock : 0) + ' s', 1058, options.target ? 27 : 39, 37, white)
    if (options.target) text('META  ' + timeStr(options.target) + ' s', 1058, 62, 18, gold)
  }
  function drawCue() {
    if (phase === 'grid') {
      rect(754, 110, 328, 163, '#090e1deb')
      rect(754, 110, 4, 163, red)
      text(rolling ? 'SALIDA A 50 KM/H' : 'BURNOUT OPCIONAL', 918, 137, 28, white, 'center', true)
      text(rolling ? 'Acelera con la luz verde' : 'Mantén GAS hasta 65 °C', 918, 168, 21, gray)
      const [x, y, w, h] = pads.ready
      rect(x, y, w, h, red)
      rect(x, y + h - 5, w, 5, '#b31837')
      text('LISTO', 852, 218, 34, white, 'center', true)
      text('INTRO', 986, 219, 19, '#fff2eb')
      return
    }
    if (phase === 'tree' || phase === 'foul' || clock < 0.72) {
      const go = phase === 'run',
        foul = phase === 'foul'
      rect(503, 105, 274, 79, '#070d1af6')
      for (let i = 0; i < 4; i++) {
        const color = foul
          ? red
          : go
            ? i === 3
              ? green
              : '#293248'
            : i < 3 && clock + lightDelay >= 0.62 * i
              ? gold
              : '#293248'
        ctx.fillStyle = color
        ctx.shadowBlur = color === '#293248' ? 0 : 20
        ctx.shadowColor = color
        ctx.beginPath()
        ctx.arc(548 + i * 61, 144, 22, 0, tau)
        ctx.fill()
        ctx.shadowBlur = 0
        rect(538 + i * 61, 131, 15, 4, '#ffffff38')
      }
      const label = go
        ? '¡GAS!'
        : foul
          ? 'SALIDA FALSA'
          : ignoreGas
            ? 'SUELTA EL GAS'
            : rolling
              ? 'ESPERA AL VERDE'
              : options.launchAssist ? 'SALIDA ASISTIDA' : 'ESPERA AL VERDE  ·  C PARA EMBRAGUE'
      const hw = go ? 72 : foul ? 127 : rolling ? 142 : 239
      rect(640 - hw, 192, hw * 2, 48, bg)
      text(label, 640, 215, go ? 38 : 29, go ? green : foul ? red : gold, 'center', true)
      return
    }
    const ratio = me.rpm / me.s.limit
    const warning =
      me.heat > 112
        ? '¡TEMPERATURA!'
        : me.slip > 0.25
          ? 'PATINA'
          : !auto && !me.shift && me.gear + 1 < me.s.gears.length && ratio > 0.91
            ? '¡SUBE MARCHA!'
            : ''
    const msg = worldTime < cueUntil ? cue : warning
    if (msg) {
      const color =
        worldTime < cueUntil ? (cue.includes('PERFECTO') ? green : gold) : me.heat > 112 ? red : gold
      rect(486, 115, 308, 54, '#0a0c1ceb')
      rect(486, 169, 308, 4, color)
      text(msg, 640, 140, 33, color, 'center', true)
    }
  }

  function pedal(input: Input, name: string, label: string, hint: string, accent = white) {
    const [x, y, w, h] = pads[name]
    const on = active(input, name)
    const fill = name === 'gas' ? (on ? '#fe193a' : '#cd203b') : on ? '#3e536e' : '#222e42'
    rect(x, y, w, h, on ? accent : '#43536b')
    rect(x + 2, y + 2, w - 4, h - 4, fill)
    rect(x + 2, y + h - 8, w - 4, 6, '#0a0e225e')
    rect(x + 3, y + 3, w - 6, 3, '#ffffff1c')
    for (let i = 0; i < 3; i++) rect(x + w / 2 - 21 + 16 * i, y + 18, 11, 4, '#ffffff33')
    text(
      label,
      x + w / 2,
      y + 58 + (on ? 4 : 0),
      name === 'gas' ? 44 : name === 'clutch' ? 25 : 40,
      accent,
      'center',
      true,
    )
    text(hint, x + w / 2, y + 103, name === 'gas' ? 17 : 18, name === 'gas' ? '#ffced2' : gray)
  }
  function metersPanel(input: Input) {
    rect(0, 546, 1280, 174, bg)
    rect(0, 546, 1280, 2, '#3e455d')
    pedal(input, 'clutch', 'EMBRAGUE', 'C')
    if (auto) {
      text('AUTOMÁTICO', 292, 589, 30, gray, 'center', true)
      text('NEUMÁTICOS', 292, 635, 17, gray)
      text(Math.round(me.tyre) + ' °C', 292, 672, 30, me.tyre < 52 ? cyan : me.tyre > 85 ? red : green)
    } else {
      pedal(input, 'down', '−', 'A')
      pedal(input, 'up', '+', 'D', green)
    }
    const ratio = me.rpm / me.s.limit
    const optimal = ratio >= 0.91 && ratio <= 0.988
    const col = optimal ? green : ratio > 0.988 ? red : white
    for (let i = 0; i < 40; i++) {
      const color = i > 38 ? red : i >= 36 ? green : cyan
      rect(
        433 + i * 12,
        569,
        9,
        25,
        i < ratio * 40 ? color : i > 38 ? '#792339' : i >= 36 ? '#275949' : '#263449',
      )
    }
    text(Math.round(me.rpm) + ' RPM', 431, 619, 22, col, 'left')
    text(me.boost.toFixed(2) + ' BAR', 431, 653, 20, gray, 'left')
    if (!auto && phase === 'grid')
      text(
        'GOMA  ' + Math.round(me.tyre) + ' °C',
        431,
        685,
        18,
        me.tyre < 52 ? cyan : me.tyre > 85 ? red : green,
        'left',
      )
    else text('MOTOR  ' + Math.round(me.heat) + ' °C', 431, 685, 18, me.heat > 110 ? red : gray, 'left')
    text(String(Math.round(me.v * 3.6)).padStart(3, '0'), 730, 645, 98, white, 'right', true)
    text('KM/H', 780, 672, 21, gray)
    rect(835, 608, 74, 85, optimal ? '#164d46' : '#271d32')
    rect(835, 689, 74, 4, optimal ? green : red)
    text(String(me.gear + 1), 872, 644, 69, col, 'center', true)
    if (me.s.nitro > 0) {
      pedal(input, 'nos', 'N₂O', 'N', me.bottle > 0 ? cyan : gray)
      rect(953, 684, (108 * me.bottle) / 3.5, 6, cyan)
    } else {
      text('PARCIAL', 1005, 601, 18, gray)
      text(Math.round(me.x) + ' m', 1005, 641, 25)
      text('DE ' + Math.round(meters), 1005, 678, 16, gray)
    }
    pedal(input, 'gas', 'GAS', 'W / ESPACIO')
  }
  return {
    frame(dt, input) {
      if (delivered) return
      tick(clamp(dt, 0, 0.1), input)
      if (phase === 'done') {
        delivered = true
        if (me.end) {
          const report = result(false)
          finish(report)
          archive({
            stamp: Date.now(),
            training: options.training,
            meters,
            auto,
            rolling,
            night,
            rain,
            player: playerLog.trace,
            rival: rivalLog.trace,
          })
        }
        return
      }
      ctx.save()
      ctx.imageSmoothingEnabled = false
      drawStage()
      drawTop()
      drawCue()
      metersPanel(input)
      ctx.restore()
    },
  }
}
