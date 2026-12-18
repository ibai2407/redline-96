import { stats } from './physics'
import type { Car, Result } from './types'

// Códigos propios del juego. El presupuesto incluye sustitución y mano de obra.
const service: Record<string, [name: string, code: string, symptom: string, cost: number]> = {
  clutch: ['Embrague', 'R01', 'Patina al transmitir el par', 520],
  turbo: ['Turbo', 'R02', 'Presión baja y carga tardía', 860],
  pistons: ['Pistones', 'R03', 'Compresión baja y pérdida de potencia', 1120],
  rods: ['Bielas', 'R04', 'Vibración y menor margen de par', 910],
  radiator: ['Radiador', 'R05', 'Refrigeración insuficiente', 320],
  oil: ['Lubricación', 'R06', 'Fricción y calentamiento', 240],
  injectors: ['Inyectores', 'R07', 'Caudal de combustible irregular', 440],
  gearbox: ['Caja de cambios', 'R08', 'Cambios lentos y pérdidas de transmisión', 920],
  diff: ['Diferencial', 'R09', 'Menor tracción al acelerar', 530],
  tires: ['Neumáticos', 'R10', 'Deslizamiento por goma gastada', 350],
  brakes: ['Frenos', 'R11', 'Pérdida de frenada en carretera', 310],
  cams: ['Árboles de levas', 'R12', 'Menor llenado del cilindro', 510],
  pump: ['Bomba de combustible', 'R13', 'Caída de caudal en alta', 290],
  crank: ['Cigüeñal', 'R14', 'Régimen seguro reducido', 880],
  gasket: ['Junta de culata', 'R15', 'Fuga de compresión y mezcla refrigerante', 640],
  timing: ['Distribución', 'R16', 'Desfase de calado y riesgo mecánico', 580],
  head: ['Culata y válvulas', 'R17', 'Pérdida de estanqueidad y flujo de válvulas', 790],
  block: ['Bloque motor', 'R18', 'Holgura estructural y menor resistencia', 960],
}
export const componentIds = Object.keys(service)
export const engineParts = [
  'turbo',
  'pistons',
  'rods',
  'radiator',
  'oil',
  'injectors',
  'cams',
  'pump',
  'crank',
  'gasket',
  'timing',
  'head',
  'block',
]

export function diagnosis(car: Car) {
  const s = stats(car)
  return componentIds
    .filter(
      (id) =>
        !(id === 'turbo' && s.boost === 0) &&
        !(s.sound === 'rotary' && ['rods', 'pistons', 'cams', 'timing'].includes(id)),
    )
    .map((id) => {
      const [name, code, fault, price] = service[id]
      const wear = Math.min(100, Math.max(0, car.wear?.[id] || 0))
      const cost = wear === 0 ? 0 : Math.ceil(price * (wear / 100) * (1 + 0.1 * (car.parts[id] || 0)))
      const symptom =
        wear >= 85
          ? 'Crítico · ' + fault
          : wear >= 60
            ? fault
            : wear >= 35
              ? 'Revisión recomendada'
              : 'En servicio'
      return { id, name, code, wear, cost, symptom }
    })
    .sort((a, b) => b.wear - a.wear)
}
export function repair(car: Car, id: string) {
  if (car.wear && componentIds.includes(id)) delete car.wear[id]
}

// Fuel units are percent of the game's tank, not real litres. No rounding here,
// so short routes and previews use the same load and distance accumulator.
export function fuelUse(car: Car, meters: number, load = 1) {
  const s = stats(car)
  const factor = Math.min(1, Math.max(0, load))
  const mixture = (car.tune.mixture ?? 100) / 100
  const demand = (0.42 + s.cc / 4800 + s.hp / 1050) * (0.36 + 0.64 * factor) * (1 + s.boost * 0.22 * factor)
  return (
    (Math.max(0, meters) / 235) *
    demand *
    mixture *
    (s.diesel ? 0.78 : 1) *
    (1 + (car.wear?.injectors || 0) * 0.001)
  )
}

export function wearAfterRace(car: Car, result: Result, meters = 402.336) {
  if (result.falseStart || !result.time) return
  const s = stats(car)
  const wear = (car.wear ??= {})
  const load = Math.max(0.2, Math.min(4, meters / 402.336))
  const speed = Math.max(0, result.top / 150)
  const temp = Math.max(0, (result.peakHeat ?? 90) - 105) / 10
  const over = Math.max(result.overrevs || 0, 0)
  const wheel = Math.max(0, result.wheelspin || 0)
  const shifts = result.shifts ?? Math.max(1, Math.round(speed * 3))
  const strain = Math.max(0, -s.strengthReserve / 100)
  const lean = Math.max(0, -s.fuelReserve / 100)
  const heat = temp + Math.min(result.damage * 0.12, 2)
  const add = (id: string, amount: number) => {
    const reinforcement = 1 + 0.22 * (car.parts[id] || 0)
    wear[id] = Math.min(100, (wear[id] || 0) + amount / reinforcement)
  }
  add('clutch', 1 + wheel * 0.65 + shifts * 0.2 + Math.max(0, (car.tune.launch / s.limit - 0.55) * 6))
  if (s.boost > 0) add('turbo', load * (0.35 + s.boost * 0.8) + heat * 1.1 + 2 * s.risk)
  if (s.sound !== 'rotary') {
    add('pistons', load * (0.2 + lean * 3) + over * 1.5 + heat + 3 * s.risk)
    add('rods', load * (0.18 + strain * 4) + over * 2.7 + 3 * s.risk)
    add('cams', load * 0.12 + over * 0.9 + heat * 0.2)
  }
  add('radiator', load * (0.27 + s.boost * 0.35) + heat * 1.4)
  add('oil', load * (0.55 + s.boost * 0.48) + over * 0.9 + heat * 2.2)
  add('injectors', load * (0.27 + lean * 4) + s.risk)
  add('gearbox', shifts * (0.23 + s.nm / 4300) + over)
  add('diff', load * 0.27 + wheel * 0.6 + s.nm / 1600)
  add('tires', load * 0.5 + wheel * 1.45 + Math.abs(car.tune.toe ?? 0) * load)
  add('brakes', 0.44 * speed ** 2)
  add('pump', load * (0.2 + lean * 3) + s.risk)
  add('crank', load * 0.15 + over * 2.8 + heat * 0.3)
  add('gasket', load * (0.14 + s.boost * 0.45 + lean * 2.5) + heat * 1.6 + 2 * s.risk)
  if (s.sound !== 'rotary') add('timing', load * 0.16 + over * 2.2 + 0.8 * s.risk)
  add('head', load * (0.14 + lean * 2) + over * 1.9 + heat * 0.8 + s.risk)
  add('block', load * (0.1 + strain * 3.2) + heat * 0.6 + 2.2 * s.risk)
}
