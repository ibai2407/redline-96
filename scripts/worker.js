// Cada cliente conserva su versión hasta cerrar todas las ventanas de la demo.
const scope = self.registration.scope
const prefix = 'redline96-' + new URL(scope).pathname + '-'
const version = prefix + '__DIGEST__'
const files = __FILES__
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
