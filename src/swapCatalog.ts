import { stats } from './physics'
import { architecture, aspirated, motorArt } from './swapArt'
import { btn } from './ui'
import { euro } from './state'
import type { Car } from './types'

export type Entry = {
  motor: Car
  title: string
  maker: string
  price: number
  compatible: boolean
  owned: string
  mass: number
}
export const cleanQuery = () => ({ text: '', make: '', arch: '', filter: '', sort: '', scroll: 0 })
type Query = ReturnType<typeof cleanQuery>

const order = ['Orden original', 'Precio ↑', 'Precio ↓', 'Potencia ↓', 'Fabricante', 'Arquitectura', 'Compatibilidad', 'CV/kg ↓']
const filters = ['Todos', 'Compatibles', 'Incompatibles', 'En propiedad', 'Hasta 2.000 €', '2.001–5.000 €', 'Más de 5.000 €', '200 CV o más', '300 CV o más', '1,5 CV/kg o más', 'Turbo', 'Atmosférico', 'Diésel', 'Biturbo', 'Compresor']
function select(label: string, key: string, options: string[]) {
  return '<select aria-label="' + label + '" data-q="' + key + '">' +
    options.map((name,i) => '<option value="' + (i ? name : '') + '">' + name + '</option>').join('') + '</select>'
}

export function swapCatalog(items: Entry[], head: string, query: Query, open: (i: number) => void, inventory: boolean) {
  const rows = items.map(({ motor, title, maker, price, compatible, owned, mass }, i) => {
    const s = stats(motor)
    const shape = architecture(s)
    const induction = aspirated(motor,s)
    const ratio = s.hp / mass
    const name = title.startsWith(maker + ' ') ? title : maker + ' ' + title
    const label = (inventory ? '#' + (i + 1) + ' · ' : '') + name
    const html = btn(
      '<span class="mc-top"><strong>' + label + '</strong><b>' + euro(price) + '</b></span>' +
      '<span class="mc-art">' + motorArt(motor) + (owned ? '<i>' + owned + '</i>' : '') + '</span>' +
      '<span class="mc-stats"><strong>' + s.hp + ' CV · ' + s.nm + ' Nm</strong>' +
      (compatible ? '<em>Compatible</em>' : '<em class="blocked">Incompatible</em>') + '</span>' +
      '<span class="mc-shape">' + shape + ' · ' + s.cc + ' cc · ' + induction + '</span>' +
      '<span class="mc-meta">' + s.engine + ' · ' + mass + ' kg · ' + ratio.toFixed(2).replace('.',',') + ' CV/kg</span>',
      () => open(i), 'motor-card')
    return { html, i, maker, price, shape, compatible, ratio, hp: s.hp,
      search: [title,maker,s.engine,shape,induction,s.hp, s.cc].join(' ').toLowerCase(),
      filters: [true, compatible, !compatible, !!owned, price <= 2000, price > 2000 && price <= 5000,
        price > 5000, s.hp >= 200, s.hp >= 300, ratio >= 1.5,
        ['Turbo','Biturbo','Turbodiésel'].includes(induction), induction === 'Atmosférico', s.diesel,
        induction === 'Biturbo', induction === 'Compresor' || induction === 'G-Lader'] }
  })
  const brands = [...new Set(rows.map((x) => x.maker))].sort()
  const shapes = [...new Set(rows.map((x) => x.shape))].sort()
  const options = '<div class="swap-filters"><input type="search" aria-label="Buscar motor" placeholder="Buscar motor…" maxlength="60" autocomplete="off">' +
    select('Fabricante','make',['Fabricante',...brands]) +
    select('Arquitectura','arch',['Arquitectura',...shapes]) +
    select('Filtro','filter',filters) + select('Ordenar','sort',order) +
    '<span class="swap-count"></span>' + btn('↺', () => reset(), 'swap-reset', 'aria-label="Restablecer filtros"') + '</div>'

  let reset: () => void
  queueMicrotask(() => {
    const root = document.querySelector<HTMLElement>('.swap-catalog')
    if (!root) return
    const grid = root.querySelector<HTMLElement>('.motor-grid')!
    const cards = Array.from(grid.querySelectorAll<HTMLButtonElement>('.motor-card'))
    const search = root.querySelector<HTMLInputElement>('input')!
    const selects = root.querySelectorAll('select')
    const empty = root.querySelector<HTMLElement>('.swap-empty')!
    function update() {
      const match = query.text.toLowerCase().trim().split(/\s+/)
      const filter = filters.indexOf(query.filter)
      const result = rows.filter((m) =>
        (!query.make || query.make === m.maker) && (!query.arch || query.arch === m.shape) &&
        (filter < 0 || m.filters[filter]) && match.every((v) => m.search.includes(v)))
      result.sort((a,b) => {
        switch (order.indexOf(query.sort)) {
          case 1: return a.price - b.price
          case 2: return b.price - a.price
          case 3: return b.hp - a.hp
          case 4: return a.maker.localeCompare(b.maker)
          case 5: return a.shape.localeCompare(b.shape)
          case 6: return +b.compatible - +a.compatible
          case 7: return b.ratio - a.ratio
          default: return a.i - b.i
        }
      })
      // Reuse the original buttons and action IDs. Keep keyboard order equal
      // to visual order, including for a controller or an external keyboard.
      grid.replaceChildren(...result.map((r) => cards[r.i]))
      grid.scrollTop = query.scroll
      root!.querySelector('.swap-count')!.textContent = result.length + ' / ' + rows.length
      empty.hidden = !!result.length
      grid.hidden = !result.length
    }
    const change = () => {
      query.scroll = 0
      update()
    }
    search.value = query.text
    search.oninput = () => { query.text = search.value; change() }
    selects.forEach((s) => {
      const key = s.dataset.q as 'make'|'arch'|'filter'|'sort'
      s.value = query[key]
      if (s.selectedIndex < 0) s.selectedIndex = 0
      query[key] = s.value
      s.onchange = () => { query[key] = s.value; change() }
    })
    reset = () => {
      Object.assign(query,cleanQuery())
      search.value = ''
      selects.forEach((s) => { s.selectedIndex = 0 })
      change()
    }
    update()
    grid.onscroll = () => { if (grid.isConnected) query.scroll = grid.scrollTop }
  })
  return '<section class="stock swap-catalog">' + head + options +
    '<div class="list motor-grid">' + rows.map((r) => r.html).join('') + '</div>' +
    '<div class="swap-empty" hidden>Sin resultados ' + btn('Quitar filtros',() => reset()) + '</div></section>'
}
