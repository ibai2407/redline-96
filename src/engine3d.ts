import * as T from 'three'
import {powerplant} from './engineModel'
import {engineRenderer} from './engineRender'
import {stats,boostAt,partLabel} from './physics'
import {current,euro,p,save,sandbox} from './state'
import {diagnosis,repair} from './condition'
import {motor,sfx} from './audio'
import type {Car, Scene} from './types'

const white='#f3f7ff', gray='#a5b7d5', red='#ff3049', blue='#52e5ff',green='#62ffb9',amber='#ffca57'
const modes=['Rayos X','Exterior','Mecanismo','Despiece']
type Point={x:number,y:number}
type Rect=[number,number,number,number]
const viewport:Rect=[18,144,854,384],trigger:Rect=[888,580,164,119], pedal:Rect=[1066,580,192,119]
const slide:Rect=[279,622,573,72]
const clamp=(x:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,x))
const inside=(p:Point,[x,y,w,h]:Rect)=>p.x>=x&&p.y>=y&&p.x<x+w&&p.y<y+h
const format=(n:number,d:number)=>n.toFixed(d).replace('.',',')
const instructions:Record<string,string>={
 pistons:'Recibe la presión de la combustión.',
 rods:'Transmite fuerza al cigüeñal.',
 crank:'Convierte el movimiento en giro.',
 cams:'Coordina el paso de gases.',
 valves:'Se abre una vez cada dos vueltas.',
 oil:'Recoge el aceite de lubricación.',
 head:'Cierra las cámaras de combustión.',
 gasket:'Sella compresión, aceite y refrigerante.',
 timing:'Sincroniza el cigüeñal y las levas.',
 block:'Soporta y guía los elementos móviles.',
 intake:'Alimenta de aire a los cilindros.',
 headers:'Reúne los gases de cada cilindro.',
 clutch:'Conecta el motor y la transmisión.',
 injectors:'Dosifica y reparte el combustible.',
 pump:'Suministra combustible a presión.',
 turbo:'Comprime el aire de entrada.',
 exhaust:'Conduce los gases al exterior.',
 radiator:'Disipa el calor con el flujo de aire.',
 intercooler:'Enfría el aire comprimido de admisión.',
 flywheel:'Su inercia suaviza el giro del motor.',
 filter:'Retiene partículas del aire de entrada.',
 wastegate:'Desvía el flujo para limitar la presión.',
 blowoff:'Alivia la presión al cerrar el gas.',
 ecu:'Gestiona la inyección y el encendido.',
 nitro:'Aporta oxígeno extra bajo demanda.',
}

export function engine3d(ctx:CanvasRenderingContext2D,car:Car):Scene{
 const [vx,vy,vw,vh]=viewport
 const step:Rect=[445,530,134,39]
 const quoteButton:Rect=[1095,429,142,56], cancel:Rect=[325,467,206,62],confirm:Rect=[548,467,401,62]
 type Quote={part:ReturnType<typeof diagnosis>[number],hp:number,risk:number}
 let quote:Quote|undefined
 const strokes=['Admisión','Compresión','Expansión','Escape']
 const renderer=engineRenderer(vw,vh),scene=new T.Scene()
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,90)
 const light=new T.DirectionalLight('#e5f5ff',2.45)
 light.position.set(6,7,9)
 const rim=new T.DirectionalLight('#91d4ff',3.3)
 rim.position.set(-6,4,-3)
 scene.add(light,rim,new T.HemisphereLight('#e1eeff','#ffd9dc',1.45))
 const real=current()
 const compare=JSON.stringify(real)!==JSON.stringify(car)
 const variants=compare?[real,car]:[car]
 let version=variants.length-1,unit=variants[version],s=stats(unit),model=powerplant(unit)
 scene.add(model.root)
 let faults=diagnosis(unit)
 let selected=0,mode=0,zoom=1,spin=false,slow=true,elapsed=0
 let running=false,startTime=0,rpm=0,angle=.66,boost=0,throttle=0,spread=0
 let drag:Point|undefined,tapped:Point|undefined,pinch:number|undefined
 let yaw=0,pitch=0,dirty=true,lastRender=-10
 let tip='',tipUntil=0
 let preview:HTMLCanvasElement|undefined
 const ray=new T.Raycaster(),point=new T.Vector2(),cursor=new T.Vector3(),center=new T.Vector3()
 const box=new T.Box3()
 function home(){
   zoom=1;pitch=model.opposed?.62:.17
   yaw=model.rotary?1.16:model.opposed?.62:.38
   spin=false;dirty=true
 }
 const changed=compare&&real.swap===car.swap&&real.id===car.id?
   Object.keys({...real.parts,...car.parts}).find(id=>car.parts[id]!==real.parts[id]):undefined
 let nextIssue=0
 const healthId=(id:string)=>id==='valves'?'head':id
 function refreshHealth(){
   nextIssue=0
   for(const p of model.pieces)p.value=faults.find(f=>f.id===healthId(p.id))?.wear||0
   dirty=true
 }
 function prepare(){
   refreshHealth()
   const damaged=model.pieces.findIndex(p=>p.value>=60)
   const first=model.pieces.findIndex(p=>p.id===changed||(['twin','supercharger'].includes(changed||'')&&p.id==='turbo'))
   selected=first>=0?first:damaged>=0?damaged:model.pieces.findIndex(p=>p.id==='pistons')
   if(selected<0)selected=0
   mode=0;spread=0;home()
   if(first<0&&damaged>=0&&['pistons','rods','crank','cams'].includes(model.pieces[damaged].id))mode=2
   if(first>=0){
    if(changed==='intake'||changed==='filter'||changed==='pump'||changed==='injectors')yaw=Math.PI-.48
    if(model.pieces[first].node.parent?.parent===model.root.children[2])mode=1
   }
 }
 prepare()
 function notify(t:string){tip=t;tipUntil=elapsed+2.6}
 function versionTo(n:number){
   if(version===n)return
   const view={yaw,pitch,zoom,spin,mode,spread}
   const sameEngine=unit.swap===variants[n].swap&&unit.id===variants[n].id
   version=n;unit=variants[n]
   scene.remove(model.root);model.dispose()
   model=powerplant(unit);s=stats(unit)
   faults=diagnosis(unit)
   scene.add(model.root)
   prepare()
   if(sameEngine)({yaw,pitch,zoom,spin,mode,spread}=view)
   rpm=Math.min(s.limit,rpm)
   boost=0
   notify((version?'B · ':'A · ')+s.engine)
 }
 const removed=()=>model.pieces.filter(p=>p.removed).length
 function start(){
   if(removed())return notify('Monta todas las piezas antes de arrancar.')
   running=!running
   if(running){sfx('ignition');startTime=elapsed}
   else{throttle=0;sfx('click')}
 }
 function choose(index:number){
   selected=(index+model.pieces.length)%model.pieces.length
   let node:T.Object3D|null=model.pieces[selected].node
   while(node&&node.parent!==model.root)node=node.parent
   if(node!==model.root.children[0]&&mode===2)mode=0
   if(node===model.root.children[0]&&mode===1)mode=0
   dirty=true
 }
 function remove(){
   if(running||rpm>50)return notify('Apaga y espera a que se detenga.')
   const part=model.pieces[selected]
   part.removed=!part.removed
   notify(part.name+(part.removed?' fuera del banco':' en su sitio'))
   sfx('shift');dirty=true
 }
 // The A/B bench may include the current car, or an identical preview clone.
 // Only the exact owned object passed to this scene may be invoiced.
 const serviceable=()=>unit===car&&(unit===current()||p.motors.includes(unit))
 function selectedSystem(){
   return faults.find(f=>f.id===healthId(model.pieces[selected].id))
 }
 function requestQuote(){
   const part=selectedSystem()
   if(!part?.cost)return
   if(!serviceable())return notify('Vista de prueba · Abre el motor propio para reparar.')
   if(running||rpm>0)return notify('Apaga y espera a que se detenga.')
   const estimate={...unit,wear:{...unit.wear}}
   repair(estimate,part.id)
   const {hp,risk}=stats(estimate)
   quote={part,hp,risk}
   tapped=drag=undefined;pinch=undefined;tipUntil=0
   sfx('click')
 }
 function acceptQuote(){
   const part=selectedSystem()
   if(!quote||!part||!serviceable()||part!==quote.part||running||rpm>0){quote=undefined;return}
   if(!model.pieces[selected].removed){remove();return}
   if(p.money<part.cost){quote=undefined;return notify('Te faltan '+euro(part.cost-p.money))}
   p.money-=part.cost
   repair(unit,part.id)
   save()
   s=stats(unit)
   faults=diagnosis(unit)
   refreshHealth()
   quote=undefined
   notify(part.name+' · Reparación guardada. Vuelve a montar.')
   sfx('buy')
 }
 function teardown(){
   if(running||rpm>50)return notify('Apaga y espera a que se detenga.')
   for(const p of model.pieces)p.removed=true
   dirty=true;tipUntil=0;sfx('shift')
   notify('Despiece completo en el banco')
 }
 function restore(){
   for(const p of model.pieces)p.removed=false
   dirty=true;tipUntil=0;sfx('click')
 }
 function modeTo(m:number){mode=m;dirty=true}
 const rect=(x:number,y:number,w:number,h:number,c:string)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const text=(message:string,x:number,y:number,size=20,color=white,align:CanvasTextAlign='left',italic=false,max=1250)=>{
  ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle'
  ctx.font=italic?'italic 800 '+size+'px "Barlow Condensed"':'700 '+size+'px "Chakra Petch"'
  ctx.fillText(message,x,y,max)
 }
 const bevel=(r:Rect,c:string)=>{
  const [x,y,w,h]=r
  ctx.fillStyle=c;ctx.beginPath()
  ctx.moveTo(x,y+8);ctx.lineTo(x+8,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w,y+h-8);ctx.lineTo(x+w-8,y+h);ctx.lineTo(x,y+h);ctx.fill()
 }
 const cycle=(dir:number)=>choose(selected+dir)
 const marker=(x:number,y:number,c:string)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();ctx.strokeStyle=white;ctx.lineWidth=1.5;ctx.stroke()}
   function warning(){
  const alerts=faults.filter(x=>x.wear>=35&&model.pieces.some(y=>healthId(y.id)===x.id))
  const issue=alerts[nextIssue]
  if(issue){
    choose(model.pieces.findIndex(p=>healthId(p.id)===issue.id))
    nextIssue=(nextIssue+1)%alerts.length
    if(mode!==3){
      mode=['pistons','rods','crank','cams'].includes(issue.id)?2:0
      if(issue.id==='pump'||issue.id==='injectors')yaw=Math.PI-.48
      else if(issue.id==='clutch')yaw=-1.24
      else if(issue.id==='oil')pitch=-.49
      else {yaw=.38;pitch=.17}
    }
    notify(issue.name+'  ·  Reparación '+issue.cost+' €')
  }
  else notify('Motor sin alertas de desgaste.')
 }
 function pick(p:Point){
   point.set((p.x-vx)/vw*2-1,1-(p.y-vy)/vh*2)
   ray.setFromCamera(point,camera)
   const visible=model.pieces.filter(x=>{let node:T.Object3D|null=x.node;while(node){if(!node.visible)return false;node=node.parent}return true})
   const hits=ray.intersectObjects(visible.map(x=>x.node),true)
   const hit=hits.find(x=>!(x.object as T.Mesh<T.BufferGeometry,T.Material>).material.transparent)||hits[0]
   if(hit){
      const id=model.pieces.findIndex(x=>x.node===hit.object||x.node===hit.object.parent?.parent)
      if(id>=0){choose(id);sfx('click')}
   }
 }
 function adjust(scale:number){zoom=clamp(zoom*scale,.56,2.4);dirty=true}
 function wheel(e:WheelEvent){
   const b=ctx.canvas.getBoundingClientRect()
   const p=innerWidth<innerHeight?
     {x:1280*(e.clientY-b.top)/b.height,y:720*(b.right-e.clientX)/b.width}:
     {x:1280*(e.clientX-b.left)/b.width,y:720*(e.clientY-b.top)/b.height}
   if(!inside(p,viewport))return
   e.preventDefault()
   adjust(Math.exp(-clamp(e.deltaY*(e.deltaMode?12:1),-120,120)*.0015))
 }
 ctx.canvas.addEventListener('wheel',wheel,{passive:false})
 function view(){
   if(!dirty&&elapsed-lastRender<(renderer.software?1/28:1/60))return
   if(!dirty&&rpm===0&&!spin)return
   const dist=model.opposed?6.6:model.rotary?4.7:5.6
   const height=(dist+spread*(model.opposed?5.8:6.25))/zoom,width=height*vw/vh
   camera.left=-width/2;camera.right=width/2;camera.bottom=-height/2;camera.top=height/2
   camera.updateProjectionMatrix()
   center.set(0,model.opposed?.27:model.rotary?.04:model.banks===2?.95:1.28+spread*.47,0)
   camera.position.set(18*Math.cos(pitch)*Math.sin(yaw),18*Math.sin(pitch),18*Math.cos(pitch)*Math.cos(yaw)).add(center)
   camera.lookAt(center);camera.updateMatrixWorld()
   model.advance(angle,boost,mode,selected,spread)
   preview=renderer.render(scene,camera);lastRender=elapsed;dirty=false
 }
 // Drag and tap share the display. A small excursion counts as a tap on release.
 return {frame(dt,input){
   ctx.save()
   elapsed+=dt
   const key=(code:string)=>input.pressed.has(code)
   const hit=(r:Rect)=>input.taps.some(p=>inside(p,r))
   const held=(r:Rect)=>input.pointers.some(p=>inside(p,r))
   const blocked=!!quote
   if(blocked){
     if(hit(cancel)||key('KeyX')){quote=undefined;tipUntil=0}
     else if(hit(confirm)||key('Enter')||key('NumpadEnter'))acceptQuote()
   }else{
   for(let i=0;i<4;i++)if(key('Digit'+(i+1))||hit([24+i*175,89,167,48]))modeTo(i)
   if(key('KeyQ')||hit([730,89,60,48]))adjust(1/1.17)
   if(key('KeyE')||hit([798,89,60,48]))adjust(1.17)
   if(key('Home')||hit([20,530,121,39]))home()
   if(key('KeyR')||hit([150,530,133,39]))spin=!spin
   if(key('KeyT')||hit([292,530,142,39]))slow=!slow
   if(key('KeyF')||hit(step)){
     if(running||rpm>0)notify('Apaga el motor para avanzar a mano.')
     else if(removed())notify('Monta las piezas para mover el cigüeñal.')
     else {angle=(angle+Math.PI/4)%(Math.PI*12);dirty=true}
   }
   if(key('ArrowLeft')||hit([909,157,48,54]))cycle(-1)
   if(key('ArrowRight')||hit([1189,157,48,54]))cycle(1)
   if(key('KeyX')||hit([908,356,197,54]))remove()
   if(hit([1112,356,124,54])){if(removed())restore();else teardown()}
   if(selectedSystem()?.cost&&(key('KeyP')||hit(quoteButton)))requestQuote()
   else if(hit([908,429,329,56]))warning()
   if(!quote&&compare){
     if(key('KeyA')||hit([802,14,174,51]))versionTo(0)
     if(key('KeyB')||hit([984,14,182,51]))versionTo(1)
   }
   if(!quote&&(key('Enter')||key('NumpadEnter')||hit(trigger)))start()
   }
   const gas=!blocked&&!quote&&(held(pedal)||input.keys.has('Space')||input.keys.has('KeyW'))
   if((gas&&!running&&rpm===0&&(key('KeyW')||key('Space')||hit(pedal))))start()
   if(!blocked&&!quote){
   for(const p of input.pointers.concat(input.taps))if(inside(p,slide)){
     throttle=clamp((p.x-288)/552,0,1)
     if(throttle<.025)throttle=0
   }
   const fingers=input.pointers.filter(p=>inside(p,viewport))
   for(const p of input.taps)if(inside(p,viewport)){drag=tapped=p;spin=false}
   if(fingers.length>=2){
     const d=Math.hypot(fingers[0].x-fingers[1].x,fingers[0].y-fingers[1].y)
     if(pinch&&pinch>8&&d>8)adjust(d/pinch)
     pinch=d;tapped=drag=undefined
   }else if(drag&&fingers.length){
     const p=fingers[0]
     if(tapped&&Math.hypot(tapped.x-p.x,tapped.y-p.y)>7)tapped=undefined
     yaw-=(p.x-drag.x)*.009;pitch=clamp(pitch+(p.y-drag.y)*.009,-1.47,1.47)
     drag=p;dirty=true
   }else if(!fingers.length){
     if(tapped&&preview)pick(tapped)
     tapped=drag=undefined;pinch=undefined
   }
   if(key('KeyD'))cycle(1)
   }
   const target=mode===3?1:0
   if(spread!==target){spread+=clamp(target-spread,-dt*3,dt*3);dirty=true}
   if(spin)yaw+=dt*.47
   const idle=(model.diesel?790:875)+Math.max(0,1-(elapsed-startTime)/6)*320
   const load=gas?1:throttle
   const targetRpm=running?(elapsed-startTime<.44?230:idle+(s.limit-idle)*load):0
   const slope=(targetRpm>rpm?8200:6200)*(1+.12*(unit.parts.flywheel||0))
   const was=rpm
   rpm+=clamp(targetRpm-rpm,-slope*dt,slope*dt)
   if(load===1&&rpm>=s.limit-20)rpm-=85*(.5+.5*Math.sin(elapsed*48))
   const limit=running&&rpm>s.limit-150
   boost+=(boostAt(s,rpm)*load*(running?1:0)-boost)*Math.min(1,dt*6)
   angle=(angle+dt*(rpm+was)*Math.PI/60/(slow?32:1))%(Math.PI*12)
   if(was>0&&rpm===0)dirty=true
   if(rpm>0)motor(s.sound,rpm,running?Math.max(.06,load):0,boost,unit.parts.exhaust||0,unit)
   view()
   const part=model.pieces[selected]
   const health=selectedSystem()
   const worn=part.value,broken=worn>=60
   const alert=faults.filter(f=>f.wear>=35&&model.pieces.some(p=>healthId(p.id)===f.id))
   const mark=part.removed?amber:broken?red:worn>=35?amber:blue
   const button=(r:Rect,t:string,on=false,c=red)=>{
    const [x,y,w,h]=r
    bevel(r,on?c:'#27344d')
    rect(x+7,y,w-7,2,on?'#ffffff73':'#586785')
    rect(x,y+h-5,w-7,5,'#050b194f')
    text(t,x+w/2,y+h*.49,h>=48?24:20,on&&c===blue?'#0c182b':white,'center',true,w-12)
   }
   rect(0,0,1280,720,'#070d1a')
   const glow=ctx.createRadialGradient(448,324,20,448,324,495)
   glow.addColorStop(0,'#2c435d');glow.addColorStop(.7,'#131f32');glow.addColorStop(1,'#0b1120')
   ctx.fillStyle=glow;ctx.fillRect(0,80,877,494)
   for(let i=0;i<24;i++)rect(16+36*i,148,1,377,'#b3d5ff0a')
   for(let i=0;i<11;i++)rect(16,155+36*i,850,1,'#b3d5ff0a')
   for(let i=0;i<43;i++)rect(15+i*20,512,i%4===0?2:1,i%4===0?10:4,'#596887')
   rect(0,0,1280,78,'#0e1526');rect(0,77,1280,2,'#445069')
   for(let i=0;i<3;i++){ctx.save();ctx.translate(35+i*14,18);ctx.transform(1,0,-.34,1,0,0);rect(0,0,8,41,red);ctx.restore()}
   text(s.engine,90,40,44,white,'left',true,248)
   text(model.config.toUpperCase()+'   /   '+s.cc+' cc   /   '+s.hp+' CV',352,27,21)
   text((model.diesel?'DIÉSEL':'GASOLINA')+'   ·   '+model.induction.toUpperCase(),352,53,18,gray)
   if(compare){
     button([802,14,174,51],'A · ACTUAL',version===0)
     button([984,14,182,51],'B · PROPUESTA',version===1)
   }else text('LABORATORIO 3D',1158,41,31,gray,'right',true)
   for(let i=0;i<4;i++)button([24+i*175,89,167,48],modes[i].toUpperCase(),i===mode)
   button([730,89,60,48],'−');button([798,89,60,48],'+')
   if(preview)ctx.drawImage(preview,vx,vy,vw,vh)
   if(!part.removed&&part.node.visible&&part.node.parent?.visible){
     box.setFromObject(part.node).getCenter(cursor).project(camera)
     if(Math.abs(cursor.x)<.98&&Math.abs(cursor.y)<.98)marker(vx+(1+cursor.x)*vw/2,vy+(1-cursor.y)*vh/2,mark)
   }
   button([20,530,121,39],'CENTRAR')
   button([150,530,133,39],'GIRO 360°',spin,blue)
   button([292,530,142,39],slow?'LENTO 1:32':'REAL 1:1',slow,blue)
   button(step,'+45° MANUAL')
   text('Arrastra para girar · Toca una pieza',862,549,17,gray,'right',false,270)
   bevel([887,91,371,475],'#182238')
   rect(887,91,369,3,'#495976')
   text('INSPECCIÓN',909,124,27,white,'left',true)
   text((selected+1)+' / '+model.pieces.length,1236,124,19,gray,'right')
   button([909,157,48,54],'<');button([1189,157,48,54],'>')
   text(part.name,1073,184,27,mark,'center',true,212)
   const keyPart=part.id==='turbo'?(unit.parts.twin?'twin':unit.parts.supercharger?'supercharger':'turbo'):part.id
   const level=unit.parts[keyPart]||0
   const description=model.rotary&&part.id==='pistons'?'Gira una vez por cada tres del eje.':instructions[part.id]||'Mecanismo interno.'
   text(description,909,239,18,gray,'left',false,329)
   text(part.removed?'DESMONTADA':partLabel(keyPart,level).toUpperCase(),909,275,19,part.removed?amber:white,'left',false,171)
   text(health?'ESTADO '+Math.round(100-worn)+' %':part.removed?'FUERA':'EN BANCO',1236,275,19,mark,'right')
   rect(909,294,328,8,'#080e1a');rect(909,294,328*(100-worn)/100,8,mark)
   text(health?health.code+'  ·  '+health.symptom:'Sin testigo independiente',909,329,17,broken?red:gray,'left',false,328)
   button([908,356,197,54],part.removed?'MONTAR':'DESMONTAR',part.removed)
   if(removed())button([1112,356,124,54],'MONTAR TODO')
   else button([1112,356,124,54],'VACIAR')
   const advisory=alert.length?'VER AVISO  ·  '+alert[nextIssue].code+'  ('+(nextIssue+1)+'/'+alert.length+')':health?.cost?'SIN AVISOS':'DIAGNÓSTICO  ·  SIN AVISOS'
   button([908,429,health?.cost?179:329,56],advisory,!!alert.length)
   if(health?.cost)button(quoteButton,serviceable()?'REPARAR':'SOLO PRUEBA',serviceable(),blue)
   if(part.cylinder!==undefined&&!part.removed){
      const phase=model.cycle(part.cylinder,angle)
      const stroke=Math.floor(phase/180)%4
      const color=[blue,white,amber,red][stroke]
      text('CIL. '+(part.cylinder+1)+'  ·  '+strokes[stroke].toUpperCase(),909,511,20,color)
      text(Math.floor(phase)+'°',1237,511,19,gray,'right')
      for(let i=0;i<4;i++)rect(909+i*83,528,79,6,'#344158')
      rect(909+stroke*83,528,79*(phase%180)/180,6,color)
   }else{
      text('Prueba de montaje temporal',1072,515,18,gray,'center')
      text(health?.cost&&serviceable()?'Presupuesto · '+euro(health.cost):'Gira y explora los conjuntos',1072,538,18,gray,'center')
   }
   rect(0,575,1280,145,'#0f182a')
   text(String(Math.round(rpm)).padStart(4,'0'),20,636,76,limit?red:white,'left',true)
   text('RPM',207,652,22,gray)
   text(format(boost,2)+' BAR',23,693,22,blue)
   text(running?'EN MARCHA':'APAGADO',258,693,17,running?green:gray,'right')
   const coolant=Math.round(86+(rpm/(s.limit||6500))*20+(unit.wear?.radiator||0)*.2+(unit.wear?.gasket||0)*.18)
   const oilBar=Math.max(1.2,(1.4+3.6*(rpm/(s.limit||6500)))*(1-(unit.wear?.oil||0)*.0045))
   text('TEMP '+coolant+' °C',455,646,16,coolant>=105?red:gray,'left')
   text('ACEITE '+format(oilBar,1)+' BAR',602,646,16,oilBar<1.6?amber:gray,'left')
   const fill=Math.round(rpm/s.limit*42)
   for(let i=0;i<42;i++)rect(285+13.5*i,593,10,26,i>=fill?'#344158':i>36?red:i>30?amber:blue)
   text('GAS FIJO',286,646,18,gray);text(Math.round(throttle*100)+' %',848,646,18,white,'right')
   rect(288,674,552,6,'#53627d');rect(288,674,552*throttle,6,blue);rect(282+552*throttle,665,14,24,white)
   for(const [r,t,sub,on] of [[trigger,running?'APAGAR':'ARRANCAR','INTRO',running],[pedal,'GAS','W  /  ESPACIO',gas]] as const){
     bevel([...r],r===pedal||on?red:'#354564')
     text(t,r[0]+r[2]/2,627,37,white,'center',true)
     text(sub,r[0]+r[2]/2,670,18,white,'center')
   }
   if(tipUntil>elapsed){
     bevel([135,438,608,55],'#071021ed')
     text(tip,439,466,21,amber,'center')
   }
   if(quote){
     const issue=quote.part
     const risk=(v:number)=>format(100*v,1)+' %'
     rect(0,0,1280,720,'#050a16c9')
     bevel([293,157,694,406],'#19263d')
     rect(310,157,677,4,blue)
     text('REPARACIÓN  /  '+issue.code,326,199,24,blue,'left',true)
     text(sandbox?'SANDBOX':'SALDO  '+euro(p.money),950,199,20,gray,'right')
     text(issue.name.toUpperCase(),326,245,39,white,'left',true,580)
     text(euro(issue.cost),949,245,30,amber,'right',true)
     text('Conjunto completo   ·   '+issue.symptom,326,282,19,gray,'left',false,617)
     const rows=[
       ['Estado',format(100-issue.wear,1)+' %','100 %'],
       ['Potencia',s.hp+' CV',quote.hp+' CV'],
       ['Riesgo mecánico',risk(s.risk),risk(quote.risk)]
     ]
     rows.forEach(([label,before,after],index)=>{
       const y=325+index*36
       text(label,326,y,21,gray)
       text(before,709,y,21,white,'right')
       text('→',754,y,19,gray)
       text(after,949,y,21,before===after?white:green,'right')
     })
     text(part.removed?'Incluye piezas y mano de obra. Vuelve a montar después.':'Desmonta '+part.name+' antes de confirmar el pago.',326,437,18,gray,'left',false,617)
     button(cancel,'CANCELAR')
     button(confirm,part.removed?'CONFIRMAR  ·  '+euro(issue.cost):'DESMONTAR SIN COSTE',true,part.removed?red:blue)
   }
   ctx.restore()
  },dispose(){ctx.canvas.removeEventListener('wheel',wheel);renderer.dispose();model.dispose()}
 }
}
