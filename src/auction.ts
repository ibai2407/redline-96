import { stats } from './physics'
import type { Car } from './types'
import { euro, notice, p } from './state'
import { btn, hot, pay } from './ui'

let bid = 0
let lot = ''
let ceiling = 0
let lastBidder = ''

/** One local ascending auction. Competing garages each have a spending limit. */
export function auction(car: Car, go: (page: string) => void, render: () => void) {
  const model = stats(car),
    id = car.id + '-' + p.races
  const step = Math.ceil((model.price * 0.03) / 25) * 25
  if (lot !== id) {
    lot = id
    bid = Math.round(model.price * 0.61)
    ceiling = Math.floor(model.price * (0.68 + ((model.year + p.races * 5) % 14) / 100))
    lastBidder = 'Reserva'
  }
  const offer = bid + step
  const take = () => {
    if (p.owned.length >= p.space) return notice('Amplía el garaje para comprar otro coche')
    if (offer > p.money) return notice('Te faltan ' + euro(offer - p.money))
    if (offer + step <= ceiling) {
      bid = offer + step
      lastBidder = lastBidder === 'Box 7' ? 'Itsas Motor' : 'Box 7'
      return render()
    }
    pay(
      offer,
      () => {
        lot = ''
        p.owned.push(car)
        p.active = car.id
        go('garage')
      },
      'Subasta ganada · ' + model.name,
    )
  }
  return {
    foot:
      '<h3>' +
      model.name +
      '</h3>Valor en el mercado · ' +
      euro(model.price) +
      '<br><small>Estado ' +
      (100 - car.damage) +
      ' % · Revisión ' +
      euro(Math.ceil(car.damage * model.price * 0.004)) +
      '</small>',
    main:
      '<h3>Lonja de Urdibai</h3><p>Un lote por carrera. Compites contra dos talleres locales. Si ninguno mejora tu oferta, te llevas el coche.</p><div class="item">' +
      lastBidder +
      '<span class="gold">' +
      euro(bid) +
      '</span></div><div class="item">Incremento ' +
      euro(step) +
      '</div>',
    end: hot('Pujar · ' + euro(offer), take) + btn('Salir de la subasta', () => go('garage')),
  }
}
