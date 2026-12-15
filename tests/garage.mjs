import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,existsSync} from 'node:fs'
const root=process.env.URL||'http://localhost:3000/'
const key=(root.includes('/preview/') || root.includes('/gemini/'))?'redline96.gemini.urdibai.1':'redline96.urdibai.1'
const kind=process.argv[2]||'chromium'
const browser=await ({chromium,webkit}[kind]).launch({executablePath:process.env.BROWSER_PATH||(kind==='chromium'&&existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
const failures=[]
p.on('pageerror',e=>failures.push(e.message))
p.on('console',e=>{if(e.type()==='error')failures.push(e.text())})
p.setDefaultTimeout(16000)
mkdirSync('screenshots',{recursive:true})
const tap=name=>p.getByRole('button',{name,exact:typeof name==='string'}).first().tap()
const read=()=>p.evaluate(k=>JSON.parse(localStorage[k]),key)
const snap=async label=>{await p.waitForTimeout(360);await p.screenshot({path:'screenshots/garage-'+kind+'-'+label+'.png'})}
try{
 await p.goto(root)
 await tap('Capó');await tap('Puerta');await tap('Maletero');await snap('open')
 await tap('Foto');await tap('Atardecer');await snap('foto');await tap('Volver')
 await tap('Estética');await tap('Editor de vinilos')
 const el=p.locator('#decal'),box=await el.boundingBox()
 await p.locator('#brush').selectOption({label:'Bandera'})
 await p.touchscreen.tap(box.x+box.width*.43,box.y+box.height*.57)
 await snap('paint')
 await tap('Previsualizar')
 await tap(/Aplicar/)
 const saved=await read()
 assert(saved.owned[0].look.livery.startsWith('data:image/png;base64,'))
 assert.equal(saved.money,3170)
 await p.reload();await p.locator('nav').waitFor()
 assert.deepEqual(await read(),saved)
 await tap('Taller');await p.locator('.shop-panel').getByText('Ajustes',{exact:true}).tap()
 const sel=p.locator('#setup')
 for(let i=1;i<=5;i++){
  await sel.selectOption(String(i))
  assert.equal(await p.locator('[data-tune=height]').inputValue(),['','-12','-28','-24','-8','-35'][i])
  await tap('Guardar ajustes')
 }
 await snap('tune')
 const preset=await read()
 assert.equal(Object.keys(preset.owned[0].setups).length,5)
 // A pre-inventory save and a broken primary copy. A previous valid backup must recover.
 await p.evaluate(([key,profile])=>{
  delete profile.motors;delete profile.spares
  profile.owned[0].wear={clutch:80,tires:50}
  localStorage[key+'.bak']=JSON.stringify(profile)
  localStorage[key]='{'
 },[key,preset])
 await p.reload()
 await tap('Taller');await tap('Servicio')
 await snap('service')
 await tap(/^Reparar ·/)
 const next=await read()
 assert.equal(next.owned[0].wear.clutch,undefined)
 assert.equal(next.owned[0].wear.tires,50)
 assert.equal(next.money,3170-416)
 assert.deepEqual(next.spares,[])
 await p.reload();await p.locator('nav').waitFor()
 assert.deepEqual(await read(),next)
 assert.deepEqual(failures,[])
 console.log(kind,'Aperturas, foto, vinilo táctil, 5 reglajes, copia de rescate, migración y reparación parcial OK')
} catch(err){console.error(failures);await snap('error');throw err}finally{await browser.close()}
