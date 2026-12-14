import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
})
const storage = new Map()
globalThis.document = { querySelector: (s) => (s === '#toast' ? {} : null) }
globalThis.localStorage = {
  getItem: (k) => storage.get(k),
  setItem: (k, v) => storage.set(k, v),
}
globalThis.window = { setTimeout: () => {} }
try {
  const { tickets, estimate, clientBay } = await server.ssrLoadModule('/src/clients.ts')
  const { actions } = await server.ssrLoadModule('/src/ui.ts')
  const { p, parse } = await server.ssrLoadModule('/src/state.ts')
  const blocked = [],
    initial = p.money,
    garage = JSON.stringify(p.owned)
  let bond = 0
  const draw = (chapter) => {
    actions.length = 0
    return clientBay(
      chapter,
      () => {},
      (_, v) => (bond += v),
    )
  }
  for (const [index, t] of tickets.entries()) {
    assert(!estimate(t, 0).ready, t.title)
    const all = Array.from({ length: 1 << t.choices.length }, (_, i) => estimate(t, i))
    const pass = all.filter((q) => q.ready).sort((a, b) => a.cost - b.cost)
    if (!pass.length) {
      blocked.push(t.title)
      console.log('Imposible', t.title, all.at(-1).lines)
      continue
    }
    const chosen = all.indexOf(pass[0])
    console.log(t.title, chosen, pass[0].net + ' €', pass.length, 'opciones')
    if (blocked.length) continue
    assert(draw(t.chapter - 1).includes('Próxima cita'))
    assert(draw(t.chapter).includes('Pendiente'))
    for (const i of t.choices.keys())
      if (chosen & (1 << i)) {
        draw(t.chapter)
        actions[i]()
        assert.deepEqual(parse(JSON.stringify(p)).journey, p.journey)
      }
    assert(draw(t.chapter).includes('Entregar'))
    const pay = actions.at(-1)
    const old = p.money
    pay()
    pay()
    assert.equal(p.money, old + pass[0].net)
    assert.equal(p.journey.clientNr, index + 1)
  }
  assert.deepEqual(blocked, [])
  assert.equal(p.money - initial, p.journey.invoices - p.journey.costs)
  assert.equal(bond, tickets.length)
  assert.equal(p.rep, tickets.length * 20)
  assert.equal(JSON.stringify(p.owned), garage)
  assert(draw(11).includes('Turno completo'))
  const { jobs } = await server.ssrLoadModule('/src/journey.ts')
  assert.equal(tickets.length, 24)
  assert.equal(jobs.length, 100)
  assert.equal(new Set(jobs.map(j=>j[2])).size, 100)
  assert.equal(jobs[0][2], 'El primer sueldo')
  assert.equal(jobs[19][2], 'Dos kilos por caballo')
  for(const [chapter, contact, title, description, reward, check] of jobs){
    assert(chapter>=2 && chapter<=11 && contact>=0 && contact<3 && title && description && reward>0)
    assert.equal(typeof !!check(p.owned[0]), 'boolean')
  }
  console.log('100 encargos locales: IDs previos conservados y predicados evaluados')
} finally {
  await server.close()
}
