import { inductionType } from './induction'
import { stats } from './physics'
import type { Car } from './types'

type Spec = ReturnType<typeof stats>

// Individual cam-cover finishes, manifold layout and number of ignition rails.
const covers: Record<string,[string, 'box'|'runners'|'rail'|'plenum', number]> = {
  m43: ['#505565','box',1], m50:['#35404e','runners',2], m52:['#4b5363','rail',2],
  m54:['#393f52','box',2], s50:['#353e4d','plenum',2], s54:['#828c9d','plenum',2],
  n54:['#282f41','box',2], c20xe:['#cc3945','runners',2], c20let:['#555e71','box',2],
  vr6:['#9097a1','runners',1], '18t':['#535664','box',2], k20:['#ae3444','plenum',2],
  k24:['#a6b0bd','plenum',2], '1jz':['#646775','rail',2], '2jz':['#8b8e9b','plenum',2],
  rb26:['#a93846','rail',2], sr20:['#262c37','plenum',2], tdi:['#383e4a','box',1],
  m57:['#4e5867','rail',2], ls1:['#b1353b','box',1], b18c:['#d23743','runners',2],
  f7r:['#acb8c5','rail',2], z20let:['#545c68','rail',2], '4g63':['#cf4a4b','plenum',2],
  ej20:['#72879a','box',2], n5e:['#304eae','rail',2], m102:['#3b3e50','runners',2],
  '13b':['#828ea3','plenum',1], asj:['#6d7988','rail',2], s62:['#344457','runners',2],
  bpx:['#444a5c','box',1], s38:['#788795','runners',2], rr:['#758594','rail',2],
  m119:['#9faab5','rail',2],
}

export function aspirated(motor: Car, s: Spec) {
  const type = inductionType(motor, s)
  return type === 'Turbo' && s.diesel ? 'Turbodiésel' : type
}

export function architecture(s: Spec) {
  if (/VR6/.test(s.engine)) return 'VR6'
  const shapes:Record<string,string> = {
    rotary:'2 rotores', boxer:'Bóxer 4', v6:'V6', v8:'V8',
    i6:'6 en línea', i5:'5 en línea',
  }
  return shapes[s.sound] || '4 en línea'
}

export function motorArt(motor: Car) {
  const s = stats(motor)
  const [cover, intake, rails] = covers[motor.swap] ?? ['#52637f','rail',2]
  const banks = !s.engine.includes('VR6') && (s.sound === 'v6' || s.sound === 'v8')
  const cyl = s.sound === 'i6' || /VR6/.test(s.engine) ? 6 : s.sound === 'i5' ? 5 : 4
  const dark='#111826', steel='#8494ab', light='#c7d7e3', warm='#d8a969', side='#445267'
  let svg = '<svg class="motor-art" viewBox="0 0 124 56" aria-hidden="true" shape-rendering="crispEdges">'
  function box(x:number,y:number,w:number,h:number,c:string) {
    svg += '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'
  }
  function disk(x:number,y:number,r:number,c:string) {
    svg += '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
  }
  function line(d:string,c:string,w:number) {
    svg += '<path d="M'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>'
  }
  function pulley(x:number,y:number,r:number) {
    disk(x,y,r+1,dark)
    disk(x,y,r,steel)
    disk(x,y,r-1,dark)
    disk(x,y,Math.round(r*.55),side)
    disk(x,y,1,light)
  }
  function lid(x:number,y:number,w:number) {
    box(x-1,y-1,w+2,12,dark)
    box(x,y,w,9,cover)
    box(x+1,y,w-2,1,light)
    box(x+1,y+8,w-2,1,side)
    for (let i=0;i<rails;i++) box(x+3,y+3+i*2,w-6,1,light)
    box(x+w-9,y+1,6,6,dark)
    box(x+w-8,y+1,4,1,s.diesel?'#74d6ea':'#e9b952')
  }

  box(23,48,78,3,'#080c15')
  box(32,50,59,2,'#080c15')
  box(42,39,39,10,side)
  box(45,46,34,2,steel)
  box(43,41,38,2,dark)
  if (s.sound === 'rotary') {
    for (let i=0;i<2;i++) {
      const x=36+i*26
      disk(x+11,31,15,dark)
      disk(x+11,31,13,steel)
      disk(x+11,31,11,side)
      line((x+1)+' 36l10 -16 10 16z',light,2)
      pulley(x+11,31,5)
    }
    box(32,10,53,8,cover)
    box(35,10,45,2,light)
    box(47,12,17,3,dark)
    line('77 9h-10l-6 -4h-13l-6 4',steel,3)
  } else if (s.sound === 'boxer' || banks) {
    const flat=s.sound === 'boxer', offset=flat?9:0
    box(37,23,50,20,side)
    line('19 '+(17+offset)+'l20 '+(21-offset)+'h45l20 '+(offset-21),steel,7)
    line('19 '+(17+offset)+'l20 '+(21-offset)+'h45l20 '+(offset-21),dark,2)
    lid(17,9+offset,28)
    lid(79,9+offset,28)
    for(let i=0;i<(s.sound==='v8'?4:flat?2:3);i++) {
      box(31+i*5,17+offset,3,7,steel)
      box(90-i*5,17+offset,3,7,steel)
    }
    box(44,8,36,14,dark)
    box(46,8,32,12,steel)
    for(let x=48;x<76;x+=3) box(x,10,1,9,side)
    if(!flat) box(52,11,19,5,cover)
    pulley(62,36,9)
    pulley(49,31,6)
    pulley(75,31,6)
  } else {
    const w=12+cyl*9, x=62-w/2
    box(x,17,w,25,dark)
    box(x+3,17,w-6,23,side)
    box(x+2,22,w-4,2,steel)
    box(x+4,38,w-8,2,steel)
    box(x+3,18,w-6,2,s.diesel?'#6ea5c6':warm)
    for (let i=0;i<cyl;i++) {
      const left=x+5+i*9
      box(left,19,3,6,dark)
      box(left,19,2,4,light)
      line(left+' 24v4l4 4v5',dark,6)
      line(left+' 24v4l4 4v5',steel,4)
      line(left+' 24v4l4 4v5',light,1)
    }
    box(x+4,35,w-8,4,side)
    box(x+4,35,w-8,1,light)
    lid(x-1,8,w+2)
    if(intake==='box') {
      box(x+8,19,w-17,12,dark)
      box(x+10,20,w-21,8,cover)
      box(x+12,21,w-28,1,light)
    } else if(intake==='rail') {
      box(x+5,23,w-9,3,warm)
      box(x+5,23,w-9,1,light)
    } else if(intake==='plenum') {
      box(x+3,27,w-7,7,steel)
      box(x+5,27,w-11,2,light)
      box(x+8,30,w-17,3,side)
    }
    line((x-8)+' 30v-9l7 -6v-8h8',steel,4)
    line((x-8)+' 30v-9l7 -6v-8h8',light,1)
    pulley(x-3,36,7)
    pulley(x+5,28,5)
    pulley(x+13,39,6)
    box(x+w-2,22,6,18,dark)
    box(x+w,24,5,12,steel)
    box(x+w,25,5,2,'#bd3c41')
  }
  const system=inductionType(motor,s)
  if (system==='Compresor' || system==='G-Lader') {
    // Belt drive on the crank side. The G40 has a scroll housing, a Roots
    // conversion a finned casing above the intake.
    if (system==='G-Lader') {
      line('25 26v-8l9 -7h10',steel,5)
      disk(25,27,11,dark)
      disk(25,27,10,steel)
      disk(25,27,8,side)
      line('29 32h-7l-3 -4v-5l4 -3h5l3 4v4l-3 2h-4v-4h3',light,1)
      pulley(21,27,4)
      line('17 27l9 15h13M24 24l16 12',dark,2)
    } else {
      box(45,0,35,12,dark)
      box(46,1,33,10,steel)
      box(47,1,31,2,light)
      for (let x=49;x<78;x+=4) box(x,4,2,7,side)
      line('47 7h-13',steel,5)
      line('28 5l-7 32M37 7l-7 34',dark,2)
      pulley(33,7,5)
    }
  } else if (system==='Biturbo'||system==='Turbo') for (let i=0;i<(system==='Biturbo'?2:1);i++) {
    const x=i ? 22 : 102, sign=i?1:-1
    line(x+' 32v-14l'+(6*sign)+' -6h'+(8*sign),steel,5)
    line(x+' 32v-14l'+(6*sign)+' -6h'+(8*sign),light,1)
    disk(x,33,10,dark)
    disk(x,33,9,steel)
    disk(x,33,7,light)
    disk(x,33,6,dark)
    disk(x,33,4,warm)
    disk(x,33,2,side)
    box(x-5,40,8,4,steel)
    box(x-5,43,8,2,'#5daed2')
  }
  return svg + '</svg>'
}
