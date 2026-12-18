import './style.css'
import {telemetry} from './telemetry'
import {initApp,appPage} from './app'
import {multiplayer,leaveMultiplayer} from './multiplayer'
import './tuning.css'
import { toggleSandbox,sandbox,select,p, current, notice, save, parse, restore, warning } from './state'
import { cars, stats } from './physics'
import { drawCar } from './sprite'
import { ui, actions, btn, hot, panel, face, title, money, field } from './ui'
import { icon } from './icons'
import { workshop, resetWorkshop, preview, service } from './workshop'
import { career, ranking, storyLabel,storyNumber, delivered, finish } from './career'
import { ambient, sfx, unlock, volume } from './audio'
import { dyno } from './dyno'
import { driveSetup, modeLabels, playMenu } from './driveMenu'
import './navigation.css'
import { world, type DriveStart } from './world'
import { race } from './race'
import type { Scene, Input,Car } from './types'

const stage = document.getElementById('stage')!,
  canvas = document.querySelector('canvas')!,
  ctx = canvas.getContext('2d')!
const bg = new Image(),
  faces = new Image()
const progress = document.querySelector('progress')!
let scene: Scene | null = null,
  page = 'garage',
  paused = false,
  ready = false,
  tall = false
let w = 1280,
  h = 720,
  previous = 0,
  enter = 0,
  bind = '',
  lastSave = 0
const input: Input = { keys: new Set(), pressed: new Set(), pointers: [], taps: [] }
const pointers = new Map<number, { x: number; y: number }>()
const labels: Record<string, string> = {
  ...modeLabels,
  ranking: 'Marcas',
  market: 'Garaje',
  shop: 'Taller',
  style: 'Estética',
  race: 'Jugar',
  result: 'Resultados',
  telemetry:'Telemetría',history:'Historial',app:'Instalación',
  settings: 'Ajustes',
  story: 'Historia',
  controls: 'Controles',
  profile: 'Perfil',
}
const split = () => ['market', 'shop', 'style'].includes(page)
const sound = () => volume(p.muted ? 0 : p.fx, p.muted ? 0 : p.music)
function resize() {
  const css=getComputedStyle(document.documentElement)
  const inset=(k:string)=>parseFloat(css.getPropertyValue('--safe-'+k))||0
  const left=inset('left'),top=inset('top')
  const x = innerWidth-left-inset('right'),
    y = innerHeight-top-inset('bottom')
  tall = !scene && x / y < 1.17
  const rotate = !!scene && x < y
  const width = rotate ? y : x,
    height = rotate ? x : y
  const scale = scene
    ? Math.min(width / 1280, height / 720)
    : tall
      ? Math.min(width / 760, height / 1010)
      : Math.min(height / 720, width / 1220)
  w = scene ? 1280 : Math.round(width / scale)
  h = scene ? 720 : Math.round(height / scale)
  stage.classList.toggle('tall', tall)
  Object.assign(stage.style, {
    width: w + 'px',
    height: h + 'px',
    left: left+(x - (rotate ? -h : w) * scale) / 2 + 'px',
    top: top+(y - (rotate ? w : h) * scale) / 2 + 'px',
    transform: (rotate ? 'rotate(90deg) ' : '') + 'scale(' + scale + ')',
  })
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
}
function clear() {
  input.keys.clear()
  input.pressed.clear()
  pointers.clear()
  input.taps = []
  input.pointers = []
}
function launch(id: string, make: () => Scene) {
  clear()
  document.querySelector('#toast')!.className = ''
  page = id
  scene = { frame() {} }
  resize()
  scene = make()
  ambient(page === 'world' ? 'city' : 'off')
  if(id!=='motor')sfx('start')
  render()
}
let loadingMotor=false
let shopScroll=0
async function viewMotor(car:Car){
 if(loadingMotor)return
 loadingMotor=true
 const btns=ui.querySelectorAll<HTMLButtonElement>('.motor-now,.testmotor')
 btns.forEach(b=>b.disabled=true)
 try{
   shopScroll=ui.querySelector('.list')?.scrollTop||0
   const mod=await import('./engine3d')
   if(page==='shop')launch('motor',()=>mod.engine3d(ctx,car))
 }catch(err){
   console.warn('Visor 3D',err)
   if(page==='motor')go('shop')
   notice('No se pudo cargar el motor 3D. Vuelve a intentarlo.')
 }finally{loadingMotor=false;btns.forEach(b=>b.disabled=false)}
}
let roadScreen: ReturnType<typeof driveSetup> | undefined
let dealership = false
let lastMenu = ''
function go(next: string, drive?: DriveStart) {
  lastMenu=page
  if (next==='dealer') {
    next='market'
    dealership=true
  } else dealership=false
  roadScreen=['explore','drift','circuit'].includes(next)
    ? driveSetup(next, render, state=>go('world',state)) : undefined
  if (['multi','versus','online'].includes(page)&&next!=='multi')leaveMultiplayer()
  const returnToShop=page==='motor'&&next==='shop'
  scene?.dispose?.()
  if (scene) {
    save()
    clear()
    scene = null
    paused = false
  }
  bind = ''
  page = next
  enter = performance.now()
  resize()
  ambient('garage')
  if (next === 'dyno') return launch(next, () => dyno(ctx, current()))
  if (next === 'world')
    return launch(next, () =>
      world(ctx, current(), p.mission === 1 && (!drive||drive.track==='explore'), (place) => {
        if (place === 'delivery') {
          delivered()
          go('story')
        } else go(place)
      },drive),
    )
  if (next === 'scrap') {
    page = 'market'
    resetWorkshop('scrap')
  } else if (next === 'fuel') {
    page = 'shop'
    resetWorkshop(page)
    service()
  } else if (split()&&!returnToShop) resetWorkshop(dealership?'dealer':page)
  render()
  if(returnToShop)ui.querySelector('.list')?.scrollTo(0,shopScroll)
}
function toggle() {
  if(page==='online')return go('race')
  if(page==='motor')return go('shop')
  if (page === 'dyno') return go('garage')
  paused = !paused
  clear()
  ambient(paused ? 'off' : page === 'world' ? 'city' : 'off')
  render()
}
const open={hood:0,door:0,boot:0},target={...open}
let light=0
function photo(){
 return '<div class="row wrap photobar">'+btn('Volver',()=>go('garage'))+
 btn(['Atardecer','Azul noche','Neón','Ámbar'][light],()=>{light=(light+1)%4;render()})+
 hot('Guardar foto',()=>{const link=document.createElement('a');link.download='redline-'+current().id+'.png';link.href=canvas.toDataURL();link.click()})+'</div>'
}
function garage() {
  const c = current()
  const cycle = (dir: number) => () => {
    select(p.owned[(p.owned.indexOf(c) + dir + p.owned.length) % p.owned.length])
    save()
    go('garage')
  }
  return (
    '<div class="carname">' +
    title(stats(c)) +
    '</div>' +
    (p.owned.length > 1
      ? btn(icon('arrow', 35), cycle(-1), 'cycle back left', 'aria-label="Coche anterior"') +
        btn(icon('arrow', 35), cycle(1), 'cycle right', 'aria-label="Coche siguiente"')
      : '') +
    '<div class="row hatches">'+(['hood','door','boot'] as const).map((k,i)=>btn(['Capó','Puerta','Maletero'][i],()=>{target[k]=1-target[k];render()},'','aria-pressed="'+Boolean(target[k])+'"')).join('')+btn('Foto',()=>go('photo'))+'</div>'+
    '<div class="status row">' +
    icon('fuel', 19) +
    '<span>' +
    Math.floor(c.fuel) +
    '%</span>' +
    icon('engine', 24) +
    Math.round(100 - c.damage) +
    '%</div>' +
    '<nav class="pit-nav" aria-label="Principal">' +
    [
      ['race','Jugar','race'],
      ['market','Garaje','garage'],
      ['shop','Taller','shop'],
      ['style','Estética','style'],
      ['dealer','Concesionario','dealer'],
      ['profile','Perfil','profile'],
      ['settings','Ajustes','settings'],
    ].map(([id,label,image])=>btn(icon(image,44)+label,()=>go(id),id==='race'?'hot':'')).join('') +
    '</nav>'
  )
}
function options() {
  if(page==='telemetry'||page==='history')return telemetry(go,page==='history')
  if(page==='app')return appPage(render)
  const slider = (k: 'fx' | 'music', label: string) =>
    '<label class="item">' +
    label +
    '<input style="width:60%" type="range" min="0" max="100" value="' +
    Math.round(p[k] * 100) +
    '" id="' +
    k +
    '"></label>'
  const download = () => {
    const link = document.createElement('a')
    link.download = 'redline-96.json'
    link.href = URL.createObjectURL(new Blob([JSON.stringify(p)], { type: 'application/json' }))
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 3000)
  }
  function upload() {
    const file = document.createElement('input')
    file.type = 'file'
    file.accept = '.json'
    file.onchange = async () => {
      try {
        const f = file.files![0]
        if (f.size > 3500000) throw Error()
        const next = parse(await f.text())
        if (confirm('¿Sustituir tu partida por la copia?')) {
          restore(next)
          sound()
          go('garage')
          notice('Partida restaurada')
        }
      } catch {
        notice('Archivo incompatible o dañado')
      }
    }
    file.click()
  }
  if (page === 'profile')
    return panel(
      '<div class="kicker">Nivel ' +
        (1 + Math.floor(p.rep / 100)) +
        '</div><h1>Piloto de Urdibai</h1>' +
        field('Reputación', p.rep + ' REP') +
        field('Victorias', p.wins + ' / ' + p.races) +
        field('Modelos', new Set(p.owned.map(c=>c.id)).size + ' / '+cars.length)+btn('Historial de carreras',()=>go('history')) +
        field('Marcas personales', Object.keys(p.records).length + '') +
        '<h3 style="margin:22px 0">Logros</h3>' +
        ['Primer podio', 'Coleccionista', 'Salitre', 'Piloto local']
          .map((l, i) =>
            field(
              l,
              [p.wins > 0, p.owned.length >= 3, p.mission === 5, p.rep >= 300][i]
                ? '<span class="gold">Conseguido</span>'
                : ['Gana una carrera', 'Reúne 3 coches', 'Completa el capítulo 1', 'Consigue 300 REP'][i],
            ),
          )
          .join(''),
    )
  if (page === 'controls')
    return panel(
      '<div class="kicker">Teclado · Toca para reasignar</div><div class="grid">' +
        Object.entries({
          KeyW: 'Gas',
          KeyS: 'Freno / marcha atrás',
          KeyA: 'Izquierda / bajar marcha',
          KeyD: 'Derecha / subir marcha',
          KeyC: 'Embrague',
          KeyN: 'Nitro',
          KeyE: 'Interactuar',
          KeyM: 'Mapa',
          Space: 'Derrapar / gas',
          Enter: 'Listo / probar',
        })
          .map(([k, l]) =>
            btn(
              l +
                '<span class="gold">' +
                (bind === k ? 'Pulsa una tecla' : Object.keys(p.keys).find((a) => p.keys[a] === k) || k) +
                '</span>',
              () => {
                bind = k
                render()
              },
            ),
          )
          .join('') +
        '</div><p>Mando · Gatillos para gas y freno, cruceta para girar o cambiar, A para confirmar, B para nitro, X para embrague, Y para interactuar. Esc para volver.</p>' +
        btn('Restablecer', () => {
          p.keys = {}
          bind = ''
          save()
          render()
        }),
    )
  queueMicrotask(() => {
    for (const k of ['fx', 'music'] as const) {
      const el = document.querySelector<HTMLInputElement>('#' + k)!
      el.oninput = () => {
        p[k] = +el.value / 100
        p.muted = false
        sound()
        save()
      }
      el.onchange = render
    }
  })
  return panel(
    '<h2>Audio y gráficos</h2>' +
      slider('fx', 'Efectos') +
      slider('music', 'Música') +
      '<div class="item">Partículas del garaje' +
      btn(p.particles ? 'Activadas' : 'Desactivadas', () => {
        p.particles = !p.particles
        save()
        render()
      }) +
      '</div><div class="row wrap" style="margin:20px 0">' +
      hot('Instalar y jugar sin conexión',()=>go('app')) +btn('Controles', () => go('controls')) +
      btn('Trayectoria', () => go('profile')) +
      btn(sandbox?'Volver a campaña':'Sandbox · dinero ilimitado',()=>{toggleSandbox();sound();go('garage');notice(sandbox?'Sandbox · Partida independiente':'Campaña restaurada')})+
      '</div><h2>Partida local</h2><p>El navegador guarda tu progreso automáticamente en este dispositivo.</p><div class="row">' +
      hot('Exportar partida', download) +
      btn('Importar partida', upload) +
      '</div>',
  )
}
function back() {
  if (scene) return toggle()
  if(page==='telemetry')return go('result')
  if(page==='history')return go('profile')
  if(page==='shop' && ui.querySelector('.swap-analysis')){
    ui.querySelector<HTMLButtonElement>('.swap-analysis > button')?.click()
    return
  }
  if(page==='shop' && ui.querySelector('.swap-sheet')){
    ui.querySelector<HTMLButtonElement>('.swap-return')?.click()
    return
  }
  if(page==='ranking'||page in modeLabels)return go('race')
  if(page==='profile')return go(lastMenu==='settings'?'settings':'garage')
  go(['app','controls'].includes(page) ? 'settings' : 'garage')
}
function render() {
  const old = ui.dataset.page===page ? ui.querySelector('.list')?.scrollTop || 0 : 0
  ui.dataset.page=page
  actions.length = 0
  if (scene) {
    ui.innerHTML = paused
      ? '<div class="shade" style="top:0"><div class="panel" style="width:500px"><h2>Pausa</h2><div class="row">' +
        hot('Continuar', toggle) +
        btn('Salir al garaje', () => go('garage')) +
        '</div></div></div>'
      : btn(
          ['dyno','motor','online'].includes(page) ? icon('arrow') : '<span class="bars"></span>',
          toggle,
          'pause ' + (['dyno','motor','online'].includes(page) ? 'back' : ''),
          'aria-label="' + (['dyno','motor','online'].includes(page) ? 'Volver' : 'Pausa') + '"',
        )
    return
  }
  if(page==='photo'){ui.innerHTML=photo();return}
  const home = page === 'garage'
  const bar =
    '<div class="bar">' +
    (home
      ? '<div class="logo">REDLINE<i></i><b>96</b></div>'
      : btn(icon('arrow'), back, 'square back', 'aria-label="Volver"') +
        '<strong>' +
        (dealership?'Concesionario':labels[page]) +
        '</strong>') +
    '<div class="flex"></div>'+
    (page==='race'?btn(icon('star')+'Marcas',()=>go('ranking'),'bar-tool'):page==='shop'?btn(icon('dyno')+'Banco de potencia',()=>go('dyno'),'bar-tool'): '')+
    '<div class="icons"><span>' +
    (sandbox?'SANDBOX ∞':money()) +
    '</span><span>' +
    icon('star', 28) +
    p.rep +
    ' REP</span>' +
    btn(
      icon(p.muted ? 'mute' : 'sound', 29),
      () => {
        p.muted = !p.muted
        sound()
        save()
        render()
      },
      '',
      'aria-label="Sonido"',
    ) +
    (home||page==='settings'?'':btn(icon('settings', 30), () => go('settings'), '', 'aria-label="Ajustes"')) +
    '</div></div>'
  ui.innerHTML =
    bar +
    (home
      ? garage()
      : page==='race'?playMenu(go,storyNumber(),storyLabel())
      : roadScreen?roadScreen()
      : page === 'ranking'
        ? ranking(go, render)
        : split()
          ? workshop(page, go, render,viewMotor)
          : ['result','story','quick','dragSetup','timeTrial','cup','training'].includes(page)
            ? career(page, go, render, (e) =>
                launch('drag', () =>
                  race(
                    ctx,
                    e.car ?? current(),
                    e.rival,
                    e.meters,
                    e.auto ?? p.auto,
                    e.rolling,
                    (r) => {
                      finish(r)
                      go('result')
                    },
                    e.night,
                    e.rain,
                    e.options,
                  ),
                ),
              )
            : page==='multi'?multiplayer(go,render,(id,factory)=>launch(id,()=>factory(ctx))):options())
  const list = ui.querySelector('.list')
  if (list) list.scrollTop = old
}
let menuPress: HTMLButtonElement | null = null
window.addEventListener('pointerdown', (e) => {
  const target = e.target instanceof Element ? e.target.closest<HTMLButtonElement>('button') : null
  menuPress = target && ui.contains(target) ? target : null
}, true)
window.addEventListener('pointercancel', () => { menuPress = null }, true)
ui.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button')
  if (b) {
    // A held pedal must not activate a newly rendered button under the finger.
    if (e.detail > 0 && menuPress !== b) return
    menuPress = null
    sfx('click')
    actions[Number(b.dataset.a)]?.()
  }
})
function draw(now: number) {
  const side = split(),
    car = side ? preview : current()
  const floor = tall ? (side ? h * 0.47 - 155 : Math.min(h * 0.7,h-378)) : h * (page==='garage'?.707:.742)
  const width = page==='photo'?Math.min(w*.92,h*1.35):tall ? Math.min(w * 0.88, 810) : Math.min(w * (side ? 0.47 : 0.61), h * 1.14)
  const x = side && !tall ? w * 0.29 : w / 2
  ctx.fillStyle = '#101321'
  ctx.fillRect(0, 0, w, h)
  const bh = tall ? (side ? h * 0.7 : h * 0.91) : h
  const by = tall ? (side ? floor - bh * 0.72 : floor - bh * 0.74) : 0
  const bw = Math.max(w, bh * 1.48)
  ctx.drawImage(bg, (w - bw) / 2, by, bw, bh)
  const gradient = ctx.createLinearGradient(0, 0, 0, h)
  gradient.addColorStop(0, '#080d20ee')
  gradient.addColorStop(0.28, '#080b1c00')
  gradient.addColorStop(0.66, '#05081300')
  gradient.addColorStop(1, '#040713ee')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, w, h)
  if (p.particles) {
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle = 'rgba(255,221,169,' + (0.34 + 0.29 * Math.sin(now / 810 + i)) + ')'
      ctx.fillRect(
        (w * ((i * 0.719) % 1) + now * 0.008) % w,
        h * 0.72 - ((i * 93 + now * 0.012) % (h * 0.5)),
        (i % 3) + 1,
        2,
      )
    }
  }
  const pos = x - Math.max(0, 1 - (now - enter) / 380) ** 3 * 115
  for(const key of ['hood','door','boot'] as const){
    if(!['garage','photo'].includes(page))open[key]=target[key]=0
    open[key]+=Math.sign(target[key]-open[key])*Math.min(Math.abs(target[key]-open[key]),.068)
  }
  ctx.save()
  ctx.translate(0, floor * 2 + 4)
  ctx.scale(1, -1)
  ctx.globalAlpha = 0.135
  drawCar(ctx, car, pos, floor, width,0,0,false,open)
  ctx.restore()
  drawCar(ctx, car, pos, floor, width,0,0,false,open)
  if(page==='photo'&&light){
    ctx.save()
    ctx.globalCompositeOperation='overlay'
    ctx.fillStyle=['','#2e5bbaaa','#ee33a977','#ff932b99'][light]
    ctx.fillRect(0,0,w,h);ctx.restore()
  }
}
function tick(now: number) {
  const dt = Math.min(0.05, (now - previous) / 1000)
  previous = now
  if(paused||!['versus','online'].includes(page))pollPad()
  if (scene && !paused) {
    input.pointers = [...pointers.values()]
    if (scene && !paused) scene.frame(dt, input)
    if (page === 'world' && now - lastSave > 5000) {
      save()
      lastSave = now
    }
  } else if (!scene && !['shop','race','quick','dragSetup','cup','training','timeTrial'].includes(page) && !roadScreen) draw(now)
  input.taps = []
  input.pressed.clear()
  requestAnimationFrame(tick)
}
let padKeys = new Set<string>()
function pollPad() {
  let g: Gamepad | null = null
  try {
    g = navigator.getGamepads?.()[0]
  } catch {
    return
  }
  if (!g && !padKeys.size) return
  const next = new Set<string>()
  ;[
    'Enter',
    'KeyN',
    'KeyC',
    'KeyE',
    'KeyA',
    'KeyD',
    'KeyS',
    'KeyW',
    'KeyM',
    'Escape',
    '',
    '',
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
  ].forEach((k, i) => {
    if (g?.buttons[i]?.pressed) next.add(k)
  })
  if (g && Math.abs(g.axes[0]) > 0.4) next.add(g.axes[0] < 0 ? 'KeyA' : 'KeyD')
  if (!scene || paused) {
    for (const key of next)
      if (!padKeys.has(key)) {
        const entries = Array.from(ui.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')).filter(el=>el.getClientRects().length>0)
        const n = entries.indexOf(document.activeElement as HTMLButtonElement)
        if (['KeyN', 'Escape'].includes(key)) back()
        else if (key === 'Enter' && n >= 0) entries[n].click()
        else if (key.startsWith('Arrow') || key === 'Enter') {
          const dir = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1
          entries[n === -1 ? 0 : (n + dir + entries.length) % entries.length]?.focus()
        }
      }
    padKeys = next
    return
  }
  for (const k of padKeys) if (!next.has(k)) input.keys.delete(k)
  for (const k of next) {
    input.keys.add(k)
    if (!padKeys.has(k)) {
      if (k === 'Escape') toggle()
      else input.pressed.add(k)
    }
  }
  padKeys = next
}
function coords(e: PointerEvent) {
  const r = canvas.getBoundingClientRect()
  return scene && innerWidth < innerHeight
    ? { x: ((e.clientY - r.top) * w) / r.height, y: ((r.right - e.clientX) * h) / r.width }
    : { x: ((e.clientX - r.left) * w) / r.width, y: ((e.clientY - r.top) * h) / r.height }
}
// Driving uses Pointer Events. Suppress the synthetic click that some phones
// send to the new menu under a pedal when a held finger lifts after the finish.
canvas.addEventListener('touchend', (e) => {
  if (e.cancelable) e.preventDefault()
}, { passive: false })
canvas.onpointerdown = (e) => {
  if (scene && !paused) {
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, coords(e))
    input.taps.push(coords(e))
  }
}
canvas.onpointermove = (e) => {
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, coords(e))
}
canvas.onpointerup =
  canvas.onpointercancel =
  canvas.onlostpointercapture =
    (e) => {
      pointers.delete(e.pointerId)
    }
window.addEventListener('pointerdown', unlock)
window.onkeydown = (e) => {
  if (!ready) return
  unlock()
  if (e.code === 'Escape') {
    if (!e.repeat) back()
    return
  }
  if (bind) {
    e.preventDefault()
    const old = Object.keys(p.keys).find((k) => p.keys[k] === bind) || bind
    p.keys[old] = ['versus','online'].includes(page)?e.code:p.keys[e.code] || e.code
    p.keys[e.code] = bind
    bind = ''
    save()
    render()
    return
  }
  if (scene && !paused) {
    e.preventDefault()
    const key = ['versus','online'].includes(page)?e.code:p.keys[e.code] || e.code
    if (!e.repeat) input.pressed.add(key)
    input.keys.add(key)
  }
}
window.onkeyup = (e) => input.keys.delete(['versus','online'].includes(page)?e.code:p.keys[e.code] || e.code)
window.onblur = () => {
  clear()
  if (scene && !paused && !['motor','dyno','online'].includes(page)) toggle()
}
window.onresize = resize
window.visualViewport?.addEventListener('resize',resize)
window.addEventListener('orientationchange',()=>setTimeout(resize,300))
document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();if(scene&&!paused&&!['motor','dyno','online'].includes(page))toggle()}else{previous=performance.now();resize()}})
window.onpagehide = () => {
  if (ready) save()
}
async function boot() {
  bg.src = './garage.png'
  faces.src = './faces.png'
  progress.value = 1
  const load = async (img: HTMLImageElement) => {
    try {
      await img.decode()
      progress.value++
    } catch {
      throw Error('No se pudo cargar ' + img.src.split('/').pop() + '. Comprueba tu conexión.')
    }
  }
  await Promise.all([
    load(bg),
    load(faces),
    // Font loading is optional: Safari can leave font promises pending indefinitely.
    Promise.race([
      Promise.resolve().then(() => document.fonts
        ? Promise.allSettled([
            '400 24px "Russo One"',
            'italic 800 24px "Barlow Condensed"',
            '700 21px "Chakra Petch"',
            '400 16px Silkscreen',
            '700 20px "Barlow Condensed"',
            '800 20px "Barlow Condensed"',
          ].map((font) => Promise.resolve().then(() => document.fonts.load(font))))
        : undefined).catch(() => undefined),
      new Promise<void>((resolve) => setTimeout(resolve, 2500)),
    ]),
  ])
  progress.value = 4
  sound()
  go('garage')
  ready = true
  document.getElementById('boot')!.style.display = 'none'
  if (warning) notice(warning)
  requestAnimationFrame(tick)
}
initApp()
boot().catch((error) => (window as Window & { fault?: (msg: string) => void }).fault?.(String(error)))
