// In-memory, private two-player rooms; no accounts or persistent game data.
export class RoomHub {
  rooms = new Map()
  clients = new Map()
  constructor({maxRooms=200, maxClients=500, idleMs=7200000, now=Date.now}={}) {
    this.maxRooms=maxRooms; this.maxClients=maxClients; this.idleMs=idleMs; this.now=now
  }
  send(socket,message) {
    if(socket?.readyState!==1) return false
    if(socket.bufferedAmount>262144){socket.close(1013,'Slow connection');return false}
    try{socket.send(JSON.stringify(message));return true}catch{return false}
  }
  error(socket,message) { this.send(socket,{type:'error',message});socket.close(1008,'Room rejected') }
  attach(socket) {
    if(this.clients.size>=this.maxClients){this.error(socket,'Servidor ocupado. Inténtalo más tarde.');return false}
    this.clients.set(socket,{code:null,role:null,started:this.now(),window:this.now(),count:0,bytes:0})
    return true
  }
  receive(socket,raw) {
    const client=this.clients.get(socket)
    if(!client)return
    if(typeof raw!=='string'||raw.length>16384){this.error(socket,'Mensaje demasiado grande.');return}
    const now=this.now()
    if(now-client.window>=1000){client.window=now;client.count=0;client.bytes=0}
    if(++client.count>180||(client.bytes+=raw.length)>262144){this.error(socket,'Demasiados mensajes.');return}
    let packet
    try{packet=JSON.parse(raw)}catch{this.error(socket,'Mensaje inválido.');return}
    if(!client.code){
      if(!packet||packet.type!=='join'||!['host','guest'].includes(packet.role)||typeof packet.code!=='string'||!/^[A-HJ-NP-Z2-9]{10}$/.test(packet.code)){
        this.error(socket,'Invitación inválida.');return
      }
      const code=packet.code
      if(packet.role==='host'){
        if(this.rooms.has(code)){this.error(socket,'Código ocupado. Crea una sala nueva.');return}
        if(this.rooms.size>=this.maxRooms){this.error(socket,'No quedan salas libres.');return}
        this.rooms.set(code,{host:socket,guest:null,activeAt:now})
        Object.assign(client,{code,role:'host'})
        this.send(socket,{type:'waiting'})
      }else{
        const room=this.rooms.get(code)
        if(!room||room.host.readyState!==1){this.error(socket,'Sala no encontrada. El anfitrión debe mantenerla abierta.');return}
        if(room.guest){this.error(socket,'La sala está ocupada.');return}
        room.guest=socket;room.activeAt=now;Object.assign(client,{code,role:'guest'})
        // Both peers see paired before any forwarded game data arrives.
        this.send(socket,{type:'paired'});this.send(room.host,{type:'paired'})
      }
      return
    }
    const room=this.rooms.get(client.code)
    if(!room||room[client.role]!==socket)return
    if(!Array.isArray(packet)||packet.length<2||packet.length>10||!['ping','pong','setup','ready','begin','frames','finish','bye'].includes(packet[0]))return
    if(packet[0]==='bye'){socket.close(1000,'Left room');return}
    room.activeAt=now
    const other=client.role==='host'?room.guest:room.host
    if(other)this.send(other,packet)
  }
  detach(socket) {
    const client=this.clients.get(socket);this.clients.delete(socket)
    if(!client?.code)return
    const room=this.rooms.get(client.code)
    if(!room||room[client.role]!==socket)return
    if(client.role==='host'){
      this.rooms.delete(client.code)
      if(room.guest){this.send(room.guest,{type:'error',message:'El anfitrión ha cerrado la sala.'});room.guest.close(1000,'Host left')}
    }else{
      room.guest=null
      this.send(room.host,{type:'waiting',message:'El rival salió. Comparte el mismo código para volver a entrar.'})
    }
  }
  sweep() {
    const t=this.now()
    for(const [socket,client] of this.clients)if(!client.code&&t-client.started>15000)socket.close(1008,'Join timeout')
    for(const [code,room] of this.rooms)if(!room.guest&&t-(room.activeAt||0)>this.idleMs){
      this.send(room.host,{type:'error',message:'Sala cerrada por inactividad.'})
      room.host.close(1000,'Idle room')
      this.rooms.delete(code)
    }
  }
}
