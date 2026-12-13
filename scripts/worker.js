// Generated for this release. Stay on the old version until all its clients close.
const scope = self.registration.scope
const prefix = 'redline96-' + new URL(scope).pathname + '-'
const version = prefix + '__DIGEST__'
const files = __FILES__
const index = new URL('index.html', scope).href
const urls = new Set(files.map(([path])=>new URL(path, scope).href))
const hex = data => Array.from(new Uint8Array(data),n=>n.toString(16).padStart(2,'0')).join('')

self.addEventListener('install', event => event.waitUntil((async()=>{
 const cache = await caches.open(version)
 const queue = files.slice()
 // Avoid caching a mixture of two releases during a CDN rollout.
 async function installAsset(){
   while(queue.length){
     const [path,hash]=queue.pop()
     const url=new URL(path,scope).href
     const existing=await caches.match(url,{cacheName:version})
     if(existing)continue
     const response=await fetch(url,{cache:'reload',redirect:'error'})
     if(!response.ok||hex(await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer()))!==hash)throw Error('Paquete incompleto · '+path)
     await cache.put(url,response)
   }
 }
 await Promise.all([installAsset(),installAsset(),installAsset(),installAsset()])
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
 event.respondWith(caches.match(key,{cacheName:version}).then(hit=>hit||fetch(req)))
})
self.addEventListener('message',event=>{
 if(event.data==='check')event.waitUntil(caches.open(version).then(async cache=>{
   const keys=new Set((await cache.keys()).map(r=>r.url))
   event.ports[0]?.postMessage({ok:[...urls].every(url=>keys.has(url)),version:version.slice(-8)})
 }))
})
