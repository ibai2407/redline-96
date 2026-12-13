import type {DataConnection, Peer} from 'peerjs'

// PeerJS Cloud coordinates a WebRTC data channel. Only the two browsers run
// the game. Rooms have 50 random bits and never use a public player list.
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>alphabet[n&31]).join('')
const prefix='redline96-v3-'
export type Message=unknown[]
export class Room {
  private peer?:Peer
  private channel?:DataConnection
  private deadline=0
  private keepalive=0
  private closed=false
  private lastSeen=0
  private reconnectTimer=0
  private attempts=0
  private relay=false
  private generation=0
  private openingSetup=false
  rtt=-1
  state:'opening'|'waiting'|'dialling'|'connected'|'lost'|'error'='opening'
  problem=''
  constructor(public readonly host:boolean, public readonly code:string,private change:()=>void,private receive:(data:Message)=>void){
    this.timeout('No se pudo cargar el módulo de conexión. Comprueba tu conexión.')
    void this.open().catch(()=>this.fail('No se pudo cargar la conexión.'))
  }
  private async open(){
    if(!('RTCPeerConnection' in window))return this.fail('Este navegador no permite WebRTC.')
    const generation=++this.generation
    const {Peer}=await import('peerjs')
    if(this.closed||generation!==this.generation)return
    const peer=this.peer=new Peer(prefix+(this.host?this.code:token()),{secure:true,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478','turn:eu-0.turn.peerjs.com:3478?transport=tcp','turn:us-0.turn.peerjs.com:3478?transport=tcp'],username:'peerjs',credential:'peerjsp'}],iceTransportPolicy:this.relay?'relay':'all'}})
    this.timeout('El servidor de salas no responde.')
    peer.on('open',()=>{
      if(this.closed||this.peer!==peer||this.channel)return
      clearTimeout(this.deadline)
      if(this.host){
        this.state='waiting'
        this.change()
      }else this.connect()
    })
    peer.on('connection',dc=>{
      if(!this.host||this.closed||this.peer!==peer||this.channel?.open){dc.close();return}
      const stale=this.channel;this.channel=undefined;stale?.close()
      this.attach(dc)
    })
    peer.on('disconnected',()=>{
      if(this.closed||this.peer!==peer||peer.destroyed)return
      this.reconnectTimer=window.setTimeout(()=>{if(!this.closed&&this.peer===peer&&!peer.destroyed&&peer.disconnected)peer.reconnect()},1500)
    })
    peer.on('error',e=>{
      if(this.closed||this.peer!==peer||this.channel?.open)return
      if(e.type==='peer-unavailable')this.retry('La sala no está abierta. Comprueba el código y que el anfitrión sigue en ella.')
      else if(e.type==='unavailable-id')this.fail('El código está ocupado. Crea otra sala.')
      else if(e.type==='network'||e.type==='server-error'||e.type==='socket-error'||e.type==='socket-closed')this.fail('No se pudo conectar al servidor de salas ('+e.type+'). Prueba con otra red.')
      else if(e.type==='webrtc'&&this.host){console.warn('Negociación de sala:',e.type)}
      else if(this.channel||(!this.host&&peer.open))this.retry('No se pudo establecer el enlace WebRTC ('+e.type+').')
      else this.fail('No se pudo establecer el enlace WebRTC ('+e.type+').')
    })
  }
  private timeout(text:string,delay=30000,callback=()=>this.fail(text)){
    clearTimeout(this.deadline)
    this.deadline=window.setTimeout(callback,delay)
  }
  private retry(reason:string){
    if(this.closed)return
    const conn=this.channel
    this.channel=undefined;conn?.close()
    clearTimeout(this.deadline);clearInterval(this.keepalive);clearTimeout(this.reconnectTimer)
    if(this.host){this.state='waiting';this.problem=reason;this.change();return}
    if(this.attempts>=2){this.fail(reason+' · No se pudo establecer una ruta directa ni retransmitida.');return}
    this.attempts++
    this.relay=this.attempts===2
    const old=this.peer;this.peer=undefined;old?.destroy()
    this.state='dialling';this.problem=this.relay?'Probando retransmisión TURN…':'Reintentando conexión directa…';this.change()
    this.reconnectTimer=window.setTimeout(()=>{if(!this.closed)void this.open().catch(()=>this.fail('No se pudo reabrir la conexión.'))},1000)
  }
  private connect(){
    if(!this.peer||this.closed||this.channel)return
    this.state='dialling';this.change()
    const conn=this.peer.connect(prefix+this.code,{reliable:true,serialization:'json'})
    if(!conn){this.retry('No se pudo solicitar la sala');return}
    this.attach(conn)
  }
  private attach(conn:DataConnection){
    this.channel=conn
    this.timeout('No se abrió el canal de datos.',this.host?35000:this.relay?22000:12000,()=>this.retry('No se abrió el canal WebRTC'))
    conn.on('open',()=>{
      if(this.closed||this.channel!==conn)return
      clearTimeout(this.deadline);clearInterval(this.keepalive)
      this.rtt=-1;this.lastSeen=performance.now()
      this.openingSetup=true
      this.timeout('Tu rival no completó la conexión.',18000,()=>this.retry('No se recibió la configuración del rival'))
      this.problem='';this.state='connected';this.change()
      const ping=()=>{
        if(performance.now()-this.lastSeen>15000)this.disconnected(conn)
        else this.send(['ping',performance.now()])
      }
      this.keepalive=window.setInterval(ping,1600)
      ping()
    })
    conn.on('data',data=>{
      if(this.closed||conn!==this.channel||!Array.isArray(data)||data.length>10)return
      this.lastSeen=performance.now()
      if(data[0]==='ping'&&Number.isFinite(data[1]))this.send(['pong',data[1]])
      else if(data[0]==='pong'&&Number.isFinite(data[1]))this.rtt=Math.max(0,Math.round(performance.now()-data[1]))
      else if(data[0]==='bye')this.disconnected(conn,true)
      else{
         if(this.openingSetup&&data[0]==='setup'){this.openingSetup=false;this.attempts=0;clearTimeout(this.deadline)}
         this.receive(data)
      }
    })
    conn.on('error',()=>this.disconnected(conn))
    conn.on('close',()=>this.disconnected(conn))
  }
  private disconnected(conn:DataConnection,abandoned=false){
    if(conn!==this.channel||this.closed)return
    const wasOpen=this.state==='connected'
    if(!abandoned&&(!wasOpen||this.openingSetup)){this.retry('No se pudo negociar la conexión WebRTC');return}
    this.channel=undefined;conn.close()
    clearInterval(this.keepalive);clearTimeout(this.deadline)
    this.state='lost'
    this.problem=abandoned?'Tu rival salió de la sala.':'Enlace perdido. Se anuló la manga.'
    if(!this.host&&!abandoned&&wasOpen&&this.attempts++<2){
       this.problem+=' Reconectando…'
       this.reconnectTimer=window.setTimeout(()=>this.connect(),1800)
    }
    this.change()
  }
  private fail(reason:string){
    if(this.closed)return
    this.close();this.problem=reason;this.state='error';this.change()
  }
  send(data:Message){if(this.channel?.open){try{this.channel.send(data)}catch(error){console.warn('Envío de sala:',error)}}}
  close(){
    if(this.closed)return
    this.send(['bye']);this.closed=true
    clearTimeout(this.deadline);clearInterval(this.keepalive);clearTimeout(this.reconnectTimer)
    this.channel?.close();this.peer?.destroy()
  }
}
