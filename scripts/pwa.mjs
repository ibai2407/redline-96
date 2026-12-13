import {createHash} from 'node:crypto'
import {readFileSync, writeFileSync, readdirSync} from 'node:fs'
const hash=data=>createHash('sha256').update(data).digest('hex')
const paths=readdirSync('dist',{recursive:true,withFileTypes:true})
 .filter(f=>f.isFile()&&!f.name.startsWith('.')&&f.name!=='demo-anterior.html'&&f.name!=='sw.js'&&!f.parentPath.includes('licenses'))
 .map(f=>(f.parentPath+'/'+f.name).replaceAll('\\','/').slice(5)).sort()
const files=JSON.stringify(paths.map(path=>[path,hash(readFileSync('dist/'+path))]))
const sw=readFileSync('scripts/worker.js','utf8')
writeFileSync('dist/sw.js',sw.replace('__DIGEST__',hash(files+sw).slice(0,16)).replace('__FILES__',files))
console.log('PWA ·',paths.length,'archivos del juego con SHA-256')
