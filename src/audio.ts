// Motor, ambiente y banda sonora originales. Solo Web Audio, sin muestras ni servicios externos.
import type { Car } from './types'
import { cars, swaps } from './physics'
const TAU = 2 * Math.PI
const clamp = (x: number) => Math.min(1, Math.max(0, x))

interface Voice {
  // Pulsos de escape por cada dos vueltas del cigüeñal y desfase de cada colector.
  pulses: number[]
  delays: number[]
  brightness: number
  growl: number
}

const voices: Record<string, Voice> = {
  i4: { pulses: [1, 0.84, 0.92, 0.8], delays: [0, 0.04, 0, -0.02], brightness: 1.12, growl: 0.6 },
  boxer: { pulses: [1, 0.76, 0.9, 0.8], delays: [0, 0.26, -0.05, 0.18], brightness: 0.9, growl: 0.85 },
  i5: {
    pulses: [1, 0.72, 0.96, 0.68, 0.88],
    delays: [0, 0.08, -0.04, 0.11, -0.02],
    brightness: 1.06,
    growl: 0.79,
  },
  i6: {
    pulses: [1, 0.9, 1, 0.91, 0.94, 0.9],
    delays: [0, 0.014, -0.01, 0, 0, 0.014],
    brightness: 1.17,
    growl: 0.57,
  },
  v6: {
    pulses: [1, 0.57, 0.81, 0.61, 0.94, 0.58],
    delays: [0, 0.1, 0, 0.08, 0, 0.12],
    brightness: 0.88,
    growl: 0.76,
  },
  v8: {
    pulses: [1, 0.43, 0.47, 0.98, 0.5, 1, 0.92, 0.43],
    delays: [0, 0.12, 0.09, 0, 0.11, 0, 0, 0.1],
    brightness: 0.77,
    growl: 1,
  },
  rotary: { pulses: [1, 0.98, 1, 0.98], delays: [0, 0, 0, 0], brightness: 1.5, growl: 0.32 },
}

// Timbres are synthesized, not recordings. Preserve the firing frequency,
// shape the pulse envelope and resonance of the induction and exhaust paths.
function timbre(sound:string,car?:Car){
 const source=car?.swap?swaps.find(m=>m.id===car.swap):cars.find(m=>m.id===car?.id)
 const id=source?.engine||sound, base=voices[sound]||voices.i4
 const diesel=/ASZ|M57|BPX/.test(id)
 const cc=source?.cc||2000
 const displacement=Math.sqrt(cc/2500)
 const vtec=/B16|B18|K20|K24|F20C|S50|S54|S38/.test(id)
 const bank=/2JZ|1JZ|RB26|S38/.test(id)?1.18:/M52|M54|M104/.test(id)?.91:/S50|S54|F20C/.test(id)?1.32:/C20XE|F7R|XU10|XU9|TU2|KR/.test(id)?1.14:1
 const tone=Array.from(id).reduce((n,c)=>(n*11+c.charCodeAt(0))%37,1)/36
 const voice={brightness:base.brightness*bank*(.9+.2*tone)*(diesel?.8:1),growl:base.growl*displacement*(diesel?1.26:1),
   pulses:base.pulses.map((x,i)=>x*(1+.11*Math.cos(i*1.7+tone*6))),
   delays:base.delays.map((x,i)=>x+.022*Math.sin(i+tone*5)*(diesel?2:1))}
 return {voice,diesel,cc,bank,tone,vtec}
}
const signatures=new Map<string,ReturnType<typeof timbre>>()

// Síntesis aditiva. Las diferencias entre pulsos producen los subarmónicos,
// el orden de encendido determina el tono y la irregularidad de cada familia.
function exhaustWave(ctx: AudioContext, voice: Voice) {
  const re = new Float32Array(129)
  const im = new Float32Array(129)
  const n = voice.pulses.length
  for (let h = 1; h < re.length; h++) {
    const order = h / n
    const amplitude = (1 + 0.68 * Math.sin(order * 2.36)) / (1 + Math.pow(order, 1.22))
    voice.pulses.forEach((volume, i) => {
      const phase = TAU * order * (i + voice.delays[i])
      re[h] += volume * Math.cos(phase) * amplitude
      im[h] += volume * Math.sin(phase) * amplitude
    })
  }
  return ctx.createPeriodicWave(re, im)
}

type Wave = OscillatorType | 'noise'
type Loop = { source: AudioBufferSourceNode | OscillatorNode; level: AudioParam; filter: BiquadFilterNode }
const follow = (param: AudioParam, value: number, time: number, lag = 0.026) =>
  param.setTargetAtTime(value, time, lag)

class Mixer {
  private noise: AudioBuffer
  private effects: GainNode
  private music: GainNode
  private atmosphere: GainNode
  private background: Loop[] = []
  private emitAt = 0
  private nextBeat = 0
  private step = 0
  private nextSkid = 0
  private rev = -1
  private nextKnock=0
  private pressure = 0
  private throttle = 0
  private waves = new Map<string, PeriodicWave>()
  private voiceKey = ''
  private motorBank: Loop[] = []

  constructor(readonly ctx: AudioContext) {
    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value = -10
    limiter.ratio.value = 6
    limiter.attack.value = 0.002
    limiter.release.value = 0.09
    limiter.connect(ctx.destination)
    this.effects = this.bus(limiter)
    const mellow = ctx.createBiquadFilter()
    mellow.frequency.value = 5200
    mellow.connect(limiter)
    this.music = this.bus(mellow)
    this.atmosphere = this.bus(this.effects)
    this.atmosphere.gain.value = 0.65
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const data = this.noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    this.setLevels()
    this.environment()
    window.setInterval(() => this.tick(), 65)
  }

  private bus(destination: AudioNode) {
    const g = this.ctx.createGain()
    g.connect(destination)
    return g
  }

  setLevels() {
    const now = this.ctx.currentTime
    follow(this.effects.gain, fxLevel, now, 0.012)
    follow(this.music.gain, musicLevel, now, 0.012)
  }

  private source(type: Wave, pitch: number) {
    if (type === 'noise') {
      const noise = this.ctx.createBufferSource()
      noise.buffer = this.noise
      noise.loop = true
      return noise
    }
    const oscillator = this.ctx.createOscillator()
    oscillator.type = type
    oscillator.frequency.value = pitch
    return oscillator
  }

  // Los sonidos cortos se programan en el reloj de audio. Los nodos se liberan
  // al terminar la envolvente, incluso si cambia la escena entre tanto.
  private note(
    type: Wave,
    pitch: number,
    amp: number,
    duration: number,
    time: number,
    end = pitch,
    bus = this.effects,
    attack = 0.003,
    q = 1.1,
  ) {
    const source = this.source(type, pitch)
    const envNode = this.bus(bus)
    const env = envNode.gain
    if ('frequency' in source) {
      source.connect(envNode)
      if (end !== pitch) {
        source.frequency.setValueAtTime(pitch, time)
        source.frequency.exponentialRampToValueAtTime(end, time + duration * 0.7)
      }
    } else {
      const band = this.ctx.createBiquadFilter()
      band.type = 'bandpass'
      band.Q.value = q
      band.frequency.setValueAtTime(pitch, time)
      band.frequency.exponentialRampToValueAtTime(end, time + duration)
      source.connect(band).connect(envNode)
    }
    env.setValueAtTime(0, time)
    env.linearRampToValueAtTime(amp, time + attack)
    env.exponentialRampToValueAtTime(0.00001, time + duration)
    if ('frequency' in source) source.start(time)
    else source.start(time, Math.random())
    source.stop(time + duration + 0.005)
  }

  private loop(
    type: Wave,
    hz: number,
    cutoff: number,
    filterType: BiquadFilterType,
    amp = 0,
    bus = this.effects,
  ): Loop {
    const gain = this.bus(bus)
    gain.gain.value = amp
    const filter = this.ctx.createBiquadFilter()
    filter.type = filterType
    filter.frequency.value = cutoff
    const source = this.source(type, hz)
    source.connect(filter).connect(gain)
    source.start()
    return { source, level: gain.gain, filter }
  }

  private release(bank: Loop[]) {
    const t = this.ctx.currentTime
    for (const loop of bank) {
      follow(loop.level, 0, t, 0.018)
      loop.source.stop(t + 0.12)
    }
    bank.length = 0
  }

  engine(sound: string, rpm: number, load: number, boost: number, exhaust: number,car?:Car) {
    const now = this.ctx.currentTime
    if (!fxLevel || rpm <= 0 || !Number.isFinite(rpm + load + boost + exhaust)) return
    if (!this.motorBank.length) {
      this.motorBank = [
        this.loop('sine', 20, 1200, 'lowpass'), // escape
        this.loop('triangle', 30, 550, 'lowpass'), // bloque
        this.loop('noise', 0, 360, 'bandpass'), // admisión
        this.loop('sine', 90, 6300, 'lowpass'), // turbina
        this.loop('noise', 0, 2200, 'highpass'), // carga del turbo
        this.loop('triangle', 120, 3100, 'lowpass'), // armónicos del tren mecánico
      ]
      this.voiceKey = ''
    }
    const [ex, body, intake, spool, air, mechanical] = this.motorBank
    const key=car?.swap||car?.id||sound
    if(!signatures.has(key))signatures.set(key,timbre(sound,car))
    const {voice,diesel,cc,bank,tone,vtec}=signatures.get(key)!
    const intakeMod=(car?.parts.intake||0)+(car?.parts.filter||0)*.4+(car?.parts.cams||0)*.35
    const blower=!!(car?.parts.supercharger||car?.id==='polo')&&!car?.parts.turbo&&!car?.parts.twin
    const fault=Math.max(0,...Object.values(car?.wear||{}).map(v=>(v-50)/50))
    const timingWear=Math.max(0,((car?.wear?.timing||0)-45)/55,((car?.wear?.gasket||0)-45)/55)
    const cut=!!car&&rpm>car.tune.limit*.992&&load>.45
    if((diesel||fault||cut||timingWear>.2)&&now>this.nextKnock){
      this.note('noise',fault||timingWear?1650:800,.04+.16*Math.max(fault,timingWear)+(cut?.11:0),.066,now,340)
      if(fault>.45||timingWear>.35)this.note('triangle',170,.09*Math.max(fault,timingWear),.045,now,64)
      this.nextKnock=now+Math.max(.038,60/rpm)
    }
    const gate=cut?.6+.37*Math.sin(now*93):1
    ex.filter.Q.value=.4+tone*.95+exhaust*.12+(vtec&&rpm>5800?.35:0)
    intake.filter.Q.value=1.2+intakeMod*.28
    body.filter.frequency.value=310+180*tone+cc*.04
    const pipe = ex.source as OscillatorNode
    if (!this.voiceKey || this.voiceKey !== key) {
      if (!this.waves.has(key)) this.waves.set(key, exhaustWave(this.ctx, voice))
      pipe.setPeriodicWave(this.waves.get(key)!)
      this.voiceKey = key
    }
    const accel = clamp(load)*gate
    const speed = clamp((rpm - 800) / 7000)
    const camKick = (vtec || (car?.parts.cams || 0) > 0) && rpm > 5600 ? clamp((rpm - 5600) / 1400) : 0
    const flow = clamp(boost / 1.6)
    const open = clamp(exhaust / 3)
    const jitter = 1 + (.018*Math.max(fault,timingWear)+(diesel?.005:0)+0.003 + (1 - speed) * 0.006) * Math.sin(37 * now)
    const hz = Math.max(4, rpm / 120) * jitter
    const lag = now - this.rev > 0.2 ? 0.003 : 0.02
    follow(pipe.frequency, hz, now, lag)
    follow(ex.level, 0.17 + accel * 0.21 + speed * 0.065 + open * 0.055 + camKick * 0.04, now)
    follow(ex.filter.frequency, voice.brightness * (310 + 1450 * speed + 1200 * accel + open * 1600 + camKick * 950), now)
    follow((body.source as OscillatorNode).frequency, hz * (diesel?1.997:2.003), now, lag)
    follow(body.level, (0.115 + 0.12 * accel + 0.04 * open) * voice.growl, now)
    // Los puertos de un rotativo producen un armónico agudo sostenido distinto
    // del traqueteo de válvulas. Desafinar ligeramente evita el sonido estático.
    const rotary = sound === 'rotary'
    const order = rotary ? 15.981 : voice.pulses.length * 3.004
    follow((mechanical.source as OscillatorNode).frequency, hz * order, now, lag)
    follow(mechanical.level, (0.014 + 0.034 * speed + 0.026 * accel) * (rotary ? 1.53 : 0.56 + 0.22 * camKick), now)
    follow(intake.filter.frequency, (220 + 880 * speed + 300 * accel + intakeMod * 130 + camKick * 420)*bank, now)
    follow(intake.level, 0.045 + (0.23+.065*intakeMod) * accel + 0.062 * speed + 0.045 * camKick, now)
    follow(
      (spool.source as OscillatorNode).frequency,
      blower ? 340 + 2550 * speed + 550 * flow : 530 + 1550 * speed + 1300 * flow,
      now,
      blower ? 0.035 : 0.12,
    )
    follow(spool.level, blower ? (0.018 + 0.036 * accel) * (0.35 + speed) : 0.028 * flow, now, blower ? 0.03 : 0.08)
    follow(air.level, 0.064 * flow * accel, now)
    if (now - this.rev < 0.2 && accel < 0.25 && this.throttle > 0.55) {
      if (!blower && this.pressure > 0.2) this.effect('blowoff')
      if (!diesel && (speed > 0.51 || (open > 0 && speed > 0.32))) {
        this.effect('pop')
        if (open >= 0.65 || (car?.parts.ecu || 0) >= 1) this.effect('crackle')
      }
    }
    this.rev = now
    this.pressure = boost
    this.throttle = accel
  }

  effect(name: string) {
    if (!fxLevel) return
    const t = this.ctx.currentTime
    const n = this.note.bind(this)
    switch (name) {
      case 'ignition':
        for(let i=0;i<8;i++){
          n('noise',700+i*45,.24,.14,t+i*.075,270)
          n('triangle',46+i*3,.16,.12,t+i*.075,32)
        }
        n('noise',170,.25,.5,t+.46,620)
        n('sawtooth',28,.1,.42,t+.49,88)
        return
      case 'start':
        for (let i = 0; i < 6; i++) n('noise', 480, 0.19, 0.12, t + i * 0.06, 1100)
        n('sawtooth', 26, 0.12, 0.5, t + 0.28, 102)
        return
      case 'shift':
        n('noise', 1680, 0.34, 0.093, t, 640)
        n('sine', 172, 0.39, 0.17, t + 0.025, 39)
        return
      case 'pop':
        n('noise', 540, 0.88, 0.18, t, 160)
        n('sine', 196, 0.49, 0.19, t, 51)
        n('noise', 1220, 0.27, 0.12, t + 0.088, 165)
        return
      case 'crackle':
        for (let i = 0; i < 3; i++) n('noise', 980 - 190 * i, 0.24 - 0.04 * i, 0.07, t + 0.05 + i * 0.075, 290)
        return
      case 'blowoff':
        n('noise', 6800, 0.32, 0.67, t, 1300, this.effects, 0.05)
        for (let i = 0; i < 4; i++) n('noise', 3400 - 480 * i, 0.16, 0.21, t + 0.045 + i * 0.064, 720)
        return
      case 'nitro':
        n('noise', 260, 0.52, 1.6, t, 5400, this.effects, 0.15)
        n('sine', 68, 0.25, 1, t, 240)
        return
      case 'burnout':
      case 'skid': {
        if (t < this.nextSkid) return
        this.nextSkid = t + 0.055
        const base = (name === 'burnout' ? 805 : 1290) + Math.random() * 170
        n('noise', base, 0.65, 0.34, t, base * 0.84, this.effects, 0.047, 8)
        n('triangle', base, 0.032, 0.25, t, base * 1.09, this.effects, 0.051)
        n('noise', 3400, 0.086, 0.24, t, 1680)
        return
      }
      case 'crash':
        n('noise', 430, 1, 0.7, t, 132)
        n('sine', 165, 0.48, 0.47, t, 31)
        n('noise', 3920, 0.21, 0.94, t + 0.058, 2400)
        return
      case 'beep':
        n('square', 493.88, 0.097, 0.31, t)
        return
      case 'go':
        n('square', 987.77, 0.111, 0.7, t)
        return
      case 'repair':
        for (let i = 0; i < 5; i++) {
          n('noise', 2150, 0.22, 0.084, t + 0.058 * i, 1100)
          n('sine', 1140, 0.08, 0.055, t + 0.058 * i)
        }
        n('sine', 1568, 0.136, 0.4, t + 0.31)
        return
      case 'fuel':
        n('noise', 280, 0.27, 0.8, t, 1450)
        n('sine', 880, 0.12, 0.23, t + 0.37)
        return
      case 'buy':
      case 'win':
      case 'lose': {
        const tune = name === 'win' ? [69, 72, 76, 79, 84] : name === 'lose' ? [55, 53, 48, 45] : [79, 84]
        tune.forEach((key, index) => {
          const hz = tone(key)
          const start = t + index * (name === 'lose' ? 0.13 : 0.076)
          n('triangle', hz, 0.24, 0.69, start)
          n('square', hz * 0.5, 0.054, 0.45, start)
        })
        return
      }
      default:
        n('triangle', 720, 0.17, 0.082, t, 1250)
        n('noise', 3600, 0.086, 0.061, t)
    }
  }

  environment() {
    this.release(this.background)
    this.emitAt = this.ctx.currentTime + 1.6
    if (place === 'garage') {
      this.background = [
        this.loop('noise', 0, 414, 'bandpass', 0.06, this.atmosphere),
        this.loop('triangle', 100, 430, 'lowpass', 0.026, this.atmosphere),
      ]
    } else if (place === 'city') {
      this.background = [
        this.loop('noise', 0, 264, 'lowpass', 0.27, this.atmosphere),
        this.loop('noise', 0, 1750, 'bandpass', 0.041, this.atmosphere),
      ]
    }
  }

  private ambience(t: number) {
    const bus = this.atmosphere
    if (place === 'garage') {
      if (Math.random() > 0.35) {
        for (const delay of [0, 0.235]) {
          this.note('noise', 2240, 0.084, 0.27, t + delay, 1360, bus)
          this.note('sine', 1190, 0.064, 0.58, t + delay, 1186, bus)
          this.note('sine', 2025, 0.026, 0.43, t + delay, 2017, bus)
        }
      } else this.note('noise', 4900, 0.069, 1.2, t, 2200, bus, 0.15)
    } else if (place === 'city') {
      this.note('noise', 390, 0.28, 3.8, t, 810, bus, 1.65)
      this.note('triangle', 155, 0.054, 3.9, t, 105, bus, 1.65)
    }
    this.emitAt = t + 5 + Math.random() * 8
  }

  // «Cruce de la ría», tema de 8 compases a 108 BPM.
  private score(t: number) {
    const index = this.step % 16
    const bar = Math.floor(this.step / 16) % 8
    const chord = chords[bar % 4]
    const bus = this.music
    if ([0, 6, 8, 14].includes(index)) this.note('sine', 138, 0.36, 0.44, t, 33, bus)
    if (index % 8 === 4) {
      this.note('noise', 2480, 0.18, 0.34, t, 740, bus)
      this.note('triangle', 216, 0.12, 0.17, t, 156, bus)
    }
    if (index % 2 === 0 || index === 15)
      this.note('noise', 7800, 0.061, index % 4 === 2 ? 0.18 : 0.087, t, 5400, bus)

    if ([0, 3, 6, 8, 10, 12, 14].includes(index)) {
      const bass = tone(chord[0] + (index === 10 ? 7 : index === 14 ? 12 : 0))
      this.note('triangle', bass, 0.27, 0.52, t, bass, bus, 0.008)
      this.note('square', bass * 2, 0.035, 0.36, t, bass * 2, bus)
    }
    if (index === 0 || index === 8) {
      for (const midi of chord.slice(1)) {
        const f = tone(midi)
        this.note('triangle', f, 0.076, 2.4, t, f * 1.004, bus, 0.145)
        this.note('sawtooth', f * 0.997, 0.016, 1.5, t, f, bus, 0.2)
      }
    }
    if (index % 2 === 0) {
      const lead = melody[bar][index / 2]
      if (!lead) return
      const f = tone(lead)
      this.note('square', f, 0.052, 0.65, t, f, bus, 0.014)
      this.note('triangle', 2 * f, 0.046, 0.6, t, 2 * f, bus, 0.016)
      this.note('square', f, 0.015, 0.42, t + beat * 3, f, bus, 0.025)
    }
  }

  private tick() {
    if (this.ctx.state !== 'running') return
    const now = this.ctx.currentTime
    if (this.motorBank.length && now - this.rev > 0.19) this.release(this.motorBank)
    if (fxLevel && now >= this.emitAt) this.ambience(now)
    if (!musicLevel) return
    // Se descartan los pulsos atrasados al volver de una pestaña suspendida.
    if (this.nextBeat < now) this.nextBeat = now + 0.01
    while (this.nextBeat < now + 0.155) {
      this.score(this.nextBeat)
      this.step++
      this.nextBeat += beat
    }
  }
}

const beat = 60 / 108 / 4
const tone = (midi: number) => 440 * 2 ** ((midi - 69) / 12)
const chords = [
  [33, 55, 60, 64, 71],
  [29, 57, 60, 64, 67],
  [36, 55, 59, 64, 67],
  [31, 55, 59, 62, 69],
]
const melody = [
  [76, 0, 72, 74, 0, 71, 0, 69],
  [0, 72, 0, 69, 67, 0, 0, 0],
  [0, 67, 71, 0, 72, 0, 76, 0],
  [74, 0, 71, 69, 0, 67, 0, 71],
  [72, 0, 76, 79, 0, 76, 0, 72],
  [77, 0, 76, 0, 72, 0, 69, 0],
  [67, 0, 0, 71, 0, 72, 0, 76],
  [74, 0, 0, 67, 0, 71, 72, 74],
]

let mixer: Mixer | undefined
let fxLevel = 0.8
let musicLevel = 0
let place = 'off'
let disabled = false

/** Iniciar solo desde un gesto de teclado o puntero, necesario en iOS. */
export function unlock() {
  if (disabled) return
  if (!mixer) {
    try {
      const Context =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Context) return
      mixer = new Mixer(new Context())
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) void mixer?.ctx.suspend().catch(() => {})
        else void mixer?.ctx.resume().catch(() => {})
      })
    } catch (error) {
      disabled = true
      console.warn('El dispositivo no permite iniciar el audio.', error)
      return
    }
  }
  if (mixer.ctx.state !== 'running') void mixer.ctx.resume().catch(() => {})
}

export function volume(fx: number, music: number) {
  fxLevel = clamp(fx || 0)
  musicLevel = clamp(music || 0)
  mixer?.setLevels()
}

export function ambient(name: string) {
  if (name === place) return
  place = name
  mixer?.environment()
}

export function motor(sound: string, rpm: number, load: number, boost = 0, exhaust = 0,car?:Car) {
  mixer?.engine(sound, rpm, load, boost, exhaust,car)
}

export function sfx(name: string) {
  mixer?.effect(name)
}
