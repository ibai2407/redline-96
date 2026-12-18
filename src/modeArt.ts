import { drawCar } from './sprite'
import { createCar } from './state'

// Small, deterministic pixel scenes. Draw once on entering Jugar, never in the render loop.
const skies = [
 ['#563679','#ff7964','#ffd279'], ['#173581','#4aa9eb','#97fbea'],
 ['#16132e','#802e5a','#ff3653'], ['#26446b','#55c3b9','#ffe696'],
 ['#63378e','#e576b8','#ffbf75'], ['#396596','#97d4ed','#edfddf'],
 ['#131831','#4a4b9f','#70eeff'], ['#992d41','#ed6c38','#fff695'],
 ['#151c4e','#403b96','#b561ff'], ['#2b536e','#6d988a','#f7a963'],
]
const models = ['e30','r34','supra','mx5','s13','m3e30','rx7','m3e46','r32','civic']
export function drawMode(scene: HTMLCanvasElement, n: number) {
  const c=scene.getContext('2d')!
  const [dark,mid,light]=skies[n]
  const rect=(x:number,y:number,w:number,h:number,color:string)=>{
    c.fillStyle=color
    c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))
  }
  let seed=n+96
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const night=n===2||n===6||n===8
  const sky=c.createLinearGradient(0,0,0,96)
  sky.addColorStop(0,dark);sky.addColorStop(.71,mid);sky.addColorStop(1,light)
  c.fillStyle=sky;c.fillRect(0,0,224,144)
  for(let i=0;i<34;i++)rect(rand()*224,rand()*74,night?1:rand()*43+3,night?1:rand()*3,'#fff6da36')
  const disc=(x:number,y:number,r:number,color:string)=>{
    for(let i=-r;i<=r;i++){
      const d=Math.round(Math.sqrt(r*r-i*i))
      rect(x-d,y+i,d*2,1,color)
    }
  }
  if(n!==2&&n!==5&&n!==8){
    disc(n===3?84:158,46,n===0?29:19,light)
    for(let i=0;i<5;i++)rect(104,48+i*4,100,1,mid+'66')
  }
  for(let k=0;k<2;k++){
    let y=55+k*11
    for(let x=0;x<224;x+=2) {
      y=Math.max(42+k*11,Math.min(81,y+rand()*5-2.5))
      rect(x,y+Math.sin(x*.036)*9,2,68,k?'#222847a6':'#35265069')
    }
  }
  if(n===0||night||n===1){
    for(let x=0;x<224;){
      const h=7+rand()*(night?61:31),w=6+rand()*15
      rect(x,95-h,w,h,'#1a1d3ee6')
      rect(x,95-h,2,h,mid+'8f')
      for(let y=98-h;y<94;y+=4)for(let j=3;j<w-2;j+=4)
        if(rand()>.54)rect(x+j,y,2,1,rand()>.42?light:'#fed591')
      x+=w+1
    }
  }
  if(n===3||n===0){
    rect(0,88,224,19,n===0?'#87477a':'#39879a')
    for(let j=0;j<90;j++)rect(rand()*223,88+rand()*18,rand()*10,1,light+'88')
    for(const x of [45,173]){rect(x,49,4,50,'#282339');rect(x-1,48,6,2,'#ffb380')}
    for(let x=-64;x<232;x++){
      const y=49+Math.sin((x-45)*Math.PI/128)*23
      rect(x,y,1,2,'#292438')
      if(x%8===0)rect(x,y,1,79-y,'#362a4a')
    }
    rect(0,78,224,4,'#1c1d39')
  }
  if(n===5||n===7||n===9){
    for(let x=0;x<224;x+=7) {
      rect(x,51,2,43,'#17213a')
      rect(x,57,7,30,'#12223e8c')
      for(let j=0;j<7;j++)rect(x+rand()*6,61+rand()*20,2,2,rand()>.4?light:mid)
    }
    rect(0,50,224,4,'#17192e');rect(0,53,224,1,'#ebf3f5')
    for(let x=0;x<224;x+=14) rect(x,87,14,9,x%28?'#dc394b':'#e9dfbc')
    if(n===7)for(let x=92;x<204;x+=8)for(let y=0;y<4;y++)rect(x,22+y*8,8,8,(x%16===4)!==!!(y%2)?'#fffbe9':'#111833')
  }
  if(n===2||n===8){
    rect(0,30,224,14,'#151326');rect(0,44,224,2,light)
    for(let i=0;i<224;i+=8)rect(i,33,5,8,mid)
    for(const x of [36,184]){
      rect(x,42,6,61,'#131629');rect(x-4,38,14,34,'#080d1b')
      for(let j=0;j<4;j++)rect(x-1,40+j*8,8,5,j===3?'#5cffa5':'#ffd765')
    }
  }
  rect(0,97,224,47,'#272c46')
  rect(0,98,224,2,light)
  for(let i=0;i<52;i++)rect(rand()*224,101+rand()*43,rand()*31,1,mid+'61')
  for(let i=0;i<224;i+=66)rect(i,133,43,3,'#dcdbe7bb')
  if(n===9)for(let i=0;i<4;i++){
    const x=12+i*62
    for(let y=0;y<17;y++)rect(x-y*.32,93+y,2+y*.64,1,y>6&&y<11?'#fffbd9':'#ff793b')
    rect(x-7,109,17,3,'#12162c')
  }
  if(n===4)for(let i=0;i<72;i++)disc(rand()*69,74+rand()*43,4+Math.floor(rand()*16),i%2?'#eeeaf57c':'#bfaed671')
  if(n===8||n===1)drawCar(c,createCar(n===8?'s15':'integra'),n===8?154:74,99,117)
  drawCar(c,createCar(models[n]),n===4?134:n===8?88:115,125,n===4||n===8?151:181,0,0,n===1||n===2)
}
