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
  const { tickets, estimate, clientBay, budgetHint } = await server.ssrLoadModule('/src/clients.ts')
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
    const hint=budgetHint(t,0)
    assert(hint?.text,t.title)
    assert(hint.index>=-1&&hint.index<t.choices.length,t.title)
    const all = Array.from({ length: 1 << t.choices.length }, (_, i) => estimate(t, i))
    const pass = all.filter((q) => q.ready).sort((a, b) => a.cost - b.cost)
    if (!pass.length) {
      blocked.push(t.title)
      console.log('Imposible', t.title, all.at(-1).lines)
      continue
    }
    const chosen = all.indexOf(pass[0])
    assert.equal(budgetHint(t,chosen),null,t.title)
    assert(all.every(q=>q.lines.every(l=>typeof l.status==='string'&&l.hint&&Number.isFinite(l.gap))),t.title)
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
  const { jobs, claimJob, journeySummary } = await server.ssrLoadModule('/src/journey.ts')
  assert.equal(tickets.length, 24)
  assert.equal(jobs.length, 100)
  assert.equal(new Set(jobs.map(j=>j[2])).size, 100)
  assert.equal(jobs[0][2], 'El primer sueldo')
  assert.equal(jobs[19][2], 'Dos kilos por caballo')
  for(const [chapter, contact, title, description, reward, check] of jobs){
    assert(chapter>=2 && chapter<=11 && contact>=0 && contact<3 && title && description && reward>0)
    assert.equal(typeof !!check(p.owned[0]), 'boolean')
  }
  // Claims cannot be paid before the campaign, before unlock, or twice.
  p.mission=0
  assert.equal(claimJob(0),false)
  p.mission=5;p.journey.begin=1;p.journey.stage=0
  p.wins=50
  const late=jobs.findIndex(j=>j[2]==='Cincuenta victorias')
  assert(late>=0)
  assert.equal(claimJob(late),false)
  p.journey.stage=100
  const balance=p.money
  assert.equal(claimJob(late),true)
  assert.equal(p.money,balance+jobs[late][4])
  assert.equal(claimJob(late),false)
  assert.equal(p.money,balance+jobs[late][4])
  assert.equal(claimJob(-1),false)
  assert.equal(parse(JSON.stringify(p)).journey['job'+late],1)
  const overview=journeySummary()
  assert.equal(overview.available,100)
  assert.equal(overview.paid,1)
  assert.equal(overview.business,false)
  const { guides, guideSeen, guideStep, nextGuide, finishGuide, replayGuide, guideInline }=await server.ssrLoadModule('/src/guide.ts')
  assert(Object.keys(guides).length>=20)
  for(const [id,g] of Object.entries(guides)) {
    assert(g.title && g.steps.length && g.steps.every(s=>s[0]&&s[1]),id)
    assert.equal(guideSeen(id),false)
    assert(guideInline(id,()=>{}).includes('GUÍA RÁPIDA'))
    for(let i=0;i<g.steps.length;i++)nextGuide(id)
    assert.equal(guideSeen(id),true)
    assert.equal(guideInline(id,()=>{}),'')
    replayGuide(id)
    assert.equal(guideStep(id),0)
    assert.equal(guideSeen(id),false)
    finishGuide(id)
  }
  assert(storage.has('redline96.guide.v1')||storage.has('redline96.preview.guide.v1'))
  const { mechanicalHelp, tuningHelp, mechanicExplanation }=await server.ssrLoadModule('/src/mechanicsHelp.ts')
  const { parts }=await server.ssrLoadModule('/src/physics.ts')
  const { ranges }=await server.ssrLoadModule('/src/state.ts')
  for(const part of parts){
    assert(mechanicalHelp[part.id]?.every(Boolean),part.id)
    assert(mechanicExplanation(part.id).includes('Ten en cuenta:'),part.id)
  }
  for(const key of Object.keys(ranges))assert(tuningHelp[key],key)
  assert(tuningHelp.gear)
  const state=await server.ssrLoadModule('/src/state.ts')
  const original=JSON.stringify(state.p),previousStorage=JSON.stringify([...storage])
  assert(state.beginTraining())
  assert(state.trainingActive())
  assert(!state.beginTraining())
  assert.equal(state.p.active,'205')
  assert(jobs[0][5](state.current()))
  state.p.money=10;state.p.rep=100;state.save()
  assert.equal(JSON.stringify([...storage]),previousStorage)
  state.endTraining()
  assert(!state.trainingActive())
  assert.equal(JSON.stringify(state.p),original)
  console.log('100 encargos locales: IDs, filtros, desbloqueo y cobro único; guías, 30 piezas, reglajes y aislamiento de prácticas OK')
} finally {
  await server.close()
}
