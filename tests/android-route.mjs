import assert from 'node:assert/strict'
import { resolve, sep } from 'node:path'

export const nativeOrigin = 'https://redline96.localhost/'

// Serve only the APK's web assets. Network tests still use the real WebSocket relay.
export async function openAndroidBundle(page) {
  const dist = resolve('dist')
  await page.route(nativeOrigin + '**', async (route) => {
    const file = resolve(dist, new URL(route.request().url()).pathname.slice(1) || 'index.html')
    if (!file.startsWith(dist + sep)) return route.abort()
    await route.fulfill({ path: file })
  })
  await page.goto(nativeOrigin)
  await page.locator('.pit-nav').waitFor()
  assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0)
}
