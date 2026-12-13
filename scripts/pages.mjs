// The repository serves Pages from the root of main. Only copy the generated
// entry point, assets and the exact list of public files used by the build.
import { cpSync, readdirSync, existsSync, rmSync } from 'node:fs'
if (!existsSync('dist/index.html')) throw Error('Falta la compilación en dist')
const generated = readdirSync('dist/assets')
if (existsSync('assets')) {
  for (const file of readdirSync('assets')) {
    if (/^(play|engine3d|three|peerjs|network|bundler)-[\w-]+\.(js|css)$/.test(file) && !generated.includes(file)) rmSync('assets/' + file)
  }
}
for (const name of ['assets', 'sw.js', 'index.html', ...readdirSync('public')]) {
  cpSync('dist/' + name, name, { recursive: true })
}
