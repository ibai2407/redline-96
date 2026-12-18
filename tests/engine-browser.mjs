import { chromium, webkit, firefox } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync, existsSync } from 'node:fs'

const mode = process.argv[2] || 'software'
const headless = { chromium, webkit, firefox }[mode] || chromium
const browser = await headless.launch(headless===chromium?{
  executablePath:process.env.CHROME || (existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),
  args:[mode==='software'?'--disable-webgl':'--enable-unsafe-swiftshader']
}:{executablePath:process.env.BROWSER_PATH})
const page=await browser.newPage({ viewport:{width:844,height:390},hasTouch:true, isMobile:headless!==firefox })
const failures=[]
page.on('pageerror',e=>failures.push(e.message))
page.on('console',e=>{if(e.type()==='error')failures.push(e.text())})
page.setDefaultTimeout(28000)
const shots=process.env.SCREENSHOTS
if(shots)mkdirSync(shots,{recursive:true})
const shot=async label=>{if(shots)await page.screenshot({path:shots+'/motor-'+mode+'-'+label+'.png'})}
const expectText=async t=>page.waitForFunction(t=>Object.values(window.words).some(s=>s.includes(t)),t)
const tap=async(x,y)=>{
  const rect=await page.locator('#art').boundingBox()
  if(rect.width>rect.height)return page.touchscreen.tap(rect.x+rect.width*x/1280,rect.y+rect.height*y/720)
  return page.touchscreen.tap(rect.x+rect.width*(1-y/720),rect.y+rect.height*x/1280)
}
const pixels=async()=>page.evaluate(()=>{
 const data=document.querySelector('#art').getContext('2d').getImageData(160,160,590,340).data
 let sum=0
 for(let i=0;i<data.length;i+=4)sum+=data[i]>122?data[i]:0
 return sum
})
try{
 // Inspect real canvas drawing and the scheduled frequency of the exhaust oscillator.
 // No debug methods on the release build and no synthetic clicks in the game code.
 await page.addInitScript(()=>{
   window.words={}
   const fill=CanvasRenderingContext2D.prototype.fillText
   CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...a){
      if(this.canvas.id==='art')window.words[x+'-'+y]=String(t)
      return fill.call(this,t,x,y,...a)
   }
   const wave=typeof OscillatorNode!=='undefined'&&OscillatorNode.prototype.setPeriodicWave
   if(wave)OscillatorNode.prototype.setPeriodicWave=function(w){
     window.exhaust=this
     return wave.call(this,w)
   }
   const gl=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(name,...args){
      const ctx=gl.call(this,name,...args)
      if(name==='webgl2')window.webGL=!!ctx
      return ctx
   }
 })
 await page.goto(process.env.URL||'http://localhost:5194/')
 await page.getByRole('button',{name:'Taller',exact:true}).tap()
 await page.locator('.motor-now').tap()
 await expectText('Pistón 1')
 await shot('inicial')
 if(mode==='software')assert.equal(await page.evaluate(()=>window.webGL),false)
 const still=await pixels()
 assert.ok(still>100000,'No se ve el motor')
 await tap(510,549)
 await expectText('442°')
 assert.notEqual(await pixels(),still)
 await tap(1002,380)
 await expectText('DESMONTADA')
 await tap(962,630)
 await expectText('Monta todas las piezas')
 await tap(1170,380)
 await expectText('DE SERIE')
 await tap(968,634)
 await expectText('EN MARCHA')
 await page.waitForFunction(()=>Number(window.words['20-636'])>=850)
 await tap(781,680)
 await page.waitForFunction(()=>Number(window.words['20-636'])>5300)
 const sound=await page.evaluate(()=>typeof OscillatorNode==='undefined'?null:[window.exhaust?.context.state,window.exhaust?.frequency.value])
 if(sound){
   assert.equal(sound[0],'running')
   await page.waitForFunction(()=>window.exhaust.frequency.value>40)
 }
 await shot('gas')
 await tap(997,380)
 await expectText('Apaga y espera')
 await tap(975,650)
 await page.waitForFunction(()=>window.words['20-636']==='0000')
 await tap(640,111)
 await page.waitForTimeout(800)
 await shot('despiece')
 assert.notEqual(await pixels(),still)
 await page.setViewportSize({width:390,height:844})
 await page.waitForFunction(()=>{const box=document.querySelector('#art').getBoundingClientRect();return box.height>box.width})
 await tap(1212,186)
 await expectText('Biela 1')
 await shot('vertical')
 await page.getByRole('button',{name:'Volver'}).first().tap()
 await page.locator('.testmotor').tap()
 await expectText('B · PROPUESTA')
 await tap(880,42)
 await expectText('A · M20B25')
 await tap(1070,42)
 await expectText('B · M20B25')
 await shot('comparativa')
 await page.getByRole('button',{name:'Volver'}).first().tap()
 await page.locator('.motor-now').waitFor()
 const key=await page.evaluate(()=>Object.keys(localStorage).find(k=>/^redline96\.(?:preview\.)?urdibai\.1$/.test(k)))
 assert.ok(key,'Falta la partida propia del canal')
 const read=()=>page.evaluate(k=>JSON.parse(localStorage[k]),key)
 await page.evaluate(key=>{
  const data=JSON.parse(localStorage[key])
  data.owned[0].wear={rods:91,injectors:42}
  localStorage[key]=JSON.stringify(data)
 },key)
 await page.reload()
 await page.getByRole('button',{name:'Taller',exact:true}).tap()
 await page.locator('.motor-now').tap()
 await expectText('R04  ·  Crítico')
 await tap(1050,457)
 await expectText('VER AVISO  ·  R07')
 await tap(1050,457)
 await expectText('R07  ·  Revisión')
 await shot('diagnostico')
 const start=await read()
 await tap(1166,457)
 await expectText('REPARACIÓN  /  R07')
 await tap(414,502)
 assert.deepEqual(await read(),start,'Cancelar debe conservar saldo y desgaste')
 await tap(1166,457)
 await tap(781,501)
 await expectText('CONFIRMAR  ·  185 €')
 await shot('presupuesto')
 assert.deepEqual(await read(),start,'El desmontaje de prueba no debe costar dinero')
 await tap(781,501)
 await expectText('Reparación guardada')
 const after=await read()
 assert.deepEqual(after.owned[0].wear,{rods:91})
 assert.equal(after.money,start.money-185)
 await tap(962,630)
 await expectText('Monta todas las piezas')
 await tap(1170,380)
 await page.getByRole('button',{name:'Volver'}).first().tap()
 await page.setViewportSize({width:1280,height:720})
 await page.reload()
 await page.getByRole('button',{name:'Taller',exact:true}).tap()
 await page.locator('.testmotor').tap()
 await expectText('B · PROPUESTA')
 await tap(1050,457)
 await expectText('R04  ·  Crítico')
 await tap(1168,455)
 await expectText('Vista de prueba')
 await shot('sin-cargo')
 await tap(886,44)
 await expectText('A · M20B25')
 await tap(1050,457)
 await tap(1168,455)
 await expectText('Vista de prueba')
 assert.deepEqual(await read(),after,'Comparar A y B no permite facturar')
 await page.getByRole('button',{name:'Volver'}).first().tap()
 await page.evaluate(()=>{window.words={}})
 await page.locator('.motor-now').tap()
 await expectText('LABORATORIO 3D')
 await expectText('R04  ·  Crítico')
 await page.keyboard.press('p')
 await expectText('REPARACIÓN  /  R04')
 await page.keyboard.press('Enter')
 await expectText('CONFIRMAR  ·  829 €')
 await page.keyboard.press('Enter')
 await expectText('Reparación guardada')
 const paid=await read()
 assert.deepEqual(paid.owned[0].wear,{})
 assert.equal(paid.money,after.money-829)
 await tap(1170,380)
 await expectText('SIN AVISOS')
 await shot('reparado')
 console.log({mode,webGL:await page.evaluate(()=>window.webGL),audio:sound,errors:failures})
 assert.deepEqual(failures,[])
} catch(error){
 await shot('error')
 console.error(error,failures,await page.evaluate(()=>window.words))
 process.exitCode=1
}finally{await browser.close()}
