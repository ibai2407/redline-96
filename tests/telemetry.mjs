import { channel } from './channel.mjs'
import { chromium } from 'playwright'
import { existsSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  args: ['--no-sandbox'],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, hasTouch: true })
const errors = []
page.on('pageerror', (err) => errors.push(err.message))
page.on('console', (e) => {
  if (e.type() === 'error') errors.push(e.text())
})
const url = process.env.URL || 'http://localhost:3000/'
const key = channel(url).traces
const traces = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '[]'), key)
const click = (s) =>
  page
    .getByRole('button', { name: s, exact: typeof s === 'string' })
    .first()
    .click()
const shot = async (n) => {
  await page.waitForTimeout(330)
  await page.screenshot({ path: 'screenshots/telemetry-' + n + '.png' })
}
const go = async (manual) => {
  await page.keyboard.press('Enter')
  await page.waitForFunction(
    () => {
      const a = document.querySelector('#art').getContext('2d').getImageData(731, 144, 1, 1).data
      return a[1] > 235 && a[0] < 170 && a[2] > 150
    },
    null,
    { timeout: 15000 },
  )
  await page.keyboard.down('w')
  if (manual) {
    await page.waitForTimeout(1200)
    await page.keyboard.press('d')
  }
  await page.getByText('Tiempo total', { exact: true }).waitFor({ timeout: 40000 })
  await page.keyboard.up('w')
  const [r] = await traces()
  assert.equal(r.meters, 100)
  assert.equal(r.auto, !manual)
  for (const t of [r.player, r.rival]) {
    assert.equal(t.samples[0][0], 0)
    assert.equal(t.samples.at(-1)[0], Math.round(t.end * 1000))
    assert.ok(t.samples.length > 20)
    assert.ok(t.splits[0] > t.reaction && t.end > t.splits[0])
    assert.ok(t.peakHeat >= 82)
    assert.ok(t.count === t.changes.length)
  }
  if (manual) assert.ok(r.player.changes[0][3] === -1)
  console.log(
    '100 m',
    r.auto ? 'automático' : 'manual',
    r.player.end.toFixed(3),
    'vs',
    r.rival.end.toFixed(3),
    's',
    r.player.count,
    'cambios',
  )
}
page.setDefaultTimeout(15000)
mkdirSync('screenshots', { recursive: true })
try {
  await page.goto(url)
  await click('Jugar')
  await click('Drag Racing')
  await click('100 m')
  await click('Manual')
  await click('Ir a la parrilla')
  await go(true)
  await click('Telemetría')
  await page.locator('#trace').waitFor()
  await shot('desktop')
  await click('Cambios')
  await page.getByText('Pronto', { exact: true }).waitFor()
  await page.locator('.trc-channel').selectOption({ label: 'Revoluciones' })
  await shot('rpm')
  await click('Informe')
  await page.getByText('Sobrerégimen', { exact: true }).waitFor()
  await click('Resultados')
  await click('Garaje')
  await click('Jugar')
  await click('Drag Racing')
  await click('Automático')
  await click('Ir a la parrilla')
  await go(false)
  assert.equal((await traces()).length, 2)
  await page.reload()
  await click('Perfil')
  await click(/Historial|Telemetría/i)
  await page.locator('.trc-opponent').selectOption('1')
  await page.getByText('Anterior', { exact: true }).waitFor()
  await page.setViewportSize({ width: 390, height: 844 })
  const plot = page.locator('.trc-plot')
  const ms = await plot.getAttribute('aria-valuenow')
  await plot.tap()
  assert.notEqual(await plot.getAttribute('aria-valuenow'), ms)
  await shot('phone')
  await page.setViewportSize({ width: 844, height: 390 })
  for (let i = 0; i < 8; i++) {
    await page.locator('.trc-channel').selectOption(String(i))
    assert.ok(!(await plot.innerHTML()).match(/NaN|undefined|Infinity/))
    assert.equal(await plot.locator('polyline').count(), 2)
  }
  await click('Informe')
  await shot('landscape')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await click('Ajustes')
  await click(/Sandbox/)
  await click('Perfil')
  await click(/Historial|Telemetría/i)
  await page.getByText(/Completa una carrera/).waitFor()
  assert.equal((await traces()).length, 2)
  assert.deepEqual(errors, [])
  console.log('Telemetría táctil, histórico independiente, 8 canales, vuelta a resultados y persistencia OK')
} catch (err) {
  await shot('error')
  console.error(errors, (await page.locator('body').innerText()).slice(0, 800))
  throw err
} finally {
  await browser.close()
}
