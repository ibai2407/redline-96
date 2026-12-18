import { baseTune, cars, engineMass, parts, stats, swapPlan, swaps, partLabel, partInfo } from './physics'
import { comparison } from './compare'
import { diagnosis, engineParts, repair } from './condition'
import { createCar, euro, notice, p, motorCapacity } from './state'
import { btn, hot, pay, tabs } from './ui'
import type { Car } from './types'
import { cleanQuery, swapCatalog } from './swapCatalog'
import { architecture, aspirated, motorArt } from './swapArt'
import { budget, swapBench } from './swapBench'
import { swapViewer } from './swapViewer'
import './stock.css'

// El soporte usa el formato Car para aprovechar la misma física y el visor 3D.
// El id del soporte solo sirve para identificar motores de origen y hacer pruebas.
const kit = parts.filter((x) => x.group !== 'Transmisión' && x.group !== 'Chasis' && x.id !== 'nitro')
// Gasket and timing can wear without an upgrade installed. Both must follow the engine.
const engineKeys = new Set([...engineParts, ...kit.map((x) => x.id)])
// Todos los kits de sobrealimentación comparten el sistema de diagnóstico R02.
export function wearKey(id: string) {
  return id === 'twin' || id === 'supercharger' ? 'turbo' : id
}
type Entries = Record<string, number>
function choose(entries: Entries = {}, motor = true): Entries {
  return Object.fromEntries(Object.entries(entries).filter(([id]) => engineKeys.has(id) === motor))
}
function unit(source: Car): Car {
  const m = createCar(source.id)
  m.swap = source.swap
  const { limit, boost, launch, mixture, ecuTrim } = source.tune
  m.tune = {
    ...baseTune(m.id, m.swap),
    limit,
    boost,
    launch,
    mixture,
    ecuTrim,
  }
  m.parts = choose(source.parts)
  m.wear = choose(source.wear)
  m.used = choose(source.used)
  return m
}
function fresh(body: Car, id: string) {
  const support = swapPlan(body, id) ? body : createCar(cars.find((c) => swapPlan(createCar(c.id), id))!.id)
  const motor = createCar(support.id)
  motor.swap = id
  motor.tune = baseTune(support.id, id)
  return motor
}
function fit(body: Car, motor: Car) {
  const donor = swaps.find((m) => m.id === motor.swap) ?? cars.find((m) => m.id === motor.id)!
  // Several physically different factory trims share a short engine name.
  // Never obtain the stronger tune simply by moving the unit to another shell.
  const same = (m: (typeof cars)[number]) =>
    m.engine === donor.engine && m.hp === donor.hp && m.nm === donor.nm && m.limit === donor.limit
  const original = cars.find((c) => c.id === body.id)!
  const id = same(original) ? '' : motor.swap || swaps.find(same)?.id
  if (id === undefined) return null
  const { limit, boost, launch, mixture, ecuTrim } = motor.tune
  const result: Car = {
    ...body,
    swap: id,
    tune: { ...body.tune, limit, boost, launch, mixture, ecuTrim },
    parts: { ...choose(body.parts, false), ...choose(motor.parts) },
    wear: { ...choose(body.wear, false), ...choose(motor.wear) },
    used: { ...choose(body.used, false), ...choose(motor.used) },
  }
  // Costes de adaptación según la caja receptora y la refrigeración entrante.
  const plan = swapPlan({ ...body, parts: result.parts }, id)
  if (!plan) return null
  if (!plan.installation) {
    plan.installation = 450
    plan.items.push('Sustitución +450 €')
  }
  return { result, plan }
}
function usedMotor(motor: Car) {
  const used = unit(motor)
  used.wear = { oil: 58, injectors: 42, crank: 72, pump: 23 }
  if (stats(motor).boost) used.wear.turbo = 54
  return used
}
function unitPrice(motor: Car) {
  const s = stats(motor)
  return swaps.find((x) => x.engine === s.engine)?.price ?? Math.max(500, Math.round(s.price * 0.18))
}
function resale(motor: Car) {
  const additions = kit.reduce((v, k) => {
    const n = motor.parts[k.id] || 0
    return v + ((k.price * n * (n + 1)) / 2) * (motor.used?.[k.id] ? 0.12 : 0.36)
  }, 0)
  const worst = Math.max(...diagnosis(motor).filter((x) => engineParts.includes(x.id)).map((x) => x.wear), 0)
  return Math.floor((unitPrice(motor) * 0.42 + additions) * (1 - worst * 0.007))
}
function reliability(motor: Car) {
  const worst = Math.max(...diagnosis(motor).filter((x) => engineParts.includes(x.id)).map((x) => x.wear), 0)
  return Math.max(0, Math.round(100 - worst))
}
function motorMass(motor: Car) {
  const s = stats(motor)
  const spec = swaps.find((x) => x.id === motor.swap) ?? cars.find((x) => x.id === motor.id)!
  return Math.round(engineMass(spec) + (motor.parts.block ? 1.2 * motor.parts.block : 0) - (motor.parts.flywheel ? 2 * motor.parts.flywheel : 0) + 10 * (motor.parts.turbo || 0) + 14 * (motor.parts.twin || 0) + 11 * (motor.parts.supercharger || 0))
}
function compatibleGarageNames(motor: Car) {
  return p.owned
    .filter((owned) => owned.swap !== motor.swap && fit(owned, motor))
    .map((owned) => stats(owned).name)
}
let query = cleanQuery()
let detail = false, analysis = false
let mode = 1,
  index = 0,
  edit = 0,
  component = 0,
  destination = 0
export function resetStock() {
  mode = 1
  index = edit = component = destination = 0
  query = cleanQuery()
  detail = analysis = false
}

export function stock(car: Car, head: string, render: () => void, view: (car: Car) => void) {
  const current = stats(car)
  let reference = car,
    prediction = car,
    label = 'Almacén',
    feature = 'swap',
    rows = '',
    description = '',
    actions = ''
  function show(tab: number, i = 0, next = 0, sheet = false) {
    if (mode !== tab) query = cleanQuery()
    detail = sheet
    analysis = false
    mode = tab
    index = i
    edit = next
    component = 0
    render()
    const list = document.querySelector<HTMLElement>('.stock .list')
    if (list) list.scrollTop = list.querySelector<HTMLElement>('.active')?.offsetTop || 0
  }
  const workshopNav = head
  const stockNav = tabs(
    ['Compatibles', 'Tienda', 'Almacén ' + p.motors.length + '/' + motorCapacity, 'Recambios ' + p.spares.length],
    mode,
    (i) => show(i),
  )
  head += stockNav
  if (mode === 3) return spares(car, head, render, view, show)
  const list =
    mode === 2
      ? p.motors
      : swaps
          .filter((x) => mode === 1 || (x.id !== car.swap && swapPlan(car, x.id)))
          .map((x) => fresh(car, x.id))
  if (mode === 0 && car.swap) list.unshift(createCar(car.id))
  const usedOffer = mode === 1 && component === 1
  const condition = mode === 1 ? tabs(['Nuevo', 'Usado · 45 %'], component, (i) => {
    component = i
    render()
  }) : ''
  const offered = list[index] ?? list[0]
  const selected = usedOffer ? usedMotor(offered) : offered
  function selectMotor(i: number) {
    detail = true
    analysis = false
    index = i
    render()
  }
  function purchase(candidate: Car, cost: number) {
    if (p.motors.length >= motorCapacity) return notice('Almacén lleno · Vende un motor primero')
    pay(
      cost,
      () => {
        p.motors.push(candidate)
        show(2, p.motors.length - 1, 0, true)
      },
      'Motor guardado en el almacén',
    )
  }
  if (!selected) {
    rows =
      '<h3>Tu primer proyecto</h3><p>Compra un motor suelto en la tienda o cambia el de tu coche. El motor retirado se guarda con todas sus mejoras.</p>'
    actions = hot('Ver motores sueltos', () => show(1))
    description = '50 puestos para proyectos. Puedes prepararlos antes de tener el coche compatible.'
  } else if (edit) {
    const fitment = fit(car, selected)
    reference = fitment?.result ?? selected
    prediction = reference
    const s = stats(selected)
    head +=
      '<div class="stock-section">' +
      btn('‹ Almacén', () => show(2, index, 0, true)) +
      '<strong>' +
      s.engine +
      '</strong>' +
      btn(edit === 1 ? 'Diagnóstico' : 'Preparar', () => show(2, index, edit === 1 ? 2 : 1)) +
      '</div>'
    if (edit === 1) {
      const menu = kit.filter(
        (part) => s.sound !== 'rotary' || !['pistons', 'rods', 'crank', 'cams', 'head'].includes(part.id),
      )
      const part = menu[component],
        key = part.id,
        n = selected.parts[key] || 0
      feature = key
      label = part.name
      rows = menu
        .map(({ name, id }, i) =>
          btn(
            name + '<span>' + partLabel(id, selected.parts[id] || 0) + '</span>',
            () => {
              component = i
              render()
            },
            i === component ? 'active' : '',
          ),
        )
        .join('')
      const blocker = requirement(selected, key)
      const updated = unit(selected)
      if (n < 3 && !blocker) {
        updated.parts[key] = n + 1
        delete updated.used![key]
        repair(updated, wearKey(key))
        prediction = fit(car, updated)?.result ?? updated
        const cost = part.price * (n + 1)
        actions = hot('Mejorar · ' + euro(cost), () =>
          pay(
            cost,
            () => {
              Object.assign(selected, updated)
              render()
            },
            'Mejora instalada en el almacén',
          ),
        )
      }
      description =
        '<h3>' +
        part.name +
        ' · ' +
        partLabel(key, Math.min(3, n + 1)) +
        '</h3>' +
        (blocker || (n === 3 ? 'Nivel máximo' : partInfo(key, n + 1)))
      actions += storePart(selected, key, render)
      if (n)
        actions += btn('Vender nivel', () => {
          const refund = Math.floor(part.price * n * (selected.used?.[key] ? 0.2 : 0.48))
          if (confirm('¿Vender este nivel por ' + euro(refund) + '?'))
            pay(-refund, () => {
              selected.parts[key] = n - 1
              if (selected.used) delete selected.used[key]
              render()
            })
        })
    } else {
      const faults = diagnosis(selected).filter((f) => engineParts.includes(f.id))
      const fault = faults[component]
      feature = 'repair'
      label = 'Diagnóstico'
      rows = faults
        .map(({ name, code, wear }, i) =>
          btn(
            '<span>' +
              code +
              ' · ' +
              name +
              '</span><span class="' +
              (wear >= 60 ? 'gold' : '') +
              '">' +
              wear.toFixed(1) +
              ' %</span>',
            () => {
              component = i
              render()
            },
            i === component ? 'active' : '',
          ),
        )
        .join('')
      description = '<h3>' + fault.name + ' · Desgaste ' + fault.wear.toFixed(1) + ' %</h3>' + fault.symptom
      const total = faults.reduce((sum, f) => sum + f.cost, 0)
      if (fault.cost) {
        const fixed = unit(selected)
        repair(fixed, fault.id)
        prediction = fit(car, fixed)?.result ?? fixed
        actions = hot('Reparar · ' + euro(fault.cost), () =>
          pay(
            fault.cost,
            () => {
              repair(selected, fault.id)
              component = 0
              render()
            },
            'Componente reparado',
          ),
        )
      }
      if (total)
        actions += btn('Reconstruir · ' + euro(total), () =>
          pay(
            total,
            () => {
              selected.wear = {}
              component = 0
              render()
            },
            'Motor reconstruido',
          ),
        )
      actions += btn('Banco 3D', () => view(selected))
    }
  } else if (!detail) {
    const installed = new Set(p.owned.map((c) => stats(c).engine))
    const stored = new Set(p.motors.map((c) => stats(c).engine))
    const entries = list.map((motor) => {
      const offer = usedOffer ? usedMotor(motor) : motor
      const s = stats(offer)
      const donor = swaps.find((x) => x.id === motor.swap)
      const maker = motor.swap === 'ls1' ? 'Chevrolet' : (donor?.name ?? s.name).split(' ')[0]
      return {
        motor: offer,
        title: donor?.name ?? (mode === 0 ? 'Original' : s.engine),
        maker,
        price: mode === 2 ? resale(offer) : Math.ceil(unitPrice(offer) * (usedOffer ? .45 : 1)),
        compatible: !!fit(car,offer),
        owned: stored.has(s.engine) ? 'En almacén' : installed.has(s.engine) ? 'Instalado' : '',
        mass: motorMass(offer),
      }
    })
    const summary = mode === 2 ? 'Valor de venta' : 'Precio sin montaje'
    const heading = '<div class="swap-nav">' + workshopNav + stockNav + '</div>' +
      '<div class="swap-title"><strong>SWAPS</strong><span>' + current.name + ' · ' + current.engine +
      '</span><small>' + summary + '</small>' + condition + '</div>'
    return swapCatalog(entries,heading,query,selectMotor,mode === 2)
  } else {
    const fitment = fit(car, selected)
    const trial = fitment?.result ?? selected
    const plan = fitment?.plan
    const spec = stats(selected)
    const donor = swaps.find((x) => x.id === selected.swap)
    const name = donor?.name ?? (mode === 0 ? 'Motor original' : spec.name.split(' ')[0])
    const price = mode === 2 ? 0 : Math.ceil(unitPrice(selected) * (usedOffer ? .45 : 1))
    const costs = budget(plan)
    const total = price + (plan?.installation || 0)
    const close = () => { detail = analysis = false; render() }
    if (analysis) {
      const lab = comparison(car, trial, spec.engine, 'swap', view)
      return '<div class="swap-analysis">' + btn('‹ Ficha de motor', () => { analysis = false; render() }) +
        lab.body + '</div>'
    }
    if (mode === 2) {
      const offer = resale(selected)
      actions = btn('Preparar', () => show(2,index,1)) + btn('Revisar', () => show(2,index,2)) +
        btn('Vender', () => {
          if (confirm('¿Vender el motor ' + spec.engine + ' con todas sus piezas por ' + euro(offer) + '?'))
            pay(-offer, () => {
              p.motors.splice(index,1)
              query = cleanQuery()
              show(2)
            },'Motor vendido')
        })
    } else {
      actions = btn((usedOffer ? 'Comprar usado' : 'Comprar suelto') + ' · ' + euro(price),
        () => purchase(selected,price), plan ? '' : 'hot')
    }
    if (fitment) {
      actions += btn(mode === 2 ? 'Montar' : 'Comprar y montar', () => {
        if (mode !== 2 && p.motors.length >= motorCapacity) return notice('Deja espacio para el motor saliente')
        pay(total, () => {
          const removed = unit(car)
          if (mode === 2) p.motors[index] = removed
          else p.motors.push(removed)
          Object.assign(car,fitment.result)
          show(0)
          view(car)
        },'Motor montado · ' + current.engine + ' en el almacén')
      },'hot swap-install')
    }
    const bill = (label: string, value: string) => '<div><small>' + label + '</small><b>' + value + '</b></div>'
    const conditionNote = usedOffer ? ' · Reconstrucción ' + euro(diagnosis(selected).reduce((sum,f) => sum + f.cost,0)) : ''
    return '<section class="swap-sheet"><header>' +
      btn('‹ Volver', close,'swap-return') +
      '<div><strong>' + name + (name.includes(spec.engine) ? '' : ' · ' + spec.engine) + '</strong>' +
      '<span>' + architecture(spec) + ' · ' + spec.cc + ' cc · ' + aspirated(selected,spec) + conditionNote + '</span></div>' +
      condition + '</header><div class="swap-columns">' +
      swapViewer(trial,motorArt(selected),view) +
      swapBench(car,trial,plan,compatibleGarageNames(selected),usedOffer,motorMass,reliability,() => { analysis = true; render() }) +
      '</div><footer><div class="swap-bill">' +
      bill('Motor',mode === 2 ? 'En propiedad' : euro(price)) +
      bill('Instalación',plan ? euro(costs.installation) : '—') +
      bill('Adaptaciones',plan ? euro(costs.adaptations) : '—') +
      bill('Total',plan || mode !== 2 ? euro(total) : '—') +
      bill('Disponible',euro(p.money)) +
      '</div><div class="swap-buy">' + actions + '</div></footer></section>'
  }
  return stockBody(
    comparison(reference, prediction, label, feature, view).body,
    head,
    rows,
    description,
    actions,
  )
}
function stockBody(
  analysis: string,
  head: string,
  rows: string,
  description: string,
  actions: string,
) {
  return (
    '<div class="tuning">' +
    analysis +
    '<section class="shop-panel stock">' +
    head +
    '<div class="list">' +
    rows +
    '</div><div class="part-note">' +
    description +
    '</div><div class="buys">' +
    actions +
    '</div></section></div>'
  )
}

type Spare = (typeof p.spares)[number]
function installed(car: Car, id: string): Spare {
  return { id, level: car.parts[id] || 0, used: car.used?.[id] || 0, wear: car.wear?.[wearKey(id)] || 0 }
}
function replace(car: Car, part: Spare) {
  const { id, level, wear, used } = part
  const next = { ...car, parts: { ...car.parts }, wear: { ...car.wear }, used: { ...car.used } }
  if (level) next.parts[id] = level
  else delete next.parts[id]
  if (used) next.used[id] = used
  else delete next.used[id]
  if (wear) next.wear[wearKey(id)] = wear
  else delete next.wear[wearKey(id)]
  return next
}
export function storePart(car: Car, id: string, render: () => void) {
  const piece = installed(car, id)
  if (!piece.level) return ''
  return btn('Desmontar', () => {
    if (p.spares.length >= 200) return notice('Almacén lleno · Vende un recambio')
    const cost = diagnosis(car).find((f) => f.id === wearKey(id))?.cost || 0
    if (
      cost &&
      !confirm('¿Preparar el recambio de serie por ' + euro(cost) + ' y guardar la pieza desmontada?')
    )
      return
    pay(
      cost,
      () => {
        p.spares.push(piece)
        Object.assign(car, replace(car, { id, level: 0, wear: 0, used: 0 }))
        render()
      },
      'Recambio guardado en Swaps',
    )
  })
}
export function requirement(target: Car, key: string) {
  const s = stats(target)
  if (s.sound === 'rotary' && ['pistons', 'rods', 'crank', 'cams', 'head'].includes(key))
    return 'El rotativo no usa este componente'
  if (['intercooler', 'wastegate', 'blowoff'].includes(key) && !s.boost) return 'Necesitas sobrealimentación'
  const pressure = ['turbo', 'twin', 'supercharger']
  if (pressure.includes(key) && pressure.some((other) => other !== key && target.parts[other]))
    return 'Desmonta el kit de presión existente'
  return ''
}

function spares(
  car: Car,
  head: string,
  render: () => void,
  view: (car: Car) => void,
  show: (tab: number, i?: number, next?: number) => void,
) {
  const buying = edit === 1
  const secondHand = component === 3
  // La oferta cambia tras correr. El campo used reduce el rendimiento de
  // primer nivel igual que en el taller. wear corresponde al uso posterior.
  const list = buying
    ? parts.map(({ id }, i) => ({
        id,
        level: secondHand ? 1 : component + 1,
        wear: 0,
        used: secondHand ? 20 + ((p.races * 7 + i * 13) % 31) : 0,
      }))
    : p.spares
  const selected = list[index]
  if (!p.motors[destination - 1]) destination = 0
  const target = destination === 0 ? car : p.motors[destination - 1]
  const name = stats(target)
  const targetNames = [
    'Coche · ' + stats(car).name,
    ...p.motors.map((c, i) => '#' + (i + 1) + ' · ' + stats(c).engine),
  ]
  const choose = btn(buying ? 'Mis recambios' : 'Comprar pieza', () => show(3, 0, buying ? 0 : 1))
  head +=
    '<div class="stock-section">' +
    choose +
    '<select id="spare-target" aria-label="Destino del recambio">' +
    targetNames
      .map(
        (x, i) =>
          '<option value="' + i + '" ' + (i === destination ? 'selected' : '') + '>' + x + '</option>',
      )
      .join('') +
    '</select></div>'
  queueMicrotask(() => {
    const el = document.querySelector<HTMLSelectElement>('#spare-target')
    if (el)
      el.onchange = () => {
        destination = +el.value
        render()
      }
  })
  if (buying)
    head += tabs(['Nivel 1', 'Nivel 2', 'Nivel 3', 'Ocasión'], component, (i) => {
      component = i
      render()
    })
  const price = (part: Spare) =>
    (parts.find((x) => x.id === part.id)!.price * part.level * (part.level + 1)) / 2
  const offerPrice = (part: Spare) =>
    part.used ? Math.ceil(price(part) * (0.55 - part.used * 0.004)) : price(part)
  const def = (part: Spare) => parts.find((x) => x.id === part.id)!
  const reference = destination ? (fit(car, target)?.result ?? target) : target
  let prediction = reference,
    heading = 'Recambios',
    description = 'Desmonta una mejora del coche o del motor para guardarla aquí.',
    actions = ''
  let rows = list
    .map((part, i) =>
      btn(
        '<span>' +
          def(part).name +
          ' · ' +
          part.level +
          '</span><span>' +
          (buying ? euro(offerPrice(part)) : partLabel(part.id, part.level)) +
          '</span>',
        () => {
          index = i
          render()
        },
        index === i ? 'active' : '',
      ),
    )
    .join('')
  if (!selected)
    rows =
      '<h3>Estantería vacía</h3><p>Guarda hasta 200 recambios. Puedes montarlos en el coche activo o en un motor del almacén.</p>'
  else {
    const { id, level, wear, used } = selected
    heading = def(selected).name
    const blocked =
      destination && !engineKeys.has(id) ? 'Esta pieza se monta en el coche' : requirement(target, id)
    const prev = installed(target, id)
    const next = replace(target, selected)
    if (!blocked) prediction = destination ? (fit(car, next)?.result ?? next) : next
    const detail = blocked
      ? '<span class="gold">' + blocked + '</span>'
      : used
        ? 'Rinde al ' + (100 - used) + ' % de nivel 1. La gráfica refleja esta pérdida.'
        : partInfo(id, level)
    const state = wear || used ? 'Estado ' + Math.round(100 - Math.max(wear, used)) + ' %' : 'Nueva'
    description = '<h3>' + partLabel(id, level) + ' · ' + state + '</h3>' + detail
    if (buying) {
      actions = hot('Guardar pieza · ' + euro(offerPrice(selected)), () => {
        if (p.spares.length >= 200) return notice('Almacén lleno · Vende un recambio')
        pay(
          offerPrice(selected),
          () => {
            p.spares.push(selected)
            show(3, p.spares.length - 1)
          },
          'Recambio guardado',
        )
      })
    } else {
      const offer = Math.floor(price(selected) * (used ? 0.23 : 0.53) * (1 - wear * 0.008))
      actions = btn('Vender · ' + euro(offer), () => {
        if (confirm('¿Vender ' + partLabel(id, level) + ' por ' + euro(offer) + '?'))
          pay(
            -offer,
            () => {
              p.spares.splice(index, 1)
              show(3)
            },
            'Recambio vendido',
          )
      })
      // Criterio de reparación igual que en el vehículo. Cobrar por renovar
      // el producto de ocasión y por corregir el desgaste mecánico.
      const quote = diagnosis(next).find((x) => x.id === wearKey(id))
      if ((used || wear) && (!wear || quote)) {
        const cost = (used ? Math.ceil(def(selected).price * 0.55) : 0) + (quote?.cost || 0)
        actions += btn('Restaurar · ' + euro(cost), () =>
          pay(
            cost,
            () => {
              p.spares[index] = { ...selected, wear: 0, used: 0 }
              render()
            },
            'Recambio restaurado',
          ),
        )
      }
      if (!blocked) {
        if (prev.level) description += '<br>Se guarda ' + partLabel(id, prev.level)
        actions += hot((prev.level ? 'Intercambiar' : 'Montar') + ' · ' + name.engine, () => {
          pay(
            0,
            () => {
              if (prev.level) p.spares[index] = prev
              else p.spares.splice(index, 1)
              Object.assign(target, next)
              show(3, Math.max(0, Math.min(index, p.spares.length - 1)))
            },
            'Recambio instalado en ' + name.engine,
          )
        })
      }
    }
  }
  return stockBody(
    comparison(reference, prediction, heading, selected?.id || 'swap', view).body,
    head,
    rows,
    description,
    actions,
  )
}
