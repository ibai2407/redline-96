import { motor, sfx } from './audio'
import { stats } from './physics'
import { activeOrder, destination, recordVisit, stage } from './journey'
import { fuelUse, wearAfterRace } from './condition'
import { racer, step } from './race'
import { euro, p, save, sandbox, notice } from './state'
import type { Car, Input, Scene, Stats } from './types'

type Ctx = CanvasRenderingContext2D
type Point = [number, number]
type Box = [number, number, number, number]
type Route = Point[]
const W = 3080,
  H = 1820
const avenue = [440, 760, 1050, 1350, 1620]
const streets = [180, 550, 920, 1260, 1640, 2020]
const roads: Route[] = [
  ...avenue.map(
    (y) =>
      [
        [180, y],
        [2020, y],
      ] as Route,
  ),
  ...streets.map(
    (x) =>
      [
        [x, 440],
        [x, 1620],
      ] as Route,
  ),
  [
    [2020, 440],
    [2220, 440],
    [2380, 280],
    [2590, 280],
    [2690, 380],
    [2690, 510],
    [2570, 630],
    [2400, 630],
    [2310, 720],
    [2310, 800],
    [2430, 920],
    [2600, 920],
    [2810, 710],
    [2910, 710],
    [2970, 770],
    [2970, 950],
    [2790, 1130],
    [2480, 1130],
    [2390, 1220],
    [2390, 1320],
    [2480, 1410],
    [2680, 1410],
    [2810, 1280],
    [2910, 1280],
    [2970, 1340],
    [2970, 1510],
    [2860, 1620],
    [2020, 1620],
  ],
  [
    [2020, 1050],
    [2180, 1050],
    [2310, 920],
    [2430, 920],
  ],
  [
    [550, 1350],
    [660, 1170],
    [800, 1170],
    [920, 1350],
  ],
]
const water: Box[] = [
  [0, 0, 2110, 300],
  [1020, 300, 145, 1520],
]
const circuit: Route = [
  [1850, 810],
  [2310, 810],
  [2470, 925],
  [2680, 925],
  [2800, 1060],
  [2800, 1370],
  [2680, 1500],
  [2370, 1500],
  [2230, 1360],
  [2230, 1190],
  [2140, 1120],
  [2030, 1190],
  [2030, 1440],
  [1900, 1570],
  [1450, 1570],
  [1310, 1420],
  [1310, 1290],
  [1420, 1180],
  [1620, 1180],
  [1720, 1080],
  [1620, 990],
  [1410, 990],
  [1350, 900],
  [1450, 810],
  [1850, 810],
]
const coastRoads: Route[] = [
  [
    [160, 1430],
    [480, 1110],
    [480, 680],
    [750, 410],
    [1730, 410],
    [1970, 570],
    [2430, 570],
    [2710, 350],
    [2880, 350],
  ],
  [
    [480, 1110],
    [990, 1110],
    [990, 810],
    [1450, 810],
  ],
  [
    [480, 680],
    [480, 510],
    [365, 395],
    [180, 395],
  ],
  [
    [990, 810],
    [990, 410],
  ],
  [
    [735, 410],
    [735, 1110],
  ],
  [
    [480, 810],
    [990, 810],
  ],
  [
    [2310, 810],
    [2310, 570],
  ],
  circuit,
]
const coastWater: Box[] = [
  [0, 0, 1930, 206],
  [1930, 0, 545, 414],
  [2475, 0, 605, 190],
]
let coast = false
const coastPlaces: Place[] = [
  { id: 'inland', x: 160, y: 1430, name: 'Urdibai', color: '#69c6ff' },
  { id: 'coast_dock', x: 480, y: 680, name: 'Varadero', color: '#8ad4ff' },
  { id: 'village', x: 990, y: 410, name: 'Lur', color: '#8bf59b' },
  { id: 'mirador', x: 1730, y: 410, name: 'Mirador', color: '#ff96ce' },
  { id: 'light', x: 2880, y: 350, name: 'Faro', color: '#ffdd78' },
  { id: 'circuit', x: circuit[0][0], y: circuit[0][1], name: 'Circuito', color: '#ffa9d0' },
  { id: 'fuel', x: 735, y: 1090, name: 'Gasolinera', color: '#54e4b7' },
]
const coastGate: Place = { id: 'coast', x: 2590, y: 280, name: 'Costa', color: '#69c6ff' }
const travel: Box = [1074, 340, 185, 69]
const coastGoal = (id?: string) => coastPlaces.some((pt) => pt.id === id)

const boxes: Box[] = []
const lights: Point[] = []
const windows: Point[] = []
function rect(c: Ctx, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color
  c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h))
}
function segment(c: Ctx, path: Route, w: number, color: string, dash: number[] = []) {
  c.beginPath()
  c.moveTo(...path[0])
  for (let i = 1; i < path.length; i++) c.lineTo(...path[i])
  c.lineWidth = w
  c.strokeStyle = color
  c.lineJoin = c.lineCap = 'round'
  c.setLineDash(dash)
  c.stroke()
  c.setLineDash([])
}
function dot(c: Ctx, x: number, y: number, r: number, color: string) {
  c.beginPath()
  c.arc(x, y, r, 0, 2 * Math.PI)
  c.fillStyle = color
  c.fill()
}
function label(
  c: Ctx,
  x: number,
  y: number,
  t: string,
  size: number,
  color = '#fff9db',
  align: CanvasTextAlign = 'center',
) {
  c.font = '900 ' + size + 'px monospace'
  c.fillStyle = color
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillText(t, x, y)
}

function distance(x: number, y: number, pts: Route) {
  let nearest = Infinity
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i - 1],
      dx = pts[i][0] - a,
      dy = pts[i][1] - b
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy)))
    nearest = Math.min(nearest, (x - a - dx * t) ** 2 + (y - b - dy * t) ** 2)
  }
  return Math.sqrt(nearest)
}
const inBox = (x: number, y: number, b: Box, r = 0) =>
  x >= b[0] - r && x <= b[0] + b[2] + r && y >= b[1] - r && y <= b[1] + b[3] + r
const inPort = (x: number, y: number) => x <= 2100 && y >= 310 && y <= 1680 && x > 100
function onRoad(x: number, y: number) {
  if (coast) return coastRoads.some((route) => distance(x, y, route) < (route === circuit ? 41 : 34))
  return roads.some((p, i) => distance(x, y, p) < (i === 4 ? 50 : 34))
}
function blocked(x: number, y: number) {
  return (
    x < 42 ||
    x > W - 42 ||
    y < 65 ||
    y > H - 42 ||
    (coast ? coastWater : water).some((b) => inBox(x, y, b, 7) && !onRoad(x, y)) ||
    boxes.some((b) => inBox(x, y, b, 8))
  )
}
let district: HTMLCanvasElement | undefined
function drawDistrict(next = false) {
  if (district && coast === next) return district
  if (district) district.width = 1
  boxes.length = lights.length = windows.length = 0
  coast = next
  const map = document.createElement('canvas')
  map.width = W
  map.height = H
  const g = map.getContext('2d', { alpha: false })!
  let seed = 1996
  const random = (max: number) => Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * max)
  const r = (x: number, y: number, w: number, h: number, col: string) => rect(g, x, y, w, h, col)
  const f = (x: number, y: number, w: number, h: number) => boxes.push([x, y, w, h])

  // Hierba, prados y contornos del estuario
  r(0, 0, W, H, '#548964')
  for (let i = 0; i < 5800; i++)
    r(random(W), random(H), random(90), random(31), ['#568f68', '#679761', '#609761', '#659461'][random(4)])
  for (let i = 0; i < 28000; i++)
    r(random(W), random(H), 1 + random(6), 1 + random(3), ['#90b062', '#467a55', '#7ead56'][random(3)])
  if (coast) {
    // Mismo lienzo y presupuesto de memoria que el puerto. Las franjas
    // de arena reproducen el perfil de las tres calas del minimapa.
    for (const [x, y, w, h] of coastWater) {
      r(x, y, w, h + 94, '#c7aa72')
      r(x, y, w, h + 72, '#ebd79a')
      r(x, y, w, h + 5, '#fffada')
      r(x, y, w, h, '#30889b')
      for (let i = 0; i < w; i += 8) {
        const tide = random(10)
        r(x + i, h - 32 + tide, 8, 31, '#70c8bc')
        r(x + i, h - 6 + tide, 8, 4, '#eef5da')
        for (let j = 0; j < 20; j++) {
          r(x + i, random(h - 24), random(16) + 3, 1 + random(2), random(3) ? '#459fa9' : '#276789')
          r(x + i, h + random(50) + 13, random(9) + 1, 1, '#dec283')
        }
      }
    }
    for (const x of [180, 1220, 2010, 2170, 2250, 2440, 2850]) {
      const y = x < 1930 ? 118 : x < 2475 ? 302 : 100
      r(x - 1, y + 1, 19, 51, '#195e79')
      r(x - 3, y - 3, 18, 51, '#fffae5')
      r(x - 1, y + 5, 14, 34, '#a24e47')
      r(x, y + 9, 12, 16, '#f2d89e')
      r(x - 1, y + 13, 14, 4, '#285274')
    }
    for (const [width, color] of [
      [88, '#3a454c'],
      [84, '#ebcd96'],
      [78, '#696575'],
      [70, '#ece2c2'],
      [66, '#4d5163'],
    ] as const)
      for (const path of coastRoads) segment(g, path, width, color)
    for (const path of coastRoads.slice(0, -1)) segment(g, path, 2, '#efe5c7', [16, 16])
    // Pianos alternos, escapatorias, parrilla y gradas
    segment(g, circuit, 96, '#353749')
    segment(g, circuit, 92, '#ffefd3')
    segment(g, circuit, 92, '#ee3949', [20, 20])
    segment(g, circuit, 80, '#3f4153')
    segment(g, circuit, 70, '#4c4e60')
    for (let i = 0; i < 8000; i++) {
      const x = random(W),
        y = random(H)
      if (onRoad(x, y)) r(x, y, random(9) + 1, random(3) + 1, random(2) ? '#33354455' : '#75768777')
    }
    for (let col = 0; col < 4; col++)
      for (let row = 0; row < 20; row++)
        r(1842 + col * 4, 770 + row * 4, 4, 4, (col + row) % 2 ? '#f7f3e5' : '#252635')
    for (let j = 0; j < 8; j++) {
      r(1480 + j * 44, 788 + (j % 2) * 34, 32, 1, '#ece7c2')
      r(1480 + j * 44, 806 + (j % 2) * 34, 32, 1, '#ece7c2')
      r(1512 + j * 44, 788 + (j % 2) * 34, 1, 18, '#ece7c2')
    }
    building(1720, 865, 165, 83, true, 'LUR  /  BOXES', '#db394d')
    for (const y of [686, 710, 734]) {
      r(1610, y, 500, 18, '#464056')
      for (let j = 0; j < 68; j++) {
        const x = 1610 + j * 7
        r(x, y + 3, 6, 9, ['#ea5757', '#fec951', '#bbcbea', '#4792af'][random(4)])
        r(x + 1, y + 4, 4, 4, '#febf9c')
      }
    }
    for (let i = 0; i < 3; i++)
      building(802 + i * 171, 302, 135, 58, false, ['IKASTOLA', 'LUR', 'TABERNA'][i], '#276877')
    for (const x of [542, 801])
      for (const y of x === 542 ? [894] : [584, 894]) {
        building(x, y, 112, 89)
        building(x, y + 98, 114, 64)
      }
    building(198, 465, 114, 72)
    building(570, 672, 102, 73)
    building(808, 474, 111, 85)
    building(779, 1149, 107, 68, true, 'GAS', '#306576')
    lot(515, 1170, 230, 121)
    for (const [x, y] of coastRoads.flat()) lights.push([x, y - 52])
    // Faro con linterna vidriada y escalera exterior.
    r(2853, 228, 61, 73, '#514c57')
    r(2850, 224, 61, 72, '#f8e7c8')
    for (let i = 0; i < 4; i++) r(2850, 230 + i * 16, 61, 7, '#c54644')
    dot(g, 2880, 236, 36, '#3f4054')
    dot(g, 2880, 235, 31, '#a52c37')
    dot(g, 2880, 232, 25, '#ede7c3')
    dot(g, 2880, 229, 18, '#5e7f91')
    dot(g, 2880, 228, 14, '#ffe589')
    lights.push([2880, 234])
    f(2850, 214, 61, 82)
    // El cofre de la cala no aparece en el GPS.
    r(154, 291, 32, 21, '#483642')
    r(156, 293, 28, 16, '#bb5d39')
    r(154, 300, 32, 3, '#eaaf64')
    r(168, 298, 5, 7, '#fee599')
    for (let i = 0; i < 2450; i++) {
      const x = random(W),
        y = random(H)
      if (
        coastWater.some((w) => inBox(x, y, w, 98)) ||
        coastRoads.some((route) => distance(x, y, route) < 64) ||
        boxes.some((box) => inBox(x, y, box, 26)) ||
        (x > 1570 && x < 2130 && y < 800)
      )
        continue
      tree(x, y, 10 + random(10))
    }
    district = map
    return map
  }

  r(100, 300, 2000, 1380, '#939398')
  r(110, 309, 1980, 1360, '#b4aba2')
  for (const [x, y, w, h] of water) {
    r(x - 8, y - 8, w + 16, h + 16, '#665c69')
    r(x - 6, y - 6, w + 12, h + 12, '#ceb598')
    r(x - 3, y - 3, w + 6, h + 6, '#313b52')
    r(x, y, w, h, '#347889')
    r(x + 4, y + 4, w - 8, h - 8, '#3e94a0')
    for (let i = 0; i < (w * h) / 90; i++)
      r(
        x + random(w - 22),
        y + random(h),
        3 + random(19),
        1 + random(2),
        ['#7ec2ba', '#387e95', '#57aba9'][random(3)],
      )
  }
  for (let x = 130; x < 1940; x += 180) {
    r(x, 214, 21, 86, '#694951')
    for (let y = 214; y < 300; y += 5) r(x + 1, y, 19, 4, '#a07054')
    r(x - 24, 227, 22, 47, '#d3d4c6')
    r(x - 21, 222, 16, 56, '#efe5cf')
    r(x - 19, 233, 12, 16, '#386085')
    r(x - 19, 251, 12, 18, '#c2825d')
    r(x - 15, 225, 2, 43, '#fff5d5')
  }
  // Carreteras y puentes. Las capas se trazan por separado para unir los cruces.
  for (const [radius, col] of [
    [48, '#575464'],
    [46, '#ded4ba'],
    [43, '#8e8990'],
    [37, '#45404c'],
    [35, '#ebd5af'],
    [33, '#545462'],
  ] as const) {
    roads.forEach((road, i) => segment(g, road, (radius + (i === 4 ? 15 : 0)) * 2, col))
  }
  roads.forEach((p, i) => {
    segment(g, p, 2, i === 4 ? '#f4bd65' : '#efe2c7', i === 4 ? [] : [14, 16])
    if (i === 4)
      for (const y of [1595, 1645])
        segment(
          g,
          [
            [180, y],
            [2020, y],
          ],
          2,
          '#efe7d1',
          [13, 17],
        )
  })
  for (let i = 0; i < 21000; i++) {
    const x = random(W),
      y = random(H)
    if (onRoad(x, y)) r(x, y, random(8) + 1, random(2) + 1, random(2) ? '#495060' : '#605f6b')
  }
  for (const y of avenue) {
    const h = y === 1620 ? 50 : 35
    for (const x of streets) {
      r(x - 36, y - h - 1, 72, h * 2 + 2, '#545462')
      for (const sign of [-1, 1]) {
        if (!(x === 180 && sign === -1) && !(x === 2020 && sign === 1))
          for (let j = -h + 4; j < h - 3; j += 8) r(x + sign * 44 - 5, y + j, 10, 4, '#ded5c7')
        if (!(y === 440 && sign === -1) && !(y === 1620 && sign === 1))
          for (let j = -31; j < 32; j += 8) r(x + j, y + sign * (h + 9) - 5, 4, 10, '#ded5c7')
        lights.push([x + sign * 56, y - (h + 8)])
      }
    }
    for (const s of [-1, 1]) {
      const sy = y + s * (h + 5)
      r(1010, sy, 165, 5, '#392f45')
      r(1010, sy, 165, 2, '#dad7cb')
      for (let x = 1010; x < 1175; x += 16) r(x, sy, 3, 5, '#959493')
    }
    for (let x = 290; x < 2000; x += 171) lights.push([x, y + h + 7])
  }
  // Desgaste de carriles, tapas de saneamiento, sumideros y marcas de parada
  for (const y of avenue) {
    for (let i = 0; i < streets.length - 1; i++) {
      const left = streets[i] + 56,
        right = streets[i + 1] - 56
      for (const side of [-1, 1]) {
        for (const lane of [10, 23]) {
          for (let q = 0; q < 7; q++) {
            const start = left + random(right - left - 61)
            r(start, y + side * lane + random(4), random(61), 2, '#3431482e')
          }
        }
        const offset = side === 1 ? right : left - 2,
          sy = y + side * 17
        r(offset, sy - 13, 2, 26, '#d7cbbb')
        r(offset - (side === 1 ? 28 : -20), y + side * 31 - 2, 10, 5, '#383349')
        const ax = offset - side * 36
        r(ax - 9, sy - 1, 18, 2, '#b3afa7')
        for (let h = 0; h < 6; h++) r(ax + side * (8 - h), sy - h, 2, h * 2 + 1, '#b3afa7')
      }
      const drain = left + 57
      dot(g, drain, y + 21, 6, '#323044')
      dot(g, drain, y + 21, 5, '#6a6876')
      for (let a = -3; a <= 3; a += 2) r(drain + a, y + 18, 1, 6, '#464352')
      for (let k = 0; k < 8; k++) {
        const xx = left + random(right - left)
        r(xx, y + 35, 1, 11, '#817d8788')
        r(xx, y - 46, 1, 11, '#817d8788')
      }
    }
  }
  for (const x of streets)
    for (const y of avenue.slice(0, 4)) {
      // Semáforo peatonal y poste
      for (const dir of [-1, 1]) {
        const sx = x + dir * 39,
          sy = y + dir * 40
        r(sx, sy, 8, 4, '#27213955')
        r(sx - 1, sy - 11, 3, 14, '#323146')
        r(sx - 3, sy - 18, 7, 12, '#19192c')
        r(sx - 1, sy - 16, 3, 3, dir === -1 ? '#ff5955' : '#693b47')
        r(sx - 1, sy - 11, 3, 3, dir === 1 ? '#76f496' : '#2c424a')
        r(sx - 3, sy - 18, 7, 1, '#9b9097')
      }
    }
  // Viviendas, lonjas y fábricas
  function building(
    x: number,
    y: number,
    w: number,
    h: number,
    industry = false,
    sign = '',
    accent = '#94343a',
  ) {
    f(x, y, w, h)
    const style = random(3)
    const wall = ['#eed0a6', '#a2c2bd', '#ca9069'][style]
    const tile = industry
      ? ['#778998', '#526275', '#acb4b1']
      : style === 0
        ? ['#a74432', '#782c2b', '#dd7952']
        : ['#b9603b', '#793735', '#ef925b']
    r(x + 9, y + 8, w, h, '#33274380')
    r(x + 4, y + h, w, 4, '#42364d77')
    r(x, y, w, h, '#302d40')
    r(x + 2, y + 2, w - 4, h - 4, industry ? '#aab0ac' : wall)
    r(x + 2, y + h - 5, w - 4, 3, '#635059')
    r(x, y + h - 30, w, 7, '#4836427f')
    for (let i = 7; i < w - 10; i += 16) {
      r(x + i, y + h - 23, 10, 14, '#5a4347')
      r(x + i + 1, y + h - 22, 8, 11, '#293249')
      r(x + i + 1, y + h - 21, 8, 4, random(5) ? '#60839b' : '#ffce79')
      if (!industry && !sign && i % 3 < 2) windows.push([x + i + 1, y + h - 21])
      r(x + i + 5, y + h - 22, 1, 11, wall)
      r(x + i - 1, y + h - 10, 12, 2, '#efe0c7')
      if (!industry) {
        r(x + i - 2, y + h - 17, 14, 2, '#363449')
        for (let a = 0; a < 5; a++) r(x + i - 2 + a * 3, y + h - 16, 1, 6, '#424053')
      }
    }
    if (industry || sign) {
      const offset = industry ? 14 : 7
      r(x + offset, y + h - 24, w - 2 * offset, 24, '#2e2f40')
      for (let j = 2; j < 19; j += 3) r(x + offset + 2, y + h - 24 + j, w - 2 * offset - 4, 2, '#777689')
      for (let j = 0; j < w - 2 * offset; j += 36) r(x + offset + j, y + h - 24, 4, 24, accent)
    }
    const roof = h - 28
    r(x - 1, y - 2, w + 2, roof + 2, '#352f42')
    r(x + 1, y - 1, w - 2, roof - 2, tile[0])
    r(x + 1, y, w - 2, roof / 2, tile[2])
    if (industry) {
      for (let z = 4; z < w - 3; z += 5) r(x + z, y, 1, roof - 2, tile[1])
      for (let z = 9; z < w - 38; z += 41) {
        r(x + z, y + 8, 31, 16, tile[1])
        r(x + z - 2, y + 6, 30, 15, '#dcd0bb')
        r(x + z, y + 8, 26, 10, '#466e86')
        for (let j = 0; j < 4; j++) r(x + z + j * 7, y + 8, 3, 10, '#749eaf')
      }
    } else {
      for (let z = 2; z < roof - 3; z += 4)
        for (let a = 2; a < w - 6; a += 7) r(x + a + (z % 3), y + z, 5, 1, tile[1] + '99')
      for (let z = 9; z < w - 9; z += 35) {
        r(x + z + 3, y + 9, 9, 10, tile[1])
        r(x + z, y + 4, 8, 12, '#b6aea4')
        r(x + z, y + 4, 8, 6, '#514554')
      }
    }
    r(x + 1, y + roof / 2, w - 2, 2, tile[1])
    r(x + 1, y + roof / 2 - 2, w - 2, 2, tile[2])
    r(x + 1, y + roof - 4, w - 2, 3, tile[1])
    if (sign) {
      r(x + 4, y + roof - 9, w - 8, 18, '#2e2d40')
      r(x + 5, y + roof - 9, w - 10, 16, accent)
      label(g, x + w / 2, y + roof, sign, 12)
      lights.push([x + w / 2, y + h + 2])
    }
  }

  function tree(x: number, y: number, size: number) {
    const color = random(2)
      ? ['#254b43', '#386b49', '#568b4f', '#93af56']
      : ['#284441', '#386058', '#488968', '#75a95c']
    r(x - 3, y - 3, 7, 10, '#614133')
    for (let i = 0; i < 4; i++) {
      const s = size - i * 2.7
      const a = x - i * 1.1,
        b = y - i * 2
      r(a - s, b - s / 2, 2 * s, s, color[i])
      r(a - s * 0.65, b - s * 0.88, s * 1.3, s * 1.76, color[i])
      for (let j = 0; j < 7; j++) r(a + random(s * 1.8) - s, b + random(s * 1.5) - s, 4, 5, color[i])
    }
    for (let i = 0; i < 4; i++) r(x - 7 + random(13), y - 13 + random(12), 4, 2, '#aec564')
  }
  function lot(x: number, y: number, w: number, h: number) {
    r(x, y, w, h, '#777785')
    r(x + 3, y + 3, w - 6, h - 6, '#626372')
    for (let j = 9; j < w - 18; j += 23) {
      r(x + j, y + 6, 2, 38, '#d6cdb1')
      r(x + j, y + h - 44, 2, 38, '#d6cdb1')
      if (random(3) === 0) parked(x + j + 12, y + 23)
      if (random(4) === 0) parked(x + j + 12, y + h - 23)
    }
  }
  function parked(x: number, y: number) {
    f(x - 7, y - 14, 14, 28)
    topCar(g, x, y, Math.PI / 2, ['#922739', '#548fc2', '#ede8da', '#ff9e38', '#27283b'][random(5)])
  }
  // Centro de Urdibai
  for (let i = 3; i < 5; i++)
    for (let j = 0; j < 4; j++) {
      const x = streets[i] + 63,
        y = avenue[j] + 63,
        w = 254,
        h = avenue[j + 1] - y - (j === 3 ? 81 : 68)
      if (i === 3 && j === 0) {
        lot(x + 1, y + 2, w - 1, h - 2)
        building(x, y + 47, 141, 95, true, 'REDLINE / 96', '#e63242')
        building(x + 157, y + 47, 96, 92, false, 'ETXEA', '#246070')
        for (let a = 0; a < 8; a++) {
          r(x + a * 8, y + 138, 4, 4, '#e8c180')
          r(x + a * 8 + 4, y + 138, 4, 4, '#353141')
        }
        r(x + 28, y + 143, 90, h - 139, '#777482')
        for (const j of [9, 122]) {
          r(x + j, y + 140, 14, 48, '#29253433')
          for (let i = 0; i < 5; i++) {
            r(x + j - 1, y + 142 + i * 10, 8, 8, '#312d3a')
            r(x + j - 1, y + 141 + i * 10, 8, 7, i % 2 ? '#e65337' : '#efe7dc')
          }
        }
        for (let j = 0; j < 3; j++)
          segment(
            g,
            [
              [x + 59, y + 163 + j * 8],
              [x + 69, y + 157 + j * 8],
              [x + 79, y + 163 + j * 8],
            ],
            2,
            '#e4d8c6',
          )
      } else if (i === 4 && j === 0) {
        r(x, y, w, h, '#797a86')
        building(x + 6, y + 5, 238, 76, true, 'PETRO NORTE', '#2b8080')
        for (const dx of [25, 118, 211]) {
          r(x + dx + 2, y + 99, 21, 62, '#393c4d')
          r(x + dx, y + 97, 21, 59, '#449894')
          r(x + dx + 2, y + 98, 17, 50, '#f3d9bb')
          r(x + dx + 2, y + 120, 17, 6, '#dd4541')
          f(x + dx, y + 97, 21, 59)
        }
      } else if (i === 4 && j === 1) {
        lot(x, y, w, h)
        building(x + 49, y + 44, 154, 70, true, 'OCASIÓN · AUTO', '#3e60a1')
      } else if (i === 3 && j === 3) {
        // La cuadrilla aparca en dos filas junto a la carpa.
        r(x, y, w, h, '#4e5163')
        for (let n = 0; n < 8; n++) {
          const sx = x + 10 + n * 31
          for (const sy of [y + 8, y + h - 45]) r(sx, sy, 2, 38, '#dcd3b9')
          if (n === 7) continue
          const sy = n % 2 ? y + h - 26 : y + 24
          r(sx + 9, sy - 13, 18, 33, '#211d36aa')
          topCar(
            g,
            sx + 16,
            sy,
            Math.PI * (n % 2 ? -0.5 : 0.5),
            ['#a662ce', '#fb4a48', '#239cba', '#345cc7', '#edecdc', '#f0b824', '#273d51'][n],
          )
          r(sx + 7, sy + (n % 2 ? 13 : -14), 18, 2, '#262433')
          f(sx + 9, sy - 14, 15, 28)
        }
        for (const [a, b] of [
          [35, 48],
          [45, 45],
          [166, 48],
          [183, 46],
          [212, 74],
          [199, 77],
        ]) {
          r(x + a - 4, y + b - 1, 12, 7, '#33294080')
          r(x + a - 5, y + b - 3, 10, 7, '#222038')
          r(x + a - 4, y + b - 2, 8, 5, a % 2 ? '#e46550' : '#65aad7')
          r(x + a - 3, y + b - 5, 6, 6, '#efbb7f')
          r(x + a - 3, y + b - 5, 6, 4, '#42303a')
        }
        r(x + 77, y + h - 35, 67, 35, '#312b42')
        r(x + 79, y + h - 36, 63, 33, '#bb3047')
        for (let t = 0; t < 6; t++) r(x + 79 + t * 11, y + h - 36, 5, 14, '#dc4350')
        label(g, x + 110, y + h - 14, 'URDIBAI', 12)
        f(x + 77, y + h - 35, 67, 35)
        lights.push([x + 90, y + 3], [x + 164, y + h - 3])
      } else if (i === 3 && j === 2) {
        r(x, y, w, h, '#709665')
        r(x + 9, y + 7, w - 18, h - 14, '#7aa962')
        for (let t = 0; t < 28; t++) tree(x + 15 + random(w - 25), y + 18 + random(h - 28), 14)
        r(x + w / 2 - 9, y, 18, h, '#d1b68b')
        r(x, y + h / 2 - 9, w, 18, '#d1b68b')
        dot(g, x + w / 2, y + h / 2, 34, '#c7c1af')
        dot(g, x + w / 2, y + h / 2, 31, '#598690')
        dot(g, x + w / 2, y + h / 2, 27, '#6bc6cc')
        dot(g, x + w / 2, y + h / 2, 9, '#def2da')
        f(x + w / 2 - 22, y + h / 2 - 22, 44, 44)
      } else {
        for (let a = 0; a < 3; a++)
          for (let b = 0; b < 2; b++) building(x + a * 87, y + b * (h / 2 + 8), 78, h / 2 - 9)
      }
      for (let a = 4; a < w + 5; a += 44) {
        tree(x + a, y - 7, 12)
        if (!(i === 3 && j === 0)) tree(x + a, y + h + 5, 12)
      }
    }
  // Mobiliario urbano
  for (const y of avenue.slice(0, 4)) {
    for (const x of [1330, 1543, 1746, 1927]) {
      const sy = y + 51
      r(x + 4, sy + 3, 23, 10, '#38254750')
      r(x, sy + 1, 23, 9, '#533f4b')
      for (const strip of [0, 3, 6]) r(x + 1, sy + strip, 21, 2, '#bc7a4c')
      for (const xx of [x + 3, x + 19]) r(xx, sy, 1, 9, '#382333')
      r(x + 25, sy, 9, 10, '#315052')
      r(x + 25, sy, 9, 3, '#378476')
      r(x + 27, sy, 5, 1, '#223b4a')
    }
  }
  // Frente marítimo, astilleros y patio de contenedores
  for (let x = 149; x < 2040; x += 114) {
    if (x > 935 && x < 1190) continue
    for (let j = 0; j < 15; j++) {
      r(x + j * 7, 309, 7, 6, j % 2 ? '#e7b45b' : '#343144')
    }
    if (x > 1190) tree(x + 34, 357, 16)
    else building(x, 320, 99, 63, true)
  }
  function container(x: number, y: number) {
    const col = ['#cb5145', '#248580', '#527aa0', '#cc8845'][random(4)]
    r(x + 7, y + 7, 68, 31, '#45404e88')
    r(x, y, 68, 31, '#383346')
    r(x + 1, y + 1, 66, 29, col)
    r(x + 2, y + 21, 64, 8, '#38334688')
    for (let i = 3; i < 66; i += 4) r(x + i, y + 2, 1, 26, '#28264566')
    r(x + 2, y + 1, 64, 1, '#ffeebaaa')
    f(x, y, 68, 31)
  }
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 4; j++) {
      const x = streets[i] + 65,
        y = avenue[j] + 65
      if (i === 1 && j === 2) continue
      r(x, y, 240, avenue[j + 1] - y - (j === 3 ? 81 : 65), '#84828a')
      if ((i + j) % 3 === 1) {
        for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) container(x + a * 80, y + b * 43)
      } else if (i === 0 && j === 2) {
        dot(g, x + 120, y + 82, 83, '#585868')
        g.beginPath()
        g.arc(x + 120, y + 82, 82, 0, Math.PI * 2)
        g.strokeStyle = '#ffce69'
        g.lineWidth = 3
        g.setLineDash([12, 6])
        g.stroke()
        g.setLineDash([])
        for (let k = 0; k < 12; k++) {
          const a = x + 120 + Math.cos((k * Math.PI) / 6) * 88,
            b = y + 82 + Math.sin((k * Math.PI) / 6) * 88
          r(a - 3, b - 3, 8, 8, '#412f46')
          r(a - 3, b - 3, 6, 6, '#f77c38')
          r(a - 1, b - 2, 2, 3, '#fff2c2')
        }
        lights.push([x + 19, y + 80], [x + 220, y + 80])
        for (let t = 0; t < 3; t++) {
          g.beginPath()
          g.arc(x + 118 + t * 3, y + 79 + t * 2, 60 - t * 4, 0, Math.PI * 2)
          g.strokeStyle = '#393746'
          g.lineWidth = 2
          g.stroke()
        }
        label(g, x + 120, y + 80, 'DRIFT', 22, '#acabb1')
      } else if (i === 1 && j === 1) {
        building(x + 5, y + 4, 229, 79, true, 'DESGUACES', '#963b36')
        for (let a = 0; a < 6; a++) {
          const dx = x + 17 + a * 40,
            dy = y + 116 + (a % 2) * 7
          f(dx - 15, dy - 9, 31, 18)
          for (let k = 0; k < 3; k++) {
            topCar(
              g,
              dx,
              dy - 6 * k,
              0.1 * (k - 1),
              ['#92533c', '#ac9072', '#7a7a78', '#34545e'][(a + k) % 4],
            )
            r(dx - 10, dy - 6 * k - 6, 9, 3, '#603a36')
            r(dx + 9, dy - 6 * k - 3, 6, 6, '#27263c')
          }
        }
        for (let a = 0; a < 29; a++) r(x + 4 + a * 8, y + 143, 8, 6, a % 2 ? '#f1b347' : '#272534')
      } else {
        building(
          x,
          y,
          235,
          109,
          true,
          ['MUELLE 3', 'ASTILLEROS', 'ZONA 96', 'BIDEA MOTOR'][j],
          j === 3 ? '#e64d41' : '#3b586e',
        )
        if (j === 0) for (let a = 0; a < 3; a++) container(x + 80 * a, y + 122)
      }
    }
  // Grúa de Koldo, junto a la vía de reparto.
  r(446, 661, 35, 34, '#353141')
  r(449, 663, 29, 30, '#dc872d')
  r(451, 666, 25, 24, '#fdbf48')
  r(457, 669, 14, 17, '#36384a')
  r(461, 670, 8, 15, '#61909c')
  segment(
    g,
    [
      [472, 680],
      [530, 655],
    ],
    11,
    '#4e3b40',
  )
  for (let k = 0; k < 10; k++) {
    const dx = 472 + 6 * k,
      dy = 680 - 2.6 * k
    segment(
      g,
      [
        [dx - 2, dy - 4],
        [dx + 4, dy + 2],
        [dx + 4, dy - 6],
      ],
      2,
      '#f5ad3c',
    )
  }
  segment(
    g,
    [
      [526, 650],
      [532, 659],
      [544, 683],
    ],
    2,
    '#282a3e',
  )
  r(537, 682, 15, 12, '#8e5539')
  r(539, 683, 11, 8, '#d59b57')
  // Bosques y caseríos
  for (let i = 0; i < 3700; i++) {
    const x = random(W),
      y = random(H)
    if (
      (x < 2124 && x > 89 && y < 1690) ||
      onRoad(x, y) ||
      roads.slice(11).some((p) => distance(x, y, p) < 63) ||
      (y > 1550 && y < 1690 && x > 1960)
    )
      continue
    if (
      i % 37 === 1 &&
      x > 2150 &&
      roads.slice(11).every((p) => distance(x, y, p) > 142) &&
      !boxes.some((b) => inBox(x, y, b, 115))
    )
      building(x - 42, y - 39, 84, 78)
    else if (!boxes.some((b) => inBox(x, y, b, 8))) tree(x, y, 12 + random(12))
  }
  for (const [x, y] of lights) {
    r(x + 2, y + 1, 8, 3, '#34304566')
    r(x, y - 7, 3, 10, '#403942')
    r(x - 2, y - 9, 7, 5, '#615456')
    r(x - 1, y - 9, 5, 4, '#fee3ab')
  }
  district = map
  return map
}

function topCar(
  c: Ctx,
  x: number,
  y: number,
  angle: number,
  color: string,
  car?: Car,
  brake = false,
  night = 0,
) {
  c.save()
  c.translate(Math.round(x), Math.round(y))
  c.rotate(angle)
  const r = (a: number, b: number, w: number, h: number, col: string) => rect(c, a, b, w, h, col)
  const ink = '#161429',
    look = car?.look
  const hatch =
    car &&
    [
      'compact',
      'golf',
      'golf3',
      'golf4',
      'civic',
      'civic2',
      'astraf',
      'astrag',
      'clio',
      '205',
      '106',
      'corsaa',
      'corsab',
      'kadett',
      'ibiza',
      'leon',
      'r5',
      's3',
    ].includes(car.id)
  const coupe = car && ['calibra', 'supra', 'rx7', 's13', 's14', 's15', 'integra'].includes(car.id)
  const sports = car && ['r32', 'r33', 'r34', 'evo', 'sti', 'escort', 'm3e30', 'supra'].includes(car.id)
  const roadster = car?.id === 'mx5'
  if (hatch) c.scale(0.88, 1)
  if (roadster) c.scale(0.89, 0.95)
  if (car && ['m5', 'rs4'].includes(car.id)) c.scale(1.09, 1.04)
  if (look?.kit) c.scale(1, look.kit === 2 ? 1.13 : 1.04)
  if (night > 0) {
    c.globalAlpha = night
    for (const dy of [-5, 5]) {
      const light = c.createLinearGradient(14, dy, 100, dy)
      light.addColorStop(0, '#fffac9bb')
      light.addColorStop(1, '#ffec8900')
      c.fillStyle = light
      c.beginPath()
      c.moveTo(14, dy - 1)
      c.lineTo(99, dy - 21)
      c.lineTo(99, dy + 21)
      c.lineTo(14, dy + 1)
      c.fill()
    }
    c.globalAlpha = 1
  }
  r(-16, -7, 34, 14, ink)
  r(-14, -8, 27, 16, ink)
  r(-15, -6, 32, 12, color)
  r(-14, -7, 28, 14, color)
  if (look?.finish !== 1) r(-14, -7, 27, 1, look?.finish === 2 ? '#dcfaffdc' : '#ffffff8c')
  r(-14, 6, 27, 1, '#0d08195c')
  r(-15, -6, 1, 12, '#17142c66')
  r(7, -6, 9, 12, look?.hood === 1 ? '#262841' : color)
  if (look?.hood === 2)
    for (const d of [9, 11, 13]) {
      r(d, -4, 1, 3, ink)
      r(d, 1, 1, 3, ink)
    }
  r(9, -5, 6, 1, '#ffffff40')
  r(9, 4, 6, 1, '#00000037')
  r(-10, -6, 17, 12, ink)
  r(-8, -7, 12, 1, ink)
  r(-8, 6, 12, 1, ink)
  const glass = ['#34455b', '#232940', '#101627'][look?.tint ?? 0]
  r(-10, -5, 17, 10, glass)
  r(4, -4, 3, 7, '#7cb6c44f')
  r(5, -5, 1, 7, '#cee5fc6e')
  r(hatch ? -10 : -7, -5, hatch ? 13 : 10, 10, color)
  if (look?.finish !== 1) r(-6, -4, 8, 1, '#ffffff70')
  if (coupe) {
    r(-12, -4, 7, 8, glass)
    r(-11, -3, 3, 1, '#ffffff44')
    r(-10, 2, 4, 1, '#141128')
    r(3, -5, 3, 1, color)
    r(3, 4, 3, 1, color)
  }
  if (roadster) {
    r(-8, -5, 11, 10, ink)
    r(-6, -4, 5, 3, '#635957')
    r(-6, 1, 5, 3, '#635957')
  }
  if (car?.id === 'rs4') r(-13, -5, 9, 10, color)
  if (look?.cage) r(-9, -5, 1, 10, look.cage === 2 ? '#ff3e47' : '#fff7e6')
  if (look?.decal === 1) {
    for (const sy of [-2, 1]) {
      r(-5, sy, 8, 1, '#ffe9c9')
      r(8, sy, 8, 1, '#ffe9c9')
    }
  } else if (look?.decal === 2) {
    for (let i = 0; i < 8; i++) r(-i + 1, i - 4, 2, 1, '#fac468')
  }
  if (look?.wing === 1) r(-15, -6, 2, 12, '#262333')
  else if (sports || look?.wing === 2) {
    r(-15, -8, 3, 16, ink)
    r(-15, -7, 1, 14, '#5b5368')
  }
  r(16, -3, 2, 6, ink)
  r(-16, -2, 1, 4, '#ecdca3')
  for (const s of [-1, 1]) {
    r(15, s === 1 ? 3 : -6, 2, 3, ['#fffde3', '#fee56a', '#8befff'][look?.lights ?? 0])
    r(-16, s === 1 ? 3 : -6, 2, 3, brake ? '#ff8b67' : '#e62c32')
    r(3, s === 1 ? 8 : -10, 3, 2, ink)
    r(4, s === 1 ? 8 : -10, 1, 2, [color, ink, '#ddd8d5'][look?.mirrors ?? 0])
    if (brake || night > 0) {
      const glow = c.createRadialGradient(-16, s * 5, 1, -16, s * 5, 8)
      glow.addColorStop(0, brake ? '#ff4328dd' : '#e3332866')
      glow.addColorStop(1, '#ea141000')
      c.fillStyle = glow
      c.fillRect(-24, s * 5 - 8, 16, 16)
    }
  }
  c.restore()
}

type Place = { x: number; y: number; id: string; name: string; color: string }
const points: Place[] = [
  { id: 'garage', x: 1392, y: 717, name: 'Garaje', color: '#f25547' },
  { id: 'fuel', x: 1830, y: 719, name: 'Gasolinera', color: '#54e4b7' },
  { id: 'shop', x: 321, y: 1589, name: 'Taller', color: '#f69457' },
  { id: 'race', x: 181, y: 449, name: 'Drag', color: '#ee5787' },
  { id: 'market', x: 1830, y: 1002, name: 'Mercado', color: '#69c6ff' },
  { id: 'delivery', x: 550, y: 744, name: 'Muelle 3', color: '#ffcd50' },
  { id: 'hill', x: 2200, y: 440, name: 'Crono', color: '#b8a5ff' },
  { id: 'scrap', x: 734, y: 1016, name: 'Desguace', color: '#ecaf78' },
  { id: 'meet', x: 1448, y: 1475, name: 'Encuentro', color: '#ff91ba' },
  { id: 'radar', x: 2020, y: 1620, name: 'Autovía', color: '#64efc5' },
  { id: 'drift', x: 365, y: 1197, name: 'Drift', color: '#ffce69' },
]
const controls = {
  left: [26, 564, 136, 128],
  right: [174, 564, 136, 128],
  brake: [952, 564, 136, 128],
  gas: [1100, 537, 154, 155],
  hand: [952, 464, 136, 84],
  enter: [485, 440, 310, 66],
  map: [26, 23, 226, 152],
} satisfies Record<string, Box>
type Button = keyof typeof controls
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(v, b))
function panel(c: Ctx, b: Box, accent: string, bg = '#14182bf2') {
  const [x, y, w, h] = b
  c.beginPath()
  c.moveTo(x + 10, y)
  c.lineTo(x + w, y)
  c.lineTo(x + w, y + h - 10)
  c.lineTo(x + w - 10, y + h)
  c.lineTo(x, y + h)
  c.lineTo(x, y + 10)
  c.closePath()
  c.fillStyle = bg
  c.fill()
  c.lineWidth = 2
  c.strokeStyle = accent
  c.stroke()
}
function ui(
  c: Ctx,
  t: string,
  x: number,
  y: number,
  size: number,
  color = '#fff',
  align: CanvasTextAlign = 'center',
  italic = false,
) {
  c.font = italic
    ? 'italic 800 ' + size + 'px "Barlow Condensed",sans-serif'
    : '700 ' + size + 'px "Chakra Petch",monospace'
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillStyle = color
  c.fillText(t, x, y)
}

function trafficRoute(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  reverse: boolean,
  delay: number,
  color: string,
) {
  const k = reverse ? -16 : 16
  const points: Route = [
    [x1 + k, y1 + k],
    [x2 - k, y1 + k],
    [x2 - k, y2 - k],
    [x1 + k, y2 - k],
  ]
  if (reverse) points.reverse()
  let target = 1,
    x = points[0][0] + delay,
    y = points[0][1],
    angle = 0,
    stalled = 0
  return {
    move(dt: number, px: number, py: number) {
      stalled = Math.max(0, stalled - dt)
      const [tx, ty] = points[target]
      angle = Math.atan2(ty - y, tx - x)
      const forward = (px - x) * Math.cos(angle) + (py - y) * Math.sin(angle)
      const side = (py - y) * Math.cos(angle) - (px - x) * Math.sin(angle)
      if (stalled === 0 && !(forward > 0 && forward < 64 && Math.abs(side) < 21)) {
        const d = (54 + (delay % 27)) * dt
        if (Math.hypot(tx - x, ty - y) < d) {
          x = tx
          y = ty
          target = (target + 1) % points.length
        } else {
          x += Math.cos(angle) * d
          y += Math.sin(angle) * d
        }
      }
    },
    contact(px: number, py: number) {
      if (Math.hypot(px - x, py - y) < 22) {
        stalled = 0.4
        return true
      }
      return false
    },
    paint(c: Ctx, night: number) {
      topCar(c, x, y, angle, color, undefined, stalled > 0, night)
    },
  }
}
function clock(time: number) {
  return `${String(Math.floor(time / 60) % 24).padStart(2, '0')}:${String(Math.floor(time % 60)).padStart(2, '0')}`
}
let elapsed = 0
const driftX = 365,
  driftY = 1197,
  driftRadius = 82
const meetChoices: Box[] = [
  [244, 322, 385, 132],
  [651, 322, 385, 132],
]
const sprintChoice: Box = [244, 474, 500, 62]
const meetClose: Box = [764, 474, 272, 62]
function meetPanel(c: Ctx) {
  rect(c, 0, 0, 1280, 720, '#070d1cc9')
  panel(c, [209, 146, 862, 437], '#e98daa')
  ui(c, 'ENCUENTRO DE URDIBAI', 640, 192, 42, '#ffb0ca', 'center', true)
  ui(c, '«Nos juntamos aquí después del turno. ¿Qué te apetece?', 640, 248, 24)
  ui(c, 'Te marco la salida. Pulsa E o toca el aviso al llegar.»', 640, 284, 24)
  for (const [i, b] of meetChoices.entries()) {
    const color = i ? '#b8a5ff' : '#ffce69',
      cx = b[0] + b[2] / 2
    panel(c, b, color, '#232a44')
    ui(c, i ? '[D]  ALTO DE LAIA' : '[A]  DRIFT DEL PUERTO', cx, 354, 29, color, 'center', true)
    ui(c, i ? '26 pasos en 95 s' : '400 puntos en 20 s', cx, 393, 21)
    const done = i ? p.records.hill > 0 && p.records.hill <= 95 : p.records.drift >= 400
    ui(c, done ? 'Premio conseguido' : '1.ª vez   +750 €   +25 REP', cx, 428, 18, '#8aedbd')
  }
  panel(c, sprintChoice, '#54e4b7', '#232a44')
  const sprintDone = p.records.sprint > 0 && p.records.sprint <= 34
  ui(c, '[W]  SPRINT AL MUELLE · 34 s', 494, 496, 21, '#54e4b7', 'center', true)
  ui(c, sprintDone ? 'Récord ' + p.records.sprint.toFixed(2) + ' s' : '1.ª vez   +550 €   +20 REP', 494, 521, 16, '#8aedbd')
  panel(c, meetClose, '#8d92ac')
  ui(c, '[M]  SEGUIR RUTA', 900, 508, 22)
}

// Autovía cerrada durante las tandas. Los dos últimos cruces de la ciudad y la
// bajada de Laia forman 340 m útiles, a la escala del mundo de 7,5 px/m.
const straightEntry: Box = [1074, 195, 185, 90]
const straightExit: Box = [24, 24, 207, 72]
const again: Box = [956, 549, 288, 135]
const pedal: Box = [975, 536, 271, 150]
const foot: Box = [34, 536, 271, 150]
const camera = 200
const runoff = 140
const sixty = 60 / 3.6
const straightTargets = [
  { id: 'launch', name: '0 – 60 KM/H', target: 5.4, unit: 's', digits: 2 },
  { id: 'radar', name: 'RADAR · 200 M', target: 96, unit: 'km/h', digits: 1 },
  { id: 'stop', name: '60 – 0 KM/H', target: 17, unit: 'm', digits: 2 },
]
function trial(car: Car, wet: boolean) {
  const r = racer(car, false)
  let t = 0,
    carry = 0,
    sprint = 0,
    radar = 0,
    falling = 0,
    braking = 0,
    delay = 0,
    signal = 0
  let heat = 82,
    spin = 0,
    shifts = 0,
    done = '',
    receipts = 0
  let armed = false,
    fullStop = true
  const fuelIdle = fuelUse(car, 1, 0),
    fuelFull = fuelUse(car, 1)
  const surface = wet ? 'mojado' : 'seco'
  const keys = straightTargets.map((g) => 'autovia.' + car.id + '.' + surface + '.' + g.id)
  const old = keys.map((k) => p.records[k] || 0)
  const fresh = new Set<number>()
  function finish(reason: string) {
    done = reason
    if (!reason) {
      done = 'FIN DE LA TANDA'
      if (falling && fullStop) braking = r.x - falling
      ;[sprint, radar, braking].forEach((value, i) => {
        if (!value) return
        const { id, target } = straightTargets[i]
        if (!old[i] || (i === 1 ? value > old[i] : value < old[i])) {
          p.records[keys[i]] = value
          fresh.add(i)
        }
        const prize = 'prize' + id
        if (!p.journey[prize] && (i === 1 ? value >= target : value <= target)) {
          receipts++
          p.journey[prize] = 1
          p.money += 300
          p.rep += 10
        }
      })
    }
    if (t > 0 && r.x > 10) {
      wearAfterRace(
        car,
        {
          time: t,
          peakHeat: heat,
          wheelspin: spin,
          shifts,
          overrevs: r.overrevs,
          damage: r.damage,
          top: r.top * 3.6,
          won: false,
          falseStart: false,
          rival: 0,
          speed: radar,
          t100: 0,
          t200: 0,
          reaction: 0,
          splits: [],
        },
        r.x,
      )
    }
    save()
    motor(r.s.sound, 890, 0, 0, car.parts.exhaust || 0, car)
    sfx(reason ? 'lose' : receipts ? 'win' : 'beep')
  }
  function update(dt: number, gas: boolean, brake: boolean) {
    if (done) return
    if (!gas) armed = true
    if (!t && (!armed || !gas || brake)) {
      motor(r.s.sound, 890, 0, 0, car.parts.exhaust || 0, car)
      return
    }
    // Misma transmisión, curvas, adherencia, temperatura y resistencia que en drag.
    // Al frenar se corrige también el desplazamiento del subpaso por integración trapezoidal.
    const h = 1 / 120
    carry += dt
    while (carry >= h && !done) {
      carry -= h
      const x = r.x,
        v = r.v,
        damage = r.damage
      if (step(r, h, gas && !brake, false, false, true, wet, false)) shifts++
      if (brake) {
        const grip = r.s.grip * (wet ? 0.77 : 1) * clamp(1 - Math.abs(r.tyre - 67) * 0.003, 0.75, 1)
        const pedal = (r.s.brakeFactor ?? 1) * (1 + 0.12 * (car.parts.brakes || 0))
        const bias = 1 - 0.009 * Math.abs(60 - car.tune.bias)
        const deceleration = 9.81 * Math.min(pedal, grip * 1.14) * bias
        r.v = Math.max(0, r.v - h * deceleration)
        r.x = x + (v + r.v) * h * 0.5
      }
      t += h
      if (r.slip > 0.2) spin += h
      heat = Math.max(heat, r.heat)
      car.damage = Math.min(100, car.damage + (r.damage - damage))
      car.fuel = Math.max(0, car.fuel - (r.x - x) * (gas && !brake ? fuelFull : fuelIdle))
      if (!sprint && v < sixty && r.v >= sixty) sprint = t - (h * (r.v - sixty)) / (r.v - v)
      if (!signal && r.x >= camera) {
        const alpha = (camera - x) / (r.x - x)
        signal = t - h * (1 - alpha)
        radar = 3.6 * (v + (r.v - v) * alpha)
        sfx('go')
      }
      if (signal) {
        if (brake && !delay) delay = t - signal
        if (!falling && v >= sixty && r.v < sixty) falling = x + ((r.x - x) * (v - sixty)) / (v - r.v)
        if (falling && !brake) fullStop = false
      }
      if (!car.fuel) finish('SIN COMBUSTIBLE')
      else if (r.x >= camera + runoff) finish('FIN DE ESCAPATORIA')
      else if (t > 40) finish('TIEMPO AGOTADO')
      else if (signal && r.v < 0.02) finish('')
      else if (!signal && r.v < 0.02 && t > 1 && !gas) finish('PARADA ANTES DEL RADAR')
    }
    if (!done) motor(r.s.sound, r.rpm, gas && !brake ? 1 : 0.1, r.boost, car.parts.exhaust || 0, car)
  }
  function render(c: Ctx, g: Ctx, road: HTMLCanvasElement, gas: boolean, brake: boolean) {
    const green = '#64efc5',
      red = '#ff716e',
      gold = '#ffd77d',
      dim = '#adc0de'
    const trackX = 2800 - r.x * 7.5,
      offset = Math.round(trackX - 330),
      radarX = 2800 - camera * 7.5
    rect(g, 0, 0, 512, 288, '#24243e')
    g.drawImage(road, offset, 1476, 512, 288, 0, 0, 512, 288)
    g.save()
    g.translate(-offset, 0)
    for (const sign of [-1, 1]) {
      const y = 144 + sign * 25
      for (let i = 0; i < 70; i++) {
        const a = 2800 - i * 37.5
        if (a < offset - 30 || a > offset + 540) continue
        const color = i < 40 ? green : red
        rect(g, a, y - 1, 36, 3, i % 2 ? '#f7f5eb' : color)
        rect(g, a, y - 4, 9, 8, '#241f36')
        rect(g, a + 1, y - 4, 6, 6, '#ff6944')
        rect(g, a + 2, y - 3, 4, 2, '#fff6bb')
        if (sign < 0 && i % 5 === 0) {
          rect(g, a - 24, y - 25, 48, 17, '#17192e')
          label(g, a, y - 16, i * 5 + ' M', 11, color)
        }
      }
    }
    rect(g, radarX - 1050, 119, 1050, 50, '#ff513c45')
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 2; j++)
        rect(g, radarX - 5 + j * 5, 119 + i * 5, 5, 5, (i + j) % 2 ? '#12182b' : '#f9ebce')
    rect(g, 2800, 119, 3, 50, '#f9ebce')
    rect(g, radarX - 25, 174, 50, 16, '#101426')
    label(g, radarX, 182, 'FRENA', 12, red)
    if (wet) rect(g, offset, 0, 512, 288, '#101a4660')
    if (brake && r.v > 1) {
      for (const d of [-6, 6]) rect(g, trackX + 12, 143 + d, 20, 3, '#211d36a6')
    }
    topCar(g, trackX, 144, Math.PI, car.look.color, car, brake, 0)
    g.restore()
    c.save()
    c.imageSmoothingEnabled = false
    c.drawImage(g.canvas, 0, 0, 1280, 720)
    panel(c, straightExit, '#98aacb')
    ui(c, '[M]  SALIR', 127, 60, 25)
    panel(c, [250, 24, 924, 72], '#98aacb')
    ui(c, 'AUTOVÍA  /  ' + surface.toUpperCase(), 270, 60, 27, '#fff', 'left', true)
    ui(c, r.s.name + '   ·   ' + r.s.hp + ' CV', 640, 60, 22)
    ui(c, 'GAS   ' + Math.ceil(car.fuel) + ' %', 1148, 60, 21, green, 'right')
    if (!done) {
      const color = radar ? red : green
      panel(c, [310, 122, 660, 82], color)
      const advice = !armed
        ? 'SUELTA EL GAS'
        : !t
          ? 'ACELERA HASTA EL RADAR'
          : signal
            ? '¡FRENA HASTA PARAR!'
            : 'RADAR EN ' + Math.ceil(camera - r.x) + ' M'
      ui(c, advice, 640, 164, 43, color, 'center', true)
      const progress = clamp(r.x / (camera + runoff), 0, 1)
      rect(c, 300, 222, 400, 9, '#409f94')
      rect(c, 700, 222, 280, 9, '#df5f6c')
      rect(c, 697, 216, 6, 21, '#ffe7ca')
      dot(c, 300 + 680 * progress, 226, 11, '#ffffff')
      panel(c, [328, 497, 624, 189], '#6b738b')
      ui(c, Math.round(r.v * 3.6) + ' KM/H', 467, 557, 55, '#fff', 'center', true)
      ui(c, 'AUTO   ' + (r.gear + 1) + '   /   ' + Math.round(r.rpm) + ' RPM', 470, 612, 21, dim)
      ui(c, signal ? 'ESCAPATORIA' : '0 – 60 KM/H', 790, 539, 23, dim)
      ui(
        c,
        signal ? Math.ceil(camera + runoff - r.x) + ' m' : (sprint || t).toFixed(2) + ' s',
        790,
        587,
        42,
        gold,
        'center',
        true,
      )
      ui(c, '200 m de aceleración   ·   140 m para detenerte', 640, 657, 21)
      for (const [b, text, on, tint] of [
        [foot, 'FRENO  [S]', brake, red],
        [pedal, 'GAS  [W]', gas, green],
      ] as const) {
        panel(c, b, tint, on ? tint : '#11172bef')
        ui(c, text, b[0] + b[2] / 2, 610, 43, on ? '#152032' : tint, 'center', true)
      }
    } else {
      panel(c, [133, 134, 1014, 373], receipts ? green : gold)
      ui(c, done, 640, 180, 42, receipts ? green : gold, 'center', true)
      straightTargets.forEach(({ target, name, digits, unit }, i) => {
        const value = [sprint, radar, braking][i]
        const format = (n: number) => (n ? n.toFixed(digits) + ' ' + unit : '—')
        const x = 313 + i * 328
        ui(c, name, x, 240, 23, dim)
        const ok = value && (i === 1 ? value >= target : value <= target)
        ui(c, format(value), x, 293, 46, ok ? green : '#fff', 'center', true)
        ui(c, 'Meta   ' + (i === 1 ? '≥ ' : '≤ ') + format(target), x, 346, 21, dim)
        ui(
          c,
          fresh.has(i) ? 'NUEVO RÉCORD' : 'Récord   ' + format(old[i]),
          x,
          389,
          21,
          fresh.has(i) ? gold : dim,
        )
      })
      const note = receipts
        ? '+' + 300 * receipts + ' €    +' + 10 * receipts + ' REP por primeras metas'
        : !braking
          ? 'Entra a más de 60 km/h y mantén el freno hasta parar.'
          : 'Cada primera meta suma 300 € y 10 REP.'
      ui(c, note, 640, 459, 24, green)
      panel(c, [34, 549, 895, 135], '#7987a4')
      ui(
        c,
        'PUNTA   ' +
          (r.top * 3.6).toFixed(1) +
          ' km/h     /     REACCIÓN   ' +
          (delay ? delay.toFixed(3) + ' s' : '—'),
        482,
        592,
        23,
      )
      ui(c, 'Prueba con otros neumáticos, reparto de frenada o grupo final.', 482, 644, 22, dim)
      panel(c, again, green)
      ui(c, '[E]  REPETIR', 1100, 617, 38, green, 'center', true)
    }
    c.restore()
  }
  return { update, render, done: () => !!done }
}

export type DriveStart = {track:'explore'|'drift'|'circuit'|'hill', weather:number, clock:number}
export function world(ctx: Ctx, car: Car, delivery: boolean, visit: (place: string) => void, setup?:DriveStart): Scene {
  const unlocked = sandbox || stage() >= 15
  const to = destination()
  const fast = () => unlocked && !!p.journey.coast
  let district = drawDistrict(setup && setup.track!=='explore'?unlocked&&setup.track==='circuit':fast() && coastGoal(to))
  const isWet = ()=>setup?.weather?setup.weather===2:Math.cos(elapsed / 15 + Math.PI) > 0.62
  elapsed = p.journey.clock || 0
  let reportDue = !!(to && p.journey.handoff === stage() + 1)
  let spec: Stats = stats(car)
  let session: ReturnType<typeof trial> | undefined
  function enterTrial() {
    if (car.fuel < 1) {
      notice('Reposta antes de entrar en la autovía')
      return
    }
    session = trial(car, isWet())
    velocity = follow = steer = 0
    expanded = false
    hit = summaryUntil = 0
  }
  const inlandPlaces = points.filter((pt) =>
    delivery ? !['hill', 'meet', 'drift', 'radar'].includes(pt.id) : pt.id !== 'delivery',
  )
  if (unlocked) inlandPlaces.push(coastGate)
  let active = coast ? coastPlaces : inlandPlaces
  const route = () =>
    active.find(
      (pt) =>
        pt.id ===
        (delivery
          ? 'delivery'
          : coastGoal(to) && !coast
            ? 'coast'
            : to && !coastGoal(to) && coast
              ? 'inland'
              : to),
    )
  let meeting = false,
    driftLeft = 0,
    zonePoints = 0
  let summary = '',
    summaryUntil = 0,
    paid = false
  let courseMode: 'hill' | 'circuit' | 'sprint' | 'mirador' = coast ? 'circuit' : 'hill'
  let summaryPay = 750,
    summaryRep = 25
  function result(id: 'hill' | 'drift' | 'circuit' | 'sprint' | 'mirador', value: number) {
    const timed = id !== 'drift'
    if (recordVisit(id, value)) reportDue = true
    const prior = p.records[id] || (timed ? Infinity : 0)
    const best = timed ? Math.min(value, prior) : Math.max(value, prior)
    if (best > 0) p.records[id] = best
    const limit = id === 'circuit' ? 70 : id === 'hill' ? 95 : 34
    paid = timed ? prior > limit && value <= limit : prior < 400 && value >= 400
    summaryPay = id === 'sprint' ? 550 : id === 'mirador' ? 650 : 750
    summaryRep = id === 'sprint' ? 20 : 25
    if (paid) {
      p.money += summaryPay
      p.rep += summaryRep
      sfx('buy')
    }
    save()
    const format = (n: number) => (timed ? n.toFixed(2) + ' s' : n + ' pts')
    summary = format(value) + '   /   Récord ' + format(best)
    summaryUntil = elapsed + 7
  }
  let hillCourse = coast ? circuit.slice(1) : roads[11].slice(2)
  let cut = false,
    penalty = 0
  let gate = -1,
    startTime = 0
  function nextGate() {
    gate++
    if (gate === hillCourse.length) {
      result(courseMode, elapsed - startTime + penalty)
      target = undefined
      gate = -1
      return
    }
    const [gx, gy] = hillCourse[gate]
    target = {
      id: 'gate',
      x: gx,
      y: gy,
      name: gate === hillCourse.length - 1 ? 'Meta' : 'Paso ' + (gate + 1),
      color: '#ffd56e',
    }
  }

  const cityTraffic = [
    trafficRoute(180, 440, 920, 1050, false, 220, '#ece9e1'),
    trafficRoute(1260, 440, 2020, 1350, false, 280, '#4577bf'),
    trafficRoute(1260, 440, 2020, 1350, true, 570, '#ff9b46'),
    trafficRoute(550, 1050, 1640, 1620, true, 351, '#e5e4d8'),
    trafficRoute(180, 440, 2020, 1620, false, 520, '#1b2435'),
    trafficRoute(180, 760, 2020, 1350, false, 820, '#edc863'),
    trafficRoute(1260, 760, 1640, 1050, false, 236, '#3f546c'),
    trafficRoute(180, 1050, 920, 1620, false, 512, '#307e8f'),
    trafficRoute(1640, 1050, 2860, 1620, false, 410, '#72c58a'),
  ]
  const villageTraffic = [
    trafficRoute(735, 410, 990, 810, false, 113, '#43a5c5'),
    trafficRoute(480, 810, 990, 1110, true, 145, '#b84d58'),
    trafficRoute(750, 410, 2430, 570, false, 310, '#e39e46'),
  ]
  let traffic = coast ? villageTraffic : cityTraffic
  const fuelIdle = fuelUse(car, 1, 0),
    fuelFull = fuelUse(car, 1)
  const low = document.createElement('canvas')
  low.width = 512
  low.height = 288
  const g = low.getContext('2d', { alpha: false })!
  g.imageSmoothingEnabled = false
  let x = 1480,
    y = 744,
    yaw = Math.PI,
    heading = yaw,
    velocity = 0,
    steer = 0,
    gear = 1
  let expanded = false,
    hit = 0,
    impact = 0,
    follow = 0,
    running = true
  let target: Place | undefined = route()
  let marks: { x: number; y: number; a: number; age: number }[] = []
  let drift = 0,
    grace = 0
  function leave(id: string) {
    running = false
    visit(id)
  }
  function changeRegion() {
    district = drawDistrict(!coast)
    active = coast ? coastPlaces : inlandPlaces
    traffic = coast ? villageTraffic : cityTraffic
    hillCourse = coast ? circuit.slice(1) : roads[11].slice(2)
    if (coast && !p.journey.coast) {
      p.journey.coast = 1
      notice('Costa de Lur · Viaje rápido desbloqueado en el mapa')
      save()
    }
    reset()
    if (!coast) {
      x = 2490
      y = 280
    }
    marks = []
    summaryUntil = 0
    target = route()
  }
  function reset() {
    x = 1480
    y = 744
    yaw = heading = Math.PI
    if (coast) {
      x = 245
      y = 1345
      yaw = heading = -Math.PI / 4
    }
    velocity = follow = steer = 0
    expanded = false
    if (gate >= 0 || driftLeft > 0) {
      gate = -1
      target = undefined
      driftLeft = 0
    }
  }
  function startDrift(){
    x = driftX - 18
    y = driftY + 16
    yaw = heading = 0
    velocity = follow = zonePoints = drift = steer = 0
    target = undefined
    driftLeft = 20
  }
  function startCourse(){
    courseMode = coast ? 'circuit' : 'hill'
    hillCourse = coast ? circuit.slice(1) : roads[11].slice(2)
    if (coast) {
      x = 1850
      y = 810
      yaw = heading = velocity = follow = steer = 0
    }
    penalty = 0
    cut = false
    startTime = elapsed
    nextGate()
  }
  if (coast) reset()
  if(setup?.track==='drift')startDrift()
  if(setup?.track==='hill'||(setup?.track==='circuit'&&unlocked)){
    if(!coast){x=2200;y=440;yaw=heading=-Math.PI/4}
    startCourse()
  }
  function frame(dt: number, input: Input) {
    if (!running) return
    dt = Math.min(0.05, dt)
    const activeBtn = (b: Button) => input.pointers.some((p) => inBox(p.x, p.y, controls[b]))
    const tapped = (b: Box) => input.taps.some((p) => inBox(p.x, p.y, b))
    const key = (...codes: string[]) => codes.some((code) => input.keys.has(code))
    if (session) {
      if (input.pressed.has('KeyM') || tapped(straightExit)) {
        session = undefined
        spec = stats(car)
        motor(spec.sound, 890, 0, 0, car.parts.exhaust || 0, car)
        save()
        return
      }
      if (session.done() && (input.pressed.has('KeyE') || tapped(again))) {
        enterTrial()
        return
      }
      const held = (box: Box) => input.pointers.some((pt) => inBox(pt.x, pt.y, box))
      const gas = key('KeyW', 'ArrowUp') || held(pedal)
      const brake = key('KeyS', 'ArrowDown') || held(foot)
      session.update(dt, gas, brake)
      session.render(ctx, g, district, gas, brake)
      return
    }
    const available = !coast && !delivery && !reportDue && gate < 0 && !driftLeft
    if (meeting) {
      if (input.pressed.has('KeyW') || tapped(sprintChoice)) {
        courseMode = 'sprint'
        hillCourse = [
          [1260, 1350],
          [920, 1050],
          [550, 744],
        ]
        x = 1448
        y = 1475
        yaw = heading = -2.4
        velocity = follow = steer = penalty = 0
        cut = false
        startTime = elapsed
        meeting = false
        summaryUntil = 0
        nextGate()
        return
      }
      const choice =
        input.pressed.has('KeyA') || input.pressed.has('ArrowLeft') || tapped(meetChoices[0])
          ? 'drift'
          : input.pressed.has('KeyD') || input.pressed.has('ArrowRight') || tapped(meetChoices[1])
            ? 'hill'
            : ''
      if (choice) target = active.find((pt) => pt.id === choice)
      if (choice || input.pressed.has('KeyM') || tapped(meetClose)) meeting = false
      if (meeting) return
      input = { ...input, taps: [], pressed: new Set() }
    }
    if (input.pressed.has('KeyM') || tapped(expanded ? [26, 23, 163, 70] : controls.map)) expanded = !expanded
    else if (expanded && available && (input.pressed.has('KeyE') || tapped(straightEntry))) {
      enterTrial()
      return
    } else if (
      expanded &&
      fast() &&
      gate < 0 &&
      !driftLeft &&
      (input.pressed.has('KeyT') || tapped(travel))
    ) {
      changeRegion()
      return
    } else if (expanded && input.taps.length) {
      if (tapped([475, 605, 330, 58])) reset()
      else {
        const chosen = active.find((p) => tapped([223 + p.x * 0.268 - 62, 75 + p.y * 0.268 - 35, 124, 70]))
        if (chosen && !delivery && gate < 0 && !driftLeft) target = chosen === target ? undefined : chosen
        expanded = false
      }
    }
    if (input.pressed.has('KeyR')) reset()
    const gas = key('KeyW', 'ArrowUp') || activeBtn('gas')
    const brake = key('KeyS', 'ArrowDown') || activeBtn('brake')
    const hand = key('Space', 'KeyC') || activeBtn('hand')
    const left = key('KeyA', 'ArrowLeft') || activeBtn('left')
    const right = key('KeyD', 'ArrowRight') || activeBtn('right')
    const near = active.find((p) => Math.hypot(x - p.x, y - p.y) < 73)
    if (!expanded && near?.id === 'delivery') return leave('delivery')
    const now = setup?.clock ? (setup.clock===1?720:1350) : (17 * 60 + 32 + elapsed * 4) % 1440
    if (!expanded && coast && !p.journey.shell && Math.hypot(x - 170, y - 300) < 49) {
      p.journey.shell = 1
      save()
      sfx('buy')
      notice('Cofre de la cala · Koldo te espera en Encargos')
    }
    const interaction = reportDue
      ? 'story'
      : car.fuel <= 0
        ? 'fuel'
        : gate >= 0 || driftLeft > 0
          ? undefined
          : near?.id
    if (!expanded && interaction && (input.pressed.has('KeyE') || tapped(controls.enter))) {
      if (interaction === 'radar') {
        enterTrial()
        return
      }
      if (interaction === 'story') return leave('story')
      if (interaction === 'coast' || interaction === 'inland') {
        changeRegion()
        return
      }
      if (!['drift', 'hill', 'circuit', 'mirador', 'coast_dock'].includes(interaction)) {
        if (recordVisit(interaction, now)) return leave('story')
        if (interaction === 'light' || interaction === 'village') {
          if (interaction !== to)
            notice(
              interaction === 'village'
                ? 'Lur · Accede al circuito por el este'
                : 'La farera recibe visitas de 19:00 a 06:00',
            )
          return
        }
      }
      if (interaction === 'coast_dock') {
        velocity = follow = 0
        if (car.damage > 0) {
          const bill = Math.ceil(car.damage * 4)
          if (p.money >= bill) {
            p.money -= bill
            car.damage = 0
            save()
            sfx('repair')
            notice('Varadero · Chapa reparada por ' + euro(bill))
          } else {
            car.damage = Math.max(0, car.damage - 15)
            save()
            sfx('repair')
            notice('Varadero · Apañado de urgencia en ruta')
          }
        } else if (car.fuel < 25) {
          car.fuel = Math.min(100, car.fuel + 25)
          save()
          sfx('fuel')
          notice('Varadero · Garrafa de reserva +25 %')
        } else {
          notice('Varadero de Lur · Carrocería intacta')
        }
        return
      }
      if (interaction === 'meet') {
        velocity = 0
        follow = 0
        motor(spec.sound, 850, 0, 0, 0)
        meeting = true
        ctx.save()
        meetPanel(ctx)
        ctx.restore()
        return
      }
      summaryUntil = 0
      if (interaction === 'drift') {
        startDrift()
      } else if (interaction === 'mirador') {
        courseMode = 'mirador'
        hillCourse = [
          [1970, 570],
          [2430, 570],
          [2710, 350],
          [2880, 350],
        ]
        x = 1730
        y = 410
        yaw = heading = 0.45
        velocity = follow = steer = penalty = 0
        cut = false
        startTime = elapsed
        nextGate()
      } else if (interaction === 'hill' || interaction === 'circuit') {
        startCourse()
      } else return leave(interaction)
    }
    if (!expanded && gate >= 0 && target && Math.hypot(x - target.x, y - target.y) < 66) nextGate()
    const visible = driftLeft > 0 ? [] : gate >= 0 && target ? [target] : active

    const night = clamp(Math.max(420 - now, now - 1100) / 165, 0, 1)
    const rain = isWet()
    const road = onRoad(x, y)
    const grass = (coast || !inPort(x, y)) && !road
    if (!expanded && coast && gate >= 0 && courseMode === 'circuit') {
      const outside = distance(x, y, circuit) > 57
      if (outside && !cut) {
        penalty += 5
        notice('Límites de pista · +5 s')
      }
      cut = outside
    }
    const speed = Math.abs(velocity)
    const slip = hand && speed > 34 && Math.abs(steer) > 0.2
    if (!expanded) {
      elapsed += dt
      p.journey.clock = elapsed
      hit = Math.max(hit - dt, 0)
      for (const ai of traffic) ai.move(dt, x, y)
      // Velocidad en píxeles por segundo, a 7,5 px/m. La dirección del
      // movimiento sigue con retraso al eje durante la pérdida de adherencia.
      const traction = clamp(spec.grip * (rain ? 0.8 : 1) * (grass ? 0.5 : 1), 0.35, 1.48)
      steer += (Number(right) - Number(left) - steer) * Math.min(1, dt * 11)
      const power = clamp((spec.hp * 7.5) / spec.kg, 0.48, 2.4)
      const accel = car.fuel > 0 ? Math.min(power * 54, traction * 66) : 0
      const stopping =
        100 *
        traction *
        (spec.brakeFactor ?? 1) *
        (1 + 0.12 * (car.parts.brakes || 0)) *
        (1 - 0.009 * Math.abs(60 - car.tune.bias))
      const drive =
        gas && brake
          ? 0
          : gas
            ? velocity < -2
              ? stopping
              : accel
            : brake
              ? velocity > 2
                ? -stopping
                : -accel * 0.66
              : 0
      const drag =
        (grass ? 0.55 : 0.035) * speed + speed * speed * 0.00019 + (hand ? Math.min(36, 5 + 0.41 * speed) : 6)
      velocity += drive * dt
      velocity = Math.sign(velocity) * Math.max(0, Math.abs(velocity) - drag * dt)
      velocity = clamp(velocity, -67, 370 + power * 35)
      yaw += dt * steer * (slip ? 3.7 : Math.max(1.38, 2.92 - speed * 0.006)) * clamp(velocity / 44, -1, 1)
      heading += (yaw - heading) * Math.min(1, dt * (slip ? 3 : 14) * traction)
      car.fuel = Math.max(
        0,
        car.fuel - ((speed / 7.5) * (gas ? fuelFull : fuelIdle) + (gas ? 0.06 : 0.008)) * dt,
      )
      const nx = x + Math.cos(heading) * velocity * dt,
        ny = y + Math.sin(heading) * velocity * dt
      const collision = blocked(nx, ny) || traffic.some((ai) => ai.contact(nx, ny))
      if (collision) {
        if (!hit && speed > 25) {
          sfx('crash')
          hit = 0.45
          impact = Math.min(100 - car.damage, speed * 0.016)
          car.damage += impact
        }
        velocity *= -0.31
        if (
          !blocked(x - Math.cos(heading) * Math.sign(speed), y - Math.sin(heading) * Math.sign(speed)) &&
          drive > 0
        ) {
          x -= Math.cos(heading)
          y -= Math.sin(heading)
        }
      } else {
        x = nx
        y = ny
      }
      if (slip) {
        sfx('skid')
        const slide = dt * speed * Math.abs(Math.sin(yaw - heading))
        drift += slide
        if (driftLeft > 0 && Math.hypot(x - driftX, y - driftY) <= driftRadius && !collision)
          zonePoints += slide
        grace = 1.5
        marks.push({ x, y, a: yaw, age: 0 })
      }
      if (driftLeft > 0) {
        driftLeft = Math.max(0, driftLeft - dt)
        if (!driftLeft) result('drift', Math.floor(zonePoints))
      }
      if ((grace -= dt) <= 0 || collision) drift = 0
      marks = marks.filter((m) => (m.age += dt) < 3)
      const newGear = 1 + Math.min(spec.gears.length - 1, Math.floor(speed / 88))
      if (gear !== newGear) {
        gear = newGear
        sfx('shift')
      }
      const rpm = clamp(
        ((speed * spec.gears[gear - 1] * spec.final) / 1.94) * 8 + (gas ? 950 : 560),
        840,
        spec.limit,
      )
      motor(
        spec.sound,
        rpm,
        gas ? 1 : brake ? 0.36 : 0.1,
        (spec.boost * rpm) / spec.limit,
        car.parts.exhaust || 0,
        car,
      )
    }
    // Cámara con anticipación de trayectoria. El lienzo de escena se amplía
    // con vecino más próximo, la instrumentación permanece a resolución nativa.
    follow += (clamp(velocity * 0.32, -42, 76) - follow) * Math.min(1, dt * 4)
    const camX = Math.round(clamp(x - 256 + follow * Math.cos(heading), 0, W - 512))
    const camY = Math.round(clamp(y - 144 + follow * Math.sin(heading), 0, H - 288))
    g.save()
    g.drawImage(district, camX, camY, 512, 288, 0, 0, 512, 288)
    g.translate(-camX, -camY)
    for (const m of marks) {
      for (const s of [-1, 1]) {
        const dx = m.x - 11 * Math.cos(m.a) - 6 * s * Math.sin(m.a)
        const dy = m.y - 11 * Math.sin(m.a) + 6 * s * Math.cos(m.a)
        g.globalAlpha = 0.6 * (1 - m.age / 3)
        rect(g, dx - 2, dy - 2, 4, 4, '#191526')
        if (m.age < 0.5) {
          g.globalAlpha = 0.24 * (1 - 2 * m.age)
          rect(g, dx - 4, dy - m.age * 28, 9, 7, '#eee4d6')
        }
      }
    }
    g.globalAlpha = 1
    if (target) {
      const theta = Math.atan2(target.y - y, target.x - x)
      const length = Math.hypot(target.x - x, target.y - y)
      if (length > 80) {
        g.save()
        g.translate(Math.round(x), Math.round(y))
        g.rotate(theta)
        for (let i = 0; i < 3; i++) {
          const px = 34 + 10 * i + ((elapsed * 28) % 10)
          g.globalAlpha = 1 - i * 0.22
          segment(
            g,
            [
              [px - 5, -6],
              [px, 0],
              [px - 5, 6],
            ],
            3,
            target.color,
          )
        }
        g.restore()
      }
    }
    g.save()
    const sunset = Math.min(1, Math.max(0, 1 - Math.abs(1080 - now) / 110))
    g.globalCompositeOperation = 'soft-light'
    g.globalAlpha = sunset * 0.65
    rect(g, camX, camY, 512, 288, '#ff9168')
    g.globalCompositeOperation = 'source-over'
    g.globalAlpha = night * 0.56 + (rain ? 0.14 : 0)
    rect(g, camX, camY, 512, 288, '#141539')
    if (night > 0) {
      g.globalCompositeOperation = 'screen'
      g.globalAlpha = night
      for (const [xx, yy] of windows) {
        if (xx > camX - 10 && xx < camX + 512 && yy > camY - 10 && yy < camY + 288) {
          rect(g, xx, yy, 3, 8, '#ffb961c9')
          rect(g, xx + 4, yy, 4, 8, '#ffb961c9')
        }
      }
      for (const [a, b] of lights) {
        if (a < camX - 50 || a > camX + 562 || b < camY - 50 || b > camY + 338) continue
        const glow = g.createRadialGradient(a, b - 6, 1, a, b - 6, 42)
        glow.addColorStop(0, '#ffb96499')
        glow.addColorStop(0.4, '#fd9d4444')
        glow.addColorStop(1, '#ed804800')
        g.fillStyle = glow
        g.fillRect(a - 42, b - 48, 84, 86)
        rect(g, a - 1, b - 9, 5, 4, '#fff6b8')
      }
    }
    g.restore()
    if (driftLeft > 0) {
      const inside = Math.hypot(x - driftX, y - driftY) <= driftRadius
      g.beginPath()
      g.arc(driftX, driftY, driftRadius, 0, 2 * Math.PI)
      g.strokeStyle = inside ? '#ffcd52' : '#ff5a47'
      g.lineWidth = 2
      g.stroke()
    }
    for (const ai of traffic) ai.paint(g, night)
    g.save()
    g.translate(x + 3, y + 3)
    g.rotate(yaw)
    rect(g, -15, -8, 32, 17, '#17142577')
    g.restore()
    topCar(g, x, y, yaw, car.look.color, car, brake, night)
    g.restore()
    if (rain)
      for (let i = 0; i < 125; i++) {
        const a = (i * 173 + elapsed * 96) % 512,
          b = (i * 71 + elapsed * 264) % 288
        segment(
          g,
          [
            [a, b],
            [a + 3, b + 9],
          ],
          1,
          '#bbdaef70',
        )
      }
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(low, 0, 0, 1280, 720)
    if (hit > 0.25) rect(ctx, 0, 0, 1280, 720, '#ff28282a')
    for (const pt of visible) {
      const a = (pt.x - camX) * 2.5,
        b = (pt.y - camY) * 2.5
      if (a < -100 || a > 1380 || b < -10 || b > 846) continue
      const w = pt.name.length * 12 + 37,
        bob = Math.sin(elapsed * 3) * 4
      ctx.strokeStyle = pt.color
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(a, b, 24 + Math.sin(elapsed * 4) * 4, 0, Math.PI * 2)
      ctx.stroke()
      const py = b - 82 + bob
      panel(ctx, [a - w / 2, py, w, 38], pt.color)
      ui(ctx, pt.name.toUpperCase(), a, py + 20, 19, pt.color)
      segment(
        ctx,
        [
          [a - 9, py + 45],
          [a, py + 53],
          [a + 9, py + 45],
        ],
        4,
        pt.color,
      )
    }
    const cyan = '#66edcd',
      yellow = '#ffd673'
    // Instrumentación
    panel(ctx, [268, 23, 282, 78], '#727893')
    const area = coast
      ? distance(x, y, circuit) < 90
        ? 'CIRCUITO DE LUR'
        : x < 1160 && y < 1200
          ? 'LUR'
          : 'COSTA DE LUR'
      : x < 990
        ? 'EL PUERTO'
        : x < 1200
          ? 'LA RÍA'
          : x > 2110
            ? 'ALTO DE LAIA'
            : y > 1530
              ? 'AUTOVÍA'
              : 'URDIBAI'
    ui(ctx, area, 285, 50, 27, '#fff', 'left', true)
    ui(
      ctx,
      clock(now) + '  /  ' + (rain ? 'LLUVIA' : night > 0.5 ? 'NOCHE' : 'DESPEJADO'),
      285,
      80,
      18,
      '#c7cfe8',
      'left',
    )
    if (target) {
      panel(ctx, [267, 111, 282, 52], target.color)
      ui(ctx, target.name, 281, 138, 20, target.color, 'left')
      ui(ctx, Math.round(Math.hypot(target.x - x, target.y - y) / 7.5) + ' m', 533, 138, 18, '#fff', 'right')
    }
    panel(ctx, [898, 23, 273, 78], '#727893')
    for (const [i, t, n, col] of [
      [0, 'GAS', car.fuel, cyan],
      [1, 'ESTADO', 100 - car.damage, yellow],
    ] as const) {
      const yy = 50 + i * 29
      ui(ctx, t, 913, yy, 17, '#e3e7ff', 'left')
      rect(ctx, 990, yy - 6, 108, 11, '#484e65')
      rect(ctx, 990, yy - 6, n * 1.08, 11, n < 20 ? '#ff5258' : col)
      ui(ctx, Math.ceil(n) + '%', 1157, yy, 17, '#fff', 'right')
    }
    if (gate >= 0 || driftLeft > 0) {
      panel(ctx, [571, 23, 305, 78], yellow)
      ui(
        ctx,
        gate >= 0
          ? (courseMode === 'circuit' ? 'LUR   ' : courseMode === 'mirador' ? 'FARO   ' : courseMode === 'sprint' ? 'MUELLE   ' : 'ALTO DE LAIA   ') +
              (gate + 1) +
              ' / ' +
              hillCourse.length
          : 'DRIFT   ' + Math.floor(zonePoints) + ' / ' + (to === 'drift' ? activeOrder()?.threshold : 400),
        723,
        47,
        19,
        yellow,
      )
      ui(
        ctx,
        gate >= 0
          ? (elapsed - startTime + penalty).toFixed(2) +
              ' / ' +
              (to === courseMode && (activeOrder()?.threshold || 0) < 9999
                ? activeOrder()?.threshold
                : courseMode === 'circuit'
                  ? 70
                  : courseMode === 'hill'
                    ? 95
                    : 34) +
              ' s'
          : driftLeft.toFixed(1) + ' s',
        723,
        78,
        33,
        '#fff',
        'center',
        true,
      )
      if (driftLeft > 0) {
        const inside = Math.hypot(x - driftX, y - driftY) <= driftRadius
        panel(ctx, [361, 122, 558, 47], inside ? yellow : '#fa655a')
        ui(
          ctx,
          inside ? 'Gira con GAS y FRENO DE MANO dentro del círculo' : 'Regresa al círculo para sumar puntos',
          640,
          146,
          20,
        )
      }
    } else if (elapsed < summaryUntil) {
      panel(ctx, [386, 170, 508, 90], paid ? cyan : yellow)
      ui(
        ctx,
        paid ? `OBJETIVO SUPERADO   +${summaryPay} €   +${summaryRep} REP` : 'FIN DEL RETO',
        640,
        196,
        22,
        paid ? cyan : yellow,
      )
      ui(ctx, summary, 640, 232, 25)
    } else if (drift || hit > 0) {
      const title = hit > 0 ? 'IMPACTO  /  −' + impact.toFixed(1) + '%' : 'DERRAPE  +' + Math.round(drift)
      panel(ctx, [474, 192, 332, 48], hit > 0 ? '#ef4e51' : yellow)
      ui(ctx, title, 640, 218, 25, hit > 0 ? '#ff7777' : yellow)
    }
    const touch = (b: Button, t: string, k: string, accent = '#f0f3ff') => {
      const [a, b0, w, h] = controls[b],
        on = activeBtn(b) || { gas, brake, hand, left, right, enter: false, map: false }[b]
      panel(ctx, controls[b], accent, on ? accent : '#111728dd')
      const fg = on ? '#15162a' : accent
      if (b === 'left' || b === 'right') {
        const s = b === 'left' ? -1 : 1
        segment(
          ctx,
          [
            [a + w / 2 - s * 7, b0 + 28],
            [a + w / 2 + s * 11, b0 + 47],
            [a + w / 2 - s * 7, b0 + 66],
          ],
          9,
          fg,
        )
      } else
        ui(ctx, t, a + w / 2, b0 + h * 0.38, b === 'gas' ? 39 : b === 'hand' ? 22 : 24, fg, 'center', true)
      ui(ctx, k, a + w / 2, b0 + h * 0.76, 18, on ? '#161c30' : '#c3cbe3')
    }
    touch('left', '', 'A')
    touch('right', '', 'D')
    touch('brake', 'FRENO / R', 'S', '#ff9082')
    touch('hand', 'F. MANO', 'ESPACIO')
    touch('gas', 'GAS', 'W', cyan)
    if (interaction) {
      panel(ctx, controls.enter, reportDue || car.fuel <= 0 ? yellow : near!.color)
      ui(
        ctx,
        reportDue
          ? '[E]  INFORMAR'
          : car.fuel <= 0
            ? '[E]  PEDIR GASOLINA'
            : '[E]  ' + near!.name.toUpperCase(),
        640,
        475,
        25,
      )
    }
    panel(ctx, [460, 601, 360, 91], '#6b738b')
    ui(ctx, String(Math.round(speed * 0.48)).padStart(3, '0'), 573, 650, 65, '#fff', 'right', true)
    ui(ctx, 'KM/H', 587, 660, 20, '#b9c3d5', 'left')
    rect(ctx, 667, 617, 2, 58, '#41495f')
    ui(ctx, 'AUTO', 688, 655, 18, '#99a5c4', 'left')
    ui(ctx, velocity < -0.1 ? 'R' : velocity > 0 ? String(gear) : 'N', 774, 649, 46, cyan, 'center', true)
    if (
      interaction === 'drift' ||
      interaction === 'hill' ||
      interaction === 'circuit' ||
      interaction === 'radar' ||
      interaction === 'mirador' ||
      interaction === 'coast_dock'
    ) {
      panel(ctx, [366, 517, 548, 50], '#8b90ac')
      ui(
        ctx,
        interaction === to && activeOrder()
          ? activeOrder()!.goal
          : interaction === 'drift'
            ? '400 pts en 20 s · Derrapa dentro del círculo'
            : interaction === 'radar'
              ? '0–60 · Radar a 200 m · Frenada hasta parar'
              : interaction === 'circuit'
                ? '24 pasos en 70 s · Fuera de pista +5 s'
                : interaction === 'mirador'
                  ? 'Subida al Faro en 34 s · Sigue las flechas'
                  : interaction === 'coast_dock'
                    ? 'Asistencia costera · Chapa y reserva en ruta'
                    : '26 pasos en 95 s · Sigue las flechas',
        640,
        543,
        21,
        yellow,
      )
    }
    if (expanded) {
      rect(ctx, 0, 0, 1280, 720, '#080d21da')
      panel(ctx, [206, 59, 860, 519], '#7884ae')
    }
    const mapX = expanded ? 223 : 34,
      mapY = expanded ? 75 : 30,
      k = expanded ? 0.268 : 0.068
    if (expanded) {
      panel(ctx, [26, 23, 163, 70], '#878ca8')
      ui(ctx, '[M] VOLVER', 108, 60, 21)
    } else panel(ctx, controls.map, '#878ca8')
    ctx.save()
    ctx.translate(mapX, mapY)
    ctx.scale(k, k)
    rect(ctx, 0, 0, W, H, '#20423f')
    if (!coast) rect(ctx, 100, 300, 2000, 1380, '#373f56')
    for (const w of coast ? coastWater : water) rect(ctx, ...w, '#275e85')
    for (const route of coast ? coastRoads : roads) segment(ctx, route, expanded ? 33 : 39, '#7987a4')
    if (gate >= 0) segment(ctx, coast ? circuit : roads[11], expanded ? 25 : 32, '#ffe691')
    if (target)
      segment(
        ctx,
        [
          [x, y],
          [target.x, target.y],
        ],
        expanded ? 11 : 20,
        target.color,
        [35, 35],
      )
    for (const pt of visible) {
      dot(ctx, pt.x, pt.y, (pt === target ? 8 : 6) / k, '#182037')
      dot(ctx, pt.x, pt.y, (pt === target ? 6 : 4) / k, pt.color)
    }
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(yaw)
    ctx.scale(1 / k, 1 / k)
    ctx.beginPath()
    ctx.moveTo(12, 0)
    ctx.lineTo(-8, -8)
    ctx.lineTo(-4, 0)
    ctx.lineTo(-8, 8)
    ctx.closePath()
    ctx.fillStyle = '#fff'
    ctx.fill()
    ctx.strokeStyle = '#091327'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.restore()
    ctx.restore()
    if (expanded) {
      for (const pt of visible) {
        const xx = mapX + pt.x * k,
          yy = mapY + pt.y * k
        panel(ctx, [xx - 55, yy - 41, 110, 32], pt.color)
        ui(ctx, pt.name, xx, yy - 24, 17, pt.color)
      }
      if (available) {
        panel(ctx, straightEntry, cyan)
        ui(ctx, '[E] AUTOVÍA', 1167, 222, 23, cyan)
        ui(ctx, 'Radar y frenos', 1167, 258, 20)
      }
      if (fast() && gate < 0 && !driftLeft) {
        panel(ctx, travel, cyan)
        ui(ctx, '[T] VIAJE RÁPIDO', 1167, 360, 17, cyan)
        ui(ctx, coast ? 'URDIBAI' : 'COSTA DE LUR', 1167, 389, 20)
      }
      if (coast) {
        ui(ctx, 'COSTA DE LUR', 630, 120, 21, '#98ebeb')
        ui(
          ctx,
          'Vuelta   ' + (p.records.circuit ? p.records.circuit.toFixed(2) + ' s' : '—'),
          961,
          636,
          21,
          '#ffa9d0',
        )
      } else {
        ui(ctx, 'ALTO DE LAIA', 938, 336, 19, '#9cc7b1')
        ui(ctx, 'Drift   ' + (p.records.drift ? p.records.drift + ' pts' : '—'), 324, 636, 21, yellow)
        ui(
          ctx,
          'Crono   ' + (p.records.hill ? p.records.hill.toFixed(2) + ' s' : '—'),
          961,
          636,
          21,
          '#b8a5ff',
        )
      }
      ui(
        ctx,
        driftLeft > 0
          ? 'Derrapa dentro del círculo.  [R] Cancelar'
          : gate >= 0
            ? 'Pasa por cada punto amarillo.  [R] Cancelar'
            : delivery
              ? 'Entrega el pedido en el Muelle 3'
              : 'Toca un destino para marcarlo.  [M] Volver',
        640,
        33,
        23,
      )
      panel(ctx, [475, 605, 330, 58], '#a9b5d5')
      ui(ctx, '[R]  VOLVER AL INICIO', 640, 636, 21)
    } else {
      rect(ctx, 34, 152, 209, 18, '#151931')
      ui(ctx, '[M]   VER MAPA', 138, 161, 15)
    }
    ctx.restore()
  }
  return { frame }
}
