import {btn,hot,panel} from './ui'
import {drawCar,setLivery} from './sprite'
import type {Car} from './types'
const W=224,H=70
export function vinylEditor(draft:Car,close:()=>void){
 const bitmap=document.createElement('canvas')
 bitmap.width=W;bitmap.height=H
 const ink=bitmap.getContext('2d',{willReadFrequently:true})!
 const preview={...draft,look:{...draft.look}}
 let history:ImageData[]=[]
 let render=()=>{}
 function undo(){const prev=history.pop();if(prev){ink.putImageData(prev,0,0);render()}}
 function checkpoint(){history.push(ink.getImageData(0,0,W,H));if(history.length>28)history.shift()}
 function apply(){
   if(ink.getImageData(0,0,W,H).data.some(x=>x))setLivery(draft,bitmap)
   else delete draft.look.livery
   close()
 }
 queueMicrotask(async()=>{
   const previewEl=document.querySelector<HTMLCanvasElement>('#decal')!
   const ctx=previewEl.getContext('2d')!
   const size=document.querySelector<HTMLInputElement>('#brush-size')!
   const color=document.querySelector<HTMLInputElement>('#ink')!
   const tool=document.querySelector<HTMLSelectElement>('#brush')!
   const words=document.querySelector<HTMLInputElement>('#words')!
   render=()=>{
      setLivery(preview,bitmap)
      ctx.clearRect(0,0,896,280)
      drawCar(ctx,preview,448,280,896)
   }
   render()
   if(draft.look.livery){
     const old=new Image();old.src=draft.look.livery
     try{await old.decode();ink.drawImage(old,0,0);render()}catch{}
   }
   let point:[number,number]|null=null
   function paint(e:PointerEvent){
     if(!point)return
     const r=previewEl.getBoundingClientRect()
     const x=Math.floor(W*(e.clientX-r.left)/r.width),y=Math.floor(H*(e.clientY-r.top)/r.height)
     const [a,b]=point,mode=tool.value,z=+size.value
     ink.save()
     ink.fillStyle=ink.strokeStyle=color.value
     if(mode!=='Pincel'&&mode!=='Borrador')ink.putImageData(history.at(-1)!,0,0)
     if(mode==='Borrador')ink.globalCompositeOperation='destination-out'
     if(mode==='Texto'){
       ink.font='italic 800 '+(z+7)+'px "Barlow Condensed"'
       ink.fillText(words.value.toUpperCase(),x,y)
     }else if(mode==='Banda'){
       ink.fillRect(a,b,x-a||1,y-b||1)
     }else if(mode==='Bandera'){
       for(let i=0;i<6;i++)for(let j=0;j<3;j++)if((i+j)%2===0)ink.fillRect(x+z*i,y+z*j,z,z)
     }else{
       const steps=Math.max(1,Math.abs(x-a),Math.abs(y-b)),d=Math.floor(z/2)
       for(let i=0;i<=steps;i++)ink.fillRect(Math.round(a+(x-a)*i/steps)-d,Math.round(b+(y-b)*i/steps)-d,z,z)
       if(mode!=='Recta')point=[x,y]
     }
     ink.restore();render()
   }
   previewEl.onpointerdown=e=>{
    if(point||!e.isPrimary)return
    const r=previewEl.getBoundingClientRect()
    previewEl.setPointerCapture(e.pointerId)
    checkpoint();point=[Math.floor(W*(e.clientX-r.left)/r.width),Math.floor(H*(e.clientY-r.top)/r.height)]
    paint(e)
   }
   previewEl.onpointermove=e=>{if(previewEl.hasPointerCapture(e.pointerId))paint(e)}
   previewEl.onpointerup=previewEl.onpointercancel=previewEl.onlostpointercapture=e=>{if(e.isPrimary)point=null}
 })
 return panel('<div class="split"><h2>Vinilo libre</h2><small>224 × 70 px · Capa de pintura</small></div>'+
 '<canvas id="decal" width="896" height="280" aria-label="Lienzo de vinilos"></canvas>'+
 '<div class="row wrap"><select id="brush" aria-label="Herramienta">'+['Pincel','Recta','Banda','Texto','Bandera','Borrador'].map(k=>'<option>'+k+'</option>').join('')+'</select><input id="ink" aria-label="Tinta" type="color" value="#ffeea2"><input id="brush-size" aria-label="Grosor" type="range" min="1" max="14" value="4"><input type="text" aria-label="Texto del vinilo" maxlength="20" id="words" value="URDIBAI 96"></div>'+
 '<p>Dibuja sobre los paneles. Con Texto o Bandera, toca y arrastra para colocar la pegatina.</p><div class="row wrap">'+btn('Deshacer',undo)+btn('Limpiar',()=>{checkpoint();ink.clearRect(0,0,W,H);render()})+btn('Cancelar',close)+hot('Previsualizar',apply)+'</div>')
}
