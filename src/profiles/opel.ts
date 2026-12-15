import type { Detail, Shape } from './types'

// Wheel centres, belt lines and roof heights are specific to each three-door.
// Small details use the same palette as the paint and lamp layers.
function signal(p:Detail,x:number,y:number){
 p.box(p.wine,x-1,y,6,3)
 p.box(p.amber,x,y,4,2)
 p.box(p.ice,x,y,3)
}
function bumper(p:Detail,y:number,fogX:number){
 if(p.f.bumper)return
 p.box(p.ink,fogX-1,y-1,12,6)
 p.box(p.steel,fogX,y,10,4)
 p.box(p.lens,fogX+1,y+1,8,2)
 p.line(p.ink,201,57,222,57,223,60,201,60)
 p.line(p.steel,202,58,221,58)
}
function spoiler(p:Detail,left:number,y:number,width:number){
 if(p.f.wing)return
 p.poly(p.ink,left,y,left+width,y+1,left+width-1,y+5,left+4,y+4)
 p.line(p.hot,left+2,y+1,left+width-2,y+2)
 p.line(p.mid,left+3,y+2,left+width-3,y+3)
}
function aerial(p:Detail,x:number,y:number){
 p.line(p.ink,x,y,x-9,y-12)
 p.box(p.steel,x-2,y,4)
}
export const opel:Record<string,Shape>={
 // First-generation GSi. Almost vertical hatch, straight sill, box flares.
 corsaa:{
  top:[3,42,4,23,12,-10,15,-13,36,-14,102,-14,111,-12,116,-8,147,21,186,23,216,26,220,28,220,41],
  bottom:[222,42,222,49,219,57,219,60,5,60,1,55,1,42],
  wheels:[36,180],sill:23,spokes:9,
  quarter:[14,21,23,-8,28,-10,79,-10,76,21],
  door:[84,21,87,-10,102,-10,110,-6,139,21],
  screen:[111,-10,116,-7,148,21,144,21],
  head:[206,27,220,28,220,39,207,38],tail:[5,17,11,17,14,25,14,40,4,40],
  strip:[11,42,216,42],
  detail:p=>{
   const {box,line,poly,ink,trim,steel,amber,hot,ice,sun,mid,f}=p
   spoiler(p,4,-15,17)
   line(ink,13,-8,7,17)
   line(steel,14,-7,8,16)
   line(trim,116,2,115,21);line(steel,117,3,116,21)
   if(!f.tail){box(amber,5,20,6,7);box(ice,5,29,7,3);box(trim,5,34,8)}
   if(!f.lights){box(amber,207,28,6,10);box(ice,208,29,3);line(steel,214,29,214,37)}
   if(!f.fender&&!f.kit)for(const x of [p.rear,p.front]){
    poly(mid,x-24,53,x-22,38,x-17,34,x+17,34,x+22,38,x+24,53)
    line(sun,x-24,52,x-22,38,x-17,34,x+17,34,x+22,38,x+24,52)
    line(hot,x-16,34,x+16,34)
    line(ink,x-22,43,x-16,37,x+16,37,x+22,43)
   }
   if(!f.bumper){
    for(const [x,w] of [[1,15],[202,21]]){
     box(ink,x,41,w,6);box(steel,x,42,w);box(trim,x,43,w,3)
    }
    bumper(p,50,210)
   }
   line(ink,64,43,145,43);line(steel,65,44,145,44)
   box(ice,69,40,5);box(ice,75,40,3)
  }
 },
 // Rounded GSi, egg-shaped glass, narrow B-post and curved black arches.
 corsab:{
  top:[3,43,4,29,6,19,14,1,20,-7,29,-11,48,-14,68,-15,95,-14,111,-10,125,-3,151,20,187,26,207,31,218,37,221,43],
  bottom:[222,48,218,58,214,60,16,60,5,57,2,51,2,46],
  wheels:[34,179],sill:23,spokes:5,
  quarter:[15,13,22,0,29,-6,48,-10,68,-11,78,-11,74,20,31,17,18,15],
  door:[81,20,85,-11,101,-9,113,-5,124,3,144,21],
  screen:[114,-7,125,-1,152,20,147,20],
  head:[201,32,206,32,215,35,221,41,220,44,205,41,201,37],
  tail:[6,19,15,20,18,24,17,34,14,37,4,37,4,27],
  strip:[16,38,151,40],
  detail:p=>{
   const {line,box,ink,trim,steel,sun,ice,f}=p
   spoiler(p,12,-8,16)
   aerial(p,53,-14)
   line(ink,15,1,12,15,14,19)
   if(!f.tail){box('#ff6e36',6,23,9,4);box(ice,6,28,10,2)}
   if(!f.lights)line(ice,205,34,213,36,218,40)
   for(const x of [p.rear,p.front])if(!f.fender&&!f.kit){
    for(let i=0;i<4;i++)line(i===1?steel:trim,x-22+i,54,x-21+i,45,x-15+i,37,x-9+i,32+i,x+9-i,32+i,x+15-i,37,x+21-i,45,x+22-i,54)
   }
   signal(p,148,34)
   if(!f.skirts){box(trim,54,55,104,4);box(steel,57,56,98)}
   if(!f.bumper){
    line(ink,201,44,222,46);line(sun,203,45,221,47)
    bumper(p,50,209)
   }
  }
 },
 // Astra F GSi. Rear screen inset between painted pillars, smoked lamps,
 // slatted bonnet and deep body-coloured sills.
 astraf:{
  top:[3,42,4,26,10,19,23,-2,31,-5,60,-7,91,-7,106,-5,117,-2,126,3,155,24,189,27,210,31,218,34,220,43],
  bottom:[222,44,222,58,216,60,17,60,4,58,1,55,1,43],
  wheels:[39,176],sill:25,spokes:6,
  quarter:[19,19,32,1,39,-1,62,-3,78,-3,76,23,26,21],
  door:[83,23,85,-3,103,-2,118,3,145,24],
  screen:[117,0,124,3,155,24,150,24],
  head:[204,31,217,34,220,36,220,42,207,40],
  tail:[5,27,21,28,21,37,4,37],
  strip:[],
  detail:p=>{
   const {box,line,poly,ink,trim,steel,ice,mid,hot,sun,low,f}=p
   spoiler(p,13,-5,20)
   line(ink,25,-1,12,22,6,26);line(steel,25,1,13,22)
   if(!f.tail){box(trim,5,28,14,4);box(steel,6,29,11);box('#e9323a',5,33,12,3)}
   if(!f.hood){
    for(let i=0;i<4;i++){const x=163+i*3;line(ink,x,25,x+1,23,x+2,25)}
    line(steel,161,26,175,27)
   }
   signal(p,148,34)
   if(!f.skirts){
    poly(mid,57,51,106,52,124,54,156,54,156,60,57,60)
    line(hot,59,51,111,52,125,54,155,54)
    line(low,59,54,153,56)
    line(sun,60,59,154,59)
   }
   if(!f.bumper){
    line(ink,1,40,22,40);line(hot,2,41,20,41)
    line(ink,199,43,222,44);line(sun,198,44,221,45)
    line(low,2,53,19,53);line(sun,4,55,19,55)
    bumper(p,50,207)
   }
   if(!f.lights)box(ice,206,33,4,6)
  }
 },
 // Astra G OPC. Steeper rear cut, short kidney-shaped third window,
 // thick arches, separate white reverse lens and tilted lower air intake.
 astrag:{
  top:[3,42,4,24,11,14,24,-3,35,-6,57,-7,91,-7,108,-5,124,0,157,24,196,29,209,32,219,38,220,43],
  bottom:[222,46,222,59,216,61,23,61,5,60,1,55,1,43],
  wheels:[36,177],sill:25,spokes:5,
  quarter:[21,15,34,2,42,-1,60,-3,77,-3,74,21,42,18,24,17],
  door:[81,22,84,-3,104,-1,118,3,146,24],
  screen:[115,-1,125,2,157,24,152,24],
  head:[199,31,210,33,218,37,220,42,202,39,198,35],
  tail:[5,22,11,18,16,20,20,32,16,36,4,35],
  strip:[17,36,151,40],
  detail:p=>{
   const {box,line,poly,ink,trim,steel,ice,hot,mid,sun,f}=p
   if(!f.wing){
    poly(ink,7,-4,18,-6,31,-5,20,0,9,0)
    line(hot,9,-3,22,-5,29,-5);line(mid,10,-2,22,-3)
   }
   aerial(p,53,-7)
   line(trim,21,0,8,18)
   if(!f.tail){line(ice,5,26,16,26);line(ice,5,27,17,27);box('#ff2339',6,30,11,3)}
   if(!f.lights){box(steel,208,34,2,6);box(ice,203,34,3,4)}
   signal(p,150,32)
   if(!f.skirts) {
    line(hot,55,52,86,55,136,55,157,51);line(ink,54,54,85,57,136,57,157,53)
    line(sun,54,60,157,60)
   }
   if(!f.bumper){
    line(ink,2,40,19,40);line(hot,2,41,17,41)
    poly(ink,202,46,221,46,220,55,206,55)
    line(steel,206,48,221,48);line(steel,207,51,221,51)
    p.disc(steel,209,50,3);p.disc(p.lens,209,50,2)
    box(ink,198,59,25,2);box(sun,200,58,21)
   }
  }
 },
 // Calibra Turbo. Flush glazing, broad rear overhang and shallow headlamps.
 calibra:{
  top:[3,42,4,27,7,25,24,23,63,9,77,6,90,5,111,5,120,7,130,12,156,28,193,31,215,35,221,38,221,44],
  bottom:[222,48,219,56,214,58,29,59,4,55,1,51,1,45],
  wheels:[48,177],sill:28,spokes:5,
  quarter:[40,23,65,13,78,10,90,9,87,25,52,24],
  door:[93,25,96,9,110,9,122,12,147,27],
  screen:[120,8,130,13,157,28,153,28],
  head:[201,34,214,36,221,38,221,41,203,39],
  tail:[5,27,21,27,25,33,25,37,4,37],
  strip:[10,40,215,42],
  detail:p=>{
   const {box,line,ink,trim,steel,ice,sun,glint,f}=p
   line(ink,22,23,63,9,76,6)
   line(steel,35,20,62,11);line(glint,41,24,87,26)
   line(ink,90,9,87,25)
   line(trim,93,9,90,25);line(steel,118,10,148,26)
   if(!f.tail){box(trim,5,28,15,4);box(steel,5,30,15);box(ice,5,32,9);box('#f24946',6,34,17,2)}
   if(!f.lights){box(ice,203,36,5,2);line(ice,211,37,220,39)}
   p.disc(ink,31,33,4);p.disc(sun,31,33,3)
   signal(p,146,35)
   if(!f.bumper){
    line(trim,1,42,27,42);line(sun,2,44,27,44)
    line(ink,204,44,222,44)
    line(steel,206,45,222,45)
    box(trim,211,52,9,3);box(steel,213,52,7)
   }
   if(!f.skirts)line(glint,67,56,157,56)
  }
 },
 // Kadett E. Deep C-pillar vents, triangular rear glass and tall rear lamps.
 kadett:{
  top:[3,42,3,21,7,18,39,-5,47,-7,103,-7,114,-5,150,23,186,26,216,31,220,33,220,42],
  bottom:[222,43,222,59,205,60,19,60,3,58,1,54,1,44],
  wheels:[38,178],sill:24,spokes:12,
  quarter:[23,17,46,-2,51,-3,76,-3,76,21,28,18],
  door:[82,22,83,-3,102,-3,112,0,142,23],
  screen:[112,-4,117,-2,151,23,147,23],
  head:[205,31,220,33,220,40,205,39],
  tail:[4,21,12,20,15,25,15,39,4,39],
  strip:[8,41,216,42],
  detail:p=>{
   const {box,line,poly,ink,trim,steel,ice,hot,mid,sun,f,amber}=p
   if(!f.wing){
    poly(ink,0,15,14,15,19,19,1,19)
    line(hot,1,16,13,16);box(mid,3,17,11)
   }
   line(ink,9,16,39,-5);line(steel,13,15,35,-1)
   for(let i=0;i<4;i++)line(trim,17+3*i,16-2*i,17+3*i,20-2*i)
   if(!f.tail){box(amber,5,23,8,5);box(ice,5,29,8,3)}
   if(!f.lights){box(amber,206,32,4,7);box(ice,211,33,8,3)}
   signal(p,149,35)
   if(!f.bumper){
    for(const [x,w] of [[1,17],[202,21]]){
     box(ink,x,42,w,5);box(steel,x,43,w)
     box(trim,x,44,w,2);box(sun,x,47,w)
    }
    bumper(p,50,209)
   }
   if(!f.skirts){box(trim,57,56,102,4);box(sun,57,55,101)}
  }
 },
 // Manta B GT/E. Low fastback coupe, dual-slot nose grille and gloss black lower body strip.
 manta:{
  top:[4,42,4,26,8,23,29,21,59,6,69,4,98,3,111,4,121,8,151,25,186,27,214,31,220,34,221,42],
  bottom:[222,44,220,54,214,58,195,59,29,59,8,56,3,50,2,44],
  wheels:[47,178],sill:25,saloon:true,spokes:5,
  quarter:[46,21,65,8,74,6,94,6,92,22,53,22],
  door:[98,23,100,6,113,7,121,10,145,25],
  screen:[118,6,123,9,152,25,147,25],
  head:[206,32,219,33,220,39,207,38],
  tail:[4,26,15,26,17,34,4,35],
  strip:[10,41,214,42],
  detail:p=>{
   const {box,line,poly,ink,trim,steel,ice,hot,mid,sun,f,amber,lens}=p
   if(!f.wing){poly(ink,3,22,18,21,21,24,4,24);line(hot,4,22,17,22)}
   if(!f.tail){box(amber,5,28,8,2);box('#ee2c38',5,31,9,3)}
   if(!f.lights){box(lens,209,33,9,5);box(amber,205,34,4,4)}
   box(ink,196,29,14,2);box(trim,219,34,2,6)
   line(ice,31,21,59,7,70,5,110,5,120,9)
   signal(p,152,36)
   if(!f.decal){line(trim,24,44,190,45);line(sun,25,43,189,44)}
   if(!f.bumper){
    for(const [x,w] of [[2,20],[201,21]]){box(ink,x,42,w,5);box(trim,x+1,43,w-2,3);box(steel,x+1,42,w-2)}
    box(ink,204,54,17,4);box(mid,206,55,13)
   }
   if(!f.skirts){box(trim,65,55,91,4);box(ink,67,58,88)}
  }
 },
 // Lotus Omega, flared boxy saloon arches, rear deck wing and vented front bumper.
 omega:{
  top:[3,43,4,26,7,24,33,22,59,5,69,3,103,3,114,5,124,8,154,25,190,27,214,30,220,32,221,42],
  bottom:[222,45,221,57,215,60,30,60,8,57,3,52,2,44],
  wheels:[49,182],sill:25,saloon:true,spokes:5,
  quarter:[47,22,65,6,75,4,100,4,98,23,55,23],
  door:[104,24,106,5,117,6,125,9,147,25],
  screen:[122,5,128,8,155,25,150,25],
  head:[206,31,220,32,220,39,207,38],
  tail:[4,27,16,26,18,35,4,35],
  strip:[11,40,213,42],
  detail:p=>{
   const {box,line,poly,ink,trim,steel,ice,glint,hot,mid,amber,lens,f}=p
   if(!f.wing){poly(ink,3,23,6,18,22,18,24,23,4,23);poly(mid,5,21,7,19,20,19,22,22);line(hot,6,19,19,19)}
   if(!f.tail){box('#ef303c',5,28,10,4);box(amber,5,32,8,2)}
   if(!f.lights){box(lens,209,32,9,5);box(amber,205,33,4,4)}
   if(f.hood!==1){box(ink,165,24,12,2);box(ink,181,25,10,2)}
   line(ice,35,21,60,5,70,3,112,3);line(glint,54,23,147,25)
   signal(p,155,35)
   if(!f.bumper){
    box(ink,2,42,22,6);box(trim,3,43,20,4)
    box(ink,202,43,21,11);box(steel,204,45,17,2);box(mid,204,48,17,4);box(ink,199,57,24,3)
   }
   if(!f.skirts){box(trim,67,55,93,5);line(steel,68,55,157,55)}
  }
 },
}
