import {createServer} from 'vite'
import assert from 'node:assert/strict'

// Fixed-step test of the actual free-drive simulation. Ignore raster output
// and read the map's car position and heading back from the HUD. The driver
// can only accelerate, turn and brake, like a keyboard player.
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},appType:'custom',optimizeDeps:{noDiscovery:true}})
const storage=new Map()
const blank=()=>{}
function context(api={}) {
 return new Proxy({createRadialGradient:()=>({addColorStop:blank}),createLinearGradient:()=>({addColorStop:blank}),...api},{get:(target,key)=>target[key]??blank})
}
globalThis.document={querySelector:()=>null,createElement:()=>({getContext:()=>context()})}
globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
globalThis.window={setTimeout:blank}
globalThis.document.querySelector=s=>s==='#toast'?{}:null
try{
 const {world}=await server.ssrLoadModule('/src/world.ts')
 const {p,createCar}=await server.ssrLoadModule('/src/state.ts')
 const {orders}=await server.ssrLoadModule('/src/chapters.ts')
 const {recordVisit,eventForOrder}=await server.ssrLoadModule('/src/journey.ts')
 p.mission=5
 p.journey={begin:1}
 assert.equal(orders.length,45)
 for(const [stage,o] of orders.entries()){
   p.journey.stage=stage
   if(o.race)assert.ok(eventForOrder().rival)
   if(o.destination==='light')assert.equal(recordVisit('light',15*60),false)
   if(o.threshold)assert.equal(recordVisit(o.destination,o.destination==='drift'?o.threshold-1:o.threshold+1),false)
   if(o.check)assert.equal(typeof o.check(createCar('e30')),'boolean')
 }
 let x,y,angle,v,place,target
 const hud=context({
  translate(a,b){x=a;y=b},
  rotate(a){angle=a},
  fillText(t,a,b){if(a===573&&b===650)v=Number(t)/.48},
  arc(ax,ay,r){if(r>75&&r<95)target=[ax,ay]},
 })
 function scenario(stage,coast=0){
  p.journey={begin:1,stage,coast}
  const scene=world(hud,createCar('e30'),false,id=>{place=id})
  place=''
  const tick=(...keys)=>scene.frame(.05,{keys:new Set(keys),pressed:new Set(keys),pointers:[],taps:[]})
  tick()
  const drive=(route,precision=24)=>{
    for(const [a,b] of route){
      let tries=0
      while(Math.hypot(a-x,b-y)>precision){
        if(++tries>350)throw Error('Atasco en '+stage+' rumbo a '+a+','+b+' desde '+Math.round(x)+','+Math.round(y))
        const dir=Math.atan2(b-y,a-x)-angle,delta=Math.atan2(Math.sin(dir),Math.cos(dir))
        const speed=Math.hypot(a-x,b-y)>82?102:62
        tick(delta>.09?'KeyD':delta<-.09?'KeyA':'',v<speed?'KeyW':v>speed+5?'KeyS':'')
      }
    }
  }
  return {tick,drive}
 }
 {
  const {tick,drive}=scenario(11)
  drive([[180,760],[180,1197],[365,1197]])
  tick('KeyE')
  for(let i=0;i<405;i++)tick('KeyW','KeyD','Space')
  tick('KeyE')
  console.log('Drift del puerto',p.records.drift,'puntos')
  assert.equal(p.journey.handoff,12)
  assert.ok(p.records.drift>=500)
 }
 {
  const {tick,drive}=scenario(28)
  drive([[1640,760],[1640,440],[2200,440]])
  tick('KeyE')
  for(let i=0;i<26;i++)drive([target],50)
  tick('KeyE')
  console.log('Crono de Laia',p.records.hill,'s')
  assert.equal(p.journey.handoff,29)
  assert.ok(p.records.hill<=85)
 }
 {
  const {tick,drive}=scenario(15)
  drive([[1640,760],[1640,440],[2220,440],[2380,280],[2590,280]])
  tick('KeyE')
  assert.equal(p.journey.coast,1)
  drive([[480,1110],[480,680],[750,410],[990,410]])
  tick('KeyE')
  assert.equal(place,'story')
  assert.equal(p.journey.handoff,16)
  console.log('Laia → Costa → Lur OK')
 }
 {
  const {tick,drive}=scenario(42,1)
  drive([[480,1110],[990,1110],[990,810],[1850,810]])
  tick('KeyE')
  for(let i=0;i<24;i++)drive([target],50)
  tick('KeyE')
  assert.equal(place,'story')
  assert.equal(p.journey.handoff,43)
  assert.ok(p.records.circuit<95)
  console.log('Circuito de Lur',p.records.circuit.toFixed(2),'s')
 }
} finally { await server.close() }
