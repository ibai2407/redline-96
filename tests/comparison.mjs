import { channel } from './channel.mjs'
import { chromium, webkit, firefox } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync, existsSync } from 'node:fs'

const kind=process.argv[2]||'chromium'
const browser=await ({chromium,webkit,firefox}[kind]).launch({headless:true,executablePath:process.env.BROWSER_PATH||process.env.CHROME||(kind==='chromium'&&existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
const phone={width:390,height:844},wide={width:844,height:390}
const page=await browser.newPage({viewport:phone,hasTouch:true,isMobile:kind!=='firefox'})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
page.setDefaultTimeout(15000)
const tap=name=>page.getByRole('button',{name,exact:typeof name==='string'}).first().tap()
const values=async key=>page.locator('[data-metric="'+key+'"] summary span').allTextContents()
const url=process.env.URL||'http://localhost:5194/'
const save=()=>page.evaluate(key=>localStorage.getItem(key),channel(url).profile)
const graph=page.locator('#curve')
const shot=async label=>{
 await page.waitForTimeout(170)
 await page.screenshot({path:'screenshots/compare-'+kind+'-'+label+'.png'})
}
let point=.38
const verifyPlot=async()=>{
 await page.waitForFunction(()=>{
  const el=document.querySelector('#curve')
  return el&&el.clientHeight>10&&Math.abs(el.width/el.height-el.clientWidth/el.clientHeight)<.04
 })
 assert.equal(await page.locator("#boot").isVisible(),false)
 const overflow=await page.locator('.analysis,.graph-body,.matrix,.legend,.probe').evaluateAll(nodes=>nodes.filter(el=>el.clientWidth+1<el.scrollWidth||el.clientHeight+1<el.scrollHeight).map(v=>v.className))
 assert.deepEqual(overflow,[])
 const probe=page.locator('.probe')
 const before=await probe.innerText()
 const r=await graph.boundingBox()
 await page.touchscreen.tap(Math.round(r.x+r.width*point),Math.round(r.y+r.height*.5))
 await page.waitForFunction(old=>document.querySelector(".probe").innerText!==old,before,{timeout:3000})
 point=point===.38?.62:.38
 assert.notEqual(await probe.innerText(),before)
 assert.equal(await probe.locator('span').count(),3)
}
try{
 mkdirSync('screenshots',{recursive:true})
 await page.goto(url)
 await tap('Taller')
 await verifyPlot()
 await shot('banco')
 const original=await save()
 await page.locator('.gain[data-key="hp"]').tap()
 await page.locator('details[data-metric="hp"][open] p').waitFor()
 const [,stock,now,planned]=await values('hp')
 assert.equal(stock,now)
 assert(+planned>+now)
 for(const key of ['sprint','eighth','quarter','half','mile','consumption','service']){
   const [,base,actual,test]=await values(key)
   assert.equal(base,actual)
   assert(+test.replace(',','.')>0,key)
 }
 assert.equal(await save(),original)
 await tap(/^Instalar/i)
 await page.waitForFunction(planned=>document.querySelector('[data-metric="hp"] summary span:nth-child(3)')?.innerText===planned,planned)
 assert.equal((await values('hp'))[1],stock)
 assert.equal((await values('hp'))[2],planned)
 const installed=await save()
 await tap('Presión')
 await page.locator('.shop-panel .list button').filter({hasText:/^Turbo/}).first().tap()
 const [, ,lagBefore,lagAfter]=await values('lag')
 assert.equal(lagBefore,'—')
 assert(+lagAfter.replace(',','.')>0)
 const [, ,tempBefore,tempAfter]=await values('heat')
 assert(+tempAfter.replace(',','.')>+tempBefore.replace(',','.'))
 await page.locator('[data-metric="lag"] summary').tap()
 await shot('datos')
 await tap('Pista')
 await page.locator('.legend select').first().selectOption('3')
 await page.locator('.legend select').last().selectOption('4')
 await verifyPlot()
 assert.equal(await graph.getAttribute('aria-valuemax'),'1609')
 await shot('pista')
 await page.setViewportSize(wide)
 await verifyPlot()
 await shot('apaisado')
 await tap('Caja')
 await page.locator('.shop-panel').getByRole('button',{name:'Ajustes',exact:true}).tap()
 await page.locator('[data-tune="0"]').evaluate(el=>{el.value='4.4';el.dispatchEvent(new Event('input',{bubbles:true}))})
 await page.waitForFunction(()=>document.querySelector('.analysis-name').textContent==='Marcha 1')
 await shot('marchas')
 await page.locator('.legend select').selectOption('1')
 await verifyPlot()
 const readings=await page.locator('.probe span').allTextContents()
 assert.notEqual(readings[1],readings[2])
 assert.equal(await save(),installed)
 await page.setViewportSize({width:1280,height:720})
 await tap('Banco')
 await verifyPlot()
 await shot('escritorio')
 console.log({kind,stock,planned,lagAfter,tempBefore,tempAfter,readings,errors})
 assert.deepEqual(errors,[])
} catch(e){
 console.error(e,errors)
 await shot('error')
 process.exitCode=1
} finally {
 await browser.close()
}
