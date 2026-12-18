// Verify the published byte-level PWA protocol without depending on a browser.
// This complements, not replaces, tests/pwa.mjs and tests/update.mjs.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { runInNewContext } from 'node:vm'
import { webcrypto } from 'node:crypto'

const dir = process.argv[2] || 'preview'
const scope = 'https://redline.example/preview/'
const worker = readFileSync(join(dir, 'sw.js'), 'utf8')
const files = JSON.parse(worker.match(/^const files = (.*)$/m)[1])
const data = new Map(files.map(([name]) => [new URL(name, scope).href, readFileSync(join(dir, name))]))
const stores = new Map()
// In-memory cache double uses immutable byte copies, like CacheStorage.
class MemoryResponse {
  constructor(body, status = 200) { this.bytes = Buffer.from(body); this.ok = status >= 200 && status < 300; this.status = status }
  clone() { return new MemoryResponse(this.bytes, this.status) }
  async arrayBuffer() { return Uint8Array.from(this.bytes).buffer }
  async text() { return this.bytes.toString('utf8') }
}
const clone = response => response?.clone()
const caches = {
  keys: async () => [...stores.keys()],
  has: async name => stores.has(name),
  delete: async name => stores.delete(name),
  open: async name => {
    if (!stores.has(name)) stores.set(name, new Map())
    const items = stores.get(name)
    return {
      match: async key => clone(items.get(key)),
      put: async (key, response) => { items.set(key, clone(response)) },
    }
  },
  match: async (key, { cacheName }) => clone(stores.get(cacheName)?.get(key)),
}
let offline = false
let downloads = 0
const fetch = async input => {
  if (offline) throw Error('Offline')
  const url = typeof input === 'string' ? input : input.url
  downloads++
  return data.has(url) ? new MemoryResponse(data.get(url)) : new MemoryResponse('', 404)
}
function instantiate(code) {
  const handlers = new Map()
  runInNewContext(code, {
    self: { registration: { scope }, clients: { claim: async () => {} }, addEventListener: (type, cb) => handlers.set(type, cb) },
    URL, crypto: webcrypto, caches, fetch,
  })
  async function event(type, fields = {}) {
    let task
    handlers.get(type)({ ...fields, waitUntil: p => { task = p }, respondWith: p => { task = p } })
    return await task
  }
  return {
    event,
    check: async type => {
      let answer
      await event('message', { data: type, ports: [{ postMessage: value => { answer = value } }] })
      return answer.ok
    },
  }
}
const active = instantiate(worker)
await active.event('install')
await active.event('activate')
assert.equal(stores.size, 1)
const activeKey = [...stores.keys()][0]
assert.equal(stores.get(activeKey).size, files.length)
assert.equal(await active.check('check'), true)
const manifest = new URL('manifest.json', scope).href
stores.get(activeKey).set(manifest, new MemoryResponse('corrupt'))
assert.equal(await active.check('check'), false)
assert.equal(await active.check('repair'), true)
const bad = instantiate(worker.replace(/const version = prefix \+ '[^']+'/, "const version = prefix + 'test-corrupt'").replace(/\["manifest\.json","[0-9a-f]{64}"\]/, '["manifest.json","' + '0'.repeat(64) + '"]'))
await assert.rejects(bad.event('install'), /Paquete incompleto/)
assert.equal(stores.size, 1, 'Corrupt install must not delete active cache or keep partial cache')
assert.equal(await active.check('check'), true)
const oldDownloads = downloads
const clean = instantiate(worker.replace(/const version = prefix \+ '[^']+'/, "const version = prefix + 'test-clean'"))
await clean.event('install')
assert.equal(downloads, oldDownloads, 'Unchanged verified files must be reused')
await clean.event('activate')
assert.equal(stores.size, 1)
offline = true
const response = await clean.event('fetch', { request: { url: scope, method: 'GET', mode: 'navigate', headers: new Headers() } })
assert.equal(response.ok, true)
assert.equal(await response.text(), data.get(new URL('index.html', scope).href).toString())
assert.equal(await clean.check('check'), true)
console.log(`PWA: ${files.length} files, corruption detection and repair, failed update rollback, clean update reuse and offline navigation OK`)
