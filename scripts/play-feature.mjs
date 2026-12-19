// Render a 1024 × 500 Play feature graphic with the game's own art and wordmark.
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { mkdirSync } from 'node:fs'

const folder = 'fastlane/metadata/android/es-ES/images'
const server = await createServer({
  configFile:false, server:{ hmr:false, port:0, host:'127.0.0.1' },
  appType:'custom', optimizeDeps:{noDiscovery:true},
})
let browser
try {
  await server.listen()
  browser = await chromium.launch({executablePath:process.env.CHROME})
  const page = await browser.newPage({viewport:{width:1024,height:500},deviceScaleFactor:1})
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.route('**/cover.html', route => route.fulfill({
    contentType:'text/html',
    body:`<!doctype html><meta charset="utf-8"><title>REDLINE / 96</title>
      <link rel="stylesheet" href="/src/style.css">
      <style>
        body {margin:0;display:block;background:#090e1f}
        .logo {position:absolute;top:44px;left:50%;transform:translateX(-50%) skew(-13deg) scaleX(1.12);transform-origin:center;font-size:80px;letter-spacing:-4px;line-height:1;color:#f5f7ff;white-space:nowrap;filter:drop-shadow(0 6px 0 #07091c)}
        .logo i {background:#ff354b;height:65px;width:11px;margin:0 6px 0 18px}
        canvas {display:block}
      </style>
      <canvas width="1024" height="500"></canvas>
      <div class="logo">REDLINE<i></i><b>96</b></div>`,
  }))
  await page.goto(new URL('/cover.html',server.resolvedUrls.local[0]).href)
  await page.evaluate(async () => {
    const {drawCar} = await import('/src/sprite.ts')
    const {createCar} = await import('/src/state.ts')
    const bg = new Image()
    bg.src = '/garage.png'
    await Promise.all([bg.decode(),document.fonts.ready])
    if (!document.fonts.check('80px "Russo One"')) throw Error('Fuente sin cargar')
    const g = document.querySelector('canvas').getContext('2d')
    g.imageSmoothingEnabled=false
    g.drawImage(bg,0,-54,1024,576)
    const shade=g.createLinearGradient(0,0,0,500)
    for (const [pos,color] of [[0,'#060b21cd'],[.32,'#080d2200'],[.67,'#090e2000'],[1,'#070c21dc']])
      shade.addColorStop(pos,color)
    g.fillStyle=shade
    g.fillRect(0,0,1024,500)
    const car = createCar('e30')
    g.save()
    g.translate(0,812)
    g.scale(1,-1)
    g.globalAlpha=.16
    drawCar(g,car,512,404,672)
    g.restore()
    drawCar(g,car,512,404,672)
  })
  if (errors.length) throw Error(errors.join('\n'))
  mkdirSync(folder,{recursive:true})
  await page.screenshot({path:folder+'/featureGraphic.png'})
} finally {
  await browser?.close()
  await server.close()
}
