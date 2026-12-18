import { chromium, webkit } from 'playwright'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import {channel} from './channel.mjs'
const kind = process.argv[2] || 'chromium'
const url = process.env.URL || 'http://localhost:3000/'
const browser = await ({ chromium, webkit })[kind].launch({executablePath:kind==='webkit'?process.env.WEBKIT:process.env.CHROME})
const page = await browser.newPage({ viewport:{width:844,height:390}, isMobile:true,hasTouch:true })
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
page.setDefaultTimeout(18000)
const tap=label=>page.getByRole('button',{name:label,exact:true}).tap()
const hud=str=>page.waitForFunction(str=>window.hud.some(text=>text.includes(str)),str)
try {
  await page.addInitScript(()=>{
    window.hud=[]
    const original=CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText=function(text,...args){
      if(this.canvas.id==='art' && window.hud.length<300)window.hud.push(String(text))
      return original.call(this,text,...args)
    }
  })
  mkdirSync('screenshots',{recursive:true})
  await page.goto(url)
  await page.locator('.pit-nav').waitFor()
  const key=channel(url).profile
  const save=()=>page.evaluate(k=>JSON.parse(localStorage[k]),key)
  await tap('Sonido')
  const before=await save()
  for (const [mode,action,flag,weather] of [
    ['Drift','Iniciar drift','DRIFT','Lluvia'],
    ['Circuito','Empezar crono','Paso 1','Seco'],
    ['Mundo abierto','Conducir','GAS','Lluvia'],
  ]){
    await tap('Jugar');await tap(mode)
    await tap('Noche');await tap(weather)
    if(mode==='Circuito')assert.equal(await page.getByText('Circuito de Lur',{exact:true}).count(),0)
    await page.evaluate(()=>window.hud=[])
    await tap(action)
    await hud(flag)
    await hud(weather==='Seco'?'NOCHE':'LLUVIA')
    await page.screenshot({path:'screenshots/start-'+kind+'-'+mode+'.png'})
    await tap('Pausa');await tap('Salir al garaje')
  }
  assert.equal((await save()).money,before.money)
  await tap('Ajustes')
  await page.getByRole('button',{name:/Sandbox/}).tap()
  await tap('Jugar');await tap('Circuito')
  await tap('Montaña');await tap('Circuito de Lur')
  await page.evaluate(()=>window.hud=[])
  await tap('Empezar crono')
  await hud('LUR   1')
  assert.deepEqual(errors,[])
  console.log(kind,'Drift, montaña, Lur y mundo con hora y meteorología OK')
} catch(error){
  console.error(errors,await page.evaluate(()=>window.hud.slice(0,20)))
  throw error
} finally { await browser.close() }
