export type Model = {
  id: string
  name: string
  year: number
  country: string
  engine: string
  cc: number
  hp: number
  nm: number
  kg: number
  drive: string
  gears: number[]
  final: number
  limit: number
  cd: number
  grip: number
  price: number
  sound: string
  powerRpm?: number
  torqueRpm?: number
  bar?: number
  source?: string
}
export type Look = {
  livery?: string
  color: string
  rims: number
  wing: number
  kit: number
  tint: number
  decal: number
  hood: number
  lights: number
  finish: number
  radius: number
  exhaust: number
  cage: number
  mirrors: number
  plate: string
  spacers: number
  rimWidth: number
  bumper: number
  fender: number
  tail: number
  skirts: number
}
export type Tune = {
  ecuTrim?: number
  mixture?: number
  damping?: number
  width?: number
  toe?: number
  aero?: number
  boost: number
  limit: number
  launch: number
  gears: number[]
  final: number
  pressure: number
  height: number
  stiffness: number
  camber: number
  bias: number
  diff: number
  nitro: number
  nitroRpm: number
}
export type Car = {
  id: string
  look: Look
  tune: Tune
  parts: Record<string, number>
  used?: Record<string, number>
  wear?: Record<string, number>
  setups?: Record<string, Tune>
  swap: string
  damage: number
  fuel: number
}
export type Part = { id: string; name: string; price: number; desc: string; group: string }
export type Stats = Model & {
  diesel?: boolean
  frontLoad?: number
  control?: number
  cooling?: number
  brakeFactor?: number
  loss: number
  boost: number
  risk: number
  shift: number
  nitro: number
}
export type Result = {
  won: boolean
  time: number
  rival: number
  reaction: number
  speed: number
  top: number
  t100: number
  t200: number
  splits: string[]
  falseStart: boolean
  peakHeat?: number
  wheelspin?: number
  shifts?: number
  overrevs?: number
  damage: number
}
export type Input = {
  keys: Set<string>
  pressed: Set<string>
  pointers: { x: number; y: number }[]
  taps: { x: number; y: number }[]
}
export type Scene = { dispose?: () => void; frame: (dt: number, input: Input) => void }
