import test from 'node:test'
import assert from 'node:assert/strict'
import {RoomHub} from './hub.mjs'
class Socket {
  readyState=1;bufferedAmount=0;messages=[]
  send(raw){this.messages.push(JSON.parse(raw))}
  close(){this.readyState=3}
}
test('private rooms pair, forward, reject third player, allow rejoin and close',()=>{
  const hub=new RoomHub(),host=new Socket(),guest=new Socket(),other=new Socket(),missing=new Socket(),code='ABCDEFGHJK'
  for(const socket of [host,guest,other,missing])hub.attach(socket)
  const join=(socket,role,room=code)=>hub.receive(socket,JSON.stringify({type:'join',role,code:room}))
  join(host,'host');assert.equal(host.messages.at(-1).type,'waiting')
  join(guest,'guest');assert.equal(host.messages.at(-1).type,'paired');assert.equal(guest.messages.at(-1).type,'paired')
  hub.receive(host,JSON.stringify(['setup',{id:'compact'},{distance:0},code]))
  assert.equal(guest.messages.at(-1)[0],'setup')
  join(other,'guest');assert.equal(other.messages.at(-1).type,'error')
  join(missing,'guest','ABCDEFGHJM');assert.equal(missing.messages.at(-1).type,'error')
  hub.detach(guest);assert.equal(host.messages.at(-1).type,'waiting')
  const guest2=new Socket();hub.attach(guest2);join(guest2,'guest')
  hub.receive(guest2,JSON.stringify(['ready',true,code]));assert.equal(host.messages.at(-1)[0],'ready')
  hub.detach(host);assert.equal(guest2.readyState,3);assert.equal(hub.rooms.size,0)
})

test('hub enforces handshake timeout, packet length and idle waiting room eviction',()=>{
  let clock=1000
  const hub=new RoomHub({idleMs:60000,now:()=>clock})
  const idleJoin=new Socket(),idleHost=new Socket()
  hub.attach(idleJoin);hub.attach(idleHost)
  clock=20000;hub.sweep()
  assert.equal(idleJoin.readyState,3)
  hub.receive(idleHost,JSON.stringify({type:'join',role:'host',code:'ZZZZZZZZZZ'}))
  assert.equal(hub.rooms.size,1)
  hub.receive(idleHost,JSON.stringify(['setup']))
  clock=90000;hub.sweep()
  assert.equal(idleHost.readyState,3)
  assert.equal(hub.rooms.size,0)
})
