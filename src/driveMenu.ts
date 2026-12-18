import { drawMode } from './modeArt'
import { btn, hot, title } from './ui'
import { stats } from './physics'
import { current, notice, p, sandbox, save, select } from './state'
import { stage } from './journey'
import { drawCar } from './sprite'
import type { DriveStart } from './world'

const modes = [
  ['story','Historia','La historia de Urdibai'],
  ['quick','Carrera rápida','Rival adaptado'],
  ['dragSetup','Drag Racing','Duelo en recta'],
  ['explore','Mundo abierto','Recorre Urdibai'],
  ['drift','Drift','Derrapa en el puerto'],
  ['circuit','Circuito','Puertas y trazadas'],
  ['timeTrial','Contrarreloj','Mejora tu marca'],
  ['cup','Campeonatos','Copa del norte'],
  ['multi','Multijugador','1 contra 1 · Local o red'],
  ['training','Entrenamiento','Practica sin desgaste'],
]
export const modeLabels = Object.fromEntries(modes.map(([key,label])=>[key,label]))
export function playMenu(go:(key:string)=>void, chapter:string, mission:string) {
  queueMicrotask(()=>document.querySelectorAll<HTMLCanvasElement>('.drive-grid canvas').forEach((el,i)=>drawMode(el,i)))
  return '<section class="drive-grid" aria-label="Modos de juego">'+modes.map(([key,label,sub],i)=>
    btn(`<canvas width="224" height="144" aria-hidden="true"></canvas><i>${String(i+1).padStart(2,'0')}</i><div><b>${label}</b><small>${i===0?chapter+' · '+mission:sub}</small></div>`,
      ()=>go(key),'mode-tile','aria-label="'+label+'"')
  ).join('')+'</section>'
}
export function driveSetup(id:string, render:()=>void, launch:(state:DriveStart)=>void) {
  let index=p.owned.indexOf(current()), weather=0, clock=0
  const circuit=id==='circuit', drift=id==='drift', unlocked=sandbox||stage()>=15
  let track=circuit?(unlocked?'circuit':'hill'):drift?'drift':'explore'
  function redraw(){
    const car=p.owned[index]
    const group=(key:string,values:string[],on:number,apply:(i:number)=>void)=>
      '<div class="road-choice"><strong>'+key+'</strong><div>'+values.map((name,i)=>btn(name,()=>{apply(i);render()},i===on?'active':'','aria-pressed="'+(i===on)+'"')).join('')+'</div></div>'
    const start=()=>{
      if(car.fuel<1)return notice('Depósito vacío. Reposta en el taller.')
      select(car);save()
      launch({track:track as DriveStart['track'],weather,clock})
    }
    const route=track==='circuit'?'Costa de Lur':track==='hill'?'Subida al mirador':drift?'Puerto · Urdibai':'Urdibai'
    const goal=drift?'400 puntos en 20 s':circuit?'Pasa todas las puertas en '+(track==='hill'?'95':'70')+' s':'Exploración libre'
    const best=p.records[track]
    queueMicrotask(()=>{
      const view=document.querySelector<HTMLCanvasElement>('.road-car canvas')
      if(view)drawCar(view.getContext('2d')!,car,260,175,468)
    })
    return `<section class="road-setup"><div class="road-car"><div class="kicker">Coche · ${index+1} / ${p.owned.length}</div>${title(stats(car))}
      <canvas width="520" height="196"></canvas>
      <div class="row">${p.owned.length>1?[-1,1].map((step,i)=>btn(i?'Siguiente':'Anterior',()=>{index=(index+step+p.owned.length)%p.owned.length;render()})).join(''):''}
      <span>Gasolina · ${Math.floor(car.fuel)}%</span></div></div>
      <div class="road-spec"><div class="kicker">${goal}</div><h2>${route}</h2>
      ${circuit?unlocked?group('Trazado',['Montaña','Circuito de Lur'],Number(track==='circuit'),i=>track=i?'circuit':'hill'):'<p>El circuito de Lur se abre al completar 15 órdenes o en Sandbox.</p>':''}
      ${group('Hora',['Dinámica','Día','Noche'],clock,i=>clock=i)}
      ${group('Clima',['Dinámico','Seco','Lluvia'],weather,i=>weather=i)}
      <div class="road-reward">${track==='explore'?'Mapa, tráfico y encargos':(best?'Récord · '+(drift?best+' pts':best.toFixed(2)+' s')+'  ·  ':'')+((drift?best>=400:best&&best<=(track==='hill'?95:70))?'Objetivo conseguido':'Primer objetivo · 750 € + 25 REP')}</div>
      ${hot(drift?'Iniciar drift':circuit?'Empezar crono':'Conducir',start)}</div></section>`
  }
  return redraw
}
