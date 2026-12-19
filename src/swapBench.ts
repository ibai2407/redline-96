import { icon } from './icons'
import { power, stats, torque, swapPlan } from './physics'
import { racer, step } from './race'
import { btn } from './ui'
import type { Car } from './types'

type Spec = ReturnType<typeof stats>
type Row = [string, number, number, number?, boolean?]
type Plan = NonNullable<ReturnType<typeof swapPlan>>

// Same automatic dry run as the workshop. Continue beyond the mile for engines
// that reach 200 later. Stop after 120 s, interpolating crossings within a tick.
function sprint(car: Car) {
  const r = racer(car, false)
  r.tyre = 65
  let hundred = NaN, twoHundred = NaN, quarter = NaN, mile = NaN
  const hz = 120
  for (let i = 0; i < 120 * hz; i++) {
    const speed = r.v * 3.6, distance = r.x
    step(r, 1 / hz, true, false, true, true, false, true)
    const km = r.v * 3.6
    if (!hundred && km >= 100) hundred = (i + (100 - speed) / (km - speed)) / hz
    if (!twoHundred && km >= 200) twoHundred = (i + (200 - speed) / (km - speed)) / hz
    if (!quarter && r.x >= 402.336) quarter = (i + (402.336 - distance) / (r.x - distance)) / hz
    if (!mile && r.x >= 1609.344) mile = (i + (1609.344 - distance) / (r.x - distance)) / hz
  }
  return { hundred, twoHundred, quarter, mile, top: r.top * 3.6 }
}

function fmt(x: number, precision = 0) {
  return Number.isFinite(x) ? x.toFixed(precision).replace('.', ',') : '—'
}

function matrix(rows: Row[]) {
  return '<div class="swap-matrix"><div><span>Medida</span><span>Actual</span><span>Nuevo</span><span>Cambio</span></div>' +
    rows.map(([name, a, b, d = 0, lowerBetter = false]) => {
      const delta = Number((b - a).toFixed(d))
      const signed = lowerBetter ? -delta : delta
      const scale = Math.max(0.01, a || 0, b || 0)
      function value(x: number) {
        return '<span style="--pct:' + Math.round(100 * (x || 0) / scale) + '%">' + fmt(x,d) + '</span>'
      }
      return '<div><span>' + name + '</span>' + value(a) + value(b) +
        '<span class="' + (signed > 0 ? 'gain-ok' : signed < 0 ? 'gain-bad' : '') + '">' +
        (delta > 0 ? '+' : '') + fmt(delta,d) + '</span></div>'
    }).join('') + '</div>'
}

function performanceTable(before: Car, after: Car) {
  const a = sprint(before), b = sprint(after)
  return matrix([
    ['Punta · km/h', a.top, b.top, 1],
    ['0–100 km/h · s', a.hundred, b.hundred, 2, true],
    ['0–200 km/h · s', a.twoHundred, b.twoHundred, 2, true],
    ['¼ milla · s', a.quarter, b.quarter, 2, true],
    ['1 milla · s', a.mile, b.mile, 2, true],
  ]) + '<p>Simulación de 120 s en seco, cambio automático y nitro si está instalado. Un guion indica que no se ha alcanzado la marca.</p>'
}

// The same samples as the race engine. The readout is evaluated at the
// selected RPM instead of interpolating the downsampled SVG polylines.
function curvePanel(a: Spec, b: Spec) {
  const cutoff = Math.max(a.limit, b.limit)
  const maxRPM = Math.ceil(cutoff / 1000) * 1000
  const peak = Math.ceil(Math.max(a.peakHp,a.peakNm,b.peakHp,b.peakNm) / 100) * 100
  const x = (rpm: number) => 50 + 480 * rpm / maxRPM
  const y = (v: number) => 192 - 180 * v / peak
  const series = [a,b].flatMap(spec => [power,torque].map(fn => ({
    spec, fn, color: fn === power ? '#5bf3d0' : '#ffc460',
  })))
  let rpm = Math.min(3500, cutoff)
  let plot = '<svg viewBox="0 0 555 224" preserveAspectRatio="none" aria-hidden="true">'
  for (let r = 0; r <= maxRPM; r += 2000) {
    plot += '<path d="M' + x(r) + ' 12v180"/><text x="' + x(r) + '" y="218" text-anchor="middle">' + r + '</text>'
  }
  for (let i = 0; i <= 4; i++) {
    const n = peak * i / 4
    plot += '<path d="M50 ' + y(n) + 'h480"/><text x="44" y="' + (y(n) + 6) + '" text-anchor="end">' + n + '</text>'
  }
  for (const {spec,fn,color} of series) {
    const points = []
    for (let i = 0; i <= 120; i++) {
      const r = 800 + (spec.limit - 800) * i / 120
      points.push(x(r).toFixed(1) + ',' + y(fn(spec, r)).toFixed(1))
    }
    plot += '<polyline fill="none" stroke="' + color +
      '" stroke-width="3" ' + (spec === a ? 'stroke-dasharray="7 5" opacity=".8"' : '') + ' points="' + points.join(' ') + '"/>'
  }
  plot += '<g><line y1="8" y2="192" stroke="white" stroke-width="2" opacity=".8"/>' +
    series.map(({spec,color}) => '<circle r="5" stroke="' + color + '" stroke-width="3" fill="' +
      (spec === a ? '#162034' : color) + '"/>').join('') + '</g></svg>'
  const row = (title: string) => '<div><span>' + title + '</span><b></b><em></em></div>'
  const html = '<div class="swap-curves" role="slider" tabindex="0" aria-label="Comparar potencia y par a plena carga" ' +
    'aria-valuemin="800" aria-valuemax="' + cutoff + '">' + plot +
    '<div class="swap-readout"><strong></strong>' + row('Actual') + row('Nuevo') + '</div></div>'

  function attach(body: HTMLElement) {
    const chart = body.querySelector<HTMLElement>('.swap-curves')!
    const svg = chart.querySelector('svg')!
    const cursor = svg.querySelector('g')!
    const markers = svg.querySelectorAll('circle')
    const values = chart.querySelectorAll('b,em')
    const title = chart.querySelector('strong')!
    function read(next: number) {
      rpm = Math.min(cutoff, Math.max(800, next))
      cursor.setAttribute('transform', 'translate(' + x(rpm) + ' 0)')
      title.textContent = rpm + ' rpm'
      series.forEach(({spec,fn},i) => {
        const available = rpm <= spec.limit
        const n = available ? fn(spec, rpm) : 0
        markers[i].style.display = available ? '' : 'none'
        markers[i].setAttribute('cy', String(y(n)))
        values[i].textContent = available ? fmt(n) + (fn === power ? ' CV' : ' Nm') : fn === power ? 'Corte' : '—'
      })
      const pair = (i: number) => values[i].textContent + ', ' + values[i+1].textContent
      chart.setAttribute('aria-valuenow', String(rpm))
      chart.setAttribute('aria-valuetext', rpm + ' rpm. Actual ' + pair(0) + '. Nuevo ' + pair(2))
    }
    // Screen pixels include landscape scale, safe areas and desktop zoom.
    function point(e: PointerEvent) {
      const box = svg.getBoundingClientRect()
      if (box.width <= 0) return
      const u = ((e.clientX - box.left) * 555 / box.width - 50) / 480
      read(Math.round(u * maxRPM / 50) * 50)
    }
    svg.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0) return
      svg.setPointerCapture(e.pointerId)
      point(e)
    }
    svg.onpointermove = e => {
      if (e.isPrimary && svg.hasPointerCapture(e.pointerId)) point(e)
    }
    chart.onkeydown = e => {
      const keys: Record<string,number> = {
        ArrowLeft:rpm-50, ArrowRight:rpm+50, ArrowDown:rpm-50, ArrowUp:rpm+50,
        PageDown:rpm-500, PageUp:rpm+500, Home:800, End:cutoff,
      }
      if (!Object.prototype.hasOwnProperty.call(keys,e.key)) return
      e.preventDefault()
      read(keys[e.key])
    }
    read(rpm)
  }
  return {html,attach}
}

// An achievable comparison with the same three upgrades on either engine.
// Keep installed high-level pieces and wear. Do not invent a maximum rating.
function prep(car: Car) {
  const names = ['intake', 'exhaust', 'ecu']
  const parts = { ...car.parts }, used = { ...car.used }
  for (const id of names) {
    parts[id] = 3
    delete used[id]
  }
  return stats({ ...car, parts, used }).hp
}

export function budget(plan: Plan | undefined) {
  // The plan's first operation is the basic fitting (or return to stock).
  // Additional transmission, cooling and fuel jobs are separate adaptations.
  const installation = plan ? plan.labor || plan.installation : 0
  return { installation, adaptations: plan ? plan.installation - installation : 0 }
}

export function swapBench(
  car: Car, trial: Car, plan: Plan | undefined, garage: string[], used: boolean,
  mass: (car: Car) => number, health: (car: Car) => number, lab: () => void,
) {
  const a = stats(car), b = stats(trial)
  const metrics = matrix([
    ['Potencia · CV', a.hp, b.hp],
    ['Par · Nm', a.nm, b.nm],
    ['Peso/pot. · kg/CV', a.kg / a.hp, b.kg / b.hp, 2, true],
    ['Peso motor · kg', mass(car), mass(trial), 0, true],
    ['Cilindrada · cc', a.cc, b.cc],
    ['Corte · rpm', a.limit, b.limit],
    ['Presión · bar', a.boost, b.boost, 2],
    ['Fiabilidad · %', health(car), health(trial)],
    ['Preparación · CV', prep(car), prep(trial)],
  ]) + '<p>Preparación con admisión, escape y ECU de nivel 3. La fiabilidad refleja el estado del componente del motor más gastado.</p>'
  const dv = b.hp - a.hp, dm = mass(trial) - mass(car)
  const notes = '<p>' + (dv > 0 ? 'Ganas ' + dv + ' CV.' : dv < 0 ? 'Pierdes ' + -dv + ' CV.' : 'Misma potencia.') +
    ' ' + (dm > 0 ? 'El motor pesa ' + dm + ' kg más.' : dm < 0 ? 'El motor pesa ' + -dm + ' kg menos.' : 'Mismo peso de motor.') +
    (b.risk > a.risk ? ' Mayor riesgo de avería.' : b.risk < a.risk ? ' Menor riesgo de avería.' : '') + '</p>'
  const fit = plan
    ? '<h3>' + plan.difficulty + ' · ' + a.name + '</h3>' + notes +
      plan.items.map((item) => '<div class="swap-line">' + item + '</div>').join('') +
      '<p>El ' + a.engine + ' pasa al almacén con todos sus componentes y su desgaste.</p>'
    : '<h3>Incompatible con ' + a.name + '</h3><p>Solo para el almacén. Las cifras del motor propuesto se simulan sobre ' + b.name + '.</p>'
  const labels = ['Motor', 'Pista', 'Curvas', 'Montaje']
  const sheets = [metrics, '', '', fit + (garage.length ? '<p>Compatible en tu garaje con ' + garage.join(', ') + '.</p>' : '')]
  let chart: ReturnType<typeof curvePanel> | undefined
  function show(i: number) {
    const root = document.querySelector<HTMLElement>('.swap-bench')
    if (!root) return
    root.querySelectorAll('.swap-views button').forEach((el,k) => {
      el.classList.toggle('selected', k === i)
      el.setAttribute('aria-pressed', String(k === i))
    })
    if (i === 1 && !sheets[1]) sheets[1] = performanceTable(car, trial)
    if (i === 2) {
      chart ??= curvePanel(a,b)
      sheets[2] = chart.html
    }
    const body = root.querySelector<HTMLElement>('.swap-scroll')!
    body.classList.toggle('show-curves', i === 2)
    body.innerHTML = sheets[i]
    if (i === 2) chart!.attach(body)
    body.scrollTop = 0
  }
  return '<section class="swap-bench"><div class="swap-views">' +
    labels.map((label,i) => btn(label, () => show(i), i ? '' : 'selected', 'aria-pressed="' + !i + '"')).join('') +
    btn('Análisis' + icon('arrow',18), lab) + '</div><div class="swap-caption">' + a.engine + ' → ' + b.engine +
    (plan ? ' · ' + plan.difficulty : ' · Incompatible · Prueba en ' + b.name) + '</div>' +
    (used ? '<div class="swap-warning">Cigüeñal al 72 % de desgaste</div>' : '') +
    '<div class="swap-scroll">' + metrics + '</div></section>'
}
