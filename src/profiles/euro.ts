import type { Detail, Shape } from './types'

// Scale is 222px bumper to bumper. The dimensions linked from cars.json set
// roof height and axle separation; glass and trim are drawn for each variant.
function indicator(p:Detail,x:number,y:number,clear=false){
 p.box(p.dark,x-1,y,6,2)
 p.box(clear?p.ice:p.amber,x,y,4,2)
 p.box(clear?'#abc7dc':'#ffe49e',x+2,y,2)
}
function aerial(p:Detail,x:number,y:number,dx:number){
 const height=Math.min(12,y+16)
 p.line(p.trim,x,y,x+dx,y-height)
 p.box(p.ink,x-1,y,4,2)
 p.box(p.steel,x-1,y,2)
}
function arch(p:Detail,x:number){
 if(p.f.fender||p.f.kit)return
 p.line(p.trim,x-21,55,x-21,47,x-18,40,x-13,36,x-6,33,x+6,33,x+13,36,x+18,40,x+21,47,x+21,55)
 p.line(p.steel,x-20,48,x-17,41,x-12,37,x-5,34,x+5,34,x+12,37,x+17,41,x+20,48)
}
function fog(p:Detail,x:number,y:number,w:number){
 if(p.f.bumper)return
 p.box(p.ink,x-1,y-1,w+2,6)
 p.box(p.steel,x,y,w,4)
 p.box(p.lens,x+1,y+1,w-2,2)
}
export const euro: Record<string,Shape> = {
 // Typ 19E. Narrow black bumpers and split front quarter-light on the early GTI.
 golf:{
   top:[3,41,4,25,7,17,18,-5,22,-8,47,-9,93,-9,106,-8,113,-5,145,22,187,25,216,28,219,30,219,40,222,41],
   bottom:[222,46,218,49,217,55,219,58,208,59,32,59,8,56,5,49,1,46,1,41],
   wheels:[39,177],sill:23,spokes:12,wheelFace:'cover',rimRadius:9,tyreRadius:16,
   quarter:[21,20,30,-2,34,-4,73,-5,70,20,27,20],
   door:[78,20,81,-5,103,-5,109,-2,137,21],
   screen:[111,-4,115,-2,145,22,141,22],
   head:[216,29,219,30,220,37,219,39,216,38],tail:[4,25,13,25,17,29,17,37,4,37],
   strip:[10,41,215,41],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,glint,lens,amber,rear,front,f}=p
    if(!f.wing){poly(ink,10,-7,22,-7,21,-4,14,-3);line(steel,11,-6,20,-6)}
    line(ink,18,-3,8,18,7,25)
    line(steel,20,-4,10,19)
    line(ink,27,-6,93,-7,108,-4)
    line(trim,20,20,30,-3,34,-5,74,-6,71,20)
    line(steel,24,17,31,0,35,-3)
    line(ink,118,6,117,22);line(steel,119,7,118,20)
    if(!f.mirrors){box(ink,125,17,9,5);box(steel,126,17,7)}
    // Squared filler flap, just ahead of the lamp and clear of the arch.
    line(p.wine,25,25,35,25,35,31,25,31,25,25);box(p.hot,25,32,11)
    line(p.wine,43,27,75,27);line(p.hot,44,28,75,28)
    line(p.wine,95,28,157,29);line(p.sun,96,29,157,30)
    box(ink,113,21,15,2)
    if(!f.tail){
     box(amber,5,26,8,4);box(amber,12,28,3,2);box('#ffdf77',6,27,6)
     box(trim,5,30,11);box('#a9091e',5,31,11,5);box('#fb2a2a',6,32,9)
     box(glint,5,33,3)
    }
    // The circular headlamp only peeks out beyond the squared-off wing.
    line(trim,213,28,215,31,215,37,213,40)
    if(!f.lights){box(trim,216,30,3,8);line(lens,218,30,219,32,219,36,218,38)}
    line(steel,210,28,213,30,214,36)
    line(p.wine,201,39,215,39)
    box('#e61736',220,30,1,2)
    indicator(p,150,34)
    if(!f.bumper){
     for(const [x,w] of [[0,20],[199,25]]){
      box(ink,x,41,w,6);box(steel,x+1,41,w-2);box(trim,x,43,w,3)
      box('#d12732',x,42,w)
     }
     box(amber,217,43,6,2)
     line(p.wine,202,48,217,48);line(p.hot,202,49,217,49)
     poly(trim,200,55,218,54,221,59,200,60)
     line(ink,202,56,220,54,221,59,201,60)
     box(steel,216,54,5)
    }
    arch(p,rear);arch(p,front)
    if(!f.skirts){box(trim,60,55,98,4);box(steel,61,55,96)}
   }
 },
 // 1H VR6, broad C-pillar and black plastic mouldings, half-smoked rear cluster.
 golf3:{
   top:[4,42,5,28,7,17,16,-3,21,-6,36,-7,78,-8,99,-7,110,-5,118,-1,148,22,187,26,206,29,216,32,220,35,221,41],
   bottom:[223,45,222,55,218,59,210,60,25,60,8,56,4,54,1,45],
   wheels:[39,176],sill:24,spokes:10,wheelFace:'basket',rimRadius:10,tyreRadius:16,
   quarter:[21,18,27,1,31,-2,51,-3,72,-3,69,21,26,21,22,20],
   door:[76,21,80,-3,96,-3,109,0,119,6,141,23],
   screen:[112,-2,117,0,148,22,143,23],
   head:[203,34,206,32,215,33,220,35,221,40,206,39,203,37],
   tail:[6,24,15,24,19,27,20,32,19,37,5,37],
   strip:[13,40,212,42],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,wine,ice,lens,amber,hot,mid,rear,front,f}=p
    if(!f.wing){poly(ink,12,-5,23,-6,19,-2,12,-2);box(steel,14,-5,8)}
    line(trim,18,-1,8,19,7,24)
    line(steel,20,18,26,1,30,-3,52,-4)
    line(p.low,18,22,28,23,67,23);line(hot,18,23,67,24)
    if(!f.tail){
     box(trim,6,25,10,6);box(steel,7,26,9);box('#714452',7,28,11,2)
     box(ink,6,30,13);box('#8f0f26',6,31,13,5);box('#d72f37',6,32,11)
    }
    if(!f.lights){
     box('#acbacb',205,35,13,3);line(ice,205,35,211,33,219,36)
     line(steel,210,34,210,38);box(ice,212,35,4,2)
    }
    line(wine,25,25,34,25,34,31,25,31,25,25);box(p.sun,25,32,10)
    if(!f.mirrors){box(mid,130,18,10,5);box(hot,130,18,7);box(ink,130,22,9)}
    indicator(p,149,34)
    arch(p,rear);arch(p,front)
    if(!f.bumper){
     box(trim,1,41,20,5);box(steel,2,41,19)
     box(ink,199,42,24,5);box(steel,200,42,21)
     box(amber,211,46,11,3);box(ice,217,46,4,2)
     box(ink,205,51,16,4);line(steel,212,52,221,52)
     line(ink,200,58,221,57,222,60,200,61)
    }
    if(!f.decal){box(ink,140,40,10,4);box(steel,141,41,8,2);box(ice,142,41,2);box(ice,145,41,3)}
    if(!f.skirts){box(trim,60,56,97,4);line(steel,63,56,156,56)}
    line(hot,18,24,42,24);line(mid,75,47,145,48)
    aerial(p,41,-7,-5)
   }
 },
 // 1J R32. Wide, almost vertical rear pillar, 18-inch multi-spokes, smooth
 // side strip, roof extension and low body-colour sill.
 golf4:{
   top:[4,43,4,25,5,15,10,1,14,-3,22,-5,50,-7,79,-7,96,-5,109,-1,119,4,149,23,183,26,203,29,214,33,220,37,221,42],
   bottom:[223,46,223,56,221,61,213,62,20,62,5,58,1,52,1,46],
   wheels:[41,175],sill:24,spokes:15,rimRadius:12,tyreRadius:17,
   quarter:[21,17,25,2,29,-1,43,-2,71,-2,70,21,28,21,23,20],
   door:[77,21,80,-2,94,-1,106,2,114,6,140,23],
   screen:[109,0,114,2,149,23,144,24],
   head:[203,33,211,33,218,36,221,41,207,40,203,38],
   tail:[5,23,15,23,19,26,21,32,21,37,4,37],
   strip:[],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,low,sun,mid,hot,f,lens}=p
    if(!f.wing){poly(ink,5,-4,17,-5,15,0,7,-1);line(hot,6,-3,15,-4);line(mid,7,-2,14,-2)}
    line(trim,14,0,7,16,6,22)
    line(ink,20,18,24,2,29,-2,48,-3,71,-3)
    line(steel,21,18,25,2,29,-1,48,-2)
    line(low,17,22,38,23,82,24,145,25)
    line(hot,17,23,38,24,82,25,145,26)
    line(p.wine,26,25,35,25,35,31,26,31,26,25);box(sun,26,32,10)
    if(!f.mirrors){box(mid,128,18,10,4);box(hot,128,18,6)}
    if(!f.tail){
     box('#b90922',5,24,11,3);box('#ff504a',5,24,9);box(trim,5,27,14,4)
     box('#76616d',5,28,13,2);box(ink,5,30,15)
     box('#b91125',5,31,15,5);box('#eb2731',6,32,12)
    }
    if(!f.lights){
     p.disc(steel,209,36,3);p.disc(lens,209,36,2)
     p.disc(steel,216,38,2);p.disc(ice,216,38,1);box(ice,204,35,2,3)
    }
    line(low,59,43,155,44,154,47,59,46);line(sun,60,43,153,44)
    indicator(p,150,32,true)
    if(!f.skirts){poly(mid,60,57,150,56,156,53,156,61,60,61);line(hot,60,57,146,57,156,54)}
    if(!f.bumper){
     line(ink,1,40,20,41);line(ink,199,43,221,43)
     poly(ink,202,47,218,47,216,56,206,56,203,53)
     for(const y of [49,52,55])for(let x=206;x<216;x+=3)box(trim,x+(y%2),y,2)
     line(sun,205,57,216,57,218,55);box(ink,221,48,2,8)
     box(ink,6,53,11,4);box(steel,6,56,11)
     box(ink,203,61,21,2);box(hot,207,59,14)
    }
    aerial(p,47,-7,-6)
   }
 },
 // Ibiza 6K2. Angular rear quarter and black corner strips of the facelift.
 ibiza:{
   top:[3,41,5,27,8,14,18,-5,23,-8,36,-10,62,-11,84,-10,98,-8,111,-3,149,23,188,26,207,29,216,32,220,36,221,42],
   bottom:[223,46,222,54,220,59,201,60,40,60,9,57,4,54,2,49],
   wheels:[35,175],sill:24,spokes:5,
   quarter:[17,17,29,-5,42,-6,76,-6,74,22,21,20,17,18],
   door:[80,22,83,-6,94,-5,107,0,116,6,140,24],
   screen:[104,-5,111,-2,150,23,144,23],
   head:[200,31,213,32,220,35,221,41,207,40,203,37],
   tail:[5,21,18,21,22,23,21,32,17,35,4,35],
   strip:[],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,hot,lens,low,sun,amber,ice,f}=p
    if(!f.wing){poly(ink,10,-6,23,-8,19,-3,11,-3);line(hot,11,-5,21,-7)}
    line(ink,18,-3,7,17,6,20)
    if(!f.tail){line(ink,9,22,9,34);box(amber,5,25,3,3);box(ice,5,29,3,2)}
    if(!f.lights){box(steel,205,33,2,5);box(lens,208,34,7,2)}
    indicator(p,148,33,true)
    if(!f.decal){
      line(sun,56,36,146,37);line(low,57,39,145,40)
      poly(low,57,48,75,45,152,45,148,49);line(sun,58,50,148,49)
    }
    if(!f.bumper){
      box(ink,3,40,14,5);box(steel,4,40,12);box(trim,200,41,22,5);box(steel,202,41,19)
      box(ink,213,50,10,6);fog(p,207,50,7);line(ink,196,59,222,59)
    }
    aerial(p,47,-10,-6)
   }
 },
 // León 1M Cupra R. Five doors, rear handle in the high shoulder line.
 leon:{
   top:[4,43,4,29,6,23,19,14,33,-1,40,-4,58,-6,88,-6,104,-4,115,0,151,23,193,27,209,30,218,34,221,39,222,44],
   bottom:[223,55,224,61,205,62,31,62,4,58,1,52,1,45],
   wheels:[41,174],sill:25,spokes:9,saloon:true,
   quarter:[27,17,43,1,54,-1,71,-2,95,-2,93,22,63,21,38,19],
   door:[99,22,101,-1,112,3,142,24],
   screen:[111,-1,116,2,151,23,145,24],
   head:[200,32,210,31,216,33,221,38,220,40,207,39],
   tail:[6,24,18,23,25,25,23,32,15,35,4,35],
   strip:[],
   detail:p=>{
    const {line,box,poly,ink,trim,hot,steel,lens,sun,low,glint,ice,mid,f}=p
    if(!f.wing){poly(ink,21,-1,36,-3,34,1,26,2);line(hot,22,0,33,-2)}
    line(steel,30,3,16,16,7,22)
    line(ink,42,20,52,0);line(trim,43,20,53,0)
    if(!f.tail){line(ice,6,29,20,28);line('#d42130',6,32,20,30)}
    if(!f.lights){p.disc(steel,207,35,2);p.disc(lens,207,35,1);box(ice,216,35,2,3)}
    if(!f.decal){
      line(low,63,43,154,44,153,47,62,46);line(sun,64,43,153,44)
      box('#d73138',143,38,8,4);box(ice,144,39,5);box(glint,146,40,4)
    }
    if(!f.skirts){poly(mid,60,56,145,55,153,52,155,60,61,60);line(hot,61,56,144,55,153,53)}
    if(!f.bumper){
      box(trim,208,47,15,8)
      for(let x=209;x<221;x+=3)box(steel,x,48,1,6)
      p.disc(lens,213,51,2);line(ink,196,60,223,60,224,62,201,62)
    }
    indicator(p,152,33,true);aerial(p,63,-6,-8)
   }
 },
 // Supercinq Phase 2, upright corner lamps, canted rear arch intakes and
 // straight skirt panels.
 r5:{
   top:[3,42,3,22,6,9,13,-11,17,-13,28,-14,99,-14,106,-13,111,-10,146,19,202,25,217,27,220,30,220,39,222,40],
   bottom:[223,58,219,61,198,62,20,62,3,58,1,55,1,42],
   wheels:[31,180],sill:23,spokes:5,
   quarter:[14,21,23,-8,28,-9,73,-9,72,21],
   door:[79,21,79,-9,103,-9,139,21],
   screen:[106,-12,111,-9,147,19,142,20],
   head:[200,26,219,28,220,38,202,38],
   tail:[7,4,12,4,7,23,3,23],
   strip:[],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,lens,sun,low,mid,wine,hot,f,amber}=p
    if(!f.wing){poly(ink,7,-13,19,-13,14,-9,8,-9);box(hot,9,-12,9)}
    line(trim,15,-9,7,21);line(steel,19,-11,10,19)
    if(!f.tail){line(amber,8,7,6,13);line('#fff2c2',6,15,6,18);line('#ff2747',4,19,4,24)}
    box(ink,57,23,7,4);box(trim,58,24,5,2)
    if(!f.lights){line(steel,205,27,206,38);box(lens,206,29,12,2)}
    for(const x of [31,180])if(!f.fender&&!f.kit){
      line(wine,x-23,56,x-22,38,x-18,33,x+16,33,x+22,38,x+24,57)
      line(hot,x-22,56,x-21,38,x-17,34,x+15,34,x+21,39,x+23,57)
    }
    if(!f.decal){
      box(mid,54,39,102,13);box(ink,54,39,102);box(hot,54,40,102)
      poly(wine,55,42,67,43,61,55,56,55)
      for(let x=58;x<=64;x+=3)line(ink,x,44,x-2,52)
      line(low,64,53,156,53);line(sun,64,55,156,55)
    }
    if(!f.bumper){
      box(ink,201,39,22,5);box(amber,202,40,19,3)
      fog(p,207,49,11);line(ink,204,58,222,58);box(trim,2,40,8,4)
    }
    if(!f.skirts){box(hot,53,57,105);box(ink,53,61,105)}
   }
 },
 clio:{
   top:[3,41,4,26,9,9,17,-7,22,-9,41,-11,86,-11,101,-9,107,-7,116,0,144,22,163,24,170,22,183,24,189,27,211,30,219,33,220,39,222,43],
   bottom:[222,55,218,59,199,60,21,60,7,58,2,53,1,44],
   wheels:[33,181],sill:24,spokes:8,
   quarter:[17,18,24,-3,27,-5,51,-7,77,-6,77,22,24,21,18,20],
   door:[84,22,85,-6,96,-6,103,-4,110,1,137,23],
   screen:[106,-6,111,-3,144,22,140,22],
   head:[203,30,216,32,220,34,220,40,204,38],
   tail:[5,23,17,23,20,25,18,34,4,35],
   strip:[13,40,213,42],
   detail:p=>{
    const {box,line,poly,ink,steel,wine,hot,ice,f}=p
    if(!f.wing){poly(ink,10,-8,21,-9,18,-5,11,-4);line(steel,11,-7,18,-7)}
    line(ink,17,-4,7,21)
    if(!f.tail){box(ink,5,26,13,3);box('#ff383e',5,30,11,2)}
    if(!f.hood){line(hot,163,24,171,23,183,25);line(ink,164,26,179,26)}
    for(const x of [33,181]){
     line(wine,x-21,45,x-19,36,x-11,32,x+11,32,x+21,38)
     line(hot,x-20,45,x-18,37,x-11,33,x+11,33,x+20,39)
    }
    if(!f.decal){
      line('#ffd856',52,30,54,34,56,31,57,33,60,30)
      box('#ffd856',61,32,8);box('#fdf4cb',63,31,4)
    }
    indicator(p,155,33)
    if(!f.bumper){
     box(ink,205,42,18,4);box(steel,206,42,14);box(ice,217,44,5)
     fog(p,211,51,9);box(ink,202,58,18,2);box(ink,2,40,13,4)
    }
   }
 },
 // 106 phase 1 with high rear quarter glass, white wheels, red/yellow/blue
 // rally flash. The stripe follows the launch car's fender-to-fender crease.
 '106':{
   top:[3,40,5,22,21,-8,27,-13,44,-15,87,-15,99,-14,107,-11,116,-4,151,21,185,24,209,28,217,31,221,35,221,42],
   bottom:[223,46,222,54,220,58,205,60,20,60,7,57,3,53,1,43],
   wheels:[32,181],sill:21,spokes:12,
   quarter:[19,16,30,-6,35,-9,47,-10,75,-10,75,18,29,18,21,17],
   door:[81,18,82,-10,96,-10,104,-7,143,20],
   screen:[102,-12,110,-8,151,21,147,21],
   head:[203,29,215,31,221,35,221,40,204,39],
   tail:[5,23,14,23,17,26,16,36,4,36],
   strip:[],
   detail:p=>{
     const {box,line,ink,trim,steel,hot,sun,low,mid,amber,f}=p
     line(trim,24,-8,8,21);line(steel,26,-9,10,20)
     if(!f.tail){box(ink,6,25,9,3);box('#fc3443',6,30,9,4)}
     if(!f.lights)box(amber,205,32,4,5)
     if(!f.decal){
       box(ink,54,41,105);box(hot,54,42,105)
       line('#2773cd',53,46,66,42,74,42)
       line('#ffce26',53,47,66,43,75,43)
       line('#eb2427',53,48,66,44,79,44)
       box('#e42b24',5,43,8)
       box(ink,69,32,7,2);box('#cc202f',77,32,4,2)
     }
     if(!f.bumper){box(trim,201,41,22,2);box(ink,211,48,11,6);box(steel,213,50,8);box(trim,3,39,9,2)}
     line(low,52,55,160,55);line(sun,52,56,159,56)
     line(mid,204,38,205,33,210,29)
     indicator(p,151,31)
   }
 },
 '205':{
   top:[3,42,4,23,9,14,21,-8,25,-10,37,-11,87,-11,101,-10,109,-8,117,-2,144,21,194,25,213,28,219,30,220,33,220,39,223,41],
   bottom:[223,55,219,59,202,60,27,60,7,57,2,53,1,43],
   wheels:[35,180],sill:24,spokes:8,
   quarter:[25,21,34,-5,43,-7,76,-7,75,22],
   door:[81,22,82,-7,101,-6,108,-3,137,22],
   screen:[108,-8,113,-5,144,21,140,21],
   head:[201,29,219,31,220,38,201,38],
   tail:[4,24,15,24,17,26,16,36,4,36],
   strip:[6,40,218,40],
   detail:p=>{
    const {box,line,poly,ink,steel,ice,amber,f,front,rear}=p
    if(!f.wing){poly(ink,13,-10,25,-10,21,-6,14,-6);box(steel,14,-9,8)}
    line(ink,20,-5,6,22)
    // Double GTI / 1.9 applique on the C-pillar.
    for(const [x,y] of [[22,4],[19,10]]){
      box(ink,x-1,y-1,8,5);box(steel,x,y,6,3);box('#ff3833',x+1,y+1,4)
    }
    if(!f.tail){box(amber,5,25,10,3);box('#ff302c',5,30,9,4)}
    if(!f.lights){box(ink,205,30,1,8);box(amber,202,30,3,7);box(ice,208,32,8,3)}
    arch(p,front);arch(p,rear)
    if(!f.decal){box(ink,55,39,105,6);box(steel,55,40,105);box('#f62830',55,42,105,2)}
    if(!f.bumper){
      for(const [x,w] of [[0,16],[200,24]]){box(ink,x,39,w,7);box(steel,x,39,w);box('#ed3032',x,42,w,2)}
      fog(p,210,50,10);box(ink,207,58,13,2)
    }
    indicator(p,154,33);aerial(p,91,-11,-5)
   }
 },
 // Cosworth two-piece wing, paired bonnet extractors, flared arches.
 escort:{
   top:[3,43,4,28,7,24,17,22,40,2,47,-2,62,-4,89,-5,106,-4,116,-1,125,4,151,23,186,26,212,31,218,34,220,40,223,43],
   bottom:[222,51,224,61,209,62,29,62,4,58,1,50,1,45],
   wheels:[40,175],sill:24,spokes:5,
   quarter:[26,20,45,5,52,2,65,0,86,0,83,22,32,21],
   door:[90,22,92,0,104,0,115,3,124,9,144,23],
   screen:[115,0,122,3,152,23,147,24],
   head:[202,31,212,32,219,35,220,39,204,38],
   tail:[4,26,19,25,21,27,20,35,4,35],
   strip:[],
   detail:p=>{
     const {box,line,poly,ink,steel,wine,hot,low,mid,sun,amber,ice,f}=p
     if(!f.wing){
       poly(ink,13,22,9,6,13,7,21,20,33,10,35,13,23,25)
       poly(mid,14,21,11,9,13,10,20,21,29,15,22,23)
       line(hot,15,21,12,10)
       poly(ink,-2,3,30,2,41,3,33,8,6,8,0,6)
       poly(mid,0,4,30,3,38,4,32,7,6,7)
       line(hot,0,4,30,3,37,4);box(low,5,6,28)
       poly(ink,0,19,21,19,22,23,2,23);box(mid,1,20,19,2);box(hot,2,20,17)
     }
     if(!f.hood)for(let x=166;x<182;x+=4)line(ink,x,26,x+2,29)
     line(wine,18,23,36,25,41,29);line(sun,20,24,35,26)
     if(!f.decal){box(ink,143,34,14,3);for(let x=145;x<155;x+=4)box(steel,x,34,1,3)}
     indicator(p,150,39)
     if(!f.skirts){line(sun,60,56,149,55,155,50);line(low,63,59,150,58,153,56)}
     if(!f.tail){box(ice,5,31,13);box('#e92337',5,27,12,2)}
     if(!f.bumper){
       box(ink,198,42,25,6);box(amber,204,43,8,4);box(ice,213,43,8,4)
       box(p.trim,206,54,17,5);box(steel,209,55,12)
       box(ink,202,60,23,3);box(hot,205,59,17)
     }
     aerial(p,101,-4,-10)
   }
 },
 // 8L S3, shortened overhangs, small roof spoiler, aluminium wing mirrors.
 s3:{
   top:[3,42,4,27,6,22,18,4,24,-2,31,-4,45,-5,71,-6,94,-5,105,-3,115,1,147,23,186,26,204,30,215,34,220,38,220,43],
   bottom:[222,46,222,55,218,59,201,60,25,60,5,57,1,51,1,44],
   wheels:[40,174],sill:24,spokes:6,
   quarter:[21,17,31,3,36,1,57,-1,83,-1,81,22,37,21,24,19],
   door:[87,22,89,-1,99,0,109,3,121,10,140,24],
   screen:[106,-2,115,2,148,23,144,24],
   head:[203,32,214,34,220,37,220,41,207,40,204,38],
   tail:[6,22,16,23,21,26,20,34,16,36,4,36],
   strip:[],
   detail:p=>{
    const {box,line,poly,disc,hot,ink,low,sun,wine,glint,lens,ice,steel,trim,mid,f}=p
    if(!f.wing){
     poly(ink,14,-3,27,-4,24,0,16,0)
     line(hot,15,-2,25,-3);line(mid,17,-1,24,-1)
    }
    line(ink,22,1,8,21)
    if(!f.tail){box(ice,5,28,12,2);box('#ff2f3c',5,32,12,2)}
    if(!f.lights){disc(steel,209,36,2);disc(lens,209,36,1);box(ice,215,36,2,3)}
    if(!f.mirrors){box(steel,129,20,10,4);box(glint,130,20,8,2);box(ice,132,20,5)}
    if(!f.decal){
     line(wine,61,44,154,45,152,47,62,46);line(sun,62,44,152,45)
     box('#b7182b',141,37,6,3);box(ice,144,37,3)
    }
    indicator(p,150,33,true)
    if(!f.bumper){
     box(ink,205,49,17,8);line(steel,205,49,221,49);disc(steel,212,53,3);disc(lens,212,53,2)
     line(trim,203,43,221,44);line(low,202,47,221,47)
     box(trim,3,55,17,3);box(glint,2,54,10)
    }
    if(!f.skirts){box(trim,60,56,94,4);box(steel,61,56,92)}
    aerial(p,53,-5,-8)
   }
 },
 // B5 Avant, separate luggage bay glass, polished roof rails and oversized
 // pressed arches. This car is the longest of the group at 4.525 m.
 rs4:{
   top:[4,40,4,25,8,19,21,5,26,3,54,2,105,2,117,3,127,7,154,25,191,28,211,31,217,33,220,37,221,43],
   bottom:[223,46,222,57,220,61,44,61,10,58,4,55,1,45],
   wheels:[50,178],sill:26,spokes:9,saloon:true,
   quarter:[18,22,30,7,56,6,104,6,103,24,52,24],
   door:[109,24,110,6,118,7,125,10,146,25],
   screen:[124,7,130,10,155,25,150,25],
   head:[204,32,215,33,220,36,221,40,205,39],
   tail:[5,23,14,24,16,27,16,37,4,37],
   strip:[],
   detail:p=>{
    const {box,line,poly,disc,hot,ink,trim,low,mid,sun,wine,glint,lens,ice,steel,f}=p
    // Roof rack with front and rear feet clear of the glass.
    poly(ink,30,2,33,-2,96,-2,109,2,100,2,95,0,37,0,35,2)
    line(steel,32,1,34,-1,95,-1,104,1)
    line(glint,34,-2,94,-2)
    line(steel,60,0,61,2);aerial(p,25,4,-7)
    line(ice,17,22,29,6,54,5,113,5,124,8,147,25)
    line(ice,18,23,67,25,103,25,144,26)
    poly(trim,48,23,58,6,62,6,53,23)
    line(steel,51,23,60,7)
    if(!f.wing){line(ink,16,5,24,3,28,4);line(hot,17,5,24,4)}
    if(!f.tail){box(p.amber,5,31,10,2);box('#f23939',6,25,8,3)}
    if(!f.lights){disc(steel,211,36,2);disc(lens,211,36,1);box(ice,206,34,3,3)}
    if(!f.mirrors){box(steel,136,21,10,4);box(glint,137,21,8,2);box(ice,139,21,5)}
    if(!f.decal){
     line(wine,71,40,158,41,156,44,70,43);line(sun,72,41,157,42)
     box('#e52038',146,38,6,3);box(ice,148,38,4)
    }
    if(!f.fender&&!f.kit)for(const x of [50,178]){
     line(low,x-24,50,x-20,39,x-11,34,x+13,34,x+23,42)
     line(hot,x-22,49,x-19,40,x-11,35,x+13,35,x+21,42)
    }
    indicator(p,154,34,true)
    if(!f.skirts){box(mid,70,56,88,5);line(hot,70,57,154,57,159,54)}
    if(!f.bumper){
     box(ink,205,47,17,10);box(steel,206,49,16);box(steel,206,54,16)
     disc(ice,211,52,2);disc(lens,211,52,1)
     line(ink,1,41,30,42);line(sun,3,42,30,43);line(ink,201,43,222,44)
    }
   }
 },
 // W201 2.5–16, high trunk and low integrated spoiler, straked lights,
 // flush side cladding and upright chrome grille.
 '190e':{
   top:[3,43,3,24,6,22,31,21,57,4,65,2,81,1,115,1,123,3,129,7,151,25,176,26,215,29,220,30,220,40,222,43],
   bottom:[222,55,220,59,203,60,25,60,8,58,2,55,1,44],
   wheels:[46,179],sill:26,spokes:15,saloon:true,
   quarter:[43,22,65,6,74,5,100,5,98,24,55,23],
   door:[105,24,106,5,118,6,124,9,142,25],
   screen:[124,5,128,7,152,25,147,25],
   head:[203,30,220,31,220,40,203,39],
   tail:[4,27,17,27,20,35,18,38,4,38],
   strip:[],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,low,mid,sun,hot,wine,f,amber,lens}=p
    if(!f.wing){
      poly(ink,3,23,5,18,2,18,1,15,28,15,30,18,26,20,25,17,10,17,10,22)
      line(hot,2,16,27,16);line(mid,6,18,7,22)
    }
    line(ice,32,20,57,4,67,2,115,2,123,4)
    line(ice,42,22,65,5,97,4);line(glint,43,23,98,25)
    line(steel,61,23,70,6);line(glint,105,25,143,26)
    line(ice,155,26,214,29)
    if(!f.hood){box(steel,215,26,1,4);p.disc(ice,215,25,2);p.disc(steel,215,25,1)}
    if(!f.lights){box(amber,204,31,5,7);box(ice,209,32,9,3);box(lens,209,36,9,2)}
    box(steel,219,30,2,11);box(ice,220,30,1,10)
    if(!f.tail)for(let y=28;y<37;y+=2)box(y===28?amber:y===32?ice:'#ef3432',4,y,13)
    if(!f.decal){
      box(mid,65,41,94,12);box(hot,66,41,92);box(low,65,51,94)
      box(wine,101,41,1,12);box(sun,102,42,1,9)
      line(wine,23,40,68,40,157,41,212,41)
    }
    if(!f.skirts){box(steel,66,54,94,4);box(trim,66,58,93);box(glint,68,54,90)}
    if(!f.bumper){
      for(const [x,w] of [[1,24],[200,23]]){
       box(ink,x,41,w,6);box(glint,x,41,w);box(steel,x+1,42,w-2);box(trim,x,44,w,2)
      }
      fog(p,208,51,11);box(ink,203,58,17,2)
    }
   }
 },
 // Typ 53i Corrado VR6. Wedge coupe profile, twin rectangular lights and raised wing sill.
 corrado:{
   top:[3,42,4,26,7,23,31,20,55,5,65,2,99,2,110,4,121,7,149,24,186,26,214,30,220,32,220,41],
   bottom:[222,44,221,55,215,59,198,59,29,59,8,56,3,51,2,44],
   wheels:[45,177],sill:24,spokes:6,
   quarter:[41,19,61,7,71,5,88,5,86,21,49,21],
   door:[93,22,95,5,109,6,119,9,144,24],
   screen:[116,5,122,8,150,24,145,24],
   head:[206,31,220,32,220,39,207,38],tail:[4,24,15,24,16,32,4,33],strip:[9,41,214,42],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,hot,sun,amber,lens,f}=p
    if(!f.wing){poly(ink,3,22,19,21,21,24,4,24);line(hot,4,22,17,22)}
    if(!f.tail){box(amber,5,25,8,2);box('#ee2d39',5,28,10,4)}
    if(!f.lights){box(lens,209,32,9,5);box(amber,205,33,4,4)}
    line(ice,33,19,56,6,66,3,108,3);arch(p,45);arch(p,177)
    indicator(p,152,35)
    if(!f.bumper){
     box(ink,2,42,20,5);box(trim,3,43,18,3)
     box(ink,200,44,22,9);box(steel,202,46,18,3);fog(p,207,51,10)
    }
    if(!f.skirts){box(trim,63,55,93,4);line(sun,64,55,153,55)}
   }
 },
 // Type 86C Polo G40 coupe/breadvan profile with box grille and red stripe.
 polo:{
   top:[4,42,4,26,7,20,25,1,33,-4,74,-5,95,-5,106,-2,139,23,181,25,213,29,219,31,220,41],
   bottom:[222,44,218,55,212,58,28,58,9,55,3,50,2,43],
   wheels:[41,175],sill:23,spokes:8,
   quarter:[22,19,35,-1,44,-2,77,-2,75,20,26,20],
   door:[82,20,84,-2,98,-2,106,1,134,22],
   screen:[103,-2,109,0,140,23,136,23],
   head:[206,30,219,31,220,38,207,38],tail:[4,25,15,25,16,35,4,35],strip:[8,41,214,42],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,amber,lens,f}=p
    if(!f.wing){poly(ink,23,-4,35,-5,34,-1,25,-1);line(glint,24,-3,33,-4)}
    if(!f.tail){box(amber,5,26,9,3);box('#ef2c38',5,30,9,4)}
    if(!f.lights){box(lens,209,32,9,5);box(amber,205,33,4,4)}
    box('#e22436',203,40,17,2);arch(p,41);arch(p,175);indicator(p,148,34)
    if(!f.bumper){
     box(ink,2,41,19,6);box(trim,3,42,17,4)
     box(ink,202,42,20,8);box(trim,203,43,18,5);box(steel,205,51,14,3)
    }
    if(!f.skirts){box(trim,59,54,96,4)}
   }
 },
 // Type 85 Ur-Quattro 20V. Wide boxy blister arches, slanted fastback glass and rear spoiler.
 quattro:{
   top:[4,42,4,25,7,22,30,21,60,4,70,1,103,1,115,3,124,7,153,25,190,27,214,29,220,31,221,42],
   bottom:[222,44,221,55,214,59,198,60,30,60,8,57,3,52,2,45],
   wheels:[47,178],sill:25,spokes:8,
   quarter:[41,21,63,5,73,4,94,4,91,22,48,22],
   door:[97,23,100,4,113,5,121,8,147,25],
   screen:[118,4,124,7,154,25,149,25],
   head:[206,30,220,31,220,39,207,38],tail:[4,25,16,25,16,35,4,35],strip:[9,41,214,42],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,hot,low,mid,amber,lens,f}=p
    if(!f.wing){poly(ink,3,23,6,18,22,18,25,22,4,23);poly(mid,5,21,7,19,21,19,23,21);line(hot,6,19,20,19)}
    if(!f.tail){box('#df2532',5,26,10,5);box(amber,5,32,8,2)}
    if(!f.lights){box(lens,208,32,10,5);box(amber,204,33,4,4)}
    if(!f.fender&&!f.kit)for(const x of [47,178]){
     line(low,x-24,49,x-21,37,x-11,32,x+13,32,x+23,41)
     line(hot,x-22,48,x-19,38,x-11,33,x+13,33,x+21,41)
    }
    box(ink,219,31,2,9);line(ice,33,20,61,5,70,2,103,2);indicator(p,152,35)
    if(!f.bumper){
     box(ink,2,41,22,6);box(trim,3,42,19,4)
     box(ink,201,43,22,9);box(steel,203,45,18,2);fog(p,207,50,11)
    }
    if(!f.skirts){box(trim,65,55,91,4);line(steel,66,55,155,55)}
   }
 },
 // Type 8N Audi TT Coupe. Rounded roof arc, deep waist crease and billet fuel cap.
 tt:{
   top:[5,42,5,28,11,24,29,21,54,5,73,0,101,-1,118,2,129,8,154,24,187,26,211,30,219,35,221,42],
   bottom:[222,45,220,55,214,59,29,59,10,56,4,51,3,45],
   wheels:[47,176],sill:25,spokes:6,
   quarter:[41,21,59,8,72,4,87,3,85,22,49,22],
   door:[92,22,95,3,113,4,124,8,148,24],
   screen:[119,3,127,7,155,24,150,24],
   head:[200,32,213,32,219,36,220,40,205,39],tail:[5,25,15,24,17,32,14,35,5,35],strip:[],
   detail:p=>{
    const {box,line,poly,disc,ink,trim,steel,ice,glint,hot,lens,f}=p
    if(!f.wing){poly(ink,4,22,19,21,21,24,5,24);line(glint,6,22,18,22)}
    if(!f.tail){box('#ef2c38',6,26,9,5);box(p.amber,6,32,7,2)}
    if(!f.lights){disc(steel,208,36,3);disc(lens,208,36,2);box(ice,213,35,4,3)}
    disc(steel,41,29,3);disc(glint,41,29,2)
    if(!f.mirrors){box(steel,130,20,9,4);box(glint,131,20,7,2)}
    line(ice,41,21,68,4,101,1,118,4);line(hot,27,25,187,27)
    indicator(p,151,34,true)
    if(!f.bumper){
     box(ink,3,43,20,5);box(trim,4,44,18,3)
     box(ink,202,45,20,10);box(steel,204,47,16,4);box(ink,196,57,26,3)
    }
    if(!f.skirts){box(trim,65,56,90,3);line(steel,66,56,153,56)}
   }
 },
 // 6K Cordoba SX 2.0 16V. Boxy notch-boot 2-door coupe with boot lip spoiler.
 cordoba:{
   top:[4,42,4,25,7,22,31,21,54,4,65,1,98,1,110,3,120,7,149,24,185,26,214,30,219,33,221,42],
   bottom:[222,44,220,55,213,59,30,59,9,56,3,50,2,44],
   wheels:[45,176],sill:24,saloon:true,spokes:5,
   quarter:[46,21,62,6,72,4,93,4,91,22,52,22],
   door:[97,22,99,4,112,5,121,8,144,24],
   screen:[118,4,124,7,150,24,145,24],
   head:[206,31,219,32,220,39,207,38],tail:[4,26,15,25,17,34,4,34],strip:[9,41,214,42],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,hot,amber,lens,f}=p
    if(!f.wing){poly(ink,4,21,18,20,21,23,5,23);line(hot,5,21,17,21)}
    if(!f.tail){box('#eb2838',5,27,10,4);box(amber,5,32,8,2)}
    if(!f.lights){box(lens,209,33,9,4);box(amber,205,34,4,3)}
    line(ice,33,20,55,5,66,2,109,2);indicator(p,151,35)
    if(!f.bumper){
     box(ink,2,42,20,5);box(trim,3,43,18,3)
     box(ink,202,43,20,8);box(steel,204,45,16,2);fog(p,207,51,10)
    }
    if(!f.skirts){box(trim,63,55,92,4);line(hot,64,55,153,55)}
   }
 },
 // Mk1 Sierra RS Cosworth, signature twin-pillar whale-tail spoiler and bonnet louvres.
 sierra:{
   top:[4,42,4,26,8,23,27,21,59,4,70,2,103,2,115,4,125,8,154,25,188,27,214,31,220,34,221,42],
   bottom:[222,45,221,56,214,59,28,59,8,56,3,51,2,44],
   wheels:[47,178],sill:25,spokes:8,
   quarter:[33,21,59,6,70,5,94,5,92,23,41,22],
   door:[98,23,100,5,113,6,121,9,147,25],
   screen:[118,5,124,8,155,25,150,25],
   head:[206,31,220,32,220,39,207,38],tail:[4,26,15,25,16,35,4,35],strip:[9,41,214,42],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,hot,mid,sun,amber,lens,f}=p
    if(!f.wing){
     poly(ink,1,11,22,11,26,22,19,22,16,14,5,14,7,23,1,23)
     poly(mid,2,12,21,12,24,21,19,21,16,13,3,13);line(hot,2,12,20,12)
    }
    if(!f.tail){box(amber,5,27,8,2);box('#ee2d39',5,30,9,4)}
    if(!f.lights){box(lens,209,33,9,4);box(amber,205,34,4,4)}
    if(f.hood!==1){box(ink,165,24,14,2);line(steel,166,24,178,24)}
    line(ice,30,21,60,5,70,3,113,3);arch(p,47);arch(p,178);indicator(p,152,35)
    if(!f.bumper){
     box(ink,2,42,21,6);box(trim,3,43,19,4)
     box(ink,200,44,22,11);box(steel,202,46,18,2);fog(p,206,50,12);box(ink,196,57,26,3)
    }
    if(!f.skirts){box(mid,65,55,91,4);line(sun,66,55,154,55)}
   }
 },
 // Mk3 Fiesta XR2i 16V, compact hatch with four bumper driving lamps and blue/red trim stripe.
 fiesta:{
   top:[4,42,4,26,7,21,21,1,28,-5,65,-6,92,-5,103,-2,139,23,182,25,213,29,219,32,220,41],
   bottom:[222,44,218,55,212,58,28,58,9,55,3,50,2,44],
   wheels:[40,174],sill:23,spokes:6,
   quarter:[20,18,32,-1,41,-2,75,-2,73,20,25,20],
   door:[80,20,82,-2,96,-2,105,1,134,22],
   screen:[101,-2,107,0,140,23,136,23],
   head:[206,31,219,32,220,38,207,38],tail:[4,25,15,25,16,35,4,35],strip:[8,40,214,41],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,amber,lens,f}=p
    if(!f.wing){poly(ink,18,-4,29,-5,28,-1,20,-1);line(glint,19,-3,27,-4)}
    if(!f.tail){box(amber,5,26,8,3);box('#ef2c38',5,30,9,4)}
    if(!f.lights){box(lens,209,32,9,5);box(amber,205,33,4,4)}
    box('#3076e2',10,41,196,2);arch(p,40);arch(p,174);indicator(p,148,34)
    if(!f.bumper){
     box(ink,2,42,19,6);box(trim,3,43,17,4)
     box(ink,202,43,20,10);fog(p,205,46,6);fog(p,213,46,6)
    }
    if(!f.skirts){box(trim,59,54,96,4)}
   }
 },
 // Peugeot 306 GTI-6, sloped hatch, body-colour bump strip and Cyclones 5-spoke alloys.
 '306':{
   top:[4,42,4,26,7,20,25,-1,34,-4,72,-5,97,-4,109,0,143,23,183,26,214,30,219,33,220,42],
   bottom:[222,44,218,55,213,59,28,59,9,56,3,50,2,44],
   wheels:[42,175],sill:23,spokes:5,
   quarter:[22,19,35,-1,44,-2,80,-2,78,20,27,20],
   door:[85,21,87,-1,101,-1,111,2,138,23],
   screen:[107,-1,113,1,144,23,140,23],
   head:[204,31,219,32,220,39,206,38],tail:[4,26,15,25,17,34,4,34],strip:[9,41,214,42],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,amber,lens,f}=p
    if(!f.wing){poly(ink,23,-3,35,-4,34,0,25,0);line(glint,24,-2,33,-3)}
    if(!f.tail){box('#ef2c38',5,27,9,4);box(amber,5,32,8,2)}
    if(!f.lights){box(lens,208,32,10,5);box(amber,204,33,4,4)}
    line(ice,33,-2,96,-2,108,1);indicator(p,149,34)
    if(!f.bumper){
     box(ink,2,42,20,6);box(trim,3,43,18,3)
     box(ink,202,43,20,10);box(steel,204,45,16,2);fog(p,207,50,10)
    }
    if(!f.skirts){box(trim,61,55,95,4);line(steel,62,55,154,55)}
   }
 },
 // Megane Coupe F7R, cropped notch tail and twin front grille vents.
 megane:{
   top:[4,42,4,26,8,22,30,20,56,4,66,2,98,2,110,4,121,8,150,24,186,26,214,31,219,34,221,42],
   bottom:[222,44,220,55,214,59,28,59,9,56,3,50,2,44],
   wheels:[45,176],sill:24,saloon:true,spokes:6,
   quarter:[42,20,59,6,69,4,87,4,85,21,49,21],
   door:[92,22,94,5,109,5,119,8,145,24],
   screen:[116,5,122,8,151,24,146,24],
   head:[204,32,219,33,220,39,206,38],tail:[4,26,15,26,17,34,4,34],strip:[9,41,214,42],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,hot,amber,lens,f}=p
    if(!f.wing){poly(ink,4,21,18,20,21,23,5,23);line(hot,5,21,17,21)}
    if(!f.tail){box('#eb2838',5,27,9,4);box(amber,5,32,8,2)}
    if(!f.lights){box(lens,208,33,10,4);box(amber,204,34,4,3)}
    box(ink,214,38,6,3);line(ice,32,19,57,5,67,3,108,3);indicator(p,151,35)
    if(!f.bumper){
     box(ink,2,42,20,5);box(trim,3,43,18,3)
     box(ink,202,44,20,9);box(steel,204,46,16,2);fog(p,207,51,10)
    }
    if(!f.skirts){box(trim,63,55,92,4);line(hot,64,55,153,55)}
   }
 },
 // W202 C36 AMG, crisp 90s compact executive saloon with deep AMG bodykit and aero fogs.
 c36:{
   top:[3,42,3,25,7,22,30,21,57,4,66,2,107,2,117,4,127,8,153,25,187,27,215,29,220,31,221,42],
   bottom:[222,45,221,57,216,59,199,60,30,60,8,57,3,52,2,44],
   wheels:[47,180],sill:25,saloon:true,spokes:5,
   quarter:[46,21,65,6,75,4,102,4,100,23,54,23],
   door:[106,24,108,4,118,5,127,9,147,25],
   screen:[124,5,130,8,154,25,149,25],
   head:[203,30,220,31,220,39,204,38],tail:[4,26,16,26,18,35,4,36],strip:[10,41,214,42],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,hot,mid,amber,lens,f}=p
    if(!f.wing){poly(ink,4,21,18,20,21,23,5,23);line(hot,5,21,17,21)}
    if(!f.tail){box(amber,5,28,8,2);box('#ef3432',5,31,10,4)}
    if(!f.lights){box(amber,204,31,5,6);box(lens,209,32,9,5)}
    box(steel,219,30,2,9);box(ice,220,30,1,8)
    line(ice,32,20,57,4,67,2,107,2);line(glint,47,22,147,25);indicator(p,155,35)
    if(!f.bumper){
     box(ink,2,41,22,7);box(mid,3,42,20,4)
     box(ink,201,43,21,12);box(mid,202,44,19,5);fog(p,207,50,11);box(ink,200,57,22,3)
    }
    if(!f.skirts){box(mid,66,54,94,5);line(glint,68,54,157,54);box(trim,66,58,93)}
   }
 },
 // Typ 53B Scirocco II 16V, twin-tier rear tailgate spoiler and clean quad-lamp front grille.
 scirocco:{
   top:[4,42,4,26,8,22,31,20,58,4,68,1,98,1,110,3,121,7,151,25,187,27,214,31,220,33,221,42],
   bottom:[222,44,220,55,213,59,28,59,8,56,3,51,2,44],
   wheels:[46,177],sill:24,spokes:8,
   quarter:[39,19,59,6,70,4,87,4,85,21,46,21],
   door:[92,22,94,4,108,5,118,8,144,24],
   screen:[115,4,121,7,151,25,146,25],
   head:[206,32,220,33,220,39,207,38],tail:[4,26,15,26,17,34,4,34],strip:[9,41,214,42],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,amber,lens,f}=p
    if(!f.wing){poly(ink,3,22,19,21,21,24,4,24);line(glint,5,22,17,22)}
    if(!f.tail){box(amber,5,27,8,2);box('#ef303c',5,30,9,4)}
    if(!f.lights){box(lens,209,33,9,5);box(amber,205,34,4,4)}
    line(ice,33,19,59,5,69,2,107,2);arch(p,46);arch(p,177);indicator(p,151,35)
    if(!f.bumper){
     box(ink,2,42,20,5);box(trim,3,43,18,3)
     box(ink,201,43,21,8);box(trim,202,44,19,4);fog(p,207,50,10)
    }
    if(!f.skirts){box(trim,63,55,92,4);line(steel,64,55,153,55)}
   }
 },
 // P1 RS2 Avant, wagon roof rails, flared bumper and mirror mounts.
 rs2:{
   top:[4,41,4,25,8,19,22,4,28,1,56,0,104,0,116,2,126,6,153,24,189,27,213,30,219,33,221,42],
   bottom:[222,45,221,56,216,60,30,60,8,57,3,52,2,44],
   wheels:[49,177],sill:25,saloon:true,spokes:5,
   quarter:[19,21,31,6,56,5,102,5,101,23,51,23],
   door:[107,23,109,5,117,6,124,9,146,24],
   screen:[122,5,129,8,154,24,149,24],
   head:[204,31,218,32,220,38,205,38],tail:[5,24,15,24,17,35,4,35],strip:[],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,amber,lens,f}=p
    poly(ink,30,0,34,-3,94,-3,106,0,98,0,93,-1,36,-1,34,0)
    if(!f.wing){line(ink,16,4,25,2,29,3);line(glint,18,4,25,3)}
    if(!f.tail){box('#ef2c38',5,26,10,4);box(amber,5,31,8,2)}
    if(!f.lights){box(lens,208,33,9,4);box(amber,204,34,4,3)}
    if(!f.mirrors){box(steel,135,20,10,4);box(glint,136,20,8,2)}
    line(ice,18,21,30,5,55,4,112,4);indicator(p,153,34,true)
    if(!f.bumper){
     box(ink,2,42,20,6);box(trim,3,43,18,4)
     box(ink,201,43,21,12);box(steel,203,45,17,2);fog(p,207,50,11);box(ink,197,57,25,3)
    }
    if(!f.skirts){box(trim,67,55,91,4);line(steel,68,55,156,55)}
   }
 },
 // 6L Ibiza Cupra TDI, tall sporty hatch silhouette, deep chin intake and roof spoiler.
 ibiza6l:{
   top:[4,42,4,25,7,20,23,0,30,-4,68,-5,95,-4,107,0,143,24,183,26,214,31,219,34,220,42],
   bottom:[222,45,218,55,213,59,28,59,9,56,3,51,2,44],
   wheels:[42,174],sill:24,spokes:5,
   quarter:[22,19,34,0,43,-1,78,-1,76,21,27,21],
   door:[83,21,85,-1,99,0,110,3,139,24],
   screen:[106,-1,113,1,144,24,140,24],
   head:[204,32,218,33,220,39,206,38],tail:[4,25,16,25,17,34,4,35],strip:[9,41,214,42],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,amber,lens,f}=p
    if(!f.wing){poly(ink,19,-3,31,-4,30,0,21,0);line(glint,20,-2,29,-3)}
    if(!f.tail){box('#ef2c38',5,27,10,4);box(amber,5,32,7,2)}
    if(!f.lights){box(lens,208,33,9,4);box(amber,204,34,4,3)}
    line(ice,33,-1,94,-1,108,2);indicator(p,148,34,true)
    if(!f.bumper){
     box(ink,2,42,20,6);box(trim,3,43,18,4)
     box(ink,201,44,21,11);box(steel,203,47,17,3);box(ink,197,57,25,3)
    }
    if(!f.skirts){box(trim,61,55,94,4);line(glint,62,55,153,55)}
   }
 },
 // Mk1 Focus RS, muscular front flares, blue grille slats and roof wing.
 focus:{
   top:[4,42,4,25,7,19,21,-1,29,-5,67,-6,96,-5,108,-1,145,23,185,26,214,31,219,34,221,42],
   bottom:[222,45,219,56,214,59,28,59,9,56,3,51,2,44],
   wheels:[43,176],sill:24,spokes:5,
   quarter:[22,18,34,-1,44,-2,79,-2,77,21,27,21],
   door:[84,21,86,-2,100,-1,111,2,140,23],
   screen:[107,-2,114,1,145,23,141,23],
   head:[203,32,218,33,220,39,205,38],tail:[5,22,16,22,18,34,4,34],strip:[],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,amber,lens,f}=p
    if(!f.wing){poly(ink,18,-4,30,-5,29,-1,20,-1);line(glint,19,-3,28,-4)}
    if(!f.tail){box('#ef2c38',6,24,9,6);box(amber,6,31,7,2)}
    if(!f.lights){box(lens,207,33,10,4);box(amber,203,34,4,3)}
    line(ice,33,-2,95,-2,109,2);indicator(p,149,34,true)
    if(!f.bumper){
     box(ink,2,42,20,6);box(trim,3,43,18,4)
     box(ink,200,44,22,11);box(steel,203,47,16,3);fog(p,206,50,10);box(ink,196,57,26,3)
    }
    if(!f.skirts){box(trim,62,55,94,4);line(steel,63,55,154,55)}
   }
 },
 // Peugeot 405 Mi16, clean angular 3-box Pininfarina silhouette and discreet boot lip.
 '405':{
   top:[3,43,4,26,7,23,32,22,58,4,68,2,103,2,115,4,125,8,154,25,189,27,215,30,220,32,221,42],
   bottom:[222,45,220,55,214,59,30,59,8,56,3,51,2,44],
   wheels:[47,179],sill:25,saloon:true,spokes:5,
   quarter:[46,21,64,6,74,4,98,4,96,23,53,23],
   door:[102,23,104,5,116,6,125,9,147,25],
   screen:[122,5,128,8,154,25,149,25],
   head:[206,31,219,32,220,38,207,38],tail:[4,27,15,26,17,34,4,34],strip:[10,41,214,42],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,hot,amber,lens,f}=p
    if(!f.wing){poly(ink,4,21,18,20,21,23,5,23);line(hot,5,21,17,21)}
    if(!f.tail){box('#ef2c38',5,28,10,3);box(amber,5,32,8,2)}
    if(!f.lights){box(lens,209,33,9,4);box(amber,205,34,4,3)}
    line(ice,34,21,59,5,69,3,113,3);line(glint,53,23,147,25);indicator(p,154,35)
    if(!f.bumper){
     box(ink,2,42,21,6);box(trim,3,43,19,4)
     box(ink,202,43,20,10);box(steel,204,45,16,2);fog(p,207,50,10)
    }
    if(!f.skirts){box(trim,66,55,92,4);line(hot,67,55,155,55)}
   }
 },
 // Renault 21 Turbo, wedged front nose with dual lower cooler vents and boot spoiler.
 r21:{
   top:[3,43,4,26,7,23,31,21,58,4,68,2,102,2,114,4,124,8,153,25,188,27,215,31,220,34,221,42],
   bottom:[222,45,220,56,214,59,30,59,8,56,3,51,2,44],
   wheels:[47,179],sill:25,saloon:true,spokes:7,
   quarter:[46,21,64,6,74,4,98,4,96,23,53,23],
   door:[102,23,104,5,116,6,124,9,147,25],
   screen:[121,5,127,8,154,25,149,25],
   head:[205,32,219,33,220,39,207,38],tail:[4,26,15,26,17,34,4,35],strip:[10,41,214,42],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,amber,lens,f}=p
    if(!f.wing){poly(ink,3,22,19,21,21,24,4,24);line(glint,5,22,17,22)}
    if(!f.tail){box('#ef2c38',5,28,10,4);box(amber,5,32,8,2)}
    if(!f.lights){box(lens,208,33,10,4);box(amber,204,34,4,3)}
    line(ice,33,20,59,5,69,3,112,3);indicator(p,153,35)
    if(!f.bumper){
     box(ink,2,42,21,6);box(trim,3,43,19,4)
     box(ink,201,44,21,11);box(steel,203,47,17,3);fog(p,207,51,10);box(ink,197,57,25,3)
    }
    if(!f.skirts){box(trim,66,55,92,4);line(steel,67,55,155,55)}
   }
 },
 // W124 500E, clean square three-box executive saloon with Porsche flared arches and deep grille.
 e500:{
   top:[3,43,3,25,7,23,34,22,60,4,70,2,108,2,118,4,128,8,155,25,190,27,215,29,220,31,221,42],
   bottom:[222,45,221,57,216,60,30,60,8,57,3,52,2,44],
   wheels:[49,181],sill:25,saloon:true,spokes:6,
   quarter:[48,22,67,6,77,4,104,4,101,23,55,23],
   door:[107,24,109,4,119,5,128,9,149,25],
   screen:[125,5,131,8,156,25,151,25],
   head:[204,30,220,31,220,39,205,38],tail:[4,26,16,26,18,35,4,36],strip:[],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,low,hot,mid,amber,lens,f}=p
    if(!f.tail){box(amber,5,28,8,2);box('#ef3432',5,31,10,4)}
    if(!f.lights){box(amber,205,31,5,6);box(lens,210,32,9,5)}
    box(steel,219,30,2,9);box(ice,220,30,1,8)
    line(ice,35,21,60,4,70,2,108,2);line(glint,48,23,149,25)
    if(!f.fender&&!f.kit)for(const x of [49,181]){
     line(low,x-24,49,x-21,37,x-11,32,x+13,32,x+23,41)
     line(hot,x-22,48,x-19,38,x-11,33,x+13,33,x+21,41)
    }
    indicator(p,155,35)
    if(!f.bumper){
     box(ink,2,41,22,6);box(mid,3,42,20,4)
     box(ink,201,43,21,12);box(mid,202,44,19,4);fog(p,207,50,11);box(ink,200,57,22,3)
    }
    if(!f.skirts){box(mid,66,54,94,5);line(glint,68,54,157,54);box(trim,66,58,93)}
   }
 },
}
