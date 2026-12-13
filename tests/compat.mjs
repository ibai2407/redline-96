import { firefox, webkit } from 'playwright'
import assert from 'node:assert/strict'
const kind = process.argv[2] || 'firefox',
  engine = { firefox, webkit }[kind]
const browser = await engine.launch({ headless: true, executablePath: process.env.BROWSER_PATH })
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, hasTouch: true })
const warnings = []
const screenshot = async (name) => {
  await page.waitForTimeout(475)
  await page.screenshot({ path: 'screenshots/r96-' + kind + '-' + name + '.png' })
  console.log(name, (await page.locator('#ui').innerText()).slice(0, 160).replaceAll('\n', ' '))
}
const tap = async (text) => page.getByText(text, { exact: true }).first().tap()
const user = async () => page.evaluate(() => JSON.parse(localStorage['redline96.urdibai.1']))
try {
  console.log(kind, browser.version())
  page.setDefaultTimeout(30000)
  page.on('pageerror', (e) => {
    warnings.push(e.message)
    console.error(e.message)
  })
  page.on('console', (e) => {
    if (e.type() === 'error') warnings.push(e.text())
  })
  await page.goto(process.env.URL || 'http://localhost:3000/')
  await page.locator('nav').waitFor()
  await screenshot('casa')
  await tap('Garaje')
  await screenshot('mercado')
  assert((await page.locator('[data-mini]').count()) >= 40)
  await page.keyboard.press('Escape')
  await tap('Taller')
  await tap('Flujo')
  await page
    .locator('button')
    .filter({ hasText: /Admisión/i })
    .first()
    .tap()
  await screenshot('taller')
  await page
    .locator('button')
    .filter({ hasText: /Instalar/i })
    .first()
    .tap()
  await screenshot('instalado')
  assert.equal((await user()).owned[0].parts.intake, 1)
  await page.reload()
  await page.locator('nav').waitFor()
  assert.equal((await user()).owned[0].parts.intake, 1)
  await tap('Banco')
  await page.touchscreen.tap(239, 647)
  await screenshot('banco')
  await page.waitForFunction(() => localStorage['r96.dyno.v1.e30'])
  await page.keyboard.press('Escape')
  await tap('Correr')
  await tap('100 m')
  await screenshot('previa')
  await tap('Ir a la parrilla')
  await screenshot('parrilla')
  await page.keyboard.press('Enter')
  await page.waitForFunction(
    () => {
      const a = document.querySelector('canvas').getContext('2d').getImageData(731, 144, 1, 1).data
      return a[1] > 235 && a[0] < 170 && a[2] > 150
    },
    null,
    { timeout: 15000 },
  )
  await page.keyboard.down('Space')
  await page.waitForTimeout(1200)
  await screenshot('carrera')
  await page.getByText('Tiempo total', { exact: true }).waitFor({ timeout: 55000 })
  await page.keyboard.up('Space')
  await screenshot('resultados')
  assert(Object.keys((await user()).records).length > 0)
  await tap('Garaje')
  await tap('Conducir')
  await page.keyboard.down('w')
  await page.waitForTimeout(1100)
  await page.keyboard.up('w')
  await screenshot('mundo')
  await page.keyboard.press('Escape')
  await tap('Salir al garaje')
  await page.setViewportSize({ width: 390, height: 844 })
  await screenshot('movil')
  console.log({ kind, warnings })
  assert.equal(warnings.length, 0)
} catch (e) {
  console.error(e)
  await screenshot('error')
  console.log(warnings)
  process.exitCode = 1
} finally {
  await browser.close()
}
