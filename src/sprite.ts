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
      if (!Number.isFinite(x + y + u + v)) continue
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
import type {Shape} from './profiles/types'
import {bmw} from './profiles/bmw'
import {euro} from './profiles/euro'
import {japan} from './profiles/japan'
import {opel} from './profiles/opel'
const shapes: Record<string, Shape> = {...bmw,...euro,...japan,...opel}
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
// Vinyl data is separate from sprites. A bounded cache keeps edits instant and
// lets imported cars load their artwork without retaining a full-size bitmap.
const liveries = new Map<string, HTMLCanvasElement | HTMLImageElement>()
function remember(key: string, value: HTMLCanvasElement | HTMLImageElement) {
  if (liveries.size >= 16) liveries.delete(liveries.keys().next().value!)
  liveries.set(key, value)
}
export function setLivery(car: Car, canvas: HTMLCanvasElement) {
  const snapshot = slab(224, 70)
  const paint = snapshot.getContext('2d')!
  paint.imageSmoothingEnabled = false
  paint.drawImage(canvas, 0, 0, 224, 70)
  const key = snapshot.toDataURL('image/png')
  car.look.livery = key
  remember(key, snapshot)
}
function vinyl(key?: string) {
  if (!key || !key.startsWith('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAOAAAABG')) return
  const prior = liveries.get(key)
  if (prior instanceof HTMLCanvasElement) return prior
  if (prior) return prior.complete && prior.naturalWidth === 224 && prior.naturalHeight === 70 ? prior : undefined
  const img = new Image()
  remember(key, img)
  img.src = key
  return undefined
}

// Sample the profile contour where the bonnet crosses each accessory.
// Pop-up headlights have their own hinges forward of the leading edge.
function bonnetY(p:Shape,x:number) {
  const edge=p.top
  for(let i=2;i<edge.length;i+=2){
    if(edge[i-2]<=x&&x<=edge[i]&&edge[i]>edge[i-2]){
      return Math.round(edge[i-1]+(x-edge[i-2])*(edge[i+1]-edge[i-1])/(edge[i]-edge[i-2]))
    }
  }
  return p.sill
}
const bonnetEnd=(id:string)=>has(id,'ae86 rx7 mx5 mr2')?194:215

function paintBody(ctx: Ctx, car: Car, profile: Shape, art?: CanvasImageSource) {
  ctx.translate(8, 31)
  const { box, disc, poly, line } = brush(ctx)
  const { id, look: f } = car
  const golf = has(id, 'golf r5 205 corsaa')
  const saloon = profile.saloon
  const ht = has(
    id,
    'golf golf3 golf4 astraf astrag corsaa corsab ibiza leon rs4 s3 205 106 r5 clio civic civic2 compact kadett escort polo fiesta 306 scirocco rs2 ibiza6l focus crx',
  )

  const performance = has(id, 'm3e30 m3e36 m3e46 evo sti s15 rx7 r34 golf4 escort s3 rs4 m5e34 quattro sierra celica s2000 350z c36 corrado 2002 omega rs2 focus 300zx mr2 e500')
  const kit = f.kit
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

  const body = [...top, ...profile.bottom ?? [ 222, 44, 221, 55, 218, 58, 210, 59, 25, 59, 4, 56, 1, 53, 1, 44]]
  // Shadowed chassis, exhaust, and base paint.
  box(ink, 21, 49, 185, 11)
  const stockTwin = !f.exhaust && has(id,'e30 m3e30 m3e36 m3e46 325i 328i 330i m5 m5e34')
  const pipes = f.exhaust === 1 || stockTwin ? 2 : 1,
    size = f.exhaust === 2 ? 5 : stockTwin ? 2 : 3
  for (let i = 0; i < pipes; i++) {
    const y = 54 + i * 3
    box(ink, -2, y, 16, size + 1)
    box(f.exhaust === 2 ? '#6274d5' : steel, -1, y, 9, size)
    box(f.exhaust === 2 ? '#3ad9ec' : '#ccc9da', 0, y, 6)
    box(ink, -2, y + 1, 2, size - 1)
  }
  poly(wine, ...body)
  ctx.globalCompositeOperation = 'source-atop'
  box(mid, 2, -22, 220, 65)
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
  if(profile.strip?.length){
    const shift=(dy:number)=>profile.strip!.map((n,i)=>i%2?n+dy:n)
    line(steel,...profile.strip)
    line(ink,...shift(1))
    line(trim,...shift(2))
    line(sun,...shift(3))
  }
  line(wine, rear + 12, 53, front - 14, 53)
  box(mid, rear + 10, 54, front - rear - 20, 4)
  box(sun, rear + 12, 54, front - rear - 24)
  line(enamel, rear + 9, 57, front - 10, 57)
  // The paint is clipped to opaque panels, under the glass, seams,
  // factory badges, arches and interchangeable aero components.
  if (art) ctx.drawImage(art, 0, 0)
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
  if (rear>=49 || has(id,'325i 328i m3e36 330i 2002')){
    // Keep the filler behind the arch on short rear overhangs.
    const left=Math.min(22,rear-27)
    line(wine, left, 32, left+7, 32, left+7, 37, left, 37, left, 32)
    box(sun, left, 38, 8)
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
  line(ink, ...body, top[0], top[1])
  for (let i = 2; i < top.length - 2; i += 2) {
    const a = top[i],
      b = top[i + 1],
      u = top[i + 2],
      v = top[i + 3]
    if (a < u) line(hot, a, b + 1, u, v + 1)
  }
  if (q.length) {
    ctx.globalCompositeOperation = 'source-atop'
    line(glint, 75, roofY + 1, 99, roofY + 1)
    line(sun, 61, roofY + 3, 114, roofY + 3)
    ctx.globalCompositeOperation = 'source-over'
  }
  const hoodL=screen[4]+1,hoodR=bonnetEnd(id)
  const contourY=(x:number)=>bonnetY(profile,x)
  const ridge=[hoodL,hoodL+10,hoodL+23,hoodL+30,hoodR].map(x=>[x,contourY(x)])
  const path=(dy:number)=>ridge.flatMap(([x,y])=>[x,y+dy])
  ctx.globalCompositeOperation='source-atop'
  if (f.hood === 1) {
    poly(trim,...path(1),hoodR-3,contourY(hoodR)+3,hoodL,s+5)
    line(steel,...path(1))
    line('#85849d',hoodL+6,contourY(hoodL+6)+1,hoodL+16,contourY(hoodL+16)+1)
  } else {
    line(hot,...path(1))
  }
  line(dark,...path(3))
  if (f.hood === 2) {
    for(let i=0;i<3;i++){
      const x=hoodL+9+i*8,y=contourY(x)
      line(ink,x,y+2,x+2,y+1,x+6,y+1,x+4,y+2,x,y+2)
      line(hot,x,y+3,x+4,y+3)
    }
  }
  ctx.globalCompositeOperation='source-over'
  // Glass and the interior are clipped as a separate raster layer.
  const glass = slab(224, 65),
    g = glass.getContext('2d')!
  g.translate(0, 24)
  const b = brush(g)
  const shade = (h: string) => mix(h, ink, [0, 0.4, 0.79][f.tint])
  const sky = shade('#746785')
  for (const a of [q, d, screen]) if (a.length) b.poly(sky, ...a)
  g.globalCompositeOperation = 'source-atop'
  b.poly(shade('#373d5d'), 0, -5, 200, -5, 200, 7, 128, 10, 75, 9, 0, 15)
  b.poly(shade('#998298'), 21, 24, 53, 12, 116, 8, 157, 15, 164, 29, 30, 27)
  b.poly(shade('#565471'), 32, 24, 80, 11, 101, 10, 68, 29)
  b.poly(shade('#3b3e60'), 106, 28, 133, 10, 172, 26, 168, 32)
  b.poly(shade('#797593'), 0, 4, 91, 4, 63, 14, 30, 14)
  b.poly(shade('#e9a29e'), 0, 21, 91, 18, 119, 15, 163, 15, 163, 28, 0, 28)
  b.poly(shade('#363650'), 0, 18, 49, 21, 69, 21, 83, 23, 126, 21, 159, 18, 169, 30, 0, 30)
  b.line(shade('#9393af'), 98, 7, 128, 12, 151, 27)
  // Align the head restraints and far B-pillar to each actual door.
  // This layer stays inside the tinted glass, behind optional cage bars.
  if (q.length) {
    const post = d[0] - 11, seat = d[0] + 8, h = s - 12
    b.poly(shade('#42425c'), post, roofY, post+4, roofY, post+1, s, post-4, s)
    b.line(shade('#a493a2'), post+4, roofY, post+1, s)
    if (!has(id, 'mr2 crx 350z')) {
      const back = Math.round(q[0] + (post-q[0])*.43)
      b.poly(trim, q[0], s+1, back-6, s-5, back+6, s-5, back+18, s+1)
      b.box(shade('#27263e'), back-4, s-9, 9, 5)
      b.box(shade('#8e8198'), back-3, s-9, 7)
      b.box(trim, back-2, s-4, 5, 2)
    }
    if (profile.cabin) profile.cabin(b,shade)
    else {
      b.poly(trim, seat-7,s+1, seat-5,h+8, seat+3,h+7, seat+9,s+1)
      b.box(trim, seat-4,h,9,6)
      b.box(shade('#8a819a'), seat-3,h,7)
      b.box(shade('#49435b'), seat-3,h+1,5,3)
      b.box(trim,seat-2,h+6,5,2)
      const dash = d[d.length-2] - 18
      b.line(trim, dash,s-6, dash+3,s-1, dash+8,s)
      b.line(shade('#928199'), dash+1,s-6,dash+4,s-2)
    }
  }
  if (f.cage) {
    const c = f.cage === 1 ? ice : '#ff3844'
    b.poly(c, 56, 4, 61, 4, 91, 26, 86, 26)
    b.poly(c, 60, 25, 86, 5, 90, 5, 65, 25)
    b.poly(c, 102, 5, 123, 6, 137, 26, 134, 26, 121, 8, 102, 8)
  }
  g.globalAlpha = 0.45
  for (const [x, w] of [
    [d[0] - 21, 5],
    [d[0] - 13, 2],
    [d[0] + 30, 5],
    [d[0] + 38, 2],
    [screen[0] + 21, 12],
  ])
    b.poly(shade('#d0d5f7'), x, 3, x + w, 3, x + w - 26, 29, x - 26, 29)
  ctx.drawImage(glass, 0, -24)
  for (const a of [q, d, screen]) if (a.length) line(ink, ...a, a[0], a[1])
  if (q.length) {
    line(ink, q[0], q[1] + 1, d[0], d[1] + 1, d[d.length - 2] + 2, d[d.length - 1] + 1)
    line(hot, q[0], q[1] + 2, d[0], d[1] + 2, d[d.length - 2] + 2, d[d.length - 1] + 2)
    line(steel, q[0], q[1] - 1, q[2], q[3], q[4], q[5])
    line(steel, d[0] + 1, d[1] - 1, d[2] + 1, d[3] + 1, d[4], d[5] + 1)
    const right=Math.max(...q.filter((_,i)=>!(i%2)))
    poly(trim,right,q[1],right,Math.min(...q.filter((_,i)=>i%2)), d[2], d[3], d[0], d[1])
    line(ink, d[2] - 2, d[3], d[0] - 2, d[1])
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
  if (!f.mirrors && has(id, 'm3e36 m3e46 m5')) {
    // Two narrow supports instead of the standard triangular plinth.
    line(ink,m+1,s-3,m+7,s-1,m+10,s-1)
    line(ink,m+2,s-6,m+7,s-5,m+9,s-2)
    line(hot,m+3,s-5,m+6,s-4,m+8,s-2)
    poly(ink,m-6,s-5,m-3,s-8,m+2,s-8,m+5,s-5,m+4,s-2,m-5,s-2)
    poly(mid,m-5,s-5,m-2,s-7,m+2,s-7,m+4,s-5,m+3,s-3,m-5,s-3)
    line(hot,m-4,s-5,m-2,s-7,m+2,s-7)
  } else {
    poly(ink, m + 2, s, m + 2, s - 6, m + 11, s)
    box(ink, m - 3, s - 7, 10, 6)
    box([enamel, trim, '#9b909d'][f.mirrors], m - 2, s - 6, 9, 4)
    box([hot, steel, ice][f.mirrors], m - 2, s - 6, 7)
    box(ink, m - 2, s - 3, 6)
    box(hot, m + 6, s - 3)
  }
  // Bumpers, tail lamps, fogs and headlamps.
  const amber = f.lights === 2 ? '#bbfaff' : '#ff922f'
  const lens = [ice, '#fff37c', '#86efff'][f.lights]
  // Inner lens bands are rasterised inside the actual lamp silhouette;
  // the same polygon accepts tinted covers, LED strips and xenon optics.
  function lamp(p:number[],tail:boolean){
    const x0=Math.min(...p.filter((_,i)=>i%2===0)),x1=Math.max(...p.filter((_,i)=>i%2===0))
    const y0=Math.min(...p.filter((_,i)=>i%2)),y1=Math.max(...p.filter((_,i)=>i%2))
    const w=x1-x0,h=y1-y0
    const lensLayer=slab(w+2,h+2),g=lensLayer.getContext('2d')!
    g.translate(-x0,-y0)
    const b=brush(g)
    const smoked=tail&&f.tail===1,led=tail&&f.tail===2
    b.poly(tail?smoked?'#27253b':led?'#780729':'#a00c22':steel,...p)
    g.globalCompositeOperation='source-atop'
    if(tail){
      b.box(smoked?'#46384b':led?'#ae0724':'#fb312f',x0+1,y0+1,w-1,Math.ceil(h*.62))
      b.line(smoked?'#857188':led?'#ff5257':'#ffc5a0',x0,y0+2,x1,y0+1)
      if(!smoked&&!led)b.box('#ffe0b6',x0+1,y1-2,Math.max(3,Math.floor(w*.5)))
      if(led){
        b.line('#ff1136',x0+2,y0+2,x0+2,y1-2,x1,y1-3)
        for(let x=x0;x<x1;x+=3)b.box('#ffedd2',x,Math.floor(y0+h*.55),2)
      }
    }else{
      b.box(lens,x0,y0+2,w,Math.max(2,h-3))
      b.line(ice,x0,y0+1,x1,y0+2)
      b.box(f.lights===2?'#46c9ff':amber,x0+1,y0+1,Math.ceil(w*.22),h-2)
      b.box('#ffffff',x1-4,y0+1,3,h-2)
    }
    ctx.drawImage(lensLayer,x0,y0)
    // brush caches its last colour; drawImage preserves fillStyle
    line(ink,...p,p[0],p[1])
  }
  lamp(profile.head??[206,32,220,34,222,40,208,38],false)
  lamp(profile.tail??[4,26,17,28,16,36,3,36],true)
  profile.detail?.({line,box,poly,disc,ink,trim,steel,ice,mid,low,wine,dark,enamel,hot,sun,glint,lens,amber,f,rear,front,s,roofY})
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
    const tyre = profile.tyreRadius ?? 16
    const lift = (16-tyre)*2
    const radius = tyre + 2 + a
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
    ].map((v,i)=>i%2 && v<49 ? v+lift : v)
    poly(golf ? trim : low, ...rim)
    for (const [dy, c] of [
      [1, mid],
      [0, enamel],
      [-1, sun],
    ] as const) {
      line(golf ? steel : c, ...rim.map((p, i) => (i % 2 ? p + dy : p)))
    }
    if (!golf) line(hot, x - 13, 39+lift, x - 7, 36+lift, x + 6, 36+lift, x + 10, 37+lift)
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
    // Only the upper arch moves with the shell. The tyre itself must never
    // be duplicated below the contact patch by a lowered or pitching body.
    const opening=tyre+1
    for(let y=-opening;y<0;y++){
      const half=Math.round(Math.sqrt(opening*opening-y*y))
      box(ink,x-half,71-tyre+y,half*2+1)
    }
    box(ink, x-opening, 70-tyre, opening*2+1, tyre-(kit ? 7 : 10))
    if (kit) box(ink, x-(tyre-1), 60, tyre*2-1, 3)
  }
  // Factory lip, optional ducktail or supported track wing.

  // Wing supports must both sit behind the hatch hinge or the spoiler
  // would split when opening a compact's tailgate.
  const hinge=lids[id]
  const onRoof=ht&&id!=='escort'&&id!=='kadett'
  const h=onRoof?hinge[1]-1:hinge[hinge.length-1]-2
  const k=onRoof?Math.max(3,hinge[0]-15):4
  if(f.wing===2){
    const H = id === 'escort' ? 5 : onRoof ? h - 6 : h - (id === 'm3e30' ? 7 : 11)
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
  }
  // Damage travels with the actual doors and glass. Quantise the damage
  // stage in the sprite cache rather than repainting each percentage point.
  if(car.damage>=25){
    ctx.globalCompositeOperation='source-atop'
    const scuff=front-55
    line('#654757',scuff,46,scuff+12,44,scuff+9,46,scuff+18,45)
    line('#ceb8bb',scuff+2,46,scuff+7,45,scuff+12,45)
    line('#363047',scuff+4,49,scuff+10,47,scuff+16,47)
    box(steel,scuff+12,48,2)
    if(car.damage>=50){
      box('#95544b',71,54,10,3);box('#673c3d',74,52,5,4);box('#a35c3c',79,51,2,3)
      line(steel,77,52,78,56,89,55)
      // No side glass on the open-top Roadster.
      if(!has(id,'mx5 s2000')){
        line('#342936',112,21,115,17,116,14,121,13)
        line('#bacadb',113,21,116,17,117,14,122,13)
        line('#daebf9',116,17,120,18,121,22)
      }
      const lampY=(profile.head?.[3]||32)+1
      box('#443c4a',216,lampY,3,4)
      line('#808497',215,lampY+4,218,lampY+2,219,lampY)
    }
    if(car.damage>=75){
      poly(trim,205,49,214,44,222,48,218,58,208,55)
      line(steel,206,49,213,45,220,48,212,51,218,56)
      line('#b3b6c4',210,48,216,47,219,49)
      line(wine,203,52,208,47,216,55)
      line('#7a4349',20,49,24,46,26,45,32,41)
    }
    ctx.globalCompositeOperation='source-over'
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

function rim(ctx: Ctx, r: number, design: number, angle: number, width: number, offset: number,profile: Shape,gilded:boolean) {
  const { box, disc, line } = brush(ctx)
  const gold = design === 2 || (!design&&gilded)
  const shade = gold ? '#936136' : '#68718b'
  const metal = gold ? '#e5924a' : '#a3afbf'
  const light = gold ? '#ffde88' : '#e2e8fa'
  const tyre = profile.tyreRadius ?? 16
  disc(ink, 18, 18, tyre)
  disc('#232137', 18, 18, tyre-1)
  disc('#141423', 18, 19, tyre-2)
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
  box('#ec4331', 20-r, 16, 2, 5)
  const face = !design && profile.wheelFace
  if (face==='cover') {
    disc(metal,18,18,r-1)
    disc(shade,18,19,r-3)
    disc(light,18,18,r-4)
  }
  const spokes = design === 1 ? 6 : design === 2 ? 5 : (profile.spokes ?? 8)
  for (let i = 0; i < spokes; i++) {
    const a = angle + (i * Math.PI * 2) / spokes
    const x = 18 + Math.sin(a) * (r - 3),
      y = 18 + Math.cos(a) * (r - 3)
    const col = y < 17 ? light : metal
    if (design === 1) {
      // Swept six-spoke alloy, intentionally distinct from the factory six.
      const bendX=18+Math.sin(a+.28)*5, bendY=18+Math.cos(a+.28)*5
      line(shade,19,19,bendX+1,bendY+1,x+1,y+1)
      line(metal,18,18,bendX,bendY,x,y)
      line(light,18,17,bendX,bendY-1,x,y-1)
      line(col,19,18,bendX+1,bendY,x+1,y)
    } else if (face==='cover') {
      const x1=18+Math.sin(a)*(r-2), y1=18+Math.cos(a)*(r-2)
      const x2=18+Math.sin(a+.09)*(r-4), y2=18+Math.cos(a+.09)*(r-4)
      line(light,x1+1,y1,x2+1,y2)
      line(trim,x1,y1,x2,y2)
      line(shade,x1-1,y1,x2-1,y2)
    } else if (face==='turbine') {
      const radius=r-2
      const tipX=18+Math.sin(a+.52)*radius, tipY=18+Math.cos(a+.52)*radius
      const baseX=18+Math.sin(a)*radius, baseY=18+Math.cos(a)*radius
      line(metal,18,18,baseX,baseY,tipX,tipY)
      line(shade,18,18,tipX,tipY)
      line(light,18,18,x,y,tipX,tipY)
    } else if (face==='basket' || (!design && profile.paired)) {
      // Cross-spokes meet at the hub. Twin spokes run parallel towards the lip.
      const fan = face==='basket' ? .54 : .13
      const root = face==='basket' ? 0 : .18
      for (const sign of [-1,1]) {
        const x1=18+Math.sin(a+sign*root)*4,y1=18+Math.cos(a+sign*root)*4
        const x2=18+Math.sin(a+sign*fan)*(r-2),y2=18+Math.cos(a+sign*fan)*(r-2)
        line(sign===1 ? col : shade,x1,y1,x2,y2)
      }
    } else if (design === 0 && spokes>=8) {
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
  const bolts=(profile.paired || face==='turbine' || face==='cover') ? 5 : 4
  for (let i=0;i<bolts;i++) {
    const a=angle+i*Math.PI*2/bolts
    box(trim,18+3*Math.sin(a),18+3*Math.cos(a))
  }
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

export type Panels = { hood?:number; door?:number; boot?:number; pitch?:number }
const fraction = (v?:number) => Math.min(1,Math.max(0,v||0))

// Coordinates follow each real panel break from hinge to lock. Hatchbacks
// rotate the screen and spoiler as a unit. Saloons keep the C-pillar fixed.
const lids:Record<string,number[]> = {
 e30:[33,25,5,27],m3e30:[26,22,6,24],compact:[41,0,16,24,7,24],
 '325i':[29,24,6,26],'328i':[30,24,7,26],m3e36:[30,24,6,26],
 '330i':[26,23,7,26],m3e46:[25,23,7,25],m5:[33,24,6,26],
 corsaa:[19,-11,15,-9,8,17],corsab:[29,-9,22,-5,16,2,9,19],
 astraf:[32,-3,26,0,9,25],astrag:[35,-3,26,0,8,21],
 kadett:[46,-4,40,-2,7,21],calibra:[76,8,24,25,6,26],
 golf:[23,-5,20,-4,7,25],golf3:[21,-4,8,25],golf4:[20,-3,15,0,7,23],
 ibiza:[24,-5,20,-2,7,21],leon:[41,-1,35,2,8,23],
 civic:[28,1,24,3,14,24],civic2:[23,0,19,2,8,23],
 integra:[77,7,61,11,22,25,7,27],s13:[37,24,6,27],s14:[30,24,7,27],
 s15:[31,24,7,30],r32:[33,23,7,25],r33:[31,23,7,26],r34:[36,21,5,23],
 supra:[90,11,53,20,25,26,8,28],ae86:[66,3,24,25,8,27],
 mx5:[51,28,21,30,7,32],rx7:[87,10,49,23,22,29,6,31],
 evo:[35,21,6,23],sti:[37,20,6,24],
 r5:[20,-10,12,-8,6,7,2,22],clio:[24,-6,19,-4,7,23],
 '106':[29,-10,23,-6,8,23],'205':[27,-7,22,-5,8,23],
 escort:[47,1,20,24,6,26],s3:[31,-1,22,5,8,23],
 rs4:[29,6,24,9,8,23],'190e':[31,22,5,24],
 m5e34:[32,24,6,26],manta:[31,21,6,25],corrado:[76,2,50,15,24,24,7,26],
 polo:[34,-7,28,-4,7,20],quattro:[68,2,32,20,7,24],tt:[76,3,48,14,22,25,6,27],
 cordoba:[31,23,6,25],sierra:[50,1,28,22,7,25],fiesta:[27,-6,22,-3,7,23],
 '306':[30,-3,23,0,7,24],megane:[32,23,6,26],s2000:[51,26,21,28,6,30],
 '350z':[81,6,47,18,8,29],celica:[78,7,44,19,7,26],c36:[31,22,5,25],
 '2002':[37,22,6,25],omega:[33,22,6,26],scirocco:[66,3,26,23,6,26],
 rs2:[28,4,22,8,7,24],ibiza6l:[29,-3,23,0,7,23],focus:[29,-4,16,-2,9,6,3,23],
 '405':[32,22,6,26],r21:[31,21,6,25],crx:[57,0,35,7,8,22],
 '300zx':[79,10,61,13,28,25,7,28],mr2:[35,24,7,28],e500:[34,22,6,25],
}
function contour(ctx:Ctx,p:number[]){
 ctx.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1])
 ctx.closePath()
}
function drawBoot(ctx:Ctx,car:Car,body:HTMLCanvasElement,t:number){
 const lip=lids[car.id],x=lip[0],y=lip[1],u=lip[lip.length-2],v=lip[lip.length-1]
 const cut=[...lip,-12,v,-12,-32,x,-32]
 const a=t*(Math.atan2(v-y,x-u)+Math.min(.86,38/(x-u)))
 const {line,poly,box}=brush(ctx)
 // The artwork itself is hinged. A replacement wing travels with the boot.
 ctx.save()
 ctx.beginPath()
 ctx.rect(-12,-34,256,118)
 contour(ctx,cut)
 ctx.clip('evenodd')
 ctx.drawImage(body,-8,-31)
 ctx.restore()
 line(ink,...lip)
 line(steel,...lip.map(n=>n+1))
 const c=Math.cos(a),s=Math.sin(a)
 const px=(i:number)=>x+(lip[i]-x)*c-(lip[i+1]-y)*s
 const py=(i:number)=>y+(lip[i]-x)*s+(lip[i+1]-y)*c
 const end=lip.length-2,tx=px(end),ty=py(end)
 const strutX=(tx+x)/2,strutY=(ty+y)/2
 if(t>.12){
  line(ink,u+1,v,strutX,strutY)
  line('#c4cce1',u+2,v,strutX+1,strutY)
  line(ink,u,v,(u+strutX)/2,(v+strutY)/2)
  line(steel,u+1,v,(u+strutX)/2+1,(v+strutY)/2)
 }
 const rotated=lip.map((_,i)=>i%2?py(i-1):px(i))
 for(let i=0;i<end;i+=2){
  poly(trim,px(i),py(i),px(i+2),py(i+2),px(i+2)+1,py(i+2)+2,px(i)+1,py(i)+2)
 }
 ctx.save()
 ctx.translate(x,y)
 ctx.rotate(a)
 ctx.translate(-x,-y)
 ctx.beginPath()
 contour(ctx,cut)
 ctx.clip()
 ctx.drawImage(body,-8,-31)
 ctx.restore()
 line(ink,...rotated)
 box(steel,Math.round(tx),Math.round(ty),3,2)
}
function drawBonnet(ctx:Ctx,car:Car,p:Shape,t:number){
 const {line,poly,box,disc}=brush(ctx)
 const backwards=has(car.id,'e30 m3e30 2002 m5e34')
 const left=p.screen[4]+1,right=bonnetEnd(car.id)
 const leftY=bonnetY(p,left)+1,rightY=bonnetY(p,right)+1
 const x=backwards?right:left,y=backwards?rightY:leftY
 const end=backwards?left:right,endY=backwards?leftY:rightY
 const a=t*(backwards?1.12:-1.17),c=Math.cos(a),s=Math.sin(a)
 const px=(f:number,z=0)=>x+f*(end-x)*c-(f*(endY-y)+z)*s
 const py=(f:number,z=0)=>y+f*(end-x)*s+(f*(endY-y)+z)*c
 const color=car.look.hood===1?steel:car.look.color
 const edge=mix(color,ice,.56)
 const motor=car.swap||car.id
 const longBlock=has(motor,'ls1 m5 m50 m52 m54 n54 s50 s54 m57 1jz 2jz rb26 e30 m3e36 m3e46 325i 328i 330i supra r32 r33 r34 m5e34 c36 quattro omega rs2 e500 300zx s38 rr m119')
 const turbo=car.parts.turbo||car.parts.twin||has(motor,'tdi m57 n54 1jz 2jz rb26 sr20 c20let 18t supra r32 r33 r34 s13 s14 s15 rx7 evo sti calibra astrag ibiza leon s3 rs4 escort r5 quattro tt sierra polo celica 2002 omega rs2 ibiza6l focus r21 300zx mr2 bpx rr')
 if(t>.04){
  ctx.save()
  ctx.beginPath()
  contour(ctx,[x,y,end,endY,px(1),py(1)])
  ctx.clip()
  // The cutaway reveals the high points visible above the wing line.
  poly(ink,left,leftY+2,left+4,leftY-3,right-7,rightY-7,right,rightY)
  const h=leftY-6
  if(car.id==='mr2'){
    // SW20: the engine sits behind the seats. Only the front luggage well
    // and the upper edge of its spare are visible over the front wing.
    poly(trim,156,leftY,160,h+2,182,h+4,200,rightY-5,201,rightY)
    line(steel,160,h+3,178,h+5,200,rightY-4)
    disc(ink,177,leftY+7,11)
    disc(trim,177,leftY+7,9)
    line(steel,172,leftY-1,177,leftY-2,182,leftY-1)
    box(steel,158,h,4,6);box('#e4e6d9',158,h,4,2)
  } else {
    const w=longBlock?27:18,cap=has(motor,'k20 k24 civic civic2 integra rb26 r34 evo c20xe astraf s2000 megane 306 cordoba crx 405')?'#c32931':'#46546b'
    box(ink,167,h,w+2,11)
    box(cap,168,h+1,w,6)
    box(ice,170,h+1,w-4)
    box('#9aa8bf',171,h+3,w-7)
    box(ink,169,h-1,4,2)
    for(let i=0;i<(longBlock?6:4);i++)box(steel,168+i*4,h+5,3,5)
    if(car.parts.supercharger){
      box(ink,171,h-4,17,5)
      box(steel,172,h-3,15,3)
      for(let i=0;i<5;i++)box('#b0bfc9',174+i*2,h-3,1,3)
      disc(steel,188,h,4)
      disc(ink,188,h,2)
    } else if(turbo){
     disc(ink,196,h+5,6);disc('#a7b3bd',196,h+5,5)
     disc(steel,196,h+5,3);disc(ink,196,h+5,2)
     box('#a2acba',195,h,10,2);box('#ed344d',200,h,2,2)
    }
  }
  box(ink,206,rightY-7,5,9);box(steel,207,rightY-6,3,9)
  box('#ffe29b',207,rightY-8,3,2)
  ctx.restore()
  line(ink,left,leftY,right,rightY)
  line(steel,left,leftY+1,right,rightY+1)
 }
 if(t>.08){
  line(ink,end,endY,px(.64),py(.64))
  line('#b3bace',end-1,endY,px(.64)-1,py(.64))
 }
 poly(ink,x,y,px(.55,-3),py(.55,-3),px(.94,-2),py(.94,-2),px(1),py(1),px(1,2),py(1,2),px(.5,2),py(.5,2))
 line(color,x,y,px(.55,-2),py(.55,-2),px(.95,-1),py(.95,-1),px(1),py(1))
 line(edge,px(.11,-1),py(.11,-1),px(.55,-3),py(.55,-3),px(.91,-2),py(.91,-2))
 line(steel,px(.2,1),py(.2,1),px(.92,1),py(.92,1))
 if(car.look.hood===2)for(const f of [.33,.45,.57])line(ink,px(f,-2),py(f,-2),px(f+.07,-4),py(f+.07,-4))
}
function drawFrontDoor(ctx:Ctx,car:Car,p:Shape,body:HTMLCanvasElement,t:number){
 const {line,poly,box}=brush(ctx)
 const {door:d,sill:s}=p
 const x=d[0]-1,h=p.wheels[1]-24,u=d[d.length-2]
 const panel=[...d,h-4,s+1,h,31,h,49,h-2,52,x+2,52,x-1,49,x-1,33,x,s]
 const color=car.look.color
 const angle=t*1.22,n=Math.sin(angle)
 ctx.save()
 ctx.beginPath()
 contour(ctx,panel)
 ctx.clip()
 if(!has(car.id,'mx5 s2000')){
  box('#383d58',x,-17,h-x+3,s+17)
  poly('#71657d',x+2,11,x+31,8,h,16,h,s,x+5,s)
  line('#c58b8a',x+1,s-5,h,s-8)
  if(!p.cabin){
   box(trim,x+5,16,8,7)
   line('#858999',x+6,17,x+11,17)
   box(ink,x+7,22,4,4)
  }
  line(trim,x+5,s-2,h,s-2)
 }
 box(ink,x-1,s-1,h-x+3,57-s)
 poly(trim,x,s+3,h,28,h,45,x+5,48)
 box('#272b43',x+2,s+8,h-x-3,3)
 line('#535877',x+4,s+7,h-8,s+7)
 if(car.look.cage)line(car.look.cage===1?ice:'#ef343c',x+3,14,x+4,49,h-2,49)
 if(p.cabin)p.cabin({line,poly,box})
 else {
  // Bolstered seat, harness, handbrake and steering wheel.
  const r=x+10
  poly(ink,r-5,24,r+4,24,r+10,38,r+26,37,r+27,43,r+19,48,r+5,48)
  line('#737b95',r-5,24,r,40,r+4,47,r+19,47)
  poly('#43485f',r-3,23,r+2,23,r+8,40,r+23,39,r+24,42,r+4,43)
  line('#929bbb',r-3,23,r+2,23,r+8,40,r+23,39)
  if(has(car.id,'m3e46 m5 m5e34')) {
    // Period M upholstery with three narrow woven accents on the seatback.
    for(const [i,c] of ['#56b2fb','#384ab6','#ef444d'].entries())line(c,r-2,27+i,r+3,26+i)
    line('#171b2d',r+1,30,r+6,42,r+20,41)
  } else if(car.id==='2002') {
    poly('#a17760',r-2,25,r+1,25,r+7,41,r+22,40,r+21,42,r+4,43)
    for(let i=0;i<4;i++)line('#715344',r+i,28+i*3,r+2+i,28+i*3)
  } else line('#ce3144',r,29,r+6,42,r+20,41)
  box('#ff986b',r+9,41,3,2)
  box(ink,r+20,35,2,6)
  box('#adb4c6',r+19,34,4,2)
  const hub=x+(h-x)*.59
  line(ink,hub-2,20,hub+2,31,hub+4,31,hub,20,hub-2,20)
  line('#8991aa',hub-1,21,hub+2,30)
  line(steel,hub+2,25,h-10,27)
  box('#dbbd60',hub,25,2,2)
  box('#101629',h-13,24,15,9)
  line('#71738c',h-12,24,h,24)
  box('#82879a',h-15,46,3,2)
  box('#82879a',h-10,46,3,2)
 }
 box(steel,x,50,h-x,2)
 box('#8389a1',x+4,50,h-x-9)
 ctx.restore()
 line(ink,...panel,d[0],d[1])
 const k=Math.cos(angle)
 const latch=(i:number)=>h+(i-h)*k
 const rise=(i:number)=>.13*(h-i)*n
 const inner=panel.map((v,i)=>i%2?v+rise(panel[i-1]):latch(v))
 poly(ink,latch(x)-n*3,s+rise(x),latch(x)+2,s+rise(x),latch(x)+4,52+rise(x),latch(x)-n*2,50+rise(x))
 line(steel,latch(x)-n*2,s+rise(x),latch(x)-n*2,49+rise(x))
 box('#e73645',latch(x)-n*2,44+rise(x),3,3)
 ctx.save()
 ctx.translate(h,0)
 ctx.transform(k,-.13*n,0,1,-h*k,h*.13*n)
 if(p.cabin){
  // The head restraint stays in the car. Only the glass, mirror and
  // painted panel move on the hinge, including at intermediate angles.
  ctx.save()
  ctx.beginPath()
  contour(ctx,d)
  ctx.clip()
  ctx.save()
  ctx.globalAlpha*=[.29,.56,.86][car.look.tint]
  box('#252b4e',x,-17,h-x+3,s+17)
  line('#c4cae5',x+27,7,x+12,23)
  ctx.restore()
  ctx.drawImage(body,u-16+8,s-8+31,16,8,u-16,s-8,16,8)
  // Fade the parked glass reflections over the first few degrees.
  if(n<.26){
   ctx.globalAlpha*=1-n/.26
   ctx.drawImage(body,-8,-31)
  }
  ctx.restore()
 }
 ctx.beginPath()
 contour(ctx,panel)
 if(p.cabin){
  contour(ctx,d)
  ctx.clip('evenodd')
 }else ctx.clip()
 ctx.drawImage(body,-8,-31)
 ctx.restore()
 line(ink,...inner,inner[0],inner[1])
 line(mix(color,ice,.6),latch(x)+1,s+rise(x)+2,latch(u),s+rise(u)+2)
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
  open?:Panels,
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
  const art = vinyl(look.livery)
  const shellKey = [
    art ? look.livery : "",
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
    Math.floor(car.damage/25),
  ].join('/')
  const body = cached(shellKey, 248, 111, (c) => paintBody(c, car, profile, art))
  ctx.save()
  ctx.translate(0, up - 70)
  if (open?.pitch) {
    ctx.translate(112,42)
    ctx.rotate(-Math.min(1,Math.max(-1,open.pitch))*.024)
    ctx.translate(-112,-42)
  }
  if (open && (open.boot || open.door || open.hood)) {
    const boot = fraction(open.boot), hood = fraction(open.hood), door = fraction(open.door)
    function raised(c:Ctx) {
      if(boot && lids[car.id]) drawBoot(c,car,body,boot)
      else c.drawImage(body,-8,-31)
      if(hood) drawBonnet(c,car,profile,hood)
      if(door) drawFrontDoor(c,car,profile,body,door)
    }
    // Rasterise the settled pose once for both the car and its reflection.
    // Moving panels stay uncached to prevent evicting other garage sprites.
    if ([boot,hood,door].every(v=>v===0 || v===1)) {
      const pose = [shellKey,car.swap,car.parts.turbo,car.parts.twin,car.parts.supercharger,boot,hood,door].join(':')
      const frame = cached(pose,296,156,c=>{
        c.translate(56,76)
        c.imageSmoothingEnabled=false
        raised(c)
      })
      ctx.drawImage(frame,-56,-76)
    } else raised(ctx)
  } else ctx.drawImage(body,-8,-31)
  if (look.plate&&look.plate!=='BI 0096') drawPlate(ctx, look.plate, Math.min(24, profile.wheels[0] - 22))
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
  const tyre = profile.tyreRadius ?? 16
  const rimSize = !look.rims ? (profile.rimRadius ?? 11) : 11
  const wheel = cached(
    ['r', car.id, look.rims, look.radius, phase, look.rimWidth, look.spacers].join(':'),
    36,
    36,
    (c) => rim(c, Math.min(tyre-1,rimSize+look.radius), look.rims, (phase * Math.PI) / 16, look.rimWidth, look.spacers,profile,has(car.id,'clio sti')),
  )
  const camber = Math.round((car.tune.camber || 0) * -0.4)
  const widthEffect=Math.round(((car.tune.width??205)-205)/60)
  const toe=Math.round((car.tune.toe??0)*2)
  for (const center of profile.wheels) {
    const skew=center===profile.wheels[1]?toe:0
    const {box,line}=brush(ctx)
    // Show a strip of tread for toe-in / toe-out without moving the hub.
    if(skew){
      const sign=Math.sign(skew)
      for(let j=0;j<Math.abs(skew);j++){
        const side=center+sign*(tyre+j)
        line(ink,side-3*sign,-26,side,-21,side,-11,side-3*sign,-6)
        for(let y=-21;y<=-11;y+=3)box('#4b4754',side,y)
      }
    }
    ctx.drawImage(wheel,center-18-widthEffect,-18-tyre+camber,36+widthEffect*2,36-camber)
    if(camber){
      line(ink,center-8,-2,center-5,0,center+5,0,center+8,-2)
      line('#343346',center-5,-camber,center+5,-camber)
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
