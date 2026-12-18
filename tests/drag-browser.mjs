import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { channel } from './channel.mjs'

const engine = process.env.BROWSER || 'chromium'
const url = process.env.URL || 'http://localhost:3000/'
const keys = channel(url)
const browser = await ({ chromium, webkit }[engine]).launch({
  executablePath: engine === 'webkit' ? process.env.WEBKIT : process.env.CHROME,
})
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true })
  page.setDefaultTimeout(20000)
  page.on('pageerror', e => errors.push(String(e)))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  const button = name => page.getByRole('button', { name, exact: true }).first()
  const tap = name => button(name).tap()
  const capture = async name => {
    await page.waitForTimeout(300)
    await page.screenshot({path: 'screenshots/' + engine + '-drag-' + name + '.png'})
  }
  const storage = () => page.evaluate(({ profile, traces }) => ({
    save: JSON.parse(localStorage.getItem(profile)),
    passes: JSON.parse(localStorage.getItem(traces) ?? '[]')
  }), keys)
  await page.goto(url)
  // Seed the initial save before comparing practice results.
  await tap('Sonido')
  await tap('Jugar')
  const baseline = await storage()
  assert(baseline.save)
  for (const mode of ['Entrenamiento', 'Contrarreloj', 'Drag Racing']) {
    await tap(mode)
    for (const action of ['100 m', 'Aeródromo', 'Día', 'Lluvia', 'Automático', 'Control de tracción', 'Salida asistida'])
      await tap(action)
    const scrolled = await page.locator('.ds-scroll').evaluate(el => el.scrollHeight - el.clientHeight)
    assert(scrolled <= 1, 'Todos los ajustes deben caber en horizontal')
    await capture(mode + '-setup')
    await tap('Ir a la parrilla')
    await button('Pausa').waitFor()
    await page.keyboard.press('Enter')
    await page.waitForTimeout(350)
    await page.keyboard.down('KeyW')
    await capture(mode + '-launch')
    await button('Telemetría').waitFor({ timeout: 120000 })
    await page.keyboard.up('KeyW')
    await capture(mode + '-result')
    await tap('Telemetría')
    await page.locator('#trace').waitFor()
    await tap('Resultados')
    await tap('Garaje')
    await tap('Jugar')
    const result = await storage()
    if (mode === 'Entrenamiento') assert.deepEqual(result, baseline)
    else {
      assert.equal(result.passes.length, mode === 'Contrarreloj' ? 1 : 2)
      const pass = result.passes[0]
      assert(pass.rain && !pass.night && pass.auto && !pass.rolling)
      assert.equal(pass.meters, 100)
      assert.equal(result.save.races, mode === 'Contrarreloj' ? 0 : 1)
    }
    console.log(engine, mode, 'OK')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
