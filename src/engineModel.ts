import * as T from 'three'
import type { Car } from './types'
import {stats} from './physics'

// Native engine coordinates: X along crankshaft, Y along bore, +Z cut side.
// Colours are baked into the local geometry of each moving assembly. This
// gives the renderer one draw call per moving part rather than one per bolt.
type Vec=[number,number,number]
type Axis='x'|'y'|'z'
type Update=(angle:number,boost:number)=>void
const half=Math.PI/2, circle=Math.PI*2
const iron=0x465269,caseBlue=0x344055,steel=0x8394ae,alloy=0xc6d4e4,edge=0xf5fbff,rubber=0x181b27,coal=0x232839,red=0xe42f45,
brass=0xe79944,copper=0xab5a39,aqua=0x36dbff

class Cast {
 private xyz:number[]=[]
 private rgb:number[]=[]
 private n:number[]=[]
 private faces:number[]=[]
 private add(geometry:T.BufferGeometry,c:number,x:number,y:number,z:number){
   const col=new T.Color(c),pos=geometry.getAttribute('position'),norm=geometry.getAttribute('normal'),idx=geometry.getIndex(),start=this.xyz.length/3
   for(let i=0;i<pos.count;i++){
    this.xyz.push(pos.getX(i)+x,pos.getY(i)+y,pos.getZ(i)+z)
    this.n.push(norm.getX(i),norm.getY(i),norm.getZ(i))
    this.rgb.push(col.r,col.g,col.b)
   }
   for(let i=0;i<(idx?.count??pos.count);i++)this.faces.push(start+(idx?idx.getX(i):i))
   geometry.dispose()
 }
 box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,angle=0){
   this.add(new T.BoxGeometry(w,h,d).rotateX(angle),c,x,y,z)
 }
 cylinder(c:number,x:number,y:number,z:number,r:number,h:number,axis:Axis='y',seg=16,base=r){
   const g=new T.CylinderGeometry(r,base,h,seg)
   if(axis==='x')g.rotateZ(-half)
   if(axis==='z')g.rotateX(half)
   this.add(g,c,x,y,z)
 }
 vane(c:number,x:number,y:number,z:number,angle:number){
   this.add(new T.BoxGeometry(.035,.172,.074).rotateY(.6).rotateZ(-angle-.32),c,x,y,z)
 }
 ring(c:number,x:number,y:number,z:number,r:number,t:number,axis:Axis='z'){
   const g=new T.TorusGeometry(r,t,7,24)
   if(axis==='x')g.rotateY(half)
   if(axis==='y')g.rotateX(half)
   this.add(g,c,x,y,z)
 }
 hose(c:number,r:number,...pts:Vec[]){
   const curve=new T.CatmullRomCurve3(pts.map(([x,y,z])=>new T.Vector3(x,y,z)))
   this.add(new T.TubeGeometry(curve,Math.min(32,pts.length*3),r,7),c,0,0,0)
 }
 slab(c:number,x:number,h:number,path:[number,number][]){
   const shape=new T.Shape(path.map(([y,z])=>new T.Vector2(-z,y)))
   const g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}).rotateY(half)
   this.add(g,c,x-h/2,0,0)
 }
 mirrorDepth(){
   for(let i=2;i<this.xyz.length;i+=3){this.xyz[i]*=-1;this.n[i]*=-1}
   for(let i=0;i<this.faces.length;i+=3){
     const n=this.faces[i];this.faces[i]=this.faces[i+2];this.faces[i+2]=n
   }
 }
 build(group:T.Group,material:T.Material){
   if(!this.faces.length)return
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3))
   geom.setAttribute('normal',new T.Float32BufferAttribute(this.n,3))
   geom.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
   geom.setIndex(this.faces)
   group.add(new T.Mesh(geom,material))
 }
}


export type EnginePiece={
 node:T.Mesh<T.BufferGeometry,T.MeshPhongMaterial>
 name:string; id:string; dir:T.Vector3
 removed:boolean; value:number; cylinder?:number
}
export function powerplant(car:Car){
 const pieces:EnginePiece[]=[]
 const phases:number[]=[]
 // Degrees referenced to the intake TDC. The second revolution begins
 // with the expansion stroke. Phase is shared by the readout and valves.
 function cycle(index:number,angle:number){
   return ((angle+phases[index])*180/Math.PI%720+720)%720
 }
 const part=(id:string)=>car.parts[id]||0
 // Tune colours progress with the installed part. Hardware dimensions
 // such as runner, compressor and exhaust diameter change independently.
 const vivid=(id:string,stock:number,tune:number)=>part(id)?
    new T.Color(stock).lerp(new T.Color(tune),.34+.22*part(id)).getHex():stock
 function piece(group:T.Group,id:string,name:string,x:number,y:number,z:number){
   const node=group.children[0] as EnginePiece['node']
   node.material=node.material.clone()
   node.name=name
   const item:EnginePiece={node,id,name,dir:new T.Vector3(x,y,z),removed:false,value:0}
   pieces.push(item)
   return group
 }

 const s=stats(car), kind=s.sound
 const diesel=/M57|ASZ|TDI|BPX/i.test(s.engine)
 const classic=/M20|M43|^PB$|ASZ|BPX|C1J|TU2|XU9|GSi-1|^20E$|^PY$|M31|J7R/.test(s.engine)
 const camInBlock=/LS1|C1J/.test(s.engine)
 const rotary=kind==='rotary', opposed=kind==='boxer', narrow=s.engine.includes('VR6')
 const banks=(kind==='v6'||kind==='v8'||opposed)?2:1
 const count=rotary?2:kind==='v8'?8:kind==='i6'||kind==='v6'?6:kind==='i5'?5:4
 const length=count/banks
 const turbo=s.boost>0
 const twin=turbo&&(!!part('twin')||(!part('turbo')&&/RB26|2JZ|N54|ASJ|13B|VG30DETT|C36GET/.test(s.engine)))
 const compressor=(!!part('supercharger')||s.engine==='PY')&&!part('turbo')&&!part('twin')
 const config=rotary?'2 rotores':opposed?'Bóxer 4':narrow?'VR6':banks===2?'V'+count:count+' en línea'
 const induction=compressor?(s.engine==='PY'?'G-Lader':'Compresor'):twin?'Biturbo':turbo?'Turbo':'Atmosférico'
 const root=new T.Group()
 const mat=new T.MeshPhongMaterial({vertexColors:true,specular:0x858995,shininess:30})
 const update:Update[]=[]
 const internals=new T.Group(), casting=new T.Group(), exterior=new T.Group()
 root.add(internals,casting,exterior)
 function assembly(parent:T.Group,fill:(b:Cast)=>void,fn?:(g:T.Group,a:number,p:number)=>void){
   const g=new T.Group(),b=new Cast()
   fill(b)
   b.build(g,mat)
   parent.add(g)
   if(fn)update.push((a,p)=>fn(g,a,p))
   return g
 }
 const l=length/2
 const honda=/B16|K20|K24|B18|F20C/.test(s.engine), bavarian=/M20|M50|M52|M54|M43|S50|S54|S62|N54|S38|M57|S14B/.test(s.engine)
 const racing=/SR20|4G63|EJ20|C20XE|S14|C36GET|3S-GTE|HMDA/.test(s.engine),ironSix=/2JZ|1JZ|RB26|ADU|RR/.test(s.engine)
 const stockCover:Record<string,number>={
   M20B25:0x788796,M43B16:0x41485a,S54B32:0x272c3e,M50B25:0x171b26,
   RB26DETT:0x95283a,'2JZ-GTE':0x212633,'1JZ-GTE':0x626677,
   '13B-REW':0x939eaa,LS1:0x202530,'M119.974':0x384051,
   'AAA-VR6':0x9ca5b0,'VR6-3.2':0x1e2936,'ABV VR6':0x364059,
   B16A2:0x272c36,B16A1:0x302a31,'1.8T':0x242b3a,
   ASJ:0x222836,EJ20:0x687889,'4G63T':0xd62d36,PY:0x848887,
 }
 const paint=vivid('head',stockCover[s.engine]??(diesel?0x293345:racing||honda?0xc6283d:bavarian||narrow||ironSix?0x30374b:0x275cad),0xf07117)

 // Counterweights, webs and journals share a rigid shaft. Pistons travel
 // along the bore with slider-crank kinematics, not a pure sine approximation.
 // The drawing uses a .8 unit bore. Limit extremes to fit the shared deck.
 const strokeRatios:Record<string,number>={
   M20B25:75/84,M43B16:72/84,M50B25:75/84,M52B28:84/84,M54B30:89.6/84,
   S50B30:85.8/86,S54B32:91/87,S62B50:89/94,S14B23:84/93.4,M57D30:88/84,
   '2JZ-GTE':1,'1JZ-GTE':71.5/86,RB26DETT:73.7/86,B16A2:77.4/81,
   B16A1:77.4/81,B18C6:87.2/81,K20A2:1,K24A3:99/87,F20C:84/87,
   C20XE:1,C20LET:1,Z20LET:1,EJ20:75/92,'4G63T':88/85,
   '1.8T':86.4/81,ASZ:95.5/79.5,BPX:95.5/79.5,LS1:92/99,
 }
 const ratio=strokeRatios[s.engine]
 const crankRadius=ratio?Math.max(.38,ratio*.4):diesel?.485:.427
 const rodLength=2.145-crankRadius
 const order=rotary?[1,2]:kind==='v8'
   ?s.engine==='LS1'?[1,8,7,2,6,5,4,3]:[1,5,4,8,6,3,7,2]
   :kind==='v6'&&!narrow?s.engine==='ASJ'?[1,4,3,6,2,5]:[1,2,3,4,5,6]
   :count===6?[1,5,3,6,2,4]:count===5?[1,2,4,5,3]:opposed?[1,3,2,4]:[1,3,4,2]
 // Cylinder 1 fires at zero. Phase is measured from intake TDC, 360° earlier.
 if(!rotary)for(let i=0;i<count;i++)phases[order[i]-1]=circle-i*2*circle/count
 const alternating=opposed||narrow||/LS1|VG30|VQ35/.test(s.engine)
 const cylinder=(bank:number,i:number)=>alternating?i*2+bank:bank*length+i
 const narrow12=narrow&&!s.engine.includes('3.2')
 const singleCam=classic||narrow
 const fiveValve=/^1\.8T$|ASJ|BAM/.test(s.engine)
 
 if(!rotary){
   const step=narrow?.64:1
   const span=narrow?step*6:length
   const bankAngle=opposed?half:narrow?Math.PI/24:/VG30|VQ35/.test(s.engine)?Math.PI/6:Math.PI/4
   const bankTilt=(bank:number)=>banks===1?0:(bank?-1:1)*bankAngle*(kind==='v8'&&s.engine!=='LS1'?-1:1)
   const shared=kind==='v8'
   const shaft=assembly(internals,(b)=>{
    b.cylinder(vivid('crank',steel,copper),0,0,0,.115,span+.94,'x')
    for(let i=0;i<=span;i++)b.cylinder(alloy,i-span/2,0,0,.165,.135,'x')
   },(g,a)=>g.rotation.x=a)
   piece(shaft,'crank','Cigüeñal',0,-1.47,0)
   for(let bank=0;bank<banks;bank++){
    const tilt=bankTilt(bank)
    const outward=tilt<0&&!narrow?-1:1
    const off=narrow?(bank-.5)*step:shared?(bank-.5)*.24:banks===2?(bank-.5)*.43:0
    const local=new T.Group()
    local.rotation.x=tilt; internals.add(local)
    for(let i=0;i<length;i++){
     const x=((length-1)/2-i)*(narrow?step*2:1)+off
     const serial=cylinder(bank,i)+1
     // A shared V8 pin is seen from two different bank angles. The two
     // banks agree on its world position, even with LS odd/even numbering.
     const phase=phases[serial-1]+tilt
     if(bank===0||!shared){
       const web=assembly(shaft,b=>{
         const width=shared?.48:opposed?.26:.37
         const origin=x-(shared?off:0)
         b.cylinder(copper,origin,crankRadius,0,.132,width+.1,'x')
         for(const side of [-1,1]){
          const u=origin+side*(width/2+.055)
          b.box(steel,u,.12,0,.1,.76,.28)
          b.cylinder(steel,u,crankRadius,0,.17,.1,'x')
          b.cylinder(iron,u,-.25,0,.29,.135,'x')
          b.cylinder(vivid('crank',steel,brass),u,-.25,0,.18,.15,'x',9)
         }
       })
       web.rotation.x=phase
       // The journal and counterweights are rigidly attached to the shaft.
       const node=web.children[0] as T.Mesh
       node.name='Cigüeñal'
       shaft.children[0].add(web)
     }
     const piston=assembly(local,b=>{
       b.cylinder(vivid('pistons',alloy,brass),0,.075,0,.385,.5,'y',24)
       b.cylinder(edge,0,.31,0,.393,.07,'y',24)
       b.cylinder(vivid('pistons',steel,copper),0,.34,0,.31,.017,'y',24)
       if(diesel)b.cylinder(iron,0,.35,0,.175,.028,'y',24)
       for(const y of [.12,.19,.26])b.cylinder(rubber,0,y,0,.394,.033,'y',24)
       b.cylinder(iron,0,0,0,.097,.79,'x')
       b.cylinder(brass,0,0,0,.064,.802,'x')
       b.cylinder(rubber,0,0,0,.034,.81,'x')
     },(g,a)=>{
       const angle=a+phase-tilt,h=crankRadius*Math.sin(angle)
       g.position.y=crankRadius*Math.cos(angle)+Math.sqrt(rodLength**2-h**2)
     })
     piston.position.x=x
     const drift=((length-1)/2-i)*.24
     piece(piston,'pistons','Pistón '+serial,drift,1.08,(bank?-1:1)*.52)
     const rod=assembly(local,b=>{
       b.box(vivid('rods',steel,copper),0,rodLength/2,0,.15,rodLength,.155)
       b.box(iron,0,.84,0,.158,1.25,.085)
       b.cylinder(alloy,0,0,0,.22,.21,'x')
       b.cylinder(brass,0,0,0,.159,.217,'x')
       b.cylinder(iron,0,rodLength,0,.15,.19,'x')
       for(const j of [-1,1])b.cylinder(brass,0,-.11,j*.16,.04,.16,'y',6)
     },(g,a)=>{
       const angle=a+phase-tilt,h=crankRadius*Math.sin(angle)
       g.position.set(x,crankRadius*Math.cos(angle),h)
       g.rotation.x=-Math.asin(h/rodLength)
     })
     rod.position.x=x
     piece(rod,'rods','Biela '+serial,drift,.03,(bank?-1:1)*.6)
     // The intake and exhaust groups are phased separately. Each cam opens
     // its corresponding valve once every two complete shaft revolutions.
     for(const side of [-1,1]){
      const z=side*.25*outward
      const valveCount=classic||narrow12||camInBlock?1:side===-1&&fiveValve?3:2
      const valve=assembly(local,b=>{
       for(let j=0;j<valveCount;j++){
       const u=(j-(valveCount-1)/2)*.244
       b.cylinder(steel,u,2.77,0,.031,.51)
       b.cylinder(alloy,u,2.54,0,.071,.075,'y',10,.112)
       for(let j=0;j<4;j++)b.cylinder(brass,u,2.79+j*.055,0,.082,.026,'y',9)
       b.cylinder(steel,u,3.015,0,.095,.044)
       if(camInBlock){
         const zOut=(banks===2?-Math.sign(tilt)*.54:-.46)-z
         b.box(steel,u,3.053,zOut/2,.084,.085,Math.abs(zOut)+.07)
         b.cylinder(alloy,u,1.972,zOut,.036,2.16,'y',7)
       }
       }
      },(g,a)=>{
        const lift=Math.cos((a+phase-tilt)/2+side*Math.PI/4)
        const base=Math.cos(Math.PI/4+.018*part('cams'))
        g.position.y=-(.12+.01*part('cams'))*Math.max(0,(lift-base)/(1-base))**1.25
      })
      valve.position.set(x,0,z)
      piece(valve,'valves',(side===-1?'Admisión ':'Escape ')+serial+' · '+valveCount+' V',drift,1.74,side*.73)
     }
     for(const piece of pieces.slice(-4))piece.cylinder=serial-1
    }
    for(const z of camInBlock?[]:singleCam?[0]:[-.25,.25]){
     const cam=assembly(local,b=>{
      b.cylinder(vivid('cams',steel,copper),off,0,0,.085,span+.3,'x')
      for(let i=0;i<length;i++){
       const x=((length-1)/2-i)*(narrow?step*2:1)+off
       const phi=phases[cylinder(bank,i)]/2+Math.sign(z)*Math.PI/4
       for(const side of z?[0]:[-1,1]){
        const theta=phi+side*Math.PI/4
        b.cylinder(alloy,x+side*.1,-.06*Math.cos(theta),-.06*Math.sin(theta),.116,.13,'x',12)
       }
      }
     },(g,a)=>g.rotation.x=a/2)
     cam.position.set(0,3.15,z*outward)
     piece(cam,'cams',z===0?'Árbol de levas':z<0?'Levas de admisión':'Levas de escape',0,2.46,z*5)
    }
    const block=assembly(casting,b=>{
      b.box(caseBlue,off,1.53,-.51,span+.1,1.88,.18)
      for(let i=0;i<=length;i++){
       const u=(i-length/2)*(narrow?step*2:1)+off
       b.box(iron,u,1.58,-.12,.068,1.84,.85)
       b.box(steel,u,1.64,.307,.045,1.7,.016)
       for(const side of [-1,1]){
         b.cylinder(alloy,u,3.49,side*.466,.052,.061,'y',6)
         b.cylinder(steel,u,2.68,.56,.056,.06,'z',6)
       }
      }

    })
    block.rotation.x=tilt
    piece(block,'block','Bloque de cilindros',0,0,-1.8)
    if(narrow){
      // Both offset rows of cylinders in a VR6 sit under a single head.
      if(bank===1)continue
      const deck=assembly(casting,b=>{
        b.box(iron,0,2.73,0,span+.18,.336,1.89)
        b.box(coal,0,3.012,0,span+.13,.34,1.89)
        b.box(paint,0,3.32,0,span+.14,.3,1.98)
        for(const z of [-.41,.41]){
          b.box(paint,0,3.504,z,span-.04,.135,.738)
          b.box(steel,0,3.58,z,span-.36,.035,.063)
          b.cylinder(iron,-1.61,3.373,z*2.39,.06,.073,'z',6)
        }
        b.cylinder(coal,-1.57,3.597,.42,.172,.12,'y',10)
      })
      piece(deck,'head','Culata VR6',0,3.35,0)
      piece(assembly(casting,b=>{
        b.box(coal,0,2.54,0,span+.2,.058,1.91)
        for(let i=0;i<count;i++)b.ring(brass,(i-2.5)*step,2.568,(i%2-.5)*.81,.393,.02,'y')
      }),'gasket','Junta de culata',0,2.5,1.4)
      piece(assembly(exterior,b=>{
        b.box(vivid('block',caseBlue,0x325986),0,1.345,0,span+.12,2.31,1.66)
        for(const z of [-.84,.84]){
          for(let i=0;i<=6;i++)b.box(iron,(i-3)*step,1.34,z,.073,2.2,.087)
          b.box(iron,0,.41,z,span+.16,.094,.1)
        }
      }),'block','Camisas VR6',0,0,1.54)
      piece(assembly(exterior,b=>{
        b.cylinder(vivid('intake',iron,0x396bce),0,2.98,-1.31,.28,span,'x')
        for(let i=0;i<count;i++){
          const x=(i-2.5)*step
          b.hose(alloy,.135,[x,2.98,-1.21],[x,2.67,-1.37],[x,2.405,-.81])
        }
      }),'intake','Admisión VR6',0,.5,-2.4)
      piece(assembly(exterior,b=>{
        b.cylinder(vivid('filter',coal,red),span/2+.344,2.98,-1.31,.315,.68,'x',15,.206)
      }),'filter','Filtro de aire',1.52,.41,-2.6)
      piece(assembly(exterior,b=>{
        const c=vivid('headers',steel,copper)
        for(let i=0;i<count;i++){
          const x=(i-2.5)*step
          b.hose(c,.128,[x,2.73,.79],[x,2.49,1.33],[x*.87,1.82,1.29],[x*.6,1.19,.95])
        }
        b.cylinder(c,0,1.23,.99,.188,span*.65,'x')
      }),'headers','Colector de escape',0,.19,2.55)
      piece(assembly(casting,b=>{
        b.cylinder(vivid('injectors',iron,brass),0,1.74,-1.18,.104,span,'x')
        for(let i=0;i<count;i++){
          const x=(i-2.5)*step
          b.hose(steel,.042,[x,1.74,-1.18],[x,2.12,-1.19],[x,2.35,-.81])
          b.cylinder(coal,x,3.6,(i%2-.5)*.73,.095,.134,'y')
        }
      }),'injectors','Rampa de inyección',0,1.36,-1.74)
      continue
    }
    const head=assembly(casting,b=>{
      b.box(iron,off,2.7,-.02,span+.18,.25,1.14)
      b.box(paint,off,3.37,0,span+.12,.23,1.09)
      b.box(coal,off,3.24,0,span+.15,.055,1.15)
      if(ironSix||honda||racing){
        // Dual cam covers separated by a recessed spark plug gallery.
        for(const z of [-.322,.322]){
          b.cylinder(paint,off,3.47,z,.189,span+.16,'x',12)
          b.box(ironSix?alloy:paint,off,3.646,z,span-.56,.033,.116)
        }
        b.box(coal,off,3.5,0,span-.1,.055,.284)
      }else{
        b.box(paint,off,3.515,0,span-.1,.115,.9)
        const n=bavarian?6:diesel?2:4
        for(let i=0;i<n;i++)b.box(diesel?steel:alloy,off,3.58,(i-(n-1)/2)*.128,span-.72,.025,.042)
      }
      if(/S[0-9][0-9]B/.test(s.engine)){
        for(let i=0;i<3;i++)b.box([0x42c2fe,0x2164e1,0xe83939][i],off+span*.245+i*.08,3.371,.556,.071,.175,.038)
        b.box(steel,off-.42,3.371,.556,span*.52,.028,.034)
      }
      b.box(iron,off,3.225,.558,span+.16,.04,.055)
      for(let j=0;j<length;j++){
        const u=(j-(length-1)/2)*(narrow?step*2:1)+off
        b.cylinder(steel,u,3.35,.55,.047,.034,'z',6)
      }
      b.cylinder(coal,-span/2+off+.38,3.61,0,.178,.105,'y',10)
      b.cylinder(iron,-span/2+off+.38,3.67,0,.112,.018,'y',6)

    })
    head.rotation.x=tilt
    piece(head,'head',banks>1?'Culata '+(bank+1):'Culata',0,3.35,0)
    const gasket=assembly(casting,b=>{
      b.box(coal,off,2.55,-.02,span+.2,.056,1.15)
      b.box(steel,off,2.51,-.02,span+.19,.025,1.17)
      for(let i=0;i<length;i++){
        const u=(i-(length-1)/2)*(narrow?step*2:1)+off
        b.ring(part('head')?copper:brass,u,2.555,0,.405,.028,'y')
      }
    })
    gasket.rotation.x=tilt
    piece(gasket,'gasket',banks>1?'Junta culata '+(bank+1):'Junta de culata',0,2.55,(bank?-1:1)*1.4)
    const feed=assembly(casting,b=>{
      for(let i=0;i<length;i++){
       const u=(i-(length-1)/2)*(narrow?step*2:1)+off
       b.hose(steel,.113,[u,2.73,-.47],[u,2.62,-.89],[u,2.1,-1.02],[u+.18,1.51,-.88])
       b.cylinder(copper,u,2.65,-.69,.146,.11,'z')
       if(diesel){
         b.hose(alloy,.032,[u,3.57,.14],[u+.1,3.69,.28],[u+.28,3.37,.64],[u+.21,2.85,.56])
         b.cylinder(brass,u,3.61,.14,.083,.117,'y',6)
       }else if(classic||honda||/4G63|C20/.test(s.engine)){
         // Earlier distributors have one HT lead to each plug.
         const tint=honda?0xd72a38:racing?0x1e57b2:rubber
         b.hose(tint,.035,[u,3.6,.02],[u+.14,3.73,.11],[u+.22,3.6,.47],[u+.13,3.49,.62],[-span*.45+off,3.29+i*.038,.64])
         b.cylinder(coal,u,3.599,.02,.092,.159,'y',10)
       }else{
         const tint=fiveValve?0xb12932:coal
         b.box(tint,u,3.59,0,.334,.178,.207)
         b.box(iron,u-.167,3.62,0,.081,.083,.157)
         b.cylinder(alloy,u+.086,3.687,.019,.036,.027,'y',6)
       }
      }
      b.cylinder(vivid('injectors',iron,brass),off,1.5,-.88,.164,span,'x')
      if(outward<0)b.mirrorDepth()
    })

    feed.rotation.x=tilt
    piece(feed,'injectors',diesel?'Inyección diésel':'Rampa de inyección',0,1.38,-1.7)

    const skin=assembly(exterior,b=>{
      b.box(vivid('block',caseBlue,0x325986),off,1.37,.08,span+.13,2.26,1.13)
      b.box(iron,off,2.99,.013,span+.135,.4,1.09)
      for(let k=0;k<3;k++)b.box(iron,off,.43+.244*k,.647,span+.14,.043,.081)
      // Cast ribs, bosses, fasteners and the sump flange.
      for(let j=0;j<=length;j++){
        const u=(j-length/2)*(narrow?step*2:1)+off
        b.box(iron,u,1.35,.648,.066,2.18,.096)
        b.cylinder(steel,u,.5,.677,.139,.147,'z',10)
        b.cylinder(coal,u,.5,.76,.081,.075,'z',6)
        b.cylinder(steel,u,2.085,.692,.084,.093,'z',6)
      }
      b.box(iron,off,.256,.1,span+.19,.09,1.323)
      b.box(steel,off,.183,.1,span+.21,.043,1.34)
      b.box(iron,off,2.4,.649,span+.12,.068,.092)
    })
    skin.rotation.x=tilt
    piece(skin,'block','Camisas',0,0,1.54)
    const headers=assembly(exterior,b=>{
      for(let i=0;i<length;i++){
       const u=(i-(length-1)/2)*(narrow?step*2:1)+off
       const join=Math.floor(i/(length/2))*(span/2)-span/4+off
       b.hose(vivid('headers',turbo?0x996c55:honda?0xbca578:steel,copper),.131+part('headers')*.012,[u,2.7,.44],[u,2.63,.93],[u-.07,2.4,1.17],[u*.64+join*.36,1.73,1.08],[u*.28+join*.72,1.27,.88])
       b.cylinder(copper,u,2.682,.728,.159,.059,'z',10)
       b.cylinder(iron,u,2.69,.61,.173,.1,'z')
       b.cylinder(brass,u,1.12,.65,.059,.095,'z',6)
      }
      b.cylinder(vivid('headers',iron,copper),off,1.22,.86,.192,span*.82,'x')
      for(const sign of [-1,1]){
        b.cylinder(steel,off+sign*span*.25,1.22,.86,.207,.28,'x')
        b.cylinder(iron,off+sign*span*.327,1.22,.86,.213,.047,'x')
      }
      if(outward<0)b.mirrorDepth()
    })
    headers.rotation.x=tilt
    piece(headers,'headers','Colector de escape',0,.12,2.62*outward)
    const intake=assembly(exterior,b=>{
      const intakeColor=vivid('intake',diesel?caseBlue:iron,0x2483ed)
      b.cylinder(intakeColor,off,2.38,-1.34,.255+.03*part('intake'),span+.18,'x')
      for(let i=0;i<length;i++){
       const u=(i-(length-1)/2)*(narrow?step*2:1)+off
       b.hose(alloy,.12,[u,2.72,-.52],[u,2.88,-1.16],[u,2.36,-1.3])
      }
      b.ring(edge,off+span/2,2.38,-1.34,.23,.043,'x')

      if(outward<0)b.mirrorDepth()
    })
    intake.rotation.x=tilt
    piece(intake,'intake','Admisión',0,.4,-2.61*outward)
    const filter=assembly(exterior,b=>{
       const tip=off+span/2
       if(!part('filter')){
          b.box(coal,tip+.26,2.38,-1.34,.49,.59,.79)
          b.box(caseBlue,tip+.26,2.42,-1.34,.55,.048,.83)
          for(let i=-2;i<=2;i++)b.box(iron,tip+.26,2.684,-1.34+i*.124,.35,.03,.046)
       }else{
          b.cylinder(vivid('filter',rubber,red),tip+.32,2.38,-1.34,.28,.52,'x',19,.184)
          for(let n=0;n<6;n++)b.cylinder(coal,tip+.1+n*.093,2.38,-1.34,.198+n*.017,.025,'x')
          b.cylinder(steel,tip+.607,2.38,-1.34,.248,.041,'x')
       }
      if(outward<0)b.mirrorDepth()
    })
    filter.rotation.x=tilt
    piece(filter,'filter','Filtro de aire',1.45,.4,-2.7*outward)
   }
   if(camInBlock){
     const cam=assembly(internals,b=>{
      b.cylinder(steel,0,0,0,.095,span,'x')
      for(let bank=0;bank<banks;bank++)for(let i=0;i<length;i++){
        const serial=cylinder(bank,i)
        const x=(length-1)/2-i+(banks===2?(bank-.5)*.24:0)
        for(const side of [-1,1]){
          const phi=phases[serial]/2+side*Math.PI/4-bankTilt(bank)
          b.cylinder(brass,x+.08*side,.082*Math.cos(phi),.082*Math.sin(phi),.118,.098,'x',12)
        }
      }
     },(g,a)=>g.rotation.x=a/2)
     cam.position.y=.79
     piece(cam,'cams','Árbol de levas',0,1,-1.4)
   }
   const end=span/2+.24
   const pan=assembly(casting,b=>{
    b.box(coal,0,-.71,0,span+.36,.18,1.39)
    b.box(iron,0,-.91,0,span+.06,.23,1.2)
    for(let i=0;i<5;i++)b.box(steel,0,-1.04,-.5+i*.25,span-.16,.062,.054)
    b.box(iron,0,-.05,-.56,span+.21,1.25,.28)
    for(let i=0;i<=length;i++)b.cylinder(steel,-span/2+span*i/length,-.719,.7,.045,.08,'z',6)
    if(banks===1){
     b.box(caseBlue,end-.105,1.39,0,.21,3.52,1.04)
     b.box(iron,end,1.52,0,.15,3.16,.83)
     for(const side of [-1,1])b.box(rubber,end+.12,1.56,side*.456,.14,3.08,.074)
    }
   })
   piece(pan,'oil','Cárter',0,-2.2,-.8)
   piece(assembly(exterior,b=>{
     b.slab(iron,0,span+.26,[[-.64,-.42],[-.37,-.61],[.16,-.61],[.16,.71],[-.37,.71],[-.64,.42]])
     for(let j=0;j<length;j++){
       const u=(j-(length-1)/2)*(narrow?step*2:1)
       b.cylinder(caseBlue,u,-.142,.693,.23,.082,'z',12)
       b.cylinder(steel,u,-.142,.753,.118,.053,'z',10)
       b.cylinder(coal,u,-.142,.797,.064,.043,'z',6)
     }
   }),'block','Bancada',0,-1.5,1.8)
   if(!opposed)piece(assembly(exterior,b=>{
     const x=span/2-.49
     b.cylinder(iron,x,.55,1,.26,.49,'z')
     b.cylinder(vivid('oil',0x2454a0,red),x,.55,1.214,.229,.59,'z')
     b.cylinder(coal,x,.55,1.503,.201,.068,'z',12)
     b.cylinder(steel,x,.55,1.55,.098,.069,'z',6)
     b.hose(steel,.038,[x+.26,.25,.72],[x+.32,.94,1.21],[x+.34,1.86,1.32],[x+.37,2.12,1.26])
     b.ring(0xffbb29,x+.37,2.211,1.26,.096,.035)
   }),'oil','Filtro y varilla',.58,.22,2.48)
   // Crank and cam pulleys share a toothed drive. Each pair of straight runs
   // joins actual tangent points so a boxer does not get a vertical belt.
   const camRadius=camInBlock?.32:singleCam?.39:.235
   const crankGear=camRadius/2
   const gearX=end+.15
   const drives=camInBlock?[0]:Array.from({length:banks},(_,i)=>bankTilt(i))
   const gears:{y:number,z:number}[]=[]
   const belt=assembly(casting,b=>{
     const spanBelt=(ay:number,az:number,by:number,bz:number)=>{
       const angle=Math.atan2(bz-az,by-ay),d=Math.hypot(by-ay,bz-az)
       b.box(rubber,gearX,(ay+by)/2,(az+bz)/2,.145,d,.042,angle)
       const teeth=Math.round(d/.14)
       for(let j=0;j<teeth;j++){
         const t=(.5+j)/teeth
         b.box(steel,gearX,ay+(by-ay)*t,az+(bz-az)*t,.151,.023,.048,angle)
       }
     }
     for(const tilt of drives){
       const camY=camInBlock?.79:3.15
       const camZ=singleCam||camInBlock?0:.25
       const c=Math.cos(tilt),s=Math.sin(tilt)
       const Y=(y:number,z:number)=>y*c-z*s
       const Z=(y:number,z:number)=>y*s+z*c
       for(const side of [-1,1]){
         const z=side*camZ
         if(camZ||side===1)gears.push({y:Y(camY,z),z:Z(camY,z)})
         const alpha=Math.atan2(camZ,camY)+Math.asin((camRadius-crankGear)/Math.hypot(camY,camZ))
         const dy=-Math.sin(alpha),dz=side*Math.cos(alpha)
         spanBelt(Y(dy*crankGear,dz*crankGear),Z(dy*crankGear,dz*crankGear),
                  Y(camY+dy*camRadius,z+dz*camRadius),Z(camY+dy*camRadius,z+dz*camRadius))
       }
       if(camZ)spanBelt(Y(camY+camRadius,-camZ),Z(camY+camRadius,-camZ),
                         Y(camY+camRadius,camZ),Z(camY+camRadius,camZ))
     }
   })
   piece(belt,'timing','Distribución',1.72,.38,0)
   function pulley(x:number,y:number,z:number,r:number,ratio:number,c:number,name:string){
    const wheel=assembly(casting,b=>{
      b.cylinder(rubber,0,0,0,r,.157,'x',24)
      b.cylinder(steel,0,0,0,r*.91,.165,'x',24)
      b.cylinder(iron,0,0,0,r*.74,.177,'x',19)
      b.cylinder(c,0,0,0,r*.405,.198,'x')
      b.cylinder(alloy,0,0,0,r*.203,.218,'x',6)
      const n=r>.4?8:6
      for(let i=0;i<n;i++){
        const theta=circle*i/n
        b.cylinder(coal,0,r*.57*Math.cos(theta),r*.57*Math.sin(theta),r*.117,.19,'x',7)
      }
      b.box(brass,0,r*.826,0,.199,r*.24,r*.1)
    },(g,a)=>g.rotation.x=a*ratio)
    wheel.position.set(x,y,z)
    piece(wheel,x<0?'flywheel':ratio===1?'crank':'cams',name,x<0?-1.5:1.75,y===0?0:.45,z*.25)
   }
   pulley(-end,0,0,.82,1,vivid('flywheel',copper,red),'Volante motor')
   const clutch=assembly(exterior,b=>{
     b.cylinder(vivid('clutch',steel,copper),-end-.19,0,0,.69,.085,'x',32)
     b.cylinder(iron,-end-.25,0,0,.45,.065,'x',32)
     for(let i=0;i<12;i++){
       const angle=i*circle/12
       b.box(alloy,-end-.285,.27*Math.cos(angle),.27*Math.sin(angle),.04,.302,.061,angle)
     }
   },(g,a)=>g.rotation.x=a)
   piece(clutch,'clutch','Embrague',-2.27,0,0)
   pulley(gearX,0,0,crankGear,1,brass,'Piñón del cigüeñal')
   pulley(gearX+.18,0,0,.42,1,brass,'Polea del cigüeñal')
   for(const {y,z} of gears)pulley(gearX,y,z,camRadius,.5,red,'Polea de levas')
   // Water pump and thermostat, connected to the jacket even on stock blocks.
   // The optional radiator remains a separate serviceable cooling assembly.
   const water=assembly(exterior,b=>{
     const x=end+.025,y=1.36,z=.84
     b.cylinder(iron,x,y,z,.287,.52,'x')
     b.cylinder(steel,x+.23,y,z,.225,.21,'x')
     b.cylinder(alloy,x+.31,y,z,.098,.101,'x',6)
     for(let i=0;i<5;i++){
       const t=i*circle/5
       b.cylinder(coal,x+.328,y+.155*Math.cos(t),z+.155*Math.sin(t),.042,.035,'x',6)
     }
     b.hose(rubber,.106,[x-.15,y,z],[x-.13,1.55,1.057],[x-.14,2.24,1.21],[x-.35,2.52,1.06],[x-.35,2.55,.61])
     for(const h of [1.71,2.13])b.cylinder(steel,x-.138,h,h*.193+.78,.127,.067,'y',10)
     b.hose(iron,.086,[x-.21,y,z],[x-.31,.96,.96],[x-.56,1.06,.64])
   })
   piece(water,'radiator','Bomba de agua',1.89,0,1.7)
 }else{
   // Epitrochoidal housing, eccentric shaft and two triangular rotors.
   // Rotor angle is one third of the angular velocity of the eccentric.
   const eccentric=.235,radius=1.19
   const outline:[number,number][]=[]
   for(let k=0;k<=64;k++){
     const a=circle*k/64
     outline.push([radius*Math.sin(a)+eccentric*Math.sin(3*a),radius*Math.cos(a)+eccentric*Math.cos(3*a)])
   }
   piece(assembly(internals,b=>b.cylinder(brass,0,0,0,.158,3.21,'x')),'crank','Eje excéntrico',0,-.5,0)
   for(const sign of [-1,1]){
     const x=sign*.52
     const housing=assembly(casting,b=>{
       for(const side of [-1,1]){
        b.hose(steel,.121,...outline.map(([y,z]):Vec=>[x+side*.37,y,z]))
       }
       b.hose(iron,.278,...outline.map(([y,z]):Vec=>[x,y*1.14,z*1.14]))
       for(let j=0;j<16;j++){
         const [y,z]=outline[j*4]
         b.cylinder(j%2?edge:brass,x,y*1.14,z*1.14,.067,.96,'x',6)
       }
       b.box(paint,x,1.51,0,.95,.25,1.63)
       b.hose(rubber,.06,[x,1.65,-.41],[x,1.86,.23],[x,1.48,1.24],[x,.49,1.41])
     })
     piece(housing,'block','Estátor',sign*2,0,0)
     piece(assembly(casting,b=>b.hose(copper,.046,...outline.map(([y,z]):Vec=>[x+sign*.45,y*.98,z*.98]))),'gasket','Sellos de estátor',sign*2.5,1.2,0)
     const endPlate=assembly(exterior,b=>{
       const end=x+sign*.501
       b.slab(caseBlue,end,.114,outline)
       b.cylinder(steel,end,0,0,.485,.14,'x',30)
       b.cylinder(iron,end,0,0,.405,.165,'x',30)
       for(let j=0;j<12;j++){
         const angle=j*circle/12
         const y=.83*Math.cos(angle),z=1.054*Math.sin(angle)
         b.box(iron,end,y*.67,z*.67,.147,.66,.056,Math.atan2(z,y))
         b.cylinder(steel,end,y,z,.082,.172,'x',8)
         b.cylinder(alloy,end,y,z,.05,.198,'x',6)
       }
     })
     piece(endPlate,'head','Tapa lateral',sign*3.1,0,0)
     // Leading and trailing plugs ignite the narrow chamber at separate points.
     const plugs=assembly(exterior,b=>{
       for(const y of [-.25,.25]){
         b.cylinder(brass,x,y,-1.62,.108,.48,'z',6)
         b.cylinder(edge,x,y,-1.87,.074,.18,'z')
         b.hose(rubber,.049,[x,y,-1.92],[x+.09,y+.32,-2.05],[x+.16,1.36,-1.49],[x+.16,1.51,-.62])
       }
     })
     piece(plugs,'ignition','Bujías L / T',sign,.8,-2.3)
     const rotor:[number,number][]=[]
     for(let j=0;j<3;j++){
       for(let k=0;k<16;k++){
         const t=k/16,a=circle*j/3,d=circle*(j+1)/3
         const r=radius*(1+.33*Math.sin(t*Math.PI))
         rotor.push([r*((1-t)*Math.sin(a)+t*Math.sin(d)),r*((1-t)*Math.cos(a)+t*Math.cos(d))])
       }
     }
     const rotorPiece=assembly(internals,b=>{
      b.slab(alloy,0,.68,rotor)
      b.slab(steel,0,.71,rotor.map(([y,z])=>[.82*y,.82*z]))
      b.cylinder(rubber,0,0,0,.424,.74,'x',36)
      b.cylinder(brass,0,0,0,.35,.76,'x',36)
      b.cylinder(coal,0,0,0,.268,.77,'x',36)
      for(let j=0;j<3;j++)b.cylinder(iron,0,.63*Math.sin(j*circle/3),.63*Math.cos(j*circle/3),.122,.75,'x')
     },(g,a)=>{
       const angle=a+(sign===1?Math.PI:0)
       g.position.set(x,eccentric*Math.sin(angle),eccentric*Math.cos(angle))
       g.rotation.x=-angle/3
     })
     piece(rotorPiece,'pistons',sign===1?'Rotor 2':'Rotor 1',sign*.85,0,0)
   }
   const intake=assembly(exterior,b=>{
     b.cylinder(vivid('intake',steel,red),0,1.74,-.29,.29,2.2,'x',16)
     b.cylinder(iron,1.13,1.74,-.29,.247,.25,'x')
     b.cylinder(coal,1.27,1.74,-.29,.194,.06,'x')
     for(let i=0;i<5;i++)b.box(alloy,0,1.97,-.42+i*.067,1.68,.083,.036)
     for(const side of [-1,1]){
       b.hose(steel,.132,[side*.55,1.78,-.29],[side*.55,1.62,-1.08],[side*.58,1.18,-1.23],[side*.49,.92,-1.07])
       b.cylinder(vivid('injectors',brass,red),side*.55,1.35,-1.19,.079,.185,'z')
     }
   })
   piece(intake,'intake','Admisión de doble rotor',0,2.08,-1.15)
   piece(assembly(casting,b=>{
     b.box(coal,0,-1.36,0,2.03,.236,1.44)
     b.box(iron,0,-1.51,0,1.88,.124,1.29)
     for(let i=0;i<4;i++)b.box(steel,0,-1.58,-.52+i*.345,1.64,.045,.055)
   }),'oil','Cárter',0,-2.28,0)
   piece(assembly(casting,b=>{
     b.cylinder(rubber,1.28,0,0,.405,.22,'x',20)
     b.cylinder(steel,1.28,0,0,.341,.26,'x',20)
     b.cylinder(iron,1.28,0,0,.274,.29,'x',20)
     for(let i=0;i<6;i++)b.cylinder(alloy,1.28,.21*Math.cos(i*circle/6),.21*Math.sin(i*circle/6),.046,.317,'x',6)
   },(g,a)=>g.rotation.x=-a),'crank','Polea excéntrica',1.72,0,0)
 }
 // Charge piping and turbine, or a belt-driven Roots supercharger.
 if(compressor){
   const bSpan=rotary?2.2:l*2
   const blower=assembly(casting,b=>{
     if(s.engine==='PY'&&!part('supercharger')){
       b.cylinder(iron,.43,1.35,1.51,.59,1.14,'x',24)
       b.cylinder(alloy,.43,1.35,1.51,.52,1.18,'x',24)
       b.ring(steel,1.04,1.35,1.51,.36,.069,'x')
       b.cylinder(rubber,1.07,1.35,1.51,.25,.23,'x')
       b.hose(steel,.157,[.1,1.86,1.53],[-.48,2.08,1.38],[-1.27,1.89,.88])
       b.hose(rubber,.14,[1.34,1.36,1.55],[1.68,1.49,1.03],[1.58,2.23,-1.38])
       return
     }
     b.box(vivid('supercharger',alloy,0x3c91f2),0,2.92,-.92,bSpan*.74,.56,.88)
     for(let i=-3;i<=3;i++)b.box(steel,i*(bSpan*.09),3.22,-.92,.04,.07,.86)
     b.cylinder(iron,0,2.95,-1.52,.22,.68,'z')
     b.box(coal,0,3.26,-.92,bSpan*.66,.08,.72)
     b.hose(alloy,.13,[0,2.64,-1.08],[0,2.45,-1.3],[0,2.38,-1.34])
     b.box(rubber,bSpan*.5+.26,1.5,-.52,.11,2.9,.08)
   })
   const drivePulley=assembly(casting,b=>{
     b.cylinder(red,0,0,0,.24,.18,'x',18)
     b.cylinder(alloy,0,0,0,.11,.22,'x',6)
   },(g,a)=>g.rotation.x=a*1.8)
   drivePulley.position.set(bSpan*.5+.26,2.92,-.92)
   const gLader=s.engine==='PY'&&!part('supercharger')
   if(gLader)drivePulley.position.set(1.19,1.35,1.51)
   piece(blower,'turbo',gLader?'G-Lader G40':'Compresor',0,2.1,gLader?1.8:-1.8)
   piece(drivePulley,'turbo','Polea compresor',1.8,2.1,-1.8)
 }else if(turbo){
   for(let i=0;i<(twin?2:1);i++){
     const size=(twin?.8:1)*(1+(part('twin')||part('supercharger')||part('turbo'))*.11)
     const mount=new T.Group()
     const vbank=banks===2&&!narrow&&!opposed
     const mx=rotary?-.6+i*1.17:opposed?-1.31:vbank?-.45:twin?(i-.5)*length*.44:-l+.81
     const mz=rotary?1.95:opposed?1.23:vbank?(i?-2.45:2.45):1.57
     mount.position.set(mx,rotary?.13:opposed?.97:vbank?.81:1.49,mz)
     if(vbank&&i)mount.rotation.y=Math.PI
     mount.scale.setScalar(size)
     casting.add(mount)
     const snail=assembly(mount,b=>{
       b.cylinder(iron,0,0,-.36,.42,.67,'z',24)
       b.ring(copper,0,0,-.25,.39,.188)
       b.ring(alloy,0,0,.09,.398,.165)
       b.cylinder(rubber,0,0,.07,.29,.178,'z',24)
       b.ring(steel,0,0,.185,.279,.055)
       b.hose(alloy,.126,[0,.39,.07],[-.44,.48,.07],[-.7,.74,-.08],[-.77,.72,-.44])
       b.hose(iron,.117,[-.77,.72,-.44],[-.74,.56,-1.14],[-.26,.27,-1.34])
       b.hose(copper,.056,[.25,-.1,-.38],[.53,-.42,-.45],[.64,-.71,-.86],[.48,-.93,-1.09])
       b.cylinder(steel,.25,-.1,-.38,.08,.102,'y',6)
       b.cylinder(red,-.77,.72,-.44,.15,.227,'z')
     })
     let lastAngle=0,fanAngle=0
     const blades=assembly(mount,b=>{
       for(let k=0;k<10;k++){
        const a=circle*k/10
        b.vane(k%2?alloy:steel,.129*Math.sin(a),.129*Math.cos(a),.19,a)
       }
       b.cylinder(brass,0,0,.21,.076,.116,'z',8)
     },(g,a,p)=>{
       // Integrate speed rather than multiplying the absolute shaft angle
       // by a changing pressure, which would reverse the turbine on lift.
       const delta=(a-lastAngle+circle*6)%(circle*6)
       fanAngle=(fanAngle+delta*(2+p*4))%circle
       lastAngle=a;g.rotation.z=fanAngle
     })
     piece(snail,'turbo',compressor?'Compresor':'Turbo '+(i+1),-.8,1,2.47)
     piece(blades,'turbo','Turbina '+(i+1),-.8,1,3.03)
     if(part('wastegate'))piece(assembly(mount,b=>{
       b.cylinder(steel,.39,.31,.05,.11,.44)
       b.cylinder(red,.39,.52,.05,.156,.118)
       b.hose(copper,.038,[.39,.51,.05],[.58,.43,-.14],[.46,-.05,-.27])
     }),'wastegate','Wastegate',.58,1.56,2.48)
     if(part('blowoff'))piece(assembly(mount,b=>{
       b.cylinder(steel,-.78,.78,-.44,.107,.296)
       b.cylinder(0x1a4db3,-.78,.96,-.44,.167,.089)
       b.cylinder(steel,-.78,.86,-.34,.122,.18,'z',12,.064)
     }),'blowoff','Válvula de descarga',-1.6,2.2,2.48)
   }
 }
 if(part('radiator')||(car.wear?.radiator||0)>=35){
  const cooler=assembly(exterior,b=>{
    for(const sign of [-1,1])b.box(steel,sign*1.41,.4,1.77,.27,1.2,.36)
    for(let i=0;i<12;i++)b.box(alloy,0,1-i*.11,1.77,2.75,.063,.33)
    b.hose(rubber,.136,[1.45,.21,1.8],[1.68,.3,1.6],[1.7,.54,.85])
  })
  piece(cooler,'radiator','Radiador',0,-.94,3.8)
 }
 if(part('intercooler')&&turbo){
   const intercooler=assembly(exterior,b=>{
     for(const sign of [-1,1])b.box(0x2165b2,sign*1.14,.11,2.33,.24,.89,.34)
     for(let i=0;i<9;i++)b.box(alloy,0,.51-i*.1,2.33,2.19,.054,.21+part('intercooler')*.032)
     b.hose(steel,.139,[-1.2,.11,2.33],[-1.95,.11,2.33],[-2.08,.82,1.4],[-1.91,1.24,1.16])
   })
   piece(intercooler,'intercooler','Intercooler',0,-1.66,4.52)
 }
 if(part('oil')){
  const oilCooler=assembly(exterior,b=>{
    b.box(coal,-.15,-.22,2.15,1.7,.68,.2)
    for(let i=0;i<6+part('oil')*2;i++)b.box(alloy,-.15,-.48+i*.06,2.15,1.58,.03,.23)
    for(const side of [-1,1])b.box(0x2165b2,-.15+side*.86,-.22,2.15,.16,.7,.22)
    b.hose(copper,.045,[.72,-.22,2.1],[1.1,.15,1.65],[l-.49,.55,1.25])
  })
  piece(oilCooler,'oil','Enfriador de aceite',0,-1.25,4.1)
 }
 if(part('exhaust')){
  const exhaust=assembly(exterior,b=>{
   b.hose(part('exhaust')===3?0x4c79ba:steel,.133+.036*part('exhaust'),[l,1.22,.81],[l+.31,1,.85],[l+.42,.23,1.2],[l+.64,-.6,1.6])
  })
  piece(exhaust,'exhaust','Escape',1.3,0,2)
 }
 if(!rotary){
   const pump=assembly(exterior,b=>{
    b.cylinder(vivid('pump',steel,red),l-.18,.51,-1.02,.16,.78)
    b.hose(iron,.05,[l-.18,.86,-1.02],[l-.37,1.08,-1.15],[l-.45,1.51,-.89])
   })
   piece(pump,'pump',diesel?'Bomba de inyección':'Bomba de gasolina',1.83,-.25,-1.77)
 }
 if(part('ecu'))piece(assembly(exterior,b=>{
   b.box(iron,l-.4,-.01,-1.21,.93,.67,.31)
   for(let i=0;i<9;i++)b.box(steel,l-.76+.091*i,-.01,-1.36,.051,.48,.082)
   b.box(0xec3c32,l-.41,.325,-1.21,.64,.117,.26)
   b.hose(coal,.073,[l-.41,.38,-1.21],[l-.35,.55,-1.51],[l-.38,1.21,-.97])
 }),'ecu','Centralita',1.24,-1.61,-2.42)
 if(part('nitro'))piece(assembly(exterior,b=>{
   b.cylinder(0x275cad,-l-.16,.47,1.18,.229,1.39)
   b.cylinder(steel,-l-.16,1.224,1.18,.112,.182)
   b.cylinder(red,-l-.16,1.338,1.18,.162,.055)
   for(const y of [.14,.27,.39])b.cylinder(edge,-l-.16,y,1.18,.233,.056)
 }),'nitro','Botella de nitro',-1.6,-.45,1.48)
 // Align the head assembly, identify side-covers and keep disassembly local to the bench.
 const shells=new Set(exterior.children.map(g=>g.children[0]))
 const basis=new T.Quaternion(),offset=new T.Vector3()
 function advance(angle:number,boost:number,mode:number,selected=-1,spread=0,ignition=false){
   // Fully closed castings occlude the moving train. Keep it when a piece
   // has been removed so the player can inspect through the opening.
   internals.visible=mode!==1||pieces.some(p=>p.removed)
   casting.visible=mode!==2
   exterior.visible=mode!==2
   for(const fn of update)fn(angle,boost)
   root.updateMatrixWorld(true)
   for(let i=0;i<pieces.length;i++){
    const p=pieces[i],node=p.node
    const ghost=mode===0&&shells.has(node)
    p.node.visible=!p.removed
    if(p.id==='crank'&&!rotary)node.parent!.visible=!p.removed
    node.material.transparent=ghost
    node.material.opacity=ghost?.12:1
    node.material.depthWrite=!ghost
    node.material.emissive.setHex(i===selected?(p.value>=60?0xda2434:0x147bab):p.value>=60?0x97202d:0)
    if(ignition&&p.id==='pistons'&&p.value<60&&!p.removed){
      const fired=rotary?(angle*180/Math.PI+(p.name==='Rotor 1'?0:180))%360:
       (cycle(p.cylinder!,angle)+360)%720
      if(fired<95){
        const heat=(1-fired/95)**2
        node.material.emissive.r+=heat*.95
        node.material.emissive.g+=heat*(diesel?.36:.18)
      }
    }
    if(i===selected&&ghost)node.material.opacity=.39
    if(spread>0){
      node.parent!.getWorldQuaternion(basis)
      offset.copy(p.dir).applyQuaternion(basis.invert())
      node.position.copy(offset).multiplyScalar(spread)
    }else node.position.set(0,0,0)
   }
 }
 return {root,pieces,cycle,advance,config,induction,order,rotary,opposed,length,banks,narrow,diesel,dispose(){
  for(const p of pieces)p.node.material.dispose()
  root.traverse(obj=>{if(obj instanceof T.Mesh)obj.geometry.dispose()})
  mat.dispose()
 }}
}
