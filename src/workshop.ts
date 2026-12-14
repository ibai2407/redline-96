import type { Car, Look, Tune } from './types'
import { btn, hot, pay, info, field, tabs } from './ui'
import { select,notice, current, p, save, createCar, euro, paint, ranges } from './state'
import { cars, stats, parts, baseTune, swaps, swapCost } from './physics'
import { drawCar } from './sprite'
import { auction } from './auction'
import {comparison} from './compare'
import { icon } from './icons'
import { vinylEditor } from './vinyl'

const cosmetics: Record<string, string[]> = {
  rims: ['Llantas', 'De serie', 'Seis radios', 'Dorada'],
  wing: ['Alerón', 'Original', 'Ducktail', 'GT'],
  kit: ['Carrocería', 'Original', 'Sport', 'Ancha'],
  tint: ['Cristales', 'Claros', 'Ahumados', 'Negros'],
  decal: ['Vinilo', 'Liso', 'Carreras', 'Diagonal'],
  hood: ['Capó', 'Original', 'Carbono', 'Ventilado'],
  lights: ['Ópticas', 'Original', 'Ámbar', 'Xenón'],
  finish: ['Acabado', 'Metalizado', 'Mate', 'Perlado'],
  radius: ['Diámetro', '16″', '17″', '18″'],
  exhaust: ['Cola de escape', 'Original', 'Doble', 'Titanio'],
  cage: ['Jaula', 'Sin jaula', 'Blanca', 'Roja'],
  spacers: ['Separadores', 'De serie', '+10 mm', '+20 mm'],
  rimWidth: ['Ancho de llanta', '7 J', '8 J', '9 J'],
  bumper: ['Paragolpes', 'Original', 'Rally', 'Circuito'],
  fender: ['Aletas', 'Original', 'Ensanche', 'Remachada'],
  tail: ['Pilotos', 'Original', 'Ahumados', 'LED'],
  skirts: ['Taloneras', 'Original', 'Sport', 'Carbono'],
  mirrors: ['Espejos', 'Original', 'Carbono', 'Cromo'],
}
let tab = 0,
  sel = 0,
  group = 0
let editing=false
let draft: Car
export let preview: Car
export function resetWorkshop(page: string) {
  editing=false
  tab = page === 'market' ? 1 : page === 'scrap' ? 2 : 0
  group = sel = 0
  draft = clone(current())
}
const clone = (c: Car): Car => JSON.parse(JSON.stringify(c))
export function workshop(page: string, go: (page: string) => void, render: () => void,view:(car:Car)=>void) {
  const car = current(),
    s = stats(car)
  let proposed=car,caption='',feature=''
  let lab:ReturnType<typeof comparison>|undefined
  let foot = '',
    main = '',
    head = '',
    end = ''
  const refresh = () => {
    save()
    render()
  }
  const change = (i: number) => {
    sel = group = 0
    tab = i
    draft = clone(car)
    render()
  }
  preview = car
  if (page === 'market') {
    const cost = p.space * 650
    head = tabs(['Mis coches', 'Mercado', 'Desguace', 'Subasta'], tab, change)
    const pool =
      tab === 0
        ? p.owned
        : cars
            .filter((m) => tab===1||!p.owned.some((c) => c.id === m.id))
            .sort((a, b) => a.price - b.price)
            .map((m) => {
              const c = createCar(m.id)
              if (tab === 2) c.damage = 65
              if (tab === 3) c.damage = 10 + (m.year % 18)
              return c
            })
    preview = pool[sel] || car
    const m = stats(preview)
    const price = Math.round(m.price * (tab === 2 ? 0.55 : 1))
    const sale = Math.round(m.price * (0.65 - preview.damage * 0.004))
    main =
      pool
        .map((c, i) => {
          const a = stats(c)
          return btn(
            `<canvas width="248" height="90" data-mini="${c.id}" data-index="${i}"></canvas><div class="flex">${a.name}<br><small>${a.hp} CV · ${a.year}</small></div>` +
              (tab ? euro(Math.round(a.price * (tab === 2 ? 0.55 : 1))) : c === car ? 'En uso' : ''),
            () => {
              sel = i
              render()
            },
            sel === i ? 'active' : '',
          )
        })
        .join('') || 'Colección completa'
    foot = `<div class="split"><h3>${m.engine} · ${m.nm} Nm</h3>Estado ${Math.round(100 - preview.damage)} %</div><small>${tab === 2 ? 'Proyecto de restauración · Repara en el taller por ' + euro(Math.ceil(preview.damage * m.price * 0.004)) : 'Caja de ' + m.gears.length + ' marchas · ' + m.limit + ' rpm · ' + m.cc + ' cc'}</small>`
    end = `<div class="split">Plazas ${p.owned.length} / ${p.space}${
      p.space < 50
        ? btn('Ampliar · ' + euro(cost), () =>
            pay(cost, () => {
              p.space++
              render()
            }),
          )
        : ''
    }</div>`
    if (pool.length)
      end += tab
        ? hot('Comprar · ' + euro(price), () => {
            if (p.owned.length >= p.space) return notice('Amplía el garaje para comprar otro coche')
            pay(
              price,
              () => {
                p.owned.push(preview)
                select(preview)
                go('garage')
              },
              'Coche añadido al garaje',
            )
          })
        : '<div class="row">' +
          (p.owned.length > 1
            ? btn('Vender · ' + euro(sale), () => {
                if (confirm('¿Vender ' + m.name + ' con todas sus piezas por ' + euro(sale) + '?'))
                  pay(-sale, () => {
                    p.owned.splice(sel, 1)
                    select(p.owned[0])
                    go('garage')
                  })
              })
            : '') +
          hot('Conducir', () => {
            select(preview)
            save()
            go('garage')
          }) +
          '</div>'
    if (tab === 3 && pool.length) {
      preview = pool[p.races % pool.length]
      const lot = auction(preview, go, render)
      foot = lot.foot
      main = lot.main
      end += lot.end
    }
  } else if (page === 'style') {
    preview = draft
    if(editing)return vinylEditor(draft,()=>{editing=false;render()})
    const l = draft.look
    head =
      '<h3>Pintura y carrocería</h3><div class="row wrap" style="gap:8px"><input aria-label="Color RGB" type="color" value="' +
      l.color +
      '" id="color">' +
      paint
        .map((c) =>
          btn(
            '',
            () => {
              l.color = c
              render()
            },
            'swatch',
            'style="background:' + c + '" aria-label="' + c + '"',
          ),
        )
        .join('') +
      '</div>'
    main =
      btn('Editor de vinilos',()=>{editing=true;render()})+Object.entries(cosmetics)
        .map(([k, opts]) => {
          const field = k as Exclude<keyof Look, 'color' | 'plate'|'livery'>
          return (
            '<div class="item">' +
            opts[0] +
            btn(opts[l[field] + 1] + ' ' + icon('arrow', 18), () => {
              l[field] = (l[field] + 1) % 3
              render()
            }) +
            '</div>'
          )
        })
        .join('') +
      '<label class="item">Matrícula <input type="text" id="plate" maxlength="9" value="' +
      l.plate +
      '"></label>'
    foot = '<div class="split">Pintura RGB <span id="rgb">' + l.color.toUpperCase() + '</span></div>'
    const cost = () =>
      Object.keys({...car.look,...l}).filter((k) => l[k as keyof Look] !== car.look[k as keyof Look]).length * 80
    end =
      '<div class="row">' +
      btn('Restaurar', () => change(0)) +
      hot('<span id="apply">Aplicar · ' + euro(cost()) + '</span>', () =>
        pay(
          cost(),
          () => {
            car.look = clone(draft).look
            go('garage')
          },
          'Diseño instalado',
        ),
      ) +
      '</div>'
    queueMicrotask(() => {
      for (const k of ['color', 'plate'] as const) {
        const t = document.querySelector<HTMLInputElement>('#' + k)!
        t.oninput = () => {
          l[k] = k === 'plate' ? (t.value = t.value.toUpperCase().replace(/[^A-Z0-9 -]/g, '')) : t.value
          document.querySelector('#apply')!.textContent = 'Aplicar · ' + euro(cost())
          document.querySelector('#rgb')!.textContent = l.color.toUpperCase()
        }
      }
    })
  } else {
    head = tabs(['Piezas', 'Swaps', 'Ajustes', 'Servicio'], tab, change)
    const grp = [...new Set(parts.map((x) => x.group))]
    if (tab === 0) {
      head += tabs(grp, group, (i) => {
        group = i
        sel = 0
        render()
      })
      const list = parts.filter((x) => x.group === grp[group])
      const part = list[sel],
        n = car.parts[part.id] || 0,
        price = part.price * (n + 1)
      main = list
        .map((x, i) =>
          btn(
            x.name +
              '<span>' +
              [0, 1, 2].map((j) => ((car.parts[x.id] || 0) > j ? '▰' : '▱')).join('') +
              '</span>',
            () => {
              sel = i
              render()
            },
            i === sel ? 'active' : '',
          ),
        )
        .join('')
      const changeLevel = (v: number) => {
        const copy = clone(car)
        copy.parts[part.id] = v
        if (copy.used) delete copy.used[part.id]
        return copy
      }
      const wear=car.used?.[part.id]||0
      const condition=wear?' · Usada al '+(100-wear)+' %':''
      const requiresBoost=!s.boost && ['wastegate','blowoff','intercooler'].includes(part.id)
      proposed=requiresBoost?car:changeLevel(n===3?2:n+1)
      if(n===0&&!requiresBoost)proposed=changeLevel(1)
      caption=part.name+' · '+(requiresBoost?'Sin turbo':n===3?'Desmontar':('Niv. '+(n+1)))
      feature=part.id
      foot='<h3>'+part.name+' · '+n+'/3'+condition+'</h3>'+part.desc
      const sell = Math.floor(part.price * n * (wear ? 0.25 : 0.6))
      if (n)
        end += btn('Vender nivel · ' + euro(sell), () =>
          pay(-sell, () => {
            Object.assign(car, changeLevel(n - 1))
            render()
          }),
        )
      if (n < 3)
        end +=
          !s.boost && ['wastegate', 'blowoff', 'intercooler'].includes(part.id)
            ? 'Instala sobrealimentación primero'
            : hot('Instalar · ' + euro(price), () =>
                pay(
                  price,
                  () => {
                    Object.assign(car, changeLevel(n + 1))
                    render()
                  },
                  part.name + ' · Nivel ' + (n + 1),
                ),
              )
      if (
        !n &&
        [
          'intake',
          'filter',
          'headers',
          'exhaust',
          'tires',
          'flywheel',
          'gearbox',
          'cams',
          'diff',
          'suspension',
        ].includes(part.id)
      ) {
        const cost = Math.ceil(price * 0.45)
        end += btn('Usada al 75 % · ' + euro(cost), () =>
          pay(
            cost,
            () => {
              car.parts[part.id] = 1
              car.used = { ...car.used, [part.id]: 25 }
              render()
            },
            'Pieza usada instalada',
          ),
        )
      }
    } else if (tab === 1) {
      const list = [
        { ...cars.find((m) => m.id === car.id)!, name: 'Motor original', id: '' },
        ...swaps,
      ].filter((x) => isFinite(swapCost(car, x.id)) && x.id !== car.swap)
      const m = list[sel],
        cost = swapCost(car, m.id),
        next = { ...car, swap: m.id, tune: baseTune(car.id, m.id) }
      proposed=next;caption=m.name;feature='swap'
      head +=
        '<small>Compatibles · Incluye adaptación y montaje. Sustituye el motor y reinicia los ajustes.</small>'
      main = list
        .map((x, i) =>
          btn(
            x.name + '<span>' + euro(swapCost(car, x.id)) + '</span>',
            () => {
              sel = i
              render()
            },
            sel === i ? 'active' : '',
          ),
        )
        .join('')
      foot='<h3>'+m.name+' · '+m.cc+' cc</h3>'+m.engine+' · '+m.hp+' CV de serie · '+m.nm+' Nm'
      end = hot('Montar · ' + euro(cost), () =>
        pay(
          cost,
          () => {
            Object.assign(car, next)
            change(1)
            view(car)
          },
          'Motor montado',
        ),
      )
    } else if (tab === 2) {
      preview = draft
      proposed=draft;caption='Ajustes';feature='limit'
      const t = draft.tune
      const slider = (
        k: string,
        v: number,
        name: string,
        min: number,
        max: number,
        step: number,
        u: string,
      ) =>
        `<label class="item" style="display:block"><div class="split">${name}<span>${v} ${u}</span></div><input type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-tune="${k}" data-unit="${u}"></label>`
      main =
        Object.entries(ranges)
          .map(([k, [name, a, b, d, u]]) => slider(k, Number(t[k as keyof Tune]), name, a, b, d, u))
          .join('') +
        t.gears.map((n, i) => slider(String(i), n, 'Marcha ' + (i + 1), 0.4, 5, 0.01, '')).join('')
      foot =
        '<div id="risk"></div><small>Turbo a 0 = automático. Presión y nitro requieren el equipo instalado.</small>'
      end =
        '<div class="row">' +
        btn('De serie', () => {
          draft.tune = baseTune(car.id, car.swap)
          render()
        }) +
        hot('Guardar ajustes', () => {
          car.tune = clone(draft).tune
          refresh()
          notice('Ajustes guardados')
        }) +
        '</div>'
      queueMicrotask(() => {
        const update = () => {
          const a = stats(draft)
          document.querySelector('#risk')!.textContent =
            a.hp + ' CV · ' + a.boost.toFixed(2) + ' bar · Riesgo ' + Math.round(a.risk * 100) + ' %'
        }
        update()
        document.querySelectorAll<HTMLInputElement>('[data-tune]').forEach(
          (x) =>
            (x.oninput = () => {
              const k = x.dataset.tune!
              if (Number.isInteger(+k)) t.gears[+k] = +x.value
              else (t as any)[k] = +x.value
              x.parentElement!.querySelector('span')!.textContent = x.value + ' ' + x.dataset.unit
              update()
              lab?.update(draft,Number.isInteger(+k)?'gear':k,ranges[k]?.[0]||'Marcha '+(+k+1))
            }),
        )
      })
    } else {
      proposed={...car,damage:0,used:{}};caption='Revisión completa';feature='repair'
      const repair = Math.ceil(car.damage * s.price * 0.004),
        fuel = Math.ceil(100 - car.fuel)
      main =
        field('Daño', car.damage.toFixed(1) + ' %') +
        field('Combustible', Math.floor(car.fuel) + ' %') +
        field('Riesgo mecánico', Math.round(s.risk * 100) + ' %')
      if (repair)
        main += hot('Reparar · ' + euro(repair), () =>
          pay(repair, () => {
            car.damage = 0
            render()
          }),
        )
      if (car.used && Object.keys(car.used).length) {
        const renewal = Object.keys(car.used).reduce(
          (total, k) => total + Math.ceil(parts.find((x) => x.id === k)!.price * 0.55),
          0,
        )
        main += btn('Renovar piezas · ' + euro(renewal), () =>
          pay(renewal, () => {
            car.used = {}
            render()
          }),
        )
      }
      if (car.fuel < 1 && p.money < fuel)
        main += btn('Reserva de emergencia · 5 %', () => {
          car.fuel = 5
          refresh()
        })
      if (fuel)
        main += btn('Repostar · ' + euro(fuel), () =>
          pay(fuel, () => {
            car.fuel = 100
            render()
          }),
        )
      foot =
        'El daño reduce la potencia. Refuerza el bloque y mejora la alimentación antes de subir la presión.'
    }
  }
  if(page==='shop'){
    lab=comparison(car,proposed,caption,feature,view)
    return '<div class="tuning">'+lab.body+'<section class="shop-panel">'+head+'<div class="list">'+main+'</div><div class="part-note">'+foot+'</div><div class="buys">'+end+'</div></section></div>'
  }
  if (page === 'market')
    queueMicrotask(() =>
      document.querySelectorAll<HTMLCanvasElement>('[data-mini]').forEach((el) => {
        const id = el.dataset.mini!
        drawCar(el.getContext('2d')!, tab===0?p.owned[Number(el.dataset.index)]:createCar(id), 124, 83, 224)
      }),
    )
  return (
    info(stats(preview)) +
    '<div class="footer">' +
    foot +
    '</div><div class="panel side">' +
    head +
    '<div class="list">' +
    main +
    '</div>' +
    end +
    '</div>'
  )
}
export function service() {
  tab = 3
}
