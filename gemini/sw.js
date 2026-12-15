// Cada cliente conserva su versión hasta cerrar todas las ventanas de la demo.
const scope = self.registration.scope
const prefix = 'redline96-' + new URL(scope).pathname + '-'
const version = prefix + '9b54c9cb950b861c'
const files = [["apple-touch-icon.png","1ae2241eb75811d6bc90ef4d21774d1f29faf8190ccbab8070b850c24a794f7d"],["assets/barlow-condensed-latin-700-italic-B90Hg2GM.woff","9a2aa1261004d9488f69297c02ceeff66ef61c4b403906d70d94571579ab64dc"],["assets/barlow-condensed-latin-700-italic-DjyOzRJ7.woff2","3e91132781a58039c31d419b741d75de86107897428f95680323ff5ce279fee6"],["assets/barlow-condensed-latin-700-normal-Dmwat-ge.woff","bd414ee6698edb13ec58b3084b68c1804eeb55acb6b65f628822320dcd1e5431"],["assets/barlow-condensed-latin-700-normal-v1xN8_Wq.woff2","3787a5a419171630e6890cfa47c4da067474d005cd0ff8dc11ec090fdc3ee2b8"],["assets/barlow-condensed-latin-800-italic-B5BpsPSY.woff","124cac4bf3b1339d9ac380a8b712f8ff9dd820d90f309b2ae11023a4730be200"],["assets/barlow-condensed-latin-800-italic-Cnej2eWp.woff2","59b48100622b2dea5b10bbf9e98d02eecf20ea8ae000821877f2d470ec16ee55"],["assets/barlow-condensed-latin-800-normal-BKzMuPgK.woff2","2515494e8cc2ca07c86ea78766cfa104b796aa6ed5d66821c01d51dbb0b52bce"],["assets/barlow-condensed-latin-800-normal-e9GbPXiK.woff","8ac1acb3ce8849a2fb0160f778099fc48a440d4f50b6121cd66e628816c2fb2b"],["assets/chakra-petch-latin-700-normal-CnDBPjkL.woff2","ce5095dc1cb200aaa939e38067a0677018d10e9f26ec38cdcf1557ac524fc775"],["assets/chakra-petch-latin-700-normal-D1s_c2du.woff","ebff5565a21091177d1a15326e959db4e51b324851d4ba13ee45398d06d9116f"],["assets/engine3d-JPAKurVI.js","535b31202d5da6abc38fbef2fb6b096aaaff925efc3e639e35d750c248f3fb03"],["assets/play-Bv9njJnM.css","b5030e5790ad7320e1713d2f4fb9296a33a46167504bb8e2822679d03c58cfb4"],["assets/play-Gemini-c3d6951cff.js","c3d6951cff279e20975828677d9622956de2fa50adcbe06bfc5ecf9b45468c60"],["assets/play-DEqUK0hZ.js","9b54c9cb950b861c971e58d313dfb0609cae29f609c726880520517775126bed"],["assets/russo-one-latin-400-normal-BfOuQF9V.woff2","8a6b754cd3bc5ad2bf0d0308bbd9c1b7f6b4ecdd915982ffedf50ed18fed4a46"],["assets/russo-one-latin-400-normal-CosRecV9.woff","e71371cdf766e09640a98917550c8b1517236ea897ac6b0fbbf5d30886344100"],["assets/silkscreen-latin-400-normal-CtPo2yA5.woff2","e6c72ea4702249202bcdd79d3343057e4e25ef1f04e3fcffd8602ab53b40b4cc"],["assets/silkscreen-latin-400-normal-D0DfPJut.woff","45ba6922f8e99d559d77229f7d93d17314e0d582bfd4ce36c4b6858d421bbdde"],["faces.png","493acce1bbc967e2a28f7b0549f6cf4c09dfe8dd800a083cc1062eb308d39d9d"],["favicon.png","302a93ce58900463a98df15b7ba87c26511c75fe3a39039773c039d57d26b41f"],["garage.png","b549a700dc6b20a6541a5750fe44cf906f5982dd697d103147c88edf491890fe"],["icon-192.png","a680af07c2f618dee2561e6c6cf5ef00d9fd5a3ff399e03747879b397a3ea072"],["icon-512.png","6781d1129d30d07fff75ee964463e3ac95ad4c90bd6740284d866c2d2ea37b9d"],["index.html","d4520907a714fe75419a6264e85800aa73355d67572ea41c44a2d6e7fe9fc39d"],["manifest.json","2536d4be0e0461fa9b75a5d65346f453cf20e0be3335664dd7d7e7e9a567a486"]]
const index = new URL('index.html', scope).href
const urls = new Map(files.map(([path, hash]) => [new URL(path, scope).href, hash]))
const hex = data => Array.from(new Uint8Array(data),n=>n.toString(16).padStart(2,'0')).join('')

async function matches(response,hash){
  return response?.ok && hex(await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer()))===hash
}
async function download(cache,url,hash){
  const res=await fetch(url,{cache:'reload',redirect:'error'})
  if(!await matches(res,hash))throw Error('Paquete incompleto · '+url)
  await cache.put(url,res.clone())
  return res
}
let job
async function restore(){
 const cache=await caches.open(version)
 const previous=(await caches.keys()).filter(k=>k!==version&&k.startsWith(prefix)).reverse()
 const queue=[...urls]
 // Verificar también los ficheros reutilizados antes de activar la nueva versión.
 async function worker(){
  while(queue.length){
   const [url,hash]=queue.pop()
   if(await matches(await cache.match(url),hash))continue
   let reused=false
   for(const name of previous){
    const old=await caches.match(url,{cacheName:name})
    if(await matches(old,hash)){await cache.put(url,old);reused=true;break}
   }
   if(!reused)await download(cache,url,hash)
  }
 }
 const outcomes=await Promise.allSettled([worker(),worker(),worker()])
 const failure=outcomes.find(r=>r.status==='rejected')
 if(failure)throw failure.reason
}
function prepare(){
 return job??=(restore().finally(()=>{job=undefined}))
}
self.addEventListener('install', event => event.waitUntil((async()=>{
 const existed=await caches.has(version)
 try{await prepare()}catch(err){if(!existed)await caches.delete(version).catch(()=>{});throw err}
})()))
self.addEventListener('activate', event => event.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(scope)||req.headers.has('range'))return
 let key=req.url
 if(req.mode==='navigate'){
   const path=req.url.split('?')[0]
   if(path===scope||path===index)key=index
 }
 if(!urls.has(key))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  const hit=await cache.match(key)
  if(hit)return hit
  try{return await download(cache,key,urls.get(key))}catch{return fetch(req)}
 })())
})
self.addEventListener('message',event=>{
 if(!['check','repair'].includes(event.data))return
 event.waitUntil((async()=>{
  let ok=false
  try{
   if(event.data==='repair')await prepare()
   const cache=await caches.open(version)
   ok=true
   for(const [url,hash] of urls){
    if(!await matches(await cache.match(url),hash)){ok=false;break}
   }
  }catch{}
  event.ports[0]?.postMessage({ok,version:version.slice(-8)})
 })())
})
