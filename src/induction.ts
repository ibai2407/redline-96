import type { Car } from './types'

// El 1JZ-GTE del catálogo es el de 363 Nm a 4800 rpm con dos CT12A.
// Los kits sustituyen la configuración de fábrica, incluido el G40 del Polo.
const twinTurbo = new Set([
  '1JZ-GTE', '2JZ-GTE', 'RB26DETT', 'N54B30', 'ASJ', '13B-REW', 'VG30DETT', 'C36GET',
])
export function inductionType(motor: Car, spec: { engine: string, boost: number }) {
  if (motor.parts.twin) return 'Biturbo'
  if (motor.parts.turbo) return 'Turbo'
  if (motor.parts.supercharger) return 'Compresor'
  if (spec.engine === 'PY') return 'G-Lader'
  if (twinTurbo.has(spec.engine)) return 'Biturbo'
  return spec.boost > 0 ? 'Turbo' : 'Atmosférico'
}
