import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve, join, posix } from 'node:path'
const directory = resolve(process.argv[2] || 'preview')
const gitRef = process.argv[3] // Optional: --index or a commit/ref.
const read = name => gitRef ? execFileSync('git', ['show', `${gitRef === '--index' ? '' : gitRef}:preview/${name}`], { maxBuffer: 32 * 1024 * 1024 }) : readFileSync(join(directory, name))
const worker = read('sw.js').toString('utf8')
const match = worker.match(/^const files = (.*)$/m)
assert(match, 'Missing package manifest')
const entries = JSON.parse(match[1])
assert(entries.length > 0)
const paths = new Set()
for (const [name, expected] of entries) {
  assert(/^[a-zA-Z0-9._/-]+$/.test(name) && !name.includes('..') && !name.startsWith('/'), name)
  assert(!paths.has(name), 'Duplicate: ' + name)
  paths.add(name)
  assert.equal(createHash('sha256').update(read(name)).digest('hex'), expected, 'SHA-256 mismatch: ' + name)
}
const html = read('index.html').toString('utf8')
const bundle = html.match(/<script\b[^>]*\btype=["']module["'][^>]*\bsrc=["']\.\/([^"']+)["']/i)?.[1]
assert(paths.has(bundle), 'HTML entry missing from cache: ' + bundle)
// Relative ES module imports must resolve within the verified, offline package.
// This includes the lazy 3D module and its imports back into the entry bundle.
for (const name of paths) {
  if (!name.endsWith('.js')) continue
  const code = read(name).toString('utf8')
  for (const match of code.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)[`"'](\.\.?\/[^"'\x60\s]+\.js)[`"']/g)) {
    const target = posix.normalize(posix.join(posix.dirname(name), match[1]))
    assert(paths.has(target), 'Unresolved module: ' + name + ' -> ' + target)
  }
}
assert(bundle, 'Missing game bundle')
const code = read(bundle).toString('utf8')
assert(code.includes('redline96.gemini.urdibai.1') && !code.includes('redline96.urdibai.1') && !code.includes('redline96.preview.urdibai.1'), 'Save isolation missing')
assert(code.includes('wss://redline96-online.onrender.com/ws'), 'Unexpected relay endpoint')
console.log(`Verified ${paths.size} package resources, isolated saves and relay URL${gitRef ? ' (' + gitRef + ')' : ''}`)
