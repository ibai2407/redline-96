import { channel } from './channel.mjs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
const root = process.env.URL || 'http://localhost:3000/'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
const p = await browser.newPage({ serviceWorkers:'block', viewport: { width: 1280, height: 720 } })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('dialog', (d) => d.accept())
const click = (s) =>
  p
    .getByRole('button', { name: s, exact: typeof s === 'string' })
    .first()
    .click({ timeout: 8000 })
const read = () => p.evaluate((key) => JSON.parse(localStorage[key]), channel(root).profile)
const back = () => p.keyboard.press('Escape')
try {
  await p.goto(root)
  await click('Taller')
  await click(/Usada al/)
  await click('Servicio')
  assert.equal((await read()).owned[0].used.intake, 25)
  await click(/Renovar piezas/)
  await back()
  await click('Ajustes')
  const saved = await read()
  const [dl] = await Promise.all([p.waitForEvent('download'), click('Exportar partida')])
  await back()
  await click('Concesionario')
  await click('Subasta')
  for (let i = 0; i < 8; i++) {
    await click(/Pujar/)
    if ((await read()).owned.length === 2) break
  }
  assert.equal((await read()).owned.length, 2)
  await click('Ajustes')
  const [f] = await Promise.all([p.waitForEvent('filechooser'), click('Importar partida')])
  await f.setFiles(await dl.path())
  await p.locator('nav').waitFor()
  assert.deepEqual(await read(), saved)
  await click('Taller')
  await click('Swaps')
  await click(/BMW M50/)
  await click(/^(Comprar y montar|Montar ·)/i)
  await p.reload()
  await p.locator('nav').waitFor()
  assert.equal((await read()).owned[0].swap, 'm50')
  await click('Jugar')
  await click('Marcas')
  await click('Correr')
  await back()
  await p.route('**/garage.png', (route) => route.abort())
  await p.reload()
  await p.getByText('Reintentar').waitFor({ timeout: 7500 })
  await p.unroute('**/garage.png')
  await click('Reintentar')
  await p.locator('nav').waitFor({ timeout: 10000 })
  assert.deepEqual(errors, [])
  console.log('Piezas usadas, restauración, subasta, importar/exportar, swap, marcas y reintento OK')
} finally {
  await browser.close()
}
