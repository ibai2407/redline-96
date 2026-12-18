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
   top:[3,42,4,30,6,18,14,0,20,-7,26,-9,45,-11,75,-11,94,-9,107,-5,119,2,149,22,187,26,208,30,218,34,221,41],
   bottom:[223,46,222,55,219,60,201,60,38,60,12,58,4,55,2,48],
   wheels:[35,175],sill:23,tyreRadius:16,rimRadius:11,spokes:9,
   quarter:[16,16,24,-2,31,-6,50,-7,70,-7,68,20,20,18],
   door:[75,21,77,-7,93,-5,105,-1,118,6,141,23],
   screen:[106,-5,116,0,150,22,144,23],
   head:[199,31,208,31,216,34,221,38,220,41,205,40,201,37],
   tail:[6,19,17,19,22,23,21,31,16,35,4,34],
   strip:[],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,hot,lens,low,sun,amber,ice,f}=p
    if(!f.wing){poly(ink,10,-6,23,-8,19,-3,11,-3);line(hot,11,-5,21,-7)}
    line(ink,18,-3,7,17,6,20)
    if(!f.tail){line(ink,9,20,9,34);box(amber,5,23,4,3);box(ice,5,27,4,2);line(ice,11,25,19,25)}
    if(!f.lights){box(steel,205,33,2,5);box(lens,208,34,7,2);line(ink,217,34,220,38,220,40)}
    indicator(p,148,33,true)
    if(!f.decal){
      line(sun,56,36,146,37);line(low,57,39,145,40);line(trim,56,40,151,41);line(ink,56,41,151,42)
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
   top:[3,43,4,31,7,23,17,16,32,1,39,-3,54,-5,72,-6,90,-6,105,-4,116,0,152,23,186,26,203,29,214,32,220,36,222,44],
   bottom:[223,55,224,61,205,62,31,62,5,58,2,53,1,45],
   wheels:[40,173],sill:25,tyreRadius:16,rimRadius:12,spokes:9,saloon:true,
   quarter:[27,15,41,2,52,0,69,-2,91,-2,89,22,65,21,42,19,31,18],
   door:[96,22,98,-1,111,2,120,7,143,24],
   screen:[110,-2,116,1,152,23,145,24],
   head:[198,32,209,31,216,33,221,38,220,40,205,39,200,37],
   tail:[7,23,15,23,24,26,26,30,23,33,13,35,4,35],
   strip:[],
   detail:p=>{
    const {line,box,poly,ink,trim,hot,steel,lens,sun,low,glint,ice,mid,f}=p
    if(!f.wing){poly(ink,21,-1,36,-3,34,1,26,2);line(hot,22,0,33,-2)}
    line(steel,30,3,16,16,7,22)
    line(ink,41,19,50,0);line(trim,42,19,51,0)
    if(!f.tail){line(ice,6,27,17,27,23,29);line('#d42130',6,32,20,31);box(ink,13,24,1,10)}
    if(!f.lights){p.disc(steel,207,35,2);p.disc(lens,207,35,1);box(ice,216,35,2,3)}
    if(!f.decal){
      line(low,63,43,154,44,153,47,62,46);line(sun,64,43,153,44)
      box('#d73138',143,38,8,4);box(ice,144,39,5);box(glint,146,40,4)
    }
    if(!f.skirts){poly(mid,60,56,145,55,153,52,155,60,61,60);line(hot,61,56,144,55,153,53)}
    if(!f.bumper){
      poly(ink,201,45,222,45,223,56,205,56);box(trim,208,47,15,8)
      for(let x=209;x<221;x+=3)box(steel,x,48,1,6)
      p.disc(lens,213,51,2);line(ink,196,60,223,60,224,62,201,62)
    }
    indicator(p,152,33,true);aerial(p,63,-6,-8)
   }
 },
 // Supercinq Phase 2, upright corner lamps, canted rear arch intakes and
 // straight skirt panels.
 r5:{
   top:[3,42,3,22,6,9,13,-11,17,-13,28,-14,99,-14,106,-13,110,-11,143,19,193,23,215,26,219,28,219,39,222,40],
   bottom:[223,58,219,61,198,62,20,62,3,58,1,55,1,42],
   wheels:[31,180],sill:23,tyreRadius:16,rimRadius:10,wheelFace:'turbine',spokes:5,
   quarter:[15,20,23,-8,29,-10,66,-10,66,21,19,21],
   door:[73,21,74,-10,100,-10,104,-8,137,20],
   screen:[105,-12,110,-9,143,19,139,20],
   head:[204,26,219,28,220,38,205,38],
   tail:[7,4,12,4,7,23,3,23],
   strip:[],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,lens,sun,low,mid,wine,hot,f,amber}=p
    if(!f.wing){poly(ink,7,-13,19,-13,14,-9,8,-9);box(hot,9,-12,9)}
    line(trim,15,-9,7,21);line(steel,19,-11,10,19)
    if(!f.tail){line(amber,8,7,6,13);line('#fff2c2',6,15,6,18);line('#ff2747',4,19,4,24)}
    box(ink,56,23,9,4);box(trim,57,24,7,2)
    if(!f.lights){line(steel,207,27,208,37);box(lens,209,29,9,2);box(trim,206,37,13)}
    for(const x of [31,180])if(!f.fender&&!f.kit){
      line(wine,x-23,56,x-22,38,x-18,33,x+16,33,x+22,38,x+24,57)
      line(hot,x-22,56,x-21,38,x-17,34,x+15,34,x+21,39,x+23,57)
    }
    if(!f.decal){
      box(mid,54,39,102,13);box(ink,54,39,102);box(hot,54,40,102)
      poly(wine,55,42,67,43,61,55,56,55)
      for(let x=69;x<104;x+=4)line(low,x,50,x-2,52)
      box(wine,71,44,18,3);box(hot,73,45,14)
      for(let x=58;x<=64;x+=3)line(ink,x,44,x-2,52)
      line(low,64,53,156,53);line(sun,64,55,156,55)
    }
    if(!f.bumper){
      box(ink,201,39,22,5);box(amber,205,40,15,2);box(steel,205,43,15)
      fog(p,207,49,11);line(ink,204,58,222,58);box(trim,2,40,8,4)
    }
    if(!f.skirts){box(hot,53,57,105);box(ink,53,61,105)}
   }
 },
 clio:{
   top:[3,41,4,26,9,9,17,-7,22,-9,41,-11,86,-11,101,-9,107,-7,116,0,144,22,163,24,170,22,183,24,189,27,211,30,219,33,220,39,222,43],
   bottom:[222,55,218,59,199,60,21,60,7,58,2,53,1,44],
   wheels:[33,181],sill:24,tyreRadius:17,rimRadius:11,spokes:8,
   quarter:[16,16,24,-3,29,-5,51,-7,71,-7,72,21,27,20,19,19],
   door:[79,21,79,-7,95,-6,103,-4,110,1,137,23],
   screen:[106,-6,111,-3,144,22,140,22],
   head:[205,31,216,32,220,34,220,40,206,38],
   tail:[5,21,12,21,16,24,14,34,4,35],
   strip:[13,40,213,42],
   detail:p=>{
    const {box,line,poly,ink,steel,wine,hot,ice,f}=p
    if(!f.wing){poly(ink,10,-8,21,-9,18,-5,11,-4);line(steel,11,-7,18,-7)}
    line(ink,17,-4,7,21)
    if(!f.tail){box(ink,5,22,7,4);box(steel,5,25,9);box(ink,5,27,10,6);box('#ff383e',6,28,3,4);box('#cb2233',11,28,3,4)}
    if(!f.hood){line(hot,163,24,171,23,183,25);line(ink,164,26,179,26);for(let x=165;x<177;x+=3)box(ink,x,24,2,2)}
    if(!f.fender&&!f.kit)for(const x of [33,181]){
     line(wine,x-21,45,x-19,36,x-11,32,x+11,32,x+21,38)
     line(hot,x-20,45,x-18,37,x-11,33,x+11,33,x+20,39)
    }
    if(!f.decal){
      line('#ffd856',52,30,54,34,56,31,57,33,60,30)
      box('#ffd856',61,32,8);box('#fdf4cb',63,31,4)
    }
    if(!f.lights){box(p.amber,206,33,3,5);box(ice,211,33,6)}
    indicator(p,155,33);aerial(p,97,-9,-8)
    if(!f.bumper){
     box(ink,205,42,18,4);box(steel,206,42,14);box(ice,217,44,5)
     fog(p,211,51,9);box(ink,202,58,18,2);box(ink,2,40,13,4)
    }
   }
 },
 // 106 phase 1 with high rear quarter glass, white wheels, red/yellow/blue
 // rally flash. The stripe follows the launch car's fender-to-fender crease.
 '106':{
   top:[3,40,5,21,9,13,22,-9,27,-13,44,-15,87,-15,99,-14,107,-11,116,-4,151,21,188,24,211,28,218,30,221,34,221,42],
   bottom:[223,46,222,54,220,58,205,60,20,60,7,57,3,53,1,43],
   wheels:[32,181],sill:21,tyreRadius:17,rimRadius:11,wheelFace:'cover',spokes:12,
   quarter:[18,15,28,-5,35,-9,47,-10,70,-10,69,18,29,18,21,17],
   door:[76,18,77,-10,96,-10,104,-7,144,20],
   screen:[102,-12,110,-8,151,21,147,21],
   head:[202,29,216,30,221,33,221,40,203,39],
   tail:[5,23,14,23,17,26,16,36,4,36],
   strip:[],
   detail:p=>{
     const {box,line,ink,trim,steel,hot,sun,low,mid,amber,f}=p
     line(trim,24,-8,8,21);line(steel,26,-9,10,20)
     if(!f.tail){box(ink,6,25,9,3);box('#fc3443',6,30,9,4)}
     if(!f.lights){box(steel,204,31,5,7);box(p.ice,205,32,3,5);box(ink,209,30,1,9);box(p.lens,211,31,7,4)}
     if(!f.decal){
       box(ink,54,41,105);box(hot,54,42,105)
       line('#2773cd',53,46,66,42,74,42)
       line('#ffce26',53,47,66,43,75,43)
       line('#eb2427',53,48,66,44,79,44)
       box('#e42b24',5,43,8)
       box(ink,59,32,7,2);box('#cc202f',66,32,4,2)
       line('#ce2c30',80,44,154,44,160,47)
     }
     if(!f.bumper){box(trim,201,41,22,2);box(ink,211,48,11,6);box(steel,213,50,8);box(p.lens,214,51,6,2);box(trim,3,39,9,2)}
     line(low,52,55,160,55);line(sun,52,56,159,56)
     line(mid,204,38,205,33,210,29)
     indicator(p,151,31);line(trim,17,19,66,19);line(hot,87,20,133,21)
   }
 },
 '205':{
   top:[3,42,4,23,9,14,21,-8,25,-10,37,-11,87,-11,101,-10,109,-8,117,-2,144,21,194,25,213,28,219,30,220,33,220,39,223,41],
   bottom:[223,55,219,59,202,60,27,60,7,57,2,53,1,43],
   wheels:[35,180],sill:24,tyreRadius:17,rimRadius:11,wheelFace:'cover',spokes:8,
   quarter:[24,21,33,-4,40,-7,73,-7,72,22],
   door:[78,22,79,-7,101,-6,108,-3,137,22],
   screen:[108,-8,113,-5,144,21,140,21],
   head:[201,29,219,31,220,38,201,38],
   tail:[4,23,13,23,15,25,14,35,4,35],
   strip:[6,40,218,40],
   detail:p=>{
    const {box,line,poly,ink,steel,ice,amber,f,front,rear}=p
    if(!f.wing){poly(ink,13,-10,25,-10,21,-6,14,-6);box(steel,14,-9,8)}
    line(ink,20,-5,6,22);line(p.trim,39,-6,31,20);line(p.hot,23,24,73,24)
    // Double GTI / 1.9 applique on the C-pillar.
    for(const [x,y] of [[22,4],[19,10]]){
      box(ink,x-1,y-1,8,5);box(p.trim,x,y,6,3);box('#ff3833',x+1,y+1,4);box(ink,x+3,y+1)
    }
    if(!f.tail){box(amber,5,24,8,3);box(ink,5,27,9);box('#ff302c',5,28,8,6);box(ice,5,33,7)}
    if(!f.lights){box(ink,205,30,1,8);box(amber,202,30,3,7);box(ice,208,32,8,3)}
    arch(p,front);arch(p,rear)
    if(!f.decal){box(ink,55,39,105,6);box(steel,55,40,105);box('#f62830',55,42,105,2)}
    if(!f.bumper){
      for(const [x,w] of [[0,16],[200,24]]){box(ink,x,39,w,7);box(steel,x,39,w);box('#ed3032',x,42,w,2)}
      fog(p,210,50,10);box(ink,207,58,13,2)
    }
    indicator(p,154,33);aerial(p,91,-11,-5)
    if(!f.skirts){box(p.wine,57,55,102,3);box(p.hot,57,55,102)}
   }
 },
 // Cosworth two-piece wing, paired bonnet extractors, flared arches.
 escort:{
   top:[3,43,4,28,7,24,17,22,40,2,47,-2,62,-4,89,-5,106,-4,116,-1,125,4,151,23,186,26,212,31,218,34,220,40,223,43],
   bottom:[222,51,224,61,209,62,29,62,4,58,1,50,1,45],
   wheels:[40,175],sill:24,tyreRadius:16,rimRadius:10,spokes:5,
   quarter:[24,20,45,4,52,1,63,-1,80,-1,76,21,32,21],
   door:[83,21,86,-1,104,0,115,3,124,9,145,23],
   screen:[115,0,122,3,152,23,147,24],
   head:[200,31,212,32,219,35,220,40,204,39],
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
     if(!f.hood)for(let x=164;x<181;x+=4){line(ink,x,26,x+2,29);box(steel,x,26,2)}
     line(wine,18,23,36,25,41,29);line(sun,20,24,35,26)
     if(!f.decal){box(ink,143,34,14,3);for(let x=145;x<155;x+=4)box(steel,x,34,1,3)}
     line(steel,28,21,45,7);line(hot,42,1,53,-2,84,-4)
     if(!f.fender&&!f.kit){line(hot,20,40,30,34,48,33,57,38,61,44);line(wine,55,35,66,42,67,53)}
     indicator(p,150,39)
     if(!f.skirts){line(sun,60,56,149,55,155,50);line(low,63,59,150,58,153,56)}
     if(!f.tail){box('#e92337',5,27,12,2);box(ink,5,29,14,2);box(amber,5,30,10,2);box(ice,15,30,4,2)}
     if(!f.bumper){
       box(ink,198,42,25,6);box(amber,204,43,8,4);box(ice,213,43,8,4)
       box(p.trim,206,54,17,5);box(steel,209,55,12);box(ink,218,49,5,4)
       box(ink,202,60,23,3);box(hot,205,59,17)
     }
     aerial(p,101,-4,-10)
   }
 },
 // 8L S3, shortened overhangs, small roof spoiler, aluminium wing mirrors.
 s3:{

   top:[3,42,4,26,6,20,16,2,22,-3,31,-5,65,-6,89,-6,104,-4,115,0,146,23,173,25,196,28,210,32,217,35,221,41],
   bottom:[222,44,222,54,220,59,201,60,25,60,5,57,1,51,1,44],
   wheels:[40,174],sill:24,spokes:6,rimRadius:11,tyreRadius:16,
   quarter:[22,16,30,3,35,0,49,-1,79,-1,75,22,32,20,24,18],
   door:[81,22,85,-1,98,0,110,3,122,11,139,23],
   screen:[106,-2,115,1,147,23,143,23],
   head:[201,32,211,33,218,36,220,41,207,40,204,38],
   tail:[5,21,15,22,19,25,19,34,16,37,4,37],strip:[],
   detail:p=>{
    const {box,line,poly,disc,hot,ink,low,sun,wine,glint,lens,ice,steel,trim,mid,f}=p
    if(!f.wing){
     poly(ink,12,-2,29,-5,25,-1,14,1)
     line(hot,13,-2,26,-4);line(mid,17,-1,24,-2)
    }
    line(ink,21,-1,9,20)
    line(steel,23,-1,12,19)
    line(trim,21,17,30,2,35,-1,78,-2,80,-1)
    line(sun,22,21,72,23,77,23)
    line(wine,19,23,71,26,131,27,173,30)
    line(hot,21,24,72,27,129,28,172,31)
    line(wine,26,25,35,25,35,32,26,32,26,25);box(hot,27,33,8)
    if(!f.tail){
     box('#a0102c',5,23,10,12);box('#f52938',6,24,10,3);box(glint,6,24,8)
     box(ice,5,28,13,2);box('#ff2f3c',5,32,12,2)
    }
    if(!f.lights){box(steel,205,35,9,4);disc(steel,209,36,3);disc(lens,209,36,2);box(ice,215,36,2,3)}
    if(!f.mirrors){box(steel,127,18,10,5);box(glint,128,18,8,2);box(ice,130,18,5)}
    if(!f.decal){
     line(wine,61,44,154,45,152,47,62,46);line(sun,62,44,152,45)
     box('#b7182b',141,37,6,3);box(ice,144,37,3)
    }
    indicator(p,150,33,true)
    if(!f.bumper){
     poly(ink,204,48,222,48,222,57,207,57);line(steel,205,49,221,49)
     disc(steel,212,53,3);disc(lens,212,53,2)
     line(trim,203,43,221,44);line(low,202,47,221,47)
     box(trim,3,55,17,3);box(glint,2,54,10);box(trim,2,40,18,2)
    }
    if(!f.skirts){box(trim,60,56,94,4);box(steel,61,56,92)}
    aerial(p,47,-5,-8)
   }
 },
 // B5 Avant, separate luggage bay glass, polished roof rails and oversized
 // pressed arches. This car is the longest of the group at 4.525 m.
 rs4:{
   top:[4,40,4,25,7,18,19,5,24,3,54,2,100,2,115,3,125,6,155,25,187,27,207,30,216,33,220,37,221,43],
   bottom:[223,46,222,57,220,61,44,61,10,58,4,55,1,45],
   wheels:[50,178],sill:26,spokes:9,rimRadius:11,tyreRadius:15,saloon:true,
   quarter:[17,22,28,8,34,6,104,6,101,24,52,24],
   door:[107,24,110,6,118,7,125,10,146,25],
   screen:[124,7,130,10,155,25,150,25],
   head:[204,32,215,33,220,36,221,40,205,39],
   tail:[5,22,14,23,17,27,17,37,4,37],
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
    poly(trim,49,23,58,6,62,6,53,23)
    line(steel,51,23,60,7)
    if(!f.wing){line(ink,16,5,24,3,28,4);line(hot,17,5,24,4)}
    if(!f.tail){box(ice,5,30,11,2);box('#f23939',6,25,8,3);box('#d61631',5,33,11,3)}
    if(!f.lights){disc(steel,211,36,2);disc(lens,211,36,1);box(ice,206,34,3,3)}
    if(!f.mirrors){box(steel,136,21,10,4);box(glint,137,21,8,2);box(ice,139,21,5)}
    line(wine,28,27,100,28,177,30);line(sun,29,28,102,29,173,31)
    if(!f.decal){
     line(wine,71,40,158,41,156,44,70,43);line(sun,72,41,157,42)
     box('#e52038',146,38,6,3);box(ice,148,38,4)
    }
    if(!f.fender&&!f.kit)for(const x of [50,178]){
     line(low,x-23,51,x-18,41,x-11,36,x+11,36,x+19,42,x+23,51)
     line(hot,x-22,51,x-17,42,x-11,37,x+11,37,x+18,43,x+22,51)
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
   top:[3,43,3,24,6,22,32,21,58,4,65,2,81,1,115,1,123,3,129,7,151,25,176,26,215,29,220,30,220,40,222,43],
   bottom:[222,55,220,59,203,60,25,60,8,58,2,55,1,44],
   wheels:[46,179],sill:26,spokes:15,wheelFace:'cover',rimRadius:9,tyreRadius:15,saloon:true,
   quarter:[43,22,65,6,74,5,96,5,94,24,55,23],
   door:[101,24,103,5,118,6,124,9,142,25],
   screen:[124,5,128,7,152,25,147,25],
   head:[207,30,220,31,220,40,207,39],
   tail:[4,27,17,27,20,35,18,38,4,38],
   strip:[],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,low,mid,sun,hot,wine,f,amber,lens}=p
    if(!f.wing){
      poly(ink,3,23,5,18,2,18,1,15,27,15,30,18,26,21,24,18,11,18,10,22)
      line(hot,2,16,26,16);box(mid,5,17,5,5);box(sun,5,18,2,4);line(mid,23,17,26,20)
    }
    line(ice,32,20,57,4,67,2,115,2,123,4)
    line(ice,42,22,65,5,97,4);line(glint,43,23,98,25)
    line(steel,61,23,70,6);line(glint,105,25,143,26)
    line(ice,155,26,214,29)
    if(!f.hood){box(steel,215,26,1,4);p.disc(ice,215,25,2);p.disc(steel,215,25,1)}
    if(!f.lights){box(amber,208,31,6,7);box(ice,214,32,4,3);box(lens,214,36,4,2)}
    box(steel,219,30,2,11);box(ice,220,30,1,10)
    if(!f.tail)for(let y=28;y<37;y+=2)box(y<32?amber:y===32?ice:'#ef3432',4,y,13)
    if(!f.mirrors){box(ink,129,18,11,6);box(trim,130,19,9,3);box(steel,130,19,8)}
    line(wine,19,27,98,28,152,29);line(hot,20,28,98,29,152,30)
    line(wine,24,30,34,30,34,36,24,36,24,30);box(hot,25,37,9)
    if(!f.fender&&!f.kit)for(const x of [46,179]){
      line(low,x-22,53,x-19,42,x-11,36,x+10,36,x+19,42,x+22,53)
      line(hot,x-21,53,x-18,43,x-11,37,x+10,37,x+18,43,x+21,53)
    }
    if(!f.decal){
      box(mid,65,41,94,12);box(hot,66,41,92);box(low,65,51,94)
      box(wine,99,41,1,12);box(sun,100,42,1,9)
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
   top:[3,42,4,24,8,21,19,19,47,5,59,0,75,-2,99,-2,110,-1,119,2,126,6,153,23,171,24,191,25,211,29,219,32,220,41],
   bottom:[223,44,222,55,219,61,204,61,29,61,7,57,3,53,1,45],
   wheels:[41,176],sill:24,tyreRadius:16,rimRadius:10,wheelFace:'basket',spokes:7,
   quarter:[32,18,49,8,61,4,75,2,79,2,77,21,43,20],
   door:[84,21,86,2,102,2,114,4,122,8,145,24],
   screen:[116,2,125,6,153,23,147,23],
   head:[202,30,211,30,219,32,220,40,204,38],tail:[4,23,16,23,19,26,18,35,4,35],strip:[],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,hot,sun,low,mid,amber,lens,f}=p
    // Retractable wing in its flush, parked position.
    if(!f.wing){poly(ink,3,20,19,18,22,20,4,22);line(hot,4,20,18,18)}
    line(trim,20,18,47,5,61,0);line(ice,62,0,76,-1,104,-1)
    if(!f.tail){
     box(trim,5,24,11,4);box('#942b33',5,29,12,5);box('#d56242',6,25,5,2)
     box(ink,11,24,1,11);box(ice,5,30,3,2)
    }
    if(!f.lights){box(trim,204,31,10,6);box(steel,205,32,7,4);box(lens,214,32,5,6)}
    if(!f.decal){
     line(hot,57,32,151,34);line(low,60,34,150,36)
     line(trim,60,42,155,43);line(ink,60,43,155,44);line(sun,61,44,154,45)
    }
    if(!f.fender&&!f.kit)for(const x of [41,176]){
     line(low,x-21,55,x-20,43,x-12,35,x-5,33,x+11,34,x+19,40,x+21,53)
     line(hot,x-19,45,x-13,37,x-5,34,x+11,35,x+17,39)
    }
    indicator(p,148,34)
    if(!f.bumper){
     box(ink,2,41,18,4);box(steel,4,41,15);box(ink,6,53,12,3)
     box(ink,197,41,26,4);box(steel,198,41,23);box(amber,201,48,7,4);fog(p,209,48,11)
     line(ink,197,58,222,58,220,61,198,61)
    }
    if(!f.skirts){box(mid,60,55,97,5);line(sun,60,55,156,55);box(trim,61,59,95,2)}
    aerial(p,61,0,-8)
   }
 },
 // Polo 2F G40 Coupé. Sloping hatch, short nose and 13-inch cross-spokes.
 polo:{
   top:[3,42,4,30,6,25,11,19,26,2,34,-6,39,-8,50,-9,100,-9,106,-7,112,-2,139,23,195,26,217,28,220,31,220,41],
   bottom:[223,42,222,54,211,59,25,59,6,56,2,52,1,44],
   wheels:[40,179],sill:23,tyreRadius:16,rimRadius:9,wheelFace:'basket',spokes:9,
   quarter:[13,19,37,-4,45,-5,77,-5,76,21,17,21],
   door:[83,21,84,-5,100,-5,106,-2,134,22],
   screen:[106,-5,111,-2,140,23,136,23],
   head:[209,29,220,30,220,39,209,39],tail:[5,27,13,27,14,39,4,39],strip:[9,40,215,41],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,amber,lens,f}=p
    if(!f.wing){poly(ink,25,-5,35,-8,43,-9,36,-4,27,-2);line(glint,25,-5,36,-7)}
    line(trim,31,-3,8,22,6,25);line(steel,40,-6,99,-6)
    if(!f.tail){box(amber,5,28,7,3);box(trim,5,31,8);box('#ef2c38',5,33,8,5)}
    if(!f.lights){box(lens,214,31,6,6);box(amber,209,30,5,8);box(ice,210,31,2,4)}
    arch(p,40);arch(p,179);indicator(p,150,33)
    if(!f.decal){
     line('#dc3745',59,41,157,42);box(ink,126,40,15,4);box('#ef3848',128,41,8,2)
     line(steel,111,21,110,1)
    }
    if(!f.bumper){
     box(ink,1,42,18,11);box(trim,2,44,16,6);box(steel,3,44,15)
     box(ink,201,41,22,12);box(trim,202,43,20,7);box(steel,203,43,19)
     box(ink,204,53,14,5);box(ice,207,54,9,2)
    }
    if(!f.skirts){box(trim,59,54,101,5);box(steel,61,55,96)}
   }
 },
 // Type 85 Ur-Quattro 20V. Wide boxy blister arches, slanted fastback glass and rear spoiler.
 quattro:{

   top:[3,42,3,24,7,21,19,20,51,4,59,2,102,2,114,3,123,7,154,24,194,27,217,29,220,30,221,41],
   bottom:[222,44,221,55,219,59,203,60,29,60,7,56,2,50,1,43],
   wheels:[46,173],sill:25,spokes:9,wheelFace:'basket',rimRadius:9,tyreRadius:15,
   quarter:[35,20,58,6,63,5,83,5,79,22,43,22],
   door:[84,22,88,5,111,5,120,8,146,24],
   screen:[116,4,124,7,155,24,150,24],
   head:[209,30,220,31,220,39,209,38],tail:[4,24,15,24,15,36,4,36],strip:[9,41,214,42],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,hot,low,mid,wine,sun,amber,lens,f}=p
    if(!f.wing){
     poly(ink,0,14,24,14,27,17,24,19,11,18,8,22,3,22,4,17,0,16)
     line(hot,1,15,23,15,25,17);box(mid,5,17,3,4)
    }
    line(ink,16,20,50,4,57,3);line(steel,18,20,51,5,58,4)
    line(trim,22,20,53,7,57,6,35,21);line(hot,19,21,41,23)
    for(let i=0;i<5;i++)line(steel,31+i*3,20-i,33+i*3,17-i)
    line(ink,34,21,58,5,83,4);line(ink,79,23,82,7)
    line(wine,17,26,80,27,148,28,201,31);line(hot,17,27,80,28,148,29,201,32)
    if(!f.tail){box(trim,4,25,11,11);box('#7e2739',4,28,10,2);box('#a12e38',4,33,10,2);box(ink,4,31,11)}
    if(!f.lights){box(lens,212,32,7,5);box(steel,210,31,2,7)}
    if(!f.mirrors){box(ink,132,17,11,6);box(steel,133,18,9);box(trim,133,19,8,3)}
    if(!f.fender&&!f.kit)for(const x of [46,173]){
     line(low,x-27,46,x-23,33,x+22,33,x+27,43)
     line(hot,x-26,46,x-22,34,x+21,34,x+26,44)
     line(sun,x-24,45,x-19,36,x+18,36,x+24,44)
     line(wine,x-23,54,x-21,40,x-14,37,x+14,37,x+22,41,x+22,53)
    }
    if(!f.decal)for(let k=0;k<4;k++){
     const x=75+k*5;line(trim,x,47,x-2,49,x,51,x+4,51,x+6,49,x+4,47,x,47)
    }
    box(ink,219,31,2,9);indicator(p,151,31)
    if(!f.bumper){
     box(ink,1,40,22,7);box(trim,3,42,19,4);box(steel,3,42,16)
     box(ink,199,41,24,8);box(steel,202,42,19);box(amber,207,44,12,3)
     fog(p,207,51,11);line(ink,198,58,220,58)
    }
    if(!f.skirts){box(trim,65,56,89,4);line(steel,66,56,153,56)}
   }
 },
 // Type 8N Audi TT Coupe. Rounded roof arc, deep waist crease and billet fuel cap.
 tt:{

   top:[2,43,3,35,6,30,13,26,28,22,45,13,57,5,69,0,82,-3,94,-4,105,-3,116,0,127,6,148,23,166,24,187,27,203,31,215,36,220,41],
   bottom:[222,45,221,53,216,59,202,60,25,60,11,57,4,52,2,46],
   wheels:[42,175],sill:25,spokes:6,rimRadius:11,tyreRadius:17,
   quarter:[55,21,64,12,74,6,83,4,78,22,59,22],
   door:[82,22,87,2,97,1,108,2,118,5,129,12,140,23],
   screen:[118,2,127,7,149,23,145,23],
   head:[198,32,207,33,216,37,219,42,206,40,201,37],
   tail:[6,30,16,28,22,32,22,36,18,39,3,39],strip:[],
   detail:p=>{
    const {box,line,poly,disc,ink,trim,steel,ice,glint,hot,wine,sun,mid,lens,f}=p
    if(!f.wing){poly(ink,3,26,18,24,22,25,17,27,6,28);line(glint,5,26,17,25)}
    line(steel,21,25,46,13,58,6,69,1,82,-2,94,-3)
    line(ink,53,21,64,11,75,5,86,1,99,0,110,1,119,5,132,14)
    line(steel,58,20,65,13,75,7,81,5)
    line(wine,20,26,76,26,134,26,186,29);line(hot,21,27,75,27,134,27,185,30)
    if(!f.tail){box('#8d0d28',7,32,13,5);box('#ff3547',7,31,10,3);box('#ff6d66',10,30,6);box('#e72932',5,36,14,2)}
    if(!f.lights){disc(steel,207,36,3);disc(lens,207,36,2);box(ice,212,37,4,3)}
    disc(ink,44,25,4);disc(ice,44,25,3);disc(steel,44,25,2);box(glint,42,24,4)
    if(!f.mirrors){box(mid,128,19,9,4);box(glint,129,19,7)}
    if(!f.fender&&!f.kit)for(const x of [42,175]){
     line(wine,x-23,52,x-21,44,x-15,36,x-7,31,x+6,31,x+15,35,x+21,42,x+23,51)
     line(hot,x-22,52,x-20,44,x-14,36,x-6,32,x+6,32,x+14,36,x+20,43,x+22,51)
     line(sun,x-16,40,x-10,35,x+10,35,x+16,40)
    }
    indicator(p,151,32,true)
    if(!f.bumper){
     line(trim,2,45,18,45);line(hot,3,46,17,46);box(trim,9,55,12,3)
     poly(ink,201,47,220,47,218,54,203,54);box(steel,204,48,15);box(ink,199,58,18,2)
    }
    if(!f.skirts){box(mid,64,55,89,4);line(hot,65,55,152,55);line(trim,64,59,153,59)}
   }
 },
 // 6K Cordoba SX 2.0 16V. Boxy notch-boot 2-door coupe with boot lip spoiler.
 cordoba:{
   top:[3,43,4,30,6,23,12,21,23,20,30,17,47,2,54,-2,68,-5,91,-6,104,-5,116,-1,126,5,151,23,189,27,211,31,219,34,221,42],
   bottom:[223,45,222,55,219,59,201,60,29,60,7,56,2,50,2,44],
   wheels:[46,177],sill:24,tyreRadius:15,rimRadius:10,spokes:5,
   quarter:[39,16,52,3,61,0,72,-2,84,-2,82,21,49,20,42,19],
   door:[89,22,91,-2,104,-1,116,3,142,24],
   screen:[112,-2,121,2,152,23,145,24],
   head:[201,32,210,32,217,34,221,38,220,41,205,40],
   tail:[5,24,11,23,15,26,16,32,14,36,4,36],strip:[],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,hot,low,sun,amber,lens,f}=p
    if(!f.wing){
     box(ink,9,16,3,5);poly(ink,2,14,18,15,23,17,3,17);line(hot,3,14,18,15)
    }
    line(steel,29,17,48,2,55,-1);line(ink,4,37,18,37)
    if(!f.tail){box('#eb2838',6,26,7,5);box(amber,6,32,7,2);box(ice,5,29,2,2)}
    if(!f.lights){box(lens,210,34,7,4);box(ice,204,34,4,4);box(steel,208,34,1,5)}
    indicator(p,150,34)
    if(!f.decal){
     line(sun,67,42,155,42);line(low,65,43,156,43,154,47,67,47)
     line(hot,68,48,153,48)
    }
    if(!f.bumper){
     box(ink,2,41,24,3);box(steel,3,42,20)
     box(trim,199,42,23,3);box(steel,200,42,20);fog(p,207,50,10)
     line(ink,202,59,219,59,221,56)
    }
    if(!f.skirts){box(low,65,56,92,3);line(hot,66,55,154,55)}
    aerial(p,61,-4,-9)
   }
 },
 // Mk1 Sierra RS Cosworth, signature twin-pillar whale-tail spoiler and bonnet louvres.
 sierra:{
   top:[4,42,4,27,8,23,20,21,55,4,65,2,76,1,110,1,120,3,129,8,155,25,191,26,216,29,220,32,221,42],
   bottom:[222,45,221,56,214,59,28,59,8,56,3,51,2,44],
   wheels:[48,178],sill:25,tyreRadius:14,rimRadius:9,wheelFace:'basket',spokes:12,
   quarter:[30,20,55,7,67,5,83,4,81,22,37,22],
   door:[88,22,91,4,109,4,119,6,149,25],
   screen:[116,3,124,6,156,25,151,25],
   head:[203,30,218,31,220,33,220,39,204,39],tail:[4,25,14,24,16,34,4,34],strip:[9,41,214,42],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,hot,mid,sun,amber,lens,f}=p
    if(!f.wing){
      poly(ink,4,22,5,11,9,11,16,23,26,15,31,17,20,24,8,24)
      poly(mid,6,21,7,12,13,22,23,18,18,23,8,23)
      poly(ink,-2,6,31,6,38,9,32,12,3,11)
      poly(mid,0,7,30,7,35,9,31,10,4,10)
      line(hot,0,7,30,7,34,9);line(hot,6,21,6,13)
    }
    line(trim,21,21,55,5,65,3);line(hot,25,21,57,6,69,3,109,2)
    if(!f.tail){box(amber,5,26,9,3);box(trim,5,29,9);box('#ee2d39',5,30,9,4)}
    if(!f.lights){box(trim,203,31,4,8);box(steel,204,32,2,5);box(lens,208,32,10,5);box(ice,210,32,7)}
    if(!f.hood)for(let x=168;x<188;x+=4){line(ink,x,26,x+2,29);box(steel,x,26,2)}
    indicator(p,154,35)
    if(!f.decal){
      box(trim,65,40,97,5);box(steel,65,40,97);box(mid,65,42,97)
      line(hot,68,51,158,51)
    }
    if(!f.bumper){
      for(const [x,w] of [[2,25],[197,25]]){box(ink,x,40,w,3);box(steel,x,41,w)}
      box(trim,197,45,24,7);box(amber,198,46,9,5);fog(p,209,46,11)
      box(ink,199,57,23,3);box(hot,200,56,20)
    }
    if(!f.skirts){box(mid,66,55,94,5);line(sun,67,55,157,55);box(trim,66,59,94)}
   }
 },
 // Mk3 Fiesta XR2i 16V, compact hatch with four bumper driving lamps and blue/red trim stripe.
 fiesta:{
   top:[3,42,4,25,8,16,21,-6,26,-9,45,-11,91,-11,105,-9,114,-4,148,22,185,24,213,28,219,31,220,41],
   bottom:[222,44,218,55,212,58,28,58,9,55,3,50,2,44],
   wheels:[35,178],sill:23,tyreRadius:16,rimRadius:10,spokes:5,
   quarter:[18,17,29,-4,35,-6,55,-7,73,-7,71,20,25,20,19,19],
   door:[78,20,80,-7,97,-7,104,-4,140,22],
   screen:[104,-8,113,-4,148,22,144,22],
   head:[202,29,216,30,220,34,220,39,202,38],tail:[5,21,15,21,17,25,16,36,4,36],strip:[],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,amber,lens,hot,mid,f}=p
    if(!f.wing){poly(ink,16,-7,29,-9,26,-5,18,-4);line(glint,18,-6,26,-8)}
    line(trim,20,-2,8,19);line(hot,31,-8,67,-10,98,-9)
    if(!f.tail){box(amber,6,23,8,4);box(trim,5,28,10,2);box('#ef2c38',5,30,9,4);box(ice,7,34,6)}
    if(!f.lights){box(amber,203,30,6,8);box(trim,209,30,1,8);box(lens,210,32,9,5);box(ice,212,32,5)}
    if(!f.decal){
      box(trim,56,40,102,5);box(ink,56,40,102);box('#4ea4f4',56,42,102)
    }
    indicator(p,151,34)
    if(!f.fender&&!f.kit)for(const x of [35,178]){
      line(mid,x-21,55,x-21,44,x-13,35,x+12,35,x+21,44,x+21,54)
      line(hot,x-20,44,x-12,36,x+11,36,x+20,44)
    }
    if(!f.bumper){
      box(ink,2,40,14,5);box('#4ea4f4',3,42,12)
      box(ink,200,40,22,5);box('#4ea4f4',201,42,20)
      box(trim,201,46,20,9);fog(p,203,48,7);fog(p,213,48,7)
      box(ink,200,57,17,2)
    }
    if(!f.skirts){box(mid,55,54,103,5);box(hot,55,54,103);box(trim,55,58,103)}
   }
 },
 // Peugeot 306 GTI-6, sloped hatch, body-colour bump strip and Cyclones 5-spoke alloys.
 '306':{
   top:[3,42,5,25,9,15,19,1,27,-3,49,-5,92,-5,107,-3,117,1,152,23,184,25,208,29,218,32,222,38,222,44],
   bottom:[222,44,218,55,213,59,28,59,9,56,3,50,2,44],
   wheels:[34,176],sill:23,tyreRadius:16,rimRadius:10,wheelFace:'turbine',spokes:5,
   quarter:[17,15,26,4,33,1,44,-1,76,-1,75,20,25,19,19,18],
   door:[81,20,83,-1,103,0,113,3,145,22],
   screen:[109,-1,118,2,153,23,148,23],
   head:[198,30,210,31,218,33,221,38,205,38],tail:[5,22,16,22,19,26,17,35,4,35],strip:[],
   detail:p=>{
    const {box,line,poly,disc,ink,trim,steel,ice,mid,hot,sun,low,amber,lens,f}=p
    if(!f.wing){poly(ink,15,-3,28,-3,26,1,17,1);line(hot,16,-2,26,-2)}
    line(steel,18,4,8,21);line(hot,31,-2,96,-4,108,-2)
    if(!f.tail){
      poly(trim,6,23,16,23,18,26,17,34,5,34)
      box('#d3353e',6,24,9,4);box(amber,7,27,8);box('#fb2b42',6,31,10,3)
    }
    if(!f.lights){line(steel,199,31,204,37,219,38);box(ice,203,32,12);box(lens,206,34,11,3)}
    line(sun,23,23,79,24,144,25)
    indicator(p,150,34,true)
    if(!f.decal){
      box(mid,54,40,103,5);box(sun,55,40,101);box(low,55,44,101)
      box(ink,141,41,12,2);box(ice,143,41,7)
      line(hot,57,52,153,52)
    }
    if(!f.bumper){
      box(trim,3,40,12,2);box(mid,3,42,12,3);box(ink,201,43,21,2)
      box(trim,205,48,17,6);disc(ink,210,51,4);disc(steel,210,51,3);disc(lens,210,51,2)
      box(ink,200,58,16,2)
    }
    if(!f.skirts){box(mid,54,55,102,4);line(hot,54,55,154,55)}
   }
 },
 // Megane Coupe F7R, cropped notch tail and twin front grille vents.
 megane:{
   top:[3,43,4,27,8,21,22,18,47,3,61,-4,73,-6,87,-7,102,-6,114,-3,125,2,160,23,181,25,204,29,216,34,220,37,222,45],
   bottom:[222,44,220,55,214,59,28,59,9,56,3,50,2,44],
   wheels:[36,176],sill:22,tyreRadius:17,rimRadius:11,spokes:5,paired:true,
   quarter:[35,15,52,4,64,-1,72,-2,76,19,43,19,36,17],
   door:[82,20,79,-3,93,-4,105,-2,115,1,151,23,93,21],
   screen:[111,-3,121,1,161,23,155,24],
   head:[196,29,205,30,216,34,220,38,218,40,204,38,198,33],tail:[5,22,14,21,19,24,19,30,14,33,4,33],strip:[],
   detail:p=>{
    const {box,line,poly,disc,ink,trim,steel,ice,mid,hot,sun,low,amber,lens,f}=p
    if(!f.wing){poly(ink,2,18,22,16,25,19,6,21);line(hot,4,19,22,17);box(mid,8,19,8,2)}
    line(hot,22,18,47,4,62,-3);line(ice,66,-4,83,-6,99,-5)
    line(ink,77,18,74,-2);line(sun,37,20,75,21,141,24)
    if(!f.tail){
      disc(ink,10,27,6);disc('#a42034',10,27,5);disc('#ec3438',10,27,4);box('#ffc6a1',9,24,4)
      disc(trim,17,26,3);disc(amber,17,26,2)
    }
    if(!f.lights){
      poly(steel,198,30,204,31,217,35,218,39,205,37)
      line(lens,202,32,215,36);box(amber,201,32,3,3);box(ice,208,36,7)
      box(ink,217,40,4,2)
    }
    if(!f.decal){
      line(ink,56,39,154,42);line(trim,56,40,154,43);line(hot,56,42,154,45)
      box(hot,48,31,11);box(sun,92,32,34)
    }
    indicator(p,150,33)
    if(!f.bumper){
      box(ink,2,37,14,4);box(steel,3,38,12)
      poly(ink,198,43,221,43,221,47,201,46);box(trim,211,50,9,5)
      disc(ink,207,51,4);disc(steel,207,51,3);disc(lens,207,51,2)
    }
    if(!f.skirts){line(sun,57,55,154,55);box(low,57,58,98,2)}
   }
 },
 // W202 C36 AMG, crisp 90s compact executive saloon with deep AMG bodykit and aero fogs.
 c36:{

   top:[3,42,4,29,7,24,12,22,32,21,53,7,61,4,73,2,103,2,116,3,124,6,132,11,153,25,183,27,205,29,216,32,220,36,221,42],
   bottom:[222,45,222,56,219,60,201,61,24,61,8,58,3,53,1,44],
   wheels:[46,179],sill:25,saloon:true,spokes:5,wheelFace:'cover',rimRadius:10,tyreRadius:15,
   quarter:[43,21,61,8,71,6,100,6,97,23,51,23],
   door:[103,24,106,6,117,7,127,11,144,25],
   screen:[122,6,130,10,154,25,149,25],
   head:[203,32,214,33,220,36,220,40,204,39],
   tail:[5,28,10,25,15,26,20,33,19,37,4,37],strip:[],
   detail:p=>{
    const {box,line,poly,disc,ink,trim,steel,ice,glint,hot,mid,sun,wine,low,lens,f}=p
    line(trim,43,21,61,7,70,5,99,5);line(steel,45,21,62,8,71,6)
    line(steel,34,20,54,7,62,4,73,3,108,3);line(ice,43,23,102,25,144,26)
    line(ink,59,23,66,8);line(steel,61,22,68,8)
    line(wine,18,26,104,28,169,30);line(hot,19,27,106,29,169,31)
    line(wine,25,29,35,29,35,35,25,35,25,29);box(hot,26,36,9)
    if(!f.tail){
      poly('#c81732',6,29,10,26,14,27,17,31,6,31)
      box(trim,5,32,13,2);box('#e83841',5,35,13,2)
    }
    if(!f.lights){box(steel,205,34,4,4);box(lens,210,35,8,4);box(ice,205,34,10)}
    if(!f.hood){box(steel,215,28,1,4);disc(ice,215,27,2);disc(steel,215,27,1)}
    if(!f.mirrors){box(trim,131,18,10,6);box(mid,132,19,8,4);box(hot,132,19,7)}
    box(steel,219,33,2,7);box(ice,220,34,1,6);indicator(p,153,34)
    if(!f.decal){
     line(wine,65,42,156,43,155,47,66,46);box(hot,66,43,89)
     box(mid,66,44,89,2);box(low,100,42,1,6)
    }
    if(!f.bumper){
     box(trim,2,41,23,2);box(steel,3,41,19);line(wine,4,49,26,49)
     box(ink,200,42,22,2);box(mid,201,44,20,5);box(hot,201,44,18)
     box(ink,202,50,20,6);fog(p,207,51,9);box(ink,199,59,21,2)
    }
    if(!f.skirts){poly(mid,64,59,69,54,152,54,160,60,64,60);line(glint,68,55,155,55);box(trim,66,59,93)}
   }
 },
 // Typ 53B Scirocco II 16V, twin-tier rear tailgate spoiler and clean quad-lamp front grille.
 scirocco:{
   top:[3,42,4,28,8,23,18,20,49,6,64,1,76,0,108,0,117,2,126,7,150,24,189,27,214,30,218,32,220,42],
   bottom:[223,43,221,55,215,59,195,59,30,59,6,56,3,51,2,44],
   wheels:[47,179],sill:25,tyreRadius:15,rimRadius:9,wheelFace:'basket',spokes:8,
   quarter:[27,20,58,7,68,4,83,4,82,22,34,22],
   door:[89,22,91,4,109,4,117,6,144,24],
   screen:[116,2,124,6,151,24,145,24],
   head:[210,31,218,32,220,41,210,40],tail:[5,26,20,26,19,37,4,37],strip:[9,39,218,41],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,amber,lens,low,sun,f}=p
    if(!f.wing){
     line(ink,7,17,8,24,13,24,17,20,19,20,18,23)
     poly(trim,1,13,7,14,33,14,24,18,3,17);line(steel,2,13,32,14)
    }
    line(trim,15,22,43,9,62,2);line(glint,52,5,66,1,109,1)
    line(ink,11,22,23,22,38,23);line(steel,20,24,45,24)
    if(!f.tail){box(trim,5,26,15,3);box(amber,6,28,6,7);box('#a6283c',13,29,6,6)}
    if(!f.lights){box(lens,216,33,4,6);box(amber,210,32,6,8);box(ice,211,33,1,4)}
    indicator(p,150,35)
    if(!f.fender&&!f.kit){
     for(const x of [47,179]){
      line(trim,x-20,55,x-20,46,x-16,40,x-8,36,x+9,36,x+16,40,x+20,46,x+20,57)
      line(steel,x-18,45,x-13,39,x-7,37,x+8,37,x+15,41)
     }
    }
    if(!f.decal){box(ink,141,41,10,3);box('#e62e36',142,42,6);line(sun,71,49,154,50)}
    if(!f.bumper){
     box(ink,1,42,25,9);box(trim,2,44,24,5);line(steel,3,43,25,43)
     box(ink,199,43,24,9);box(trim,200,45,22,4);box(steel,201,44,20)
     fog(p,207,52,10);line(ink,200,58,218,58,222,56)
    }
    if(!f.skirts){box(low,65,56,96,3);line(steel,66,55,159,55)}
   }
 },
 // P1 RS2 Avant, wagon roof rails, flared bumper and mirror mounts.
 rs2:{

   top:[3,42,4,26,6,21,16,6,21,3,36,2,103,2,117,4,125,7,150,24,178,26,207,29,217,32,221,36,221,43],
   bottom:[222,45,222,56,219,60,27,60,7,57,2,52,1,44],
   wheels:[49,177],sill:25,saloon:true,spokes:5,rimRadius:10,tyreRadius:15,
   quarter:[14,21,24,8,29,6,98,6,96,23,48,23],
   door:[102,23,105,6,116,7,124,11,142,24],
   screen:[122,6,128,9,151,24,146,24],
   head:[205,31,218,33,220,39,206,38],tail:[5,25,17,26,18,37,4,37],strip:[],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,wine,hot,mid,sun,lens,f}=p
    poly(ink,22,3,26,-1,92,-1,105,3,98,3,91,1,29,1,27,3)
    line(steel,25,1,28,0,91,0,100,2);box(trim,59,0,3,3)
    if(!f.wing){line(ink,13,5,21,3,26,3);line(glint,15,5,22,4)}
    line(ink,14,21,23,8,30,5,99,5);line(steel,16,20,25,8,31,6)
    poly(trim,48,23,55,6,59,6,52,23);line(steel,51,22,57,7)
    line(wine,18,27,143,28,195,30);line(hot,19,28,143,29,194,31)
    if(!f.tail){box('#940b28',5,26,11,10);box('#de2033',6,27,10,3);box('#a13037',6,32,10,2)}
    if(!f.lights){box(lens,208,33,10,4);box(steel,206,33,2,4)}
    if(!f.mirrors){poly(trim,125,20,128,17,134,17,138,20,137,23,128,23);box(mid,127,19,9,3);box(glint,129,18,5)}
    indicator(p,151,34,true)
    if(!f.decal){
     line(wine,69,41,157,42,156,45,70,44);line(sun,70,42,156,43)
     box('#cc2430',144,38,5,2);box(ice,147,38,3)
    }
    if(!f.bumper){
     box(trim,1,40,27,3);line(steel,3,40,26,40);box(mid,4,44,20,8)
     box(trim,199,41,23,3);box(steel,200,41,22)
     box(ink,201,47,21,9);box(steel,202,48,18);fog(p,207,50,11);box(ink,198,58,22,2)
    }
    if(!f.skirts){line(sun,68,55,157,55);box(trim,68,58,90,2)}
   }
 },
 // 6L Ibiza Cupra TDI, tall sporty hatch silhouette, deep chin intake and roof spoiler.
 ibiza6l:{
   top:[3,43,4,30,7,20,15,11,24,-3,31,-7,45,-10,62,-11,77,-11,91,-10,106,-7,119,-1,131,7,154,24,185,28,205,32,217,37,221,43],
   bottom:[223,49,222,58,220,61,203,61,23,61,8,58,3,54,1,46],
   wheels:[37,175],sill:24,tyreRadius:16,rimRadius:12,spokes:5,
   quarter:[19,13,31,-1,42,-5,61,-7,75,-7,73,20,37,17,23,16],
   door:[80,21,82,-7,97,-5,110,-1,124,7,144,24],
   screen:[114,-3,124,2,155,24,149,24],
   head:[196,32,204,32,216,37,221,41,218,43,202,40,198,37],
   tail:[7,21,16,21,23,24,26,29,22,31,5,31],strip:[],
   detail:p=>{
    const {box,line,poly,disc,ink,trim,steel,ice,low,sun,hot,glint,lens,f}=p
    if(!f.wing){poly(ink,14,-4,27,-6,32,-6,26,-1,15,-1);line(hot,15,-4,29,-6)}
    line(ink,23,-2,9,18,8,20);line(hot,27,-2,17,13,18,17)
    if(!f.tail){
     for(const x of [10,18]){disc('#881632',x,26,4);disc('#ed3545',x,26,3);disc(ice,x,26,1)}
     box(ink,13,22,1,8)
    }
    if(!f.lights){disc(steel,202,36,3);disc(lens,202,36,2);box(ice,209,36,4,3)}
    indicator(p,148,34,true)
    if(!f.decal){line(sun,56,38,151,42);line(low,57,40,150,44);line(hot,59,52,142,51,152,48)}
    if(!f.bumper){
     box(trim,4,50,12,6);box(ink,6,54,11,4);line(steel,7,55,15,55)
     poly(ink,198,45,221,46,222,57,203,56);line(steel,202,46,219,47)
     for(const y of [48,51,54])for(let x=205;x<220;x+=3)box(trim,x+y%2,y,2)
     disc(steel,213,51,4);disc(lens,213,51,2);line(ink,198,60,222,60)
    }
    if(!f.skirts){box(low,56,57,99,4);line(glint,57,56,144,56,154,53)}
    aerial(p,48,-10,-6)
   }
 },
 // Mk1 Focus RS, muscular front flares, blue grille slats and roof wing.
 focus:{
   top:[2,44,5,23,11,6,18,-3,27,-6,48,-7,76,-7,93,-6,105,-4,117,1,157,23,186,25,204,28,215,32,221,40,223,45],
   bottom:[222,45,219,56,214,59,28,59,9,56,3,51,2,44],
   wheels:[37,176],sill:23,tyreRadius:16,rimRadius:12,spokes:5,
   quarter:[17,12,25,0,32,-2,70,-3,67,19,22,15],
   door:[74,19,78,-3,93,-2,106,1,117,6,150,23,103,21],
   screen:[108,-1,117,2,157,23,153,23],
   head:[192,26,203,28,216,32,220,38,209,38,201,34],tail:[5,24,10,6,17,-2,22,-3,15,12,11,23],strip:[],
   detail:p=>{
    const {box,line,poly,disc,ink,trim,steel,ice,glint,amber,lens,mid,hot,sun,low,f}=p
    if(!f.wing){
      poly(ink,6,-5,30,-6,27,-2,10,-1)
      line(glint,8,-4,27,-5);line(mid,10,-3,25,-4)
    }
    if(!f.tail){
      poly(ink,5,25,10,7,16,-1,21,-2,14,13,10,24)
      poly('#ea2945',7,22,11,7,17,0,19,-1,13,12,9,22)
      line(amber,9,15,11,11,13,11,11,16)
      line(ice,11,9,16,2);line('#ff8385',8,20,10,17)
    }
    line(hot,15,21,28,17,70,21,144,24);line(sun,22,23,64,24,147,26)
    line(steel,72,18,75,-3);aerial(p,101,-4,-12)
    if(!f.lights){
      poly(steel,194,27,206,30,216,33,219,37,208,37)
      line(ice,198,29,210,32,217,35)
      box(lens,205,32,6,2);box(lens,211,35,6,2)
    }
    if(!f.fender&&!f.kit)for(const x of [37,176]){
      line(low,x-23,56,x-22,44,x-15,36,x-7,33,x+7,33,x+15,36,x+22,44,x+23,54)
      line(hot,x-21,44,x-14,37,x-7,34,x+7,34,x+15,37,x+21,44)
    }
    indicator(p,149,32,true)
    if(!f.decal){
      line(mid,60,45,152,42);line(sun,60,46,152,43);line(low,60,47,152,44)
      box(ink,140,35,9,3);box('#75cef4',142,36,6)
    }
    if(!f.bumper){
      poly(ink,2,38,13,40,10,43,2,43);box('#f34338',4,40,7,2)
      poly(trim,201,41,205,43,205,54,202,56)
      box(ink,208,41,14,6);box(lens,209,42,10,3);box(amber,218,42,3,3)
      disc(ink,211,52,4);disc(steel,211,52,2);box(lens,210,51,3)
      box(ink,217,49,5,10);box(steel,218,51,3)
      box(ink,198,58,24,3);box(hot,200,57,20)
    }
    if(!f.skirts){box(mid,60,55,94,5);line(sun,60,55,151,53);box(low,60,59,94)}
   }
 },
 // Peugeot 405 Mi16, clean angular 3-box Pininfarina silhouette and discreet boot lip.
 '405':{
   top:[4,43,4,23,8,20,39,19,62,2,68,0,77,-1,107,-1,115,1,122,5,151,24,189,25,214,28,220,30,220,43],
   bottom:[222,45,220,55,214,59,30,59,8,56,3,51,2,44],
   wheels:[45,179],sill:24,saloon:true,tyreRadius:14,rimRadius:9,wheelFace:'cover',spokes:8,
   quarter:[47,20,65,5,71,3,97,3,96,22,53,21],
   door:[102,22,103,3,110,3,117,6,145,24],
   screen:[113,1,121,5,152,24,148,24],
   head:[203,28,217,29,220,32,220,38,205,37],tail:[4,23,17,23,19,28,18,34,4,34],strip:[9,40,218,41],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,hot,mid,sun,low,amber,lens,f}=p
    if(!f.wing){
      poly(ink,3,15,29,15,32,20,27,20,25,18,8,18,9,21,5,21)
      box(mid,5,16,23,2);box(hot,5,16,22)
    }
    line(hot,40,19,63,3,72,1,112,1);line(steel,68,4,58,21)
    line(ice,50,23,96,24,145,25)
    if(!f.tail){box('#d12830',5,24,11,4);box(trim,5,28,12,5);box(steel,6,30,10)}
    if(!f.lights){box(amber,204,30,4,6);box(trim,208,29,1,8);box(lens,210,30,8,5);box(ice,210,31,7)}
    indicator(p,153,34)
    if(!f.decal){
      box(ink,63,39,98,6);box(steel,63,39,98);box(trim,63,42,98,2)
      box('#b92936',63,44,98);line(hot,67,49,157,49)
    }
    if(!f.bumper){
      for(const [x,w] of [[2,25],[197,25]]){
        box(ink,x,39,w,7);box(steel,x,39,w);box(trim,x,41,w,3);box('#ca2835',x,44,w)
      }
      fog(p,207,50,11);box(ink,199,57,20,3)
    }
    if(!f.skirts){box(low,63,54,98,5);box(mid,63,55,98,2);line(sun,64,55,159,55)}
   }
 },
 // Renault 21 Turbo, wedged front nose with dual lower cooler vents and boot spoiler.
 r21:{
   top:[3,43,4,24,7,22,38,21,63,4,70,2,113,2,119,4,151,24,197,27,217,29,220,31,221,43],
   bottom:[222,45,220,56,214,59,30,59,8,56,3,51,2,44],
   wheels:[48,176],sill:25,saloon:true,tyreRadius:14,rimRadius:9,wheelFace:'cover',spokes:6,
   quarter:[45,21,66,6,72,5,92,5,91,23,52,22],
   door:[98,23,99,5,112,5,118,7,145,24],
   screen:[114,3,119,5,152,24,147,24],
   head:[204,29,219,30,220,39,206,39],tail:[4,24,17,24,18,34,4,35],strip:[],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,mid,hot,sun,low,amber,lens,f}=p
    if(!f.wing){
      poly(ink,3,17,30,18,36,22,31,23,26,20,8,20,7,23,3,23)
      line(hot,4,18,28,19);line(mid,5,20,5,22)
    }
    line(ice,39,21,64,5,70,3,113,3);line(steel,61,22,72,5)
    if(!f.tail){box(amber,5,25,10,3);box('#f23333',5,29,10,4);box(trim,15,25,2,9)}
    if(!f.lights){box(amber,205,31,4,7);box(steel,210,31,1,7);box(lens,211,32,8,5);box(ice,211,32,7)}
    indicator(p,150,34)
    if(!f.decal){
      box(low,64,41,95,5);box(sun,64,41,95);box(trim,64,43,95)
      line(hot,64,50,158,50);box(ink,129,53,18,3);box(steel,131,54,13)
    }
    if(!f.bumper){
      box(low,2,40,28,7);box(trim,3,43,27);box(sun,3,40,26)
      box(ink,206,46,16,9);box(mid,207,49,14,2);fog(p,197,49,8)
      line(ink,195,57,220,57);line(hot,196,56,219,56)
    }
    if(!f.skirts){box(mid,65,56,94,4);line(sun,65,56,158,56)}
   }
 },
 // W124 500E, clean square three-box executive saloon with Porsche flared arches and deep grille.
 e500:{

   top:[3,43,4,28,7,26,36,24,57,10,67,5,75,4,114,4,122,5,129,9,153,26,186,27,217,30,220,31,221,43],
   bottom:[222,46,221,55,218,59,199,60,31,60,9,57,3,52,1,44],
   wheels:[51,182],sill:27,saloon:true,spokes:8,wheelFace:'cover',rimRadius:9,tyreRadius:15,
   quarter:[48,24,66,10,73,8,97,8,95,25,54,25],
   door:[101,25,103,8,117,8,126,11,145,26],
   screen:[123,7,131,11,154,26,149,26],
   head:[205,31,220,32,220,41,205,40],
   tail:[5,29,17,29,20,32,19,39,4,39],strip:[],
   detail:p=>{
    const {box,line,poly,ink,trim,steel,ice,glint,low,hot,mid,sun,wine,amber,lens,f}=p
    // Early W124.036 with the freestanding grille and two-tone lower panels.
    line(steel,36,24,58,10,68,6,76,5,115,5,122,6)
    line(ice,47,24,66,9,73,7,97,7);line(steel,102,7,118,7,128,11)
    line(glint,48,25,98,26,145,27);line(steel,60,24,69,9)
    line(wine,20,29,99,30,157,31);line(hot,21,30,100,31,155,32)
    if(!f.tail){
     for(let i=0;i<5;i++)box(i<2?amber:i===2?ice:'#ed3846',5,30+i*2,13)
     box(trim,4,39,15)
    }
    if(!f.lights){box(amber,206,32,6,7);box('#ffe07e',207,33,4);box(lens,212,33,7,6)}
    box(steel,219,31,2,11);box(ice,220,31,1,10)
    if(!f.hood){box(steel,216,27,1,4);p.disc(ice,216,26,2);p.disc(steel,216,26,1)}
    if(!f.mirrors){box(trim,132,20,10,6);box(mid,133,20,8,4);box(steel,133,20,8)}
    if(!f.decal){
      box(mid,71,42,90,12);box(hot,71,42,90);box(steel,71,43,90);box(low,72,53,88)
      box(wine,99,42,1,12);box(sun,100,44,1,9);line(wine,155,42,155,52)
      box(steel,58,33,8);box(steel,104,33,8)
    }
    if(!f.fender&&!f.kit)for(const x of [51,182]){
     line(low,x-25,52,x-20,41,x-14,36,x-6,34,x+8,34,x+17,38,x+23,48)
     line(hot,x-24,53,x-19,42,x-13,37,x-5,35,x+8,35,x+16,39,x+22,49)
     line(sun,x-19,45,x-13,39,x-6,36,x+8,36,x+16,40)
    }
    if(!f.bumper){
     for(const [x,w] of [[2,26],[204,18]]){
      box(trim,x,42,w,5);box(steel,x,42,w);box(glint,x,43,w);box(ink,x,46,w)
     }
     poly(mid,4,48,28,48,29,56,10,56,5,52);line(sun,6,48,28,48)
     box(mid,203,48,18,8);fog(p,209,50,9);box(ink,204,57,16,2)
    }
    if(!f.skirts){box(low,70,55,92,4);line(steel,71,55,160,55);box(trim,70,59,92)}
   }
 },
}
