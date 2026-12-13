// Cada familia de tres piezas comparte un criterio de medida. Los diámetros,
// materiales y nombres son referencias del catálogo ficticio de Urdibai.
type Selection = [names: [string, string, string], describe: (level: number) => string]
const fix = (value: number) => Number(value.toFixed(2)).toString().replace('.', ',')
const specs: Record<string, Selection> = {
  intake: [
    ['Caja aislada', 'Conducto largo', 'Plenum alto flujo'],
    (l) => 'Llenado +' + fix(l * 2.9) + ' % · exige caudal',
  ],
  filter: [['Panel de algodón', 'Cono seco', 'Doble cono'], (l) => 'Paso de aire +' + fix(l * 1.2) + ' %'],
  headers: [
    ['Acero tubular', 'Longitudes iguales', 'Colector de pulso'],
    (l) => 'Caudal +' + fix(l * 3.6) + ' %',
  ],
  exhaust: [
    ['Acero 55', 'Inox 63', 'Titanio 76'],
    (l) => 'Caudal +' + 4 * l + ' % · −' + fix(l * 1.6) + ' kg',
  ],
  ecu: [
    ['Mapa calle', 'Mapa rápido', 'Centralita abierta'],
    (l) => 'Límite seguro +' + l * 100 + ' rpm · más demanda',
  ],
  cams: [['Perfil 256°', 'Perfil 272°', 'Perfil 288°'], (l) => 'Pico +' + 180 * l + ' rpm · cede bajos'],
  head: [
    ['Conductos pulidos', 'Válvulas grandes', 'Doble muelle'],
    (l) => 'Llenado +' + fix(l * 5.3) + ' % · margen +' + l * 150 + ' rpm',
  ],
  block: [
    ['Camisas', 'Bancada rígida', 'Bloque cerrado'],
    (l) => 'Resistencia +' + 17 * l + ' pts · +' + fix(l * 1.2) + ' kg',
  ],
  pistons: [['Reforzados', 'Forjados 4032', 'Forjados 2618'], (l) => 'Margen interno +' + 14 * l + ' puntos'],
  rods: [
    ['Sección I', 'Sección H', 'Acero 4340'],
    (l) => 'Resistencia +' + 12 * l + ' pts · +' + 130 * l + ' rpm',
  ],
  crank: [
    ['Equilibrado', 'Nitrurado', 'Acero forjado'],
    (l) => 'Resistencia +' + 10 * l + ' pts · +' + 160 * l + ' rpm',
  ],
  injectors: [
    ['Caudal medio', 'Alto caudal', 'Caudal de carrera'],
    (l) => 'Caudal +' + 11 * l + ' pts · mejora con bomba',
  ],
  pump: [
    ['Rotor simple', 'Rotor doble', 'Bomba externa'],
    (l) => 'Flujo +' + 9 * l + ' pts · apoya inyectores',
  ],
  turbo: [
    ['TD 42', 'TD 52', 'TD 64'],
    (l) => '+' + fix(l * 0.47) + ' bar nominales · +' + 10 * l + ' kg · más retraso',
  ],
  twin: [
    ['Doble 34', 'Doble 40', 'Doble 46'],
    (l) => '+' + fix(l * 0.52) + ' bar nominales · +' + 14 * l + ' kg',
  ],
  supercharger: [
    ['Volumétrico S', 'Volumétrico M', 'Volumétrico L'],
    (l) => '+' + fix(l * 0.37) + ' bar · +' + 11 * l + ' kg · consume potencia',
  ],
  wastegate: [
    ['Actuador', 'Válvula externa', 'Control dual'],
    (l) => 'Margen de presión +' + fix(l * 0.2) + ' bar hasta el tope',
  ],
  blowoff: [['Retorno', 'Doble puerto', 'Pistón rápido'], (l) => 'Carga hasta ' + l * 100 + ' rpm antes'],
  intercooler: [['Núcleo 45', 'Núcleo 60', 'Núcleo 75'], (l) => 'Reduce calor de carga · +' + 3 * l + ' kg'],
  radiator: [
    ['Aluminio', 'Doble núcleo', 'Triple núcleo'],
    (l) => 'Mejor disipación · +' + fix(l * 1.5) + ' kg',
  ],
  oil: [
    ['Placa 10 filas', 'Placa 16 filas', 'Placa 25 filas'],
    (l) => 'Protección térmica · +' + fix(l * 1.5) + ' kg',
  ],
  clutch: [
    ['Orgánico', 'Cerámico', 'Bidisco'],
    (l) => 'Hasta −' + 22 * l + ' ms por cambio · menos desgaste',
  ],
  flywheel: [
    ['Aligerado', 'Acero ligero', 'Monomasa'],
    (l) => '−' + 2 * l + ' kg · respuesta +' + 12 * l + ' %',
  ],
  gearbox: [
    ['Recorrido corto', 'Sincronizada', 'Secuencial'],
    (l) => 'Hasta −' + 47 * l + ' ms · pérdidas −' + fix(1.2 * l) + ' pts',
  ],
  diff: [['Helicoidal', 'Discos', 'Discos ajustables'], (l) => 'Agarre +' + fix(3.7 * l) + ' % base'],
  tires: [['Deportivos', 'Semislick', 'Slick'], (l) => 'Agarre +' + fix(l * 11.5) + ' % base'],
  suspension: [['Muelles sport', 'Roscada', 'Monotubo'], (l) => 'Agarre +' + fix(l * 2.7) + ' % base'],
  brakes: [
    ['Disco rayado', 'Cuatro pistones', 'Seis pistones'],
    (l) => 'Frenada +' + 12 * l + ' % · +' + fix(1.7 * l) + ' kg',
  ],
  weight: [
    ['Interior ligero', 'Paneles ligeros', 'Carrocería aligerada'],
    (l) => '−' + fix(l * 4.8) + ' % del peso de serie',
  ],
  nitro: [['Chorro 40', 'Chorro 80', 'Chorro 120'], (l) => 'Hasta +' + 40 * l + ' CV durante la descarga'],
}
export function partLabel(id: string, level: number) {
  return level > 0 ? (specs[id]?.[0]?.[Math.min(level, 3) - 1] ?? 'Recambio') : 'De serie'
}
export function partInfo(id: string, level: number) {
  return level > 0 ? (specs[id]?.[1]?.(Math.min(level, 3)) ?? '') : 'Regresa al montaje de fábrica'
}
