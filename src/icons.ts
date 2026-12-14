// Original pixel icons drawn on a 24 x 24 grid
const white = '#f4fbff',
  blue = '#9eb3d0',
  grey = '#516685',
  red = '#ff4254',
  gold = '#ffc343',
  dark = '#141828'
const shapes: Record<string, string[]> = {
  garage: [
    blue,
    'M2 8h20v13H2z',
    white,
    'M0 7h3V6h3V5h3V4h6v1h3v1h3v1h3v2H0z',
    dark,
    'M5 10h14v11H5z',
    grey,
    'M5 11h14v1H5zm0 2h14v1H5z',
    red,
    'M4 17h2v-2h12v2h2v3H4z',
    white,
    'M5 17h3v1H5zm11 0h3v1h-3z',
    grey,
    'M2 19h2v2H2zm18 0h2v2h-2z',
  ],
  shop: [
    grey,
    'M1 3h4v2h2v2h2v2h2v2h2v2h4v2h2v2h2v2h2v2h-2v2h-2v-2h-2v-2h-2v-2h-2v-4h-2v-2H9V9H7V7H5V5H1z',
    red,
    'M1 2h4v2h2v2h2v3H6V7H4V5H2zM13 14h4v2h2v2h2v2h1v2h-3v-2h-2v-2h-2v-2h-2z',
    white,
    'M13 4h2V2h5v1h-2v2h-2v2h2v1h2V6h2V4h1v6h-2v2h-7v2h-2v2h-2v2H8v2H6v2H2v-1H1v-4h2v-2h2v-2h2v-2h2V9h2V7h2z',
    blue,
    'M3 20h2v-2h2v-2h2v-2h2v-2h2v-2h7V9h2v2h-2v1h-6v2h-2v2h-2v2H8v2H6v2H3z',
    dark,
    'M3 18h2v2H3z',
  ],
  style: [
    blue,
    'M7 8h9v2h2v12H5V10h2zM9 4h5v4H9z',
    white,
    'M6 10h10v2H6zm2-6h4v3H8zM6 20h10v1H6z',
    '#f875cd',
    'M5 12h13v7H5zm9-7h4v1h-4zm4-2h2v1h-2zm3-2h2v2h-2zm0 4h2v1h-2zm-2 2h2v1h-2zm3 1h2v2h-2z',
    '#b43999',
    'M14 12h4v7h-4z',
    white,
    'M7 12h2v7H7zm4 3h2v2h-2z',
  ],
  dyno: [
    white,
    'M1 17V9h2V6h3V4h3V3h6v1h3v2h3v3h2v8h-3v-7h-2V8h-2V7H8v1H6v2H4v7z',
    blue,
    'M4 19h16v2H4z',
    '#62e4fb',
    'M4 12h2v2H4zm3-4h2v2H7zm4-1h2v2h-2z',
    red,
    'M17 7h2V5h2V3h2v3h-2v2h-2v2h-2v2h-2v4h-5v-4h3v-2h2V9h2z',
  ],
  world: [
    '#a4e7ca',
    'M1 9h3V8h3V7h2v2h5v2h3V9h3V8h3v12h-3v1h-3v1h-3v-1h-4v-1H7v1H4v1H1z',
    '#459995',
    'M8 9h3v2h5v11h-2v-1h-4v-1H8z',
    white,
    'M1 17h3v-2h4v1h5v1h3v-2h3v-2h4v2h-3v2h-2v2h-6v-1H7v-1H5v2H1z',
    red,
    'M8 3h2V1h6v2h2v6h-2v2h-1v2h-1v2h-2v-2h-2v-2H9V9H8z',
    white,
    'M11 4h4v4h-4z',
  ],
  race: [
    dark,
    'M4 2h18v13H4z',
    white,
    'M2 2h2v21H2zM4 2h5v4H4zm9 0h5v4h-5zM9 6h4v5H9zm9 0h4v5h-4zM4 11h5v4H4zm9 0h5v4h-5z',
    blue,
    'M2 15h1v8H2z',
  ],
  jobs: ['#87c9ff','M4 3h16v19H4z','#243d61','M6 6h12v14H6z','#f4fbff','M9 1h6v4H9zm-1 7h3v2H8zm4 0h4v2h-4zm-4 5h3v2H8zm4 0h4v2h-4zm-4 5h8v1H8z'],
  team: ['#ba98ff','M8 3h8v8H8zM6 12h12v3h3v7H3v-7h3z','#7457a3','M1 6h5v6H1zm17 0h5v6h-5zM0 13h3v8H0zm21 0h3v8h-3z','#f4fbff','M10 6h1v2h-1zm3 0h1v2h-1zM9 16h6v4H9z'],
  message: ['#ffcc7b','M2 3h20v15H9l-5 5v-5H2z','#4b3849','M5 6h14v9H5z','#f4fbff','M7 8h10v2H7zm0 4h7v1H7z'],
  cash: [
    '#299e69',
    'M1 8h22v11H1z',
    '#97ffb3',
    'M1 5h22v11H1z',
    '#38bc75',
    'M3 9h2V7h14v2h2v3h-2v2H5v-2H3z',
    '#beffd2',
    'M10 7h4v2h1v3h-1v2h-4v-2H9V9h1z',
  ],
  star: [
    gold,
    'M11 2h2v2h1v2h1v2h7v3h-2v2h-2v2h-1v3h1v4h-2v-1h-2v-1h-4v1H8v1H6v-4h1v-3H6v-2H4v-2H2V8h7V6h1V4h1z',
    '#fff295',
    'M11 4h1v7H4V9h6V7h1z',
  ],
  settings: [
    white,
    'M10 2h4v3h3V4h2v2h2v2h-2v2h3v4h-3v2h2v2h-2v2h-2v-1h-3v3h-4v-3H7v1H5v-2H3v-2h2v-2H2v-4h3V8H3V6h2V4h2v1h3z',
    dark,
    'M10 8h4v2h2v4h-2v2h-4v-2H8v-4h2z',
  ],
  sound: [white, 'M2 9h4V7h2V5h2V4h2v16h-2v-1H8v-2H6v-2H2zM15 8h2v8h-2zM18 5h2v2h2v10h-2v2h-2v-3h2V8h-2z'],
  mute: [
    white,
    'M2 9h4V7h2V5h2V4h2v16h-2v-1H8v-2H6v-2H2z',
    red,
    'M14 8h2v2h2v2h-2v2h-2v2h2v-2h2v-2h2v2h2v2h-2v-2h-2v-2h2v-2h2V8h-2v2h-2v2h-2v-2h-2z',
  ],
  arrow: [white, 'M6 3h4v2h2v2h2v2h2v2h2v2h-2v2h-2v2h-2v2h-2v2H6v-3h2v-2h2v-2h2v-4h-2V8H8V6H6z'],
  engine: [
    blue,
    'M6 4h10v2h-4v2h6v3h2V9h2v10h-2v-2h-2v3H9v-2H5v-4H3v3H1V9h2v3h2V8h5V6H6z',
    dark,
    'M8 10h8v6H8z',
  ],
  kg: [blue, 'M9 3h6v2h2v4h2v4h1v4h1v4H3v-4h1v-4h1V9h2V5h2z', dark, 'M10 6h4v3h-4z'],
  drive: [blue, 'M4 3h5v3h6V3h5v7h-5V8h-2v8h2v-2h5v7h-5v-3H9v3H4v-7h5v2h2V8H9v2H4z'],
  fuel: [white, 'M3 3h12v18H2v-2h1zm12 8h3v6h2V9h-2V7h-1V5h2v2h2v2h1v10h-6v-6h-1z', dark, 'M6 6h6v5H6z'],
}
export function icon(name: string, size = 26) {
  const a = shapes[name]
  return (
    '<svg aria-hidden="true" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" shape-rendering="crispEdges">' +
    a.map((p, i) => (i % 2 ? '<path fill="' + a[i - 1] + '" d="' + p + '"/>' : '')).join('') +
    '</svg>'
  )
}
