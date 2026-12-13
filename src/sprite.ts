import type { Car } from './types'

type Ctx = CanvasRenderingContext2D
const ink = '#090917'
const trim = '#151627'
const steel = '#42435a'
const ice = '#faffff'
function mix(a: string, b: string, f: number) {
  const n = parseInt(a.slice(1), 16),
    m = parseInt(b.slice(1), 16)
  const val = (s: number) => Math.round(((n >> s) & 255) * (1 - f) + ((m >> s) & 255) * f)
  return '#' + [16, 8, 0].map((v) => val(v).toString(16).padStart(2, '0')).join('')
}

// Bresenham outlines and integer spans keep edges sharp even in very small previews.
function brush(ctx: Ctx) {
  let color = ''
  function box(c: string, x: number, y: number, w = 1, h = 1) {
    if (c !== color) ctx.fillStyle = color = c
    ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }
  function line(c: string, ...p: number[]) {
    for (let i = 2; i < p.length; i += 2) {
      let x = Math.round(p[i - 2]),
        y = Math.round(p[i - 1])
      const u = Math.round(p[i]),
        v = Math.round(p[i + 1])
      const dx = Math.abs(u - x),
        dy = -Math.abs(v - y)
      if (!dx || !dy) {
        box(c, Math.min(x, u), Math.min(y, v), dx + 1, 1 - dy)
        continue
      }
      let err = dx + dy
      for (;;) {
        box(c, x, y)
        if (x === u && y === v) break
        const e = err * 2
        if (e >= dy) {
          err += dy
          x += Math.sign(u - x)
        }
        if (e <= dx) {
          err += dx
          y += Math.sign(v - y)
        }
      }
    }
  }
  function poly(c: string, ...p: number[]) {
    const ys = p.filter((_, i) => i % 2)
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      const xs: number[] = []
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if (p[i + 1] > y !== p[j + 1] > y) {
          xs.push(Math.round(p[i] + ((y - p[i + 1]) * (p[j] - p[i])) / (p[j + 1] - p[i + 1])))
        }
      }
      xs.sort((a, b) => a - b)
      for (let i = 1; i < xs.length; i += 2) box(c, xs[i - 1], y, xs[i] - xs[i - 1] + 1)
    }
    line(c, ...p, p[0], p[1])
  }
  function disc(c: string, x: number, y: number, r: number) {
    for (let i = -r; i <= r; i++) {
      const h = Math.round(Math.sqrt(r * r - i * i))
      box(c, x - h, y + i, h * 2 + 1)
    }
  }
  return { box, line, poly, disc }
}

// Coordinates in a 224 px side elevation. Each greenhouse is hand drawn:
// roof contour, quarter glass, door glass, screen, wheel centres, sill.
interface Shape {
  top: number[]
  quarter: number[]
  door: number[]
  screen: number[]
  wheels: number[]
  sill: number
}
const shapes: Record<string, Shape> = {
  e30: {
    top: [
      3, 42, 3, 28, 5, 26, 34, 25, 58, 5, 64, 3, 76, 2, 117, 2, 124, 3, 129, 5, 158, 26, 204, 29, 220, 31,
      221, 33, 221, 43,
    ],
    quarter: [47, 24, 65, 6, 93, 6, 93, 24],
    door: [99, 24, 99, 6, 120, 6, 126, 8, 148, 25],
    screen: [127, 5, 131, 7, 158, 26, 153, 25],
    wheels: [51, 183],
    sill: 26,
  },
  compact: {
    top: [
      3, 40, 4, 27, 5, 25, 12, 24, 30, 6, 34, 4, 67, 0, 109, 0, 119, 2, 129, 5, 162, 25, 208, 29, 220, 31,
      221, 34, 221, 44,
    ],
    quarter: [28, 22, 44, 6, 70, 4, 86, 4, 83, 23],
    door: [90, 24, 92, 4, 111, 4, 124, 7, 151, 26],
    screen: [126, 5, 132, 7, 162, 25, 157, 25],
    wheels: [42, 182],
    sill: 26,
  },
  golf: {
    top: [
      3, 43, 5, 28, 18, -2, 24, -4, 102, -5, 111, -4, 117, -2, 151, 27, 203, 29, 219, 31, 221, 33, 221, 44,
    ],
    quarter: [18, 25, 30, 1, 84, 0, 82, 25],
    door: [89, 25, 91, 0, 110, 0, 144, 26],
    screen: [114, -2, 117, -1, 151, 27, 148, 27],
    wheels: [39, 182],
    sill: 27,
  },
  civic: {
    top: [
      3, 41, 4, 24, 26, 3, 42, 0, 69, -2, 101, -1, 118, 2, 131, 7, 164, 26, 191, 28, 211, 32, 220, 36, 221,
      44,
    ],
    quarter: [19, 21, 35, 6, 64, 3, 81, 3, 79, 23],
    door: [85, 24, 88, 3, 106, 4, 120, 7, 151, 27],
    screen: [126, 6, 133, 8, 164, 26, 158, 26],
    wheels: [40, 179],
    sill: 26,
  },
  supra: {
    top: [
      4, 41, 5, 30, 10, 26, 27, 24, 63, 12, 83, 7, 100, 6, 115, 7, 127, 11, 158, 28, 185, 29, 207, 33, 219,
      38, 222, 42, 222, 47,
    ],
    quarter: [52, 25, 74, 15, 88, 12, 95, 12, 93, 26],
    door: [96, 26, 99, 11, 111, 11, 124, 14, 148, 29],
    screen: [125, 11, 129, 12, 158, 28, 154, 28],
    wheels: [51, 178],
    sill: 29,
  },
  r34: {
    top: [
      3, 40, 3, 26, 8, 23, 29, 22, 60, 8, 68, 6, 105, 5, 122, 6, 130, 9, 161, 27, 208, 29, 220, 32, 221, 35,
      221, 45,
    ],
    quarter: [48, 24, 69, 10, 95, 9, 91, 25],
    door: [97, 25, 101, 9, 118, 10, 128, 12, 152, 27],
    screen: [128, 9, 132, 10, 161, 27, 157, 27],
    wheels: [51, 180],
    sill: 27,
  },
}

// Alternate wheelbases, roof lines, windshields and boot lengths. Hatchbacks
// measure from the tailgate hinge, coupés and saloons from the C pillar foot.
function hatch(
  axle: number,
  front: number,
  y: number,
  hinge: number,
  end: number,
  post: number,
  screen: number,
  belt: number,
  curve: number,
): Shape {
  const lip = hinge + 6
  return {
    top: [
      3,
      42,
      4,
      26,
      hinge,
      y + curve + 1,
      lip,
      y + 1,
      lip + 22,
      y,
      end - 12,
      y,
      end,
      y + 2,
      end + curve + 4,
      y + 4,
      screen,
      26,
      192,
      28 + curve,
      214,
      31 + curve,
      220,
      34 + curve,
      221,
      43,
    ],
    quarter: [11 + curve, belt - 3, hinge + 10, y + 6, lip + 23, y + 4, post, y + 4, post - 3, belt - 1],
    door: [post + 3, belt - 1, post + 6, y + 4, end - 5, y + 5, end + 4, y + 7, screen - 11, 26],
    screen: [end + 3, y + 3, end + curve + 6, y + 5, screen, 26, screen - 5, 26],
    wheels: [axle, front],
    sill: belt,
  }
}

function coupe(
  axle: number,
  front: number,
  y: number,
  boot: number,
  start: number,
  end: number,
  post: number,
  screen: number,
  belt: number,
  curve: number,
): Shape {
  return {
    top: [
      3,
      42,
      4,
      belt - 2,
      boot,
      belt - 3,
      start,
      y + 3,
      start + 9,
      y + 1,
      start + 19,
      y,
      end - 13,
      y,
      end,
      y + 1,
      end + 7,
      y + 3,
      screen,
      belt,
      195,
      29 + curve,
      214,
      31 + curve,
      220,
      34 + curve,
      221,
      43,
    ],
    quarter: [boot + 16, belt - 2, start + 10, y + 6, start + 20, y + 4, post, y + 4, post - 3, belt - 1],
    door: [post + 3, belt - 1, post + 6, y + 4, end - 5, y + 4, end + 5, y + 7, screen - 10, belt],
    screen: [end + 6, y + 3, end + 9, y + 4, screen, belt, screen - 4, belt],
    wheels: [axle, front],
    sill: belt,
  }
}

Object.assign(shapes, {
  m3e30: coupe(51, 183, 2, 27, 51, 121, 94, 158, 26, 0),
  '325i': coupe(50, 185, 3, 33, 57, 120, 87, 159, 26, 0),
  '328i': coupe(49, 184, 4, 29, 60, 119, 97, 160, 26, 0),
  m3e36: coupe(49, 183, 4, 30, 58, 118, 97, 160, 26, 0),
  '330i': coupe(49, 182, 2, 30, 54, 112, 86, 156, 25, 2),
  m3e46: coupe(50, 182, 4, 29, 56, 115, 96, 158, 26, 2),
  m5: coupe(53, 184, 3, 33, 57, 114, 86, 158, 25, 1),
  corsaa: hatch(35, 181, -9, 24, 112, 87, 153, 26, 0),
  corsab: hatch(36, 180, -9, 31, 104, 86, 162, 28, 5),
  astraf: hatch(41, 181, -5, 25, 105, 86, 155, 27, 3),
  astrag: hatch(42, 180, -4, 30, 110, 86, 154, 26, 4),
  calibra: coupe(50, 178, 4, 23, 63, 120, 95, 160, 26, 1),
  kadett: hatch(43, 182, -3, 27, 106, 82, 157, 25, 1),
  golf3: hatch(39, 180, -6, 16, 112, 83, 151, 27, 2),
  golf4: hatch(38, 180, -6, 19, 109, 84, 151, 26, 4),
  ibiza: hatch(40, 181, -6, 24, 107, 81, 158, 27, 3),
  leon: hatch(40, 179, -3, 22, 108, 76, 151, 26, 4),
  civic2: hatch(39, 180, -3, 22, 103, 84, 160, 26, 3),
  integra: coupe(49, 180, 4, 25, 63, 116, 94, 157, 26, 3),
  s13: coupe(51, 181, 6, 40, 67, 120, 102, 158, 28, 0),
  s14: coupe(50, 181, 6, 32, 63, 118, 101, 156, 27, 2),
  s15: coupe(52, 179, 6, 29, 67, 120, 99, 159, 27, 3),
  r32: coupe(52, 183, 6, 36, 64, 118, 98, 155, 26, 0),
  r33: coupe(53, 181, 5, 30, 61, 119, 96, 158, 27, 1),
  ae86: coupe(47, 179, 1, 13, 51, 116, 88, 157, 26, 0),
  rx7: coupe(48, 176, 7, 23, 74, 112, 99, 153, 30, 4),
  evo: coupe(48, 179, 0, 33, 54, 112, 82, 156, 26, 1),
  sti: coupe(48, 178, 0, 30, 54, 111, 82, 155, 26, 3),
  r5: hatch(34, 182, -10, 17, 107, 87, 156, 26, 0),
  clio: hatch(36, 178, -9, 27, 112, 84, 156, 25, 2),
  '106': hatch(35, 181, -9, 22, 109, 79, 158, 26, 2),
  '205': hatch(36, 183, -9, 19, 104, 83, 154, 25, 0),
  escort: hatch(43, 180, -3, 32, 109, 81, 159, 26, 1),
  s3: hatch(38, 178, -5, 25, 110, 88, 153, 26, 3),
  rs4: hatch(52, 181, 1, 23, 116, 85, 157, 26, 2),
  '190e': coupe(52, 185, 2, 36, 55, 117, 86, 156, 25, 0),
  mx5: {
    top: [
      4, 43, 4, 29, 15, 27, 69, 27, 70, 17, 76, 15, 83, 16, 88, 27, 123, 27, 104, 8, 109, 8, 135, 27, 176, 29,
      203, 32, 218, 37, 221, 42,
    ],
    quarter: [81, 23, 81, 17, 83, 17, 85, 24],
    door: [103, 26, 103, 19, 110, 19, 120, 26],
    screen: [107, 8, 109, 8, 134, 27, 129, 27],
    wheels: [46, 179],
    sill: 28,
  },
})
const has = (id: string, list: string) => list.split(' ').includes(id)

function slab(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

// Keep animation phases separate from body previews to avoid evicting
// a full garage when a rival enters with different rims.
const shells = new Map<string, HTMLCanvasElement>()
const runningGear = new Map<string, HTMLCanvasElement>()
function cached(key: string, w: number, h: number, draw: (ctx: Ctx) => void) {
  const layers = w === 36 ? runningGear : shells
  let c = layers.get(key)
  if (!c) {
    if (layers.size >= (layers === shells ? 60 : 96)) layers.delete(layers.keys().next().value!)
    c = slab(w, h)
    draw(c.getContext('2d')!)
    layers.set(key, c)
  }
  return c
}
function paintBody(ctx: Ctx, car: Car, profile: Shape) {
  ctx.translate(8, 16)
  const { box, disc, poly, line } = brush(ctx)
  const { id, look: f } = car
  const e30 = has(id, 'e30 m3e30'),
    golf = has(id, 'golf r5 205 corsaa'),
    supra = has(id, 'supra rx7'),
    nissan = has(id, 'r34 r32 r33')
  const civic = has(id, 'civic civic2 integra mx5 s15 s14 corsab astrag ibiza leon s3 golf4 sti'),
    compact = has(id, 'compact 325i 328i m3e36 330i m3e46 m5 golf3 astraf kadett 106 clio ae86 190e')
  const saloon = has(id, '325i 330i m5 evo sti 190e leon rs4')
  const ht = has(
    id,
    'golf golf3 golf4 astraf astrag corsaa corsab ibiza leon rs4 s3 205 106 r5 clio civic civic2 compact kadett escort',
  )
  const winged = has(id, 'supra rx7 r32 r33 r34 m3e30 s15 evo sti integra escort')
  const performance = has(id, 'm3e30 m3e36 m3e46 evo sti s15 rx7 r34 golf4 escort s3 rs4')
  const kit = f.kit || (performance ? 1 : 0)
  const {
    top,
    quarter: q,
    door: d,
    screen,
    sill: s,
    wheels: [rear, front],
  } = profile
  const enamel = f.color,
    matte = f.finish === 1,
    pearl = f.finish === 2
  const hot = mix(enamel, pearl ? '#ffbaff' : '#ffe6b5', matte ? 0.21 : 0.58)
  const glint = mix(hot, ice, matte ? 0.06 : 0.68)
  const sun = mix(enamel, pearl ? '#caffeb' : '#ffc4a0', matte ? 0.11 : 0.26)
  const pop = mix(enamel, '#ff4324', 0.1)
  const paint = (x: number) => mix(enamel, ink, x)
  const mid = paint(0.18),
    low = paint(0.4),
    wine = paint(0.58),
    dark = paint(0.78)
  const roofY = Math.min(...top.filter((_, i) => i % 2))
  const tip = top.length - 8
  const body = [...top, 222, 44, 221, 55, 218, 58, 210, 59, 25, 59, 4, 56, 1, 53, 1, 44]
  // Shadowed chassis, exhaust, and base paint.
  box(ink, 21, 49, 185, 11)
  const pipes = f.exhaust === 1 ? 2 : 1,
    size = f.exhaust === 2 ? 5 : 3
  for (let i = 0; i < pipes; i++) {
    const y = 54 + i * 3
    box(ink, -2, y, 16, size + 1)
    box(f.exhaust === 2 ? '#6274d5' : steel, -1, y, 9, size)
    box(f.exhaust === 2 ? '#3ad9ec' : '#ccc9da', 0, y, 6)
    box(ink, -2, y + 1, 2, size - 1)
  }
  poly(wine, ...body)
  ctx.globalCompositeOperation = 'source-atop'
  box(mid, 2, -13, 220, 56)
  box(enamel, 2, s, 220, 12)
  box(pop, 1, s + 3, 221, 6)
  box(low, 1, 41, 221, 9)
  box(mid, 2, 47, 218, 5)
  box(low, 2, 52, 219, 3)
  box(wine, 1, 55, 221, 3)
  // Horizon and long streaks of reflected skylight.
  poly(sun, 2, s + 6, 3, s - 2, 202, s - 1, 219, 32, 207, 34, 163, 32, 134, s + 5, 84, s + 4, 35, s + 6)
  line(hot, 4, s + 3, 38, s + 2, 130, s + 3, 162, s + 4, 181, 31, 213, 33)
  line(sun, 6, 35, 54, 33, 117, 33)
  if (!matte) {
    poly(hot, 53, s + 3, 68, s + 1, 89, s + 2, 74, s + 3)
    line(glint, 57, s + 3, 69, s + 2, 84, s + 2)
    line(glint, 167, 31, 180, 31, 193, 32)
    line(hot, 108, 33, 135, 33)
    line(mix(low, '#b069c5', 0.25), 68, 49, 145, 50, 157, 49)
    poly(sun, 78, 31, 88, 31, 78, 38, 72, 38)
  }
  // Body crease, rocker and rubbing strip.
  box(mid, 5, 38, 211, 2)
  box(wine, 3, 40, 216)
  box(sun, 4, 39, 216)
  if (e30 || golf || compact || civic) {
    box(ink, 6, 41, 209, 3)
    box(steel, 7, 41, 207)
    box(trim, 9, 42, 203)
    box(sun, 4, 44, 212)
  }
  line(wine, rear + 12, 53, front - 14, 53)
  box(mid, rear + 10, 54, front - rear - 20, 4)
  box(sun, rear + 12, 54, front - rear - 24)
  line(enamel, rear + 9, 57, front - 10, 57)
  // Each door has its own shut lines, frame, lock, pull and rocker return.
  const seam = d[0] - 3
  line(
    wine,
    seam + 2,
    s + 1,
    seam + 1,
    39,
    seam + 1,
    50,
    seam + 4,
    52,
    front - 26,
    52,
    front - 24,
    49,
    front - 24,
    31,
    front - 28,
    s + 1,
  )
  line(sun, seam + 3, 32, seam + 2, 38)
  box(ink, seam + 5, s + 6, 10, 3)
  box(steel, seam + 6, s + 6, 8)
  box(ink, seam + 8, s + 9)
  box(hot, seam + 8, s + 10)
  line(wine, 22, 33, 29, 33, 29, 38, 22, 38, 22, 33)
  box(sun, 22, 39, 8)
  if (supra) {
    poly(dark, 74, 43, 87, 42, 79, 52, 73, 53)
    line(sun, 74, 54, 80, 53, 88, 43)
  }
  if (nissan) {
    poly(dark, 155, 40, 160, 40, 161, 51, 157, 48)
    line(sun, 154, 40, 157, 49, 161, 52)
    box('#e9eaff', 148, 36, 6)
    box('#ed2034', 152, 37, 2)
  }
  if (saloon) {
    const hinge = rear + 3
    line(wine, hinge, s, hinge - 1, 31, hinge + 17, 52, seam + 4, 52)
    line(sun, hinge + 1, s, hinge, 31, hinge + 17, 51)
    box(ink, hinge + 3, s + 6, 9, 3)
    box(steel, hinge + 4, s + 6, 7)
    box(hot, hinge + 4, s + 9, 4)
    line(trim, hinge - 2, s - 3, hinge + 7, roofY + 7)
  }
  if (f.decal === 1) {
    box(ice, 5, 46, 211, 4)
    box(ink, 6, 48, 210)
    box(ice, seam + 21, 33, 17, 14)
    box(ink, seam + 23, 35, 5, 6)
    box(ink, seam + 26, 37, 2, 8)
    box(ice, seam + 25, 37, 1, 2)
    box(ink, seam + 23, 43, 5, 2)
    box(ink, seam + 30, 35, 5, 2)
    box(ink, seam + 30, 36, 2, 9)
    box(ink, seam + 31, 39, 4, 6)
    box(ice, seam + 32, 41, 1, 2)
  }
  if (f.decal === 2) {
    for (let i = 0; i < 3; i++) {
      const a = 68 + i * 10
      poly([ink, '#ef2048', ice][i], a, s, a + 7, s, a + 45, 53, a + 37, 53)
    }
    box(ice, 110, 48, 57, 2)
    box(ink, 114, 51, 49)
  }
  ctx.globalCompositeOperation = 'source-over'
  line(ink, ...body, 3, 42)
  for (let i = 2; i < top.length - 2; i += 2) {
    const a = top[i],
      b = top[i + 1],
      u = top[i + 2],
      v = top[i + 3]
    if (a < u) line(hot, a, b + 1, u, v + 1)
  }
  if (id !== 'mx5') line(glint, 75, roofY + 1, 99, roofY + 1)
  if (id !== 'mx5') line(sun, 61, roofY + 3, 114, roofY + 3)
  if (f.hood === 1) poly(trim, ...top.slice(tip - 2, top.length - 4), 215, 33, 158, s + 4)
  if (f.hood === 2) {
    for (let i = 0; i < 3; i++) {
      const x = 172 + i * 8
      line(ink, x, 30, x + 3, 28, x + 5, 29, x + 3, 30, x, 30)
      box(hot, x, 31, 6)
    }
  }
  line(f.hood === 1 ? steel : hot, 162, s + 3, 203, 31)
  line(dark, 160, s + 1, 166, s + 2, 213, 32)
  line(hot, 205, 31, 212, 32)
  // Glass and the interior are clipped as a separate raster layer.
  const glass = slab(224, 55),
    g = glass.getContext('2d')!
  g.translate(0, 14)
  const b = brush(g)
  const shade = (h: string) => mix(h, ink, [0, 0.4, 0.79][f.tint])
  const sky = shade('#746785')
  for (const a of [q, d, screen]) b.poly(sky, ...a)
  g.globalCompositeOperation = 'source-atop'
  b.poly(shade('#373d5d'), 0, -5, 200, -5, 200, 7, 128, 10, 75, 9, 0, 15)
  b.poly(shade('#998298'), 21, 24, 53, 12, 116, 8, 157, 15, 164, 29, 30, 27)
  b.poly(shade('#565471'), 32, 24, 80, 11, 101, 10, 68, 29)
  b.poly(shade('#3b3e60'), 106, 28, 133, 10, 172, 26, 168, 32)
  b.poly(shade('#797593'), 0, 4, 91, 4, 63, 14, 30, 14)
  b.poly(shade('#e9a29e'), 0, 21, 91, 18, 119, 15, 163, 15, 163, 28, 0, 28)
  b.poly(shade('#363650'), 0, 18, 49, 21, 69, 21, 83, 23, 126, 21, 159, 18, 169, 30, 0, 30)
  b.line(shade('#9393af'), 98, 7, 128, 12, 151, 27)
  b.poly(trim, 60, 26, 74, 20, 91, 20, 98, 25, 97, 28)
  b.poly(trim, 99, 27, 105, 19, 104, 15, 105, 13, 112, 13, 114, 15, 112, 19, 118, 25)
  b.line(shade('#676284'), 105, 14, 110, 14, 112, 16)
  b.line(trim, 130, 21, 134, 25, 138, 26)
  if (f.cage) {
    const c = f.cage === 1 ? ice : '#ff3844'
    b.poly(c, 56, 4, 61, 4, 91, 26, 86, 26)
    b.poly(c, 60, 25, 86, 5, 90, 5, 65, 25)
    b.poly(c, 102, 5, 123, 6, 137, 26, 134, 26, 121, 8, 102, 8)
  }
  g.globalAlpha = 0.45
  for (const [x, w] of [
    [85, 6],
    [94, 2],
    [125, 6],
    [134, 2],
    [147, 14],
  ])
    b.poly(shade('#d0d5f7'), x, 3, x + w, 3, x + w - 26, 29, x - 26, 29)
  ctx.drawImage(glass, 0, -14)
  for (const a of [q, d, screen]) line(ink, ...a, a[0], a[1])
  if (id !== 'mx5') {
    line(ink, q[0], q[1] + 1, d[0], d[1] + 1, d[d.length - 2] + 2, d[d.length - 1] + 1)
    line(hot, q[0], q[1] + 2, d[0], d[1] + 2, d[d.length - 2] + 2, d[d.length - 1] + 2)
    line(steel, q[0], q[1] - 1, q[2], q[3], q[4], q[5])
    line(steel, d[0] + 1, d[1] - 1, d[2] + 1, d[3] + 1, d[4], d[5] + 1)
    poly(trim, q[q.length - 2], q[q.length - 1], q[q.length - 4], q[q.length - 3], d[2], d[3], d[0], d[1])
    line(ink, d[2] - 2, d[3], d[0] - 2, d[1])
    if (golf || e30 || id === '190e') {
      line(ink, d[4] - 1, d[5] - 1, d[4] + 2, d[5] - 1, screen[6], screen[7])
      line(ink, q[0] - 9, q[1], q[2] - 4, q[3] - 1)
      line(steel, q[0] - 8, q[1], q[2] - 3, q[3] - 1)
    }
  } else {
    poly(trim, 68, 27, 71, 16, 74, 14, 81, 14, 85, 17, 85, 27)
    box(steel, 73, 16, 8, 2)
    line(steel, 108, 20, 115, 26)
    box(trim, 120, 23, 7, 5)
    if (f.cage) {
      const color = f.cage === 1 ? ice : '#fc3541'
      line(color, 59, 26, 69, 11, 78, 11, 80, 13)
      line(color, 61, 26, 70, 12, 77, 12, 78, 13)
    }
  }
  const m = d[d.length - 2] - 10
  poly(ink, m + 2, s, m + 2, s - 6, m + 11, s)
  box(ink, m - 3, s - 7, 10, 6)
  box([enamel, trim, '#9b909d'][f.mirrors], m - 2, s - 6, 9, 4)
  box([hot, steel, ice][f.mirrors], m - 2, s - 6, 7)
  box(ink, m - 2, s - 3, 6)
  box(hot, m + 6, s - 3)
  // Bumpers, tail lamps, fogs and headlamps.
  const amber = f.lights === 2 ? '#bbfaff' : '#ff922f'
  const lens = [ice, '#fff37c', '#86efff'][f.lights]
  if (civic || supra) {
    poly(ink, 4, 31, 16, 30, 22, 32, 14, 37, 4, 37)
    poly('#910721', 4, 32, 16, 31, 20, 32, 14, 36, 4, 36)
    line('#ff5c4a', 6, 32, 15, 32, 11, 34, 5, 34)
    box(amber, 5, 35, 6)
    poly(ink, 201, 34, 212, 34, 221, 38, 222, 42, 214, 41, 207, 39)
    poly(steel, 205, 35, 212, 35, 220, 38, 221, 41, 210, 39)
    line(lens, 206, 35, 211, 36, 218, 40, 221, 40)
    line(ice, 213, 36, 220, 39)
  } else {
    const l = golf ? 10 : nissan ? 12 : id === 's13' ? 20 : 15
    box(ink, 3, 29, l, 10)
    box('#87061a', 4, 30, l - 2, 8)
    box('#f63531', 4, 30, l - 3, 6)
    box(amber, 5, 30, l - 4, 2)
    box('#ff8c60', 5, 33, l - 5, 1)
    box('#ffd3a0', 5, 30, 5)
    box('#ffc2bd', 6, 35, 4)
    if (nissan) {
      disc(ink, 9, 33, 4)
      disc('#db0028', 9, 33, 3)
      disc('#ff7856', 9, 33, 2)
    }
    line(wine, 18, 29, 19, 33, 18, 38, 5, 38)
    const w = golf ? 5 : e30 ? 10 : nissan ? 17 : 14
    const lX = 222 - w
    poly(ink, lX, 33, 221, 33, 222, 41, lX + 2, 41)
    box(steel, lX + 1, 34, w - 2, 6)
    box(amber, lX + 1, 35, w - 5, 4)
    box('#ffdb84', lX + 1, 35, w - 6)
    box(lens, 219, 34, 3, 6)
    box(ice, 220, 34, 2, 2)
    line(wine, 208, 33, lX + 1, 33)
  }
  // Tail-lamp clusters and bumper moulds differ by family.
  if (has(id, 'civic2 ibiza leon s3 golf4 astrag')) {
    poly(ink, 4, 24, 10, 25, 15, 37, 4, 38)
    poly('#df1231', 5, 25, 10, 27, 13, 36, 5, 37)
    line('#ff8c56', 5, 27, 9, 28, 11, 30, 5, 30)
    line('#ffb193', 5, 32, 12, 32)
  }
  if (has(id, '205 106 kadett corsaa')) {
    box(ink, 3, 28, 8, 11)
    box('#aa0037', 4, 29, 6, 9)
    box('#ff392f', 4, 33, 6, 3)
    box(amber, 4, 29, 6, 3)
    line(steel, 5, 25, 14, 10)
    if (id === '205') {
      poly(ink, 13, 19, 19, 7, 23, 7, 19, 19)
      box('#ccc6b7', 16, 15, 4)
      box('#f75145', 17, 12, 4)
    }
  }
  if (id === 'r5') {
    poly(ink, 3, 36, 15, 1, 18, 1, 13, 36)
    poly('#bc002c', 4, 33, 15, 4, 16, 5, 10, 33)
    line(amber, 7, 26, 12, 24)
    poly(trim, 18, 22, 23, 10, 42, 10, 38, 22)
    for (let i = 0; i < 5; i++) box(steel, 21 + i, 20 - 2 * i, 15)
    line('#f4bca4', 63, 46, 99, 46, 119, 51, 140, 51)
    line('#eb4449', 66, 48, 98, 48, 118, 53, 140, 53)
  }
  if (has(id, 's13 ae86 calibra r32')) {
    box(ink, 3, 29, 17, 9)
    box('#9c102a', 4, 30, 15, 7)
    box('#ff5249', 4, 31, 14, 2)
    box(amber, 4, 34, 10)
    if (id === 'r32') {
      disc(ink, 11, 33, 4)
      disc('#ed223c', 11, 33, 3)
      disc('#ffa26b', 11, 33, 2)
    }
  }
  if (has(id, 'rx7 mx5')) {
    box(ink, 3, 30, 17, 9)
    disc(ink, 20, 34, 4)
    disc('#a20a37', 17, 34, 3)
    disc('#ff6740', 17, 34, 2)
    disc('#ab0025', 8, 34, 3)
    disc('#f4201a', 8, 34, 2)
    line('#fff0d9', 8, 33, 9, 33)
    if (id === 'rx7') {
      poly(ink, 150, 38, 156, 39, 158, 52, 153, 49)
      line(hot, 149, 38, 152, 50, 157, 53)
    }
  }
  if (has(id, 'mx5 ae86 rx7')) {
    const u = id === 'mx5' ? 194 : 198
    poly(ink, u, 32, u + 5, 25, u + 13, 26, u + 14, 35)
    poly(mid, u + 2, 32, u + 6, 26, u + 10, 27, u + 11, 34)
    line(hot, u + 4, 29, u + 6, 26, u + 10, 27)
    box(lens, u + 11, 27, 2, 6)
    box(ink, 207, 36, 13, 5)
    box(amber, 213, 37, 6, 2)
    box(lens, 208, 37, 5, 2)
  }
  if (has(id, 's15 s14 integra sti')) {
    poly(ink, 201, 33, 214, 34, 222, 39, 220, 41, 210, 40)
    poly('#9198ae', 204, 34, 213, 35, 221, 39, 219, 40, 211, 39)
    line(lens, 207, 35, 212, 36, 217, 39, 220, 39)
    box(amber, 205, 35, 4, 2)
  }
  if (has(id, '330i m3e46 m5 m3e36')) {
    box('#9ea3bb', 210, 34, 11, 5)
    line(ice, 211, 35, 216, 35)
    box(lens, 217, 35, 4, 4)
    box(amber, 211, 37, 4, 2)
    if (id === 'm3e46') {
      box(ink, front - 32, 34, 12, 4)
      box(steel, front - 31, 35, 10, 2)
      box('#48a6f2', front - 31, 35, 2, 2)
      box('#dd2d59', front - 29, 35, 2, 2)
    }
  }
  if (id === '190e') {
    box(ink, 4, 29, 16, 10)
    for (let i = 0; i < 4; i++) box(i === 0 ? amber : '#ff4f43', 4, 30 + 2 * i, 15)
    box(steel, 8, 44, 204, 10)
    box('#81838c', 8, 44, 204, 2)
    box(ink, 8, 53, 204, 2)
    box(ink, 214, 30, 8, 10)
    box(amber, 215, 31, 5, 8)
    box(lens, 220, 31, 2, 8)
    line('#e1e4fa', 220, 30, 220, 27)
    disc(steel, 220, 26, 1)
  }
  if (id === 'ae86') {
    box(trim, 3, 42, 219, 14)
    box(steel, 3, 43, 219)
    box(mid, 3, 46, 219, 2)
    box(ink, 4, 55, 218, 3)
    for (let i = 0; i < 13; i++) box(ink, 100 + i * 3, 37 + (i % 2), 2, 3 - (i % 2))
  }
  if (id === 'sti' || id === 'evo') {
    poly(ink, 166, 27, 174, 23, 184, 23, 185, 28)
    poly(sun, 169, 27, 175, 24, 182, 24, 182, 27)
    box(ink, 182, 24, 3, 4)
    box(hot, 176, 24, 6)
    if (id === 'evo') {
      line(ink, 73, 54, 93, 46, 132, 46, 117, 49, 85, 54)
      line('#e93847', 87, 52, 102, 47, 139, 47)
      box('#ededff', 116, 50, 21)
    }
  }
  if (id === 'rs4' || id === 'leon') {
    const x = id === 'rs4' ? 46 : 34
    line(trim, x, 5, x - 3, s - 2, x - 1, s - 2, x + 2, 5)
    if (id === 'rs4') {
      line(ink, 34, 2, 38, -2, 92, -2, 98, 0, 97, 1)
      line(steel, 35, 3, 39, -1, 90, -1)
    }
  }
  // Smoked covers and LED strips follow the shape of the original cluster.
  if (f.tail) {
    const led = f.tail === 2
    const lens = led ? '#740d30' : '#291a2b'
    const lensEdge = led ? '#ff223f' : '#9e3449'
    const high = led ? '#fff5cd' : '#7a586a'
    if (id === 'r5') {
      poly(lens, 4, 34, 15, 4, 16, 5, 10, 34)
      line(lensEdge, 6, 33, 15, 6)
      for (let i = 0; i < 6; i++) box(high, 8 + i, 31 - 4 * i, 2)
    } else if (has(id, 'civic2 ibiza leon s3 golf4 astrag')) {
      poly(lens, 5, 25, 10, 27, 13, 36, 5, 37)
      line(lensEdge, 6, 27, 6, 36, 12, 35, 10, 30)
      for (let i = 0; i < 3; i++) box(high, 7, 30 + 2 * i, 3 + i)
    } else if (nissan || has(id, 'rx7 mx5')) {
      const rx = has(id, 'mx5 rx7')
      box(lens, 4, 30, rx || id === 'r32' ? 15 : 10, 7)
      for (const x of rx ? [8, 17] : [id === 'r32' ? 11 : 9]) {
        disc(ink, x, 33, 4)
        disc(lensEdge, x, 33, 3)
        disc(lens, x, 33, 2)
        box(high, x - 2, 31, 2)
        box(high, x + 1, 35, 2)
      }
    } else if (civic || supra) {
      poly(lens, 4, 32, 16, 31, 20, 32, 14, 36, 4, 36)
      line(lensEdge, 5, 32, 18, 32, 14, 35, 5, 35)
      for (let i = 0; i < 4; i++) box(high, 5 + 3 * i, 33, 2)
    } else {
      const width = has(id, '205 106 kadett corsaa')
        ? 6
        : golf
          ? 8
          : has(id, 's13 ae86 calibra 190e')
            ? 15
            : 13
      box(lens, 4, 30, width, 8)
      box(lensEdge, 4, 31, width, 2)
      box(lensEdge, 4, 35, width)
      for (let i = 0; i < width - 1; i += 3) box(high, 4 + i, 31, 2)
      if (!led) box(steel, 4, 30, width)
    }
  }
  box(ink, 1, 40, 21, 5)
  box(steel, 2, 40, 21)
  box(trim, 2, 41, 18, 2)
  box(ink, 207, 42, 17, 5)
  box(steel, 208, 42, 15)
  box(trim, 210, 43, 13, 2)
  if (golf || e30 || id === '190e') {
    box(amber, 215, 43, 7, 2)
    box('#ffed96', 217, 43, 4)
  }
  line(sun, 2, 45, 19, 45)
  line(hot, 206, 47, 221, 47)
  box(ink, 214, 50, 8, 4)
  box(f.lights === 1 ? '#fbc828' : '#98a8c0', 216, 51, 5, 2)
  box(ink, 212, 55, 9, 2)
  if (!supra && id !== 'm3e46') {
    box(wine, front - 27, 36, 5, 3)
    box(amber, front - 26, 36, 4, 2)
    box('#fff1aa', front - 26, 36, 2)
  }
  if (kit) {
    for (const [x, w] of [
      [2, 25],
      [rear + 14, front - rear - 28],
      [front + 14, 223 - front - 14],
    ]) {
      box(dark, x, 55, w, 7)
      box(mid, x, 55, w, 5)
      box(enamel, x, 56, w, 2)
      box(hot, x, 55, w)
      box(ink, x - 1, 61, w + 2, 2)
      box(steel, x, 61, w)
    }
    line(dark, front - 31, 54, front - 23, 47, front - 20, 47)
    line(hot, front - 31, 55, front - 23, 48, front - 20, 48)
  }
  const a = f.kit === 2 ? 3 : id === 'm3e30' ? 2 : 0
  if (performance && f.kit === 1) {
    box(ink, 2, 55, 19, 8)
    box(ink, rear + 15, 55, front - rear - 30, 8)
    box(steel, rear + 15, 57, front - rear - 30)
    box(ink, front + 20, 55, 223 - front - 20, 8)
  }
  if (f.bumper === 1) {
    // Thick impact mouldings, recessed fog lamp, rubber mud flaps.
    box(ink, -2, 40, 25, 7)
    box(steel, -1, 41, 23)
    box(trim, -1, 42, 21, 3)
    box(ink, 205, 42, 22, 10)
    box(steel, 206, 43, 20)
    box(trim, 206, 44, 19, 6)
    box(ink, 209, 46, 16, 5)
    box('#ffe477', 217, 46, 7, 4)
    box(ice, 220, 46, 4, 2)
    box(amber, 209, 46, 5, 2)
    line(sun, 203, 52, 224, 52, 221, 56)
    for (const x of [rear, front]) {
      poly(ink, x - 19, 53, x - 15, 53, x - 17, 65, x - 21, 65)
      line('#ce2745', x - 20, 63, x - 18, 63)
    }
  } else if (f.bumper === 2) {
    // Brake duct, splitter with end plate, and diffuser vanes.
    poly(ink, 201, 45, 223, 45, 226, 60, 230, 60, 230, 63, 198, 63)
    poly(mid, 202, 46, 222, 46, 225, 59, 201, 59)
    line(hot, 201, 46, 222, 46, 224, 51)
    poly(ink, 210, 48, 221, 48, 219, 55, 207, 55)
    box(steel, 211, 50, 9)
    box(steel, 210, 53, 8)
    line(sun, 208, 56, 219, 56, 221, 54)
    box(steel, 200, 60, 30)
    box(ice, 221, 60, 9)
    line(ink, 217, 58, 224, 53, 224, 60)
    poly(ink, 3, 54, 23, 54, 27, 63, 11, 63)
    line(steel, 6, 55, 23, 55)
    for (let i = 0; i < 3; i++) line(steel, 9 + i * 5, 57, 12 + i * 5, 62)
  }
  if (f.skirts) {
    const l = rear + 16,
      r = front - 16,
      carbon = f.skirts === 2
    poly(ink, l, 53, r, 53, r, 63, l, 63)
    poly(carbon ? trim : mid, l + 1, 54, r - 1, 54, r - 1, 61, l + 1, 61)
    line(carbon ? steel : hot, l + 1, 54, r - 1, 54)
    line(carbon ? '#909bae' : sun, l, 61, r, 61)
    poly(ink, l, 54, l + 16, 59, r - 21, 59, r, 55, r, 60, l, 60)
    if (carbon) for (let i = l + 17; i < r - 20; i += 5) line(steel, i, 57, i + 2, 55)
    else line(enamel, l + 5, 54, l + 16, 58, r - 21, 58, r - 5, 54)
  }
  for (const x of [rear, front]) {
    const radius = 18 + a
    const rim = [
      x - radius,
      59,
      x - radius,
      49,
      x - 15 - a,
      42,
      x - 11 - a,
      38,
      x - 6 - a,
      36,
      x + 6 + a,
      36,
      x + 11 + a,
      38,
      x + 15 + a,
      42,
      x + radius,
      49,
      x + radius,
      59,
    ]
    poly(golf ? trim : low, ...rim)
    for (const [dy, c] of [
      [1, mid],
      [0, enamel],
      [-1, sun],
    ] as const) {
      line(golf ? steel : c, ...rim.map((p, i) => (i % 2 ? p + dy : p)))
    }
    if (!golf) line(hot, x - 13, 39, x - 7, 36, x + 6, 36, x + 10, 37)
    if (f.kit === 2) {
      line(ink, ...rim)
      for (const [dx, y] of [
        [-18, 47],
        [-12, 40],
        [0, 38],
        [12, 40],
        [18, 47],
      ])
        box('#c1b6bb', x + dx, y)
    }
    if (f.fender) {
      const rivets = f.fender === 2
      const r = 22 + (kit === 2 ? 2 : 0)
      const outer = [
        x - r,
        60,
        x - r,
        48,
        x - 17,
        38,
        x - 10,
        34,
        x + 10,
        34,
        x + 17,
        38,
        x + r,
        48,
        x + r,
        60,
      ]
      poly(rivets ? trim : mid, ...outer)
      line(ink, ...outer)
      line(
        rivets ? steel : hot,
        x - r + 1,
        54,
        x - r + 1,
        48,
        x - 16,
        39,
        x - 10,
        35,
        x + 10,
        35,
        x + 16,
        39,
        x + r - 1,
        48,
        x + r - 1,
        54,
      )
      line(
        rivets ? '#66647e' : sun,
        x - 18,
        59,
        x - 18,
        49,
        x - 13,
        41,
        x - 7,
        37,
        x + 7,
        37,
        x + 13,
        41,
        x + 18,
        49,
        x + 18,
        59,
      )
      if (rivets)
        for (const [dx, y] of [
          [-20, 50],
          [-15, 40],
          [-8, 36],
          [8, 36],
          [15, 40],
          [20, 50],
        ]) {
          box(ink, x + dx, y, 2, 2)
          box(ice, x + dx, y)
        }
    }
    disc(ink, x, 55, 17)
    box(ink, x - 17, 54, 35, kit ? 9 : 6)
    if (kit) box(ink, x - 15, 60, 31, 3)
  }
  // Factory lip, optional ducktail or supported track wing.

  const h = id === 'escort' ? 22 : ht ? roofY + 4 : id === 'mx5' ? 27 : top[3] - 2
  const k = id === 'escort' ? 5 : id === 'compact' ? 31 : ht ? Math.max(top[4], top[6]) : 4
  if (f.wing === 0 && has(id, 'supra rx7')) {
    poly(ink, 4, 28, 2, 14, 4, 11, 11, 10, 24, 10, 25, 14, 12, 15, 13, 25)
    poly(enamel, 5, 27, 3, 14, 6, 12, 23, 11, 24, 13, 9, 14, 12, 25)
    line(hot, 5, 23, 4, 15, 6, 12, 18, 11)
  } else if (f.wing === 2 || (!f.wing && winged)) {
    const H = id === 'escort' ? 5 : ht ? Math.max(-12, h - 6) : h - (id === 'm3e30' ? 7 : 11)
    const color = f.wing === 2 ? trim : enamel
    poly(ink, k + 2, H, k + 6, H, k + 14, h + 1, k + 7, h + 1)
    poly(color, k + 3, H, k + 5, H, k + 12, h, k + 8, h)
    box(ink, k - 9, H - 3, 22, 5)
    box(color, k - 8, H - 2, 20, 3)
    box(f.wing === 2 ? steel : hot, k - 7, H - 2, 17)
    if (f.wing === 2) {
      box(ink, k - 10, H - 4, 9, 7)
      box(steel, k - 9, H - 3, 7)
    }
  } else if (f.wing === 1) {
    poly(ink, k - 10, h - 6, k + 12, h - 2, k + 12, h + 2, k - 2, h + 3)
    poly(enamel, k - 8, h - 5, k + 11, h - 1, k + 10, h + 1, k - 1, h + 2)
    line(hot, k - 7, h - 5, k + 9, h - 2)
  } else if (ht) {
    poly(ink, k - 9, h - 3, k + 9, h - 2, k + 9, h + 1, k, h + 2)
    poly(sun, k - 7, h - 2, k + 8, h - 1, k + 6, h + 1, k, h + 1)
  } else if (e30) {
    box(ink, 3, 23, 15, 3)
    box(steel, 3, 23, 12)
  }
}

// Three-pixel matrix lettering stays legible at garage scale.
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789- '
const letters = [
  '25755',
  '65656',
  '34443',
  '65556',
  '74647',
  '74644',
  '34553',
  '55755',
  '72227',
  '11152',
  '55655',
  '44447',
  '57755',
  '57555',
  '25552',
  '65644',
  '25573',
  '65655',
  '34216',
  '72222',
  '55557',
  '55552',
  '55775',
  '55255',
  '55222',
  '71247',
  '75557',
  '26227',
  '71647',
  '71217',
  '55711',
  '74617',
  '34757',
  '71122',
  '75757',
  '75716',
  '00700',
  '00000',
]
function drawPlate(ctx: Ctx, text: string, width: number) {
  const name = text.slice(0, 9),
    { box } = brush(ctx)
  ctx.save()
  ctx.translate(3, 46)
  box(ink, 0, 0, width, 8)
  box('#e4dfd1', 1, 1, width - 2, 6)
  box('#4056a5', 1, 1, 2, 6)
  ctx.translate(4, 1.5)
  ctx.scale((width - 5) / Math.max(4, name.length * 4), 1)
  for (let i = 0; i < name.length; i++) {
    const rows = letters[alphabet.indexOf(name[i])] || letters[37]
    for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) if (+rows[y] & (4 >> x)) box(ink, i * 4 + x, y)
  }
  ctx.restore()
}

function rim(ctx: Ctx, r: number, design: number, angle: number, width: number, offset: number) {
  const { box, disc, line } = brush(ctx)
  const gold = design === 2
  const shade = gold ? '#936136' : '#68718b'
  const metal = gold ? '#e5924a' : '#a3afbf'
  const light = gold ? '#ffde88' : '#e2e8fa'
  disc(ink, 18, 18, 16)
  disc('#232137', 18, 18, 15)
  disc('#141423', 18, 19, 14)
  disc('#0d0e19', 18, 18, r + 1)
  disc('#9a9daf', 18, 18, r)
  disc('#545774', 18, 19, r - 1)
  disc('#eee9ee', 18, 20, r - 2)
  if (width) {
    // The wider barrel has an extra machined step around the spoke face.
    disc(shade, 18, 18, r - 1)
    disc(light, 18, 19, r - 2)
    r -= width
    disc(shade, 18, 18, r - 1)
  }
  disc('#181827', 18, 18, r - 2)
  disc('#3b3b50', 18, 18, r - 4)
  box('#ec4331', 10, 16, 2, 6)
  const spokes = design === 1 ? 6 : design === 2 ? 5 : 10
  for (let i = 0; i < spokes; i++) {
    const a = angle + (i * Math.PI * 2) / spokes
    const x = 18 + Math.sin(a) * (r - 3),
      y = 18 + Math.cos(a) * (r - 3)
    const col = y < 17 ? light : metal
    if (design === 0) {
      line(shade, 19, 18, x + 1, y)
      line(metal, 18, 18, x, y)
      line(col, 18 + Math.sin(a) * 5, 18 + Math.cos(a) * 5, x - Math.cos(a) * 2, y + Math.sin(a) * 2)
    } else {
      line(shade, 19, 19, x + 1, y + 1)
      line(col, 19, 18, x + 1, y)
      line(metal, 18, 18, x, y)
      line(light, 18, 17, x, y - 1)
    }
  }
  disc(shade, 18, 18, 4)
  disc(light, 18, 18, 3)
  disc(metal, 18, 19, 2)
  disc(trim, 18, 18, 1)
  box(gold ? '#e25318' : '#51afe9', 18, 18)
  for (const [x, y] of [
    [15, 18],
    [21, 18],
    [18, 15],
    [18, 21],
  ])
    box(trim, x, y)
  box(ice, 15, 18 - r, 7)
  box(ice, 16, 18 + r, 5)
  box('#adacc0', 18 + r, 15, 1, 7)
  box(ice, 18 - r, 17, 1, 3)
  if (offset) {
    // Raised rim face catches light beyond the wheel-arch shadow.
    line(metal, 18 - r, 15, 21 - r, 11, 15, 18 - r, 21, 18 - r, 15 + r, 11, 18 + r, 15)
    box(light, 13, 18 - r, 11)
    if (offset === 2) {
      line(ice, 18 - r, 16, 21 - r, 12, 14, 19 - r, 22, 19 - r, 15 + r, 12, 18 + r, 16)
      box(metal, 12, 17 + r, 12)
    }
  }
}

export function drawCar(
  ctx: Ctx,
  car: Car,
  x: number,
  y: number,
  width: number,
  rotation = 0,
  bounce = 0,
  flame = false,
) {
  const scale = width / 224
  const profile = shapes[car.id] || shapes.e30
  const look = car.look
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.translate(Math.round(x - width / 2), Math.round(y))
  ctx.scale(scale, scale)
  // Contact patches remain locked to the tarmac while suspension moves the shell.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = 'rgba(6,5,16,.26)'
    ctx.beginPath()
    ctx.ellipse(111, -2, 121 - i * 6, 7 - i * 0.78, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  const up = Math.round(-(car.tune.height || 0) * 0.05 + bounce)
  const shellKey = [
    car.id,
    look.color,
    look.wing,
    look.kit,
    look.tint,
    look.decal,
    look.hood,
    look.lights,
    look.finish,
    look.exhaust,
    look.cage,
    look.mirrors,
    look.tail,
    look.bumper,
    look.skirts,
    look.fender,
  ].join('/')
  const body = cached(shellKey, 248, 96, (c) => paintBody(c, car, profile))
  ctx.drawImage(body, -8, up - 86)
  ctx.save()
  ctx.translate(0, up - 70)
  if (look.plate) drawPlate(ctx, look.plate, Math.min(24, profile.wheels[0] - 22))
  if (car.damage >= 25) {
    const { box, line } = brush(ctx)
    line('#9a8188', 129, 46, 141, 44, 138, 46, 147, 45)
    line('#363047', 133, 49, 139, 47, 145, 47)
    box(steel, 141, 48, 2)
    if (car.damage >= 50) {
      box('#95544b', 71, 54, 10, 3)
      box('#673c3d', 74, 52, 5, 4)
      box('#a35c3c', 79, 51, 2, 3)
      line(steel, 77, 52, 78, 56, 89, 55)
      line('#342936', 112, 21, 115, 17, 116, 14, 121, 13)
      line('#bacadb', 113, 21, 116, 17, 117, 14, 122, 13)
      line('#daebf9', 116, 17, 120, 18, 121, 22)
      box('#443c4a', 219, 35, 3, 5)
    }
  }
  if (rotation && look.finish !== 1) {
    const { box } = brush(ctx)
    const p = Math.round(235 - ((rotation * 4) % 254))
    if (p >= 1 && p <= 208) {
      ctx.globalAlpha *= 0.5
      box('#fffcca', p, 32, 8)
      box('#fffcca', p + 8, 31, 5)
      box('#ffede6', p + 12, 31, 2, 2)
      if (p > 78 && p < 145) box('#ffede6', p - 4, 38, 5)
    }
  }
  ctx.restore()
  const phase = (32 - (Math.round((rotation * 16) / Math.PI) % 32)) % 32
  const wheel = cached(
    ['r', look.rims, look.radius, phase, look.rimWidth, look.spacers].join(':'),
    36,
    36,
    (c) => rim(c, 11 + look.radius, look.rims, (phase * Math.PI) / 16, look.rimWidth, look.spacers),
  )
  const camber = Math.round((car.tune.camber || 0) * -0.6)
  for (const center of profile.wheels) {
    ctx.drawImage(wheel, center - 18, -34, 36, 36 - camber)
    if (camber) {
      const { box } = brush(ctx)
      box(ink, center - 7, -3 - camber, 15, camber + 3)
      box('#292333', center - 4, -camber, 9)
    }
  }
  if (flame) {
    const { poly } = brush(ctx)
    const length = 19 + Math.round(Math.random() * 17)
    const y = up - 14
    poly('#fa4820', -2, y - 2, -length, y - 4, -length + 13, y, -length + 6, y + 4, -2, y + 1)
    poly('#ffb338', -4, y - 2, -length + 8, y - 2, -15, y, -16, y + 2, -4, y + 1)
    poly('#fffacf', -3, y - 1, -14, y, -3, y + 1)
  }
  ctx.restore()
}

export function wheelCenters(id: string): number[] {
  return (shapes[id] || shapes.e30).wheels
}
