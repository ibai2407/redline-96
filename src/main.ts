import './style.css'
import {telemetry} from './telemetry'
import {initApp,appPage} from './app'
import {multiplayer,leaveMultiplayer} from './multiplayer'
import './tuning.css'
import { toggleSandbox,sandbox,select,p, current, notice, save, parse, restore, warning, trainingActive } from './state'
import { startTraining,stopTraining,trainingCompleted,trainingOffered,dismissTraining,trainingPage,trainingRacePhase,trainingRaceResult,trainingRaceCar,trainingRaceStarted,trainingRaceCue } from './training'
import { stats } from './physics'
import { drawCar } from './sprite'
import { ui, actions, btn, hot, panel, face, title, money, field } from './ui'
import { icon } from './icons'
import { workshop, resetWorkshop, preview, service, workshopGuide } from './workshop'
import { ongoing, openJournal, journeySummary, journalGuide } from './journey'
import { guides, guideInline, guidePrompt, guideDialog, guideSeen, guideStep, replayGuide, finishGuide } from './guide'
import './guide.css'
import { career, ranking, storyLabel,storyNumber, speaker, delivered, finish } from './career'
import { ambient, sfx, unlock, volume } from './audio'
import { dyno } from './dyno'
import { world } from './world'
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
  multi:'1 contra 1',
  ranking: 'Marcas',
  market: 'Garaje',
  shop: 'Taller',
  style: 'Estética',
  race: 'Carreras',
  result: 'Resultados',
  telemetry:'Telemetría',history:'Historial',app:'Instalación',
  settings: 'Ajustes',
  story: 'Historia',
  controls: 'Controles',
  profile: 'Trayectoria',
}
labels.training='Escuela REDLINE'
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
  stage.style.setProperty('--touch-target',Math.max(52,Math.ceil(44/scale))+'px')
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
let helpId=''
let helpWasPaused=false
function helpContext(){
 if(page==='story'&&ongoing())return journalGuide()
 if(page==='shop')return workshopGuide(page)
 if(page==='history')return 'telemetry'
 return guides[page]?page:'garage'
}
function openHelp(id=helpContext()){
 if(helpId)return
 helpId=id
 replayGuide(id)
 helpWasPaused=paused
 if(scene){paused=true;clear();ambient('off')}
 if(scene)render();else appendHelp()
}
function closeHelp(){
 if(!helpId)return
 finishGuide(helpId)
 helpId=''
 if(scene){paused=helpWasPaused;clear();previous=performance.now();ambient(paused?'off':page==='world'?'city':'off')}
 if(page==='multi'&&!scene){ui.querySelector('.guide-overlay')?.remove();for(const child of Array.from(ui.children))if(child instanceof HTMLElement)child.inert=false;ui.querySelector('.help-new')?.remove()}
 else render()
 queueMicrotask(()=>ui.querySelector<HTMLButtonElement>('.help-button')?.focus())
}
function helpButton(id=helpContext(),cls=''){
 return btn('?'+(!guideSeen(id)?'<i class="help-new" aria-hidden="true"></i>':''),()=>openHelp(id),'help-button '+cls,'aria-label="Ayuda de esta pantalla" title="Aprender a usar esta pantalla"')
}
function markGuideTarget(){
 const id=helpContext()
 if(helpId||guideSeen(id))return
 const n=guideStep(id)
 const targets:Record<string,string[]>={
  garage:['.mission','nav button','.status'],
  jobs:['.job-card','.job-hint summary','.job-ready button'],
  team:['.team-card','.team-next button','.team-meter'],
  business:['.bay article','.work-list button','.business-next'],
  story:['.mission-body .hot,.panel .hot:not(.guide-inline button)'],
  market:['.side .list>button'],
  shop:['.shop-panel .list>button'],
  stock:['.stock .list>button,.shop-panel .list>button'],
  tuning:['#setup'],
  service:['.shop-panel .list>button'],
  style:['.side .list>button'],
  race:['.panel .hot:not(.guide-inline button)'],
 }
 const selectors=targets[id]
 if(!selectors)return
 const target=ui.querySelector(selectors[Math.min(n,selectors.length-1)])
 if(target)target.classList.add('guide-focus')
}
function appendHelp(){
 if(!helpId)return
 ui.querySelector('.guide-overlay')?.remove()
 ui.insertAdjacentHTML('beforeend',guideDialog(helpId,appendHelp,closeHelp))
 for(const child of Array.from(ui.children))if(child instanceof HTMLElement&&!child.classList.contains('guide-overlay'))child.inert=true
 queueMicrotask(()=>ui.querySelector<HTMLElement>('.guide-dialog')?.focus())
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
function enterTraining(){if(startTraining())go('training')}
function exitTraining(done=false){stopTraining(done);go('garage');sound()}
function practiceRace(){
 trainingRaceStarted()
 launch('training-race',()=>race(ctx,current(),trainingRaceCar(),100,true,false,r=>{trainingRaceResult(r);go('training')},false,false,true,phase=>{trainingRacePhase(phase);const el=ui.querySelector('.training-race-cue');if(el)el.textContent=trainingRaceCue()}))
}
function go(next: string) {
  helpId=''
  if(trainingActive()&&!['training','training-race'].includes(next))stopTraining()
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
      world(ctx, current(), p.mission === 1, (place) => {
        if (place === 'delivery') {
          delivered()
          go('story')
        } else go(place)
      }),
    )
  if (next === 'scrap') {
    page = 'market'
    resetWorkshop('scrap')
  } else if (next === 'fuel') {
    page = 'shop'
    resetWorkshop(page)
    service()
  } else if (split()&&!returnToShop) resetWorkshop(page)
  render()
  if(returnToShop)ui.querySelector('.list')?.scrollTo(0,shopScroll)
}
function toggle() {
  if(page==='training-race')return go('training')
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
  const hub=ongoing()?journeySummary():null
  const shortcuts=hub?'<div class="hub-shortcuts" aria-label="Central de Urdibai">'+[
   ['Encargos',hub.ready?hub.ready+' por cobrar':(hub.available-hub.paid)+' pendientes','jobs',1],
   ['Equipo','Relaciones','team',3],
   ['Negocio',hub.business?'Trabajo disponible':'Tu taller','cash',4],
  ].map(([label,detail,glyph,tab])=>btn(icon(String(glyph),29)+'<span><b>'+label+'</b><small>'+detail+'</small></span>',()=>{openJournal(Number(tab));go('story')},'hub-shortcut hub-'+glyph,'aria-label="'+label+'"')).join('')+'</div>':''
  const newcomer=!hub&&!trainingOffered()?'<aside class="garage-first"><div><small>ESCUELA REDLINE · ~5 MIN</small><b>Aprende jugando sin arriesgar tu partida.</b></div>'+btn('Empezar',enterTraining,'hot','aria-label="Empezar tutorial guiado"')+btn('Omitir',()=>{dismissTraining();render()},'guide-link','aria-label="Omitir escuela REDLINE"')+'</aside>':''
  return (
    '<div class="carname">' +
    title(stats(c)) +
    '</div>' +
    btn(
      face(speaker()) +
        '<div><span class="kicker">Historia · '+storyNumber()+'</span>' +
        storyLabel() +
        '</div>' +
        icon('arrow', 21),
      () => {openJournal(0);go('story')},
      'mission',
    ) + shortcuts + newcomer +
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
    '<nav>' +
    [
      ['garage', 'Garaje','Compra y colección'],
      ['shop', 'Taller','Motor y reparación'],
      ['style', 'Estética','Diseña tu coche'],
      ['dyno', 'Banco','Mide potencia'],
      ['world', 'Conducir','Explora el mapa'],
      ['race', 'Correr','Compite y gana'],
    ]
      .map(([i, label, detail]) =>
        btn(icon(i, 39) + '<span>'+label+'</span><small>'+detail+'</small>', () => go(i === 'garage' ? 'market' : i), i === 'race' ? 'hot' : '', 'aria-label="'+label+'"'),
      )
      .join('') +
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
        field('Modelos', new Set(p.owned.map(c=>c.id)).size + ' / 43')+btn('Historial de carreras',()=>go('history')) +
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
      hot('Instalar y jugar sin conexión',()=>go('app')) +btn('Controles', () => go('controls')) +btn('Tutorial guiado · 5 min',enterTraining)+
      btn('Trayectoria', () => go('profile')) +
      btn(sandbox?'Volver a campaña':'Sandbox · dinero ilimitado',()=>{toggleSandbox();sound();go('garage');notice(sandbox?'Sandbox · Partida independiente':'Campaña restaurada')})+
      '</div><h2>Partida local</h2><p>El navegador guarda tu progreso automáticamente en este dispositivo.</p><div class="row">' +
      hot('Exportar partida', download) +
      btn('Importar partida', upload) +
      '</div>',
  )
}
function back() {
  if(page==='training')return exitTraining()
  if(helpId)return closeHelp()
  if (scene) return toggle()
  if(page==='telemetry')return go('result')
  if(page==='history')return go('profile')
  if (page === 'ranking'||page==='multi') return go('race')
  go(['app','profile', 'controls'].includes(page) ? 'settings' : 'garage')
}
function render() {
  const old = ui.querySelector('.list')?.scrollTop || 0
  const oldJournal=ui.querySelector<HTMLElement>('.journey')
  const oldJournalState=oldJournal?.dataset.view
  const oldJournalScroll=oldJournal?.querySelector('section')?.scrollTop||0
  actions.length = 0
  if (scene) {
    if(page==='training-race'){ui.innerHTML=btn('Volver',()=>go('training'),'pause','aria-label="Volver a prácticas"')+'<div class="training-race-cue" role="status">'+trainingRaceCue()+'</div>';return}
    if(helpId){ui.innerHTML='';appendHelp();return}
    ui.innerHTML = paused
      ? '<div class="shade" style="top:0"><div class="panel" style="width:500px"><h2>Pausa</h2><div class="row">' +
        hot('Continuar', toggle) +
        btn('Salir al garaje', () => go('garage')) +
        (guides[page]?btn('Cómo jugar',()=>openHelp(page)):'')+
        '</div></div></div>'
      : btn(
          ['dyno','motor','online'].includes(page) ? icon('arrow') : '<span class="bars"></span>',
          toggle,
          'pause ' + (['dyno','motor','online'].includes(page) ? 'back' : ''),
          'aria-label="' + (['dyno','motor','online'].includes(page) ? 'Volver' : 'Pausa') + '"',
        ) + (['motor','dyno'].includes(page)?helpButton(page,'scene-help'):'')
    return
  }
  if(page==='training'){ui.innerHTML='<div class="bar"><div class="logo">REDLINE<i></i><b>96</b></div><div class="flex"></div><strong>ESCUELA</strong></div>'+trainingPage(render,practiceRace,exitTraining);return}
  if(page==='photo'){ui.innerHTML=photo()+helpButton('photo','scene-help');appendHelp();return}
  const home = page === 'garage'
  const bar =
    '<div class="bar">' +
    (home
      ? '<div class="logo">REDLINE<i></i><b>96</b></div>'
      : btn(icon('arrow'), back, 'square back', 'aria-label="Volver"') +
        '<strong>' +
        labels[page] +
        '</strong>') +
    '<div class="flex"></div><div class="icons"><span>' +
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
    (home?btn(trainingCompleted()?'Escuela ✓':'Escuela',enterTraining,'training-entry','aria-label="Tutorial guiado de cinco minutos"'):'')+
    helpButton() +
    btn(icon('settings', 30), () => go('settings'), '', 'aria-label="Ajustes"') +
    '</div></div>'
  ui.innerHTML =
    bar +
    (home
      ? garage()
      : page === 'ranking'
        ? ranking(go, render)
        : split()
          ? workshop(page, go, render,viewMotor)
          : ['race', 'result', 'story'].includes(page)
            ? career(page, go, render, (e) =>
                launch('drag', () =>
                  race(
                    ctx,
                    current(),
                    e.rival,
                    e.meters,
                    p.auto,
                    e.rolling,
                    (r) => {
                      finish(r)
                      go('result')
                    },
                    e.night,
                    e.rain,
                  ),
                ),
              )
            : page==='multi'?multiplayer(go,render,(id,factory)=>launch(id,()=>factory(ctx))):options())
  if (page === 'race') ui.querySelector('.panel')?.classList.add('options')
  // Context-specific first-visit guides remain inline, never block a menu or an online race.
  if(!(page==='story'&&ongoing())&&!home&&page!=='multi'){
    const dense=ui.querySelector('.shop-panel>.list,.side>.list')
    const host=dense||ui.querySelector('.panel')
    const context=helpContext()
    if(host)host.insertAdjacentHTML('afterbegin',dense?guidePrompt(context,render,()=>openHelp(context)):guideInline(context,render))
  }
  markGuideTarget()
  appendHelp()
  const list = ui.querySelector('.list')
  if (list) list.scrollTop = old
  const journal=ui.querySelector<HTMLElement>('.journey')
  if(journal&&oldJournalState===journal.dataset.view){const section=journal.querySelector('section');if(section)section.scrollTop=oldJournalScroll}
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
  const floor = tall ? (side ? h * 0.47 - 155 : h * 0.7) : h * 0.742
  const width = page==='photo'?Math.min(w*.92,h*1.35):tall ? Math.min(w * 0.88, 810) : Math.min(w * (side ? 0.47 : 0.56), h * 1.08)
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
  } else if (!scene && page!=='shop') draw(now)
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
        const entries = Array.from(ui.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'))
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
  if(helpId){
    if(e.code==='Tab'){
      const entries=Array.from(ui.querySelectorAll<HTMLButtonElement>('.guide-dialog button:not(:disabled)'))
      if(entries.length){e.preventDefault();const n=entries.indexOf(document.activeElement as HTMLButtonElement);entries[(n+(e.shiftKey?-1:1)+entries.length+(n<0&&e.shiftKey?1:0))%entries.length]?.focus()}
    }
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
  if (scene && !paused && !['motor','dyno','online','training-race'].includes(page)) toggle()
}
window.onresize = resize
window.visualViewport?.addEventListener('resize',resize)
window.addEventListener('orientationchange',()=>setTimeout(resize,300))
document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();if(scene&&!paused&&!['motor','dyno','online','training-race'].includes(page))toggle()}else{previous=performance.now();resize()}})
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
  // Show a completed first frame, including on WebKit after a reload.
  draw(performance.now())
  document.getElementById('boot')!.style.display = 'none'
  if (warning) notice(warning)
  requestAnimationFrame(tick)
}
initApp()
boot().catch((error) => (window as Window & { fault?: (msg: string) => void }).fault?.(String(error)))
