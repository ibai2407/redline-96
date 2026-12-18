import './dragSetup.css'
import { btn } from './ui'
import { icon } from './icons'
import { category, stats } from './physics'
import { current, p } from './state'
import { drawCar } from './sprite'
import { estuary, type DragOptions } from './race'
import type { Car } from './types'

export const distances = [100, 200, 201.168, 402.336, 804.672, 1609.344]
export const lengths = ['100 m', '200 m', '1/8 mi', '1/4 mi', '1/2 mi', '1 mi']
export const league = ['compact', 'golf', 'civic', '325i', 'r34', 'supra']
const venues = ['Puerto', 'Aeródromo']
const hours = ['Día', 'Atardecer', 'Noche']
const presets = [
  { title: 'Sprint', distance: 0, venue: 1, hour: 0, rain: false },
  { title: 'Clásica', distance: 3, venue: 0, hour: 1, rain: false },
  { title: 'Nocturna', distance: 5, venue: 1, hour: 2, rain: true },
]

export type DragPage = 'dragSetup' | 'quick' | 'cup' | 'training' | 'timeTrial'
export function initialSetup(page: DragPage) {
  return {
    page,
    car: current(),
    baseCar: current(),
    distance: 3,
    rolling: false,
    hour: 1,
    rain: false,
    venue: 0,
    skill: 1,
    opponent: page === 'quick' ? league.length : 1,
    auto: p.auto,
    cupByClass: false,
    launchAssist: false,
    tractionControl: false,
  }
}
export type Setup = ReturnType<typeof initialSetup>
export const conditions = (s: Setup): DragOptions => ({
  day: s.hour === 0,
  airfield: s.venue === 1,
  skill: s.skill,
  launchAssist: s.launchAssist && !s.rolling,
  tractionControl: s.tractionControl,
  training: s.page === 'training',
  timeTrial: s.page === 'timeTrial',
})

// The same race backdrops and sprites are used on the grid and on the card.
// Cache one static backdrop while changing cars, rivals or driving aids.
let preview: ReturnType<typeof estuary> | undefined
let backgroundKey = ''
function previewGrid(s: Setup, rival: Car) {
  const canvas = document.querySelector<HTMLCanvasElement>('#drag-grid')
  const g = canvas?.getContext('2d')
  if (!g) return
  const key = s.venue + '-' + s.hour
  if (!preview || key !== backgroundKey) {
    preview = estuary(s.hour === 2, conditions(s))
    backgroundKey = key
  }
  g.imageSmoothingEnabled = false
  preview(g, 0, -50, 900)
  drawCar(g, rival, 331, 146, 175)
  drawCar(g, s.car, 163, 193, 225)
  if (s.rain) {
    g.fillStyle = '#0b2d5266'
    g.fillRect(0, 0, 480, 205)
    g.fillStyle = '#caecff99'
    for (let i = 0; i < 145; i++) {
      const x = (113 * i) % 481, y = (73 * i) % 205
      g.fillRect(x, y, 1, 3)
      g.fillRect(x - 1, y + 3, 1, 3)
    }
  }
}

export function dragSetup(s: Setup, rival: Car, reward: string, render: () => void, start: () => void) {
  const cup = s.page === 'cup', trial = s.page === 'timeTrial', quick = s.page === 'quick'
  const settings = (label: string, controls: string, wide = false) =>
    `<div class="ds-group${wide ? ' ds-wide' : ''}" role="group" aria-label="${label}"><b>${label}</b><div>${controls}</div></div>`
  // Preserve focus for the keyboard and controller and scroll offsets in portrait.
  const change = (f: () => void) => () => {
    const view = document.querySelector('.ds-scroll')
    const scroll = view?.scrollTop || 0
    const buttons = Array.from(view?.querySelectorAll('button') || [])
    const idx = buttons.indexOf(document.activeElement as HTMLButtonElement)
    f()
    render()
    const next = document.querySelector('.ds-scroll')
    if (next) {
      next.scrollTop = scroll
      if (idx >= 0) next.querySelectorAll('button')[idx]?.focus({ preventScroll: true })
    }
  }
  const choice = (label: string, isOn: boolean, f: () => void) =>
    btn(label, change(f), 'ds-choice', `aria-pressed="${isOn}"`)
  const pick = (label: string, labels: string[], n: number, choose: (i: number) => void, wide = false) =>
    settings(label, labels.map((text, i) => choice(text, i === n, () => choose(i))).join(''), wide)
  const driver = (car: Car, player: boolean) => {
    const info = stats(car)
    const n = player ? p.owned.indexOf(s.car) : s.opponent
    const total = player ? p.owned.length : (cup || trial || quick) ? 1 : league.length + 1
    const arrow = (dir: number) => {
      const text = (player ? 'Coche' : 'Rival') + (dir === 1 ? ' siguiente' : ' anterior')
      return total < 2 ? '' : btn(icon('arrow', 31), change(() => {
        const pos = (n + dir + total) % total
        if (player) s.car = p.owned[pos]
        else s.opponent = pos
      }), 'ds-cycle', `aria-label="${text}"`)
    }
    const label = player ? 'Tu coche' : cup ? 'Ronda 1 / 3' : trial ? 'Referencia · IA' :
      s.opponent === league.length ? 'Rival · Adaptado' : 'Rival'
    const note = player ? icon('fuel', 18) + Math.floor(car.fuel) + '%' : ''
    return `<div class="ds-driver ${player ? 'ds-player' : ''}">${arrow(-1)}
      <div><div class="ds-spec"><b>${label}</b><span>${note}</span>${category(info)} · ${info.hp} CV · ${info.drive}</div>
      <strong>${info.name}</strong></div>${arrow(1)}</div>`
  }
  const cls = category(stats(s.car))
  const track = quick ? pick('Trazado', presets.map(p => p.title + '<br>' + lengths[p.distance]),
      presets.findIndex(p => p.distance === s.distance), i => {
        const { distance, venue, hour, rain } = presets[i]
        Object.assign(s, { distance, venue, hour, rain })
      }, true)
    : pick('Distancia', lengths, s.distance, i => s.distance = i, true) +
      pick('Ubicación', venues, s.venue, i => s.venue = i) +
      pick('Hora', hours, s.hour, i => s.hour = i) +
      pick('Pista', ['Seca', 'Lluvia'], +s.rain, i => s.rain = !!i) +
      (cup ? pick('Copa del norte', ['Regional', 'Clase ' + cls], +s.cupByClass, i => s.cupByClass = !!i)
         : pick('Salida', ['Parado', 'Lanzada'], +s.rolling, i => s.rolling = !!i))
  const assist = choice('Control de tracción', s.tractionControl, () => s.tractionControl = !s.tractionControl)
    + (s.rolling ? '' : choice('Salida asistida', s.launchAssist, () => s.launchAssist = !s.launchAssist))
  const other = trial ? 'La IA usa tu misma preparación. Tu objetivo es mejorar tu marca.'
    : s.cupByClass ? 'Tres rondas adaptadas a tu clase.' : 'Tres rondas · GTI → Civic → 325i'
  const driverConfig = cup || trial ? `<div class="ds-hint">${other}</div>`
    : pick('Dificultad', ['Fácil', 'Normal', 'Pro'], s.skill, i => s.skill = i)
  queueMicrotask(() => previewGrid(s, rival))
  return `<section class="ds-setup">
    <div class="ds-scroll">
      <div class="ds-cars">
        <div class="ds-venue"><canvas id="drag-grid" width="480" height="205"></canvas>
          <div>${venues[s.venue]} <b>/</b> ${hours[s.hour]} <b>/</b> ${s.rain ? 'Lluvia' : 'Seca'}</div>
        </div>${driver(s.car, true)}${driver(rival, false)}
      </div>
      <div class="ds-rules">${track}
      ${pick('Cambio', ['Automático', 'Manual'], +!s.auto, i => s.auto = !i)}
      ${driverConfig}${settings('Asistencias', assist, true)}</div>
    </div>
    <div class="ds-footer"><div>${reward}</div>
      ${btn('Ir a la parrilla' + icon('arrow', 34), start, 'hot ds-start', 'aria-label="Ir a la parrilla"')}
    </div></section>`
}
