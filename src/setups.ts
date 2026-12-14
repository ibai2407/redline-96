import {baseTune} from './physics'
import type {Car,Tune} from './types'
export const profiles=['Actual','Drag','Drift','Circuito','Montaña','Velocidad']
// Valores iniciales jugables. Conservan los desarrollos de cada caja.
export function setupFor(car:Car,profile:number):Tune{
 const slot=profiles[profile]
 if(!profile || car.setups?.[slot])return JSON.parse(JSON.stringify(profile?car.setups![slot]:car.tune))
 const base=baseTune(car.id,car.swap)
 const recipes:Partial<Tune>[]=[
 {},
 {pressure:1.75,camber:0,diff:84,height:-12,stiffness:55,damping:58,aero:28,launch:Math.round(base.limit*.005)*100,width:235},
 {pressure:2.65,diff:95,camber:-3.2,toe:-.3,stiffness:83,height:-28,ecuTrim:78,damping:72,bias:68},
 {pressure:2.05,diff:55,camber:-1.6,toe:.1,stiffness:70,height:-24,damping:65,aero:85,width:245},
 {pressure:1.95,diff:50,camber:-1.2,toe:.2,stiffness:43,height:-8,damping:51,aero:67,width:215},
 {pressure:2.4,diff:40,camber:-.5,stiffness:62,height:-35,damping:55,aero:8},
 ]
 const ratio=[1,1.08,1.12,1.02,1.14,.86][profile]
 return {...base,...recipes[profile],final:Number(Math.min(5,Math.max(2.2,base.final*ratio)).toFixed(2))}
}
export function geometry(t:Tune){
 const wheel=(cx:number,angle:number)=>{
   const w=(t.width??205)*.085
   return '<g transform="translate('+cx+' 33) rotate('+angle+')"><rect x="'+(-w/2)+'" y="-19" width="'+w+'" height="38" rx="4" fill="#192c40" stroke="#52d8fc" stroke-width="2"/><path d="M-3 -16V16M3 -16V16" stroke="#5d8aa3" stroke-width="2"/></g>'
 }
 const a=t.camber*2.7,b=(t.toe??0)*9,h=15-t.height*.24
 return '<svg viewBox="0 0 170 58" width="154" aria-label="Vista frontal y superior de los neumáticos"><g fill="none" stroke="#697f9f" stroke-width="2"><path d="M3 53H83 M12 '+h+'H69M12 34H69M105 34H157"/><path stroke="#eec86c" d="M23 34L31 '+h+'M58 34L50 '+h+'"/></g>'+wheel(13,-a)+wheel(68,a)+wheel(105,b)+wheel(157,-b)+'</svg>'
}
