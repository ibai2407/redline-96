// Confirm a Pages rollout without running a game or opening a WebSocket room.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = new URL('../preview/', import.meta.url)
const local = name => readFileSync(new URL(name, root))
const info = JSON.parse(local('deployment-info.json'))
const base = 'https://ibai2407.github.io/redline-96/preview/'
const digest = data => createHash('sha256').update(data).digest('hex')
const remote = name => execFileSync('curl', [
  '--fail', '--silent', '--show-error', '--max-time', '20', '--retry', '2',
  base + name + '?verify=' + info.sourceCommit.slice(0,12),
], {maxBuffer: 8 * 1024 * 1024})
execFileSync(process.execPath,[fileURLToPath(new URL('verify-preview.mjs',import.meta.url)),fileURLToPath(root)],{stdio:'inherit'})
const live = JSON.parse(remote('deployment-info.json'))
for(const field of ['channel','sourceCommit','release']) assert.equal(live[field],info[field],field)
assert.deepEqual(remote('sw.js'),local('sw.js'),'El worker de Pages no coincide con el paquete')
const files = JSON.parse(local('sw.js').toString().match(/^const files = (.*)$/m)[1])
for(const [name,hash] of files) assert.equal(digest(remote(name)),hash,name)
console.log('Pages OK',live.buildCommit,files.length,'recursos y worker verificados')
