import type { Car, Scene, Stats } from './types'
import { motor, sfx } from './audio'
import { drawCar, wheelCenters } from './sprite'
import { stats, torque, power, boostAt } from './physics'

type Ctx = CanvasRenderingContext2D
type Curve = { limit: number; cv: number[]; nm: number[] }
type History = { current: Curve; previous?: Curve }
const red = '#ff455d',
  blue = '#58e9ff',
  ink = '#080e1a',
  white = '#f4f9ff',
  grey = '#9cadc6'
const horizontal = 588,
  vertical = 272,
  left = 624,
  floor = 470
const idle = 1000,
  duration = 5
const sampleCount = (limit: number) => Math.ceil((limit - idle) / 25)
const clamp = (x: number) => Math.max(0, Math.min(1, x))
const round = Math.round
const decimal = (x: number, n = 1) => x.toFixed(n).replace('.', ',')
const rpmAt = (curve: Curve, i: number) => idle + (i * (curve.limit - idle)) / sampleCount(curve.limit)

// Sample the same full-throttle model as the track. Both plots use physical
// RPM coordinates so a different limiter doesn't stretch the previous curve.
function sample(s: Stats): Curve {
  const curve: Curve = { limit: s.limit, cv: [], nm: [] }
  for (let i = 0; i <= sampleCount(s.limit); i++) {
    const rpm = rpmAt(curve, i)
    curve.cv.push(power(s, rpm))
    curve.nm.push(torque(s, rpm))
  }
  return curve
}

function loadHistory(key: string): History | undefined {
  const valid = (curve: Curve) =>
    curve &&
    Number.isFinite(curve.limit) &&
    curve.limit > idle &&
    curve.limit < 20000 &&
    [curve.nm, curve.cv].every(
      (a) =>
        Array.isArray(a) &&
        a.length === sampleCount(curve.limit) + 1 &&
        a.every((v) => Number.isFinite(v) && v >= 0 && v < 20000),
    )
  try {
    const data = JSON.parse(localStorage.getItem(key) || 'null')
    if (data && valid(data.current) && (!data.previous || valid(data.previous))) return data
  } catch {
    /* The dyno can run without browser storage. */
  }
}

function bay() {
  const c = document.createElement('canvas')
  c.width = 246
  c.height = 126
  const g = c.getContext('2d')!
  function rect(x: number, y: number, w: number, h: number, colour: string) {
    g.fillStyle = colour
    g.fillRect(x, y, w, h)
  }
  rect(0, 0, 246, 126, '#151c2d')
  for (let i = 0; i < 246; i += 12) {
    rect(i, 0, 9, 97, '#202940')
    rect(i, 0, 2, 97, '#28324a')
  }
  for (let i = 0; i < 3; i++) {
    rect(0, 51 + 4 * i, 246, 3, ['#3d2137', '#c73045', '#fb4b4b'][i])
  }
  for (const x of [30, 204]) {
    rect(x, 0, 12, 100, '#090e1b')
    rect(x + 1, 0, 9, 100, '#343e59')
    rect(x + 2, 0, 7, 100, '#172135')
    rect(x + 3, 0, 5, 100, '#111a29')
    for (let i = 0; i < 8; i++) {
      rect(x + 2, i * 12, 2, 2, '#445672')
      rect(x + 7, i * 12, 2, 2, '#445672')
    }
    rect(x - 1, 31, 13, 31, '#0e0e1e')
    rect(x, 32, 11, 28, '#474664')
    for (let i = 0; i < 5; i++) {
      rect(x + 1, 35 + i * 4, 9, 3, '#22223b')
      rect(x + 2, 35 + i * 4, 7, 2, i === 4 ? '#5ae5fa' : '#ec3453')
      rect(x + 2, 35 + i * 4, 5, 1, i === 4 ? '#fdffff' : '#ffd89c')
    }
  }
  // Instrument booth, steel shutter, perforated grille and signal conduit.
  rect(50, 27, 146, 69, '#0a0c1a')
  rect(52, 29, 142, 67, '#293551')
  rect(55, 31, 136, 65, '#131b30')
  for (let i = 0; i < 15; i++) {
    rect(56, 32 + i * 4, 134, 2, '#202b44')
    rect(56, 32 + i * 4, 134, 1, '#2d3952')
  }
  rect(5, 37, 19, 29, '#080e1f')
  rect(6, 38, 17, 27, '#3f4b65')
  rect(7, 39, 15, 12, '#12273d')
  for (let i = 0; i < 11; i++) rect(9 + i, 48 - round(5 * Math.sin(i / 4)), 1, 2, blue)
  rect(9, 54, 4, 3, '#191933')
  rect(15, 54, 4, 3, '#ed4e67')
  rect(9, 60, 10, 2, '#242f4a')
  rect(11, 14, 2, 23, '#0e1422')
  rect(14, 14, 2, 23, '#3e4f71')
  rect(221, 15, 22, 55, '#151527')
  for (let i = 0; i < 16; i++) rect(223, i * 3 + 18, 18, 1, '#45506b')
  rect(0, 0, 246, 12, '#0c1123')
  rect(0, 5, 246, 2, '#3e465f')
  rect(0, 9, 246, 1, '#28334f')
  for (const x of [63, 131]) {
    rect(x + 6, 0, 2, 10, '#75809b')
    rect(x + 43, 0, 2, 10, '#75809b')
    rect(x - 3, 10, 58, 8, '#080e1b')
    rect(x - 2, 10, 56, 1, '#8997b6')
    rect(x, 13, 52, 4, '#67c7eb')
    rect(x + 1, 14, 50, 2, '#fdffff')
    const glow = g.createRadialGradient(x + 26, 15, 0, x + 26, 15, 62)
    glow.addColorStop(0, '#83deff5a')
    glow.addColorStop(1, '#499bff00')
    g.fillStyle = glow
    g.fillRect(0, 0, 246, 88)
  }
  rect(0, 89, 246, 13, '#0d1324')
  rect(0, 91, 246, 3, '#46546c')
  rect(0, 95, 246, 10, '#232f49')
  rect(0, 97, 246, 1, '#8894b0')
  rect(0, 102, 246, 24, '#0a101e')
  rect(0, 104, 246, 1, '#5d6e8d')
  rect(0, 106, 246, 9, '#303950')
  rect(0, 116, 246, 1, '#445577')
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 7; j++) rect(78 + i * 8 - j, 107 + j, 4, 1, '#f3ac43')
  }
  for (let i = 0; i < 6; i++) rect(87 + i * 12, 120, 8, 2, '#30384e')
  return c
}

export function dyno(ctx: Ctx, car: Car): Scene {
  const s = stats(car),
    curve = sample(s),
    room = bay()
  const steps = sampleCount(s.limit)
  const axles = wheelCenters(car.id).map((x) => round(72 + (x * 412) / 224))
  const cooling = 0.12 + 0.03 * (car.parts.radiator || 0) + 0.015 * (car.parts.oil || 0)
  const key = 'r96.dyno.v1.' + car.id
  let history = loadHistory(key)
  let done = JSON.stringify(history?.current) === JSON.stringify(curve)
  let running = false,
    elapsed = 0,
    angle = 0,
    coast = 0,
    cut = 0
  let temp = 84,
    noStorage = false
  const peak = Math.max(...curve.cv),
    maxNm = Math.max(...curve.nm)
  const peakIndex = curve.cv.indexOf(peak)
  let pointer = peakIndex

  function rect(x: number, y: number, w: number, h: number, c: string) {
    ctx.fillStyle = c
    ctx.fillRect(x, y, w, h)
  }
  function panel(x: number, y: number, w: number, h: number, fill: string, border: string, cut = 12) {
    ctx.beginPath()
    ctx.moveTo(x + cut, y)
    ctx.lineTo(x + w, y)
    ctx.lineTo(x + w, y + h - cut)
    ctx.lineTo(x + w - cut, y + h)
    ctx.lineTo(x, y + h)
    ctx.lineTo(x, y + cut)
    ctx.closePath()
    ctx.fillStyle = fill
    ctx.fill()
    ctx.strokeStyle = border
    ctx.lineWidth = 2
    ctx.stroke()
  }
  function label(
    msg: string,
    x: number,
    y: number,
    size: number,
    color = white,
    align: CanvasTextAlign = 'left',
    style = '700',
    width = 1280,
  ) {
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.font =
      style === 'display'
        ? size + 'px "Russo One",sans-serif'
        : style +
          ' ' +
          size +
          'px "' +
          (style === '700' ? 'Chakra Petch' : 'Barlow Condensed') +
          '",sans-serif'
    ctx.fillStyle = color
    ctx.fillText(msg, x, y, width)
  }
  function backdrop() {
    rect(0, 0, 1280, 720, ink)
    const glow = ctx.createRadialGradient(320, 270, 5, 320, 270, 900)
    glow.addColorStop(0, '#24324b')
    glow.addColorStop(1, ink)
    ctx.fillStyle = glow
    ctx.fillRect(0, 80, 1280, 640)
    for (let i = 0; i < 3; i++) {
      ctx.save()
      ctx.transform(1, 0, -0.34, 1, 44 + i * 13, 23)
      rect(0, 0, 8, 38, i === 0 ? '#802038' : red)
      ctx.restore()
    }
    label('BANCO DE POTENCIA', 96, 42, 45, white, 'left', 'italic 800')
    label(s.name.toUpperCase(), 1140, 31, 27, white, 'right', 'italic 800', 570)
    label(
      s.engine + '   /   ' + s.drive + '   /   ' + round(s.kg) + ' KG',
      1140,
      60,
      18,
      grey,
      'right',
      '700',
      570,
    )
    rect(0, 81, 1280, 2, '#314055')
    rect(0, 81, 421, 2, red)
  }

  function rollers() {
    ctx.save()
    panel(32, 108, 492, 252, ink, '#435069')
    ctx.clip()
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(room, 32, 108, 492, 252)
    // Paired rollers with a moving stripe and a fixed bearing cap.
    for (const x of axles) {
      rect(x - 47, 305, 94, 36, '#060915')
      for (const d of [-22, 22]) {
        for (let i = -14; i <= 14; i++) {
          const w = round(Math.sqrt(196 - i * i))
          rect(x + d - w, 321 + i, w * 2, 1, i < 0 ? '#8693a7' : '#4a5069')
          if (w >= 4) rect(x + d - w + 3, 321 + i, w * 2 - 6, 1, '#252938')
        }
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2 - angle * 2
          rect(x + d - 2 + round(8 * Math.cos(a)), 319 + round(8 * Math.sin(a)), 4, 4, '#a4bfda')
        }
        rect(x + d - 3, 318, 6, 6, '#8797ad')
      }
    }
    drawCar(
      ctx,
      car,
      278,
      313,
      412,
      angle,
      running ? Math.sin(elapsed * 62) * 0.64 : 0,
      cut > 0 && ((car.parts.exhaust || 0) > 0 || s.boost > 0),
    )
    ctx.restore()
  }

  function telemetry(rpm: number, boost: number) {
    panel(32, 380, 492, 194, '#101929', '#334059')
    label(String(round(rpm)), 53, 417, 52, white, 'left', 'italic 800')
    label('RPM', 168, 425, 20, grey)
    const status = noStorage ? 'SIN GUARDAR' : running ? 'MIDIENDO' : done ? 'REGISTRADA' : 'ESTIMACIÓN'
    const color = noStorage ? '#ffbf6a' : running ? red : done ? '#5dfdbd' : grey
    if (!running || (elapsed * 3) % 1 < 0.65) rect(352, 413, 9, 9, color)
    label(status, 501, 418, 20, color, 'right', '700', 130)
    for (let i = 0; i < 45; i++) {
      const c = i > 38 ? red : i > 32 ? '#ffb74b' : blue
      rect(54 + i * 10, 450, 8, 16, i < (rpm / s.limit) * 45 ? c : '#283249')
    }
    function reading(x: number, title: string, value: string, c = white) {
      label(title, x, 498, 18, grey, 'center', '700', 148)
      label(value, x, 536, 32, c, 'center', 'display', 138)
    }
    reading(114, 'TURBO', decimal(boost, 2) + ' bar')
    reading(278, 'MOTOR', round(temp) + ' °C', temp > 104 ? red : white)
    reading(442, 'PÉRDIDAS', decimal(s.loss * 100, 0) + ' %')
    rect(196, 490, 1, 64, '#3a4760')
    rect(360, 490, 1, 64, '#3a4760')
  }

  function chart(prev: Curve | undefined, ceiling: number) {
    panel(548, 108, 700, 578, '#0c1525', '#334059')
    const max = Math.max(peak, maxNm, ...(prev?.cv || []), ...(prev?.nm || []))
    const interval = max > 450 ? 25 : max > 220 ? 10 : 5
    const scale = 5 * interval * Math.ceil((max * 1.08) / (5 * interval))
    const x = (rpm: number) => left + (horizontal * (rpm - idle)) / (ceiling - idle)
    const y = (value: number) => floor - (vertical * value) / scale

    rect(574, 137, 24, 5, red)
    label('POTENCIA', 608, 141, 19, grey)
    label(round(curve.cv[pointer]) + ' CV', 710, 141, 25, red, 'left', 'display', 112)
    rect(848, 137, 24, 5, blue)
    label('PAR', 882, 141, 19, grey)
    label(round(curve.nm[pointer]) + ' Nm', 933, 141, 25, blue, 'left', 'display', 119)
    if (prev) {
      for (let i = 0; i < 3; i++) rect(1082 + i * 11, 138, 7, 3, grey)
      label('ANTERIOR', 1125, 141, 18, grey)
    }
    rect(573, 170, 650, 1, '#263448')
    rect(left, floor - vertical, horizontal, vertical, ink)
    for (let i = 0; i <= 5; i++) {
      const v = (i * scale) / 5
      rect(left, round(y(v)), horizontal, 1, i === 0 ? '#56688a' : '#27324a')
      label(String(v), left - 12, y(v), 18, grey, 'right')
    }
    for (let i = idle; i <= ceiling; i += 500) {
      rect(round(x(i)), floor - vertical, 1, vertical, i % 1000 ? '#131c2b' : '#27324a')
      if (i % 1000 === 0) label(String(i / 1000), x(i), floor + 20, 18, grey, 'center')
    }
    function trace(data: Curve, kind: 'cv' | 'nm', color: string, old = false) {
      const end = running && !old ? pointer : data.cv.length - 1
      ctx.save()
      ctx.beginPath()
      for (let i = 0; i <= end; i++) {
        const a = x(rpmAt(data, i)),
          b = y(data[kind][i])
        if (i === 0) ctx.moveTo(a, b)
        else ctx.lineTo(a, b)
      }
      ctx.strokeStyle = color
      ctx.lineWidth = old ? 2 : 4
      if (old) {
        ctx.setLineDash([9, 7])
        ctx.globalAlpha = 0.6
      }
      ctx.stroke()
      if (!old) {
        ctx.lineTo(x(rpmAt(data, end)), floor)
        ctx.lineTo(left, floor)
        const fill = ctx.createLinearGradient(0, floor - vertical, 0, floor)
        fill.addColorStop(0, color + '2a')
        fill.addColorStop(1, color + '00')
        ctx.fillStyle = fill
        ctx.fill()
      }
      ctx.restore()
    }
    if (prev) {
      trace(prev, 'cv', red, true)
      trace(prev, 'nm', blue, true)
    }
    trace(curve, 'nm', blue)
    trace(curve, 'cv', red)
    const px = x(rpmAt(curve, pointer))
    rect(round(px) - 1, floor - vertical, 2, vertical, '#f4fcff99')
    for (const kind of ['nm', 'cv'] as const) {
      const py = y(curve[kind][pointer])
      rect(round(px) - 6, round(py) - 6, 12, 12, white)
      rect(round(px) - 4, round(py) - 4, 8, 8, kind === 'cv' ? red : blue)
    }
    label(
      running ? 'Barrido a plena carga' : 'Desliza sobre la curva para leer los valores',
      574,
      523,
      20,
      grey,
      'left',
      '700',
      480,
    )
    label('RPM × 1000', 1222, 523, 18, grey, 'right')
    rect(573, 547, 650, 1, '#324259')
    function cell(x: number, title: string, value: string, sub: string, c: string, delta?: number) {
      label(title, x, 576, 18, grey, 'center')
      label(value, x, 614, 36, c, 'center', 'display', 196)
      if (delta !== undefined) {
        label(
          (delta > 0 ? '+' : '') + delta + ' ' + (c === red ? 'CV' : 'Nm') + '  /  ' + sub,
          x,
          656,
          18,
          delta > 0 ? '#66ebc8' : delta < 0 ? '#ff9b84' : grey,
          'center',
          '700',
          204,
        )
      } else label(sub, x, 656, 18, grey, 'center')
    }
    const cv = running ? Math.max(...curve.cv.slice(0, pointer + 1)) : peak
    const nm = running ? Math.max(...curve.nm.slice(0, pointer + 1)) : maxNm
    const where = (kind: 'cv' | 'nm', val: number) => round(rpmAt(curve, curve[kind].indexOf(val))) + ' RPM'
    cell(
      671,
      'POTENCIA MÁX.',
      round(cv) + ' CV',
      where('cv', cv),
      red,
      prev ? round(cv) - round(Math.max(...prev.cv)) : undefined,
    )
    cell(
      895,
      'PAR MÁXIMO',
      round(nm) + ' Nm',
      where('nm', nm),
      blue,
      prev ? round(nm) - round(Math.max(...prev.nm)) : undefined,
    )
    cell(
      1120,
      'PESO / POTENCIA',
      decimal(s.kg / cv, 2) + ' kg/CV',
      round(cv * (1 - s.loss)) + ' CV a rueda',
      white,
    )
    rect(781, 569, 1, 96, '#2c3b55')
    rect(1008, 569, 1, 96, '#2c3b55')
  }

  function button() {
    panel(32, 596, 492, 90, running ? '#762737' : '#e52a44', running ? red : '#fd5971')
    ctx.save()
    ctx.clip()
    if (running) rect(32, 596, (492 * elapsed) / duration, 90, '#ac1f39')
    for (let i = 0; i < 6; i++) {
      ctx.save()
      ctx.transform(1, 0, -0.36, 1, 30 + i * 15, 596)
      rect(0, 0, 8, 90, '#730f2544')
      ctx.restore()
    }
    label(
      running ? 'DETENER PRUEBA' : done ? 'REPETIR PRUEBA' : 'INICIAR PRUEBA',
      246,
      640,
      37,
      white,
      'center',
      'italic 800',
    )
    panel(380, 623, 112, 36, '#171a29ad', '#ffe7ee55', 5)
    label('ESPACIO', 436, 642, 19, white, 'center')
    ctx.restore()
  }

  return {
    frame(dt, input) {
      const start =
        input.pressed.has('Space') ||
        input.pressed.has('Enter') ||
        input.taps.some((p) => p.x >= 32 && p.x <= 524 && p.y >= 596 && p.y <= 686)
      if (start) {
        running = !running
        sfx('click')
        elapsed = 0
        pointer = running ? 0 : peakIndex
        noStorage = false
      }
      if (running) {
        elapsed += dt
        pointer = round(clamp(elapsed / duration) * steps)
        if (elapsed >= duration) {
          running = false
          done = true
          pointer = peakIndex
          cut = 0.16
          history = { current: curve, previous: history?.current }
          try {
            localStorage.setItem(key, JSON.stringify(history))
          } catch {
            noStorage = true
          }
          sfx('shift')
        }
      }
      const prev = running || !done ? history?.current : history?.previous
      const ceiling = Math.ceil(Math.max(s.limit, prev?.limit || 0) / 1000) * 1000
      if (!running) {
        for (const p of [...input.pointers, ...input.taps]) {
          if (
            p.x >= left - 12 &&
            p.x <= left + horizontal + 12 &&
            p.y >= floor - vertical - 12 &&
            p.y <= floor + 30
          )
            pointer = round(
              steps * clamp((((p.x - left) / horizontal) * (ceiling - idle)) / (s.limit - idle)),
            )
        }
        const dir = Number(input.keys.has('ArrowRight')) - Number(input.keys.has('ArrowLeft'))
        if (dir) pointer = round(steps * clamp((pointer + dir * Math.max(1, round(dt * 70))) / steps))
      }
      const rpm = rpmAt(curve, pointer)
      const boost = boostAt(s, rpm)
      coast = running ? rpm : Math.max(0, coast - dt * s.limit * 1.5)
      angle += coast * dt * 0.009
      cut -= dt
      temp += dt * ((running ? 1 + (2 * rpm) / s.limit + 3 * s.risk : 0) + cooling * (84 - temp))
      motor(
        s.sound,
        running ? rpm : Math.max(850, coast),
        running ? 1 : 0,
        running ? boost : 0,
        car.parts.exhaust || 0,car,
      )
      ctx.save()
      backdrop()
      rollers()
      telemetry(rpm, boost)
      chart(prev, ceiling)
      button()
      ctx.restore()
    },
  }
}
