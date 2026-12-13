import { cars, stats, baseTune, parts, swaps, swapCost } from './physics'
import type { Car, Look } from './types'
export const paint = [
  '#ed2835',
  '#527ccb',
  '#efeddb',
  '#fccc45',
  '#ec571d',
  '#247adc',
  '#2bbeb3',
  '#bf61e3',
  '#18192a',
  '#fe659e',
]
export function createCar(id: string): Car {
  const look: Look = {
    color: paint[cars.findIndex((m) => m.id === id) % 10],
    rims: 0,
    wing: 0,
    kit: 0,
    tint: 0,
    decal: 0,
    hood: 0,
    lights: 0,
    finish: 0,
    radius: 0,
    exhaust: 0,
    cage: 0,
    mirrors: 0,
    plate: 'BI 0096',
    spacers: 0,
    rimWidth: 0,
    bumper: 0,
    fender: 0,
    tail: 0,
    skirts: 0,
  }
  return { id, look, tune: baseTune(id, ''), parts: {}, damage: 0, fuel: 100, swap: '' }
}
function start() {
  return {
    version: 1,
    money: 3250,
    rep: 0,
    active: 'e30',
    owned: [createCar('e30')],
    mission: 0,
    route: 0,
    wins: 0,
    races: 0,
    space: 3,
    records: {} as Record<string, number>,
    fx: 0.65,
    music: 0.14,
    muted: false,
    auto: true,
    particles: true,
    keys: {} as Record<string, string>,
  }
}
type Profile = ReturnType<typeof start>
const key = 'redline96.urdibai.1'
let lastGood = ''
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
export const ranges: Record<string, [string, number, number, number, string]> = {
  boost: ['Presión del turbo', 0, 2.5, 0.05, 'bar'],
  limit: ['Corte de encendido', 5000, 9500, 50, 'rpm'],
  launch: ['Salida', 1800, 7000, 100, 'rpm'],
  final: ['Grupo final', 2.2, 5, 0.01, ''],
  pressure: ['Neumáticos', 1.4, 3, 0.05, 'bar'],
  height: ['Altura', -50, 20, 1, 'mm'],
  stiffness: ['Dureza', 0, 100, 1, '%'],
  camber: ['Caída', -5, 0, 0.1, '°'],
  bias: ['Freno delantero', 40, 80, 1, '%'],
  diff: ['Bloqueo diferencial', 0, 100, 1, '%'],
  nitro: ['Caudal de nitro', 0, 100, 1, '%'],
  nitroRpm: ['Activación de nitro', 1800, 8500, 100, 'rpm'],
}
export function parse(txt: string): Profile {
  const p = JSON.parse(txt),
    ok = (v: unknown, min = 0, max = 1e10) =>
      typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max
  function check(v: unknown) {
    if (!v) throw Error('Partida incompatible o dañada')
  }
  check(
    p.version === 1 &&
      ok(p.money) &&
      ok(p.rep) &&
      ok(p.mission, 0, 5) &&
      Number.isInteger(p.mission) &&
      ok(p.route, 0, 2) &&
      ok(p.space, 1, 50) &&
      ok(p.wins) &&
      ok(p.races) &&
      ok(p.fx, 0, 1) &&
      ok(p.music, 0, 1),
  )
  check(typeof p.auto === 'boolean' && typeof p.muted === 'boolean' && typeof p.particles === 'boolean')
  check(
    Array.isArray(p.owned) &&
      p.owned.some((c: Car) => c.id === p.active) &&
      p.owned.length <= 43 &&
      p.records &&
      Object.values(p.records).every((n) => ok(n)),
  )
  check(
    p.keys &&
      Object.entries(p.keys).every(([k, v]) => /^\w+$/.test(k) && typeof v === 'string' && /^\w+$/.test(v)),
  )
  for (const c of p.owned as Car[]) {
    check(
      cars.some((m) => m.id === c.id) &&
        ok(c.damage, 0, 100) &&
        ok(c.fuel, 0, 100) &&
        (c.swap === '' || (swaps.some((m) => m.id === c.swap) && isFinite(swapCost(c, c.swap)))),
    )
    c.look = { ...createCar(c.id).look, ...c.look }
    check(
      typeof c.look.plate === 'string' &&
        /^#[a-f0-9]{6}$/i.test(c.look.color) &&
        /^[A-Z0-9 -]{0,9}$/.test(c.look.plate),
    )
    for (const k of Object.keys(createCar(c.id).look))
      if (!['color', 'plate'].includes(k)) check([0, 1, 2].includes(c.look[k as keyof Look] as number))
    check(
      c.tune.gears.length === baseTune(c.id, c.swap).gears.length && c.tune.gears.every((n) => ok(n, 0.2, 6)),
    )
    for (const k of Object.keys(ranges)) {
      const [, a, b] = ranges[k]
      check(ok((c.tune as any)[k], a, b))
    }
    check(
      Object.entries(c.parts).every(
        ([k, v]) => parts.some((m) => m.id === k) && Number.isInteger(v) && ok(v, 0, 3),
      ),
    )
    check(
      !c.used ||
        Object.entries(c.used).every(
          ([k, v]) => parts.some((m) => m.id === k) && c.parts[k] === 1 && ok(v, 0, 65),
        ),
    )
    check(ok(stats(c).hp))
  }
  return p
}
export let warning = ''
function read() {
  for (const id of [key, key + '.bak'])
    try {
      const txt = localStorage.getItem(id)
      if (txt) {
        const copy = parse(txt)
        lastGood = txt
        return copy
      }
    } catch {
      warning = 'No se pudo leer el guardado. Comprueba tu copia.'
    }
  return start()
}
export let p = read()
export const current = () => p.owned.find((c) => c.id === p.active)!
export function save() {
  try {
    const t = JSON.stringify(p)
    if (t === lastGood) return
    localStorage.setItem(key + '.bak', lastGood || t)
    localStorage.setItem(key, t)
    lastGood = t
  } catch {
    notice('No hay espacio para guardar. Exporta la partida.')
  }
}
export function restore(next: Profile) {
  p = next
  save()
}
export const euro = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €'
let timer = 0
export function notice(s: string) {
  const t = document.querySelector<HTMLElement>('#toast')!
  t.textContent = s
  t.className = 'on'
  clearTimeout(timer)
  timer = window.setTimeout(() => (t.className = ''), 2800)
}
