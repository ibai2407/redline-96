import './telemetry.css'
import { btn, panel } from './ui'
import { cars } from './physics'
import { pastPasses, type Reading, type Trace, type Pass } from './race'

const fmt = (n: number, precision = 0) => n.toFixed(precision).replace('.', ',')
const model = (t: Trace) => cars.find((m) => m.id === t.id)?.name || 'Vehículo'
const time = (t: number) => fmt(t, 3) + ' s'
const last = (t: Trace) => t.samples[t.samples.length - 1]
const label = (r: Pass) =>
  Math.round(r.meters) +
  ' m · ' +
  (r.rolling ? 'Lanzada' : 'Parado') +
  ' · ' +
  (r.rain ? 'Lluvia' : 'Seco') +
  ' · ' +
  (r.auto ? 'Auto' : 'Manual')
const sign = (t: number) => {
  const ms = Math.round(1000 * t)
  return (
    '<b class="' +
    (ms > 0 ? 'red' : ms < 0 ? 'green' : 'dim') +
    '">' +
    (ms > 0 ? '+' : '') +
    fmt(ms / 1000, 3) +
    '</b>'
  )
}
function advice(t: Trace, other: Trace, pass: Pass) {
  const tips: string[] = []
  const target = fmt(t.limit * 0.95)
  const tyre = t.samples[0][5] / 10
  const bad = t.changes.find((ch) => Math.abs(ch[3]) === 1)
  if (t.overrevs > 0.02)
    tips.push(
      'Redujiste con el motor por encima del límite. Espera a perder velocidad antes de bajar marcha.',
    )
  if (t.peakHeat >= 110)
    tips.push(
      'El motor alcanzó ' +
        fmt(t.peakHeat) +
        ' °C. Mejora la refrigeración para evitar recortes de potencia.',
    )
  if (t.atLimit > 0.2) {
    if (
      last(t)[9] === Math.max(...t.samples.map((s) => s[9])) &&
      last(t)[2] > t.limit * 0.99 &&
      (pass.auto || last(t)[9] >= 5)
    )
      tips.push('Llegaste al corte en meta. Alarga la última marcha o reduce la relación del grupo final.')
    else
      tips.push(
        'El limitador cortó el empuje durante ' +
          fmt(t.atLimit, 2) +
          ' s. Sube de marcha cerca de ' +
          target +
          ' rpm.',
      )
  }
  if (!pass.auto && bad)
    tips.push(
      'Entraste en ' +
        bad[1] +
        'ª a ' +
        bad[2] +
        ' rpm. ' +
        (bad[3] < 0 ? 'Estira un poco más' : 'Cambia antes del corte') +
        ' y apunta a ' +
        target +
        ' rpm.',
    )
  if (t.wheelspin > 0.12) {
    if (!pass.rolling && (tyre < 52 || tyre > 85))
      tips.push(
        'Saliste con las gomas a ' +
          fmt(tyre) +
          ' °C. ' +
          (tyre < 52 ? 'Alarga' : 'Acorta') +
          ' el burnout para acercarte a 67 °C.',
      )
    else
      tips.push(
        'Patinaste ' +
          fmt(t.wheelspin, 2) +
          ' s. ' +
          (pass.rolling
            ? 'Prueba una marcha más larga o neumáticos de mayor agarre.'
            : 'Baja las rpm de salida o aumenta el agarre de los neumáticos.'),
      )
  }
  if (t.reaction > other.reaction + 0.08)
    tips.push(
      'Cediste ' +
        fmt(t.reaction - other.reaction, 3) +
        ' s en la salida. Anticipa el verde con el embrague pisado y suéltalo al verlo.',
    )
  if (t.damage > 1)
    tips.push(
      'La pasada ha costado ' +
        fmt(t.damage, 1) +
        ' puntos de estado. Revisa las piezas en Servicio antes de volver a pista.',
    )
  if (!tips.length) {
    if (t.end > other.end && last(t)[1] < last(other)[1])
      tips.push(
        'Te faltaron ' +
          fmt((last(other)[1] - last(t)[1]) / 10, 1) +
          ' km/h en meta. Compara los desarrollos y la potencia en el taller.',
      )
    else if (t.changes.length)
      tips.push(
        'Pasada limpia. Compara la aceleración antes y después de cada cambio para decidir si acortas el desarrollo.',
      )
    else tips.push('Pasada limpia. Compara el parcial de 60 pies al variar las rpm de salida.')
  }
  return tips
}

type Channel = [title: string, unit: string, column: number, divisor: number, decimals: number, tick: number]
const channels: Channel[] = [
  ['Velocidad', 'km/h', 1, 10, 1, 10],
  ['Revoluciones', 'rpm', 2, 1, 0, 500],
  ['Aceleración', 'm/s²', 7, 100, 2, 0.5],
  ['Turbo', 'bar', 3, 100, 2, 0.1],
  ['Patinaje', '%', 6, 1, 0, 5],
  ['Motor', '°C', 4, 10, 1, 2],
  ['Neumáticos', '°C', 5, 10, 1, 5],
  ['Distancia', 'm', 8, 10, 1, 10],
]
function sampleAt(t: Trace, ms: number) {
  const rows = t.samples
  if (ms > last(t)[0]) return
  let lo = 0,
    hi = rows.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (rows[mid][0] < ms) lo = mid
    else hi = mid
  }
  return ms - rows[lo][0] <= rows[hi][0] - ms ? rows[lo] : rows[hi]
}

// Static paths are rendered once per selected channel, cursor and readouts
// move independently. All coordinates in the two runs share one time axis.
function plot(root: HTMLElement, a: Trace, b: Trace, channel: number) {
  const [title, unit, column, divisor, decimals, tick] = channels[channel]
  const values = (r: Reading) => r[column] / divisor
  const all = [...a.samples, ...b.samples].map(values)
  const min =
    column === 4 || column === 5
      ? Math.max(0, Math.floor(Math.min(...all) / tick - 1) * tick)
      : Math.floor(Math.min(0, ...all) / tick) * tick
  const gap = Math.max(tick, Math.ceil((Math.max(...all) - min) / (tick * 4)) * tick)
  const maxTime = Math.max(last(a)[0], last(b)[0], 1)
  const x = (ms: number) => (ms / maxTime) * 620 + 70
  const y = (value: number) => 223 - ((value - min) / gap) * 51
  const coords = (t: Trace) =>
    t.samples.map((r) => x(r[0]).toFixed(2) + ',' + y(values(r)).toFixed(2)).join(' ')
  let grid = ''
  for (let i = 0; i < 5; i++) {
    const h = 223 - i * 51,
      v = min + i * gap
    grid +=
      '<path d="M70 ' +
      h +
      'H690"/><text x="58" y="' +
      (h + 6) +
      '" text-anchor="end">' +
      fmt(v, tick < 1 ? 1 : 0) +
      '</text>'
  }
  for (let i = 0; i <= 5; i++) {
    const d = i * 124 + 70
    grid +=
      '<path d="M' +
      d +
      ' 19V223"/><text x="' +
      d +
      '" y="251" text-anchor="middle">' +
      fmt((i * maxTime) / 5000, 1) +
      (i === 5 ? ' s' : '') +
      '</text>'
  }
  const layer = root.querySelector<HTMLElement>('.trc-plot')!
  layer.innerHTML = `<svg viewBox="0 0 730 266" aria-hidden="true">
   <defs><linearGradient id="trc-color" x2="0" y2="1"><stop stop-color="#57dfff" stop-opacity=".24"/><stop offset="1" stop-color="#57dfff" stop-opacity="0"/></linearGradient></defs>
   <rect x="70" y="19" width="620" height="204" fill="#0c1527"/>
   <g fill="#9cafd3" font-size="18"><g stroke="#293954">${grid.replace(/<text/g, '<text stroke="none"')}</g></g>
   <polygon points="70,223 ${coords(a)} ${x(last(a)[0])},223" fill="url(#trc-color)"/>
   <g stroke="#89a2c2" stroke-opacity=".4">${a.changes
     .slice(0, 30)
     .map((c) => '<path stroke-dasharray="4 4" d="M' + x(c[0]) + ' 19V223"/>')
     .join('')}</g>
   <g fill="none" stroke-linejoin="round"><polyline stroke="#57dfff" stroke-width="4" points="${coords(a)}"/>
   <polyline stroke="#ffca72" stroke-width="3" stroke-dasharray="8 5" points="${coords(b)}"/></g>
   <path data-line stroke="#f4fbff" stroke-width="1.5" d="M0 19V223"/>
   <g stroke="#080f21" stroke-width="2"><circle r="7" fill="#57dfff"/><circle r="6" fill="#ffca72"/></g></svg>`
  const dots = layer.querySelectorAll('circle')
  const line = layer.querySelector('[data-line]')!
  const labels = root.querySelectorAll<HTMLElement>('.trc-read b')
  const timeDisplay = root.querySelector<HTMLElement>('.trc-read span')!
  const move = (ms: number) => {
    const at = Math.min(maxTime, Math.max(0, Math.round(ms)))
    layer.dataset.ms = String(at)
    layer.setAttribute('aria-valuenow', String(at))
    line.setAttribute('transform', 'translate(' + x(at) + ' 0)')
    timeDisplay.textContent = fmt(at / 1000, 2) + ' s'
    ;[a, b].forEach((trace, i) => {
      const r = sampleAt(trace, at)
      dots[i].style.display = r ? '' : 'none'
      if (r) {
        dots[i].setAttribute('cx', String(x(r[0])))
        dots[i].setAttribute('cy', String(y(values(r))))
      }
      labels[i].textContent = r ? fmt(values(r), decimals) + ' ' + unit + ' · ' + r[9] + 'ª' : 'En meta'
    })
    layer.setAttribute(
      'aria-valuetext',
      timeDisplay.textContent + ' · ' + labels[0].textContent + ' · ' + labels[1].textContent,
    )
  }
  layer.setAttribute('aria-label', title + ' durante la pasada')
  layer.setAttribute('aria-valuemax', String(maxTime))
  const drag = (event: PointerEvent) => {
    const box = layer.getBoundingClientRect()
    move(((((event.clientX - box.left) * 730) / box.width - 70) / 620) * maxTime)
  }
  layer.onpointerdown = (e) => {
    layer.setPointerCapture(e.pointerId)
    drag(e)
  }
  layer.onpointermove = (e) => {
    if (layer.hasPointerCapture(e.pointerId) || e.pointerType === 'mouse') drag(e)
  }
  layer.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    move(
      e.key === 'End'
        ? maxTime
        : e.key === 'Home'
          ? 0
          : +layer.dataset.ms! + (e.key === 'ArrowRight' ? 100 : -100),
    )
  }
  move(layer.dataset.ms === undefined ? Math.min(last(a)[0], last(b)[0]) : +layer.dataset.ms)
}
function details(pass: Pass, other: Trace, compared: boolean, mode: number, tips: string[]) {
  const a = pass.player
  const who = compared ? 'Anterior' : 'Rival'
  const row = (name: string, x: string, y: string, z: string = '') =>
    '<div class="trc-row"><span>' + name + '</span><b>' + x + '</b><b>' + y + '</b>' + z + '</div>'
  if (mode === 1) {
    return (
      row('Marcha', 'Instante', 'RPM', '<span>Acción</span>') +
      (a.changes
        .map(([ms, g, rpm, q]) =>
          row(
            g + 'ª',
            fmt(ms / 1000, 2) + ' s',
            String(rpm),
            '<b class="' +
              (q === 0 ? 'green' : q === -2 ? 'dim' : 'red') +
              '">' +
              (['Bajar', 'Pronto', 'Óptimo', 'Tarde'][q + 2] || '—') +
              '</b>',
          ),
        )
        .join('') || '<p>Has terminado sin cambiar de marcha.</p>') +
      '<p>Ventana de cambio de ' +
      fmt(0.91 * a.limit) +
      ' a ' +
      fmt(0.988 * a.limit) +
      ' rpm. Las líneas verticales marcan tus cambios.</p>'
    )
  }
  if (mode === 2) {
    return (
      row('Medida', 'Tú', who) +
      [
        ['Patinaje', a.wheelspin, other.wheelspin, 2, ' s'],
        ['Limitador', a.atLimit, other.atLimit, 2, ' s'],
        ['Sobrerégimen', a.overrevs, other.overrevs, 2, ' s'],
        ['Pico motor', a.peakHeat, other.peakHeat, 1, ' °C'],
        ['Pico turbo', a.peakBoost, other.peakBoost, 2, ' bar'],
        ['Daños', a.damage, other.damage, 2, ' %'],
      ]
        .map(([label, x, y, d, u]) => row(String(label), fmt(+x, +d) + u, fmt(+y, +d) + u))
        .join('') +
      tips
        .slice(1)
        .map((t) => '<p>' + t + '</p>')
        .join('')
    )
  }
  const split = (name: string, x: number, y: number) => row(name, fmt(x, 3), fmt(y, 3), sign(x - y))
  return (
    row('Tramo', 'Tú', who, '<span>Δ s</span>') +
    split('Reacción', a.reaction, other.reaction) +
    a.splits
      .map((sec, i) => split(['60 ft', '100 m', '201 m', '402 m', '805 m'][i], sec, other.splits[i]))
      .join('') +
    split('Meta', a.end, other.end) +
    '<p>Tiempos en segundos desde el verde. Un valor negativo indica ventaja.</p>'
  )
}
export function telemetry(go: (page: string) => void, history = false): string {
  const passes = pastPasses(!history)
  const back = btn(history ? 'Trayectoria' : 'Resultados', () => go(history ? 'profile' : 'result'))
  if (!passes.length)
    return panel(
      '<h2>Historial de pista</h2><p>Completa una carrera de drag individual para registrar tu primera pasada.</p>' +
        back,
    )
  let active = 0,
    against = -1,
    mode = 0,
    redraw = () => {}
  const options = passes
    .map(
      (pass, i) =>
        '<option value="' +
        i +
        '">' +
        (i === 0 ? 'Última' : '#' + (passes.length - i)) +
        ' · ' +
        Math.round(pass.meters) +
        ' m · ' +
        time(pass.player.end) +
        ' · ' +
        model(pass.player) +
        '</option>',
    )
    .join('')
  const pages = ['Parciales', 'Cambios', 'Informe']
    .map((name, i) =>
      btn(name, () => {
        mode = i
        redraw()
      }),
    )
    .join('')
  queueMicrotask(() => {
    const root = document.querySelector<HTMLElement>('#trace')
    if (!root) return
    const el = (name: string) => root.querySelector<HTMLElement>('.trc-' + name)!
    const select = (name: string) => el(name) as HTMLSelectElement
    const pass = select('pass'),
      opponent = select('opponent'),
      channel = select('channel')
    redraw = () => {
      const record = passes[active],
        a = record.player,
        b = against < 0 ? record.rival : passes[against].player
      const tips = advice(a, b, record)
      const date = new Date(record.stamp)
      el('summary').textContent =
        label(record) +
        ' · ' +
        date.toLocaleDateString('es-ES') +
        ' ' +
        date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      el('me').textContent = model(a) + ' · ' + a.hp + ' CV'
      el('them').textContent = model(b) + ' · ' + b.hp + ' CV'
      el('time').innerHTML = time(a.end) + '　' + sign(a.end - b.end) + ' s'
      el('readout').innerHTML = details(record, b, against >= 0, mode, tips)
      el('readout').scrollTop = 0
      el('readout').classList.toggle('trc-health', mode === 2)
      el('tips').textContent = tips[0]
      el('stats').innerHTML = [
        ['Meta', fmt(last(a)[1] / 10, 1) + ' km/h'],
        ['Patinaje', fmt(a.wheelspin, 2) + ' s'],
        ['Motor máx.', fmt(a.peakHeat, 1) + ' °C'],
        ['Turbo máx.', fmt(a.peakBoost, 2) + ' bar'],
      ]
        .map(([key, v]) => '<div>' + key + '<b>' + v + '</b></div>')
        .join('')
      el('modes')
        .querySelectorAll('button')
        .forEach((button, i) => button.classList.toggle('active', i === mode))
      plot(root, a, b, +channel.value)
    }
    pass.onchange = () => {
      active = +pass.value
      against = -1
      const record = passes[active]
      opponent.innerHTML =
        '<option value="-1">Rival · ' +
        model(record.rival) +
        '</option>' +
        passes
          .map((r, i) =>
            i > active && r.meters === record.meters && r.rolling === record.rolling
              ? '<option value="' +
                i +
                '">#' +
                (passes.length - i) +
                ' · ' +
                time(r.player.end) +
                ' · ' +
                (r.rain ? 'Lluvia' : 'Seco') +
                ' · ' +
                model(r.player) +
                '</option>'
              : '',
          )
          .join('')
      opponent.disabled = opponent.options.length === 1
      delete el('plot').dataset.ms
      redraw()
    }
    channel.onchange = opponent.onchange = () => {
      against = +opponent.value
      redraw()
    }
    pass.dispatchEvent(new Event('change'))
  })
  return `<div class="shade"><section class="panel" id="trace">
   <div class="trc-head"><label>Pasada<select class="trc-pass">${options}</select></label>
   <label>Comparar con<select class="trc-opponent"></select></label><div class="trc-time"></div></div>
   <div class="trc-main"><section class="trc-charts">
   <div class="trc-tools"><select class="trc-channel" aria-label="Canal de telemetría">${channels.map((c, i) => '<option value="' + i + '">' + c[0] + '</option>').join('')}</select><span class="trc-summary"></span></div>
   <div class="trc-plot" role="slider" tabindex="0" aria-valuemin="0"></div>
   <div class="trc-read"><span></span><b></b><b></b></div>
   <div class="trc-stats"></div></section>
   <section class="trc-aside"><div class="trc-labels"><b class="trc-me"></b><b class="trc-them"></b></div>
   <div class="tabs trc-modes">${pages}</div><div class="trc-readout"></div></section></div>
   <footer><span class="trc-tips"></span>${back}</footer>
   </section></div>`
}
