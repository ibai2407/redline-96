import { strict as assert } from 'node:assert'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { posix } from 'node:path'

const files = readdirSync('dist', { recursive: true }).map(name => name.replaceAll('\\', '/'))
const modules = files.filter(name => name.endsWith('.js'))
const content = path => readFileSync('dist/' + path, 'utf8')
for (const name of ['index.html', 'garage.png', 'faces.png', 'favicon.png'])
  assert(files.includes(name), name)
assert(!existsSync('dist/sw.js'), 'La aplicación no necesita worker')
assert(modules.some(name => name.includes('/engine3d-')), 'Falta el visor 3D')
const code = modules.map(content).join('\n')
for (const key of ['redline96.android.urdibai.1','redline96.android.duels.v1','r96.android.dyno.','wss://redline96-online.onrender.com/ws'])
  assert(code.includes(key), key)
for (const forbidden of ['redline96.urdibai.1','redline96.preview.','redline96.gemini.','./sw.js'])
  assert(!code.includes(forbidden), forbidden)
for (const name of modules) {
  for (const match of content(name).matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)[`"'](\.\.?\/[^"'`\s]+\.js)[`"']/g)) {
    const target = posix.normalize(posix.join(posix.dirname(name), match[1]))
    assert(files.includes(target), name + ' → ' + target)
  }
}
console.log('Android · paquete local, visor 3D, claves independientes y URL del relay comprobados')
