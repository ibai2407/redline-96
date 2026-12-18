import { chromium, webkit } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'

// Standalone contract of the swap catalogue. The production 3D import is
// separately exercised by engine-browser against the built, isolated game.
const mode=process.argv[2]||'software'
const server=await createServer({
  configFile:false,server:{host:'127.0.0.1',port:0,hmr:false},
  optimizeDeps:{include:['three']},
  plugins:[{name:'test-bench',configureServer(server){
    server.middlewares.use('/bench.html',(_,res)=>{
      res.setHeader('content-type','text/html')
      res.end('<!doctype html><meta name="viewport" content="width=device-width"><link rel="icon" href="data:,"><main style="width:60vw;height:75vh"></main>')
    })
  }}],
})
let browser
try {
 await server.listen()
 browser=await (mode==='webkit'?webkit.launch({executablePath:process.env.BROWSER_PATH}):
   chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox',mode==='software'?'--disable-webgl':'--enable-unsafe-swiftshader']}))
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
 const failures=[]
 page.on('pageerror',e=>failures.push(e.message))
 page.on('console',e=>{if(e.type()==='error')failures.push(e.text())})
 await page.goto(server.resolvedUrls.local[0]+'bench.html')
 await page.evaluate(async()=>{
   const {mountEnginePreview}=await import('/src/engine3d.ts')
   const {createCar}=await import('/src/state.ts')
   window.car=createCar('rx7')
   window.before=JSON.stringify([localStorage,car])
   window.bench=mountEnginePreview(document.querySelector('main'),car)
   window.pixels=()=>{
     const c=document.querySelector('canvas'),pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data
     let value=0
     for(let i=3;i<pixels.length;i+=16)value+=pixels[i]
     return value
   }
 })
 await page.waitForFunction(()=>pixels()>100000)
 const initial=await page.evaluate(()=>pixels())
 await page.mouse.move(110,90)
 await page.mouse.down()
 await page.mouse.move(224,124,{steps:5})
 await page.mouse.up()
 await page.waitForFunction(n=>pixels()!==n,initial)
 await page.evaluate(()=>{bench.zoom(1.2);bench.setMode(3)})
 await page.setViewportSize({width:390,height:844})
 await page.waitForTimeout(600)
 assert.ok(await page.evaluate(()=>pixels()>10000))
 await page.evaluate(()=>{bench.home();bench.setMode(2);bench.setRunning(true);bench.setGas(1)})
 await page.waitForFunction(()=>bench.rpm()>5500)
 await page.evaluate(()=>{bench.setRunning(false)})
 await page.waitForFunction(()=>bench.rpm()===0)
 assert.ok(await page.evaluate(()=>{
   bench.dispose();bench.dispose()
   return !document.querySelector('canvas')&&JSON.stringify([localStorage,car])===before
 }))
 assert.deepEqual(failures,[])
 console.log('Ficha 3D '+mode+' · giro, despiece, orientación, RPM y prueba sin cambios')
}finally{
 await browser?.close()
 await server.close()
}
