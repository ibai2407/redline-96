// The online duel travels through a dedicated secure WebSocket room.
// Local races and saves never depend on this service.
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const token = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(10)), (n) => alphabet[n & 31]).join('')
export type Message = unknown[]
type Status = 'opening' | 'waiting' | 'dialling' | 'connected' | 'lost' | 'error'
export class Room {
  private socket?: WebSocket
  private deadline = 0
  private keepalive = 0
  private closed = false
  private lastSeen = 0
  private generation = 0
  rtt = -1
  state: Status = 'opening'
  problem = ''
  constructor(
    public readonly host: boolean,
    public readonly code: string,
    private change: () => void,
    private receive: (data: Message) => void,
  ) {
    this.deadline = window.setTimeout(() => this.fail('El servidor de salas no responde.'), 100000)
    void this.open().catch(() => this.fail('No se pudo acceder al servidor online.'))
  }
  private async open() {
    const generation = ++this.generation
    // Set via the build environment; not a secret.
    const endpoint =
      (import.meta.env.VITE_REDLINE_RELAY_URL as string | undefined) ||
      'wss://redline96-online.onrender.com/ws'
    if (!endpoint || !/^wss:\/\//.test(endpoint)) {
      this.fail('Servidor online todavía no configurado.')
      return
    }
    if (this.closed || generation !== this.generation) return
    this.problem = 'Conectando al servidor REDLINE… Puede estar arrancando.'
    const socket = (this.socket = new WebSocket(endpoint))
    socket.onopen = () => {
      if (this.closed || this.socket !== socket) return
      this.state = this.host ? 'opening' : 'dialling'
      this.problem = ''
      this.change()
      try {
        socket.send(
          JSON.stringify({
            type: 'join',
            role: this.host ? 'host' : 'guest',
            code: this.code,
          }),
        )
      } catch {
        this.fail('No se pudo solicitar la sala al servidor.')
      }
    }
    socket.onmessage = (event) => {
      if (
        this.closed ||
        this.socket !== socket ||
        typeof event.data !== 'string' ||
        event.data.length > 16384
      )
        return
      let packet: any
      try {
        packet = JSON.parse(event.data)
      } catch {
        return
      }
      if (packet?.type === 'error') {
        this.fail(String(packet.message || 'Sala no disponible.'))
        return
      }
      if (packet?.type === 'waiting') {
        clearTimeout(this.deadline)
        clearInterval(this.keepalive)
        this.state = 'waiting'
        this.rtt = -1
        this.problem = String(packet.message || '')
        this.change()
        return
      }
      if (packet?.type === 'paired') {
        clearTimeout(this.deadline)
        clearInterval(this.keepalive)
        this.state = 'connected'
        this.rtt = -1
        this.problem = ''
        this.lastSeen = performance.now()
        this.change()
        this.deadline = window.setTimeout(
          () =>
            this.fail(
              'No se recibió la configuración del rival. Comprueba que ambos usáis la última versión.',
            ),
          20000,
        )
        this.keepalive = window.setInterval(() => {
          if (performance.now() - this.lastSeen > 20000)
            this.fail('No hay respuesta del rival. Vuelve a conectar.')
          else this.send(['ping', performance.now()])
        }, 1600)
        return
      }
      if (this.state !== 'connected' || !Array.isArray(packet) || packet.length > 10) return
      this.lastSeen = performance.now()
      if (packet[0] === 'ping' && Number.isFinite(packet[1])) this.send(['pong', packet[1]])
      else if (packet[0] === 'pong' && Number.isFinite(packet[1]))
        this.rtt = Math.max(0, Math.round(performance.now() - packet[1]))
      else {
        if (packet[0] === 'setup') clearTimeout(this.deadline)
        this.receive(packet)
      }
    }
    socket.onerror = () => {
      if (!this.closed && this.socket === socket) this.fail('No se pudo conectar al servidor WebSocket.')
    }
    socket.onclose = () => {
      if (!this.closed && this.socket === socket) this.fail('Se perdió la conexión con el servidor.')
    }
  }
  private fail(reason: string) {
    if (this.closed) return
    this.close()
    this.problem = reason
    this.state = 'error'
    this.change()
  }
  send(data: Message) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      if (this.socket.bufferedAmount > 262144) {
        this.fail('Conexión saturada.')
        return
      }
      try {
        this.socket.send(JSON.stringify(data))
      } catch {
        this.fail('No se pudo enviar al rival.')
      }
    }
  }
  close() {
    if (this.closed) return
    this.closed = true
    clearTimeout(this.deadline)
    clearInterval(this.keepalive)
    const socket = this.socket
    this.socket = undefined
    if (socket) {
      socket.onclose = socket.onerror = socket.onmessage = socket.onopen = null
      socket.close()
    }
  }
}
