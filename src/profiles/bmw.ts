import type { Shape, Detail } from './types'

// Wheelbase and roof height are scaled to 224 px from the dimensions on
// the dimensional references in docs/BMW.md. Overhangs and trim follow period photographs.
// All coordinates face right. The sill here is the bottom edge of the glass.
function marker(p: Detail, x: number, y: number, clear=false) {
  p.box(p.wine,x,y,5,3)
  p.box(clear?p.ice:p.amber,x,y,4,2)
  p.box(clear?'#abc7dc':'#ffe691',x+2,y,2)
}
function motorsport(p:Detail,x:number,y:number){
  for(let i=0;i<3;i++)p.line(['#6bc3ff','#34419c','#ff334e'][i],x+2*i,y+2,x+1+2*i,y)
  p.box(p.ice,x+7,y,3,2)
}
function aerial(p:Detail,x:number,y:number,dx:number,dy:number){
  p.line(p.trim,x,y,x+dx,y+dy)
  p.box(p.ink,x-1,y,4,2)
  p.box(p.steel,x-1,y,2)
}
function fixedQuarter(p:Detail, x:number, y:number, h:number) {
  // Vertical rear-door guide in front of the fixed triangular glass.
  p.line(p.trim,x,y,x-2,h)
  p.line(p.steel,x+1,y,x-1,h)
}

// Square chrome bumper inserts and the forward rake of the early E30 nose.
function classic(p:Detail,m3=false){
  const {f,box,poly,line,ink,trim,steel,glint,ice,lens,sun,low,mid,wine,hot,enamel,amber}=p
  if(!f.tail){
    box(amber,4,m3?26:29,8,2)
    box('#ffdc77',5,m3?26:29,5)
    box('#9c1023',4,m3?29:32,8,2)
    box('#ff4a42',4,m3?29:32,6)
  }
  // Square indicator around the wing and a glimpse of a twin round lamp.
  box(ink,213,32,8,8)
  p.disc(steel,217,35,3)
  p.disc(lens,218,35,2)
  box(ice,219,34,1,2)
  box(glint,213,33,1,5)
  box(trim,220,32,2,7)
  line(steel,221,33,220,38)
  line(low,158,29,181,30,208,31)
  box(trim,160,27,9,1)
  for(const x of [161,164,167])box(steel,x,28)
  marker(p,159,35)
  if(!f.bumper){
    for(const [x,y,w] of [[0,39,23],[203,41,21]]){
      box(ink,x,y,w,5)
      box(m3?mid:steel,x+1,y+1,w-2)
      box(m3?enamel:trim,x+2,y+2,w-3)
      if(!m3)line(glint,x+2,y,x+w-2,y)
    }
    box(amber,216,42,6,2)
    box('#ffedac',219,42,3)
    box(ink,213,50,9,4)
    box(lens,215,51,6,2)
    box(trim,210,56,11,2)
  }
  if(m3){
    // Raised boot, squared arches, integrated wing and side skirts.
    if(!f.wing){
      poly(ink,4,22,5,17,0,16,0,13,20,13,20,16,14,17,12,22)
      poly(enamel,6,21,7,16,2,15,2,14,18,14,18,15,12,16,10,21)
      line(hot,1,14,18,14)
      line(low,7,17,11,17,9,20)
      box(sun,2,22,10)
    }
    for(const x of [51,183]){
      line(wine,x-23,43,x-22,35,x-18,33,x+15,33,x+21,36,x+22,43)
      line(sun,x-21,35,x-17,34,x+13,34,x+19,36)
    }
    motorsport(p,145,41)
    line(wine,28,21,52,5,63,2)
    line(hot,29,21,53,5,63,3)
    line(ink,70,58,162,58)
    if(!f.skirts) {
      line(enamel,72,56,159,56)
      line(sun,73,57,159,57)
      line(low,71,59,160,59)
    }
  }else{
    // Chrome surrounds and Hofmeister kink.
    line(glint,53,24,49,20,62,4,89,3)
    line(glint,92,26,53,25)
    line(steel,53,22,51,20,62,6)
    if(!f.mirrors){
      box(ink,136,18,11,6)
      box(steel,137,19,9)
      box(trim,137,20,8,3)
    }
    line(ice,99,3,117,3,124,5)
    line(glint,101,26,145,26)
    line(steel,35,23,55,4,62,1)
    line(ink,36,23,54,7)
    line(ink,69,57,166,57)
    box(trim,69,58,97,2)
    if(!f.wing)line(trim,2,25,11,25,13,26)
    if(!f.decal)line(sun,19,29,52,28,149,29)
  }
}

function e36(p:Detail,variant:'compact'|'325'|'328'|'M'){
  const {line,box,front,ink,trim,hot,steel,lens,sun,mid,ice,low,f,amber}=p
  const pack=variant==='M', clear=variant==='328'
  marker(p,front-27,34,clear)
  if(!f.tail){
    const end=variant==='compact'?14:16
    box(clear?ice:amber,5,26,end-5,3)
    box(clear?'#c6def7':'#ffc74f',6,26,end-7)
    line('#871122',5,29,end,29,end+1,33)
    box('#fa2334',5,31,end-6,2)
    box('#ff8c76',6,31,3)
  }
  box(clear?ice:amber,210,33,5,5)
  box('#ffffff',211,33,3)
  box(steel,215,33,1,5)
  box(lens,216,34,4,3)
  box(ink,220,33,2,6)
  box(steel,221,34,1,3)
  line(ink,210,39,221,39)
  if(variant==='compact'){
    // 316i Compact, pre-facelift. Fixed side glass and separate black hatch seal.
    line(ink,13,21,27,9,36,2,42,0)
    line(steel,16,21,28,10,37,3)
    line(steel,6,23,16,23)
    line(ink,4,23,13,22,16,20)
    line(ink,16,24,17,28,17,36,14,38)
    line(hot,19,24,28,23,34,22)
    line(mid,37,21,39,17,54,4)
    line(trim,33,20,39,21,86,22)
    box(steel,82,18,2,2)
    box(ice,82,18)
    aerial(p,47,-2,-7,-11)
    if(!f.kit && !f.skirts){
      p.poly(trim,55,54,166,54,166,60,55,60)
      line(steel,58,55,164,55)
      line(ink,58,60,164,60)
    }
    if(!f.bumper){
      p.poly(trim,2,44,21,44,21,58,10,56,4,53)
      line(steel,3,45,21,45)
      p.poly(trim,205,45,222,45,221,56,219,58,204,58)
      line(steel,205,46,221,46)
    }
  }else if(pack){
    line(trim,31,23,57,7,66,5)
    line(hot,35,22,58,8,70,5)
    line(ink,48,21,52,23,88,24)
    box(steel,83,20,2,2)
    line(steel,91,9,89,23)
  }else{
    fixedQuarter(p,67,7,23)
    line(trim,30,23,55,5,63,3)
    line(steel,48,20,52,22,101,24)
    if(variant==='328'){
      line(ice,48,19,65,6,80,4)
      line(ice,52,23,98,24)
      box(steel,202,42,15)
    }else if(!f.skirts){
      line(trim,67,57,165,57)
      line(steel,67,58,165,58)
    }
  }
  if(!f.bumper){
    box(ink,2,39,21,4)
    box(trim,3,40,18,2)
    box(steel,3,39,18)
    line(ink,204,41,221,41,223,43,207,44)
    box(trim,206,42,16,2)
    box(steel,206,41,15)
    box(ink,214,50,8,4)
    box(lens,216,51,5,2)
    if(pack){
      box(trim,206,47,5,8)
      line(hot,206,47,209,46,213,46)
      box(steel,207,49,3)
      line(ink,201,60,225,60)
    }
  }
  if(pack){
    motorsport(p,145,41)
    line(low,69,59,103,54,130,54,163,59)
    line(sun,76,59,104,55,130,55,161,59)
    line(mid,111,58,156,56)
    if(!f.wing){
      line(ink,3,24,4,22,15,22,19,23)
      box(hot,5,23,11)
    }
  }
}
function modern(p:Detail,variant:'330'|'M3'|'M5'){
  const {line,box,poly,disc,ink,trim,steel,lens,ice,hot,glint,low,wine,sun,mid,enamel,front,f}=p
  if(variant==='M3'){
    // E46 M3's vented front wings and indicator.
    poly(wine,157,33,168,32,164,39,157,40)
    poly(ink,158,34,167,33,163,38,158,39)
    line(glint,158,34,166,33)
    line(steel,159,36,165,35)
    line(ice,159,38,163,37)
    box(ice,159,31,5,2)
    motorsport(p,154,36)
    if(!f.decal){
      line(mid,68,42,159,43)
      line(sun,69,43,157,44)
    }
    if(!f.hood)line(mid,163,27,173,25,185,26,197,29)
    line(sun,73,55,133,54,157,49)
    line(wine,97,55,136,54,157,50)
    if(!f.wing)line(ink,3,24,8,22,18,23)
  }else{
    fixedQuarter(p,69,7,22)
    marker(p,front-26,33,variant==='M5')
    if(variant==='M5'){
      if(!f.wing)line(ink,3,24,5,22,17,23)
      motorsport(p,150,40)
      line(ice,65,9,76,7,101,6,114,7)
    }else{
      line(steel,48,21,62,8,71,5,95,3)
      line(glint,52,23,100,24)
    }
  }
  if(!f.tail){
    const c=variant==='330'?p.amber:ice
    line(c,5,28,12,28,15,27)
    line(c,5,29,12,29,16,28)
    line('#ff6552',5,31,12,31,15,30)
    line('#700f29',5,33,14,33)
  }
  if(!f.lights){
    box(variant==='330'?p.amber:ice,207,34,5,4)
    box(steel,209,36,2)
    box(lens,216,35,4,2)
    line(trim,205,38,212,38,214,39,218,39)
    box(steel,212,34,1,4)
    box(ink,220,36,2,4)
  }
  if(!f.bumper){
    box(ink,212,48,9,6)
    disc(steel,216,51,2)
    disc(lens,216,51,1)
    if(variant==='M3'){
      line(trim,207,49,211,45,222,45)
      line(hot,211,46,220,46)
      line(wine,206,56,221,56)
      line(ink,204,59,221,59,223,58)
    }else{
      line(trim,3,39,25,40)
      line(trim,205,42,220,42,222,43)
    }
  }
}
// The same seat profile is visible through the glass and the open door.
// Only the view through the glass receives the selected tint.
function cockpit(model:'compact'|'m3e36'|'e30'|'m3e30'): NonNullable<Shape['cabin']> {
  const coupe=model==='m3e36', compact=model==='compact', leather=model==='e30'
  const sport=coupe||model==='m3e30'
  const x=compact?100:coupe?102:106
  const y=compact?12:coupe?11:sport?14:13
  const hub=x+(compact?28:coupe?29:27)
  return ({line,box,poly},tint) => {
    const shade=tint??((c:string)=>c)
    const edge=shade('#111224')
    const cloth=shade(leather?'#a16a49':compact?'#405675':coupe?'#303346':'#4b4f60')
    const seam=shade(leather?'#e1ae79':compact?'#90b6cc':coupe?'#81899e':'#acacbc')
    const bolster=shade(leather?'#734433':compact?'#283954':'#212538')
    if(coupe){
      // High flared head restraint and sculpted shoulder of the M3 Coupé.
      poly(edge,x-3,y,x+2,y,x+5,y+5,x+4,18,x+7,20,x+7,24,x-5,24,x-6,20,x-3,17,x-4,14)
      poly(cloth,x-2,y+1,x+2,y+1,x+4,16,x+2,18,x-2,17)
      line(seam,x-3,y+1,x+1,y+1,x+3,y+3)
      line(seam,x-5,21,x-3,19,x+3,19,x+6,21)
      poly(bolster,x-3,20,x+3,20,x+5,23,x-3,23)
    }else{
      // Separate pads on twin pins. The Compact's backrest is more upright.
      const w=compact?7:9
      box(edge,x-3,y,w,6)
      box(cloth,x-2,y+1,w-2,4)
      box(seam,x-2,y+1,w-3)
      box(bolster,x-2,y+4,w-2)
      for(const pin of [x-1,x+2])box(shade('#383749'),pin,y+6,1,3)
      poly(edge,x-4,y+8,x+4,y+8,x+7,26,x-4,26)
      line(seam,x-3,y+9,x+3,y+9,x+4,y+10)
    }
    // Side view of the instrument binnacle with the rim seen edge-on.
    line(edge,hub-2,19,hub+2,30,hub+4,30,hub,19,hub-2,19)
    line(shade('#a4a8ba'),hub-1,20,hub,23)
    line(edge,hub+2,25,hub+8,26,hub+10,23,hub+14,21,hub+23,21)
    if(tint)return
    box('#1b1e33',hub+8,25,22,10)
    line('#83879b',hub+8,25,hub+12,22,hub+21,22)
    box('#ff8c43',hub+10,26,2)
    box('#e45526',hub+13,26)
    line('#636782',hub+3,26,hub+9,27)
    box(edge,hub,24,4,3)
    box('#629ed1',hub+2,25)
    // Upholstery, thigh support and seat slider. The sill stays unpainted.
    poly(edge,x-5,23,x+6,23,x+11,37,x+24,36,x+27,39,x+25,46,x+4,47)
    poly(bolster,x-4,24,x+4,24,x+9,38,x+24,37,x+25,42,x+4,45)
    poly(cloth,x-2,24,x+3,24,x+8,39,x+21,38,x+22,41,x+4,42)
    line(seam,x-4,24,x+3,43,x+22,42)
    line(seam,x+4,26,x+9,38,x+23,37)
    if(sport){
      for(const [i,c] of ['#66c7ff','#4056bd','#fd4055'].entries()){
        line(c,x-2,24+i,x+3,23+i)
      }
      line('#686a7c',x+2,29,x+5,38,x+8,40,x+17,39)
      box('#121628',x+19,39,1,3)
    } else {
      for(let i=0;i<4;i++){
        const a=x+i,b=27+i*3
        if(compact) {
          box(seam,a,b,2)
          box('#5984ad',a+2,b+1,2)
        } else line(bolster,a-1,b,a+3,b-1)
      }
    }
    box('#b2afbb',x+6,45,2,2)
    box('#666778',x+9,45,5)
    box('#f4523b',x+8,41,2,2)
    line('#969aaa',x+25,35,x+26,40)
    box(edge,x+23,32,5,4)
    box('#9da4b8',x+24,33,3)
    for(const offset of [2,6,10])box('#797b92',hub+offset,45,2,3)
  }
}

export const bmw:Record<string,Shape>={
  e30:{
   cabin:cockpit('e30'),
   top:[3,40,3,27,6,25,33,24,56,4,61,1,68,0,84,-1,116,-1,124,0,130,3,158,26,200,28,216,30,221,31,219,39,222,42],
   bottom:[222,45,219,46,218,55,221,58,207,59,180,59,39,59,8,56,5,53,4,44,1,43,1,40],
   quarter:[53,24,50,21,50,19,62,5,72,4,93,3,92,24],
   door:[98,24,98,3,117,3,123,4,128,7,149,25],
   screen:[126,2,130,4,157,26,153,25],
   wheels:[52,185],sill:26,spokes:10,rimRadius:9,tyreRadius:15,wheelFace:'basket',
   head:[211,32,221,32,220,39,211,38],
   tail:[3,28,13,28,14,30,14,37,3,37],
   strip:[13,40,211,42],detail:p=>classic(p),
  },
  m3e30:{
   cabin:cockpit('m3e30'),
   top:[3,39,3,24,6,22,26,21,51,5,57,2,68,1,86,0,116,0,125,1,131,4,158,26,213,30,219,31,220,33,220,39,222,42],
   bottom:[223,55,224,61,202,62,20,62,3,59,1,56,1,40],
   quarter:[53,24,49,20,50,17,63,6,70,5,92,4,92,24],
   door:[98,24,98,4,117,4,124,6,149,25],
   screen:[126,3,131,5,157,26,153,25],
   wheels:[51,183],sill:26,spokes:10,rimRadius:10,tyreRadius:15,wheelFace:'basket',
   head:[211,32,220,32,220,39,211,38],
   tail:[3,25,15,25,16,27,16,36,3,36],
   strip:[12,40,211,42],detail:p=>classic(p,true),
  },
  compact:{
   cabin:cockpit('compact'),
   top:[2,41,4,37,4,25,6,23,12,21,31,4,39,0,50,-2,69,-3,99,-3,114,-2,122,0,130,4,159,26,203,29,216,31,220,33,221,40,223,43],
   bottom:[223,52,220,58,202,59,25,59,8,56,3,53,1,44],
   quarter:[34,21,30,18,31,15,43,5,49,3,60,2,88,1,86,22],
   door:[92,23,94,1,112,2,121,4,127,7,150,25],
   screen:[126,3,131,6,159,26,154,25],
   wheels:[39,183],sill:25,spokes:8,rimRadius:10,tyreRadius:16,wheelFace:'cover',
   head:[209,32,220,33,221,39,210,38],
   tail:[4,25,14,25,16,29,16,35,4,36],
   strip:[10,39,212,42],detail:p=>e36(p,'compact'),
  },
  '325i':{
   top:[4,40,4,26,7,24,29,23,55,5,65,2,75,1,91,0,104,0,117,1,126,3,132,6,160,26,207,30,217,32,220,34,221,42],
   bottom:[223,45,221,55,219,58,203,59,42,59,9,56,4,52,2,43],
   quarter:[49,22,47,19,48,17,64,7,75,5,103,4,101,24],
   door:[107,24,109,4,117,5,126,8,151,25],
   screen:[128,5,133,7,160,26,154,25],
   wheels:[48,184],sill:26,saloon:true,spokes:10,rimRadius:10,tyreRadius:15,
   head:[209,32,220,33,221,39,209,38],
   tail:[4,25,16,25,18,28,17,35,4,36],
   strip:[18,39,210,42],detail:p=>e36(p,'325'),
  },
  '328i':{
   top:[4,40,4,25,8,24,30,23,57,5,65,2,79,0,105,0,119,1,126,4,134,8,161,26,209,30,218,32,220,34,221,42],
   bottom:[223,44,222,55,220,59,200,60,30,60,8,57,3,52,1,42],
   quarter:[50,22,47,19,48,17,65,7,77,4,104,4,102,24],
   door:[108,24,110,4,119,5,125,8,151,25],
   screen:[128,5,132,7,160,26,155,25],
   wheels:[48,184],sill:26,saloon:true,spokes:7,rimRadius:10,tyreRadius:15,
   head:[209,32,220,33,221,39,209,38],
   tail:[4,25,16,25,18,28,17,35,4,36],
   strip:[18,39,210,42],detail:p=>e36(p,'328'),
  },
  m3e36:{
   cabin:cockpit('m3e36'),
   top:[3,40,3,25,7,24,30,23,55,8,66,5,78,4,93,3,113,3,123,4,130,7,163,27,204,30,216,32,220,34,221,42],
   bottom:[223,44,222,55,223,61,199,62,28,62,3,58,1,44],
   quarter:[52,22,48,19,49,17,65,10,78,7,91,7,89,24],
   door:[94,24,96,7,116,7,124,9,130,12,153,26],
   screen:[127,6,133,9,163,27,157,26],
   wheels:[48,184],sill:26,spokes:5,rimRadius:11,tyreRadius:15,paired:true,
   head:[209,32,220,33,221,39,209,38],
   tail:[4,25,16,25,18,28,17,35,4,36],
   strip:[18,39,210,42],detail:p=>e36(p,'M'),
  },
  '330i':{
   top:[3,40,4,27,7,24,27,22,43,11,54,6,68,2,83,0,96,-1,109,-1,120,1,129,4,159,25,183,27,206,30,216,32,220,35,221,42],
   bottom:[223,45,222,54,219,58,209,60,26,60,8,56,3,50,2,43],
   quarter:[53,22,48,18,49,16,61,9,71,6,80,4,94,3,103,3,101,23],
   door:[107,23,109,4,118,5,127,8,149,25],
   screen:[127,4,133,7,159,25,154,25],
   wheels:[48,185],sill:26,saloon:true,spokes:7,rimRadius:10,tyreRadius:15,
   head:[205,33,218,33,221,36,221,39,208,39],
   tail:[4,26,15,25,18,26,17,34,6,36,4,35],
   strip:[10,39,207,42],detail:p=>modern(p,'330'),
  },
  m3e46:{
   top:[4,40,4,26,7,24,25,22,43,13,55,8,67,5,79,3,94,2,109,2,120,4,129,7,160,26,170,26,177,25,188,26,207,31,216,33,220,36,222,43],
   bottom:[222,56,219,61,205,62,31,62,7,59,2,55,1,43],
   quarter:[51,21,47,18,50,16,64,10,77,7,91,6,89,23],
   door:[94,24,97,6,113,6,121,8,128,11,150,25],
   screen:[127,7,134,10,160,26,154,25],
   wheels:[49,185],sill:26,spokes:10,rimRadius:11,tyreRadius:16,paired:true,
   head:[204,33,216,33,220,35,222,40,213,39,208,38],
   tail:[4,25,15,25,17,26,16,34,4,36],
   detail:p=>modern(p,'M3'),
  },
  m5:{
   top:[3,40,4,27,7,24,33,23,60,8,71,5,84,3,111,3,124,5,132,8,159,25,191,27,211,30,218,32,221,35,222,43],
   bottom:[222,56,220,60,201,61,31,61,7,58,2,52,1,42],
   quarter:[52,22,50,19,51,16,68,9,83,7,103,7,101,23],
   door:[107,23,109,7,120,8,129,11,150,25],
   screen:[129,7,134,9,159,25,155,25],
   wheels:[51,184],sill:25,saloon:true,spokes:8,rimRadius:11,tyreRadius:15,paired:true,
   head:[204,32,218,32,221,35,221,39,205,38],
   tail:[4,26,17,26,18,29,17,35,4,36],
   strip:[13,39,212,42],detail:p=>modern(p,'M5'),
  },
  m5e34:{
   top:[3,43,3,27,7,25,35,24,59,7,68,5,85,4,115,4,126,6,154,25,187,26,214,28,220,30,220,42],
   bottom:[222,44,221,56,216,59,198,60,31,60,9,57,3,52,2,45],
   quarter:[54,24,51,21,52,19,66,9,76,7,103,7,101,24],
   door:[107,24,108,7,119,8,127,10,149,25],
   screen:[125,5,130,8,155,25,150,25],
   wheels:[49,180],sill:25,saloon:true,spokes:5,rimRadius:10,tyreRadius:15,wheelFace:'turbine',
   head:[206,30,220,31,220,38,207,38],
   tail:[4,27,15,27,16,35,4,36],
   strip:[12,39,211,41],
   detail:p=>{
    const {box,line,ink,trim,steel,ice,glint,hot,mid,amber,lens,f}=p
    if(!f.tail){box(amber,5,28,8,2);box('#ef353b',5,31,9,3)}
    if(!f.lights){box(amber,208,32,4,5);box(lens,213,32,6,4)}
    box(trim,219,30,2,9);line(glint,36,24,60,7,85,5,115,5,125,7)
    line(ice,52,19,67,8,99,7);line(steel,108,24,147,25)
    fixedQuarter(p,69,8,23)
    marker(p,160,35,true);motorsport(p,186,44)
    if(!f.wing){box(ink,4,22,19,3);line(hot,5,22,22,22)}
    if(!f.bumper){
     box(ink,2,40,22,5);box(steel,3,41,20)
     box(ink,202,42,20,5);box(mid,203,43,18,3);box(ink,206,53,16,4);box(steel,207,54,13)
    }
    if(!f.skirts){box(trim,67,56,92,4);line(hot,68,56,156,56)}
   }
  },
  '2002':{
   top:[3,42,3,26,7,23,37,21,55,0,62,-4,78,-5,110,-5,119,-4,126,0,149,24,187,26,215,28,221,30,219,41],
   bottom:[222,44,223,56,220,59,206,59,29,58,9,55,3,50,2,44],
   wheels:[47,180],sill:24,spokes:13,rimRadius:9,tyreRadius:15,wheelFace:'basket',
   quarter:[52,21,49,17,50,15,61,2,66,-1,91,-1,90,22],
   door:[95,22,96,-1,115,-1,122,3,141,23],
   screen:[122,-1,126,1,149,24,144,24],
   head:[206,31,219,32,220,39,207,38],
   tail:[4,26,15,25,17,34,4,34],
   strip:[10,41,214,42],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,hot,mid,amber,lens,f}=p
    if(!f.wing){poly(ink,3,22,19,21,21,24,4,24);line(hot,4,22,17,22)}
    if(!f.tail){box(amber,5,27,7,2);box('#ef343b',5,30,8,3)}
    if(!f.lights){box(lens,209,33,9,4);box(amber,205,34,4,3)}
    line(glint,38,21,56,1,62,-3,78,-4,110,-4)
    line(glint,51,21,49,17,61,2,67,-1,90,-1,90,22)
    line(glint,95,22,96,-1,115,-1,122,3,141,23)
    line(ink,125,8,124,22)
    line(ice,126,9,125,22)
    line(steel,22,42,208,43)
    line(glint,4,25,48,24,150,25,215,29)
    if(!f.decal){
     for(const [i,c] of ['#43a4ef','#353d94','#eb3636'].entries()){
       line(c,66,46+i,161,46+i)
       line(c,7,47+i,26,46+i)
       line(c,201,48+i,221,48+i)
     }
    }
    if(!f.fender&&!f.kit)for(const x of [47,180]){
     line(ink,x-23,50,x-20,38,x-11,33,x+13,33,x+22,41)
     line(glint,x-21,49,x-18,39,x-11,34,x+13,34,x+20,41)
     for(const [dx,y] of [[-21,46],[-15,38],[-7,35],[6,35],[16,38],[21,47]])box(trim,x+dx,y)
    }
    if(!f.bumper){
     box(ink,2,42,21,5);box(steel,3,43,19)
     box(ink,202,43,20,5);box(mid,203,44,18,3)
     box(trim,205,52,16,3);line(hot,202,51,220,51)
     line('#eb3434',204,57,222,57)
    }
    if(!f.skirts){box(trim,65,55,91,4);line(steel,66,55,154,55)}
   }
  },
}
