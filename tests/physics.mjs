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
  assert.equal(new Set(cars.map((m) => m.id)).size, 58)
  assert.equal(new Set(swaps.map((m) => m.id)).size, 30)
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
  const {diagnosis,wearAfterRace,repair,fuelUse} = await server.ssrLoadModule('/src/condition.ts')
  const {partInfo,partLabel,swapPlan}=await server.ssrLoadModule('/src/physics.ts')
  const {racer,step}=await server.ssrLoadModule('/src/race.ts')
  const run = car=>{
    const r=racer(car,false)
    r.tyre=65
    let time=0
    while(time<60&&r.x<402.336){
      step(r,1/120,true,false,true,true,false,true)
      time+=1/120
    }
    assert.ok(r.x>=402.336&&Number.isFinite(r.heat),'Carrera inválida con '+car.id)
    return {time,damage:r.damage,top:r.top*3.6,peakHeat:r.heat}
  }
  for(const p of parts){
    const labels=new Set()
    for(let i=1;i<=3;i++){
      labels.add(partLabel(p.id,i))
      assert.ok(partInfo(p.id,i))
    }
    assert.equal(labels.size,3,p.id)
  }
  const compact=car('compact'),diesel=car('compact',{},'m57'),tdi=car('golf',{},'tdi')
  assert.deepEqual([stats(tdi).hp,stats(tdi).nm,stats(tdi).cc],[130,310,1896])
  assert.deepEqual([stats(diesel).hp,stats(diesel).nm,stats(diesel).cc],[184,390,2926])
  assert.equal(torque(stats(diesel),1750),390)
  assert.equal(torque(stats(diesel),3200),390)
  assert.ok(stats(diesel).frontLoad>stats(compact).frontLoad)
  assert.equal(swapPlan(car('golf'),'m57'),null)
  assert.ok(swapCost(compact,'m57')>swapCost(car('compact',{gearbox:2}),'m57'))
  const slow=run(compact)
  const fast=run(diesel)
  assert.ok(fast.time<slow.time)
  const tuned=car('e30',{turbo:2,ecu:1})
  const normal=run(tuned)
  wearAfterRace(tuned,{...normal,falseStart:true})
  assert.equal(tuned.wear,undefined)
  const stressed=structuredClone(tuned)
  wearAfterRace(tuned,normal)
  for(let i=0;i<16;i++)wearAfterRace(stressed,{...normal,wheelspin:2.6,overrevs:1,peakHeat:123})
  const faults=diagnosis(stressed)
  assert.equal(faults.length,18)
  assert.ok(faults[0].wear>85&&faults[0].wear<=100&&faults[0].cost>0)
  assert.ok(stressed.wear.tires>tuned.wear.tires)
  assert.ok(stats(stressed).boost<stats(tuned).boost)
  assert.ok(stats(stressed).hp<stats(tuned).hp)
  assert.ok(run(stressed).time>normal.time)
  for(const id of Object.keys(stressed.wear))repair(stressed,id)
  assert.deepEqual(run(stressed),normal)
  assert.ok(fuelUse(tdi,400)<fuelUse(tdi,800))
  assert.ok(fuelUse(tdi,400,0.2)<fuelUse(tdi,400,1))
  const adjusted=(k,v)=>stats({...compact,tune:{...compact.tune,[k]:v}})
  const stock=stats(compact)
  assert.ok(adjusted('width',265).grip>stock.grip&&adjusted('width',265).kg>stock.kg)
  assert.ok(adjusted('toe',-.8).grip<stock.grip)
  assert.ok(adjusted('damping',100).grip<stock.grip)
  assert.ok(adjusted('aero',85).cd>stock.cd)
  assert.ok(adjusted('mixture',85).risk>stock.risk)
  assert.ok(adjusted('ecuTrim',100).control>stock.control)
  console.log('Compact sin reacción, cuarto de milla en seco. M43',slow.time.toFixed(3),'s. M57',fast.time.toFixed(3),'s. Diagnóstico de',faults.length,'sistemas, reparación y reglajes OK')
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

// Regression tests for every customer order: no impossible target or duplicate reward.
await import('./clients.mjs')
