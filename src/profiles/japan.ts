import type {Detail,Shape} from './types'

// Scale each car about its axles. Roof Y = 70 − 222 × height/length.
// Wheel centre separation = 222 × wheelbase/length. See cars.json for dimensions.
// Low beams are retractable on the Trueno, Roadster and FD. The xenon conversion
// replaces the hinged unit with a recessed lamp behind a flush cover.
function retractable(p:Detail,x:number,y:number) {
 const {box,poly,line,steel,ink,sun,low,mid,lens,f}=p
 if(f.lights===2){
   poly(ink,x-3,y,x+8,y+1,x+13,y+4,x+5,y+4)
   line(lens,x+1,y+1,x+7,y+2,x+10,y+3)
   return
 }
 const shell=f.hood===1?steel:mid
 poly(ink,x-3,y+1,x+4,y-8,x+13,y-8,x+14,y+3)
 poly(shell,x-1,y,x+5,y-7,x+9,y-7,x+10,y+1)
 line(sun,x-2,y,x+5,y-7,x+9,y-7)
 line(low,x+1,y,x+8,y+1)
 box(steel,x+11,y-7,2,8)
 box(lens,x+12,y-7,1,7)
}

function repeat(p:Detail,x:number,y:number) {
 p.box(p.dark,x-1,y,6,2)
 p.box(p.amber,x,y,4,2)
 p.box('#fff2bb',x+2,y,2)
 p.box(p.sun,x,y+2,4)
}

function fog(p:Detail,x:number,y:number,w=11){
 p.poly(p.dark,x,y,x+w,y,x+w-1,y+5,x+2,y+5)
 p.box(p.steel,x+2,y+1,w-3,3)
 p.box(p.lens,x+3,y+1,w-5)
 p.box(p.hot,x+3,y+5,w-4)
}

function blade(p:Detail,x:number,y:number,w:number,rise:number) {
 const {poly,line,box,ink,low,hot,sun,mid,f}=p
 if(f.wing)return
 const h=y-rise
 poly(ink,x+5,h+2,x+w-3,h+2,x+w+3,y,x+w-5,y)
 poly(mid,x+7,h+3,x+w-5,h+3,x+w+1,y-1,x+w-4,y)
 line(sun,x+8,h+3,x+w-4,y-1)
 poly(ink,x-2,h-1,x+w,h,x+w-4,h+4,x,h+3)
 line(low,x,h+2,x+w-4,h+3)
 box(mid,x,h,w-2,2)
 line(hot,x-1,h,x+w-2,h+1)
}

export const japan:Record<string,Shape>={
 // 3-door fifth generation. Low tail, slender roof spoiler, long and almost
 // horizontal top of the quarter light. Body coloured bumper and door rubbing strip.
 civic:{
  top:[3,42,4,32,8,26,13,22,22,1,26,-1,53,-3,92,-3,108,-1,122,3,155,25,186,29,203,32,215,36,221,41,221,45],
  bottom:[222,48,221,53,218,58,204,59,25,59,8,56,3,53,1,50,1,44],
  wheels:[35,175],sill:26,spokes:5,
  quarter:[19,21,28,3,47,1,78,1,77,24,29,22],
  door:[84,24,87,1,101,2,115,5,121,8,146,26],
  screen:[120,4,125,6,156,25,150,25],
  head:[203,33,213,35,221,39,221,42,205,40,201,37],
  tail:[6,31,16,30,21,32,19,37,5,38,4,35],
  strip:[],
  detail:p=>{
   const {box,line,poly,ink,mid,hot,sun,wine,steel}=p
   if(!p.f.wing){
    poly(ink,14,0,31,-1,29,3,18,4)
    line(steel,16,1,29,0)
    box('#e42a2e',16,2,4)
   }
   line(ink,22,4,12,22,7,26)
   line(steel,21,4,11,22)
   line(wine,54,40,148,42,154,42)
   line(sun,54,41,150,43,154,43)
   line(mid,5,43,16,43,21,42)
   line(sun,7,44,19,44)
   line(hot,55,55,145,55)
   line(ink,208,55,219,54)
   line(wine,202,45,220,46)
   line(sun,202,46,220,47)
   repeat(p,150,35)
  }
 },
 // EK three-door, taller red/amber rear corner lights intruding into the hatch,
 // steeper rear opening, longer roof and a separate rear spoiler.
 civic2:{
  top:[3,42,4,28,6,24,16,0,22,-2,60,-3,97,-2,110,0,124,5,157,25,188,28,208,32,219,37,221,41,221,44],
  bottom:[222,45,221,55,219,59,204,60,25,59,6,56,2,52,1,44],
  wheels:[36,175],sill:26,spokes:6,
  quarter:[16,19,24,4,44,1,76,1,75,22,21,20],
  door:[82,23,85,1,102,3,116,7,126,12,146,26],
  screen:[118,4,125,6,157,25,151,25],
  head:[199,33,207,32,218,36,221,40,220,42,205,40,199,37],
  tail:[4,27,9,23,13,24,17,31,16,38,4,38],
  strip:[54,40,147,42,154,42],
  detail:p=>{
   const {box,line,poly,mid,ink,sun,hot,dark,steel,wine}=p
   if(!p.f.wing){
     poly(ink,9,-2,31,-2,29,1,15,4,10,2)
     line(hot,10,-1,26,-1)
     line(mid,13,1,23,0)
   }
   line(ink,16,4,7,22)
   line(steel,17,4,10,22)
   line(wine,6,22,34,25,81,27)
   line(sun,12,24,30,26,81,28)
   if(!p.f.tail){
     box('#ff8c38',5,31,10,3);box('#ffedbf',6,32,8)
     box('#cc1436',6,35,9,2)
   }
   line(dark,4,40,17,40)
   line(sun,5,41,17,41)
   line(ink,203,54,219,54)
   line(sun,203,56,217,56)
   box(dark,209,46,12,2)
   box(steel,210,46,10)
   repeat(p,150,34)
  }
 },
 // European DC2 Type R with twin circular outboard lights and pedestal wing.
 integra:{
  top:[3,41,4,30,9,25,21,23,61,9,76,5,93,3,109,3,120,5,131,10,160,29,188,31,205,33,217,37,220,41,221,45],
  bottom:[221,54,219,59,24,59,10,57,4,54,1,45],
  quarter:[42,24,67,13,83,8,88,8,84,25],
  door:[89,25,93,7,111,7,120,9,130,14,151,28],
  screen:[124,8,131,11,160,29,156,29],
  wheels:[43,173],sill:28,spokes:6,strip:[],
  head:[201,36,211,35,219,38,220,42,204,42],
  tail:[5,28,18,27,21,30,17,35,4,36],
  detail:p=>{
   const {box,line,disc,mid,sun,wine,ink,steel,lens,hot,ice}=p
   blade(p,3,25,21,14)
   line(steel,29,21,59,11,75,7)
   line(wine,65,41,150,43)
   line(sun,65,42,150,44)
   line(mid,64,51,145,53)
   line(hot,65,55,152,55)
   if(!p.f.decal){
     box(ink,65,49,11,2);box(ice,65,49,8)
     line('#ed1333',74,52,76,48,79,48,78,50,75,50,78,52)
   }
   disc(ink,215,39,4);disc(steel,215,39,3);disc(lens,216,39,2)
   disc(ink,220,39,2);box(lens,220,38,2,3)
   box(ink,199,46,21,4);box(ice,204,47,9,2);box(p.amber,214,47,5,2)
   line(ink,196,58,220,57)
   repeat(p,148,35)
  }
 },
 // The A80's tall loop wing and rising cove ahead of the rear tyre are separate
 // from the hatch outline. Headlamp narrows towards the nose.
 supra:{
  top:[4,43,3,35,5,29,10,26,24,24,53,18,81,10,92,8,109,7,120,8,129,11,157,28,174,29,190,31,205,35,217,40,221,44],
  bottom:[222,47,222,53,219,58,201,59,29,59,10,56,4,52,2,45],
  quarter:[56,23,78,15,89,13,93,13,92,26,69,25],
  door:[96,26,97,11,112,11,121,13,131,17,149,29],
  screen:[126,11,131,13,158,28,154,28],
  wheels:[51,176],sill:29,spokes:5,strip:[],
  head:[200,35,210,37,219,41,221,44,211,43,205,40],
  tail:[5,29,15,28,21,30,18,35,4,37],
  detail:p=>{
   const {box,line,poly,disc,ink,mid,hot,sun,low,steel,enamel,dark}=p
   if(!p.f.wing){
    poly(ink,5,27,5,13,2,10,3,7,10,7,16,9,20,13,28,24,19,26,15,16,12,14,9,15,9,26)
    poly(mid,6,26,6,13,4,9,10,8,16,10,26,24,20,25,16,15,11,12,8,13,8,26)
    line(hot,4,8,11,8,16,10,21,16)
    line(sun,7,14,7,25)
    line(enamel,12,10,15,11,24,24)
   }
   line(steel,30,23,60,16,80,11)
   if(!p.f.tail){disc(ink,10,32,4);disc('#a9001c',10,32,3);disc('#ff4730',10,32,2);box('#ffe4b2',9,31,2)}
   line(sun,22,31,48,27,74,28,90,31)
   line(low,70,44,77,41,88,41,93,43,117,43,142,40)
   poly(dark,72,44,82,42,87,43,80,52,71,53)
   line(ink,72,47,81,45,78,50,72,51)
   line(hot,71,54,81,53,88,43,115,44,142,41)
   line(ink,206,49,219,48,221,50,208,51)
   line(hot,207,52,219,51)
   repeat(p,149,37)
  }
 },
 // AE86 three-door Trueno. The lower cladding and thin dark pinstripe
 // continue around both bumpers and sit behind the wheel openings.
 ae86:{
  top:[3,42,4,28,9,25,24,23,61,1,68,0,82,-1,112,-1,118,0,153,25,191,29,218,34,220,35,220,43],
  bottom:[222,44,222,53,215,58,26,59,3,55,1,52,1,43],
  quarter:[32,23,68,4,90,4,87,24],
  door:[94,24,96,4,115,4,144,25],
  screen:[117,1,121,2,154,25,150,25],
  wheels:[45,172],sill:26,spokes:8,
  strip:[4,40,218,42],head:[204,36,220,36,220,41,204,41],
  tail:[4,29,19,29,19,37,4,38],
  detail:p=>{
    const {box,line,poly,ink,trim,steel,hot,mid}=p
    line(trim,21,24,60,1)
    line(steel,24,23,59,3)
    line(ink,3,38,218,40)
    if(!p.f.decal){
      poly(trim,4,44,218,46,216,55,30,56,4,53)
      line(steel,3,45,217,47)
      line(ink,8,50,217,52)
      line(steel,68,55,150,55)
    }
    if(!p.f.wing){poly(ink,1,23,11,24,27,23,22,27,4,28);line(mid,3,25,22,25);line(hot,2,24,11,25,23,24)}
    retractable(p,193,32)
    box(p.amber,204,37,6,3)
    box(p.lens,211,37,8,2)
    box(ink,199,47,22,6);box(p.amber,204,48,14,2)
    repeat(p,147,34)
  }
 }
}
