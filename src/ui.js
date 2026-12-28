import {stops,total,position} from './route.js'
import data from '../data/course.json' with {type:'json'}
import city from '../data/city.json' with {type:'json'}

const symbols={
 bank:'M2 20h20M4 17V9h4v8M10 17V6h4v11M12 6V2M16 17v-6h4v6M2 17h20',
 bike:'M5.3 13a4 4 0 1 0 .001 8 4 4 0 1 0 0-8 M18.7 13a4 4 0 1 0 .001 8 4 4 0 1 0 0-8 M5 17l5-9 4 9H5 M14 17l3-9H9 M6.5 5h4 M19 17l-3-13h3',
 play:'M7 4L20 12 7 20Z',pause:'M8 5v14M16 5v14',
 next:'M9 5l7 7-7 7',left:'M15 5l-7 7 7 7',up:'M5 12l7-7 7 7M12 6v14',
 brake:'M4 7h16M4 12h16M4 17h16',
 help:'M12 21a9 9 0 1 1 .01 0 M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2 M12 17h.01',
 close:'M6 6l12 12M18 6 6 18',
 full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
 map:'M2.5 6l6-3 7 3 6-3v15l-6 3-7-3-6 3Z M8.5 3v15M15.5 6v15',
 view:'M2 12C8 2 16 2 22 12 16 22 8 22 2 12Z M12 8.5a3.5 3.5 0 1 1-.01 0',
 snap:'M3 7h4l2-3h6l2 3h4v13H3Z M12 9a4 4 0 1 1-.01 0',
 cruise:'M4 18a9.5 9.5 0 1 1 16 0H4 M12 14l5-6 M12 13a1 1 0 1 1-.01 0 M6 11h1 M9 7l.5.6'
}
export const $=id=>document.getElementById(id)
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(name==='pause'?3.5:1.85)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[name]+'"/></svg>'
for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon)

function drawMap(d){
  const c=$('map').getContext('2d')
  c.setTransform(.223,0,0,.223,349,480)
  c.fillStyle='#233e40';c.fillRect(-1800,-2400,3400,4800)
  function path(arr){
    c.beginPath()
    for(const [x,z] of arr)c.lineTo(x,z)
  }
  c.fillStyle='#145c75'
  for(const ring of data.water){path(ring);c.fill()}
  c.fillStyle='#324d50'
  for(const b of city.b){
    const ring=b[7][0]
    c.beginPath()
    for(let i=0;i<ring.length;i+=2)c.lineTo(ring[i]*.1,ring[i+1]*.1)
    c.fill()
  }
  c.lineJoin=c.lineCap='round'
  c.lineWidth=15;c.strokeStyle='#879495'
  for(const [w,r] of city.r){
    if(w<6)continue
    c.beginPath()
    for(let i=0;i<r.length;i+=2)c.lineTo(r[i]*.1,r[i+1]*.1)
    c.stroke()
  }
  path(data.route);c.lineWidth=44;c.strokeStyle='#132a32';c.stroke()
  c.lineWidth=24;c.strokeStyle='#d5fb52';c.stroke()
  c.textAlign='center';c.textBaseline='middle'
  stops.forEach(([s],i)=>{
    const [x,z]=position(s)
    c.beginPath();c.arc(x,z,68,0,Math.PI*2);c.fillStyle='#d5fb52';c.fill()
    c.fillStyle='#0c282e';c.font='bold 80px Arial';c.fillText(i+1,x,z)
  })
  c.beginPath();c.arc(...position(d),88,0,Math.PI*2);c.strokeStyle='white';c.lineWidth=12;c.stroke()
  c.fillStyle='#fcfbfa';c.font='bold 84px Microsoft YaHei'
  c.fillText('陆家嘴',180,-1630);c.fillText('塘桥',365,1740)
  c.fillStyle='#a2d5ea';c.font='66px Microsoft YaHei'
  c.fillText('黄 浦 江',-89,327);c.fillText('外 滩',-1190,-995)
  c.fillText('北外滩',-890,-1950)
  c.fillText('十六铺',-801,-92)
  c.fillText('老码头',71,1190)
  c.strokeStyle='#9ababd';c.lineWidth=13
  path([[-1373,-1646],[-1344,-1750]]);c.stroke()
}
const rideVideo='Z2wpS-8cDXQ',walkNorth='52kYq49aEZU',walkSouth='2xS-VNzMEXs'
const references=[
  [rideVideo,855],[walkNorth,330],[rideVideo,737],[rideVideo,657],[rideVideo,547],
  [walkNorth,2718],[rideVideo,262],[rideVideo,174],[rideVideo,134],[walkSouth,1458]
]
export function openSheet(how,d,jump){
  $('atlas').hidden=how;$('how').hidden=!how
  $('sheet').querySelector('h2').textContent=how?'骑行指南':'陆家嘴 → 塘桥'
  if(!how){
    $('list').replaceChildren()
    drawMap(d)
    const current=stops.findLastIndex(([s])=>s<=d)
    stops.forEach(([s,name,label],i)=>{
      const b=document.createElement('button')
      b.title=label
      b.innerHTML='<em>'+String(i+1).padStart(2,'0')+'</em>'+name+'<small>'+(s/1000).toFixed(2)+' km</small>'
      b.classList.toggle('current',current===i)
      b.onclick=()=>jump(s)
      const row=document.createElement('div'),video=document.createElement('a')
      const [id,t]=references[i]
      video.href='https://www.youtube.com/watch?v='+id+'&t='+t+'s'
      video.target='_blank';video.rel='noopener noreferrer'
      video.textContent='实拍 ↗'
      video.title=name+'附近实拍 · '+(id===rideVideo?'反向骑行':'步行')+' '+format(t)+' · YouTube'
      video.setAttribute('aria-label',video.title)
      row.append(b,video)
      $('list').append(row)
    })
  }
  $('sheet').showModal()
}
let hintEnd=0
export function tip(text,ms=3000){
  $('hint').textContent=text
  hintEnd=performance.now()+ms
}
export const format=seconds=>[Math.floor(seconds/60),Math.floor(seconds%60)].map(i=>String(i).padStart(2,'0')).join(':')
let lastPhase,lastPlace=-1
export function hud(ride){
  const {phase,distance,speed,seconds,cruise}=ride
  if(phase!==lastPhase){
    document.body.dataset.phase=phase
    $('pause').innerHTML=icon(phase==='riding'?'pause':'play')
    if(phase==='finished')$('score').textContent=(ride.skipped?'分段体验':'全程骑行')+'　'+((distance-(ride.start||0))/1000).toFixed(2)+' km　'+format(seconds)
    if(phase==='paused')tip('已暂停 · 点播放或按空格继续',Infinity)
    if(lastPhase==='paused'&&phase!=='paused')tip('')
    lastPhase=phase
  }
  if(performance.now()>hintEnd&&$('hint').textContent)$('hint').textContent=''
  const i=stops.findLastIndex(([s])=>distance>=s)
  if(i!==lastPlace){
    $('kmMark').textContent=String(i+1).padStart(2,'0')
    $('place').textContent=stops[i][1]
    lastPlace=i
  }
  $('cruise').classList.toggle('active',cruise)
  $('cruise').setAttribute('aria-pressed',String(cruise))
  const values={speed:(speed*3.6).toFixed(1),distance:(distance/1000).toFixed(2)+' / '+(total/1000).toFixed(2)+' km',clock:format(seconds)}
  for(const [key,value] of Object.entries(values)){
    if($(key).textContent!==value)$(key).textContent=value
  }
  $('fill').style.transform='scaleX('+distance/total+')'
}
