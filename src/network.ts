// The online duel travels through a dedicated secure WebSocket room.
// Local races and saves never depend on this service.
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const token = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(10)), (n) => alphabet[n & 31]).join('')
export type Message = unknown[]
type Status = 'opening' | 'waiting' | 'dialling' | 'connected' | 'retry' | 'error'
export class Room {
  private socket?: WebSocket
  private deadline = 0
  private keepalive = 0
  private closed = false
  private lastSeen = 0
  private wakeTimer = 0
  private failures = 0
  private admitted = false
  private giveUpAt = 0
  rtt = -1
  state: Status = 'opening'
  problem = ''
  constructor(
    public readonly host: boolean,
    public readonly code: string,
    private change: () => void,
    private receive: (data: Message) => void,
  ) {
    window.addEventListener('offline', this.disconnected)
    window.addEventListener('online', this.wake)
    this.giveUpAt = Date.now() + 100000
    this.dial()
  }
  private disconnected = () => {
    if (!this.closed && this.state !== 'retry') this.retry()
  }
  private wake = () => {
    if (!this.closed && this.state === 'retry' && navigator.onLine) this.dial()
  }
  private dial() {
    clearTimeout(this.wakeTimer)
    if (this.closed) return
    if (!this.giveUpAt) this.giveUpAt = Date.now() + 60000
    const left = this.giveUpAt - Date.now()
    if (left <= 0) return this.fail('El servidor de salas no responde. Comprueba tu conexión.')
    // A cold instance can accept TCP but never complete the upgrade or join.
    // Retry that socket within the same overall deadline and keep the invitation.
    this.deadline = window.setTimeout(() => this.retry(), Math.min(20000, left))
    this.state = 'opening'
    void this.open().catch(() => this.fail('No se pudo acceder al servidor online.'))
    if (this.failures) this.change()
  }
  // Mobile interfaces can vanish during WiFi/LTE transitions. A dropped race
  // is never resumed from missing inputs: both drivers return to the lobby.
  private retry() {
    if (this.closed) return
    this.release()
    if (!this.giveUpAt) this.giveUpAt = Date.now() + 60000
    const left = this.giveUpAt - Date.now()
    if (left <= 0) return this.fail(this.admitted
      ? 'No se pudo recuperar la sala. Reconecta o crea otra sala.'
      : 'El servidor de salas no responde. Vuelve a intentarlo o juega en Local.')
    this.state = 'retry'
    this.rtt = -1
    this.problem = navigator.onLine
      ? this.admitted ? 'Conexión interrumpida. Reintentando…' : 'Esperando al servidor de salas. Nuevo intento automático…'
      : 'Sin conexión. Recuperaremos la sala cuando vuelva la red.'
    const delay = Math.min(8000, 1000 * 2 ** this.failures++)
    this.wakeTimer = window.setTimeout(
      () => {
        if (navigator.onLine) this.dial()
        else this.retry()
      },
      Math.min(delay, left),
    )
    this.change()
  }
  private joined() {
    clearTimeout(this.deadline)
    clearInterval(this.keepalive)
    this.admitted = true
    this.giveUpAt = this.failures = 0
    this.rtt = -1
  }
  private async open() {
    // Set via the build environment; not a secret.
    const endpoint =
      (import.meta.env.VITE_REDLINE_RELAY_URL as string | undefined) ||
      'wss://redline96-online.onrender.com/ws'
    const devLocal = import.meta.env.DEV && /^ws:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/ws$/.test(endpoint)
    if (!devLocal && !/^wss:\/\//.test(endpoint)) {
      this.fail('Servidor online todavía no configurado.')
      return
    }
    if (this.closed) return
    this.problem = this.failures
      ? this.admitted ? 'Recuperando conexión con la sala…' : 'Conectando al servidor REDLINE · Intento ' + (this.failures + 1)
      : 'Conectando al servidor REDLINE… Puede estar arrancando.'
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
        // A previous connection may still occupy our seat until the relay
        // detects the close. Never retry a fresh invalid code or a deliberate exit.
        const reason = String(packet.message || 'Sala no disponible.')
        if (
          this.admitted &&
          this.failures &&
          /^(Código ocupado|La sala está ocupada|Sala no encontrada)/.test(reason)
        )
          this.retry()
        else this.fail(reason)
        return
      }
      if (packet?.type === 'waiting') {
        this.joined()
        this.state = 'waiting'
        this.problem = String(packet.message || '')
        this.change()
        return
      }
      if (packet?.type === 'paired') {
        this.joined()
        this.state = 'connected'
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
          if (performance.now() - this.lastSeen > 45000)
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
      if (!this.closed && this.socket === socket) this.retry()
    }
    socket.onclose = () => {
      if (!this.closed && this.socket === socket) this.retry()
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
    window.removeEventListener('offline', this.disconnected)
    window.removeEventListener('online', this.wake)
    this.release()
  }
  private release() {
    clearTimeout(this.wakeTimer)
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
