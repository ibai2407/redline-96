import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'vite'

const server = await createServer({configFile:false, server:{middlewareMode:true,hmr:false},
  appType:'custom', optimizeDeps:{noDiscovery:true}})
const {Room}=await server.ssrLoadModule('/src/network.ts')
await server.close()

test('Inicio lento, respuesta 502 y reconexión respetan el código y el plazo', t=>{
  t.mock.timers.enable({apis:['Date','setTimeout','setInterval'],now:5000})
  const tick=ms=>t.mock.timers.tick(ms)
  globalThis.window=Object.assign(new EventTarget(),{setTimeout,setInterval})
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:true}})
  const sockets=[]
  globalThis.WebSocket=class {
    constructor(){sockets.push(this)}
    close(){this.closed=true}
    send(frame){this.data=JSON.parse(frame)}
  }
  const join=()=>new Room(true,'ABCDEFGHJK',()=>{},()=>{})
  const room=join()
  sockets[0].onerror() // browser hides the HTTP error code of failed upgrades
  assert.equal(room.state,'retry')
  tick(1000)
  assert.equal(sockets.length,2)
  sockets[1].onopen()
  // An upgrade succeeds but no admission message arrives.
  tick(20000)
  assert.ok(sockets[1].closed)
  tick(2000)
  sockets[2].onopen()
  assert.deepEqual(sockets[1].data,sockets[2].data)
  sockets[2].onmessage({data:'{"type":"waiting"}'})
  tick(30000)
  assert.equal(room.state,'waiting')
  room.close()
  const fresh=join()
  for(let i=0;i<101;i++)tick(1000)
  assert.equal(fresh.state,'error')
  const count=sockets.length
  tick(60000)
  assert.equal(sockets.length,count)
  const cancelled=join()
  sockets.at(-1).onerror()
  cancelled.close()
  tick(60000)
  assert.equal(sockets.length,count+1)
})
