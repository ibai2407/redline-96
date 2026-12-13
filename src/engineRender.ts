import * as T from 'three'

// Orthographic software rasterizer. Rendering smaller, flat-shaded triangles is
// slower than a GPU, but keeps *the same model* operable on WebGL-less devices.
function software(width:number,height:number){
 const surface=document.createElement('canvas')
 const w=surface.width=Math.round(width*.65),h=surface.height=Math.round(height*.65)
 const context=surface.getContext('2d')!,image=context.createImageData(w,h)
 const rgba=image.data,zbuf=new Float32Array(w*h),vp=new T.Matrix4(),transform=new T.Matrix4()
 const normal=new T.Matrix3(),n=new T.Vector3(),v=new T.Vector3()
 let points=new Float32Array(40000)
 const light=new T.Vector3(.55,.77,.32).normalize(),fill=new T.Vector3(-.43,.44,.84).normalize()
 function render(scene:T.Scene,camera:T.OrthographicCamera){
   rgba.fill(0);zbuf.fill(Infinity)
   camera.updateMatrixWorld();scene.updateMatrixWorld()
   vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   scene.traverseVisible(obj=>{
     if(!(obj instanceof T.Mesh))return
     transform.multiplyMatrices(vp,obj.matrixWorld)
     normal.getNormalMatrix(obj.matrixWorld)
     const geom=obj.geometry as T.BufferGeometry
     const {position,color}=geom.attributes
     if(points.length<position.array.length)points=new Float32Array(position.array.length)
     for(let i=0;i<position.count;i++){
       v.fromBufferAttribute(position,i).applyMatrix4(transform)
       points[i*3]=(v.x+1)*w*.5
       points[i*3+1]=(1-v.y)*h*.5
       points[i*3+2]=v.z
     }
     const mat=obj.material as T.MeshPhongMaterial
     const e=mat.emissive
     const ids=geom.index!.array
     for(let i=0;i<ids.length;i+=3){
       const a=ids[i]*3,b=ids[i+1]*3,c=ids[i+2]*3, x=points[a],y=points[a+1],z=points[a+2]
       const u=points[b]-x,s=points[b+1]-y,j=points[c]-x,k=points[c+1]-y
       const area=u*k-s*j
       if(area>-.03)continue
       const x0=Math.max(0,Math.ceil(x+Math.min(0,u,j))),x1=Math.min(w-1,Math.floor(x+Math.max(0,u,j)))
       const y0=Math.max(0,Math.ceil(y+Math.min(0,s,k))),y1=Math.min(h-1,Math.floor(y+Math.max(0,s,k)))
       if(y0>y1||x0>x1)continue
       n.fromBufferAttribute(geom.attributes.normal,ids[i]).applyMatrix3(normal).normalize()
       const base=.29+.75*Math.max(0,n.dot(light))+.29*Math.max(0,n.dot(fill))
       const rgb=color.array
       const red=Math.sqrt(rgb[a]*base+e.r)*242,green=Math.sqrt(rgb[a+1]*base+e.g)*253,blue=Math.sqrt(rgb[a+2]*base+e.b)*270
       const d1=points[b+2]-z,d2=points[c+2]-z
       for(let py=y0;py<=y1;py++){
         for(let px=x0;px<=x1;px++){
          // Screen-door transparency in software mode, avoids sorting triangles.
          if(mat.transparent&&((px*3+py*7)&15)>=mat.opacity*16)continue
          const m=((px-x)*k-(py-y)*j)/area
          if(m<0||m>1)continue
          const t=((py-y)*u-(px-x)*s)/area
          if(t<0||t+m>1)continue
          const depth=z+m*d1+t*d2,id=py*w+px
          if(depth>=zbuf[id])continue
          zbuf[id]=depth
          rgba[id*4]=red;rgba[id*4+1]=green;rgba[id*4+2]=blue;rgba[id*4+3]=255
         }
       }
     }
   })
   context.putImageData(image,0,0)
   return surface
 }
 return {software:true,render,dispose(){}}
}
export function engineRenderer(width:number,height:number){
 const canvas=document.createElement('canvas')
 try{
   const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
   if(gl){
    const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
    renderer.setSize(width,height,false)
    renderer.setClearColor(0,0)
    let fallback:ReturnType<typeof software>|undefined
    return {
     get software(){return gl.isContextLost()},
     render(scene:T.Scene,camera:T.OrthographicCamera){
       if(gl.isContextLost()){
         fallback??=software(width,height)
         return fallback.render(scene,camera)
       }
       renderer.render(scene,camera)
       return canvas
     },
     dispose(){
       renderer.dispose()
       if(!gl.isContextLost())renderer.forceContextLoss()
     },
    }
   }
 }catch{
   // A GPU denied by the browser should not lock the player out of the bay.
 }
 return software(width,height)
}
