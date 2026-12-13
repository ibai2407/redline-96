import {power, torque, stats} from './physics'
import {racer,step} from './race'
import {drawCar} from './sprite'
import type {Car} from './types'
import {btn} from './ui'
import {icon} from './icons'

// Two dry quarter-mile runs with identical tyre preparation and no reaction delay.
// Using the race integrator also captures shift time, heat, lag and wheelspin.
export function predict(car:Car){
 const r=racer(car,false)
 r.tyre=65
 const speeds=[0]
 let elapsed=0, hundred=0,peakHeat=82,slip=0
 const dt=1/120
 for(let i=0;i<120*50&&r.x<402.336;i++){
   const v=r.v*3.6,x=r.x
   step(r,dt,true,false,true,true,false,true)
   const km=r.v*3.6
   if(!hundred&&km>=100)hundred=elapsed+dt*(100-v)/(km-v)
   if(r.slip>.2)slip+=dt
   peakHeat=Math.max(peakHeat,r.heat)
   while(speeds.length<=r.x&&speeds.length<=402)speeds.push(v+(km-v)*(speeds.length-x)/(r.x-x))
   elapsed+=r.x>402.336?dt*(402.336-x)/(r.x-x):dt
 }
 return {speeds,hundred,quarter:r.x>=402.336?elapsed:0,slip,peakHeat,wear:r.wear}
}
type Run=ReturnType<typeof predict>
type Curve=ReturnType<typeof stats>
const shade=['#fe5365','#4be6fe'], before=['#ffafbb','#a6dced']
const fmt=(n:number,d=0)=>n.toFixed(d).replace('.',',')
let graph=0
function metrics(c:Car,s:Curve,r:Run) {
 const t=c.tune
 return {
  hp:s.hp,nm:s.nm,weight:s.kg,risk:s.risk*100,kgcv:s.kg/s.hp,
  shift:s.shift*1000,boost:s.boost,loss:s.loss*100, grip:s.grip*100,
  nitro:s.nitro, limit:s.limit, safe:s.safeRpm, capacity:s.boostCeiling,
  fuel:s.fuelReserve,strength:s.strengthReserve,quarter:r.quarter,hundred:r.hundred,
  slip:r.slip,heat:r.peakHeat,wear:r.wear,spool:s.spool,
  brakes:100*Math.min(1.48,s.grip)*(1+.12*(c.parts.brakes||0))*(1-.009*Math.abs(60-t.bias)),
  v1:s.limit*2*Math.PI*.304*3.6/(60*t.gears[0]*t.final),vmax:s.limit*2*Math.PI*.304*3.6/(60*t.gears[t.gears.length-1]*t.final),
 }
}
type Key=keyof ReturnType<typeof metrics>
const captions:Record<Key,[string,string,number,number]>={
 hp:['Potencia','CV',0,1],nm:['Par motor','Nm',0,1],weight:['Peso','kg',0,-1],risk:['Riesgo','%',1,-1],
 kgcv:['Peso / potencia','kg/CV',2,-1],shift:['Cambio','ms',0,-1],boost:['Presión','bar',2,0],loss:['Pérdidas','%',1,-1],grip:['Índice de agarre','',1,1],
 nitro:['Nitro','CV',0,1],limit:['Corte','rpm',0,0],safe:['Límite seguro','rpm',0,1],capacity:['Tope presión','bar',2,0],
 fuel:['Margen de caudal','pts',1,1],strength:['Margen interno','pts',1,1],quarter:['¼ milla','s',3,-1],hundred:['0 – 100 km/h','s',2,-1],
 slip:['Patinaje','s',2,-1],heat:['Temperatura','°C',1,-1],wear:['Desg. embrague','pts',2,-1],spool:['Plena carga','rpm',0,-1],brakes:['Índice de frenada','',1,1],
 v1:['Corte en 1ª','km/h',1,0],vmax:['Corte en última','km/h',1,0],
}
const focus:Record<string,Key[]>={
 intake:['hp','nm','fuel'],injectors:['fuel','risk'],pump:['fuel','risk'],block:['strength','risk'],pistons:['strength','risk'],rods:['strength','safe'],crank:['safe','strength'],turbo:['hp','boost','risk','weight'],twin:['hp','boost','risk','weight'],supercharger:['hp','boost','risk','weight'],wastegate:['capacity','risk'],blowoff:['spool','boost'],intercooler:['heat','hp'],radiator:['heat'],oil:['heat'],clutch:['wear','shift'],gearbox:['shift','loss'],flywheel:['weight','shift'],tires:['grip','slip'],diff:['grip','loss'],suspension:['grip','slip'],weight:['weight','kgcv'],nitro:['nitro','heat'],brakes:['brakes','grip'],swap:['hp','nm','weight','risk'],limit:['limit','safe','risk'],boost:['boost','risk','hp'],bias:['brakes'],final:['v1','vmax'],gear:['v1','vmax'],launch:['slip','wear'],camber:['grip','slip'],pressure:['grip','slip'],height:['grip'],stiffness:['grip'],nitroRpm:['nitro','heat'],
}
const blank=(k:Key,v:number)=>(k==='quarter'||k==='hundred')&&v===0
function comparePanel(car:Car,next:Car,a:Curve,b:Curve,base:Run,test:Run,id:string){
 const x=metrics(car,a,base),y=metrics(next,b,test)
 const keys=new Set<Key>([...(focus[id]||[]),'hp','nm','hundred','quarter','risk','kgcv'])
 if(id!=='swap'&&b.risk>a.risk)keys.delete('kgcv')
 return [...keys].slice(0,6).map(k=>{
  const [label,unit,d,sign]=captions[k]
  const u=x[k],v=y[k],missing=blank(k,u)||blank(k,v)
  const diff=missing?0:+(v-u).toFixed(d)
  const tone=sign*diff>0?'green':sign*diff<0?'red':diff?'gold':'dim'
  const value=(n:number)=>blank(k,n)?'—':fmt(n,d)
  return `<div class="gain"><div class="split">${label}<b class="${tone}">${diff?(diff>0?'+':'')+fmt(diff,d):missing?'—':'='}</b></div><div class="values"><small>${value(u)} › </small>${value(v)} <em>${unit}</em></div></div>`
 }).join('')
}

function chart(el:HTMLCanvasElement,a:Curve,b:Curve,base:Run,test:Run){
 const ctx=el.getContext('2d')!
 const W=690,H=223,X=49,Y=11,R=W-20,B=190
 const max=graph?402:Math.ceil(Math.max(a.limit,b.limit)/1000)*1000
 const top=graph?Math.max(...base.speeds,...test.speeds):Math.max(a.hp,a.nm,b.hp,b.nm)
 const scale=Math.max(40,Math.ceil(top/40)*40)
 const val=(v:number,version:number,i:number)=>{
   if(graph)return (version?test:base).speeds[Math.round(v)]
   const s=version?b:a
   return v>s.limit||v<800?undefined:i?torque(s,v):power(s,v)
 }
 const px=(v:number)=>X+v/max*(R-X),py=(n:number)=>B-n/scale*(B-Y)
 function draw(where:number){
   const value=Math.round(where*max)
   ctx.setTransform(2,0,0,2,0,0)
   ctx.clearRect(0,0,W,H)
   ctx.fillStyle='#0a101e';ctx.fillRect(X,Y,R-X,B-Y)
   ctx.font='700 15px "Chakra Petch"'
   const divisions=graph?4:max/1000
   for(let j=0;j<=divisions;j++){
     const x=px(max*j/divisions)
     ctx.fillStyle='#26344c';ctx.fillRect(x,Y,1,B-Y)
     ctx.fillStyle='#a1b2ce';ctx.textAlign='center'
     ctx.fillText(graph?(j===4?'402 m':String(j*100)):j===divisions?j+'k':String(j),x,B+21)
   }
   for(let j=0;j<=4;j++){
     const y=py(scale*j/4)
     ctx.fillStyle='#26344c';ctx.fillRect(X,y,R-X,1)
     ctx.fillStyle='#9eb2cf';ctx.textAlign='right';ctx.fillText(String(scale*j/4),X-10,y+5)
   }
   for(let i=0;i<(graph?1:2);i++)for(let v=1;v>=0;v--){
     let start=-1,end=0
     ctx.beginPath()
     for(let q=0;q<=max;q+=graph?1:10){
       const n=val(q,v,i)
       if(n===undefined)continue
       const x=px(q)
       if(start<0){ctx.moveTo(x,py(n));start=x}else ctx.lineTo(x,py(n))
       end=x
     }
     if(start<0)continue
     const color=graph?(v?shade[1]:shade[0]):shade[i]
     ctx.setLineDash(v?[]:[7,6]);ctx.strokeStyle=v?color:graph?shade[0]:before[i];ctx.lineWidth=v?3:2
     ctx.stroke()
     if(v){
       ctx.lineTo(end,B);ctx.lineTo(start,B);ctx.closePath()
       const g=ctx.createLinearGradient(0,Y,0,B)
       g.addColorStop(0,color+'32');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fill()
     }
   }
   ctx.setLineDash([])
   ctx.fillStyle='#e2f2ff99';ctx.fillRect(px(value),Y,1.5,B-Y)
   const read=(n:number|undefined)=>n===undefined?'—':fmt(n,graph?1:0)
   let text='<b>'+value+(graph?' m':' rpm')+'</b>'
   for(let i=0;i<(graph?1:2);i++){
     const u=val(value,0,i),v=val(value,1,i)
     if(v!==undefined){ctx.fillStyle=shade[graph?1:i];ctx.beginPath();ctx.arc(px(value),py(v),5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=1.5;ctx.stroke()}
     text+='<span style="color:'+shade[graph?1:i]+'">'+read(u)+' → '+read(v)+(graph?' km/h':i?' Nm':' CV')+'</span>'
   }
   el.parentElement!.querySelector('.probe')!.innerHTML=text
 }
 draw(graph?.96:Math.min(a.limit,b.limit)*.75/max)
 el.onpointermove=el.onpointerdown=(e:PointerEvent)=>{
 const r=el.getBoundingClientRect()
 draw(Math.min(1,Math.max(0,((e.clientX-r.left)*W/r.width-X)/(R-X))))
 }
}

export function comparison(car:Car,chosen:Car,name:string,id:string,view:(car:Car)=>void){
 let candidate=chosen
 const a=stats(car),base=predict(car)
 const update=(target:Car,what=id,label=name)=>{
  candidate=target
  const screen=document.querySelector<HTMLElement>('.analysis')
  if(!screen)return
  const b=stats(candidate),test=predict(candidate)
  screen.querySelector('.analysis-name')!.textContent=label
  screen.querySelector('.matrix')!.innerHTML=comparePanel(car,candidate,a,b,base,test,what)
  screen.querySelector('.legend')!.innerHTML=graph?'<span class="red">┄ Actual</span><span class="cyan">━ Propuesta</span> · km/h':'<span class="red">━ CV</span><span class="cyan">━ Nm</span><span>┄ Actual</span> · rpm × 1000'
  screen.querySelectorAll('.graph-modes button').forEach((el,i)=>el.classList.toggle('active',i===graph))
  const el=screen.querySelector<HTMLCanvasElement>('#curve')!
  chart(el,a,b,base,test)
  const carEl=screen.querySelector<HTMLCanvasElement>('#compare-car')!
  const ctx=carEl.getContext('2d')!;ctx.clearRect(0,0,carEl.width,carEl.height)
  drawCar(ctx,candidate,157,110,282)
  screen.querySelector('.newengine')!.textContent=a.engine===b.engine?b.engine:a.engine+' → '+b.engine
  const causes=[]
  if(b.fuelReserve<0)causes.push('alimentación')
  if(b.strengthReserve<0)causes.push('internos')
  if(b.limit>b.safeRpm)causes.push('corte')
  const warn=screen.querySelector<HTMLElement>('.impact')!
  warn.className='impact '+(b.risk>.001?'gold':'dim')
  warn.textContent=b.risk>.001?'Riesgo '+fmt(b.risk*100,1)+' % · Revisa '+(causes.join(', ')||'presión'):graph?'Estimación en seco · automático · gomas a 65 °C · nitro si está montado':'Curvas sin nitro · Arrastra para comparar a cualquier régimen'
 }
 let liveKey=id
 const body=`<section class="analysis">
  <div class="engine-strip"><canvas id="compare-car" width="314" height="128"></canvas>
  <div class="flex"><h3>${a.name}</h3><span class="newengine"></span></div>
  ${btn(icon('engine',24)+'Motor actual',()=>view(car),'motor-now')}${btn('Probar 3D<br>+ sonido',()=>view(candidate),'testmotor')}</div>
  <div class="graph-body"><div class="split"><div class="analysis-name"></div><div class="row graph-modes">
  ${['Banco','Pista'].map((l,i)=>btn(l,()=>{graph=i;update(candidate,liveKey)})).join('')}</div></div>
  <div class="legend"></div>
  <canvas id="curve" width="1380" height="446" aria-label="Comparación entre montaje actual y propuesta"></canvas>
  <div class="probe"></div>
  <div class="matrix"></div><div class="impact"></div></div></section>`
 queueMicrotask(()=>update(chosen))
 return {body,update:(car:Car,key:string,label?:string)=>{liveKey=key;update(car,key,label)}}
}
