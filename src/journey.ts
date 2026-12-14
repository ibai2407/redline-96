import { orders, contacts, titles } from './chapters'
import { p, current, createCar, save, notice, euro } from './state'
import { stats } from './physics'
import { btn, hot, panel, face, tabs, field } from './ui'
import { sfx } from './audio'
import { drawCar } from './sprite'
import type { Car, Result } from './types'
import type { Event } from './career'
import './journey.css'
import './guide.css'
import { clientBay, tickets } from './clients'
import { icon } from './icons'
import { guideInline, guideSeen } from './guide'

let phone = 0
export function openJournal(tab: number) { phone = Math.max(0,Math.min(4,Math.floor(tab))) }
export function journalGuide() { return ['story','jobs','messages','team','business'][phone] }
let jobFilter: 'all' | 'open' | 'ready' | 'paid' | 'locked' = 'all'
let jobPage = 0
const jobPageSize = 12
export const stage = () => Math.min(orders.length, Math.max(0, Math.floor(p.journey?.stage || 0)))
export const ongoing = () => p.mission === 5 && !!p.journey?.begin
export const activeOrder = () => (ongoing() ? orders[stage()] : undefined)
export const chapterNr = () => Math.min(10, 2 + Math.floor(stage() / 5))
const trust = (i: number) => p.journey['bond' + i] || 0
const adjust = (i: number, v: number) => (p.journey['bond' + i] = trust(i) + v)
const done = (id: number) => p.journey['job' + id]
const stageTitle = () => titles[chapterNr() - 2]
export function enterJourney() {
  p.journey.begin = 1
  adjust(2, p.route === 1 ? 1 : 2)
  save()
  phone = 0
}
function grant(id: string) {
  let car = p.owned.find((c) => c.id === id)
  if (!car) {
    if (p.owned.length >= 50) return false
    car = createCar(id)
    car.damage = id === 'compact' ? 79 : 54
    car.wear = { clutch: 40, radiator: 56, brakes: 41 }
    p.owned.push(car)
    p.space = Math.max(p.space, p.owned.length)
  }
  p.active = car.id
  p.slot = p.owned.indexOf(car)
  return true
}

function complete(pick?: number) {
  const o = activeOrder()
  if (!o) return
  if (o.rewardCar && !grant(o.rewardCar)) {
    notice('Necesitas una plaza libre. Vende un coche.')
    return
  }
  let amount = o.pay
  if (o.options) {
    if (pick === undefined) return
    const path = o.options[pick]
    if (p.money + (path.bonus || 0) < 0) {
      notice('Reúne ' + euro(-(path.bonus || 0)) + ' para conservar el local')
      return
    }
    p.journey['pick' + stage()] = pick + 1
    path.trust.forEach((v, i) => adjust(i, v))
    amount += path.bonus || 0
  } else adjust(o.from, 1)
  const rep = stage() % 5 === 4 ? 90 : 25
  p.journey.stage = stage() + 1
  p.rep += rep
  p.money += amount
  p.journey.handoff = 0
  save()
  if (!o.race) sfx('buy')
  notice(
    (stage() === 15 ? 'Costa de Lur abierta · ' : '') +
      (amount ? euro(amount) + ' · ' : '') +
      '+' +
      rep +
      ' REP',
  )
}
export const destination = () => activeOrder()?.destination
export function recordVisit(id: string, value: number) {
  const o = activeOrder()
  if (!o || o.destination !== id) return false
  if (id === 'light' && value < 19 * 60 && value > 6 * 60) {
    notice('La farera sigue de guardia hasta las 19:00')
    return false
  }
  if (o.threshold && (id === 'drift' ? value < o.threshold : value > o.threshold)) return false
  p.journey.handoff = stage() + 1
  save()
  return true
}
function challenger() {
  const o = activeOrder()!.race!
  const rival = createCar(o.id)
  rival.parts = { ...o.parts }
  rival.look.decal = 2
  rival.look.rims = 1
  rival.look.kit = 1
  return rival
}
export function eventForOrder(): Event {
  const race = activeOrder()!.race!
  return {
    rival: challenger(),
    meters: race.meters,
    rolling: !!race.roll,
    rain: !!race.rain,
    night: !!race.night,
  }
}
export function finishOrder(r: Result) {
  const o = activeOrder()!
  const passed = !r.falseStart && r.time > 0 && (o.race!.pass ? o.race!.pass(r) : r.won)
  const result = {
    passed,
    pay: passed ? o.pay : 0,
    rep: passed ? (stage() % 5 === 4 ? 90 : 25) : 0,
    goal: o.goal,
    title: o.title,
  }
  if (passed) {
    p.journey.podium = (p.journey.podium || 0) + (r.won ? 1 : 0)
    complete()
  } else p.journey.retries = (p.journey.retries || 0) + 1
  return result
}

// Optional jobs are independently authored. They only pay once, even after a reload.
type Contract = [number, number, string, string, number, (c: Car) => boolean]
export const jobs: Contract[] = [
  [
    2,
    0,
    'El primer sueldo',
    'Presenta un coche de menos de 1.000 kg y al menos 125 CV.',
    800,
    (c) => stats(c).kg < 1000 && stats(c).hp >= 125,
  ],
  [
    2,
    1,
    'La firma de Unai',
    'Monta una jaula roja y el vinilo diagonal en un coche con tracción trasera.',
    620,
    (c) => c.look.cage === 2 && c.look.decal === 2 && stats(c).drive === 'RWD',
  ],
  [
    2,
    2,
    'La caja de retales',
    'Lleva dos componentes usados montados en un solo coche.',
    750,
    (c) => Object.keys(c.used || {}).length >= 2,
  ],
  [
    3,
    0,
    'Álbum de familia',
    'Reúne un coche de los años 80 y otro del 2000 o posterior.',
    1650,
    () => p.owned.some((c) => stats(c).year < 1990) && p.owned.some((c) => stats(c).year >= 2000),
  ],
  [
    3,
    2,
    'Copa de barrio',
    'Presenta un 106 o un 205 con admisión y escape, sin turbo.',
    1200,
    (c) => ['106', '205'].includes(c.id) && !!c.parts.intake && !!c.parts.exhaust && !stats(c).boost,
  ],
  [
    4,
    1,
    'Caligrafía de goma',
    'Consigue 500 puntos en la explanada de drift.',
    1350,
    () => p.records.drift >= 500,
  ],
  [
    4,
    2,
    'El reloj suizo',
    'Sube al Alto de Laia en 85 s o menos.',
    1500,
    () => p.records.hill > 0 && p.records.hill <= 85,
  ],
  [
    5,
    0,
    'Patrulla de costa',
    'Prepara un coche de tracción total con ópticas xenón y frenos de nivel dos.',
    1700,
    (c) => stats(c).drive === 'AWD' && c.look.lights === 2 && c.parts.brakes >= 2,
  ],
  [
    5,
    2,
    'Guardia de madrugada',
    'Recorre la costa y descubre el escondite de la playa al oeste.',
    1100,
    () => !!p.journey.shell,
  ],
  [
    6,
    0,
    'Caja cerrada',
    'Presenta un motor atmosférico de cuatro cilindros de más de 175 CV.',
    2150,
    (c) => stats(c).sound === 'i4' && !stats(c).boost && stats(c).hp > 175,
  ],
  [
    6,
    1,
    'Sin cortar gas',
    'Baja de 180 ms de cambio con embrague, caja y volante motor.',
    1800,
    (c) => stats(c).shift < 0.18 && !!c.parts.clutch && !!c.parts.gearbox && !!c.parts.flywheel,
  ],
  [
    7,
    1,
    'Línea interior',
    'Consigue una vuelta en Lur en 70 s o menos.',
    2900,
    () => p.records.circuit > 0 && p.records.circuit <= 70,
  ],
  [
    7,
    2,
    'La segunda llave',
    'Entrega las llaves de cinco plazas de garaje, todas ocupadas.',
    2650,
    () => p.owned.length >= 5,
  ],
  [
    8,
    0,
    'Cartas de Japón',
    'Muestra un rotativo con escape nivel dos, radiador y refrigeración de aceite.',
    3900,
    (c) => stats(c).sound === 'rotary' && c.parts.exhaust >= 2 && !!c.parts.radiator && !!c.parts.oil,
  ],
  [
    8,
    1,
    'El seis perfecto',
    'Prepara un seis en línea con más de 400 Nm y menos de un 1 % de riesgo.',
    3200,
    (c) => stats(c).sound === 'i6' && stats(c).nm > 400 && stats(c).risk < 0.01,
  ],
  [9, 0, 'Rama de olivo', 'Alcanza doce puntos de confianza con June.', 2100, () => trust(0) >= 12],
  [
    9,
    2,
    'Corazón prestado',
    'Instala un motor japonés en un chasis europeo.',
    3500,
    (c) => stats(c).country !== 'JP' && ['k20', 'k24', '1jz', '2jz', 'rb26', 'sr20'].includes(c.swap),
  ],
  [
    10,
    1,
    'El club de los once',
    'Consigue un cuarto de milla en seco desde parado por debajo de 12 s.',
    5000,
    () => Object.entries(p.records).some(([k, v]) => k.endsWith('-402.336-false-false') && v < 12),
  ],
  [
    11,
    0,
    'Exposición permanente',
    'Colecciona diez modelos distintos.',
    6500,
    () => new Set(p.owned.map((c) => c.id)).size >= 10,
  ],
  [
    11,
    2,
    'Dos kilos por caballo',
    'Prepara un coche con menos de 2 kg/CV sin nitro ni riesgo.',
    7500,
    (c) => stats(c).kg / stats(c).hp < 2 && !stats(c).nitro && stats(c).risk < 0.01,
  ],
  [2, 0, "Primera revisión", "Entrega el coche con al menos 95 % de combustible y sin daños.", 180, (c) => c.fuel>=95 && c.damage===0],
  [2, 1, "Un pequeño francés", "Lleva un Peugeot 106 o 205 con neumáticos nuevos mejorados.", 420, (c) => ['106','205'].includes(c.id)&&c.parts.tires>=1&&!c.used?.tires],
  [2, 2, "La pieza del almacén", "Guarda un recambio independiente.", 250, (c) => p.spares.length>=1],
  [2, 0, "Cambio de imagen", "Monta llantas de estilo 1 y acabado de pintura 1.", 300, (c) => c.look.rims===1&&c.look.finish===1],
  [2, 1, "El alemán ligero", "Presenta un coche alemán de menos de 1.050 kg.", 400, (c) => stats(c).country==='DE'&&stats(c).kg<1050],
  [2, 2, "Aire limpio", "Monta filtro y admisión mejorados sin nitro.", 420, (c) => c.parts.filter>=1&&c.parts.intake>=1&&!stats(c).nitro],
  [2, 0, "Escuela de conducción", "Completa tres carreras.", 280, (c) => p.races>=3],
  [2, 1, "Un hueco más", "Dispón de cuatro plazas de garaje.", 450, (c) => p.space>=4],
  [3, 0, "El descapotable", "Presenta un MX-5 atmosférico con pintura distinta a la original.", 550, (c) => c.id==='mx5'&&c.look.color!==createCar(c.id).look.color&&!stats(c).boost],
  [3, 1, "Aprendiz de chasis", "Lleva suspensión y frenos mejorados.", 450, (c) => c.parts.suspension>=1&&c.parts.brakes>=1],
  [3, 2, "El motor en espera", "Compra o almacena un motor independiente.", 650, (c) => p.motors.length>=1],
  [3, 0, "Colección de barrio", "Posee tres coches de tres marcas diferentes.", 900, (c) => new Set(p.owned.map(x=>stats(x).name.split(' ')[0])).size>=3],
  [3, 1, "El cupé japonés", "Presenta un S13 o S14 con escape y diferencial mejorados.", 900, (c) => ['s13','s14'].includes(c.id)&&c.parts.exhaust>=1&&c.parts.diff>=1],
  [3, 2, "La factura del mecánico", "Completa dos trabajos para clientes.", 500, (c) => (p.journey.clientNr||0)>=2],
  [3, 0, "Cero presión", "Presenta un atmosférico de al menos 190 CV sin nitro.", 700, (c) => !stats(c).boost&&stats(c).hp>=190&&!stats(c).nitro],
  [3, 1, "El primer podio", "Gana tres carreras.", 550, (c) => p.wins>=3],
  [4, 0, "Puertas abiertas", "Presenta carrocería, ópticas y espejos personalizados.", 600, (c) => c.look.kit>0&&c.look.lights>0&&c.look.mirrors>0],
  [4, 1, "Curva lenta", "Lleva un trasera con diferencial ajustado al menos al 75 %.", 550, (c) => stats(c).drive==='RWD'&&c.tune.diff>=75],
  [4, 2, "Frenos del puerto", "Monta frenos nivel 2 con desgaste de hasta 35 %.", 750, (c) => c.parts.brakes>=2&&(c.wear?.brakes||0)<=35],
  [4, 0, "Hermanos de los noventa", "Reúne dos modelos japoneses fabricados en los 90.", 1000, (c) => p.owned.filter(x=>stats(x).country==='JP'&&stats(x).year>=1990&&stats(x).year<2000).length>=2],
  [4, 1, "Ligero y ágil", "Presenta un coche de menos de 950 kg con suspensión mejorada.", 700, (c) => stats(c).kg<950&&c.parts.suspension>=1],
  [4, 2, "El banco de piezas", "Guarda tres recambios independientes.", 650, (c) => p.spares.length>=3],
  [4, 0, "La prensa nueva", "Adquiere la primera herramienta del negocio.", 300, (c) => (p.journey.tools||0)>=1],
  [4, 1, "La revancha", "Gana cinco carreras.", 700, (c) => p.wins>=5],
  [5, 0, "Pequeño gran turismo", "Prepara un Ibiza o León con intercooler y escape.", 1000, (c) => ['ibiza','leon'].includes(c.id)&&c.parts.intercooler>=1&&c.parts.exhaust>=1],
  [5, 1, "Tracción del norte", "Presenta un AWD con diferencial y neumáticos mejorados.", 1100, (c) => stats(c).drive==='AWD'&&c.parts.diff>=1&&c.parts.tires>=1],
  [5, 2, "Reserva de taller", "Conserva dos motores en el almacén.", 1100, (c) => p.motors.length>=2],
  [5, 0, "Ruta de diario", "Presenta un coche sin daños, con 90 % de combustible y desgaste inferior a 35 %.", 550, (c) => c.fuel>=90&&c.damage===0&&Object.values(c.wear||{}).every(n=>n<35)],
  [5, 1, "Letras en el asfalto", "Instala jaula, alerón y vinilo en un coche japonés.", 800, (c) => stats(c).country==='JP'&&c.look.cage>0&&c.look.wing>0&&c.look.decal>0],
  [5, 2, "La vieja Alemania", "Presenta un Opel de los 80 o 90 con aligerado.", 850, (c) => ['corsaa','corsab','astraf','calibra','kadett'].includes(c.id)&&c.parts.weight>=1],
  [5, 0, "Gasóleo y par", "Presenta un diésel de al menos 300 Nm.", 1050, (c) => !!stats(c).diesel&&stats(c).nm>=300],
  [5, 1, "El ocho de la costa", "Gana ocho carreras.", 950, (c) => p.wins>=8],
  [6, 0, "El coche de la escuela", "Presenta un Civic o Integra atmosférico con frenos y suspensión mejorados.", 1100, (c) => ['civic','civic2','integra'].includes(c.id)&&!stats(c).boost&&c.parts.brakes>=1&&c.parts.suspension>=1],
  [6, 1, "Marchas cortas", "Ajusta el grupo final a 4,4 o más y mejora el embrague.", 850, (c) => c.tune.final>=4.4&&c.parts.clutch>=1],
  [6, 2, "Banco de reserva", "Monta bomba e inyectores nivel 2 con riesgo inferior al 1 %.", 1300, (c) => c.parts.pump>=2&&c.parts.injectors>=2&&stats(c).risk<.01],
  [6, 0, "Azul de Ipar", "Presenta un Subaru STI con llantas y escape personalizados.", 950, (c) => c.id==='sti'&&c.look.rims>0&&c.parts.exhaust>=1],
  [6, 1, "Dos tecnologías", "Posee un coche turbo y un atmosférico.", 1100, (c) => p.owned.some(x=>stats(x).boost>0)&&p.owned.some(x=>!stats(x).boost)],
  [6, 2, "Sexto presupuesto", "Completa seis trabajos para clientes.", 1000, (c) => (p.journey.clientNr||0)>=6],
  [6, 0, "Mantenimiento de flota", "Posee cinco vehículos sin daños de carrocería.", 1200, (c) => p.owned.filter(x=>x.damage===0).length>=5],
  [6, 1, "Deslizamiento controlado", "Supera 750 puntos en drift.", 1250, (c) => p.records.drift>=750],
  [7, 0, "El silencioso de seis", "Presenta un seis en línea atmosférico de al menos 230 CV.", 1450, (c) => stats(c).sound==='i6'&&!stats(c).boost&&stats(c).hp>=230],
  [7, 1, "El asfalto mojado", "Monta neumáticos nivel 3, suspensión nivel 2 y frenos nivel 2.", 1800, (c) => c.parts.tires>=3&&c.parts.suspension>=2&&c.parts.brakes>=2],
  [7, 2, "La vitrina francesa", "Posee tres coches franceses distintos.", 1500, (c) => new Set(p.owned.filter(x=>stats(x).country==='FR').map(x=>x.id)).size>=3],
  [7, 0, "El motor prestado", "Presenta un coche con swap instalado y escape mejorado.", 1250, (c) => !!c.swap&&c.parts.exhaust>=1],
  [7, 1, "Cambio rápido", "Baja el tiempo de cambio a 250 ms o menos.", 1200, (c) => stats(c).shift<=.25],
  [7, 2, "El torno del maestro", "Adquiere las dos herramientas del negocio.", 850, (c) => (p.journey.tools||0)>=2],
  [7, 0, "Meta de la costa", "Completa 20 carreras.", 1300, (c) => p.races>=20],
  [7, 1, "El crono de Laia", "Completa Laia en 75 segundos o menos.", 1700, (c) => p.records.hill>0&&p.records.hill<=75],
  [8, 0, "El trío bávaro", "Reúne un E30, un Compact y un E36 de seis cilindros.", 2100, (c) => p.owned.some(x=>x.id==='e30')&&p.owned.some(x=>x.id==='compact')&&p.owned.some(x=>['325i','328i','m3e36'].includes(x.id))],
  [8, 1, "Circuito equilibrado", "Presenta 200 CV o más con aligerado y frenos nivel 2.", 1700, (c) => stats(c).hp>=200&&c.parts.weight>=1&&c.parts.brakes>=2],
  [8, 2, "Motor refrigerado", "Monta radiador, intercooler y enfriador de aceite en un turbo.", 1600, (c) => stats(c).boost>0&&c.parts.radiator>=1&&c.parts.intercooler>=1&&c.parts.oil>=1],
  [8, 0, "Una postal de España", "Posee Ibiza y León a la vez.", 1900, (c) => p.owned.some(x=>x.id==='ibiza')&&p.owned.some(x=>x.id==='leon')],
  [8, 1, "La segunda gráfica", "Presenta al menos 300 CV con riesgo inferior al 1 %.", 2000, (c) => stats(c).hp>=300&&stats(c).risk<.01],
  [8, 2, "Inventario ordenado", "Conserva seis tipos de recambio diferentes.", 1700, (c) => new Set(p.spares.map(x=>x.id)).size>=6],
  [8, 0, "El turno de tarde", "Completa ocho trabajos del taller.", 1400, (c) => (p.journey.clientNr||0)>=8],
  [8, 1, "La vuelta limpia", "Completa Lur en 65 segundos o menos.", 2300, (c) => p.records.circuit>0&&p.records.circuit<=65],
  [9, 0, "Noche de los Skyline", "Posee dos generaciones entre R32, R33 y R34.", 2700, (c) => p.owned.filter(x=>['r32','r33','r34'].includes(x.id)).length>=2],
  [9, 1, "El corte seguro", "Lleva cigüeñal y bielas nivel 2 con riesgo inferior al 1 %.", 2100, (c) => c.parts.crank>=2&&c.parts.rods>=2&&stats(c).risk<.01],
  [9, 2, "Motor grande", "Presenta un V8 de al menos 350 CV.", 2500, (c) => stats(c).sound==='v8'&&stats(c).hp>=350],
  [9, 0, "Vieja escuela", "Posee cuatro coches anteriores a 1990.", 2300, (c) => p.owned.filter(x=>stats(x).year<1990).length>=4],
  [9, 1, "En busca de adherencia", "Presenta 110 % de agarre o más sin neumáticos usados.", 1800, (c) => stats(c).grip>=1.1&&!c.used?.tires],
  [9, 2, "Diez presupuestos", "Entrega diez trabajos del taller.", 1800, (c) => (p.journey.clientNr||0)>=10],
  [9, 0, "La colección europea", "Posee coches de cuatro países europeos diferentes.", 2800, (c) => new Set(p.owned.map(x=>stats(x).country).filter(x=>['DE','FR','GB','ES'].includes(x))).size>=4],
  [9, 1, "Veinte victorias", "Gana veinte carreras.", 2700, (c) => p.wins>=20],
  [10, 0, "El gran turismo", "Presenta un Supra con frenos, suspensión y diferencial nivel 2.", 3000, (c) => c.id==='supra'&&c.parts.brakes>=2&&c.parts.suspension>=2&&c.parts.diff>=2],
  [10, 1, "Presión de respeto", "Presenta al menos 1,5 bar con riesgo inferior al 2 %.", 2900, (c) => stats(c).boost>=1.5&&stats(c).risk<.02],
  [10, 2, "Un motor por proyecto", "Conserva cuatro motores independientes.", 2400, (c) => p.motors.length>=4],
  [10, 0, "La jaula del campeón", "Presenta 350 CV o más con jaula y aligerado.", 2800, (c) => stats(c).hp>=350&&c.look.cage>0&&c.parts.weight>=1],
  [10, 1, "Cuarenta mangas", "Completa 40 carreras.", 2800, (c) => p.races>=40],
  [10, 2, "El seis diésel", "Presenta un swap M57 con al menos 400 Nm y riesgo inferior al 1 %.", 2700, (c) => c.swap==='m57'&&stats(c).nm>=400&&stats(c).risk<.01],
  [10, 0, "Vitrina japonesa", "Posee cinco modelos japoneses distintos.", 3000, (c) => new Set(p.owned.filter(x=>stats(x).country==='JP').map(x=>x.id)).size>=5],
  [10, 1, "Arte del derrape", "Supera 1.000 puntos de drift.", 2600, (c) => p.records.drift>=1000],
  [11, 0, "La escuela abre", "Completa los doce encargos originales del taller.", 3200, (c) => (p.journey.clientNr||0)>=12],
  [11, 1, "La flota del campeón", "Posee coches de tracción delantera, trasera y total.", 3000, (c) => ['FWD','RWD','AWD'].every(d=>p.owned.some(x=>stats(x).drive===d))],
  [11, 2, "Recambios para una temporada", "Conserva diez recambios independientes.", 2900, (c) => p.spares.length>=10],
  [11, 0, "Sin perder el origen", "Posee un E30, AE86 y Golf MK2 sin swaps.", 3500, (c) => ['e30','ae86','golf'].every(id=>p.owned.some(x=>x.id===id&&!x.swap))],
  [11, 1, "Cincuenta victorias", "Gana cincuenta carreras.", 4200, (c) => p.wins>=50],
  [11, 2, "La nueva temporada", "Entrega los 24 trabajos del taller.", 4300, (c) => (p.journey.clientNr||0)>=24],
  [11, 0, "El museo de Urdibai", "Posee quince modelos diferentes.", 4800, (c) => new Set(p.owned.map(x=>x.id)).size>=15],
  [11, 1, "La recta final", "Consigue un cuarto de milla en seco desde parado por debajo de 11 s.", 4800, (c) => Object.entries(p.records).some(([k,v])=>k.endsWith('-402.336-false-false')&&v>0&&v<11)],
]
// All claims recheck the active save, chapter and current vehicle at execution.
export function claimJob(id: number) {
  const j = jobs[id]
  if (!j || !ongoing() || j[0] > (activeOrder() ? chapterNr() : 11) || done(id) || !j[5](current())) return false
  p.money += j[4]
  p.rep += 15
  adjust(j[1], 1)
  p.journey['job' + id] = 1
  save()
  return true
}
export function journeySummary() {
  const unlocked = activeOrder() ? chapterNr() : 11
  if (!ongoing()) return { ready:0, available:0, paid:0, business:false, chapter:1 }
  const eligible = jobs.map((j,i)=>({j,i})).filter(({j})=>j[0]<=unlocked)
  const c=current()
  const ticket=tickets[Math.max(0,Math.floor(p.journey.clientNr||0))]
  return {ready:eligible.filter(({j,i})=>!done(i)&&j[5](c)).length, available:eligible.length, paid:eligible.filter(({i})=>done(i)).length, business:!!ticket&&ticket.chapter<=unlocked,chapter:unlocked}
}
function ending() {
  const own = p.journey.pick43 === 1,
    allies = trust(0) >= 12 && trust(1) >= 9 && trust(2) >= 9
  const [title, body] = !own
    ? [
        'La furgoneta',
        'El lunes entregamos las llaves. Los de Lur dejaron una furgoneta en la puerta, cargada de herramientas. Ahora el taller recorre la costa. No hay dos mañanas iguales.',
      ]
    : allies
      ? [
          'Puertas abiertas',
          'June y Koldo recuperaron el letrero del desguace. Unai colgó debajo los horarios de la escuela. En cada promoción reservamos una plaza para alguien que venga sin coche.',
        ]
      : [
          'La llave de Itsas',
          'June dejó la segunda llave encima del banco y se fue a comer con su padre. En el buzón ya había tres encargos. El primero lo firmé con mi nombre.',
        ]
  return (
    '<div class="kicker">REDLINE · Final</div><h1>' +
    title +
    '</h1><p>' +
    body +
    '</p><p>' +
    ((p.journey.podium || 0) >= 9
      ? 'Los comisarios nos dieron también la copa por equipos.'
      : 'Maialen se quedó con la copa por equipos. Al año que viene volvemos.') +
    '</p><small>La historia continúa con los encargos del teléfono y las pruebas libres.</small>'
  )
}
export function journal(go: (page: string) => void, render: () => void, race: () => void) {
  const o = activeOrder(),
    c = current()
  const set = (n: number) => {
    phone = n
    render()
  }
  const change = () => {
    complete()
    render()
  }
  const summary=journeySummary()
  const sections=[
    ['Historia','Tu siguiente paso','race','story'],
    ['Encargos',summary.ready?summary.ready+' por cobrar':(summary.available-summary.paid)+' pendientes','jobs','jobs'],
    ['Mensajes','Conversaciones','message','messages'],
    ['Equipo','Relaciones','team','team'],
    ['Negocio',summary.business?'Trabajo disponible':'Tu taller','cash','business'],
  ]
  const tabsBar='<div class="journal-nav" aria-label="Secciones de Urdibai">'+sections.map(([label,detail,glyph,guide],i)=>
    btn(icon(glyph,34)+'<span><b>'+label+'</b><small>'+detail+'</small></span>'+(!guideSeen(guide)?'<i class="journal-new" aria-hidden="true"></i>':''),
      ()=>set(i),'journal-tab journal-'+guide+(phone===i?' active':''),'aria-label="'+label+'" aria-pressed="'+(phone===i)+'"')).join('')+'</div>'
  const unlocked = !o ? 11 : chapterNr()
  const meta = [
    ['story','Campaña principal','Avanza en la historia, desbloquea regiones y toma decisiones.'],
    ['jobs','Encargos secundarios','Objetivos opcionales · dinero, reputación y confianza.'],
    ['messages','Mensajes de Urdibai','Recuerda las peticiones y tus decisiones.'],
    ['team','Tu equipo','Las relaciones influyen en las decisiones y el desenlace.'],
    ['business','Tu taller y negocio','Repara vehículos de clientes, controla costes y reinvierte.'],
  ][phone]
  const hero='<header class="journal-hero journal-'+meta[0]+'">'+icon(sections[phone][2],48)+'<div><small>URDIBAI / '+sections[phone][0].toUpperCase()+'</small><h2>'+meta[1]+'</h2><p>'+meta[2]+'</p></div></header>'
  const teaching=guideInline(meta[0],render,true)
  let body = ''
  if (phone === 4) body = clientBay(o ? chapterNr() : 11, render, adjust)+(summary.business?'':activeOrder()?'<div class="business-next"><small>Avanza en la campaña para desbloquear más clientes.</small>'+btn('Avanzar historia',()=>set(0))+'</div>':'')
  else if (phone === 1) {
    const rows = jobs.map((j,i)=> {
      const locked = j[0] > unlocked
      const paid = !!done(i)
      return {j,i,locked,paid,ready:!locked&&!paid&&j[5](c)}
    })
    const available = rows.filter(r=>!r.locked)
    const paidCount = available.filter(r=>r.paid).length
    const readyCount = available.filter(r=>r.ready).length
    const filters = [
      ['all','Todos',available.length],['open','Pendientes',available.length-paidCount],
      ['ready','Listos',readyCount],['paid','Cobrados',paidCount],['locked','Bloqueados',rows.length-available.length],
    ] as const
    const shown = rows.filter(r=>jobFilter==='locked'?r.locked:!r.locked&&
      (jobFilter==='all'||(jobFilter==='open'&&!r.paid)||(jobFilter==='ready'&&r.ready)||(jobFilter==='paid'&&r.paid)))
      .sort((a,b)=>Number(b.ready)-Number(a.ready)||Number(a.paid)-Number(b.paid)||a.j[0]-b.j[0]||a.i-b.i)
    const pages = Math.max(1,Math.ceil(shown.length/jobPageSize))
    jobPage = Math.max(0,Math.min(jobPage,pages-1))
    const turn = (n:number)=>{jobPage=n;render()}
    body = '<div class="kicker">Ofertas locales · '+paidCount+' / '+available.length+' · '+jobs.length+' totales</div>'+
      '<div class="job-meter"><div role="progressbar" aria-label="Encargos cobrados" aria-valuemin="0" aria-valuemax="'+jobs.length+'" aria-valuenow="'+paidCount+'"><i style="width:'+100*paidCount/jobs.length+'%"></i></div><small>'+readyCount+' listos para cobrar · '+(rows.length-available.length)+' por desbloquear</small></div>'+
      '<details class="job-hint"><summary>¿Cómo completo un encargo?</summary><small>Lee el requisito de cada tarjeta. Elige el vehículo adecuado, prepara sus piezas o consigue la marca indicada. Cuando cumpla el objetivo aparecerá Cobrar.</small><div class="row wrap">'+btn('Ver colección',()=>go('market'))+btn('Preparar coche',()=>go('shop'))+btn('Ir a carreras',()=>go('race'))+'</div></details>'+
      '<div class="row wrap">'+filters.map(([f,label,n])=>btn(label+' ('+n+')',()=>{jobFilter=f;jobPage=0;render()},jobFilter===f?'active':'','aria-pressed="'+(jobFilter===f)+'"')).join('')+'</div>'+
      (shown.length?shown.slice(jobPage*jobPageSize,(jobPage+1)*jobPageSize).map(({j,i,locked,paid,ready})=>
        '<article class="job-card '+(paid?'job-paid':locked?'job-locked':ready?'job-ready':'job-open')+'"><div class="job-card-copy"><div class="job-status">'+(paid?'✓ COBRADO':locked?'BLOQUEADO · CAP. '+j[0]:ready?'✓ LISTO PARA COBRAR':'OBJETIVO PENDIENTE')+'</div><h3>'+j[2]+'</h3><small>'+contacts[j[1]].split(' · ')[0]+' · '+j[3]+'</small></div><div class="job-reward"><b>'+euro(j[4])+'</b><small>+15 REP · +1 confianza</small>'+
        (ready?hot('Cobrar '+euro(j[4]),()=>{if(claimJob(i)){sfx('buy');render()}}):'')+'</div></article>').join(''):
        '<div class="item"><small>No hay encargos en este filtro. Cambia de categoría para seguir explorando.</small></div>')+
      '<div class="row wrap job-pages">'+(jobPage>0?btn('Anterior',()=>turn(jobPage-1)):'')+'<small>Página '+(jobPage+1)+' / '+pages+'</small>'+(jobPage+1<pages?btn('Siguiente',()=>turn(jobPage+1)):'')+'</div>'
  } else if (phone === 2) {
    body =
      '<div class="kicker">Bandeja de entrada</div>' +
      orders
        .slice(0, stage() + 1)
        .map(
          (m, i) =>
            '<div class="item">' +
            face(m.from) +
            '<div class="flex"><h3>' +
            m.title +
            '</h3><small>' +
            (typeof m.message === 'function' ? m.message() : m.message) +
            '</small>' +
            (m.options && p.journey['pick' + i]
              ? '<div class="green">Tu respuesta · ' + m.options[p.journey['pick' + i] - 1]?.label + '</div>'
              : '') +
            '</div></div>',
        )
        .reverse()
        .join('')
  } else if (phone === 3) {
    const roles=['Tu aliada en el taller. Ayuda con la escuela y el futuro de Itsas.','Rival y compañero de competición. Sus retos abren oportunidades.','Contacto en los astilleros. Encargos y proyectos mecánicos.']
    body = '<div class="team-cards">'+contacts.map((x,i)=>{
      const points=trust(i),goal=[12,9,9][i]
      return '<article class="team-card">'+face(i)+'<div><h3>'+x+'</h3><small>'+roles[i]+'</small><div class="team-score"><b>'+points+' puntos de confianza</b><small>'+ (points>=goal?'✓ Umbral de alianza alcanzado':'Referencia de alianza: '+goal)+'</small></div><div class="team-meter" role="progressbar" aria-label="Confianza hacia el umbral de '+x+'" aria-valuemin="0" aria-valuemax="'+goal+'" aria-valuenow="'+Math.max(0,Math.min(goal,points))+'"><i style="width:'+Math.max(0,Math.min(100,points/goal*100))+'%"></i></div></div></article>'
    }).join('')+'</div><div class="team-next"><small>Cómo ganar confianza: cobra encargos, entrega trabajos y elige respuestas que apoyen a tus contactos.</small>'+btn('Ver encargos',()=>set(1))+btn('Ir al negocio',()=>set(4))+'</div>'+
      '<div class="kicker">Calendario regional</div>' +
      titles
        .map((name, i) =>
          field(
            '0'.concat(String(i + 2)).slice(-2) + ' · ' + name,
            stage() >= 5 * i + 5 ? 'Superado' : stage() >= 5 * i ? 'En curso' : 'Pendiente',
          ),
        )
        .join('')
  } else if (!o) body = ending() + hot('Ver encargos', () => set(1))
  else {
    const ready = o.check ? o.check(c) : true
    const settled = o.destination && p.journey.handoff === stage() + 1
    const action = o.options
      ? o.options
          .map((x, i) =>
            btn(
              x.label,
              () => {
                complete(i)
                render()
              },
              i ? '' : 'hot',
            ),
          )
          .join('')
      : o.destination
        ? settled
          ? hot('Confirmar entrega', change)
          : hot('Ir al mapa', () => go('world'))
        : !ready
          ? hot(
              (
                {
                  shop: 'Abrir taller',
                  market: 'Elegir coche',
                  dyno: 'Abrir banco',
                  style: 'Abrir estética',
                } as Record<string, string>
              )[o.page || 'shop'],
              () => go(o.page || 'shop'),
            )
          : o.race
            ? btn(p.auto ? 'Automático' : 'Manual', () => {
                p.auto = !p.auto
                save()
                render()
              }) + hot('Ir a la parrilla', race)
            : hot('Presentar coche', change)
    let car = c
    if (o.race) car = challenger()
    const s = stats(car)
    queueMicrotask(() => {
      const el = document.querySelector<HTMLCanvasElement>('#story-car')
      if (el) drawCar(el.getContext('2d')!, car, 176, 132, 309)
    })
    body =
      '<div class="mission-body"><aside>' +
      face(o.from, true) +
      '<canvas id="story-car" width="352" height="148"></canvas><h3>' +
      s.name +
      '</h3><small>' +
      (o.race ? 'Rival' : 'Tu coche') +
      ' · ' +
      s.hp +
      ' CV · ' +
      s.kg +
      ' kg</small></aside><div class="flex"><div class="kicker">' +
      stageTitle() +
      ' · ' +
      ((stage() % 5) + 1) +
      '/5</div><h1>' +
      o.title +
      '</h1><h3>' +
      contacts[o.from] +
      '</h3><p>' +
      (typeof o.message === 'function' ? o.message() : o.message) +
      '</p><div class="mission-goal">' +
      o.goal +
      (o.pay ? '<span class="green">　+' + euro(o.pay) + '</span>' : '') +
      '</div><div class="row wrap">' +
      action +
      '</div></div></div>'
  }
  return panel('<div class="journey journal-'+meta[0]+'" data-view="'+meta[0]+(phone===1?'-'+jobFilter+'-'+jobPage:phone===4?'-'+(p.journey.clientNr||0):'')+'">' + tabsBar + '<section>' + hero + teaching + body + '</section></div>')
}
