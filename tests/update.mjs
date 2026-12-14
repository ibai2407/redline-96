// Reproduce a partial rollout under a Pages-style path in an isolated profile.
import { createServer } from 'node:http'
import { readFileSync, existsSync } from 'node:fs'
import { extname } from 'node:path'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const types = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
  '.json': 'application/json',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}
let deploy = 1,
  sceneDownloads = 0
const server = createServer((req, res) => {
  const file = req.url.slice('/redline-96/'.length) || 'index.html'
  if (!req.url.startsWith('/redline-96/') || file.includes('..') || !existsSync('dist/' + file)) {
    res.writeHead(404).end()
    return
  }
  let buf = readFileSync('dist/' + file)
  if (file === 'sw.js')
    buf = buf.toString().replace("const version = prefix + '", "const version = prefix + '" + deploy + '-')
  if (file === 'garage.png') sceneDownloads++
  if (deploy === 2 && file === 'sw.js')
    buf = buf.replace(/"icon-512.png","[0-9a-f]{64}"/, '"icon-512.png","' + '0'.repeat(64) + '"')
  res.setHeader('content-type', types[extname(file)] || 'application/octet-stream')
  res.setHeader('cache-control', 'no-store')
  res.end(buf)
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const url = 'http://127.0.0.1:' + server.address().port + '/redline-96/'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
const ctx = await browser.newContext()
try {
  const page = await ctx.newPage()
  await page.goto(url)
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await page.getByText('Taller', { exact: true }).click()
  await page
    .getByRole('button', { name: /Instalar ·/ })
    .first()
    .click()
  const key = 'redline96.urdibai.1',
    saved = await page.evaluate((k) => localStorage[k], key)
  assert.equal(JSON.parse(saved).owned[0].parts.intake, 1)
  // Remove a lazy asset and explicitly repair the package from the installation menu.
  await page.evaluate(async () => {
    const c = await caches.open((await caches.keys())[0])
    for (const req of await c.keys()) if (req.url.includes('engine3d-')) await c.delete(req)
  })
  await page.getByRole('button', { name: 'Ajustes', exact: true }).first().click()
  await page.getByRole('button', { name: /Instalar y jugar/ }).click()
  await page.locator('#package').filter({ hasText: 'Faltan archivos' }).waitFor()
  await page.getByRole('button', { name: 'Comprobar' }).click()
  await page.locator('#package.green').waitFor()
  const loads = sceneDownloads
  const upgrade = () =>
    page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready
      return new Promise((resolve, reject) => {
        reg.onupdatefound = () => {
          const worker = reg.installing
          worker.onstatechange = () => {
            if (['installed', 'redundant'].includes(worker.state)) resolve(worker.state)
          }
        }
        reg.update().catch(reject)
        setTimeout(() => reject(Error('Tiempo agotado al actualizar')), 18000)
      })
    })
  deploy = 2
  assert.equal(await upgrade(), 'redundant')
  assert((await page.reload()).fromServiceWorker())
  assert.equal(await page.evaluate((k) => localStorage[k], key), saved)
  deploy = 3
  assert.equal(await upgrade(), 'installed')
  await page.close()
  const next = await ctx.newPage()
  await next.goto(url)
  await next.locator('nav').waitFor()
  await next.waitForFunction(async () => {
    const keys = await caches.keys()
    return keys.length === 1 && keys[0].includes('-3-')
  })
  assert.equal(sceneDownloads, loads, 'Un fondo sin cambios no requiere volver a descargarse')
  await ctx.setOffline(true)
  assert((await next.reload()).fromServiceWorker())
  await next.locator('nav').waitFor()
  assert.equal(await next.evaluate((k) => localStorage[k], key), saved)
  console.log(
    'Subruta, actualización dañada rechazada, versión anterior activa, actualización limpia y partida offline intacta OK',
  )
} finally {
  await browser.close()
  server.close()
}
