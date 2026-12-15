import { chromium, devices } from 'playwright'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const url = process.env.URL || 'http://localhost:3000/'
const ctx = await chromium.launchPersistentContext('', {
  executablePath: process.env.CHROME || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  ...devices['Pixel 7'],
  ignoreHTTPSErrors: process.env.TEST_PROXY === '1',
})
const page = await ctx.newPage(),
  errors = []
page.setDefaultTimeout(16000)
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (e) => {
  if (e.type() === 'error') errors.push(e.text())
})
const tap = (name) =>
  page
    .getByRole('button', { name, exact: typeof name === 'string' })
    .first()
    .tap()
const key = (url.includes('/preview/') || url.includes('/gemini/')) ? 'redline96.gemini.urdibai.1' : 'redline96.urdibai.1'
const read = () => page.evaluate((k) => JSON.parse(localStorage[k]), key)
try {
  await page.goto(url)
  await page.locator('nav').waitFor()
  const cdp = await ctx.newCDPSession(page)
  const manifest = await cdp.send('Page.getAppManifest')
  assert.deepEqual(manifest.errors, [])
  const data = JSON.parse(manifest.data)
  assert.equal(new URL(data.scope, url).href, url)
  assert.equal(new URL(data.start_url, url).href, url)
  const result = await cdp.send('Page.getInstallabilityErrors')
  console.log('Instalabilidad Chromium', result.installabilityErrors)
  assert.deepEqual(result.installabilityErrors, [])
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 45000 })
  if ((url.includes('/preview/') || url.includes('/gemini/')))
    assert.equal(await page.evaluate(() => localStorage.getItem('redline96.urdibai.1')), null)
  await tap('Ajustes')
  await tap(/Instalar y jugar/)
  await page.locator('#package.green').waitFor()
  console.log('Paquete', await page.locator('#package').innerText())
  await page.screenshot({ path: 'screenshots/instalar.png' })
  await tap('Volver')
  await tap('Volver')
  await tap('Taller')
  await tap(/Instalar ·/)
  const saved = await read()
  assert.equal(saved.owned[0].parts.intake, 1)
  await ctx.setOffline(true)
  const response = await page.reload()
  assert(response.fromServiceWorker())
  await page.locator('nav').waitFor()
  await page.waitForTimeout(500)
  await page.screenshot({ path: 'screenshots/offline.png' })
  assert.deepEqual(await read(), saved)
  await tap('Taller')
  await tap(/Motor actual/i)
  await page.locator('.pause').waitFor()
  await page.waitForTimeout(500)
  await page.screenshot({ path: 'screenshots/offline-motor.png' })
  await tap('Volver')
  await tap('Volver')
  await tap('Conducir')
  await page.locator('.pause').waitFor()
  await page.waitForTimeout(350)
  await page.screenshot({ path: 'screenshots/offline-world.png' })
  await tap('Pausa')
  await tap('Salir al garaje')
  await page.locator('nav').waitFor()
  if ((url.includes('/preview/') || url.includes('/gemini/')))
    assert.equal(await page.evaluate(() => localStorage.getItem('redline96.urdibai.1')), null)
  assert.deepEqual(errors, [])
  console.log('Manifest, control, recarga offline, compra persistente, motor bajo demanda y mapa sin red OK')
} finally {
  console.log(errors)
  await ctx.close()
}
