import http from 'node:http'
import { WebSocketServer } from 'ws'
import { RoomHub } from './hub.mjs'

const hub=new RoomHub()
const origins=new Set((process.env.ALLOWED_ORIGINS||'https://ibai2407.github.io').split(',').map(s=>s.trim()).filter(Boolean))
const server=http.createServer((req,res)=>{
  res.setHeader('Cache-Control','no-store')
  if(req.url==='/health'||req.url==='/'){
    res.writeHead(200,{'Content-Type':'application/json'})
    res.end(JSON.stringify({ok:true,protocol:1,rooms:hub.rooms.size,clients:hub.clients.size}))
  }else{res.writeHead(404);res.end()}
})
const wss=new WebSocketServer({noServer:true,maxPayload:16384,perMessageDeflate:false})
server.on('upgrade',(req,socket,head)=>{
  if(req.url!=='/ws'||!origins.has(req.headers.origin)){
    socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');socket.destroy();return
  }
  wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req))
})
wss.on('connection',ws=>{
  ws.alive=true
  ws.on('error',()=>{})
  ws.on('close',()=>hub.detach(ws))
  if(!hub.attach(ws))return
  ws.on('pong',()=>{ws.alive=true})
  ws.on('message',(data,isBinary)=>{
    if(isBinary){ws.close(1003,'Text only');return}
    hub.receive(ws,data.toString('utf8'))
  })
})
const timer=setInterval(()=>{
  hub.sweep()
  for(const ws of wss.clients){
    if(!ws.alive){ws.terminate();continue}
    ws.alive=false;ws.ping()
  }
},10000)
timer.unref()
server.listen(Number(process.env.PORT)||8080,'0.0.0.0')
