import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import path from 'node:path'

const root=path.resolve('dist')
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.woff':'font/woff','.woff2':'font/woff2','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.ico':'image/x-icon'}
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1')
    if(!url.pathname.startsWith('/preview/')){res.writeHead(404).end();return}
    const relative=decodeURIComponent(url.pathname.slice('/preview/'.length))||'index.html'
    const file=path.resolve(root,relative)
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
    const content=await readFile(file)
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'}).end(content)
  }catch{res.writeHead(404).end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port+'/preview/'
const saveKey='redline96.preview.urdibai.1',guideKey='redline96.preview.guide.v1'
await mkdir('screenshots/ux',{recursive:true})
const configurations=[
 ['desktop-chromium',chromium,{viewport:{width:1280,height:720}}],
 ['mobile-chromium',chromium,{viewport:{width:390,height:844},hasTouch:true,isMobile:true}],
 ['mobile-webkit',webkit,{viewport:{width:390,height:844},hasTouch:true,isMobile:true}],
]
try{
 for(const [name,engine,device] of configurations){
  const browser=await engine.launch({headless:true,...(engine===chromium?{args:['--no-sandbox']}:{})})
  const context=await browser.newContext({...device,reducedMotion:'reduce'})
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  page.setDefaultTimeout(18000)
  const button=(name)=>page.getByRole('button',{name,exact:typeof name==='string'}).first()
  const hit=async(name)=>button(name).click()
  const save=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey)
  const shot=async label=>{await page.waitForTimeout(420);await page.screenshot({path:'screenshots/ux/'+name+'-'+label+'.png'})}
  const fits=async selector=>{
    const loc=page.locator(selector).first()
    await loc.waitFor({state:'visible'})
    const dimensions=await loc.evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth}))
    assert(dimensions.width>0&&dimensions.scroll<=dimensions.width+5,selector+' horizontal overflow '+JSON.stringify(dimensions))
  }
  try{
    await page.goto(url)
    await button('Taller').waitFor()
    await hit('Sonido')
    const beforeHelp=await save()
    assert(beforeHelp?.owned?.length)
    await hit('Ayuda de esta pantalla')
    let dialog=page.getByRole('dialog')
    await dialog.waitFor()
    await dialog.getByRole('button',{name:'Siguiente paso'}).click()
    await dialog.getByText('PASO 2 / 3').waitFor()
    await shot('tutorial')
    await dialog.getByRole('button',{name:'Cerrar ayuda'}).click()
    await dialog.waitFor({state:'detached'})
    assert.deepEqual(await save(),beforeHelp)
    assert.equal(await page.evaluate(k=>JSON.parse(localStorage[k]).garage,guideKey),true)
    // Complete the tutorial with real in-game actions, preserving all persistent player data.
    const saveSnapshot=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.includes('urdibai.1')||k.includes('traces.1'))))
    const beforeTraining=await saveSnapshot()
    await hit('Empezar tutorial guiado')
    await page.getByText('PASO 1 DE 6', {exact:false}).waitFor()
    await shot('escuela-bienvenida')
    await hit('Ir al taller de prácticas')
    await hit(/Instalar admisión/)
    await page.getByText('Admisión instalada',{exact:false}).first().waitFor()
    await shot('escuela-taller')
    await hit('Ir a la pista')
    await hit('Empezar carrera de 100 m')
    const cue=page.locator('.training-race-cue')
    await cue.filter({hasText:/Calienta hasta/}).waitFor()
    // Exercise the identical canvas controls via keyboard at all viewport sizes.
    await page.keyboard.down('KeyW')
    await cue.filter({hasText:/SUELTA GAS/}).waitFor({timeout:18000})
    await page.keyboard.up('KeyW')
    await page.keyboard.press('Enter')
    await cue.filter({hasText:/ESPERA AL VERDE/}).waitFor()
    await cue.filter({hasText:/¡ACELERA!/}).waitFor()
    await page.keyboard.down('KeyW')
    await page.getByText(/Meta alcanzada/).waitFor({timeout:25000})
    await page.keyboard.up('KeyW')
    await hit('Ver encargos')
    await hit(/Cobrar 800/)
    await hit('Conocer al equipo')
    await hit('Consultar la confianza de June')
    await hit('Abrir negocio')
    await shot('escuela-negocio')
    await hit(/Reparar frenos/)
    await hit('Entregar')
    await hit('Finalizar prácticas')
    await page.getByText('¡Prácticas completadas!').waitFor()
    await shot('escuela-final')
    await hit('Volver a mi partida')
    assert.deepEqual(await saveSnapshot(),beforeTraining)
    assert.equal(await page.evaluate(()=>localStorage.getItem('redline96.preview.training.v1')),'done')
    // Repeat and leave; campaign and telemetry must remain unchanged.
    await hit('Ajustes')
    await hit('Tutorial guiado · 5 min')
    await hit('Ir al taller de prácticas')
    page.once('dialog',d=>d.accept())
    await hit('Salir del tutorial')
    assert.deepEqual(await saveSnapshot(),beforeTraining)
    // An isolated test save at the chapter-two entry; no real user data.
    await page.evaluate(({k,state})=>localStorage.setItem(k,JSON.stringify({...state,mission:5,journey:{begin:1,stage:0}})),{k:saveKey,state:beforeHelp})
    await page.reload()
    await page.locator('.hub-shortcuts').waitFor()
    await page.waitForFunction(()=>{
      const c=document.querySelector('#art'),g=c?.getContext('2d')
      if(!g||!c.width||!c.height)return false
      const samples=[.2,.35,.5,.65,.8].map(x=>Array.from(g.getImageData(Math.floor(c.width*x),Math.floor(c.height*.52),1,1).data))
      return samples.every(p=>p[3]===255)&&new Set(samples.map(p=>p.slice(0,3).join(','))).size>=3
    })
    await shot('garaje')
    await hit('Encargos')
    await page.getByRole('heading',{name:'Encargos secundarios'}).waitFor()
    await fits('.journal-nav')
    await fits('.journey section')
    assert.equal(await page.locator('.journal-tab[aria-pressed=true]').getAttribute('aria-label'),'Encargos')
    await page.getByRole('button',{name:'Omitir tutorial'}).click()
    await page.getByRole('button',{name:'Repetir tutorial'}).click()
    await page.locator('.guide-inline').getByRole('button',{name:'Siguiente paso'}).click()
    await page.locator('.guide-inline').getByText(/2\/3/).waitFor()
    await page.getByRole('button',{name:'Omitir tutorial'}).click()
    await hit(/Bloqueados \(/)
    assert.equal(await page.locator('.job-locked').count(),12)
    await hit('Siguiente')
    await page.getByText(/Página 2 \/ /).waitFor()
    await hit(/Todos \(/)
    await shot('encargos')
    await hit('Equipo')
    await page.getByRole('heading',{name:'Tu equipo'}).waitFor()
    assert.equal(await page.locator('.team-card').count(),3)
    await fits('.team-cards')
    await shot('equipo')
    await hit('Negocio')
    await page.getByRole('heading',{name:'Tu taller y negocio'}).waitFor()
    assert.equal(await page.locator('.business-metrics article').count(),4)
    await fits('.business-metrics')
    await shot('negocio-inicio')
    await page.locator('.business-hint summary').click()
    await page.getByText(/Prueba: Reparar frenos/i).waitFor()
    const before=await save()
    await hit(/Reparar frenos/)
    await page.getByText(/Presupuesto listo para entregar/).waitFor()
    await shot('negocio')
    await hit('Entregar')
    const after=await save()
    assert.equal(after.journey.clientNr,1)
    assert.equal(after.money,before.money+403)
    assert.deepEqual(after.owned,before.owned)
    await hit('Volver')
    await button('Taller').waitFor()
    await hit('Taller')
    assert.equal(await page.locator('.guide-compact').count(),1)
    assert.equal(await page.locator('.shop-panel .list>button.guide-focus').count(),1)
    await page.locator('.guide-compact').getByRole('button',{name:'Abrir tutorial contextual'}).click()
    await page.getByRole('dialog').getByRole('button',{name:'Cerrar ayuda'}).click()
    await page.locator('.mechanic-explain summary').click()
    await page.locator('.mechanic-explain').getByText('Ten en cuenta:',{exact:false}).waitFor()
    await shot('pieza')
    await page.locator('.shop-panel').getByRole('button',{name:'Ajustes',exact:true}).click()
    await page.locator('[data-tune]').first().waitFor()
    assert.equal(await page.locator('.tune-hint').count(),await page.locator('[data-tune]').count())
    await shot('reglajes')
    if(name.startsWith('mobile')){
      await page.setViewportSize({width:844,height:390})
      await page.waitForTimeout(300)
      await shot('horizontal')
    }
    assert.deepEqual(errors,[],name)
    console.log(name+' · ayuda, 100 encargos, equipo, negocio, cobro, mecánica, reglajes y capturas OK')
  }catch(error){
    await shot('error').catch(()=>{})
    throw error
  }finally{await context.close();await browser.close()}
 }
}finally{await new Promise(resolve=>server.close(resolve))}
