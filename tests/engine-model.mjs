import assert from 'node:assert/strict'
import { createServer } from 'vite'
const server=await createServer({
  configFile:false, server:{middlewareMode:true,hmr:false},
  appType:'custom',optimizeDeps:{noDiscovery:true}
})
try {
 const {cars,swaps,baseTune,parts}=await server.ssrLoadModule('/src/physics.ts')
 const {powerplant}=await server.ssrLoadModule('/src/engineModel.ts')
 const {aspirated,motorArt}=await server.ssrLoadModule('/src/swapArt.ts')
 const {stats}=await server.ssrLoadModule('/src/physics.ts')
 const unit=(id,swap='',parts={})=>powerplant({id,swap,tune:baseTune(id,swap),parts,damage:0})
 const count={i4:4,i5:5,boxer:4,v6:6,i6:6,v8:8,rotary:2}
 for(const spec of [...cars,...swaps]){
   const m=cars.includes(spec)?unit(spec.id):unit('e30',spec.id)
   assert.equal(new Set(m.pieces.map(p=>p.node.material)).size,m.pieces.length,'El resaltado debe pertenecer a la pieza seleccionada')
   if (['C1J','LS1'].includes(spec.engine))assert.equal(m.pieces.filter(p=>p.name==='Árbol de levas').length,1)
   const cylinders=count[spec.sound]
   const pistons=m.pieces.filter(p=>p.id==='pistons')
   assert.equal(pistons.length,cylinders,spec.engine)
   if(!m.rotary){
     // Verify cylinder identity, not only the spacing of the power strokes.
     const expected={
       M20B25:'153624',RB26DETT:'153624','2JZ-GTE':'153624',M43B16:'1342',
       EJ20:'1324',ASJ:'143625',VQ35DE:'123456',VG30DETT:'123456',
       S62B50:'15486372','M119.974':'15486372',LS1:'18726543',
       ADU:'12453','RR 20V':'12453','AAA-VR6':'153624',
     }
     if(expected[spec.engine])assert.equal(m.order.join(''),expected[spec.engine],spec.engine)
     for(const [index,id] of m.order.entries()){
       const angle=index*4*Math.PI/cylinders
       assert.ok(Math.abs(m.cycle(id-1,angle)-360)<1e-5,spec.engine+' firing '+id)
       m.advance(angle,0,2,-1,0,true)
       const firing=pistons.find(p=>p.cylinder===id-1)
       assert.ok(firing.node.material.emissive.r>.8,spec.engine+' ignition '+id)
     }
     if(m.narrow)assert.equal(m.pieces.filter(p=>p.id==='head').length,1)
     if(spec.engine==='PY')assert.equal(m.induction,'G-Lader')
     if(/VG30DETT|13B|C36GET|ASJ|RB26|2JZ/.test(spec.engine))assert.equal(m.induction,'Biturbo')
     // An even-fire four-stroke must give one power stroke every 720/N degrees.
     const phases=pistons.map(p=>Math.round(m.cycle(p.cylinder,0))%720).sort((a,b)=>a-b)
     for(let i=1;i<cylinders;i++)assert.equal(phases[i]-phases[i-1],720/cylinders,spec.engine+' '+phases.join())
     for(const p of pistons){
       const valves=m.pieces.filter(v=>v.id==='valves'&&v.cylinder===p.cylinder)
       assert.equal(valves.length,2,spec.engine)
       const tdc=-m.cycle(p.cylinder,0)*Math.PI/180
       for(let stage=0;stage<4;stage++){
         m.advance(tdc+(stage+.5)*Math.PI,0,2)
         // Mid-stroke. Both valves must stay closed on compression and expansion.
         assert.equal(valves[0].node.parent.position.y<-.01,stage===0,spec.engine)
         assert.equal(valves[1].node.parent.position.y<-.01,stage===3,spec.engine)
       }
       m.advance(tdc,0,2)
       assert.ok(Math.abs(p.node.parent.position.y-2.145)<.001,spec.engine)
       m.advance(tdc+Math.PI,0,2)
       assert.ok(p.node.parent.position.y<1.4,spec.engine)
     }
   }else{
     assert.equal(m.pieces.filter(p=>p.id==='ignition').length,2)
     assert.equal(m.pieces.filter(p=>p.name.startsWith('Turbina')).length,2)
     for(const id of ['intake','oil','head','crank'])assert.ok(m.pieces.some(p=>p.id===id))
     m.advance(Math.PI*6,0,2)
     assert.ok(Math.abs(pistons[0].node.parent.rotation.x+2*Math.PI)<1e-6)
   }
   for(let mode=0;mode<4;mode++){
     m.advance(.7,1,mode,1,mode===3?1:0)
     for(const piece of m.pieces)assert.ok(piece.node.position.toArray().every(Number.isFinite),piece.name)
   }
   pistons[0].removed=true
   m.advance(0,0,2)
   assert.equal(pistons[0].node.visible,false)
   m.dispose()
 }
 // The donor, inventory icon and assembled hardware must agree after conversions.
 for (const [id,swap,kit,expected,turbos] of [
   ['e30','1jz',{},'Biturbo',2], ['e30','2jz',{turbo:1},'Turbo',1],
   ['e30','rb26',{supercharger:1},'Compresor',0], ['polo','',{},'G-Lader',0],
   ['polo','',{supercharger:1},'Compresor',0], ['polo','',{twin:1},'Biturbo',2],
   ['e30','tdi',{},'Turbodiésel',1], ['e30','m43',{},'Atmosférico',0],
 ]) {
   const car={id,swap,parts:kit,tune:baseTune(id,swap),damage:0}
   const model=powerplant(car)
   assert.equal(aspirated(car,stats(car)),expected)
   assert.equal(model.induction,expected==='Turbodiésel'?'Turbo':expected)
   assert.equal(model.pieces.filter(p=>/^Turbo [12]$/.test(p.name)).length,turbos)
   assert.equal(model.pieces.filter(p=>/^Turbina [12]$/.test(p.name)).length,turbos)
   assert.ok(motorArt(car).includes('<svg'))
   model.dispose()
 }
 const full=unit('e30','',Object.fromEntries(parts.map(p=>[p.id,3])))
 for(const id of ['exhaust','filter','wastegate','blowoff','intercooler','radiator','nitro','ecu','gasket','timing','oil'])assert.ok(full.pieces.some(p=>p.id===id),id)
 full.dispose()
 const blown=unit('e30','',{supercharger:2})
 assert.ok(blown.pieces.some(p=>p.name==='Compresor')&&blown.pieces.some(p=>p.name==='Polea compresor'))
 blown.dispose()
 console.log('Cinemática, fases, despiece y válvulas correctos en '+cars.length+' vehículos y '+swaps.length+' donantes.')
}finally{await server.close()}
