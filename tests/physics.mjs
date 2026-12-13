import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
})
try {
  const { cars, stats, torque, power, parts, baseTune, swapCost, swaps } =
    await server.ssrLoadModule('/src/physics.ts')
  const car = (id, parts = {}, swap = '') => ({ id, swap, parts, damage: 0, tune: baseTune(id, swap) })
  assert.equal(new Set(cars.map((m) => m.id)).size, 43)
  assert.equal(new Set(swaps.map((m) => m.id)).size, 18)
  assert.equal(new Set(parts.map((m) => m.id)).size, 30)
  const full = Object.fromEntries(parts.map((x) => [x.id, 3]))
  let tested = 0
  for (const m of cars) {
    const s = stats(car(m.id))
    assert.equal(s.hp, m.hp, m.name)
    assert.equal(s.nm, m.nm, m.name)
    assert.equal(s.kg, m.kg, m.name)
    assert.equal(s.risk, 0, m.name)
    for (const swap of ['', ...swaps.map((x) => x.id)]) {
      if (!Number.isFinite(swapCost(car(m.id), swap))) continue
      for (const parts of [{}, full]) {
        tested++
        const cfg = stats(car(m.id, parts, swap))
        let maxNm = 0,
          maxHp = 0
        for (let rpm = 800; rpm <= cfg.limit; rpm += 10) {
          const nm = torque(cfg, rpm),
            hp = power(cfg, rpm)
          assert.ok(nm > 0 && hp > 0 && Number.isFinite(hp))
          maxNm = Math.max(nm, maxNm)
          maxHp = Math.max(hp, maxHp)
        }
        assert.ok(Math.abs(cfg.nm - maxNm) < 1, m.id + ' ' + swap + ' Nm')
        assert.ok(Math.abs(cfg.hp - maxHp) < 1, m.id + ' ' + swap + ' CV')
      }
    }
  }
  const bmw = stats(car('e30'))
  const basic = stats(car('e30', { intake: 1, exhaust: 2 }))
  const turbo = stats(car('e30', { turbo: 3 }))
  const reinforced = stats(car('e30', { turbo: 3, pistons: 3, block: 3, rods: 3, pump: 3, injectors: 3 }))
  assert.ok(basic.hp > bmw.hp && turbo.hp > basic.hp && reinforced.hp > turbo.hp)
  assert.ok(reinforced.risk < turbo.risk)
  assert.ok(stats(car('e30', { tires: 2 })).grip > bmw.grip)
  assert.ok(stats(car('e30', { weight: 3 })).kg < bmw.kg)
  assert.ok(stats(car('e30', { gearbox: 3 })).shift < bmw.shift)
  assert.equal(swapCost(car('golf'), 'ls1'), Infinity)
  assert.equal(stats(car('golf', {}, 'k20')).hp, 200)
  console.log(
    tested,
    'configuraciones de motor y chasis. CV del E30 de serie / admisión y escape / turbo III / reforzado',
    bmw.hp,
    basic.hp,
    turbo.hp,
    reinforced.hp,
  )
} finally {
  await server.close()
}
