import { nativeOrigin, openAndroidBundle } from './android-route.mjs'
import { channel } from './channel.mjs'
import { chromium, firefox, webkit } from 'playwright'
import { resolve, sep } from 'node:path'
import { mkdirSync, existsSync } from 'node:fs'
mkdirSync('screenshots', { recursive: true })
import assert from 'node:assert/strict'

// By default this suite never contacts a matchmaking service. Opt into the
// two-client WebSocket race with "node tests/duels.mjs online".
const online = process.argv[2] === 'online'
const mobile = online && process.env.MOBILE === '1'
const reconnect = online && process.env.DROP === '1'
const interruptRace = online && process.env.DROP_DURING_RACE === '1'
const url = process.env.URL || 'http://localhost:3000/'
async function launchBrowser(kind) {
  if (kind === 'firefox') return firefox.launch()
  if (kind === 'webkit') return webkit.launch({ executablePath: process.env.WEBKIT })
  assert.equal(kind, 'chromium')
  return chromium.launch({ executablePath: process.env.CHROME || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined) })
}
const hostKind = process.env.BROWSER || 'chromium'
const guestKind = process.env.GUEST_BROWSER || hostKind
const guestDelay = Number(process.env.GUEST_DELAY_MS || 0)
assert(Number.isInteger(guestDelay) && guestDelay >= 0 && guestDelay <= 1000)
const browser = await launchBrowser(hostKind)
let guestBrowser = browser
const key = process.env.FRONT_DIR && process.env.PREVIEW !== '1' ? 'redline96.duels.v1' : channel(url).duels
const failures = []
const button = (page, name) => page.getByRole('button', { name, exact: true }).first()
async function shot(page, name) {
  await page.waitForTimeout(300)
  await page.screenshot({ path: 'screenshots/duel-' + name + '.png' })
}
const green = (page) =>
  page.waitForFunction(
    () => {
      const a = document.querySelector('#art').getContext('2d').getImageData(731, 144, 1, 1).data
      return a[1] > 235 && a[0] < 170 && a[2] > 150
    },
    null,
    { timeout: 30000 },
  )
const records = (page) => page.evaluate((k) => JSON.parse(localStorage[k] || '[]'),
  page.url().startsWith(nativeOrigin) ? 'redline96.android.duels.v1' : key)
async function client(driver = 0) {
  const runtime = driver ? guestBrowser : browser
  const page = await runtime.newPage({
    isMobile: mobile && runtime.browserType().name() !== 'firefox',
    serviceWorkers: process.env.FRONT_DIR ? 'block' : 'allow',
    viewport: online && !mobile ? { width: 1280, height: 720 } : { width: 390, height: 844 },
    hasTouch: true,
    ignoreHTTPSErrors: process.env.TEST_PROXY_CERT === '1',
  })
  console.log('J' + (driver + 1), runtime.browserType().name(), runtime.version())
  if (!online) {
    await page.addInitScript(() => {
      const gain = AudioContext.prototype.createGain
      AudioContext.prototype.createGain = function (...args) {
        window.duelAudio = this
        return gain.apply(this, args)
      }
    })
  }
  if (driver && guestDelay) {
    // Add a one-way delay before actual writes to the guest socket. The real
    // relay performs pairing and supplies all responses. No fake frames.
    await page.addInitScript((ms) => {
      const send = WebSocket.prototype.send
      window.delayedFrames = 0
      WebSocket.prototype.send = function (packet) {
        if (!this.url.endsWith('/ws') || this.readyState !== WebSocket.OPEN) return send.call(this, packet)
        setTimeout(() => {
          if (this.readyState !== WebSocket.OPEN) return
          send.call(this, packet)
          window.delayedFrames++
        }, ms)
      }
    }, guestDelay)
    console.log('Retardo adicional en la salida de J2', guestDelay, 'ms')
  }
  page.on('pageerror', (e) => failures.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') failures.push(e.text())
  })
  page.setDefaultTimeout(30000)
  if (process.env.FRONT_DIR) {
    // Use this checkout's static build on the Pages origin, without changing
    // the remote release. WebSocket connections are never intercepted.
    const dist = resolve(process.env.FRONT_DIR)
    await page.route(url + '**', async (route) => {
      const path = resolve(
        dist,
        new URL(route.request().url()).pathname.slice(new URL(url).pathname.length) || 'index.html',
      )
      if (!path.startsWith(dist + sep)) return route.abort()
      await route.fulfill({ path })
    })
  }
  page.on('websocket', (ws) => {
    console.log('WS', ws.url())
    ws.on('socketerror', (e) => console.error(e))
  })
  // A Pages host races a local copy of the exact WebView bundle. The relay
  // is never intercepted. This checks both allowed origins and key isolation.
  if (driver && process.env.ANDROID_GUEST === '1') {
    await openAndroidBundle(page)
  } else await page.goto(url)
  if (!online && process.env.OFFLINE === '1') {
    await page.waitForFunction(() => !!navigator.serviceWorker.controller)
    await page.context().setOffline(true)
    await page.reload()
  }
  if (!online) await checkHeldTouch(page)
  for (const name of ['Jugar', 'Multijugador']) await button(page, name).tap()
  return page
}
// A release over a brand-new menu used to activate the button under the finger.
// Exercise the same scene transition as a finish without waiting for a full race.
async function checkHeldTouch(page) {
  await page.setViewportSize({ width: 844, height: 390 })
  const box = await button(page, 'Jugar').boundingBox()
  const x = Math.round(box.x + box.width / 2) - 5
  const y = Math.round(box.y + box.height / 2)
  await button(page, 'Taller').tap()
  await button(page, 'Banco de potencia').tap()
  await page.locator('.pause').waitFor()
  await page.waitForFunction(() => window.duelAudio?.state === 'running')
  const cdp = await page.context().newCDPSession(page)
  assert.equal(await page.evaluate(([x, y]) => document.elementFromPoint(x, y).id, [x, y]), 'art')
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 0 }] })
  await page.keyboard.press('Escape')
  await page.locator('nav').waitFor()
  await page.waitForTimeout(420)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  // Detaching this auxiliary CDP session resets Chromium network emulation.
  // In the offline case the browser owns it until the test context closes.
  if (process.env.OFFLINE !== '1') await cdp.detach()
  else assert.equal(await page.evaluate(() => navigator.onLine), false)
  await page.waitForTimeout(350)
  assert(await page.locator('nav').isVisible(), 'Soltar el dedo no debe activar Jugar')
  await page.setViewportSize({ width: 390, height: 844 })
  console.log('Audio y liberación del pedal sin clic residual')
}
async function local() {
  const page = await client()
  await shot(page, 'portrait')
  if (process.env.OFFLINE === '1') {
    await button(page, 'En línea').tap()
    await page.getByText('SIN CONEXIÓN', { exact: false }).first().waitFor()
    await button(page, 'Crear sala').tap()
    await page.getByText('Necesitas internet', { exact: false }).waitFor()
    await button(page, 'Local').tap()
  }
  await page.getByRole('button', { name: 'Cambiar', exact: true }).nth(1).tap()
  await page
    .getByRole('button', { name: /Golf MK2/i })
    .first()
    .tap()
  await page.setViewportSize({ width: 844, height: 390 })
  await button(page, 'Puerto de noche').tap()
  await button(page, 'Lluvia').tap()
  await shot(page, 'local')
  await button(page, 'Ir a la parrilla').tap()
  const cdp = await page.context().newCDPSession(page)
  const { x, y, width, height } = await page.locator('#art').boundingBox()
  const point = (px, py, id) => ({
    x: x + (px * width) / 1280,
    y: y + (py * height) / 720,
    id,
  })
  const press = (touchPoints) =>
    cdp.send('Input.dispatchTouchEvent', {
      type: touchPoints.length ? 'touchStart' : 'touchEnd',
      touchPoints,
    })
  const ready = point(625, 195, 0)
  await page.touchscreen.tap(ready.x, ready.y)
  await green(page)
  await press([point(76, 627, 0), point(1190, 627, 1)])
  await page.waitForTimeout(1150)
  await shot(page, 'touch')
  await page.getByText('Resultado local', { exact: false }).waitFor({ timeout: 60000 })
  await press([])
  const [rec] = await records(page)
  assert.equal(rec.drivers[1].id, 'golf')
  assert(rec.options.night && rec.options.rain)
  assert(rec.result.every((r) => r.time > 0 && r.speed > 0 && !r.falseStart))
  assert(rec.inputs.some((mask) => mask & 1 && mask & 2048))
  await shot(page, 'result')
  await button(page, 'Ver repetición').tap()
  await page.locator('.mp').waitFor({ state: 'hidden' })
  await shot(page, 'replay')
  await button(page, 'Repeticiones').waitFor({ timeout: 60000 })
  await button(page, 'Marcas').tap()
  assert.equal(await page.locator('.mp-history .item').count(), 2)
  await shot(page, 'records')
  await button(page, 'Repeticiones').tap()
  await button(page, 'Fantasma').tap()
  await green(page)
  await page.keyboard.down('w')
  await page.getByText('Resultado local', { exact: false }).waitFor({ timeout: 60000 })
  await page.keyboard.up('w')
  assert.deepEqual(await records(page), [rec])
  console.log(
    'Local, dos dedos, repetición y fantasma',
    rec.result.map((r) => r.time),
  )
}
async function pointOnArt(page, x, y) {
  const rect = await page.locator('#art').boundingBox()
  return [rect.x + (x * rect.width) / 1280, rect.y + (y * rect.height) / 720]
}
async function network() {
  if (guestKind !== hostKind) guestBrowser = await launchBrowser(guestKind)
  const pages = await Promise.all([client(), client(1)])
  const [host, guest] = pages
  const both = (fn) => Promise.all(pages.map(fn))
  const connected = () => both((page) => page.locator('#mp-latency').waitFor())
  const launch = async (name) => {
    await both((page) => button(page, name).tap())
    await both((page) => page.locator('.mp').waitFor({ state: 'hidden' }))
    await both(async (page) => page.touchscreen.tap(...(await pointOnArt(page, 625, 195))))
  }
  await both((page) => button(page, 'En línea').tap())
  await button(host, 'Crear sala').tap()
  await host
    .locator('.mp-key')
    .waitFor({ timeout: 105000 })
    .catch(async (e) => {
      console.error(await host.locator('.mp').innerText())
      throw e
    })
  const code = await host.locator('.mp-key').innerText()
  assert.match(code, /^[A-HJ-NP-Z2-9]{10}$/)
  const join = async () => {
    await guest.locator('#mp-code').fill(mobile ? code.slice(0, 5) + '-' + code.slice(5).toLowerCase() : code)
    await button(guest, 'Unirme').tap()
    await connected()
  }
  try {
    await join()
    await button(host, 'Lluvia').tap()
    await guest.locator('.mp-settings').getByText('Lluvia', { exact: true }).waitFor()
    await connected()
    await shot(host, 'host')
    await shot(guest, 'guest')
    await host
      .locator('#mp-latency')
      .filter({ hasText: /\d+ ms/ })
      .waitFor()
    console.log('Conexión WebSocket', await host.locator('#mp-latency').innerText())
    if (mobile) {
      await host.setViewportSize({ width: 844, height: 390 })
      await guest.setViewportSize({ width: 915, height: 412 })
    }
    const fingers = []
    const gas = async (page, id, pressed) => {
      if (!mobile || (id ? guestKind : hostKind) !== 'chromium')
        return page.keyboard[pressed ? 'down' : 'up'](id ? 'ArrowUp' : 'w')
      const cdp = (fingers[id] ??= await page.context().newCDPSession(page))
      const [x, y] = await pointOnArt(page, id ? 1190 : 76, 627)
      await cdp.send('Input.dispatchTouchEvent', {
        type: pressed ? 'touchStart' : 'touchEnd',
        touchPoints: pressed ? [{ x, y, id: 0 }] : [],
      })
      if (!pressed) await cdp.detach()
    }
    async function recoverGuest() {
      await guest.context().setOffline(true)
      await guest.getByText('Sin conexión.', { exact: false }).first().waitFor()
      await host.locator('.mp-key').waitFor({ timeout: 55000 })
      await guest.context().setOffline(false)
      await connected()
      await guest.locator('.mp-settings').getByText('Lluvia', { exact: true }).waitFor()
      console.log('Sala y opciones restauradas tras interrumpir la red de J2')
    }
    if (reconnect) await recoverGuest()
    if (interruptRace) {
      const previous = await both(records)
      await launch('Estoy listo')
      await both(green)
      await recoverGuest()
      assert.deepEqual(await both(records), previous)
      console.log('Manga interrumpida anulada sin registrar tiempos')
    }
    await launch('Estoy listo')
    await both(async (page, id) => {
      await green(page)
      await gas(page, id, true)
    })
    await host.waitForTimeout(1300)
    await shot(host, 'race')
    await both((page) => page.getByText('Verificado por ambos', { exact: false }).waitFor({ timeout: 90000 }))
    await both((page, id) => gas(page, id, false))
    const recordsByClient = await both(records)
    assert.deepEqual(recordsByClient[0], recordsByClient[1])
    const [rec] = recordsByClient[0]
    assert(rec.result.every((r) => r.time > 0 && !r.falseStart))
    assert(rec.options.rain)
    console.log(
      'Resultados idénticos',
      rec.result.map((r) => r.time),
    )
    if (guestDelay) {
      const count = await guest.evaluate(() => window.delayedFrames)
      assert(count > 30, 'Las entradas de J2 deben pasar por la cola de retardo')
      console.log('Mensajes demorados', count)
    }
    await both((page) => button(page, 'Revancha').waitFor())
    await shot(host, 'online-result')
    await launch('Revancha')
    // Wait for the first amber lamp. A fixed delay can still land in the
    // burnout stage if one phone is waiting for its rival's ready message.
    await host.waitForFunction(() => {
      const [r, g, b] = document.querySelector('#art').getContext('2d').getImageData(548, 144, 1, 1).data
      return r === 255 && g === 210 && b === 117
    })
    await host.keyboard.down('w')
    await both((page) => page.getByText('Salida falsa').first().waitFor())
    await host.keyboard.up('w')
    const [[first], [second]] = await both(records)
    assert.deepEqual(first, second)
    assert(first.result[0].falseStart && first.result[1].won)
    await button(guest, 'Salir').tap()
    await host.locator('.mp-key').waitFor()
    assert.equal(await host.locator('.mp-key').innerText(), code)
    await button(guest, 'Multijugador').tap()
    await button(guest, 'En línea').tap()
    await join()
    await shot(host, 'reconnected')
    console.log('Revancha, salida falsa y reconexión con el mismo código')
  } catch (e) {
    await both(async (p, i) => {
      console.error(
        'J' + (i + 1),
        (await p.locator('#ui').innerText()).slice(0, 180).replaceAll(code, '[sala]'),
      )
      await shot(p, 'failure-' + i)
    })
    throw e
  }
}
try {
  if (online) await network()
  else await local()
  assert.deepEqual(failures, [])
} finally {
  if (guestBrowser !== browser) await guestBrowser.close()
  await browser.close()
}
