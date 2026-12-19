// Local format checks only. This script never signs in or uploads a release.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const locale = 'fastlane/metadata/android/es-ES'
const art = join(locale, 'images')
const gallery = join(art, 'phoneScreenshots')
for (const [file, limit] of Object.entries({title:30, short_description:80, full_description:4000})) {
  const value = readFileSync(join(locale,file+'.txt'),'utf8').trim()
  assert(value && value.length <= limit, file + ' supera el máximo o está vacío')
}
function png(file) {
  const bytes = readFileSync(file)
  assert.equal(bytes.subarray(0,8).toString('hex'), '89504e470d0a1a0a', file)
  assert.equal(bytes.toString('ascii',12,16),'IHDR',file)
  assert.equal(bytes[24],8,file)
  const width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20)
  return [width,height,bytes[25]]
}
assert.deepEqual(png(join(art,'icon.png')), [512,512,6])
assert.deepEqual(png(join(art,'featureGraphic.png')), [1024,500,2])
const shots = readdirSync(gallery).filter(f => f.endsWith('.png')).sort()
assert(shots.length >= 2 && shots.length <= 8, 'Se necesitan de 2 a 8 capturas de teléfono')
for (const file of shots) {
  const [width,height,type] = png(join(gallery,file))
  assert(width >= 320 && width <= 3840 && height >= 320 && height <= 3840, file)
  assert(width >= height && width <= height * 2 && type === 2, file)
}
console.log('Ficha española, icono, gráfico y '+shots.length+' capturas de teléfono comprobados')
