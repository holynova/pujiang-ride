import {chromium} from 'playwright-core'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {notes} from './plates.mjs'
import {angles} from './angles.mjs'
import assert from 'node:assert/strict'
const dir='docs/comparison/'
const poses=JSON.parse(readFileSync(dir+'cameras.json','utf8')).sort((a,b)=>a.d-b.d)
const id='Z2wpS-8cDXQ'
const video='https://www.youtube.com/watch?v='+id
const pad=i=>String(i).padStart(2,'0')
const img=path=>'data:image/jpeg;base64,'+readFileSync(path).toString('base64')
let retained
function reference(sec){
 const file='cache/reference/'+id+'-'+sec+'.jpg'
 if(existsSync(file))return img(file)
 // A checkout that kept Compare.html can be recaptured without web access.
 if(!retained&&existsSync('Compare.html')){
   const body=readFileSync('Compare.html','utf8').split('const plates=')[1].split('\nconst $=')[0]
   retained=new Map(JSON.parse(body).map(p=>[p.sec,p.real]))
 }
 const data=retained?.get(sec)
 if(!data)throw Error('Rebuild requires the reference still at '+file+' or the previous Compare.html.')
 return data
}
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
try{
 const p=await browser.newPage({viewport:{width:2672,height:1024}})
 const shots=[]
 let list='# 陆家嘴至塘桥 · 实景与游戏复拍\n\n在项目根目录打开 [交互图集](../../Compare.html)，可拖动分界线或回到游戏查看机位。左图取自阿为逛世界 Wei’s Travel 的[《上海浦江东岸滨江骑行道秀美春天之行》]('+video+')，2021 年发布。原片版权归作者，截帧只作本地场景核对。游戏使用 © OpenStreetMap contributors 数据。\n\n视频自南向北，本表按游戏里程从北向南排。位置与视角通过路缘消失点、建筑边线、桥头和绿化带人工估计，无逐帧 GPS 或镜头标定。方位角从正北顺时针计，正俯仰为向上。完整参数见 [cameras.json](cameras.json)。\n\n| 对比图 | 里程 | 原片 | 方位角 | 俯仰 | 垂直视场 | 观察差异 |\n|---|---|---|---|---|---|---|\n'
 assert.equal(poses.length,angles.length)
 for(const [i,s] of poses.entries()){
  const {d,sec,fov,azimuth,pitch,eye}=s
  const [place,topic,note,gap]=notes[sec]
  const code=pad(i+1),km=(d/1000).toFixed(3)
  const stamp=pad(Math.floor(sec/60))+':'+pad(sec%60)
  const url=video+'&t='+sec+'s',file=code+'-'+sec+'s.jpg'
  const real=reference(sec)
  const game=img('cache/game/'+sec+'.jpg')
  const title=place+' · '+topic
  const plate=`<!DOCTYPE html><meta charset="utf-8"><style>
    *{box-sizing:border-box;margin:0}body{font-family:"Microsoft YaHei",sans-serif;color:#eef3ed;background:#111b20;padding:0 42px}
    header,footer,.row,section{display:flex;align-items:center;justify-content:space-between}
    header{height:106px;font-size:33px;font-weight:600}
    header small{font:500 23px Arial;color:#9db0b3;letter-spacing:2px}
    span{color:#cbf466}em{font:600 32px Arial;color:#cbf466;font-style:normal;padding-right:17px}
    h1{font-size:42px;letter-spacing:1px}
    section{height:57px;background:#213036;padding:0 20px;font-size:25px}
    section b{font-size:26px}section i{font:normal 23px Arial;color:#d2dede}
    article{width:1280px}img{display:block;width:1280px;height:720px}
    footer{height:84px;font-size:26px}
    .foot{border-top:1px solid #304146;padding-top:15px;font-size:21px;color:#a5b8bd}
    </style>
    <header><h1><em>${code}</em> ${title}</h1><div><small>PUJIANG RIDE &nbsp; / &nbsp; SHANGHAI</small>　<span>${km} km</span></div></header>
    <div class="row"><article><section><b>实景　${stamp}</b><i>Wei’s Travel &nbsp; / &nbsp; 2021</i></section><img src="${real}"></article>
    <article><section><b>游戏　近似同机位</b><div>方位 ${Math.round(azimuth)}°　俯仰 ${pitch}°　垂直视场 ${fov}°</div></section><img src="${game}"></article></div>
    <footer><div><span>对照　</span>${note}</div><div>${gap}</div></footer>
    <div class="row foot"><div>实拍 © 阿为逛世界 Wei’s Travel　 /　YouTube　${id}　${stamp}　　仅供场景研究</div><div>机位据画面估计，无原始定位及镜头标定　　地图 © OpenStreetMap contributors</div></div>`
  await p.setContent(plate)
  await p.evaluate(()=>Promise.all(Array.from(document.images,m=>m.decode())))
  assert(await p.evaluate(()=>document.body.scrollHeight<=1024&&document.body.scrollWidth<=2672&&[...document.querySelectorAll('footer>div')].every(d=>d.getBoundingClientRect().height<55)),title+' text overflow')
  await p.screenshot({path:dir+file,quality:95})
  list+='| ['+code+' '+title+']('+file+') | '+d+' m | ['+stamp+']('+url+') | '+azimuth+'° | '+pitch+'° | '+fov+'° | '+gap+' |\n'
  shots.push({code,title,place,topic,note,gap,km,stamp,file,url,azimuth,pitch,fov,eye,sec,real,game})
 }
 writeFileSync(dir+'README.md',list)
 const tpl=readFileSync('tools/gallery.html','utf8')
 writeFileSync('Compare.html',tpl.replace('/*PLATES*/',()=>JSON.stringify(shots)))
 const rows=[1081,740,657,139].map(sec=>shots.find(s=>s.sec===sec))
 await p.setViewportSize({width:1536,height:800})
 await p.setContent(`<!DOCTYPE html><meta charset="utf-8"><style>
   body{margin:0;background:#101a1e;color:#edf4ed;font:23px "Microsoft YaHei";padding:0 26px}
   header,footer,section,div{display:flex;justify-content:space-between;align-items:center}
   header{height:96px;font-weight:700;font-size:38px;letter-spacing:1px}
   header span{font:24px Arial;color:#c9f365}section{height:57px;border-top:1px solid #3a4849}
   img{width:738px;height:415px;object-fit:fill;display:block}
   em{font:bold 21px Arial;color:#cbf466;padding-right:16px}
   i{font:21px Arial;color:#bfccca}footer{height:75px;font-size:18px;color:#b8c5c4}
  </style><header>浦江骑行　陆家嘴至塘桥<span>SHANGHAI　/　4.67 KM</span></header>
  ${rows.map(s=>`<section><div><em>${s.stamp}</em>实景　 ${s.title}</div><div>游戏　近似同机位　<i>${s.km} km</i></div></section><div><img src="${s.real}"><img src="${s.game}"></div>`).join('')}
  <footer>实景 © 阿为逛世界 Wei’s Travel　/　2021　　地图 © OpenStreetMap contributors <span>据视频画面估计视角　·　仅供场景核对</span></footer>`)
 await p.evaluate(()=>Promise.all([...document.images].map(m=>m.decode())))
 await p.screenshot({path:'docs/field-sheet.jpg',fullPage:true,quality:94})
 console.log('Rendered '+shots.length+' plates')
}finally{await browser.close()}
