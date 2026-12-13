import * as T from 'three'
import {powerplant} from './engineModel'
import {engineRenderer} from './engineRender'
import {stats,boostAt} from './physics'
import {motor,sfx} from './audio'
import type {Car, Scene} from './types'

export function engine3d(ctx:CanvasRenderingContext2D,car:Car):Scene{
 const s=stats(car), model=powerplant(car)
 const renderer=engineRenderer(830,490), scene=new T.Scene()
 const camera=new T.OrthographicCamera(-4.5,4.5,2.7,-2.7,.01,100)
 const light=new T.DirectionalLight('#e5f5ff',2.5)
 light.position.set(6,7,9)
 scene.add(light,new T.HemisphereLight('#e1eeff','#ffd9dc',1.45),model.root)
 camera.position.set(4,4,12)
 camera.lookAt(0,1.3,0)
 let angle=0,rpm=0
 return {
  frame(dt,input){
   const gas=input.keys.has('Space')||input.keys.has('KeyW')||input.pointers.length>0
   rpm+=((gas?s.limit:870)-rpm)*dt*7
   angle+=dt*rpm*Math.PI/30*.04
   const boost=boostAt(s,rpm)
   model.advance(angle,boost,0)
   motor(s.sound,rpm,gas?1:0,boost,car.parts.exhaust)
   ctx.fillStyle='#0a0e17'
   ctx.fillRect(0,0,1280,720)
   ctx.drawImage(renderer.render(scene,camera),0,100)
   ctx.font='italic 800 43px "Barlow Condensed"'
   ctx.fillStyle='#f6fbff'
   ctx.fillText('MOTOR 3D    /    '+s.engine,38,53)
   ctx.fillText(Math.round(rpm)+' RPM',890,334)
   ctx.fillText('ESPACIO PARA ACELERAR',38,665)
  },
  dispose(){renderer.dispose();model.dispose()}
 }
}
