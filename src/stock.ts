import { baseTune, cars, parts, stats, swapPlan, swaps, partLabel, partInfo } from './physics'
import { comparison } from './compare'
import { diagnosis, engineParts, repair } from './condition'
import { createCar, euro, notice, p } from './state'
import { btn, hot, pay, tabs } from './ui'
import type { Car } from './types'
import './stock.css'

// El soporte usa el formato Car para aprovechar la misma física y el visor 3D.
// El id del soporte solo sirve para identificar motores de origen y hacer pruebas.
const kit = parts.filter((x) => x.group !== 'Transmisión' && x.group !== 'Chasis' && x.id !== 'nitro')
const engineKeys = new Set(kit.map((x) => x.id))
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
  const support = swapPlan(body, id) ? body : cars.map((c) => createCar(c.id)).find((c) => swapPlan(c, id))!
  const motor = createCar(support.id)
  motor.swap = id
  motor.tune = baseTune(support.id, id)
  return motor
}
function fit(body: Car, motor: Car) {
  const code = stats(motor).engine
  const original = cars.find((c) => c.id === body.id)!
  const id = original.engine === code ? '' : motor.swap || swaps.find((s) => s.engine === code)?.id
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
function unitPrice(motor: Car) {
  const s = stats(motor)
  return swaps.find((x) => x.engine === s.engine)?.price ?? Math.max(500, Math.round(s.price * 0.18))
}
function resale(motor: Car) {
  const additions = kit.reduce((v, k) => {
    const n = motor.parts[k.id] || 0
    return v + ((k.price * n * (n + 1)) / 2) * (motor.used?.[k.id] ? 0.12 : 0.36)
  }, 0)
  const worst = Math.max(...diagnosis(motor).map((x) => x.wear), 0)
  return Math.floor((unitPrice(motor) * 0.42 + additions) * (1 - worst * 0.007))
}
let mode = 0,
  index = 0,
  edit = 0,
  component = 0
export function resetStock() {
  mode = index = edit = component = 0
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
  function show(tab: number, i = 0, next = 0) {
    mode = tab
    index = i
    edit = next
    component = 0
    render()
    const list = document.querySelector<HTMLElement>('.stock .list')
    if (list) list.scrollTop = list.querySelector<HTMLElement>('.active')?.offsetTop || 0
  }
  const list =
    mode === 2
      ? p.motors
      : swaps
          .filter((x) => mode === 1 || (x.id !== car.swap && swapPlan(car, x.id)))
          .map((x) => fresh(car, x.id))
  if (mode === 0 && car.swap) list.unshift(createCar(car.id))
  const selected = list[index]
  if (!selected && list.length) return stockAfterReset(car, head, render, view)
  head += tabs(['Compatibles', 'Tienda', 'Almacén ' + p.motors.length], mode, show)
  function chooseMotor(i: number) {
    index = i
    render()
  }
  function purchase(candidate: Car, cost: number) {
    if (p.motors.length >= 50) return notice('Almacén lleno · Vende un motor primero')
    pay(
      cost,
      () => {
        p.motors.push(candidate)
        show(2, p.motors.length - 1)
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
      btn('‹ Almacén', () => show(2, index)) +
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
      const blocker =
        ['intercooler', 'wastegate', 'blowoff'].includes(key) && !s.boost
          ? 'Necesitas sobrealimentación'
          : ['turbo', 'twin', 'supercharger'].includes(key) &&
              ['turbo', 'twin', 'supercharger'].some((other) => other !== key && selected.parts[other])
            ? 'Desmonta el kit de presión existente'
            : ''
      const updated = unit(selected)
      if (n < 3 && !blocker) {
        updated.parts[key] = n + 1
        delete updated.used![key]
        repair(updated, key)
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
    }
  } else {
    rows = list
      .map((motor, i) => {
        const s = stats(motor),
          fitment = fit(car, motor)
        const name =
          swaps.find((x) => x.id === motor.swap)?.name ?? (mode === 0 ? 'Motor original' : s.engine)
        const suffix = mode === 2 ? '#' + (i + 1) + ' · ' : ''
        const price =
          mode === 2 ? s.hp + ' CV' : euro(unitPrice(motor) + (mode === 0 ? fitment!.plan.installation : 0))
        return btn(
          '<span>' + suffix + name + '</span><span>' + price + '</span>',
          () => chooseMotor(i),
          index === i ? 'active' : '',
        )
      })
      .join('')
    const fitment = fit(car, selected),
      s = stats(selected)
    label = s.engine
    if (fitment) prediction = fitment.result
    else {
      reference = createCar(selected.id)
      prediction = selected
    }
    const price = unitPrice(selected)
    const status = fitment
      ? '<span class="green">' + fitment.plan.difficulty + '</span>'
      : '<span class="gold">Incompatible con ' + current.name + '</span>'
    description = '<h3>' + s.engine + ' · ' + s.cc + ' cc · ' + s.hp + ' CV · ' + s.nm + ' Nm</h3>' + status
    if (fitment) {
      description +=
        ' · Mano de obra ' +
        euro(fitment.plan.installation) +
        '<details><summary>Adaptaciones y destino</summary>' +
        fitment.plan.items.join(' · ') +
        '<br>Se guarda el ' +
        current.engine +
        ' con sus piezas y desgaste.</details>'
    } else description += '<br>Prueba de referencia en ' + s.name
    if (mode === 1) {
      actions = hot('Comprar suelto · ' + euro(price), () => purchase(selected, price))
      const used = unit(selected)
      used.wear = { oil: 58, injectors: 42, crank: 72, pump: 23 }
      if (s.boost) used.wear.turbo = 54
      const usedCost = Math.ceil(price * 0.45)
      actions += btn('Usado · ' + euro(usedCost), () => {
        if (
          confirm(
            '¿Comprar el ' +
              s.engine +
              ' para restaurar por ' +
              euro(usedCost) +
              '? Cigüeñal al 72 % de desgaste.',
          )
        )
          purchase(used, usedCost)
      })
    } else {
      if (mode === 2) {
        actions = btn('Preparar', () => show(2, index, 1)) + btn('Revisar', () => show(2, index, 2))
        const offer = resale(selected)
        actions += btn('Vender', () => {
          if (confirm('¿Vender el motor ' + s.engine + ' con todas sus piezas por ' + euro(offer) + '?'))
            pay(
              -offer,
              () => {
                p.motors.splice(index, 1)
                show(2)
              },
              'Motor vendido',
            )
        })
      }
      if (fitment) {
        const cost = fitment.plan.installation + (mode === 2 ? 0 : price)
        actions += hot('Montar · ' + euro(cost), () => {
          if (mode !== 2 && p.motors.length >= 50) return notice('Deja espacio para el motor saliente')
          pay(
            cost,
            () => {
              const removed = unit(car)
              if (mode === 2) p.motors[index] = removed
              else p.motors.push(removed)
              Object.assign(car, fitment.result)
              show(0)
              view(car)
            },
            'Motor montado · ' + current.engine + ' en el almacén',
          )
        })
      }
    }
  }
  const lab = comparison(reference, prediction, label, feature, view)
  return (
    '<div class="tuning">' +
    lab.body +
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
function stockAfterReset(...args: Parameters<typeof stock>): string {
  resetStock()
  return stock(...args)
}
