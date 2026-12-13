import { icon } from './icons'
import { notice, p, save, euro } from './state'
import { sfx } from './audio'
import type { Stats } from './types'
export const ui = document.querySelector<HTMLElement>('#ui')!
export const actions: (() => void)[] = []
export const btn = (label: string, action: () => void, cls = '', attrs = '') =>
  `<button data-a="${actions.push(action) - 1}" class="${cls}" ${attrs}>${label}</button>`
export const hot = (label: string, action: () => void) => btn(label, action, 'hot')
export const spec = (s: Stats) =>
  `<div class="spec">${icon('engine')}${s.hp} CV<i></i>${icon('kg', 23)}${s.kg} kg<i></i>${icon('drive', 23)}${s.drive}</div>`
export const title = (s: Stats) =>
  `<div class="row"><i class="flag ${s.country}"></i><h2>${s.name}</h2></div>${spec(s)}`
export const info = (s: Stats) =>
  `<div class="preview">${title(s)}<div class="kicker">${s.year} · ${s.engine} · ${s.cc} cc</div></div>`
export function pay(cost: number, cb: () => void, msg = '') {
  if (p.money < cost) {
    notice('Te faltan ' + euro(cost - p.money))
    return
  }
  p.money -= cost
  cb()
  save()
  sfx('buy')
  if (msg) notice(msg)
}
export const panel = (body: string) => '<div class="shade"><div class="panel">' + body + '</div></div>'
export const face = (n: number, large = false) =>
  '<div class="face f' + n + (large ? ' portrait' : '') + '"></div>'
export const field = (k: string, v: string) =>
  '<div class="item"><span class="dim">' + k + '</span><b>' + v + '</b></div>'
export const tabs = (a: string[], i: number, cb: (i: number) => void) =>
  '<div class="tabs">' + a.map((l, n) => btn(l, () => cb(n), n === i ? 'active' : '')).join('') + '</div>'
export const money = () => icon('cash', 30) + euro(p.money)
