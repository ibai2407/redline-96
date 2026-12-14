import { beginTraining,endTraining,trainingActive,p,current,createCar,euro,notice } from './state'
import { stats,parts } from './physics'
import { claimJob,jobs } from './journey'
import { clientBay } from './clients'
import { btn,hot,panel,face,pay } from './ui'
import { icon } from './icons'
import type { Result } from './types'
import './training.css'

const completionKey='redline96.training.v1'
export function trainingCompleted(){try{return localStorage.getItem(completionKey)==='done'}catch{return false}}
export function trainingOffered(){try{return localStorage.getItem(completionKey)!==null}catch{return true}}
export function dismissTraining(){try{if(!trainingCompleted())localStorage.setItem(completionKey,'skipped')}catch{}}
let step=0
let report:Result|null=null
let phase='warm'
let visited=false
export function startTraining(){
 if(!beginTraining())return false
 step=0;report=null;phase='warm';visited=false
 return true
}
export function stopTraining(completed=false){
 if(completed){try{localStorage.setItem(completionKey,'done')}catch{}}
 else dismissTraining()
 endTraining()
}
export function trainingRacePhase(next:string){phase=next}
export function trainingRaceResult(result:Result){report=result}
export function trainingRaceCar(){return createCar('compact')}
export function trainingRaceStarted(){phase='warm';report=null}
export function trainingRaceCue(){
 return phase==='warm'?'MANTÉN GAS (W / ESPACIO) · Calienta hasta 65 °C':
 phase==='ready'?'SUELTA GAS · Pulsa LISTO o Enter':
 phase==='tree'?'ESPERA AL VERDE · No aceleres todavía':
 phase==='run'?'¡ACELERA! · Mantén GAS hasta cruzar la meta':
 phase==='foul'?'Salida falsa · Podrás repetir sin penalización':''
}
const lessons=[
 ['Bienvenida','garage','Conoce tu coche y los menús.'],
 ['Taller','shop','Instala tu primera mejora.'],
 ['Carrera','race','Completa 100 metros sin salida falsa.'],
 ['Encargos','jobs','Cobra una recompensa.'],
 ['Equipo','team','Descubre cómo aumenta la confianza.'],
 ['Negocio','cash','Repara un coche de cliente.'],
] as const
const finishStep=(render:()=>void)=>{step++;render()}
export function trainingPage(render:()=>void,race:()=>void,exit:(done:boolean)=>void){
 if(!trainingActive())return ''
 const c=current(),s=stats(c)
 const advance=()=>finishStep(render)
 const next=(label='Continuar')=>hot(label,advance)
 const leave=()=>{if(confirm('¿Salir de las prácticas? Tu partida habitual no ha cambiado.'))exit(false)}
 const progress='<div class="training-progress" aria-label="Progreso de prácticas">'+lessons.map(([label,glyph],i)=>'<div class="'+(i<step?'done':i===step?'active':'')+'">'+icon(glyph,27)+'<span>'+label+'</span>'+(i<step?'<b>✓</b>':'')+'</div>').join('')+'</div>'
 const heading=step<6?'<div class="training-head">'+icon(lessons[step][1],46)+'<div><small>PASO '+(step+1)+' DE 6 · PRÁCTICAS / ~5 MIN</small><h2>'+lessons[step][0]+'</h2><p>'+lessons[step][2]+'</p></div></div>':'<div class="training-head">'+icon('star',52)+'<div><small>ESCUELA REDLINE</small><h2>¡Prácticas completadas!</h2><p>Ya puedes iniciar tu aventura.</p></div></div>'
 let body=''
 if(step===0){
   body='<div class="training-dialogue">'+face(0)+'<div><b>June · Taller Itsas</b><p>Te presto un Peugeot 205 GTI y 2.000 € de prácticas. Todo lo que hagas aquí es temporal: aprende sin miedo a equivocarte.</p></div></div>'+
    '<div class="training-metrics"><article><small>COCHE</small><b>'+s.name+'</b></article><article><small>POTENCIA</small><b>'+s.hp+' CV</b></article><article><small>DINERO DE PRÁCTICAS</small><b>'+euro(p.money)+'</b></article></div>'+
    '<div class="training-map">'+[['garage','Garaje','Colección y mercado'],['shop','Taller','Piezas y reparaciones'],['race','Carreras','Compite y gana'],['jobs','Encargos','Objetivos opcionales'],['team','Equipo','Relaciones'],['cash','Negocio','Trabajos de clientes']].map(([glyph,title,desc])=>'<article>'+icon(glyph,32)+'<div><b>'+title+'</b><small>'+desc+'</small></div></article>').join('')+'</div>'+next('Ir al taller de prácticas')
 }else if(step===1){
   const part=parts.find(x=>x.id==='intake')!
   const copy={...c,parts:{...c.parts,intake:1}}
   const original=stats({...c,parts:{...c.parts,intake:0}})
   const improved=stats(copy)
   const installed=!!c.parts.intake
   body='<div class="training-dialogue">'+face(0)+'<div><b>June</b><p>Una admisión deja respirar mejor al motor. Compara los CV antes de instalarla. No todas las mejoras son solo potencia: también importan el peso y la fiabilidad.</p></div></div>'+
    '<div class="training-metrics"><article><small>ANTES</small><b>'+original.hp+' CV</b></article><article><small>DESPUÉS</small><b class="green">'+improved.hp+' CV</b></article><article><small>COSTE</small><b>'+euro(part.price)+'</b></article></div>'+
    '<div class="training-task"><b>'+ (installed?'✓ Admisión instalada':'OBJETIVO: instala la admisión')+'</b><small>'+part.desc+'</small>'+
    (installed?'<span class="green">Saldo restante '+euro(p.money)+'</span>'+next('Ir a la pista'):hot('Instalar admisión · '+euro(part.price),()=>{if(!trainingActive()||step!==1||current().parts.intake)return;pay(part.price,()=>{current().parts.intake=1;render()},'Admisión instalada')}))+'</div>'
 }else if(step===2){
   body='<div class="training-dialogue">'+face(1)+'<div><b>Unai · Marea Roja</b><p>Vamos a una recta corta. Cambio automático: solo tienes que calentar, esperar la luz verde y mantener el acelerador.</p></div></div>'+
    '<div class="training-map"><article>'+icon('race',32)+'<div><b>1. Calienta</b><small>GAS hasta 65 °C; después suelta.</small></div></article><article>'+icon('race',32)+'<div><b>2. Sal</b><small>LISTO / Enter. Espera al verde.</small></div></article><article>'+icon('race',32)+'<div><b>3. Acelera</b><small>GAS / W / Espacio hasta la meta.</small></div></article></div>'+
    (report?(report.falseStart?'<div class="training-task"><b class="red">Salida falsa</b><small>Espera a que aparezca la señal verde. Puedes repetir tantas veces como quieras.</small>'+hot('Repetir carrera',race)+'</div>':'<div class="training-task"><b class="green">✓ Meta alcanzada · '+report.time.toFixed(2)+' s</b><small>'+Math.round(report.speed)+' km/h en meta. No necesitas ganar para aprender.</small>'+next('Ver encargos')+'</div>'):hot('Empezar carrera de 100 m',race))
 }else if(step===3){
   const j=jobs[0],paid=!!p.journey.job0,eligible=j[5](c)
   body='<div class="training-dialogue">'+face(0)+'<div><b>June</b><p>Los encargos son objetivos secundarios. Si tu coche cumple los requisitos, puedes cobrar dinero y reputación.</p></div></div>'+
    '<div class="job-card '+(paid?'job-paid':'job-ready')+'"><div class="job-card-copy"><div class="job-status">'+(paid?'✓ COBRADO':eligible?'✓ LISTO PARA COBRAR':'OBJETIVO PENDIENTE')+'</div><h3>'+j[2]+'</h3><small>'+j[3]+'</small><small>Tu coche: '+s.kg+' kg · '+s.hp+' CV</small></div><div class="job-reward"><b>'+euro(j[4])+'</b><small>+15 REP · +1 confianza</small></div></div>'+
    (paid?next('Conocer al equipo'):eligible?hot('Cobrar '+euro(j[4]),()=>{if(step===3&&claimJob(0))render()}):'<p>La preparación no cumple el objetivo.</p>')
 }else if(step===4){
   body='<div class="training-dialogue">'+face(0)+'<div><b>June</b><p>Has ganado confianza al cobrar mi encargo. Las relaciones cambian con tus decisiones y pueden influir en el desenlace de la historia.</p></div></div>'+
   '<div class="team-cards">'+['June · Taller Itsas','Unai · Marea Roja','Koldo · Astilleros'].map((name,i)=>'<article class="team-card">'+face(i)+'<div><h3>'+name+'</h3><small>'+['Taller y escuela','Competición','Recambios y astilleros'][i]+'</small><b class="green">'+(p.journey['bond'+i]||0)+' confianza</b></div></article>').join('')+'</div>'+
   (visited?next('Abrir negocio'):hot('Consultar la confianza de June',()=>{visited=true;render()}))
 }else if(step===5){
   body=(p.journey.clientNr||0)>0?'<div class="training-task"><b class="green">✓ Cliente satisfecho</b><small>Ingresos '+euro(p.journey.invoices||0)+' − material '+euro(p.journey.costs||0)+' = '+euro((p.journey.invoices||0)-(p.journey.costs||0))+' de beneficio.</small>'+next('Finalizar prácticas')+'</div>':
    '<div class="training-dialogue">'+face(0)+'<div><b>June</b><p>El cliente pide recuperar el 100 % de frenada. Marca Reparar frenos, revisa la columna Previsto y entrega cuando el objetivo esté en verde.</p></div></div>'+
    clientBay(2,render,(i,v)=>{p.journey['bond'+i]=(p.journey['bond'+i]||0)+v})
 }else{
   body='<div class="training-task"><b>Ya sabes preparar, correr, cobrar y reparar.</b><small>La historia te irá desbloqueando nuevas funciones. El botón ? conserva las guías avanzadas. La práctica no modifica tu partida ni concede recompensas en ella.</small>'+hot('Volver a mi partida',()=>exit(true))+'</div>'
 }
 return panel('<div class="training">'+progress+heading+'<section>'+body+'</section><footer><small>PARTIDA DE PRÁCTICAS · '+euro(p.money)+' · '+p.rep+' REP</small>'+btn('Salir del tutorial',leave,'guide-link')+'</footer></div>')
}
