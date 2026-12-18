import { channel } from './channel.mjs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync, existsSync } from 'node:fs'
const root = process.env.URL || 'http://localhost:3000/'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  args: ['--no-sandbox'],
})
mkdirSync('screenshots', { recursive: true })
const p = await browser.newPage({ viewport: { width: 1280, height: 720 }, hasTouch: true })
const errors = []
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.error(e.message)
})
p.on('console', (e) => {
  if (e.type() === 'error') errors.push(e.text())
})
p.setDefaultTimeout(7500)
const click = (s) =>
  p
    .getByRole('button', { name: s, exact: typeof s === 'string' })
    .first()
    .click()
const shot = async (n) => {
  await p.waitForTimeout(420)
  await p.screenshot({ path: 'screenshots/' + n + '.png' })
}
const { profile, dyno } = channel(root)
const state = () => p.evaluate((key) => JSON.parse(localStorage.getItem(key)), profile)
const story = async () => {
  await click('Jugar')
  await click('Historia')
}
const esc = () => p.keyboard.press('Escape')
const text = async (s) => p.getByText(s, { exact: false }).first().waitFor()
const gas = async () => {
  await p.keyboard.down('w')
}
const release = () => p.keyboard.up('w')
const green = () =>
  p.waitForFunction(
    () => {
      const a = document.querySelector('canvas').getContext('2d').getImageData(731, 144, 1, 1).data
      return a[1] > 235 && a[0] < 170 && a[2] > 150
    },
    null,
    { timeout: 15000 },
  )
try {
  await p.goto(root)
  await text('BMW E30 325i')
  await shot('garage')
  await click('Sonido')
  await click('Sonido')
  await click('Ajustes')
  await click('Controles')
  await esc()
  await esc()
  await click('Perfil')
  await esc()
  await click('Garaje')
  await click('Desguace')
  await click('Mercado')
  await click(/Golf MK2/i)
  await shot('market')
  await click(/Comprar/)
  assert.equal((await state()).active, 'golf')
  await click('Coche anterior')
  await click('Estética')
  await p.locator('#color').fill('#26ffc6')
  await click(/De serie/i)
  await shot('paint')
  await click(/Aplicar/)
  assert.equal((await state()).owned[0].look.color, '#26ffc6')
  await p.reload()
  await text('BMW E30')
  assert.equal((await state()).owned[0].look.rims, 1)
  await click('Taller')
  await click('Swaps')
  await p.locator('.tabs button').filter({ hasText: 'Ajustes' }).first().click()
  await click('Guardar ajustes')
  await click('Servicio')
  await click('Piezas')
  await click(/Instalar/)
  await shot('shop')
  await esc()
  await text('176 CV')
  console.log('Compra, estética, recarga y mejora OK')
  await click('Taller')
  await click('Banco de potencia')
  await p.touchscreen.tap(232, 645)
  await p.waitForFunction((key) => localStorage[key], dyno + 'e30', {
    timeout: 25000,
  })
  await shot('dyno')
  await esc()
  await story()
  await text('Primer encargo')
  await shot('story')
  await click('Aceptar entrega')
  await shot('world')
  await gas()
  await p.getByText('El trato', { exact: true }).waitFor({ timeout: 30000 })
  await release()
  await click(/Admisión/)
  await click('Avisar a Unai')
  await esc()
  await esc()
  await click('Taller')
  await click('Presión')
  await click(/Instalar/)
  await esc()
  console.log('Muelle y primer encargo OK')
  await story()
  await text('Duelo en la ría')
  await click(/Correr/)
  await shot('grid')
  await gas()
  await p.waitForTimeout(2100)
  await release()
  await p.waitForTimeout(200)
  await p.touchscreen.tap(916, 224)
  await green()
  await gas()
  await p.waitForTimeout(3700)
  await shot('drag')
  await p.getByText('Tiempo total').waitFor({ timeout: 60000 })
  await release()
  await shot('result')
  const r = await state()
  assert.equal(r.wins, 1)
  assert.equal(r.mission, 5)
  assert(r.money > 2800)
  assert(
    await p
      .getByText('Rival', { exact: true })
      .locator('..')
      .innerText()
      .then((x) => x.includes(' s')),
  )
  console.log('Capítulo, IA y recompensa OK', r.money, r.records)
  await click('Continuar')
  await text('Completado')
  await esc()
  await click('Drag Racing')
  await click('100 m')
  await click('Manual')
  await click('Ir a la parrilla')
  await p.keyboard.press('Enter')
  await p.waitForTimeout(300)
  await gas()
  await text('Salida falsa')
  await release()
  await click('Repetir')
  await p.keyboard.press('Enter')
  await green()
  await gas()
  await p.waitForTimeout(2700)
  await p.keyboard.press('d')
  await shot('manual')
  await p.getByText('Tiempo total').waitFor({ timeout: 30000 })
  await release()
  await click('Garaje')
  await p.reload()
  await story()
  await text('La copa del norte')
  await esc()
  assert.equal((await state()).races, 3)
  const fuelBeforeDrive = (await state()).owned[0].fuel
  await p.setViewportSize({ width: 844, height: 390 })
  for (const name of ['Mundo abierto', 'Conducir'])
    await p.getByRole('button', { name, exact: true }).tap()
  const client = await p.context().newCDPSession(p)
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 710, y: 342 }] })
  await p.waitForTimeout(2200)
  await shot('touch')
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await p.getByRole('button', { name: 'Pausa' }).tap()
  await click('Salir al garaje')
  assert((await state()).owned[0].fuel < fuelBeforeDrive - 0.04)
  await p.setViewportSize({ width: 390, height: 844 })
  await shot('mobile')
  assert.deepEqual(errors, [])
  console.log('Manual, táctil, persistencia y consola OK')
} catch (err) {
  await shot('error')
  console.error((await p.locator('body').innerText()).slice(0, 800))
  throw err
} finally {
  await browser.close()
}
