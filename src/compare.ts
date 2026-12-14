import {boostAt,power,torque,stats} from './physics'
import {racer,step} from './race'
import {diagnosis,fuelUse,wearAfterRace} from './condition'
import {createCar} from './state'
import {drawCar} from './sprite'
import type {Car} from './types'
import {btn} from './ui'
import {icon} from './icons'

const marks = [100, 201.168, 402.336, 804.672, 1609.344]
const distances = ['100 m','⅛ mi','¼ mi','½ mi','1 mi']
const dt=1/120
const fmt=(n:number,d=0)=>n.toFixed(d).replace('.',',')
const speedAtCut = (s:Curve,i:number) => s.limit * 2 * Math.PI * .304 * 3.6 / (60*s.gears[i]*s.final)
const servicePrice=(c:Car)=>diagnosis(c).reduce((sum,item)=>sum+item.cost,0)
type Curve=ReturnType<typeof stats>

// A single pass produces exact splits plus samples at metre boundaries.
// Like the dry automatic rival, from rest at idle with gas and nitrous held.
export function predict(car:Car){
 const r=racer(car,false)
 r.tyre=65
 const series=()=>new Float32Array(Math.ceil(marks[4])+1)
 const speeds=series(), pressure=series(), temp=series(), rpm=series(), spin=series(), acceleration=series(), seconds=series()
 temp[0]=r.heat;rpm[0]=r.rpm
 const splits = Array<number>(5).fill(NaN)
 let meter=1, mark=0, hundred=NaN, two=NaN, peakHeat=82,slip=0,shifts=0
 for(let i=0;i<120*90&&mark<marks.length;i++){
   const v=r.v*3.6,x=r.x,gear=r.gear
   step(r,dt,true,false,true,true,false,true)
   const km=r.v*3.6
   if(!hundred&&km>=100)hundred=(i+(100-v)/(km-v))*dt
   if(!two&&km>=200)two=(i+(200-v)/(km-v))*dt-hundred
   if(r.slip>.18)slip+=dt
   if(r.gear!==gear)shifts++
   peakHeat=Math.max(peakHeat,r.heat)
   while(meter<=r.x&&meter<speeds.length){
    const t=(meter-x)/(r.x-x)
    speeds[meter]=v+(km-v)*t
    seconds[meter]=(i+t)*dt
    pressure[meter]=r.boost
    temp[meter]=r.heat
    rpm[meter]=r.rpm
    spin[meter]=r.slip*100
    acceleration[meter]=r.a
    meter++
   }
   while(r.x>=marks[mark]){splits[mark]=(i+(marks[mark]-x)/(r.x-x))*dt;mark++}
 }
 const mile=splits[4],damage=Math.min(100,r.damage+r.wear*.13)
 let service=NaN,consumption=NaN
 if(mile){
   const after={...car,wear:{...car.wear},used:{...car.used}}
   for(const k of Object.keys(after.used))after.used[k]=Math.min(65,after.used[k]+1)
   wearAfterRace(after,{time:mile,won:false,rival:0,reaction:0,top:r.top*3.6,speed:r.v*3.6,t100:hundred,t200:two,splits:[],falseStart:false,peakHeat,wheelspin:slip,shifts,overrevs:r.overrevs,damage},marks[4])
   after.damage=Math.min(100,after.damage+damage)
   const repair=(damage:number)=>Math.ceil(damage*r.s.price*.004)
   service=servicePrice(after)-servicePrice(car)+repair(after.damage)-repair(car.damage)
   consumption=fuelUse(after,marks[4])
 }
 // Separate unloaded throttle test. It isolates flywheel / ECU response from
 // traction, gearing and the boost pressure carried through a gear change.
 const free=racer(car,false)
 let response=NaN,lag=NaN
 for(let i=1;i<=120*5;i++){
   step(free,dt,true,true,false,false,false,true)
   if(!response&&free.rpm>=3500) response=i*dt*1000
   if(!lag&&free.s.boost>0&&free.boost>=.9*free.s.boost)lag=i*dt
   if(response&&(!free.s.boost||lag))break
 }
 return {speeds,pressure,temp,rpm,spin,acceleration,seconds,last:meter-1,hundred,two,quarter:splits[2],splits,slip,peakHeat,wear:r.wear,top:r.top*3.6,response,lag,damage,service,consumption}
}

type Run=ReturnType<typeof predict>
// A revision key deliberately excludes liveries, fuel, presets and history.
// The short LRU avoids rerunning the stock and owned car on every slider move.
const cache=new Map<string,Run>()
function setup(c:Car){
 const key=JSON.stringify([c.id,c.swap,c.tune,c.parts,c.damage,c.used,c.wear])
 const r=cache.get(key)??predict(c)
 cache.delete(key);cache.set(key,r)
 if(cache.size>9)cache.delete(cache.keys().next().value!)
 const s=stats(c), t=c.tune
 const data={
  hp:s.hp,nm:s.nm,weight:s.kg,risk:s.risk*100,kgcv:s.kg/s.hp,
  shift:s.shift*1000,boost:s.boost,loss:s.loss*100,grip:s.grip*100,
  nitro:s.nitro,limit:s.limit,safe:s.safeRpm,capacity:s.boostCeiling,
  fuel:s.fuelReserve,strength:s.strengthReserve,
  sprint:r.splits[0],eighth:r.splits[1],quarter:r.quarter,half:r.splits[3],mile:r.splits[4],
  hundred:r.hundred,two:r.two,top:r.top,
  slip:r.slip,heat:r.peakHeat,wear:r.wear,spool:s.boost?s.spool:NaN,
  brakes:100*Math.min(1.48,s.grip)*(1+.12*(c.parts.brakes||0))*(1-.009*Math.abs(60-t.bias))*(s.brakeFactor??1),
  v1:speedAtCut(s,0),vmax:speedAtCut(s,s.gears.length-1),
  consumption:r.consumption,front:(s.frontLoad??0)*100,drag:s.cd,damage:r.damage,service:r.service,
  lag:r.lag,response:r.response,wheels:s.hp*(1-s.loss),
 }
 return {s,r,data}
}
type Setup=ReturnType<typeof setup>
type Key=keyof Setup['data']
const captions:Record<Key,[string,string,number,number,string]>={
 hp:['Potencia','CV',0,1,'Potencia al cigüeñal sin nitro. Un corte bajo impide alcanzar el pico.'],
 nm:['Par motor','Nm',0,1,'La fuerza de giro del motor se multiplica en la caja y el grupo final.'],
 wheels:['A la rueda','CV',1,1,'Potencia del motor menos las pérdidas en la transmisión, sin contar el patinaje.'],
 loss:['Pérdidas','%',1,-1,'Una caja más eficiente deja pasar más potencia. El desgaste aumenta las pérdidas.'],
 weight:['Peso','kg',0,-1,'Los refuerzos, el turbo y la refrigeración añaden peso. Un volante ligero lo reduce.'],
 kgcv:['Peso / potencia','kg/CV',2,-1,'Cuanto menor sea el peso que mueve cada caballo, más fácil será acelerar.'],
 front:['Carga delantera','%',1,0,'El peso del motor cambia la carga del eje delantero. Al acelerar se desplaza parte de la carga hacia atrás.'],
 drag:['Coef. aerodinámico','',3,-1,'La resistencia del aire aumenta con el cuadrado de la velocidad. Más apoyo puede penalizar la punta.'],
 response:['Respuesta','ms',0,-1,'Tiempo en vacío de 900 a 3500 rpm. Un volante más ligero y el ajuste de ECU agilizan la subida.'],
 boost:['Presión','bar',2,0,'Objetivo bajo carga plena, limitado por el equipo instalado y su desgaste.'],
 lag:['Carga al 90 %','s',2,-1,'Demora desde ralentí al 90 % de presión en la prueba de acelerador. Un turbo grande tarda más en cargar.'],
 spool:['Plena carga','rpm',0,-1,'Régimen al que se alcanza la presión objetivo en el banco a carga estable.'],
 capacity:['Tope presión','bar',2,0,'La válvula de control permite subir el tope de presión. Revisa antes el margen de alimentación.'],
 fuel:['Margen de caudal','pts',1,1,'Un margen negativo limita la potencia y aumenta el riesgo. Combina bomba e inyectores.'],
 strength:['Margen interno','pts',1,1,'Si el esfuerzo supera la resistencia, refuerza bloque, pistones, bielas o cigüeñal.'],
 risk:['Riesgo','%',1,-1,'Índice de esfuerzo mecánico. Sube con exceso de presión, falta de combustible o régimen inseguro.'],
 safe:['Límite seguro','rpm',0,1,'El cigüeñal, las bielas, la culata y la electrónica condicionan el régimen seguro.'],
 limit:['Corte','rpm',0,0,'Un corte más alto estira cada marcha. Superar el límite seguro aumenta los daños.'],
 shift:['Cambio','ms',0,-1,'Duración base sin ayudas. El momento de cambiar y el uso de embrague modifican esta cifra en pista.'],
 v1:['Corte en 1ª','km/h',1,0,'Velocidad teórica al corte sin patinar. Una primera corta da más fuerza a las ruedas.'],
 vmax:['Corte en última','km/h',1,0,'Límite por desarrollo. El motor puede quedarse sin fuerza mucho antes de alcanzarlo.'],
 nitro:['Nitro','CV',0,1,'Potencia adicional mientras quede gas y se supere el régimen de activación.'],
 grip:['Índice de agarre','',1,1,'El neumático, la suspensión y el diferencial condicionan la fuerza aprovechable.'],
 brakes:['Índice de frenada','',1,1,'Frenada en carretera seca. Depende de la adherencia, el reparto y el estado de los frenos.'],
 hundred:['0 – 100 km/h','s',2,-1,'El desarrollo corto ayuda al arrancar hasta que las ruedas empiezan a patinar.'],
 two:['100 – 200 km/h','s',2,-1,'Una raya indica que el coche no alcanzó 200 km/h antes de completar la milla.'],
 sprint:['100 metros','s',3,-1,'Salida desde parado sin tiempo de reacción, en seco y con gomas a 65 °C.'],
 eighth:['⅛ milla','s',3,-1,'Paso por 201 m. El momento de cambiar de segunda a tercera puede decidir la carrera.'],
 quarter:['¼ milla','s',3,-1,'Paso por 402 m. Un cambio extra justo antes de meta puede costarte varias décimas.'],
 half:['½ milla','s',3,-1,'Paso por 805 m. A estas velocidades el aire empieza a frenar mucho más al coche.'],
 mile:['1 milla','s',3,-1,'Paso por 1609 m. Cuida la temperatura, la resistencia al aire y el desarrollo de la última marcha.'],
 top:['Punta en pista','km/h',1,1,'Velocidad máxima observada durante la milla, con resistencia aerodinámica y temperatura reales del juego.'],
 slip:['Patinaje','s',2,-1,'Tiempo con patinaje superior al 18 % durante la milla. Prueba a bajar las rpm de salida.'],
 heat:['Temperatura','°C',1,-1,'Máximo durante la milla. A partir de 109 °C el motor pierde potencia. Mejora la refrigeración.'],
 wear:['Desg. embrague','pts',2,-1,'Desgaste por arrancar con el embrague patinando. Lanzar desde menos vueltas reduce el esfuerzo.'],
 damage:['Daño','pts',2,-1,'Daño acumulado en la milla. El riesgo mecánico, el calor y el corte excesivo son sus causas principales.'],
 consumption:['Consumo','%',2,-1,'Porcentaje del depósito gastado en una milla. Sube con la mezcla rica, la cilindrada y la presión.'],
 service:['Mantenimiento','€',0,-1,'Coste adicional estimado de reparar daños y desgaste de componentes tras la milla, sin repostaje.'],
}
const focus:Record<string,Key[]>={
 intake:['hp','nm','fuel'],injectors:['fuel','risk'],pump:['fuel','risk'],block:['strength','risk'],pistons:['strength','risk'],rods:['strength','safe'],crank:['safe','strength'],turbo:['hp','boost','risk','weight'],twin:['hp','boost','risk','weight'],supercharger:['hp','boost','risk','weight'],wastegate:['capacity','risk'],blowoff:['spool','boost'],intercooler:['heat','hp'],radiator:['heat'],oil:['heat'],clutch:['wear','shift'],gearbox:['shift','loss'],flywheel:['weight','shift'],tires:['grip','slip'],diff:['grip','loss'],suspension:['grip','slip'],weight:['weight','kgcv'],nitro:['nitro','heat'],brakes:['brakes','grip'],swap:['hp','nm','weight','risk'],limit:['limit','safe','risk'],boost:['boost','risk','hp'],bias:['brakes'],final:['v1','vmax'],gear:['v1','vmax'],launch:['slip','wear'],camber:['grip','slip'],pressure:['grip','slip'],height:['grip'],stiffness:['grip'],nitroRpm:['nitro','heat'],
}
Object.assign(focus,{
 turbo:['hp','boost','risk','lag','heat','weight'],twin:['hp','boost','risk','lag','heat','weight'],supercharger:['hp','boost','risk','lag','heat','weight'],
 ecuTrim:['response','fuel','risk'],mixture:['consumption','fuel','risk','heat'],cams:['nm','hp','quarter'],damping:['grip','slip'],toe:['grip','drag'],width:['grip','weight','drag'],aero:['grip','drag','top'],flywheel:['weight','response','shift'],blowoff:['spool','lag','boost'],swap:['hp','nm','weight','front','quarter','risk'],repair:['hp','nm','risk','grip','loss','service'],
})
const format=(v:number,d:number)=>isFinite(v)?fmt(v,d):'—'
function diff(set:Setup[],k:Key){
 const [label,unit,d,sign,help]=captions[k]
 const values=set.map(t=>t.data[k])
 const [stock,now,next]=values.map(n=>format(n,d))
 const delta=+(values[2]-values[1]).toFixed(d)
 const ratio=delta/Math.max(1,...values.filter(Number.isFinite).map(Math.abs))
 const tone=sign*delta>0?'green':sign*delta<0?'red':delta?'gold':'dim'
 const change=!isFinite(delta)?'—':delta?(delta>0?'+':'')+fmt(delta,d):'='
 return {label,unit,help,stock,now,next,change,tone,ratio}
}
function matrix(set:Setup[],id:string){
 const keys=new Set<Key>([...(focus[id]||[]),'hp','nm','hundred','quarter','risk','kgcv'])
 return [...keys].slice(0,6).map(k=>{
  const {label,unit,now,next,change,tone,help}=diff(set,k)
  return `<button class="gain" data-key="${k}" title="${help}"><span class="split">${label}<b class="${tone}">${change}</b></span><span class="values"><small>${now} › </small>${next} <em>${unit}</em></span></button>`
 }).join('')
}

let graph=0
let openKey:Key|undefined
let tableScroll=0
function table(el:HTMLElement, set:Setup[],target?:Key){
 const k=target??openKey
 el.innerHTML='<div class="metrics-row metrics-title"><span>Magnitud</span><span>Serie</span><span>Actual</span><span class="cyan">Previsto</span><span>Diferencia</span></div>'+
 (Object.keys(captions) as Key[]).map(key=>{
   const {label,unit,help,stock,now,next,change,tone,ratio}=diff(set,key)
   const size=Math.round(Math.min(.5,Math.abs(ratio||0))*100)
   return `<details data-metric="${key}" ${k===key?'open':''}><summary class="metrics-row"><span>${label} <small>${unit}</small></span><span>${stock}</span><span>${now}</span><span class="cyan">${next}</span><span class="${tone}">${change}<i style="left:${ratio<0?50-size:50}%;width:${size}%"></i></span></summary><p>${help}</p></details>`
 }).join('')
 el.querySelectorAll<HTMLDetailsElement>('details').forEach(det=>{
  det.ontoggle=()=>{
   if(!det.open){if(det.dataset.metric===openKey)openKey=undefined;return}
   openKey=det.dataset.metric as Key
   el.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(other=>{if(other!==det)other.open=false})
  }
 })
 if(target){
  const item=el.querySelector<HTMLElement>('[open]')!
  el.scrollTop=item.offsetTop-56
 }else el.scrollTop=tableScroll
 el.onscroll=()=>{tableScroll=el.scrollTop}
}

const colors=['#ccd6ea','#ffbc65','#51e4fb']
const modes=['Banco','Pista','Caja','Datos']
const bench=['CV + Nm','Potencia · CV','Par · Nm','Turbo · bar','Rueda · CV']
const strip=['Velocidad · km/h','Tiempo · s','Régimen · rpm','Presión · bar','Motor · °C','Patinaje · %','Aceleración · m/s²']
const choice=[0,0,0]
const point=[.65,.95,.48]
let span=2
const clamp=(v:number)=>Math.max(0,Math.min(1,v))

type Trace={version:number;gear?:number;torque?:boolean;max:number;sample:(x:number)=>number}
function traces(set:Setup[]){
 const pick=choice[graph]
 const traces:Trace[]=[]
 let max=0,divs=5,d=0,unit='',step=1
 if(graph===0){
   divs=Math.ceil(Math.max(...set.map(t=>t.s.limit))/1000)
   max=divs*1000;step=25;d=pick===3?2:0
   unit='rpm'
   set.forEach(({s},version)=>{
     const add=(sample:(x:number)=>number,nm=false)=>traces.push({version,torque:nm,sample:x=>x<800?NaN:sample(x),max:s.limit})
     if(pick===0||pick===1)add(x=>power(s,x))
     if(pick===0||pick===2)add(x=>torque(s,x),true)
     if(pick===3)add(x=>boostAt(s,x))
     if(pick===4)add(x=>power(s,x)*(1-s.loss))
   })
 }else if(graph===1){
   max=Math.floor(marks[span]);divs=span===0?5:4
   d=[1,3,0,2,1,1,2][pick]
   unit='m'
   set.forEach(({r},version)=>{
     const data=[r.speeds,r.seconds,r.rpm,r.pressure,r.temp,r.spin,r.acceleration][pick]
     traces.push({version,max:Math.min(max,r.last),sample:x=>data[Math.round(x)]})
   })
 }else{
   unit='km/h'
   set.forEach(({s},version)=>{
    s.gears.forEach((g,i)=>{
     if(pick&&pick!==i+1)return
     const limit=speedAtCut(s,i)
     traces.push({version,gear:i+1,max:limit,sample:x=>x*s.limit/limit})
     max=Math.max(max,limit)
    })
   })
   max=Math.ceil(max/25)*25;step=max/180
 }
 return {traces,max,divs,d,unit,step}
}

let observer:ResizeObserver|undefined
function chart(el:HTMLCanvasElement,set:Setup[]){
 observer?.disconnect()
 const mode=graph
 const width=el.clientWidth,height=el.clientHeight
 let pending=0
 const current=new ResizeObserver(()=>{
  if(!el.isConnected||graph!==mode)return current.disconnect()
  if(!pending&&(el.clientWidth!==width||el.clientHeight!==height)){
   pending=requestAnimationFrame(()=>{
    pending=0
    if(observer===current&&el.isConnected&&graph===mode&&(el.clientWidth!==width||el.clientHeight!==height))chart(el,set)
   })
  }
 })
 observer=current
 current.observe(el)
 const {traces:all,max,divs,d,unit,step}=traces(set)
 const ctx=el.getContext('2d')!
 const W=690,H=Math.max(138,Math.round(el.clientHeight*W/el.clientWidth)||223),X=52,Y=14,R=W-20,B=H-30
 const dual=mode===0&&!choice[0]
 const allGears=mode===2&&!choice[2]
 const group=colors.map((_,v)=>all.filter(t=>t.version===v))
 let top=0, bottom=0
 const lines=all.map(t=>{
   const points:[number,number][]=[]
   for(let j=0;j<=Math.ceil(t.max/step);j++){
     const x=Math.min(t.max,j*step)
     const n=t.sample(x)
     if(!isFinite(n))continue
     points.push([x,n])
     top=Math.max(top,n);bottom=Math.min(bottom,n)
   }
   return {t,points}
 })
 const tick=top<=3?.1:top<25?1:top<=250?5:top<1000?25:250
 const lo=Math.floor(bottom/tick)*tick
 const hi=lo+Math.max(1,Math.ceil((top-lo)/tick/4))*tick*4
 const px=(v:number)=>X+v/max*(R-X),py=(n:number)=>B-(n-lo)/(hi-lo)*(B-Y)
 el.width=W*2;el.height=H*2
 ctx.setTransform(2,0,0,2,0,0)
 ctx.fillStyle='#0a101e';ctx.fillRect(X,Y,R-X,B-Y)
 ctx.font='700 17px "Chakra Petch"'
 for(let j=0;j<=divs;j++){
    const x=px(max*j/divs)
    ctx.fillStyle='#28334a';ctx.fillRect(x,Y,1,B-Y)
    ctx.fillStyle='#b8c5df';ctx.textAlign='center'
    ctx.fillText(mode===0?j+'k':fmt(max*j/divs),x,B+22)
 }
 for(let j=0;j<=4;j++){
    const n=lo+(hi-lo)*j/4,y=py(n)
    ctx.fillStyle='#28334a';ctx.fillRect(X,y,R-X,1)
    ctx.fillStyle='#b8c5df';ctx.textAlign='right';ctx.fillText(fmt(n,tick<1?1:0),X-7,y+6)
 }
 for(const {t,points} of lines){
   if(!points.length)continue
   const v=t.version,solid=v===2
   ctx.beginPath()
   for(const [x,y] of points)ctx.lineTo(px(x),py(y))
   const color=dual&&t.torque?['#a8b7cc','#ffc7c8','#ff6577'][v]:colors[v]
   ctx.setLineDash(solid?[]:v?[8,5]:[2,5]);ctx.strokeStyle=color;ctx.lineWidth=solid?3:2
   ctx.stroke()
   if(!solid)continue
   if(allGears){
     ctx.textAlign='center';ctx.fillStyle=color
     ctx.fillText(t.gear+'ª',px(t.max),Math.max(15,py(points[points.length-1][1])-4))
   }else{
     ctx.lineTo(px(t.max),B);ctx.lineTo(px(points[0][0]),B);ctx.closePath()
     const g=ctx.createLinearGradient(0,Y,0,B)
     g.addColorStop(0,color+'32');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fill()
   }
 }
 const probe=el.parentElement!.parentElement!.querySelector<HTMLElement>('.probe')!
 const cursor=el.nextElementSibling as HTMLElement
 // Moving a pointer only updates the readout, never the canvas or simulations.
 function show(f:number){
   const x=Math.round(clamp(f)*max)
   point[mode]=x/max
   cursor.style.left=(px(x)/W*100)+'%'
   let text='<b>'+fmt(x)+' '+unit+'</b>',markers=''
   const selected=group.map(items=>items.filter(t=>x<=t.max))
   selected.forEach((items,v)=>{
     const reads:string[]=[]
     for(const t of items){
       const n=t.sample(x)
       if(!isFinite(n))continue
       const color=dual&&t.torque?'#ff8b9b':colors[v]
       if(v===2)markers+='<i style="top:'+py(n)*100/H+'%;background:'+color+'"></i>'
       const gear=allGears?t.gear+'ª ':''
       reads.push(gear+format(n,d))
       if(allGears)break
     }
     text+='<span style="color:'+colors[v]+'">'+(reads.join(' / ')||'—')+'</span>'
   })
   cursor.innerHTML=markers
   probe.innerHTML=text
   el.setAttribute('aria-valuenow',String(x));el.setAttribute('aria-valuemax',String(max))
   el.setAttribute('aria-valuetext',probe.innerText)
 }
 show(point[mode])
 el.onpointermove=el.onpointerdown=e=>{
    const rect=el.getBoundingClientRect()
    show(((e.clientX-rect.left)*W/rect.width-X)/(R-X))
 }
 el.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();e.stopPropagation()
   show(point[mode]+(e.key==='ArrowLeft'?-1:1)*Math.max(1/max,.01))
  }
 }
}
function selector(label:string,options:string[],index:number){
 return '<select aria-label="'+label+'">'+options.map((l,i)=>'<option value="'+i+'"'+(index===i?' selected':'')+'>'+l+'</option>').join('')+'</select>'
}
function insight(what:string,s:Curve){
 const causes=[]
 if(s.fuelReserve<0)causes.push('alimentación')
 if(s.strengthReserve<0)causes.push('internos')
 if(s.limit>s.safeRpm)causes.push('corte')
 if(s.risk>.001)return 'Riesgo '+fmt(s.risk*100,1)+' % · Revisa '+(causes.join(', ')||'presión, mezcla y desgaste')
 if(graph===3)return 'Toca una fila para ver la explicación · Prueba de 1 milla en seco'
 if(graph===2)return choice[2]?'Sin patinaje · Una raya indica que ya se ha superado el corte':'Sin patinaje · La lectura indica la marcha más corta hasta el corte'
 if(graph===1)return 'En seco · Automático · Gomas a 65 °C · Nitro si está montado'
 if(what==='boost'&&!s.boost)return 'Monta un turbo o compresor para regular la presión'
 if((what==='nitro'||what==='nitroRpm')&&!s.nitro)return 'Monta el equipo y ajusta el caudal para activar el nitro'
 return 'Sin nitro · Arrastra sobre la curva o toca una cifra para saber más'
}

export function comparison(car:Car,chosen:Car,name:string,id:string,view:(car:Car)=>void){
 let candidate=chosen,key=id,label=name
 const original=setup(createCar(car.id)),current=setup(car)
 let set:Setup[]
 let screen:HTMLElement
 let frame=0
 function display(target?:Key){
  if(!screen?.isConnected)return
  const proposed=set[2].s
  screen.querySelector('.analysis-name')!.textContent=label
  screen.querySelectorAll('.graph-modes button').forEach((el,i)=>{
    el.classList.toggle('active',i===graph)
    el.setAttribute('aria-pressed',String(i===graph))
  })
  const box=screen.querySelector<HTMLElement>('.graph-body')!
  box.classList.toggle('show-table',graph===3)
  const warn=screen.querySelector<HTMLElement>('.impact')!
  warn.className='impact '+(proposed.risk>.001?'gold':'dim')
  warn.textContent=insight(key,proposed)
  if(graph===3){
    observer?.disconnect()
    table(screen.querySelector('.metric-list')!,set,target)
    return
  }
  const legend=screen.querySelector<HTMLElement>('.legend')!
  const options=graph===0?bench:graph===1?strip:['Todas',...proposed.gears.map((_,i)=>'Marcha '+(i+1))]
  if(choice[graph]>=options.length)choice[graph]=0
  legend.innerHTML=selector(graph===2?'Marcha':'Magnitud',options,choice[graph])+
    (graph===1?selector('Distancia simulada',distances,span):graph===2?'<span>rpm / km/h</span>':choice[graph]===0?'<span><b class="cyan">CV</b> / <b class="red">Nm</b></span>':'<span>rpm</span>')+
    '<div class="line-types"><span>Serie</span><span>Actual</span><span>Previsto</span></div>'
  legend.querySelectorAll('select').forEach((sel,i)=>{
    sel.onchange=()=>{
      if(i)span=+sel.value
      else choice[graph]=+sel.value
      display()
    }
  })
  const tiles=screen.querySelector<HTMLElement>('.matrix')!
  tiles.innerHTML=matrix(set,key)
  tiles.querySelectorAll<HTMLButtonElement>('.gain').forEach(el=>{
   el.onclick=()=>{graph=3; display(el.dataset.key as Key)}
  })
  chart(screen.querySelector('#curve')!,set)
 }
 function update(){
  if(!screen?.isConnected)return
  const test=setup(candidate)
  set=[original,current,test]
  const carEl=screen.querySelector<HTMLCanvasElement>('#compare-car')!
  const ctx=carEl.getContext('2d')!
  ctx.clearRect(0,0,carEl.width,carEl.height)
  drawCar(ctx,candidate,157,110,282)
  screen.querySelector('.newengine')!.textContent=current.s.engine===test.s.engine?test.s.engine:current.s.engine+' → '+test.s.engine
  display()
 }
 const body=`<section class="analysis">
  <div class="engine-strip"><canvas id="compare-car" width="314" height="128"></canvas>
  <div class="flex"><h3>${current.s.name}</h3><span class="newengine"></span></div>
  ${btn(icon('engine',24)+'Motor actual',()=>view(car),'motor-now')}${btn('Probar 3D<br>+ sonido',()=>view({...candidate}),'testmotor')}</div>
  <div class="graph-body"><div class="split"><div class="analysis-name"></div><div class="row graph-modes">
  ${modes.map((l,i)=>btn(l,()=>{graph=i;display()})).join('')}</div></div>
  <div class="legend"></div>
  <div class="plot"><canvas id="curve" role="slider" tabindex="0" aria-valuemin="0" aria-label="Comparar serie, actual y previsto"></canvas><div class="plot-marker"></div></div>
  <div class="probe"></div>
  <div class="matrix"></div><div class="metric-list"></div><div class="impact"></div></div></section>`
 queueMicrotask(()=>{
   screen=document.querySelector<HTMLElement>('.analysis')!
   update()
 })
 return {body,update:(value:Car,what:string,text?:string)=>{
   candidate=value;key=what;label=text??name
   cancelAnimationFrame(frame)
   frame=requestAnimationFrame(update)
 }}
}
