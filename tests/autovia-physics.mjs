import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
})
const blank = () => {}
function context(api = {}) {
  return new Proxy(
    {
      createRadialGradient: () => ({ addColorStop: blank }),
      createLinearGradient: () => ({ addColorStop: blank }),
      ...api,
    },
    { get: (target, key) => target[key] ?? blank },
  )
}
globalThis.document = {
  querySelector: (s) => (s === '#toast' ? {} : null),
  createElement: () => ({ getContext: () => context() }),
}
globalThis.localStorage = { getItem: () => null, setItem: blank }
globalThis.window = { setTimeout: blank }
try {
  const { world } = await server.ssrLoadModule('/src/world.ts')
  const { cars } = await server.ssrLoadModule('/src/physics.ts')
  const { p, createCar } = await server.ssrLoadModule('/src/state.ts')
  const run = (model = 'e30', props = {}, rain = false, stop = true, dt = 0.05) => {
    const labels = new Set()
    const car = Object.assign(createCar(model), props)
    p.journey.clock = rain ? 47 : 0
    p.records = {}
    const hud = context({ fillText: (t) => labels.add(t) })
    const scene = world(hud, car, false, () => assert.fail('La pista debe permanecer en el mapa'))
    const tick = (...keys) =>
      scene.frame(dt, { keys: new Set(keys), pressed: new Set(keys), pointers: [], taps: [] })
    tick('KeyM')
    tick('KeyE')
    tick()
    for (let i = 0; i < 42 / dt; i++) {
      tick(stop && labels.has('¡FRENA HASTA PARAR!') ? 'KeyS' : 'KeyW')
      if (labels.has('FIN DE LA TANDA') || labels.has('FIN DE ESCAPATORIA')) break
    }
    assert(labels.has(stop ? 'FIN DE LA TANDA' : 'FIN DE ESCAPATORIA'))
    if (!stop) {
      assert.deepEqual(p.records, {})
      return
    }
    assert.ok(car.wear.brakes > 0 && car.fuel < 100)
    const get = (id) => p.records['autovia.' + model + '.' + (rain ? 'mojado' : 'seco') + '.' + id]
    return { launch: get('launch'), radar: get('radar'), stop: get('stop') }
  }
  run('e30', {}, false, false)
  assert.equal(p.money, 3250)
  const base = run()
  assert.ok(base.launch > 0 && base.radar > 96 && base.stop > 0)
  const once = p.money
  const quick = run('e30', {}, false, true, 1 / 60)
  assert.equal(once, p.money)
  assert.equal(base.launch, quick.launch)
  assert.equal(base.radar, quick.radar)
  const wet = run('e30', {}, true)
  const worn = run('e30', { wear: { brakes: 95 } })
  const prepared = run('e30', { parts: { tires: 2, brakes: 2, ecu: 1, exhaust: 2 } })
  console.table({ base, wet, worn, prepared })
  assert.ok(wet.launch > base.launch && wet.stop > base.stop)
  assert.ok(worn.stop > base.stop)
  assert.ok(prepared.stop < base.stop && prepared.launch < base.launch && prepared.radar > base.radar)
  for(const {id} of cars){
    const sheet=run(id)
    assert.ok(sheet.stop>0&&sheet.launch>0&&sheet.radar>60,id)
  }
  console.log(cars.length,'modelos de serie detenidos dentro del tramo de seguridad')
} finally {
  await server.close()
}
