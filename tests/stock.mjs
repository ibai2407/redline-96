import { chromium, webkit } from 'playwright'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const kind = process.argv[2] || 'chromium'
const browser = await { chromium, webkit }[kind].launch({
  executablePath:
    process.env.BROWSER_PATH || (kind === 'chromium' ? process.env.CHROME || '/usr/bin/chromium' : undefined),
})
const url = process.env.URL || 'http://localhost:5194/'
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('dialog', (d) => d.accept())
page.setDefaultTimeout(45000)
const tap = (name) =>
  page
    .getByRole('button', { name, exact: typeof name === 'string' })
    .first()
    .tap()
const read = (sandbox = false) =>
  page.evaluate(
    ([k, isSandbox]) => JSON.parse(localStorage[k + (isSandbox ? '.sandbox' : '')]),
    [process.env.SAVE_KEY || 'redline96.urdibai.1', sandbox],
  )
const shot = async (label) => {
  await page.waitForTimeout(300)
  await page.screenshot({ path: 'screenshots/stock-' + kind + '-' + label + '.png' })
}
try {
  mkdirSync('screenshots', { recursive: true })
  await page.goto(url)
  await tap('Taller')
  await tap(/Usada al/)
  await tap('Swaps')
  await tap('Tienda')
  assert.equal(await page.locator('.stock .list button').count(), 20)
  await tap(/BMW M43/)
  await tap(/Comprar suelto/)
  let state = await read()
  assert.equal(state.motors[0].swap, 'm43')
  assert.equal(state.owned[0].swap, '')
  assert.equal(state.money, 3250 - 144 - 700)
  await tap('Preparar')
  await tap(/^Admisión/)
  await shot('preparar')
  await tap(/Mejorar/)
  assert.equal((await read()).motors[0].parts.intake, 1)
  await tap(/‹ Almacén/)
  await tap(/Montar/)
  await page.locator('button.pause').waitFor()
  state = await read()
  assert.equal(state.owned[0].swap, 'm43')
  assert.equal(state.motors.length, 1)
  assert.equal(state.money, 3250 - 144 - 700 - 320 - 300)
  assert.equal(state.motors[0].used.intake, 25)
  assert.equal(state.owned[0].used.intake, undefined)
  await page.reload()
  await tap('Taller')
  await tap('Swaps')
  await tap(/^Almacén/)
  assert.deepEqual(await read(), state)
  await tap(/Montar/)
  await page.locator('button.pause').waitFor()
  state = await read()
  assert.equal(state.owned[0].swap, '')
  assert.equal(state.motors.length, 1)
  assert.equal(state.owned[0].used.intake, 25)
  assert.equal(state.motors[0].parts.intake, 1)
  await tap('Volver')
  await tap('Volver')
  await tap('Ajustes')
  await tap(/^Sandbox/)
  await tap('Taller')
  await tap('Swaps')
  await tap('Tienda')
  await tap(/1.9 TDI/)
  await tap(/Usado/)
  assert.equal(await page.getByRole('button', { name: /Montar/ }).count(), 0)
  await tap('Revisar')
  assert.equal((await read(true)).motors[0].wear.crank, 72)
  await page.setViewportSize({ width: 844, height: 390 })
  await shot('reconstruccion')
  await tap(/^Reparar/)
  assert.equal((await read(true)).motors[0].wear.crank, undefined)
  await tap(/^Reconstruir/)
  assert.deepEqual((await read(true)).motors[0].wear, {})
  await tap(/‹ Almacén/)
  await tap('Vender')
  assert.equal((await read(true)).motors.length, 0)
  assert.deepEqual(await read(), state)
  assert.deepEqual(errors, [])
  console.log(
    kind,
    '20 motores, compra, preparación, intercambio reversible, cobros, desgaste, compatibilidad, revisión individual y reconstrucción OK',
  )
} catch (e) {
  console.error(e, errors, await page.locator('#ui').innerText())
  await shot('error')
  process.exitCode = 1
} finally {
  await browser.close()
}
