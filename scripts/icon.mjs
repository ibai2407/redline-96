// Insignia original, generada localmente con Russo One y un paisaje de Urdibai.
import {chromium} from 'playwright'
import {existsSync, readFileSync, writeFileSync} from 'node:fs'
const browser = await chromium.launch({executablePath:process.env.CHROME || (existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
const page=await browser.newPage({viewport:{width:512,height:512}})
const font=readFileSync('node_modules/@fontsource/russo-one/files/russo-one-latin-400-normal.woff2').toString('base64')
await page.setContent(`<style>@font-face{font-family:Russo;src:url(data:font/woff2;base64,${font})}body{margin:0}</style><canvas width=512 height=512></canvas>`)
await page.evaluate(async()=>{
 await document.fonts.load('210px Russo')
 const ctx=document.querySelector('canvas').getContext('2d')
 function gradient(y,h,...colors){
 const g=ctx.createLinearGradient(0,y,0,y+h)
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function poly(color,...points){ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);ctx.closePath();ctx.fill()}
 ctx.fillStyle=gradient(0,350,'#080e23','#4b2d71','#e73b65','#101125')
 ctx.fillRect(0,0,512,512)
 ctx.save()
 ctx.beginPath();ctx.arc(256,209,136,0,Math.PI*2);ctx.clip()
 ctx.fillStyle=gradient(65,180,'#ffe294','#ff713e','#ff224a')
 ctx.fillRect(0,0,512,136)
 for(let y=139;y<300;y+=14)ctx.fillRect(0,y,512,10-(y-139)*.05)
 ctx.restore()
 for(let n=0;n<3;n++)for(let x=0;x<512;x+=8){
 const y=Math.round((172+n*43+Math.sin(x*.038+n)*13+Math.sin(x*.107+n)*4-Math.abs(x-256)*.28)/6)*6
 ctx.fillStyle=['#41234e','#241c41','#090e22'][n];ctx.fillRect(x,y,8,512-y)}
 for(let i=0;i<13;i++)ctx.fillRect(0,344+i*12,512,1),ctx.fillStyle='#192342'
 ctx.save()
 ctx.translate(288,320);ctx.transform(.94,0,-.2,1,0,0)
 ctx.textAlign='center';ctx.font='210px Russo';ctx.lineJoin='round'
 const word=(v,y,c,w=0)=>{ctx.fillStyle=c;ctx.strokeStyle=c;if(w){ctx.lineWidth=w;ctx.strokeText(v,0,y)}else ctx.fillText(v,0,y)}
 word('96',5,'#060918',27);word('96',12,'#586e96',4);word('96',0,gradient(-130,140,'#fff','#eafaff','#a3c6ec'))
 ctx.restore()
 for(let x=2;x>=0;x--){
 const c=103-x*39
 poly('#0b0e22',c-12,348,c+60,163,c+112,163,c+39,348)
 poly(gradient(175,160,'#ff6547','#fa143e','#bf083d'),c,337,c+67,174,c+96,174,c+30,337)}
 for(let x=0;x<24;x++)for(let y=0;y<2;y++)if((x+y)%2)ctx.fillStyle=x<5?'#ff304e':'#8ba2cd',ctx.fillRect(112+x*12,373+y*12,12,12)
})
for(const [size,name] of [[512,'icon-512'],[192,'icon-192'],[180,'apple-touch-icon'],[48,'favicon']]){
 const data=await page.evaluate(size=>{const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(document.querySelector('canvas'),0,0,size,size);return c.toDataURL()},size)
 writeFileSync('public/'+name+'.png',Buffer.from(data.split(',')[1],'base64'))
}
await browser.close()
