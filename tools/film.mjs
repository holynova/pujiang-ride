import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'

const bank=process.argv.includes('--bank')
const sections=[
  ['北外滩 · 白玉兰广场',104,3.75],
  ['北外滩 · 国际客运中心',394,3.25],
  ['苏州河口 · 外白渡桥',654,3.5],
  ['黄浦公园 · 人民英雄纪念塔',737,3],
  ['和平饭店与中国银行大楼',913,4],
  ['江海关与原汇丰银行大楼',1084,4.25],
  ['外滩万国建筑群',1252,4],
  ['外滩信号台',1425,3.25],
  ['南外滩 · 十六铺',1940,3],
  ['外滩金融中心与复星艺术中心',2184,3.5],
  ['南外滩 · 老码头',3718,3.5],
  ['南浦大桥',4550,3.75]
]
const scenes=bank?sections.map(([name,d,t])=>[name,d,5.5,t,4,0,0,d/5]):[
  ['陆家嘴',0,0,3.5,0,0,0,1],
  ['东岸绿道',0,6,4.25,0,0,0,7.2],
  ['陆家嘴滨江',495,7,3.5,3,0,.25,80],
  ['浦东美术馆',900,6,4.25,0,0,.071,152],
  ['外滩',1015,3.5,3,1,-1.37,.167,169],
  ['滨江大道',1368,6,3.75,0,0,0,222],
  ['东昌栈桥',2063,3.1,4,0,0,0,346],
  ['东昌路渡口',2308,6,3.25,3,-.04,-.09,376],
  ['东昌滨江绿地',2701,6,3,0,0,0,458],
  ['杨家渡',3155,5.2,3,1,-.64,.105,533],
  ['老白渡',3584,6,3,0,0,0,605],
  ['艺仓美术馆',4113,6,3.25,1,-.56,.225,695],
  ['张家浜月亮桥',4265,6,4.5,0,0,.014,713],
  ['塘桥渡口',4603,5,3.5,3,.21,-.072,766]
]
const sample=process.argv.includes('--proof')
const fps=24,w=1920,h=1080
const src=fs.readFileSync('Pujiang.html','utf8').match(/const ASSETS=(\{.*?\});/s)[1]
async function film(createWorld,initial){
  const c=document.createElement('canvas')
  const {draw}=await createWorld(c)
  const out=document.createElement('canvas'),g=out.getContext('2d')
  out.width=innerWidth;out.height=innerHeight
  window.shot=(args,t,i)=>{
    const [name,d,v,seconds,mode,yaw,pitch,base]=args
    const u=t/seconds
    const ride={...initial(d+v*t),speed:v}
    const look={intro:i===0?1:0,mode,yaw:yaw+(mode===3||mode===1?.09:0)*(u-.5),pitch,zoom:i===7?55:i===13?49:107,clean:false}
    if(i===0)look.yaw=-.22+.17*u
    if(mode===4)Object.assign(look,{mode:0,west:true,intro:0,yaw:0,magnify:1+.035*u,clean:true})
    draw(ride,look,base+t)
    g.drawImage(c,0,0)
    const gr=g.createLinearGradient(0,840,0,1080)
    gr.addColorStop(0,'#06182300');gr.addColorStop(1,'#071823c9')
    g.fillStyle=gr;g.fillRect(0,840,1920,240)
    g.fillStyle='#d5fb52';g.fillRect(70,948,6,73)
    g.font='bold 21px Arial';g.fillText('SHANGHAI    /    '+(ride.distance/1000).toFixed(2)+' KM',95,965)
    g.fillStyle='#ffffff';g.font='bold 40px Microsoft YaHei';g.fillText(name,93,1019)
    g.fillStyle='#eef4f6';g.font='18px Arial'
    g.fillText('© OpenStreetMap contributors',1618,1034)
    return out.toDataURL('image/jpeg',.95).split(',')[1]
  }
}
const js=(await build({stdin:{contents:`
import {createWorld} from './src/world.js'
import {initial} from './src/route.js'
window.go=(${film.toString()})(createWorld,initial)`,resolveDir:process.cwd()},bundle:true,write:false})).outputFiles[0].text
const br=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']})
const errors=[]
try{
  const p=await br.newPage({viewport:{width:w,height:h}})
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.addScriptTag({content:'const ASSETS='+src+';'+js})
  await p.evaluate(()=>window.go)
  fs.mkdirSync('cache',{recursive:true})
  const enc=sample?null:spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',fps+'','-vcodec','mjpeg','-i','pipe:0','-an','-pix_fmt','yuv420p','-vcodec','libx264','-preset','fast','-crf','17','-movflags','+faststart',bank?'Bund.mp4':'Pujiang.mp4'],{windowsHide:true,stdio:['pipe','ignore','inherit']})
  let frames=0
  for(const [i,s] of scenes.entries()){
    const count=sample?1:Math.round(fps*s[3])
    for(let k=0;k<count;k++){
      const t=sample?s[3]/2:k/fps
      const b=Buffer.from(await p.evaluate(a=>window.shot(...a),[s,t,i]),'base64')
      if(sample)fs.writeFileSync((bank?'cache/bankfilm':'cache/film')+i+'.jpg',b)
      else if(!enc.stdin.write(b))await once(enc.stdin,'drain')
      frames++
    }
    console.log(i,s[0],frames)
  }
  if(enc){
    enc.stdin.end()
    const [code]=await once(enc,'exit');assert.equal(code,0)
  }
  assert.deepEqual(errors,[])
}finally{await br.close()}
