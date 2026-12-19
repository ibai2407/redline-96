import { chromium, webkit } from 'playwright'
import { existsSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'

const kind = process.argv[2] || 'chromium'
const browser = await { chromium, webkit }[kind].launch({
  executablePath: process.env.BROWSER_PATH ||
    (kind === 'chromium' ? process.env.CHROME || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined) : undefined),
})
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, hasTouch: true })
const errors = []
page.on('pageerror', (err) => errors.push(err.message))
page.on('console', (e) => {
  if (e.type() === 'error') errors.push(e.text())
})
page.setDefaultTimeout(10000)
mkdirSync('screenshots', { recursive: true })
const shot = async (label) => {
  await page.waitForTimeout(420)
  await page.screenshot({ path: 'screenshots/view-' + kind + '-' + label + '.png' })
}
const tap = (name) => page.getByRole('button', { name, exact: true }).first().tap()
const checkTouchTargets = async () => {
  const small = await page.locator('.bar button,.hatches button,.pit-nav button').evaluateAll((buttons) =>
    buttons.filter((button) => {
      const { width, height } = button.getBoundingClientRect()
      return Math.min(width, height) < 31.9 // 32 CSS pixels with subpixel rounding
    }).map((button) => button.getAttribute('aria-label') || button.textContent),
  )
  assert.deepEqual(small, [], 'Los controles de navegación deben admitir un toque de al menos 32 px')
}
const back = () => page.keyboard.press('Escape')
const home = () => page.locator('nav.pit-nav').waitFor()
// Exercise the game's real gamepad polling loop, with a release between frames.
const pad = (index) => page.evaluate(async (index) => {
  const buttons = Array.from({ length: 16 }, () => ({ pressed: false }))
  const frame = () => new Promise(requestAnimationFrame)
  Object.defineProperty(navigator, 'getGamepads', {
    configurable: true,
    value: () => [{ buttons, axes: [0, 0] }],
  })
  try {
    buttons[index].pressed = true
    await frame()
    buttons[index].pressed = false
    await frame()
  } finally {
    Reflect.deleteProperty(navigator, 'getGamepads')
  }
}, index)
const modes = [
  'Historia', 'Carrera rápida', 'Drag Racing', 'Mundo abierto', 'Drift',
  'Circuito', 'Contrarreloj', 'Campeonatos', 'Multijugador', 'Entrenamiento',
]
try {
  await page.goto(process.env.URL || 'http://localhost:3000/')
  await home()
  await shot('inicio')
  const play = page.getByRole('button', { name: 'Jugar', exact: true })
  const limit = await page.getByRole('button').count()
  for (let n = 0; n < limit && !await play.evaluate((b) => b === document.activeElement); n++) {
    await pad(15) // D-pad right
  }
  assert(await play.evaluate((b) => b === document.activeElement))
  await pad(0) // Confirm
  await page.locator('.drive-grid').waitFor()
  await pad(1) // Back
  await home()
  for (const section of ['Garaje', 'Concesionario', 'Estética', 'Taller', 'Perfil', 'Ajustes']) {
    await tap(section)
    await shot(section)
    if (section === 'Taller') {
      await tap('Banco de potencia')
      await page.locator('.pause').waitFor()
      await shot('banco')
    }
    await back()
    await home()
  }
  for (const [width, height] of [[568, 320], [667, 375], [844, 390], [960, 360], [390, 844], [1280, 720]]) {
    await page.setViewportSize({ width, height })
    await shot('inicio-' + width)
    if (width > height) await checkTouchTargets()
    await tap('Jugar')
    await shot('jugar-' + width)
    const grid = page.locator('.drive-grid')
    assert.equal(await grid.getByRole('button').count(), modes.length)
    const art = await grid.locator('canvas').evaluateAll((scenes) => new Set(scenes.map((c) => c.toDataURL())).size)
    assert.equal(art, modes.length, 'Cada modo debe tener una ilustración distinta')
    if (width > height) {
      await checkTouchTargets()
      const cropped = await grid.locator('canvas').evaluateAll((scenes) =>
        scenes.filter((canvas) => {
          const { width, height } = canvas.getBoundingClientRect()
          return !height || width + 1 < height * canvas.width / canvas.height
        }).map((canvas) => canvas.closest('button').getAttribute('aria-label')),
      )
      assert.deepEqual(cropped, [], 'La ilustración debe mostrar el coche completo en horizontal')
      const covered = await grid.getByRole('button').evaluateAll((buttons) =>
        buttons.filter((button) => {
          const { left, top, width, height } = button.getBoundingClientRect()
          return !button.contains(document.elementFromPoint(left + width / 2, top + height / 2))
        }).map((button) => button.getAttribute('aria-label')),
      )
      assert.deepEqual(covered, [], 'Las tarjetas deben ser accesibles en horizontal')
    }
    if (width === 844) {
      for (const mode of modes) {
        await tap(mode)
        await grid.waitFor({ state: 'hidden' })
        await shot(mode)
        await back()
        await grid.waitFor()
      }
      await tap('Mundo abierto')
      await tap('Conducir')
      await page.locator('.pause').waitFor()
      await shot('conducir')
      await back()
      await tap('Salir al garaje')
    } else await back()
    await home()
  }
  assert.deepEqual(errors, [])
  console.log(kind, 'Inicio, diez modos, navegación de vuelta y capturas en seis tamaños OK')
} catch (error) {
  await shot('error')
  console.error(errors, (await page.locator('#ui').innerText()).slice(0, 250))
  throw error
} finally {
  await browser.close()
}
