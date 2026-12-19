// Run after npm run build:android. Tests the web bundle, not the native plugins.
import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { nativeOrigin, openAndroidBundle } from './android-route.mjs'

const kind = process.argv[2] || 'chromium'
assert(['chromium', 'webkit'].includes(kind))
const browser = await { chromium, webkit }[kind].launch({
  executablePath: kind === 'webkit' ? process.env.WEBKIT : process.env.CHROME,
})
try {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  })
  await context.setOffline(true)
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('request', (request) => {
    if (!request.url().startsWith(nativeOrigin)) errors.push('Unexpected request ' + request.url())
  })
  page.on('websocket', (socket) => errors.push('Unexpected relay connection ' + socket.url()))
  const tap = (name) => page.getByRole('button', { name, exact: typeof name === 'string' }).first().tap()
  const save = () => page.evaluate(() => JSON.parse(localStorage['redline96.android.urdibai.1']))

  await openAndroidBundle(page)
  assert.equal(await page.evaluate(() => navigator.onLine), false)
  await tap('Sonido')
  await tap('Ajustes')
  await tap('Android · Juego sin conexión')
  await page.getByRole('heading', { name: 'Juego instalado' }).waitFor()
  await tap('Volver')
  await tap('Volver')
  await tap('Taller')
  await tap(/Instalar ·/)
  const installed = await save()
  assert.equal(installed.owned[0].parts.intake, 1)
  await page.reload()
  await page.locator('.pit-nav').waitFor()
  assert.deepEqual(await save(), installed)
  await tap('Taller')
  await tap('Swaps')
  assert.equal(await page.locator('.motor-card').count(), 34)
  await tap(/BMW M43/)
  await page.locator('.swap-model canvas').waitFor()
  await tap('Encender')
  await page.waitForFunction(() => Number(document.querySelector('.swap-rpm b')?.textContent) > 400)
  await tap('Despiece')
  await tap('Acelerar')
  await tap('Apagar')
  await tap('Curvas')
  const chart = page.getByRole('slider', { name: /Comparar potencia y par/ })
  const box = await chart.locator('svg').boundingBox()
  await page.touchscreen.tap(box.x + box.width * (50 + 480 * 3 / 7) / 555, box.y + box.height * .5)
  assert.equal(await chart.getAttribute('aria-valuenow'), '3000')
  await chart.press('End')
  assert.match(await chart.getAttribute('aria-valuetext'), /Nuevo Corte/)
  await tap('‹ Volver')
  assert.deepEqual(await save(), installed)
  const keys = await page.evaluate(() => Object.keys(localStorage))
  for (const key of keys.filter((k) => /^(redline96|r96)\./.test(k))) {
    assert.match(key, /^(redline96|r96)\.android\./)
  }
  assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0)
  assert.deepEqual(errors, [])
  console.log(kind, 'Android web · Offline boot, settings, saved purchase, 34 engines and 3D preview OK')
} finally {
  await browser.close()
}
