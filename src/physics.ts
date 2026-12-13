import type { Car, Model, Part, Stats, Tune } from './types'
import models from './cars.json'
import upgrades from './parts.json'

type Spec = (typeof models)[number]
export const cars: Model[] = models
export const parts: Part[] = upgrades
const chassis = (id: string) => models.find((x) => x.id === id) ?? models[0]
const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x))
const us = 'https://www.ultimatespecs.com/car-specs/'

// Datos de motor del donante. Transmisión, tracción y carrocería son del receptor.
function donor(id: string, name: string, model: string, price: number, custom: Partial<Spec> = {}): Spec {
  return { ...chassis(model), id, name, price, ...custom }
}
export const swaps = [
  donor('m43', 'BMW M43', 'compact', 700),
  donor('m50', 'BMW M50', '325i', 1900),
  donor('m52', 'BMW M52', '328i', 2500),
  donor('m54', 'BMW M54', '330i', 3200),
  donor('s50', 'BMW S50', 'm3e36', 5500),
  donor('s54', 'BMW S54', 'm3e46', 7700),
  donor('n54', 'BMW N54', '330i', 6900, {
    engine: 'N54B30',
    hp: 306,
    nm: 400,
    powerRpm: 5800,
    torqueRpm: 2200,
    bar: 0.6,
    limit: 7000,
    source: us + 'BMW/5050/BMW-E92-3-Series-Coupe-335i.html',
  }),
  donor('c20xe', 'Opel C20XE', 'astraf', 1500),
  donor('c20let', 'Opel C20LET', 'calibra', 3000),
  donor('vr6', 'VW VR6', 'golf3', 1800),
  donor('18t', 'VW 1.8T', 'ibiza', 1500),
  donor('k20', 'Honda K20', 'civic', 2800, {
    engine: 'K20A2',
    cc: 1998,
    hp: 200,
    nm: 196,
    powerRpm: 7400,
    torqueRpm: 5900,
    source: us + 'Honda/7906/Honda-Civic-VII-3d-20i-Type-R.html',
  }),
  donor('k24', 'Honda K24', 'civic', 2600, {
    engine: 'K24A3',
    cc: 2354,
    hp: 190,
    nm: 223,
    powerRpm: 6800,
    torqueRpm: 4500,
    limit: 7100,
    source: us + 'Honda/854/Honda-Accord-7-24.html',
  }),
  donor('1jz', 'Toyota 1JZ', 'supra', 5500, {
    engine: '1JZ-GTE',
    cc: 2491,
    hp: 280,
    nm: 363,
    powerRpm: 6200,
    torqueRpm: 4800,
    limit: 7200,
    source: 'https://en.wikipedia.org/wiki/Toyota_JZ_engine#1JZ-GTE',
  }),
  donor('2jz', 'Toyota 2JZ', 'supra', 8000),
  donor('rb26', 'Nissan RB26', 'r34', 7900),
  donor('sr20', 'Nissan SR20DET', 's14', 3900),
  donor('ls1', 'V8 LS1', 'm5', 8500, {
    engine: 'LS1',
    cc: 5666,
    hp: 355,
    nm: 509,
    powerRpm: 5600,
    torqueRpm: 4400,
    limit: 6200,
    source: us + 'Chevrolet/21800/Chevrolet-Corvette-C5-57-V8.html',
  }),
]
const motor = (id: string, swap: string) => swaps.find((x) => x.id === swap) ?? chassis(id)
const transverse = (m: Model) => m.drive === 'FWD' || ['calibra', 'golf4', 'evo', 's3'].includes(m.id)
const transverseSwaps = new Set(['c20xe', 'c20let', 'vr6', '18t', 'k20', 'k24'])
const sameMake = (body: Model, d: Model) => body.name.startsWith(d.name.split(' ')[0])
export function swapCost(car: Car, id: string): number {
  if (!id) return car.swap ? 450 : 0
  const body = chassis(car.id),
    d = swaps.find((x) => x.id === id)
  if (!d || d.engine === body.engine) return Infinity
  if (transverse(body) !== transverseSwaps.has(id)) return Infinity
  if (body.kg < 950 && (d.sound === 'v6' || d.sound === 'v8')) return Infinity
  const install = sameMake(body, d) ? 300 : body.country === d.country ? 850 : 1650
  return d.price + install + (body.drive === 'AWD' ? 550 : 0)
}
export function baseTune(id: string, swap = ''): Tune {
  const b = chassis(id),
    m = motor(id, swap)
  return {
    boost: 0,
    limit: m.limit,
    launch: Math.round((m.limit * 0.55) / 100) * 100,
    gears: b.gears.slice(),
    final: b.final,
    pressure: 2.2,
    height: 0,
    stiffness: 50,
    camber: 0,
    bias: 60,
    diff: 40,
    nitro: 100,
    nitroRpm: 3500,
  }
}

// 1 CV = 735.5 W. La interpolación entre picos es de potencia, con pendiente
// continua al alcanzar potencia máxima. Bajo el pico de par se interpola el par.
const rpmPerCV = (735.49875 * 30) / Math.PI
type Curve = { peakHp: number; peakNm: number; t: number; p: number; spool: number }
type Prepared = Stats & Curve
export function boostAt(s: Stats, rpm: number) {
  return s.boost * clamp((rpm - 900) / ((s as Prepared).spool - 900), 0, 1)
}
export function torque(s: Stats, rpm: number, boost?: number): number {
  if (rpm <= 0) return 0
  const { t, p, peakHp, peakNm } = s as Prepared
  let value: number
  if (rpm <= t) {
    value = peakNm * (1 - 0.65 * (1 - rpm / t) ** 2)
  } else if (rpm < p) {
    const x = (rpm - t) / (p - t)
    const target = peakHp * rpmPerCV
    const rise = target - peakNm * t
    const slope = Math.min(peakNm * (p - t), 3 * rise)
    const output = peakNm * t + rise * x * x * (3 - 2 * x) + slope * x * (1 - x) ** 2
    value = Math.min(peakNm, output / rpm)
  } else {
    value = ((peakHp * rpmPerCV) / rpm) * Math.max(0.35, 1 - 3.8 * ((rpm - p) / p) ** 2)
  }
  if (s.boost) value *= (1 + (boost ?? boostAt(s, rpm)) * 0.78) / (1 + s.boost * 0.78)
  return value
}
export function power(s: Stats, rpm: number) {
  return (torque(s, rpm) * rpm) / rpmPerCV
}
function engineMass(m: Spec) {
  const block = m.sound === 'i6' ? 105 : m.sound === 'v8' ? 95 : m.sound === 'v6' ? 90 : 62
  return block + (21 * m.cc) / 1000 + 26 * m.bar
}

export function stats(car: Car) {
  const b = chassis(car.id),
    m = motor(car.id, car.swap),
    u = car.tune
  const l = (id: string) => clamp((car.parts[id] ?? 0) - (car.used?.[id] ?? 0) / 100, 0, 3)
  const turbo = l('turbo'),
    twin = l('twin'),
    blower = l('supercharger')
  const kit = 0.47 * turbo + 0.52 * twin + 0.37 * blower
  const auto = m.bar + kit
  const boost = auto ? clamp(u.boost || auto, 0, Math.min(2.5, auto + 0.25 + 0.2 * l('wastegate'))) : 0
  const intercooler = boost * 0.034 * l('intercooler')
  const air =
    1 +
    0.029 * l('intake') +
    0.012 * l('filter') +
    0.036 * l('headers') +
    0.04 * l('exhaust') +
    0.053 * l('head') +
    0.046 * l('ecu')
  const requested = ((1 + 0.78 * boost) / (1 + 0.78 * m.bar)) * (air + intercooler) * (1 - 0.018 * blower)
  const fuel =
    1.27 +
    0.11 * l('injectors') +
    0.09 * l('pump') +
    0.18 * Math.min(l('injectors'), l('pump')) +
    0.05 * l('ecu')
  const strength = 1.32 + 0.17 * l('block') + 0.12 * l('rods') + 0.14 * l('pistons') + 0.1 * l('crank')
  const lean = Math.max(0, requested - fuel),
    stress = Math.max(0, requested - strength)
  const safeRpm = m.limit + 150 * l('head') + 160 * l('crank') + 130 * l('rods') + 100 * l('ecu')
  const risk = clamp(
    0.65 * lean +
      0.58 * stress +
      Math.max(0, u.limit - safeRpm) / 2100 +
      Math.max(0, boost - auto - 0.08 * l('wastegate')) * 0.55,
    0,
    1,
  )
  const gain = (requested - 0.83 * lean) * (1 - car.damage * 0.0045) * (1 - 0.065 * risk)
  const cam = l('cams')
  const peakHp = m.hp * gain * (1 + 0.044 * cam)
  const peakNm = m.nm * gain * (1 + 0.018 * cam + 0.012 * l('block'))
  // El par máximo nunca puede requerir más potencia que el propio pico.
  const cross = (peakHp * rpmPerCV) / peakNm
  const p = Math.max(m.powerRpm + 180 * cam, cross + 10)
  const t = Math.min(m.torqueRpm + 180 * cam, cross - 10)
  const shift = Math.max(0.086, 0.355 - 0.047 * l('gearbox') - 0.022 * l('clutch') - 0.023 * l('flywheel'))
  const grip =
    b.grip *
    (1 +
      0.115 * l('tires') +
      0.037 * l('diff') +
      0.027 * l('suspension') +
      (u.diff - 40) * 0.0008 -
      0.034 * ((u.pressure - 1.85) ** 2 - 0.35 ** 2) -
      0.009 * Math.abs(u.camber) -
      0.000025 * (u.stiffness - 50) ** 2 -
      0.00065 * u.height)
  const kg = Math.round(
    b.kg * (1 - 0.048 * l('weight')) +
      engineMass(m) -
      engineMass(b) +
      (car.swap && !sameMake(b, m) ? 12 : 0) +
      10 * turbo +
      14 * twin +
      11 * blower -
      2 * l('flywheel'),
  )
  const s: Prepared = {
    ...b,
    kg,
    boost,
    risk,
    shift,
    grip,
    p,
    t,
    spool: clamp(
      Math.min(m.torqueRpm, 3100) + 240 * turbo - 130 * twin - 660 * blower - 100 * l('blowoff'),
      1200,
      t,
    ),
    peakHp,
    peakNm,
    engine: m.engine,
    sound: m.sound,
    cc: m.cc,
    gears: u.gears,
    final: u.final,
    limit: u.limit,
    loss:
      (b.drive === 'AWD' ? 0.2 : b.drive === 'RWD' ? 0.15 : 0.12) - 0.012 * l('gearbox') - 0.004 * l('diff'),
    nitro: (40 * l('nitro') * u.nitro) / 100,
    cd: b.cd + u.height * 0.00022,
  }
  s.hp = Math.round(power(s, Math.min(p, u.limit)))
  s.nm = Math.round(torque(s, Math.min(t, u.limit)))
  return { ...s, fuelReserve:(fuel-requested)*100, strengthReserve:(strength-requested)*100, safeRpm, boostCeiling:Math.min(2.5,auto+.25+.2*l("wastegate")) }
}

export function category(s: Stats) {
  const ratio = ((s.hp + s.nitro) * 1000) / s.kg
  return ratio < 110 ? 'D' : ratio < 150 ? 'C' : ratio < 200 ? 'B' : ratio < 300 ? 'A' : 'S'
}
