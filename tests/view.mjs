import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
const b = await chromium.launch({
  executablePath: process.env.CHROME || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  args: ['--no-sandbox'],
})
const p = await b.newPage({ viewport: { width: 1366, height: 768 } })
p.on('pageerror', console.error)
p.on('console', (e) => {
  if (e.type() === 'error') console.log(e.text())
})
await p.goto(process.env.URL || 'http://localhost:3000/')
await p.waitForTimeout(900)
async function shot(name) {
  await p.waitForTimeout(500)
  await p.screenshot({ path: '/tmp/' + name + '.png' })
}
await shot('garage')
console.log((await p.locator('body').innerText()).slice(0, 250))
for (const x of ['Garaje', 'Estética', 'Taller', 'Correr', 'Historia', 'Banco', 'Conducir']) {
  await p.getByText(x, { exact: false }).first().click({ timeout: 2000 })
  await shot('v' + x)
  await p.keyboard.press('Escape')
}
await p.setViewportSize({ width: 390, height: 844 })
await shot('mob')
await b.close()
