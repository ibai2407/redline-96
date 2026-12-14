import { chromium } from 'playwright'
import { strict as assert } from 'node:assert'
import { mkdirSync, existsSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'

// Use a private, hot-reload-free browser harness by default. Import the same
// modules as the game without having to initialise the garage or Web Audio.
const dev = process.env.DEV_URL
const server = dev ? null : await createServer({
  configFile:false, server:{hmr:false,port:0,host:'127.0.0.1'},
  appType:'custom',optimizeDeps:{noDiscovery:true}
})
await server?.listen()
const url=dev || server.resolvedUrls.local[0]
const browser=await chromium.launch({
  executablePath:process.env.CHROME || (existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
})
try {
 const page=await browser.newPage()
 await page.route('**/sprite-check.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Perfiles</title>'}))
 await page.goto(new URL('/sprite-check.html',url).href)
 const result=await page.evaluate(async()=>{
  const {drawCar,setLivery,wheelCenters}=await import('/src/sprite.ts')
  const {createCar}=await import('/src/state.ts')
  const {cars}=await import('/src/physics.ts')
  const {bmw}=await import('/src/profiles/bmw.ts')
  const {euro}=await import('/src/profiles/euro.ts')
  const {japan}=await import('/src/profiles/japan.ts')
  const {opel}=await import('/src/profiles/opel.ts')
  const shapes={...bmw,...euro,...japan,...opel}
  function surface(w,h){
   const el=document.createElement('canvas')
   el.width=w;el.height=h
   return el.getContext('2d',{willReadFrequently:true})
  }
  const lens=surface(276,151),modes=['serie','abierto','preparado']
  const sheets=modes.map(()=>surface(276*5,151*Math.ceil(cars.length/5)))
  const dupes=[],profiles=new Set(),styles=new Set(),missing=[],hover=[]
  let configurations=0
  function render(car,panels,rotation=0){
   lens.clearRect(0,0,276,151)
   drawCar(lens,car,138,143,224,rotation,0,false,panels)
  }
  function hash(car,panels,rotation=0){
   render(car,panels,rotation)
   const pixels=new Uint32Array(lens.getImageData(0,0,276,151).data.buffer)
   let n=2166136261
   for(let j=0;j<pixels.length;j++)n=Math.imul(n^pixels[j],16777619)
   configurations++
   return n
  }
  const decals=surface(224,70)
  decals.fillStyle='#22ffb0'
  decals.fillRect(0,39,224,5);decals.fillRect(78,26,6,36);decals.fillRect(86,26,6,36)
  for(const [index,{id,name}] of cars.entries()){
   const p=shapes[id],car=createCar(id)
   if(!p){missing.push(id);continue}
   profiles.add(JSON.stringify([p.top,p.quarter,p.door,p.screen,p.wheels]))
   const color=car.look.color;car.look.color='#ed2835'
   const base=hash(car);styles.add(base)
   const different=(key,values)=>{
    if(new Set(values).size!==values.length)dupes.push([id,key])
   }
   for(const key of Object.keys(car.look)){
    const values=key==='plate'?['','ABC','DEF']:key==='color'?['#ed2835','#fffafa','#0088ff']:[0,1,2]
    different(key,values.map(v=>hash({...car,look:{...car.look,[key]:v}})))
   }
   for(const key of ['hood','door','boot'])different(key,[base,hash(car,{[key]:.6}),hash(car,{[key]:1})])
   for(const [key,values] of Object.entries({height:[-50,0,20],camber:[-5,0],toe:[-1,0,1],width:[165,205,315]}))
    different(key,values.map(v=>hash({...car,tune:{...car.tune,[key]:v}})))
   different('damage',[0,25,50,75].map(damage=>hash({...car,damage})))
   different('balance',[-1,0,1].map(pitch=>hash(car,{pitch})))
   const paint={...car,look:{...car.look}}
   setLivery(paint,decals.canvas)
   different('vinilo',[base,hash(paint)])
   car.look.color=color
   for(const [i,sheet] of sheets.entries()){
    if(i===2){
     car.damage=65
     Object.assign(car.tune,{height:-50,camber:-5,toe:.8,width:265})
     for(const k of ['kit','wing','hood','lights','mirrors','bumper','fender','skirts','radius','cage'])car.look[k]=2
     car.look.plate='R06'
     setLivery(car,decals.canvas)
    }
    const t=[0,1,.62][i]
    render(car,{hood:t,boot:t,door:t})
    for(const hub of wheelCenters(id)){
      if(lens.getImageData(26+hub,142,1,1).data[3]<250) hover.push([id,i])
    }
    const x=(index%5)*276,y=Math.floor(index/5)*151
    const bg=sheet.createLinearGradient(0,y,0,y+151)
    bg.addColorStop(0,'#262740');bg.addColorStop(.7,'#6e6777');bg.addColorStop(1,'#28293b')
    sheet.fillStyle=bg;sheet.fillRect(x,y,276,151)
    sheet.fillStyle='#9598ae';sheet.fillRect(x,y+143,276,1)
    sheet.fillStyle='#fff';sheet.font='12px monospace';sheet.fillText(name,x+8,y+13)
    sheet.drawImage(lens.canvas,x,y)
   }
   if(index%5===0)await new Promise(r=>setTimeout(r,0))
  }
  return {models:cars.length,styles:styles.size,profiles:profiles.size,configurations,missing,dupes,hover,sheets:sheets.map((g,i)=>[modes[i],g.canvas.toDataURL().split(',')[1]])}
 })
 const {sheets,...report}=result
 mkdirSync('screenshots',{recursive:true})
 for(const [mode,data] of sheets)writeFileSync('screenshots/perfiles-'+mode+'.png',Buffer.from(data,'base64'))
 console.log(report)
 assert.deepEqual(result.missing,[])
 assert.equal(result.models,result.styles)
 assert.equal(result.models,result.profiles)
 assert.deepEqual(result.dupes,[])
 assert.deepEqual(result.hover,[])
} finally {
 await browser.close()
 await server?.close()
}
