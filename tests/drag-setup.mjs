import assert from 'node:assert/strict'
import { createServer } from 'vite'

const store = new Map()
globalThis.localStorage = {
  getItem: key => store.get(key) ?? null,
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: key => store.delete(key),
}
globalThis.document = { querySelector: id => id === '#toast' ? {} : null }
globalThis.window = { setTimeout: () => 0, clearTimeout() {}, addEventListener() {} }

const server = await createServer({
  configFile: false, server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom', optimizeDeps: { noDiscovery: true },
})
try {
  const { p, current, createCar, select } = await server.ssrLoadModule('/src/state.ts')
  const { stats, category } = await server.ssrLoadModule('/src/physics.ts')
  const { actions } = await server.ssrLoadModule('/src/ui.ts')
  const { racer, step } = await server.ssrLoadModule('/src/race.ts')
  const { career, finish, ranking } = await server.ssrLoadModule('/src/career.ts')
  let event, html, page
  function go(next) {
    page = next
    render()
  }
  function render() {
    actions.length = 0
    html = page === 'ranking' ? ranking(go, render) : career(page, go, render, e => event = e)
  }
  function click(name) {
    const button = [...html.matchAll(/<button data-a="(\d+)"([^>]*)>(.*?)<\/button>/gs)]
      .find(([, , attrs, content]) => attrs.includes('aria-label="' + name + '"') || content.startsWith(name))
    assert(button, 'Botón en ' + page + ' · ' + name)
    actions[Number(button[1])]()
  }
  const start = () => {
    event = undefined
    click('Ir a la parrilla')
    assert(event)
    return event
  }
  const win = {
    won: true, falseStart: false, time: 8.2, rival: 9.5, reaction: 0.21, speed: 145, top: 145,
    t100: 5.2, t200: 0, splits: [], damage: 0.7, peakHeat: 91, wheelspin: 0.18, shifts: 2, overrevs: 0,
  }
  const original = current()
  p.owned.push(createCar('r34'))
  go('dragSetup')
  for (const [label, meters] of [['100 m',100],['1/8 mi',201.168],['1/4 mi',402.336],['1/2 mi',804.672],['1 mi',1609.344]]) {
    click(label)
    assert.equal(start().meters, meters)
  }
  const before = structuredClone(p)
  for (const action of ['Coche siguiente','Rival siguiente','Aeródromo','Día','Lluvia','Manual','Pro','200 m','Control de tracción','Salida asistida']) click(action)
  assert.deepEqual(p, before, 'La previsualización no debe modificar la partida')
  start()
  assert.equal(current().id, 'r34')
  assert.equal(event.rival.id, 'civic')
  assert.equal(event.meters, 200)
  assert.equal(event.rain, true)
  assert.equal(event.auto, false)
  assert.equal(event.night, false)
  assert.equal(event.options.day, true)
  assert.equal(event.options.airfield, true)
  assert.equal(event.options.skill, 2)
  assert.equal(event.options.tractionControl, true)
  assert.equal(event.options.launchAssist, true)
  finish(win)
  assert.equal(p.money - before.money, 1470)
  assert.equal(p.rep - before.rep, 30)
  assert.equal(p.races, 1)
  assert(p.records[category(stats(before.owned[1])) + '-r34-200-false-true'])
  go('ranking')
  assert(html.includes('8.200 s'))
  click('Correr')
  click('Lanzada')
  assert(!html.includes('Salida asistida'))
  assert.equal(start().options.launchAssist, false)
  assert.equal(event.rolling, true)
  select(original)
  go('dragSetup')
  assert.equal(start().car, original, 'La selección del garaje prevalece')

  const profile = structuredClone(p)
  go('training')
  click('Coche siguiente')
  click('Automático')
  assert(start().options.training)
  assert.equal(event.auto, true)
  finish(win)
  go('result')
  assert(html.includes('Práctica completada'))
  assert.deepEqual(p, profile, 'La práctica no modifica el garaje ni la campaña')
  go('timeTrial')
  click('100 m')
  assert(start().options.timeTrial)
  assert.equal(event.car.id, event.rival.id)
  assert.equal(event.options.target, undefined)
  finish(win)
  go('result')
  click('Repetir')
  assert.equal(event.options.target, win.time)
  finish({ ...win, time: 8.9 })
  assert.equal(Object.keys(p.records).length, Object.keys(profile.records).length + 1)
  assert.deepEqual({ ...p, records: profile.records }, profile, 'Contrarreloj solo guarda marcas')
  go('quick')
  click('Nocturna')
  assert.equal(start().meters, 1609.344)
  assert(event.rain && event.night && event.options.airfield)
  assert.notEqual(event.rival.id, current().id)
  go('cup')
  click('Clase ')
  const cls = category(stats(current()))
  for (let round = 0; round < 3; round++) {
    if (round === 0) start()
    else click('Siguiente ronda')
    assert(!event.rolling)
    finish(win)
    go('result')
  }
  assert.equal(p.journey['cup_' + cls], 1)
  assert.equal(p.wins, 4)
  assert(html.includes('Copa ganada'))
  click('Volver a la copa')
  click('Regional')
  assert.equal(start().rival.id, 'golf')
  const wheelspin = controlled => {
    const r = racer(createCar('supra'), false)
    for (let i = 0; i < 80; i++) step(r, 1/120, true, false, false, true, true, false, controlled)
    return r.slip
  }
  assert(wheelspin(true) < wheelspin(false), 'El control de tracción debe limitar el patinaje bajo lluvia')
  console.log('Drag, rápida, copa, entrenamiento y contrarreloj · selección, condiciones, tracción y guardados OK')
} finally {
  await server.close()
}
