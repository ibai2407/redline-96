import { channel } from './channel.mjs'
import { chromium, webkit } from 'playwright'
import { mkdirSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const kind = process.argv[2] || 'chromium'
const browser = await { chromium, webkit }[kind].launch({
  executablePath: process.env.BROWSER_PATH || (kind === 'chromium' && existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
const root = process.env.URL || 'http://localhost:3000/'
const key = channel(root).profile
const page = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
const failures = []
page.on('pageerror', (e) => failures.push(e.message))
page.setDefaultTimeout(45000)
mkdirSync('screenshots', { recursive: true })
const shot = (t) => page.screenshot({ path: 'screenshots/autovia-' + kind + '-' + t + '.png' })
const read = () => page.evaluate((k) => JSON.parse(localStorage[k]), key)
const wait = (t) => page.waitForFunction((t) => window.labels.includes(t), t)
try {
  await page.addInitScript(() => {
    const paint = CanvasRenderingContext2D.prototype.fillText
    window.labels = []
    CanvasRenderingContext2D.prototype.fillText = function (t, ...args) {
      if (this.canvas.id === 'art' && !window.labels.includes(t)) window.labels.push(t)
      return paint.call(this, t, ...args)
    }
  })
  await page.goto(root)
  for (const name of ['Jugar', 'Mundo abierto', 'Conducir'])
    await page.getByRole('button', { name, exact: true }).tap()
  const { x, y, width, height } = await page.locator('#art').boundingBox()
  const pt = (px, py) => ({ x: x + (px * width) / 1280, y: y + (py * height) / 720 })
  const tap = async (px, py) => {
    const a = pt(px, py)
    await page.touchscreen.tap(a.x, a.y)
  }
  await tap(143, 92)
  await wait('Radar y frenos')
  await shot('mapa')
  await tap(1167, 221)
  await wait('ACELERA HASTA EL RADAR')
  await shot('pista')
  const cdp = kind === 'chromium' ? await page.context().newCDPSession(page) : null
  async function press(foot, down) {
    if (!cdp) return page.keyboard[down ? 'down' : 'up'](foot ? 's' : 'w')
    await cdp.send('Input.dispatchTouchEvent', {
      type: down ? 'touchStart' : 'touchEnd',
      touchPoints: down ? [pt(foot ? 170 : 1100, 610)] : [],
    })
  }
  await press(false, true)
  await wait('¡FRENA HASTA PARAR!')
  await press(false, false)
  await press(true, true)
  await wait('FIN DE LA TANDA')
  await press(true, false)
  await shot('resultado')
  const state = await read()
  console.log('Autovía', kind, state.money, state.rep, state.records)
  assert.ok(state.money > 3250)
  assert.ok(state.rep >= 10)
  for (const i of ['launch', 'radar', 'stop']) assert.ok(state.records['autovia.e30.seco.' + i] > 0)
  assert.ok(state.owned[0].wear.brakes > 0)
  await tap(1100, 601)
  await tap(114, 60)
  await page.reload()
  await page.locator('nav').waitFor()
  assert.deepEqual((await read()).records, state.records)
  assert.deepEqual(failures, [])
} catch (e) {
  await shot('fallo')
  console.log(failures, await page.evaluate(() => window.labels.slice(-24)))
  throw e
} finally {
  await browser.close()
}
