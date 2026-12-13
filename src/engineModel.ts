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

export function powerplant(car:Car){
 const s=stats(car), kind=s.sound
 const rotary=kind==='rotary', opposed=kind==='boxer', narrow=s.engine.includes('VR6')
 const banks=(kind==='v6'||kind==='v8'||opposed)?2:1
 const count=rotary?2:kind==='v8'?8:kind==='i6'||kind==='v6'?6:4
 const length=count/banks
 const turbo=s.boost>0
 const twin=turbo&&(!!car.parts.twin||/RB26|2JZ|N54|ASJ|13B/.test(s.engine))
 const compressor=!!car.parts.supercharger&&!car.parts.turbo&&!car.parts.twin
 const config=rotary?'2 rotores':opposed?'Bóxer 4':narrow?'VR6':banks===2?'V'+count:count+' en línea'
 const induction=compressor?'Compresor':twin?'Biturbo':turbo?'Turbo':'Atmosférico'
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
 const paint=/SR20|B16|K20|K24|B18|S50|4G63|EJ20/.test(s.engine)?0xe52942:/M20|M50|M52|S54|M54|M43|M102/.test(s.engine)?0x384050:0x2165b2
 const beltSide=l+.55
 // Counterweights, webs and journals share a rigid shaft. Pistons travel
 // along the bore with slider-crank kinematics, not a pure sine approximation.
 const crankRadius=.455, rodLength=1.69
 if(!rotary){
   const throws=length===6?[0,240,120,120,240,0]:length===3?[0,120,240]:length===2?[0,180]:kind==='v8'?[0,90,270,180]:[0,180,180,0]
   const step=narrow?.64:1
   const span=narrow?step*6:length
   const bankAngle=opposed?half:narrow?Math.PI/24:Math.PI/4
   const shared=banks===2&&!opposed&&!narrow
   const shaft=assembly(internals,(b)=>{
    b.cylinder(steel,0,0,0,.115,span+.94,'x')
    for(let i=0;i<=span;i++)b.cylinder(alloy,i-span/2,0,0,.165,.135,'x')
   },(g,a)=>g.rotation.x=a)
   let order=0
   for(let bank=0;bank<banks;bank++){
    const tilt=banks===1?0:(bank?-1:1)*bankAngle
    const off=narrow?(bank-.5)*step:shared?(bank-.5)*.24:opposed?(bank-.5)*.43:0
    const local=new T.Group()
    local.rotation.x=tilt; internals.add(local)
    for(let i=0;i<length;i++){
     const x=(i-(length-1)/2)*(narrow?step*2:1)+off
     const phase=(throws[i]+(bank&&opposed?180:0))*Math.PI/180
     const firing=order++%2*circle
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
          b.cylinder(steel,u,-.25,0,.18,.15,'x',9)
         }
       })
       web.rotation.x=phase
     }
     const piston=assembly(local,b=>{
       b.cylinder(alloy,0,.075,0,.385,.5,'y',24)
       b.cylinder(edge,0,.31,0,.393,.07,'y',24)
       b.cylinder(steel,0,.34,0,.31,.017,'y',24)
       for(const y of [.12,.19,.26])b.cylinder(rubber,0,y,0,.394,.033,'y',24)
       b.cylinder(iron,0,-.045,0,.097,.79,'z')
       b.cylinder(brass,0,-.045,0,.064,.802,'z')
       b.cylinder(rubber,0,-.045,0,.034,.81,'z')
     },(g,a)=>{
       const angle=a+phase-tilt,h=crankRadius*Math.sin(angle)
       g.position.y=crankRadius*Math.cos(angle)+Math.sqrt(rodLength**2-h**2)
     })
     piston.position.x=x
     const rod=assembly(local,b=>{
       b.box(steel,0,.84,0,.15,rodLength,.155)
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
     // Two valves per chamber in the schematic section; each cam opens
     // its corresponding valve once every two complete shaft revolutions.
     for(const side of [-1,1]){
      const z=side*.19
      const valve=assembly(local,b=>{
       b.cylinder(steel,0,2.77,0,.031,.51)
       b.cylinder(alloy,0,2.54,0,.071,.075,'y',10,.125)
       for(let j=0;j<4;j++)b.cylinder(brass,0,2.79+j*.055,0,.082,.026,'y',9)
       b.cylinder(steel,0,3.015,0,.095,.044)
      },(g,a)=>g.position.y=-.12*Math.max(0,Math.cos((a+phase-tilt+firing)/2+side*Math.PI/4))**4)
      valve.position.set(x,0,z)
     }
    }
    for(const z of [-.19,.19]){
     const cam=assembly(local,b=>{
      b.cylinder(steel,off,0,0,.085,span+.3,'x')
      for(let i=0;i<length;i++){
       const x=(i-(length-1)/2)*(narrow?step*2:1)+off
       const phi=(throws[i]*Math.PI/180-tilt)/2+i*Math.PI+Math.sign(z)*Math.PI/4
       b.cylinder(alloy,x,-.06*Math.cos(phi),-.06*Math.sin(phi),.116,.13,'x',12)
      }
     },(g,a)=>g.rotation.x=a/2)
     cam.position.set(0,3.15,z)
    }
    const block=assembly(casting,b=>{
      b.box(caseBlue,off,1.53,-.51,span+.1,1.88,.18)
      b.box(iron,off,2.7,-.02,span+.18,.25,1.14)
      b.box(coal,off,2.55,-.02,span+.2,.071,1.15)
      b.box(steel,off,2.51,-.02,span+.19,.033,1.17)
      b.box(paint,off,3.37,0,span+.12,.23,1.09)
      b.box(coal,off,3.24,0,span+.15,.055,1.15)
      b.box(paint,off,3.515,0,span-.1,.115,.9)
      for(let i=-1;i<=1;i++)b.box(alloy,off,3.58,i*.14,span-.72,.025,.042)
      b.cylinder(coal,-span/2+off+.38,3.61,0,.178,.105,'y',10)
      b.cylinder(iron,-span/2+off+.38,3.67,0,.112,.018,'y',6)
      for(let i=0;i<=length;i++){
       const u=(i-length/2)*(narrow?step*2:1)+off
       b.box(iron,u,1.58,-.12,.068,1.84,.85)
       b.box(steel,u,1.64,.307,.045,1.7,.016)
       for(const side of [-1,1]){
         b.cylinder(alloy,u,3.49,side*.466,.052,.061,'y',6)
         b.cylinder(steel,u,2.68,.56,.056,.06,'z',6)
       }
      }
      for(let i=0;i<length;i++){
       const u=(i-(length-1)/2)*(narrow?step*2:1)+off
       b.hose(steel,.113,[u,2.73,-.47],[u,2.62,-.89],[u,2.1,-1.02],[u+.18,1.51,-.88])
       b.cylinder(copper,u,2.65,-.69,.146,.11,'z')
       b.hose(rubber,.04,[u,3.57,.14],[u+.1,3.69,.28],[u+.28,3.37,.64],[u+.21,2.85,.56])
       b.cylinder(paint,u,3.62,.14,.072,.088)
      }
      b.cylinder(iron,off,1.5,-.88,.164,span,'x')
    })
    block.rotation.x=tilt
    const skin=assembly(exterior,b=>{
      b.box(caseBlue,off,1.37,.08,span+.13,2.26,1.13)
      b.box(iron,off,2.99,.013,span+.135,.4,1.09)
      for(let k=0;k<4;k++)b.box(steel,off,.43+.21*k,.64,span+.14,.042,.062)
      for(let i=0;i<length;i++){
       const u=(i-(length-1)/2)*(narrow?step*2:1)+off
       b.hose(alloy,.135,[u,2.7,.44],[u,2.63,.93],[u-.07,2.4,1.17],[u-.12,1.73,1.08],[u-.22,1.27,.81])
       b.cylinder(iron,u,2.69,.61,.173,.1,'z')
       b.cylinder(brass,u,1.12,.65,.059,.095,'z',6)
      }
      b.cylinder(copper,off,1.22,.81,.192,span+.25,'x')
    })
    skin.rotation.x=tilt
   }
   const end=span/2+.24
   assembly(casting,b=>{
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
   assembly(exterior,b=>b.box(iron,0,-.03,.095,span+.26,1.16,1.14))
   function pulley(x:number,y:number,z:number,r:number,ratio:number,c:number){
    const piece=assembly(casting,b=>{
      b.cylinder(rubber,0,0,0,r,.23,'x',36)
      b.cylinder(steel,0,0,0,r*.91,.263,'x',32)
      b.cylinder(iron,0,0,0,r*.74,.28,'x',30)
      b.cylinder(c,0,0,0,r*.405,.31,'x')
      b.cylinder(alloy,0,0,0,r*.203,.36,'x',6)
      for(let i=0;i<8;i++){
        const theta=circle*i/8
        b.cylinder(coal,0,r*.57*Math.cos(theta),r*.57*Math.sin(theta),r*.117,.301,'x',9)
      }
    },(g,a)=>g.rotation.x=a*ratio)
    piece.position.set(x,y,z)
   }
   pulley(-end,0,0,.82,1,copper)
   pulley(end+.12,0,0,.485,1,brass)
   if(!opposed)for(let i=0;i<banks;i++){
     const tilt=banks===1?0:(i?-bankAngle:bankAngle)
     pulley(end+.12,3.08*Math.cos(tilt),3.08*Math.sin(tilt),narrow?.31:.46,.5,red)
   }
 }else{
   // Epitrochoidal housing, eccentric shaft and two triangular rotors.
   // Rotor angle is one third of the angular velocity of the eccentric.
   const eccentric=.235,radius=1.19
   const outline:[number,number][]=[]
   for(let k=0;k<=64;k++){
     const a=circle*k/64
     outline.push([radius*Math.sin(a)+eccentric*Math.sin(3*a),radius*Math.cos(a)+eccentric*Math.cos(3*a)])
   }
   assembly(internals,b=>b.cylinder(brass,0,0,0,.158,3.21,'x'))
   for(const sign of [-1,1]){
     const x=sign*.52
     assembly(casting,b=>{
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
     assembly(exterior,b=>b.slab(caseBlue,x+sign*.501,.114,outline))
     const rotor:[number,number][]=[]
     for(let j=0;j<3;j++){
       for(let k=0;k<16;k++){
         const t=k/16,a=circle*j/3,d=circle*(j+1)/3
         const r=radius*(1+.33*Math.sin(t*Math.PI))
         rotor.push([r*((1-t)*Math.sin(a)+t*Math.sin(d)),r*((1-t)*Math.cos(a)+t*Math.cos(d))])
       }
     }
     assembly(internals,b=>{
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
   }
 }
 // Charge piping and turbine. Two smaller compressors on twin-turbo engines.
 if(turbo){
   for(let i=0;i<(twin?2:1);i++){
     const size=twin?.78:1
     const mount=new T.Group()
     mount.position.set(rotary?-.87:opposed?-1.31:-l+.35+i*1.14,rotary?.13:opposed?.97:1.75,rotary?1.95:opposed?1.23:.82)
     mount.scale.setScalar(size)
     casting.add(mount)
     assembly(mount,b=>{
       b.cylinder(iron,0,0,-.36,.42,.67,'z',24)
       b.ring(copper,0,0,-.25,.39,.188)
       b.ring(alloy,0,0,.09,.398,.165)
       b.cylinder(rubber,0,0,.07,.29,.178,'z',24)
       b.ring(steel,0,0,.185,.279,.055)
       b.hose(alloy,.126,[0,.39,.07],[-.44,.48,.07],[-.7,.74,-.08],[-.77,.72,-.44])
       b.hose(iron,.117,[-.77,.72,-.44],[-.74,.56,-1.14],[-.26,.27,-1.34])
       b.cylinder(red,-.77,.72,-.44,.15,.227,'z')
     })
     assembly(mount,b=>{
       for(let k=0;k<10;k++){
        const a=circle*k/10
        b.box(k%2?alloy:steel,.129*Math.sin(a),.129*Math.cos(a),.19,.041,.164,.049)
       }
       b.cylinder(brass,0,0,.21,.076,.116,'z',8)
     },(g,a,p)=>g.rotation.z=a*(2+p))
   }
 }
 function advance(angle:number,boost:number,mode:number){
   casting.visible=mode!==2
   exterior.visible=mode===1
   for(const fn of update)fn(angle,boost)
 }
 return {root,advance,config,induction,rotary,opposed,length,banks,narrow,dispose(){
  root.traverse(obj=>{if(obj instanceof T.Mesh)obj.geometry.dispose()})
  mat.dispose()
 }}
}
