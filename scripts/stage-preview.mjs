// Copia solo la versión construida y verificada. Nunca escribe en la raíz.
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import assert from 'node:assert/strict'
const [source, target, revision, sourceRef] = process.argv.slice(2)
if(!source||!target||!revision)throw Error('Indica la compilación, el árbol de main y la revisión de la beta')
const git=(...args)=>execFileSync('git',args,{cwd:target,encoding:'utf8'}).trim()
assert.equal(resolve(git('rev-parse','--show-toplevel')),resolve(target))
assert.equal(git('status','--porcelain'),'','El árbol de publicación debe estar limpio')
const dest=join(target,'preview')
assert(existsSync(join(dest,'index.html')))
assert.notEqual(resolve(dest),resolve(source))
const localStage=revision==='local'
const sha=localStage?git('rev-parse','--verify',(sourceRef||'HEAD')+'^{commit}'):git('rev-parse','--verify',revision+'^{commit}')
assert.equal(sha,git('rev-parse','origin/preview-urdibai'))
if(localStage){
 assert.equal(git('branch','--show-current'),'preview-urdibai')
 assert.equal(git('rev-parse','HEAD'),sha)
}else{
 assert.equal(git('rev-parse','HEAD'),git('rev-parse','origin/main'))
 assert.equal(resolve(source),resolve('preview'))
}
const worker=readFileSync(join(source,'sw.js'),'utf8')
const manifest=JSON.parse(worker.match(/^const files = (.*)$/m)[1])
const bundle=readFileSync(join(source,'index.html'),'utf8').match(/<script\b[^>]*\btype=["']module["'][^>]*\bsrc=["']\.\/([^"']+)["']/i)?.[1]
assert(bundle&&manifest.some(([name])=>name===bundle),'Entrada HTML ausente del paquete')
const text=readFileSync(join(source,bundle),'utf8')
assert(text.includes('redline96.preview.urdibai.1')&&!text.includes('redline96.urdibai.1')&&!text.includes('redline96.gemini.urdibai.1'))
assert(text.includes('wss://redline96-online.onrender.com/ws'))
const paths=new Set(['sw.js','.nojekyll','demo-anterior.html',...readdirSync(join(source,'licenses')).map(n=>'licenses/'+n)])
for(const [path,digest] of manifest){
 assert(/^[a-zA-Z0-9._/-]+$/.test(path)&&!path.includes('..')&&!path.startsWith('/'))
 assert.equal(createHash('sha256').update(readFileSync(join(source,path))).digest('hex'),digest,path)
 paths.add(path)
}
if(!localStage){
 for(const file of paths){
  const data=readFileSync(join(source,file))
  const hash=execFileSync('git',['hash-object','--stdin'],{input:data,encoding:'utf8'}).trim()
  assert.equal(hash,git('rev-parse',sha+':preview/'+file),'Diferencia entre compilación y GitHub en '+file)
 }
}
for(const file of paths){
 const name=join(dest,file)
 mkdirSync(dirname(name),{recursive:true})
 writeFileSync(name,readFileSync(join(source,file)))
}
for(const file of readdirSync(join(dest,'assets'))){
 if(/^(play|engine3d|bundler)-[\w-]+\.(js|css)$/.test(file)&&!paths.has('assets/'+file))rmSync(join(dest,'assets',file))
}
const release=localStage ? {channel:'preview-urdibai',release:bundle,sourceCommit:sha} : {...JSON.parse(readFileSync(join(source,'deployment-info.json'),'utf8')),buildCommit:sha}
writeFileSync(join(dest,'deployment-info.json'),JSON.stringify(release,null,2)+'\n')
console.log('Verificados',paths.size,'archivos del paquete',bundle)
