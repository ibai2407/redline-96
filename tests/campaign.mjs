import {chromium} from 'playwright'
import {mkdirSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'

// Real UI on the static build. Save fixtures jump to unlocked episodes so
// testing the later rewards does not require replaying the full campaign.
const url=process.env.URL||'http://localhost:3000/'
const browser=await chromium.launch({executablePath:process.env.CHROME||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),args:['--no-sandbox']})
const page=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true})
const errors=[]
page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
page.setDefaultTimeout(7500)
mkdirSync('screenshots',{recursive:true})
const shot=async n=>{await page.waitForTimeout(500);await page.screenshot({path:'screenshots/campaign-'+n+'.png'})}
const btn=name=>page.getByRole('button',{name,exact:typeof name==='string'}).first()
const story=()=>page.locator('.mission').tap()
const key='redline96.urdibai.1'
const state=()=>page.evaluate(k=>JSON.parse(localStorage[k]),key)
const toEpisode=async(journey)=>{
 await page.evaluate(({key,journey})=>{
   const user=JSON.parse(localStorage[key])
   user.mission=5;user.route=1;user.journey=journey
   localStorage[key]=JSON.stringify(user)
 },{key,journey})
 await page.reload()
 await story()
}
try {
 await page.goto(url)
 await btn('Sonido').tap()
 await toEpisode({})
 await btn(/El polígono/i).tap()
 await shot('2')
 await btn(/Unai.*confianza/i).tap()
 const chapter2=await state()
 assert.equal(chapter2.journey.stage,1)
 assert.equal(chapter2.journey.bond1,2)
 await page.reload()
 await story()
 await page.getByText('Nave cuatro',{exact:true}).waitFor()
 await btn('Mensajes').tap()
 await page.getByText(/Tu respuesta/).waitFor()
 await btn('Equipo').tap()
 await btn('Encargos').tap()
 await shot('encargos')
 await btn('Historia').tap()
 await btn('Ir al mapa').tap()
 await shot('mapa')
 await page.keyboard.press('m')
 await shot('ruta')
 await page.keyboard.press('Escape')
 await btn('Salir al garaje').tap()
 await toEpisode({begin:1,stage:5,handoff:6})
 await btn('Confirmar entrega').tap()
 const restore=await state()
 assert.equal(restore.active,'kadett')
 assert.ok(restore.owned[restore.slot].damage>50)
 assert.equal(restore.journey.stage,6)
 await toEpisode({begin:1,stage:15,coast:1})
 await btn('Ir al mapa').tap()
 await shot('costa')
 await page.keyboard.press('m')
 await shot('Lur')
 await page.touchscreen.tap(1152,376)
 await page.waitForTimeout(900)
 await page.keyboard.press('m')
 await shot('retorno')
 await page.keyboard.press('Escape')
 await btn('Salir al garaje').tap()
 await toEpisode({begin:1,stage:43})
 await btn(/Entregar las llaves/).tap()
 await page.getByText(/Vence al Skyline/).waitFor()
 await shot('redline')
 await toEpisode({begin:1,stage:45,pick43:2})
 await page.getByText('La furgoneta',{exact:true}).waitFor()
 await btn('Ver encargos').tap()
 await page.getByText(/Ofertas locales.*20/).waitFor()
 assert.deepEqual(errors,[])
 console.log('Campaña · transición desde Salitre, persistencia, teléfono, restauración, costa, rival final y epílogo OK')
} catch(error) {
 console.log((await page.locator('body').innerText()).slice(0,800))
 await shot('error')
 throw error
} finally { await browser.close() }
