// node scripts/review-cars.mjs [compact m3e36 …]   BROWSER=webkit for Safari's engine.
// Each sheet contains up to four cars, at 2× and at a common paint colour.
import { chromium, webkit } from 'playwright'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'

// --doors inspects the actual moving glass against the fixed cabin at 3×.
const doors = process.argv.includes('--doors')
const engine = process.env.BROWSER || 'chromium'
if (!['webkit','chromium'].includes(engine)) throw Error('BROWSER must be chromium or webkit')
const server = await createServer({
  configFile:false, server:{hmr:false, port:0, host:'127.0.0.1'},
  appType:'custom', optimizeDeps:{noDiscovery:true}
})
await server.listen()
let browser
try {
  browser = engine === 'webkit' ? await webkit.launch({ executablePath:process.env.WEBKIT }) : await chromium.launch({
    executablePath:process.env.CHROME || (existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
  })
  const page = await browser.newPage()
  await page.route('**/review.html', r=>r.fulfill({ contentType:'text/html', body:'<!doctype html><title>Perfiles</title>' }))
  await page.goto(new URL('/review.html',server.resolvedUrls.local[0]).href)
  const ids = await page.evaluate(async selection=>{
    const {cars} = await import('/src/physics.ts')
    if (!selection.length) return cars.map(c=>c.id)
    for (const id of selection) if (!cars.some(c=>c.id===id)) throw Error('Unknown id '+id)
    return selection
  }, process.argv.slice(2).filter(arg => arg !== '--doors'))
  const folder='screenshots/perfiles-'+engine
  mkdirSync(folder,{recursive:true})
  for (let offset=0; offset<ids.length; offset+=4) {
    const batch = ids.slice(offset,offset+4)
    const sheet = await page.evaluate(async ({ids,doors})=>{
      const {drawCar} = await import('/src/sprite.ts')
      const {createCar} = await import('/src/state.ts')
      const {cars} = await import('/src/physics.ts')
      const c=document.createElement('canvas')
      if (doors) {
        const w=342, h=250
        const steps=[0,.25,.5,.75,1,1]
        c.width=w*steps.length
        c.height=h*ids.length
        const g=c.getContext('2d')
        for (const [row,id] of ids.entries()) {
          const y=row*h
          for (const [col,door] of steps.entries()) {
            const x=col*w, car=createCar(id), modified=col===steps.length-1
            if (modified) { car.look.tint=2; car.look.cage=2 }
            g.save()
            g.beginPath()
            g.rect(x,y,w-2,h-2)
            g.clip()
            g.fillStyle='#404d69'
            g.fillRect(x,y,w,h)
            // World y=0 starts 70 source pixels above the ground.
            drawCar(g,car,x+w/2-27,y+239,672,0,0,false,{door})
            g.fillStyle='#0f1729'
            g.fillRect(x,y,w,24)
            g.fillStyle='#f8fbff'
            g.font='15px monospace'
            g.fillText(id+' · '+(modified?'Tintado y jaula':Math.round(door*100)+' %'),x+10,y+17)
            g.restore()
          }
        }
        return c.toDataURL().split(',')[1]
      }
      const w=540,h=287
      c.width=w*3
      c.height=h*ids.length
      const ctx=c.getContext('2d')
      for (const [index,id] of ids.entries()) {
        const {name,year}=cars.find(c=>c.id===id)
        const y=index*h
        const base=ctx.createLinearGradient(0,y,0,y+h)
        base.addColorStop(0,'#1c2034')
        base.addColorStop(.86,'#82879c')
        base.addColorStop(.861,'#3b4054')
        base.addColorStop(1,'#282d46')
        ctx.fillStyle=base
        ctx.fillRect(0,y,c.width,h)
        for (const [col,label] of ['Serie','Misma pintura','Aperturas'].entries()) {
          const car=createCar(id)
          if (col===1) car.look.color='#c3ced8'
          ctx.fillStyle='#eee'
          ctx.font='15px monospace'
          ctx.fillText(col===0?name+' / '+year:label,col*w+(col===2 ? 220 : 14),y+23)
          drawCar(ctx,car,col*w+w/2,y+254,448,0,0,false,col===2?{hood:1,boot:1,door:1}:undefined)
        }
      }
      return c.toDataURL().split(',')[1]
    },{ids:batch,doors})
    writeFileSync(folder+'/'+(doors?'puertas-':'')+batch.join('-')+'.png', Buffer.from(sheet,'base64'))
  }
  console.log(ids.length+' perfiles en '+folder)
} finally {
  await browser?.close()
  await server.close()
}
