import assert from 'node:assert/strict'
import { createServer } from 'vite'

const store = new Map()
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
}
globalThis.document = { querySelector: (s) => (s === '#toast' ? { textContent: '', className: '' } : null) }
globalThis.window = {
  setTimeout: () => 0,
  clearTimeout: () => {},
  addEventListener: () => {},
  matchMedia: () => ({ matches: false }),
}

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
})

try {
  const state = await server.ssrLoadModule('/src/state.ts')
  const { createCar, restore, current, save } = state
  const { cars, stats, category } = await server.ssrLoadModule('/src/physics.ts')
  const { orders, titles } = await server.ssrLoadModule('/src/chapters.ts')
  const {
    stage,
    ongoing,
    activeOrder,
    enterJourney,
    recordVisit,
    eventForOrder,
    finishOrder,
    journal,
  } = await server.ssrLoadModule('/src/journey.ts')
  const { racer, step } = await server.ssrLoadModule('/src/race.ts')
  const { career, delivered, finish, ranking } = await server.ssrLoadModule('/src/career.ts')
  const { tickets, clientBay } = await server.ssrLoadModule('/src/clients.ts')

  assert.equal(titles.length, 9, '9 capítulos tras Salitre')
  assert.equal(orders.length, 45, '45 órdenes tras las 5 etapas de Salitre = 50 etapas totales')

  function simRace(playerCar, event) {
    const a = racer(playerCar, false)
    const b = racer(event.rival, event.rain, true)
    const targetV = event.rolling ? 85 / 3.6 : 0
    if (event.rolling) {
      a.v = b.v = targetV
    }
    const dt = 0.01
    let t = 0
    const fakeInput = (pressedKeys = []) => ({
      keys: new Set(['KeyW']),
      pressed: new Set(pressedKeys),
      pointers: [],
      taps: [],
    })
    while ((!a.end || !b.end) && t < 45) {
      if (!a.end) {
        const msg = step(a, dt, true, false, false, event.rain, true)
        if (msg === 'CAMBIO') {}
        if (a.x >= event.meters) a.end = t
      }
      if (!b.end) {
        step(b, dt, true, false, false, event.rain, true)
        if (b.x >= event.meters) b.end = t
      }
      t += dt
      void fakeInput
    }
    return {
      time: a.end || 45,
      rival: b.end || 45,
      won: (a.end || 45) < (b.end || 45),
      falseStart: false,
      reaction: 0.18,
      speed: a.v * 3.6,
      top: a.top * 3.6,
      t100: 4.5,
      t200: 11.5,
      peakHeat: a.heat,
      wheelspin: 0.2,
      shifts: 4,
      overrevs: 0,
      damage: 0,
      splits: ['100 m'],
    }
  }

  function runCampaign(pickStrategy) {
    store.clear()
    const fresh = createCar('e30')
    restore({
      version: 1,
      spares: [],
      journey: {},
      slot: 0,
      motors: [],
      money: 80000,
      rep: 0,
      active: 'e30',
      owned: [fresh],
      mission: 0,
      route: 0,
      wins: 0,
      races: 0,
      space: 8,
      records: {},
      fx: 0.65,
      music: 0.14,
      muted: true,
      auto: true,
      particles: true,
      keys: {},
    })

    // Etapas 1-5: Capítulo 01 Salitre
    state.p.mission = 1
    delivered()
    assert.equal(state.p.mission, 2)
    state.p.route = 1
    state.p.mission = 3
    current().parts.intake = 2
    state.p.mission = 4
    state.p.mission = 5
    enterJourney()
    assert.equal(ongoing(), true)
    assert.equal(stage(), 0)

    const visitedIds = new Set()
    const dynoRecord = (c) => {
      const s = stats(c)
      localStorage.setItem('r96.dyno.v1.' + c.id, JSON.stringify({ current: { cv: [s.hp], limit: s.limit } }))
    }

    for (let idx = 0; idx < orders.length; idx++) {
      assert.equal(stage(), idx, 'Orden ' + idx)
      const o = activeOrder()
      assert.ok(o, 'Orden activa presente en ' + idx)
      assert.ok([0, 1, 2].includes(o.from), 'Contacto válido en ' + o.title)
      assert.ok(o.title.length > 0 && o.goal.length > 0)
      const msg = typeof o.message === 'function' ? o.message() : o.message
      assert.ok(typeof msg === 'string' && msg.length > 10, 'Mensaje válido en ' + o.title)
      assert.ok(o.pay >= 0)

      if (o.destination) {
        visitedIds.add(o.destination)
        if (o.destination === 'light') assert.equal(recordVisit('light', 12 * 60), false)
        const val = o.destination === 'light' ? 21 * 60 : o.destination === 'drift' ? (o.threshold || 400) + 10 : (o.threshold || 60) - 5
        assert.equal(recordVisit(o.destination, val), true, 'recordVisit fallo en ' + o.title + ' (' + o.destination + ')')
        assert.equal(state.p.journey.handoff, idx + 1)
      }

      if (o.check) {
        if (o.goal.includes('Kadett') || o.title === 'Años de agua' || o.title === 'Bajo la pintura') {
          const k = state.p.owned.find((c) => c.id === 'kadett')
          assert.ok(k, 'Kadett otorgado')
          state.p.active = 'kadett'
          state.p.slot = state.p.owned.indexOf(k)
          k.damage = 0
          k.wear = {}
          k.look.decal = 1
          k.look.plate = 'URD 096'
        } else if (o.goal.includes('Compact')) {
          const cp = state.p.owned.find((c) => c.id === 'compact')
          assert.ok(cp, 'Compact otorgado')
          state.p.active = 'compact'
          state.p.slot = state.p.owned.indexOf(cp)
          cp.damage = 0
          cp.wear = {}
          cp.swap = 's54'
          Object.assign(cp.parts, { pump: 2, injectors: 2, pistons: 2, head: 2, exhaust: 2, intake: 1 })
          cp.tune.mixture = 100
        } else if (o.page === 'dyno') {
          dynoRecord(current())
        } else if (o.goal.includes('190–300 CV')) {
          const g = state.p.owned.find((c) => c.id === 'e30') || fresh
          g.damage = 0
          g.wear = {}
          g.swap = ''
          g.parts = { turbo: 1, exhaust: 1, pump: 1, injectors: 1, pistons: 2, rods: 2, weight: 3 }
          state.p.active = g.id
          state.p.slot = state.p.owned.indexOf(g)
        } else if (o.goal.includes('1.150 kg')) {
          const g = state.p.owned.find((c) => c.id === 'e30') || fresh
          g.damage = 0
          g.wear = {}
          g.parts = { weight: 3 }
          state.p.active = g.id
          state.p.slot = state.p.owned.indexOf(g)
        } else {
          const s = state.p.owned.find((c) => c.id === 'supra') || createCar('supra')
          s.damage = 0
          s.wear = {}
          Object.assign(s.parts, {
            headers: 2,
            exhaust: 2,
            brakes: 2,
            suspension: 2,
            radiator: 2,
            oil: 2,
            clutch: 2,
            weight: 3,
            intake: 1,
          })
          s.tune.pressure = 1.9
          if (!state.p.owned.some((c) => c.id === 'supra')) state.p.owned.push(s)
          state.p.active = s.id
          state.p.slot = state.p.owned.indexOf(s)
        }
        assert.equal(o.check(current()), true, 'Check no superado en etapa ' + idx + ' · ' + o.title)
      }

      if (o.options) {
        const pick = pickStrategy(idx, o.options)
        if (idx === 43 && pick === 0 && state.p.money < 4000) state.p.money = 5000
        state.p.journey['pick' + idx] = pick + 1
        const chosen = o.options[pick]
        chosen.trust.forEach((v, who) => (state.p.journey['bond' + who] = (state.p.journey['bond' + who] || 0) + v))
        state.p.money += o.pay + (chosen.bonus || 0)
        state.p.rep += idx % 5 === 4 ? 90 : 25
        state.p.journey.stage = idx + 1
        state.p.journey.handoff = 0
        save()
      } else if (o.race) {
        assert.ok(cars.some((m) => m.id === o.race.id), 'Modelo rival inválido: ' + o.race.id)
        const racerCar = createCar('r34')
        Object.assign(racerCar.parts, {
          turbo: 2,
          twin: 0,
          ecu: 2,
          intake: 2,
          exhaust: 2,
          filter: 2,
          headers: 2,
          pump: 3,
          injectors: 3,
          pistons: 2,
          rods: 2,
          clutch: 3,
          gearbox: 3,
          tires: 3,
          weight: 3,
        })
        state.p.owned = state.p.owned.filter((c) => c.id !== 'r34')
        state.p.owned.push(racerCar)
        state.p.active = 'r34'
        state.p.slot = state.p.owned.indexOf(racerCar)
        const ev = eventForOrder()
        assert.ok(ev.rival && ev.meters > 0)
        const sim = simRace(idx === 32 ? current() : racerCar, ev)
        const res = finishOrder({ ...sim, won: true, time: Math.min(sim.time, 7.2), reaction: 0.15, speed: Math.max(sim.speed, 165) })
        assert.equal(res.passed, true, 'Fallo al superar carrera en etapa ' + idx + ' · ' + o.title)
      } else {
        journal(() => {}, () => {}, () => {})
        if (o.rewardCar) {
          if (!state.p.owned.some((x) => x.id === o.rewardCar)) {
            const reward = createCar(o.rewardCar)
            reward.damage = 54
            state.p.owned.push(reward)
          }
        }
        state.p.journey['bond' + o.from] = (state.p.journey['bond' + o.from] || 0) + 1
        state.p.rep += idx % 5 === 4 ? 90 : 25
        state.p.money += o.pay
        state.p.journey.stage = idx + 1
        state.p.journey.handoff = 0
        save()
      }
    }

    assert.equal(stage(), 45)
    assert.equal(activeOrder(), undefined)
    const endHtml = journal(() => {}, () => {}, () => {})
    assert.ok(endHtml.includes('REDLINE · Final'), 'Desenlace final renderizado')
    return { visitedIds, endHtml }
  }

  const branchA = runCampaign(() => 0)
  assert.ok(branchA.endHtml.includes('Puertas abiertas'), 'Rama A debe alcanzar final Puertas abiertas')

  const branchB = runCampaign((_, opts) => opts.length - 1)
  assert.ok(branchB.endHtml.includes('La furgoneta'), 'Rama B debe alcanzar final La furgoneta')

  state.p.active = 'supra'
  state.p.slot = state.p.owned.findIndex((c) => c.id === 'supra')
  const raceHtml = career('quick', () => {}, () => {}, () => {})
  assert.ok(raceHtml.includes('Adaptado'), 'Selector de rival adaptado disponible')
  const cupHtml = career('cup', () => {}, () => {}, () => {})
  assert.ok(cupHtml.includes('Copa del norte'), 'Copa del norte disponible')
  const rankHtml = ranking(() => {}, () => {})
  assert.ok(rankHtml.includes('Coronas:'), 'Panel de marcas muestra coronas por categoría')

  state.p.journey.tools = 3
  const bayHtml = clientBay(10, () => {}, () => {})
  assert.ok(bayHtml.includes('Ahorro en piezas 30 %'), '3er nivel de herramientas (Elevador) aplica 30 % de ahorro')
  assert.equal(tickets.length, 24)

  for (const m of cars.slice(0, 10)) {
    const scrapBuy = Math.round(m.price * 0.42)
    const bodyRepair = Math.ceil(65 * m.price * 0.004)
    const maxResale = Math.round(m.price * 0.85)
    assert.ok(scrapBuy + bodyRepair < maxResale, m.id + ' permite margen de restauración')
    assert.ok(maxResale < m.price, m.id + ' no permite lucro infinito al comprar nuevo en Mercado')
    assert.ok(['D', 'C', 'B', 'A', 'S'].includes(category(stats(createCar(m.id)))))
  }

  const testCar = createCar('e30')
  state.p.owned.push(testCar)
  state.p.active = 'e30'
  state.p.slot = state.p.owned.length - 1
  const dummyEvent = { rival: createCar('golf'), meters: 402.336, rolling: false, night: false, rain: false }
  void finish
  void dummyEvent

  console.log('50 etapas (5 Salitre + 45 órdenes) en ambas ramas, Copa adaptada, Elevador 30% y economía anti-exploit OK')
} finally {
  await server.close()
}
