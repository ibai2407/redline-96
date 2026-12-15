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
 },
 // Silvia K's, Japanese notchback with fixed projector cluster.
 s13:{
  top:[3,42,3,28,6,25,37,23,71,4,78,3,109,3,117,4,152,26,188,28,219,32,220,43],
  bottom:[222,44,221,54,213,58,27,59,2,54,1,44],wheels:[48,175],sill:26,spokes:8,
  quarter:[47,23,76,7,92,7,89,24],
  door:[93,24,96,7,115,7,144,26],
  screen:[117,5,122,7,153,26,149,26],
  strip:[3,40,218,42],head:[205,32,220,33,220,39,206,38],tail:[3,27,19,27,18,35,3,36],
  detail:p=>{
   const {box,poly,line,ink,mid,hot,sun,steel,amber,trim}=p
   line(trim,35,23,72,4);line(steel,38,23,72,5)
   line(ink,4,36,202,38);line(sun,2,37,204,39)
   line(steel,196,41,221,42);box(ink,200,45,21,5)
   box(amber,202,46,10,2);box(p.lens,213,46,6,2)
   if(!p.f.wing){
    poly(ink,3,21,23,22,25,25,8,26);line(hot,4,22,21,23);box(mid,8,23,13,2)
   }
   if(!p.f.tail){box(ink,4,30,14);box(amber,4,31,11,2);box(trim,4,34,13)}
   repeat(p,150,33)
  }
 },
 // Zenki with the narrower rounded lamps and low three-point rear spoiler.
 s14:{
  top:[3,41,4,28,9,25,30,23,65,8,76,6,89,5,113,5,124,7,155,27,193,30,211,33,220,36,221,42],
  bottom:[222,44,221,54,218,59,23,59,8,56,1,50,1,44],wheels:[46,174],sill:27,spokes:5,
  quarter:[43,23,69,11,81,9,89,9,86,25],
  door:[91,25,93,9,113,9,123,12,147,27],
  screen:[119,7,125,8,156,27,152,27],
  strip:[],head:[201,34,211,34,221,37,221,42,205,40],
  tail:[4,28,20,28,18,34,4,36],
  detail:p=>{
   const {line,ink,steel,sun,low,hot,box,mid}=p
   line(steel,29,24,66,9,75,7)
   if(!p.f.wing){blade(p,3,25,19,7);box(mid,28,21,4,3);line(hot,17,19,32,21)}
   line(low,66,41,122,42,153,41)
   line(sun,66,42,122,43,153,42)
   line(ink,200,44,221,45);line(hot,201,45,221,46)
   fog(p,203,48,15);repeat(p,148,34)
   box(ink,198,57,22,2)
  }
 },
 // S15's greenhouse is further back and the quarter window sweeps upwards.
 s15:{
  top:[4,43,4,29,11,26,30,24,66,10,79,7,95,6,110,6,120,8,130,13,155,28,182,30,207,34,217,38,221,43],
  bottom:[222,47,221,59,26,60,8,56,3,52,1,47],wheels:[46,175],sill:28,spokes:6,
  quarter:[49,22,65,15,80,11,87,11,84,25,59,24],
  door:[89,25,91,10,109,10,119,12,128,16,146,28],
  screen:[125,11,130,13,156,28,152,28],
  strip:[],head:[196,32,209,35,219,39,221,43,211,43,199,38],tail:[4,30,22,28,18,34,7,38,3,38],
  detail:p=>{
   const {box,line,poly,ink,hot,sun,wine,steel}=p
   blade(p,4,26,20,11)
   line(steel,29,24,64,11,79,8)
   line(sun,5,28,34,25,85,27)
   line(wine,67,48,112,47,151,43)
   line(hot,68,49,112,48,151,44)
   poly(ink,149,49,154,47,154,54,144,54)
   line(sun,68,55,142,55,154,49)
   poly(ink,201,47,221,46,218,55,213,55,211,49)
   box(p.lens,204,48,7);box(p.amber,212,48,4)
   box(ink,195,58,28,2)
   repeat(p,148,36)
  }
 },
 // BNR32, BCNR33 and BNR34. The arches, cant rail and the height of the
 // rear deck vary along with the angle of the A and C pillars.
 r32:{
  top:[3,41,3,26,7,23,33,22,66,6,76,4,104,4,114,5,150,25,183,27,212,31,219,34,220,42],
  bottom:[222,43,221,55,217,59,22,59,4,55,1,51,1,45],
  wheels:[47,174],sill:26,spokes:5,
  quarter:[43,22,70,9,78,8,85,8,82,24],
  door:[87,24,90,8,109,8,116,10,142,26],
  screen:[113,5,119,7,151,25,147,25],
  strip:[3,39,221,40],head:[202,31,214,32,220,35,220,40,203,38],
  tail:[3,26,12,26,12,34,3,35],
  detail:p=>{
   const {box,poly,line,ink,sun,hot,steel,dark,mid}=p
   blade(p,2,24,22,12)
   line(steel,30,22,64,7,74,6)
   line(hot,4,37,42,33,79,35)
   poly(dark,64,49,76,47,83,41,80,48,72,53,64,54)
   line(hot,67,54,77,52,83,43)
   line(mid,65,56,154,56)
   box(ink,200,45,21,5);box(p.amber,202,46,8,2);box(p.lens,211,46,8,2)
   line(sun,202,50,220,50)
   box(ink,194,57,29,3);box(steel,195,57,26)
   repeat(p,146,33)
  }
 },
 r33:{
  top:[4,42,4,27,9,24,31,22,60,10,74,7,90,6,111,6,121,8,155,27,191,29,211,32,218,35,220,43],
  bottom:[222,45,221,56,219,59,18,59,4,55,2,50,1,46],wheels:[46,175],sill:27,spokes:5,
  quarter:[44,22,64,13,77,10,87,10,84,25,62,24],
  door:[90,25,93,10,113,10,121,12,148,27],
  screen:[118,8,123,9,156,27,152,27],
  strip:[],head:[201,32,210,32,219,35,220,41,206,40],
  tail:[4,27,14,26,17,32,14,35,4,36],
  detail:p=>{
   const {box,line,poly,ink,sun,hot,steel,low,mid}=p
   blade(p,3,24,25,15)
   line(steel,29,23,62,10,76,8)
   line(sun,15,29,40,26,90,29,121,30)
   line(low,67,41,151,42)
   line(hot,68,42,151,43)
   poly(low,67,52,78,49,83,43,84,53,67,56)
   line(sun,68,54,80,50,84,43)
   poly(mid,145,54,153,49,156,50,154,55)
   line(hot,145,54,153,49)
   box(ink,206,45,15,3);box(p.amber,209,46,9)
   fog(p,201,50,16);repeat(p,147,35)
   box(ink,194,57,29,3);box(steel,195,57,26)
  }
 },
 r34:{
  top:[3,40,3,24,8,21,36,20,66,7,72,6,103,5,114,6,122,9,151,26,188,27,211,29,220,32,220,41],
  bottom:[222,42,221,57,220,59,15,59,3,56,1,52,1,43],wheels:[45,175],sill:26,spokes:6,
  quarter:[45,21,71,10,87,10,83,24,52,22],
  door:[89,24,93,9,110,9,118,11,143,26],
  screen:[115,7,121,9,152,26,148,26],
  strip:[],head:[199,29,212,30,220,33,220,40,201,38],tail:[3,24,15,24,15,33,3,34],
  detail:p=>{
   const {box,line,poly,ink,steel,hot,mid,sun,wine,ice}=p
   blade(p,3,22,23,14)
   if(!p.f.wing){
    poly(ink,3,5,24,6,23,10,5,10)
    line(steel,5,6,22,7)
    line(hot,12,10,22,20)
   }
   line(steel,35,20,65,8,73,7)
   line(wine,7,37,37,31,76,32,141,33,166,31)
   line(sun,9,38,37,32,76,33,141,34)
   poly(wine,64,46,77,42,81,39,80,48,65,54)
   line(hot,65,54,78,48,82,40)
   box(mid,65,54,90,4);box(hot,66,54,88)
   box(ink,65,57,92,3);box(steel,66,57,87)
   box(ink,200,41,21,4);box(p.amber,202,42,10,2);box(ice,213,42,6)
   poly(ink,198,47,216,47,218,55,206,55)
   line(steel,205,49,214,49);line(steel,206,52,214,52)
   line(sun,205,56,220,56)
   box(ink,194,57,29,4);box(steel,195,57,26)
   repeat(p,147,35)
  }
 },
 // NA with folded soft top and short, upright windscreen.
 mx5:{
  top:[4,44,4,34,9,30,21,28,53,27,56,25,78,25,82,28,133,28,113,4,116,1,121,2,147,27,177,29,196,32,213,37,220,41,221,45],
  bottom:[222,49,217,55,207,59,23,59,7,55,2,51,1,47],wheels:[47,174],sill:29,spokes:7,
  quarter:[],door:[95,28,95,27,129,27,131,28],screen:[117,3,121,3,147,27,139,27],
  strip:[],head:[201,39,214,39,220,41,219,45,204,44],tail:[5,33,14,31,21,33,21,37,15,40,4,40],
  detail:p=>{
   const {line,box,poly,ink,hot,trim,steel,mid,sun,wine}=p
   poly(trim,48,27,53,23,70,23,80,26,80,28)
   line(steel,48,26,57,24,73,25)
   line(ink,113,4,134,28);line(mid,114,4,118,2,121,3,148,27)
   box(ink,110,5,7,4);box(steel,111,6,4)
   line(wine,67,50,89,50,153,48)
   line(hot,67,51,89,51,153,49)
   box(trim,67,56,87,3);line(steel,68,56,152,56)
   line(sun,14,30,80,29)
   retractable(p,188,33)
   box(p.amber,207,40,8,3)
   line(ink,206,52,217,50)
   if(!p.f.tail){p.disc(ink,15,35,3);p.disc(p.amber,15,35,2);box(p.ice,15,34,2)}
   repeat(p,148,37)
  }
 },
 rx7:{
  top:[4,44,3,33,8,29,23,27,48,21,74,11,88,7,103,6,113,7,124,10,154,29,179,29,195,31,210,36,218,41,221,46],
  bottom:[221,50,215,58,21,59,8,56,3,52,1,46],wheels:[51,176],sill:29,spokes:5,
  quarter:[55,24,74,15,85,12,89,12,90,26,69,26],
  door:[94,26,94,10,106,10,116,12,125,15,146,29],
  screen:[124,11,130,13,155,29,151,29],
  strip:[],head:[199,39,211,39,218,42,217,45,202,44],tail:[4,32,17,29,24,31,23,36,4,39],
  detail:p=>{
   const {box,line,poly,ink,steel,sun,hot,mid,dark,low}=p
   line(steel,18,28,45,23,75,12)
   blade(p,3,29,24,9)
   retractable(p,187,32)
   line(hot,24,33,48,29,79,31,99,36)
   box(mid,96,35,10,4);box(ink,90,21,4,7);box(steel,90,22,2,4)
   line(low,71,49,94,47,135,44,153,37)
   poly(dark,142,41,155,37,150,51,145,53)
   poly(ink,146,42,153,39,149,48,146,51)
   line(hot,153,37,156,38,151,51,143,54)
   line(sun,72,53,111,52,139,50)
   poly(ink,201,48,220,47,216,55,206,54)
   line(steel,205,50,215,50)
   repeat(p,142,35)
  }
 },
 evo:{
  top:[3,39,4,23,9,21,35,20,60,1,68,-1,88,-2,114,-1,123,1,151,23,190,26,214,29,220,33,220,40],
  bottom:[222,43,221,59,13,59,3,55,1,49,1,42],wheels:[45,173],sill:24,saloon:true,spokes:12,
  quarter:[43,20,64,4,71,3,94,3,92,22],
  door:[99,22,101,3,116,4,122,7,143,24],
  screen:[119,1,124,3,153,24,149,24],
  strip:[],head:[199,29,214,30,221,33,220,39,204,38],
  tail:[4,23,18,23,20,27,15,34,4,35],
  detail:p=>{
   const {line,box,poly,ink,steel,sun,hot,low,mid}=p
   blade(p,2,22,23,21)
   if(!p.f.wing){
    poly(ink,3,2,8,2,12,21,6,21)
    line(sun,5,3,7,20);line(mid,6,3,10,20)
    box(ink,5,10,16,3);box(hot,6,10,13)
   }
   line(steel,33,20,60,2);line(ink,57,11,54,21)
   if(!p.f.hood){poly(ink,162,25,179,25,189,29,171,29);line(steel,165,26,178,26)}
   line(low,64,40,149,40)
   line(hot,64,41,149,41)
   poly(mid,63,45,72,49,144,49,154,41,154,58,62,58)
   line(hot,64,47,71,50,145,50,153,43)
   box(ink,65,56,89,3);box(steel,67,56,85)
   poly(ink,199,42,221,42,220,55,210,55,207,48,201,48)
   box(p.amber,202,43,10,3);box(steel,212,50,8)
   p.disc(steel,207,51,5);p.disc(ink,207,51,4);p.disc(p.lens,208,51,3)
   box(ink,192,57,31,4);box(steel,195,57,26)
   repeat(p,147,33)
  }
 },
 sti:{
  top:[4,41,4,27,9,22,37,19,59,2,67,-1,80,-2,106,-2,117,0,124,3,153,24,185,26,204,28,215,31,220,35,220,42],
  bottom:[222,43,221,56,218,59,20,60,7,56,2,53,1,45],wheels:[46,173],sill:25,saloon:true,spokes:10,
  quarter:[45,19,64,5,72,3,95,2,94,23],
  door:[100,23,102,2,115,4,122,7,145,25],
  screen:[118,1,124,4,154,24,149,24],
  strip:[],head:[201,32,209,30,217,32,220,36,220,40,205,39],
  tail:[4,26,11,23,20,24,18,34,5,37],
  detail:p=>{
   const {line,box,poly,ink,steel,hot,sun,mid,low,glint}=p
   if(!p.f.wing){
    poly(ink,3,22,3,1,22,1,26,21,20,22,17,6,8,6,9,23)
    poly(mid,4,22,4,2,21,2,25,20,21,21,18,5,7,5,8,22)
    line(hot,4,2,20,2,24,20);line(sun,5,5,6,22)
    box(ink,3,19,24,3);box(hot,5,20,21)
   }
   line(steel,36,19,60,3);line(ink,59,8,56,20)
   if(p.f.hood!==1){
    poly(ink,157,25,172,19,183,19,185,26)
    poly(mid,161,24,173,20,180,20,181,25)
    line(hot,162,23,172,20,181,20);box(glint,182,20,2)
   }
   line(low,67,41,153,41)
   line(sun,67,42,153,42)
   line(hot,68,53,145,53,153,49)
   box(ink,65,57,89,2);box(steel,66,57,86)
   p.disc(steel,212,35,4);p.disc(p.lens,213,35,3)
   poly(ink,199,45,220,45,219,54,206,54)
   line(steel,205,48,218,48);line(steel,208,51,217,51)
   box(ink,193,57,29,3);box(steel,194,57,26)
   repeat(p,146,34)
  }
 },
 // AP1 S2000 roadster, twin roll-hoops behind seats, steep wedge nose and long bonnet.
 s2000:{
  top:[4,42,4,30,10,27,26,26,51,25,55,18,67,18,71,26,125,27,111,4,116,1,121,3,150,27,184,29,212,35,220,39,221,44],
  bottom:[222,47,218,55,205,59,25,59,8,55,3,50,2,46],wheels:[47,178],sill:28,spokes:6,
  quarter:[],door:[88,27,90,26,133,26,138,28],screen:[114,3,120,3,151,27,144,27],
  strip:[],head:[199,35,213,35,220,38,219,42,203,41],tail:[4,30,15,28,19,32,16,36,4,36],
  detail:p=>{
   const {line,box,poly,ink,trim,steel,ice,hot,sun,amber,lens,f}=p
   if(!f.tail){box(amber,5,30,6,2);box('#ef303c',5,32,10,3)}
   if(!f.lights){box(lens,204,36,13,4);box(amber,200,37,4,3)}
   box(ink,56,19,10,7);box(steel,58,20,6,5)
   line(ice,113,4,119,4,148,26)
   line(hot,27,27,51,26);line(sun,72,27,138,28,184,30,213,36)
   repeat(p,149,36)
   if(!f.bumper){
    box(ink,2,44,20,5);box(trim,4,45,17,3)
    box(ink,196,47,25,11);box(steel,199,49,20,3);box(trim,194,57,28,3)
   }
   if(!f.skirts){box(trim,65,56,92,3);line(hot,66,55,155,55)}
  }
 },
 // Z33 350Z, arched roof, upward rear quarter glass kink and vertical door handle.
 '350z':{
  top:[4,42,4,27,9,24,25,21,54,4,68,0,92,-1,111,0,122,4,154,25,186,27,213,32,220,36,221,43],
  bottom:[222,46,220,55,215,59,28,59,8,56,3,50,2,45],wheels:[47,178],sill:26,spokes:6,
  quarter:[46,20,66,5,77,3,90,3,88,21,54,21],
  door:[95,22,98,3,112,4,121,8,147,25],
  screen:[118,3,124,6,155,25,150,25],
  strip:[],head:[201,32,212,31,220,35,220,40,206,39],tail:[4,24,13,22,16,32,12,35,4,35],
  detail:p=>{
   const {line,box,poly,ink,trim,steel,ice,hot,sun,amber,lens,f}=p
   if(!f.wing){poly(ink,3,23,19,22,22,25,4,25);line(hot,5,23,18,23)}
   if(!f.tail){box('#ef2c38',5,25,8,6);box(amber,5,32,7,2)}
   if(!f.lights){poly(lens,205,33,216,34,218,38,207,38);box(ice,207,34,4,3)}
   box(steel,101,27,3,8);box(ice,102,28,1,6)
   line(ice,46,20,68,3,92,2,111,2,121,6)
   line(hot,27,24,150,27);line(sun,68,46,153,46)
   repeat(p,148,35)
   if(!f.bumper){
    box(ink,2,43,21,5);box(trim,3,44,18,3)
    box(ink,200,47,22,10);box(steel,202,49,18,5);box(ink,194,57,28,3)
   }
   if(!f.skirts){box(trim,65,56,92,3);line(steel,66,56,155,56)}
  }
 },
 // ST205 Celica GT-Four, quad round lights, high rally wing and central bonnet vent.
 celica:{
  top:[4,42,4,25,8,22,29,21,59,4,70,2,104,2,115,4,125,8,154,26,192,28,215,32,220,35,221,42],
  bottom:[222,45,221,56,216,59,24,59,7,55,2,50,1,44],wheels:[46,177],sill:26,spokes:6,
  quarter:[44,21,63,7,74,5,91,5,88,22,51,22],
  door:[95,22,98,5,112,6,122,9,147,26],
  screen:[118,5,125,8,155,26,150,26],
  strip:[],head:[202,32,216,32,220,36,220,40,204,39],tail:[4,25,15,24,18,31,14,35,4,35],
  detail:p=>{
   const {line,box,poly,ink,trim,steel,ice,hot,mid,sun,amber,lens,f,disc}=p
   if(!f.wing){
    poly(ink,3,22,4,8,20,8,24,22,18,22,16,11,8,11,9,22)
    poly(mid,5,10,19,10,22,21,18,21,16,12,7,12);line(hot,4,9,19,9)
   }
   if(!f.tail){box('#ef323c',5,26,10,5);box(amber,5,32,8,2)}
   if(!f.lights){disc(steel,207,36,3);disc(lens,207,36,2);disc(steel,215,36,3);disc(lens,215,36,2)}
   if(f.hood!==1){poly(ink,161,26,172,22,186,23,188,27);box(trim,165,24,17,2)}
   line(ice,45,21,68,5,114,5,148,25)
   repeat(p,147,35)
   if(!f.bumper){
    box(ink,2,42,20,5);box(steel,3,43,18)
    box(ink,198,46,23,10);box(steel,201,49,17,2);box(amber,202,43,8,2);box(ink,194,57,28,3)
   }
   if(!f.skirts){box(trim,65,56,90,3);line(sun,66,55,153,55)}
  }
 },
 // EE8 CRX VTEC, fastback Kamm-tail coupe with glass lower tailgate strip.
 crx:{
  top:[3,42,4,27,7,23,28,6,43,-1,78,-2,99,0,111,4,142,24,183,27,214,31,219,33,220,41],
  bottom:[222,44,218,55,212,58,28,58,9,55,3,50,2,43],wheels:[42,175],sill:24,spokes:6,
  quarter:[25,19,43,3,74,2,72,21,31,21],
  door:[79,22,82,2,102,3,112,6,138,24],
  screen:[107,3,114,5,143,24,138,24],
  strip:[8,41,214,42],head:[206,32,219,33,220,39,207,38],tail:[4,27,15,27,16,35,4,35],
  detail:p=>{
   const {box,line,poly,ink,trim,steel,ice,glint,amber,lens,f}=p
   if(!f.wing){poly(ink,3,22,19,21,21,24,4,24);line(glint,5,22,17,22)}
   if(!f.tail){box('#ef2c38',5,28,9,4);box(amber,5,32,7,2)}
   if(!f.lights){box(lens,209,33,9,4);box(amber,205,34,4,3)}
   line(ice,27,7,44,1,78,0,99,1);repeat(p,148,35)
   if(!f.bumper){
    box(ink,2,42,20,6);box(trim,3,43,18,4)
    box(ink,202,43,20,10);box(trim,203,44,18,4);box(steel,205,50,14,3)
   }
   if(!f.skirts){box(trim,59,54,96,4)}
  }
 },
 // Z32 300ZX Twin Turbo, wide low-slung wedge nose and flush slant headlights.
 '300zx':{
  top:[3,43,4,26,8,23,29,21,59,4,71,1,105,1,118,4,129,8,157,26,189,28,214,33,220,36,221,43],
  bottom:[222,46,220,56,214,59,28,59,8,56,3,51,2,45],wheels:[47,178],sill:26,spokes:5,
  quarter:[43,21,62,6,74,4,90,4,87,22,50,22],
  door:[94,23,97,4,113,5,123,8,149,26],
  screen:[121,4,127,7,158,26,153,26],
  strip:[],head:[199,33,213,34,220,37,220,41,203,40],tail:[4,27,16,26,17,34,4,34],
  detail:p=>{
   const {box,line,poly,ink,trim,steel,ice,hot,sun,amber,lens,f}=p
   if(!f.wing){poly(ink,3,22,19,21,21,24,4,24);line(hot,5,22,18,22)}
   if(!f.tail){box('#ef2c38',5,28,11,4);box(amber,5,32,7,2)}
   if(!f.lights){box(lens,203,34,14,4);box(ice,206,35,6,2)}
   line(ice,33,20,61,5,72,2,107,2);line(sun,54,23,149,26);repeat(p,150,35)
   if(!f.bumper){
    box(ink,2,42,20,5);box(trim,3,43,18,3)
    box(ink,198,46,24,10);box(steel,201,49,17,3);box(ink,194,57,28,3)
   }
   if(!f.skirts){box(trim,65,55,91,4);line(hot,66,55,154,55)}
  }
 },
 // SW20 MR2 Turbo, flying buttress pillars, side scoop and retractable headlights.
 mr2:{
  top:[4,42,4,28,9,24,33,22,57,3,68,0,98,0,108,2,118,6,149,25,187,28,214,33,220,36,221,43],
  bottom:[222,46,220,56,214,59,28,59,8,56,3,50,2,45],wheels:[47,177],sill:25,spokes:5,
  quarter:[47,21,59,4,71,3,80,3,78,22,52,22],
  door:[85,22,88,3,107,4,116,7,143,25],
  screen:[114,3,120,6,150,25,145,25],
  strip:[10,41,214,42],head:[200,34,213,34,220,37,220,41,203,40],tail:[4,27,15,27,17,35,4,35],
  detail:p=>{
   const {box,line,poly,ink,trim,steel,ice,hot,mid,sun,amber,lens,f}=p
   retractable(p,198,34)
   if(!f.wing){
    poly(ink,3,23,6,17,22,17,24,23,4,23);poly(mid,5,21,7,18,20,18,22,22);line(hot,6,18,19,18)
   }
   if(!f.tail){box('#ef2c38',5,28,9,4);box(amber,5,32,7,2)}
   if(!f.lights){box(amber,205,36,6,3);box(lens,212,36,7,3)}
   poly(ink,62,36,76,34,76,51,62,48);line(steel,64,37,74,36)
   line(ice,58,4,68,2,107,2);repeat(p,147,35)
   if(!f.bumper){
    box(ink,2,42,20,5);box(trim,3,43,18,3)
    box(ink,200,45,22,10);box(steel,202,48,18,3);fog(p,207,51,10);box(ink,196,57,26,3)
   }
   if(!f.skirts){box(trim,65,55,90,4);line(sun,66,55,154,55)}
  }
 },
}
