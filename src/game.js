import {riverside,bankStops as piers} from './riverView.js'
import {angles} from '../tools/angles.mjs'
import {createWorld} from './world.js'
import {initial,step,clamp,total,stops} from './route.js'
import {$,tip,hud,openSheet} from './ui.js'

const keys=new Set(),canvas=$('view'),sheet=$('sheet')
let ride=initial(),world,time=0,drag=null
const look={mode:0,yaw:0,pitch:0,zoom:65,clean:false,intro:1}
const resetLook=()=>Object.assign(look,{yaw:0,pitch:0,magnify:1})

let label=''
function updateBank(){
  if(!look.west)look.onPath=false
  if($('eyeLevel').getAttribute('aria-pressed')!==String(!!look.onPath)){
    $('eyeLevel').setAttribute('aria-pressed',String(!!look.onPath))
    $('eyeLevel').textContent=look.onPath?'江面看':'车上看'
    $('bankTitle').nextElementSibling.textContent=look.onPath?'浦西岸线　/　骑手侧望':'浦西岸线　/　随行取景'
  }
  const title=look.west?riverside(ride.distance).name:''
  const state=ride.phase==='ready'?'看外滩':look.west?'回车道':'望江'
  if(label!==state){
    label=state
    $('bank').querySelector('span').textContent=state
    $('bank').setAttribute('aria-label',state)
    $('bank').classList.toggle('active',!!look.west)
    $('bank').setAttribute('aria-pressed',String(!!look.west))
    $('bankPanel').hidden=!look.west
  }
  if(title&&$('bankTitle').textContent!==title)$('bankTitle').textContent=title
  const zoom=(Math.round((look.magnify||1)*10)/10)+'×'
  if(look.west&&$('bankZoom').textContent!==zoom)$('bankZoom').textContent=zoom
}
function bankStart(d,auto=false){
  const paused=ride.phase==='paused'&&!auto
  begin(auto||ride.cruise,d)
  look.west=true
  if(paused)ride.phase='paused'
  hud(ride);updateBank()
  tip('')
}
function skipBank(dir){
  const closest=piers.reduce((a,b)=>Math.abs(ride.distance-b)<Math.abs(ride.distance-a)?b:a)
  const index=(piers.indexOf(closest)+dir+piers.length)%piers.length
  bankStart(piers[index])
}
function toggleBank(){
  if(ride.phase==='finished')return
  if(ride.phase==='ready')return bankStart(910,true)
  leaveView()
  look.west=!look.west
  look.mode=0
  resetLook();updateBank()
  tip(look.west?'两侧箭头切换江景 · 拖动环顾':'骑手视角',2800)
}
function close(){
  sheet.close();keys.clear()
  document.activeElement?.blur()
}
function leaveView(){
  if(!look.shot)return
  delete look.shot
  ride.offset=.67
  resetLook()
  history.replaceState(null,'',location.href.split('#')[0])
}
function showView(){
  const params=new URLSearchParams(location.hash.slice(1))
  if(params.has('bund')){
    const d=Number(params.get('bund'))
    bankStart(Number.isFinite(d)&&d>0?clamp(d,0,total-1):910,true)
    ride.phase='paused'
    hud(ride);tip('望江视角 · 点播放或按空格继续',4400)
    return
  }
  const id=params.get('shot')
  const shot=angles.find(a=>a.sec===Number(id))
  if(!shot)return
  close()
  ride={...initial(shot.d),start:shot.d,offset:shot.offset,phase:'paused'}
  time=shot.sec
  Object.assign(look,{mode:0,intro:0,clean:false,shot,west:false})
  resetLook()
  document.body.classList.remove('clean')
  hud(ride)
  tip('实景复拍 · 拖动环顾，双击回正，继续骑行返回南向',5800)
}
function begin(cruise=false,distance=0){
  leaveView()
  close()
  ride={...initial(distance),start:distance,phase:'riding',cruise}
  Object.assign(look,{mode:0,intro:0,clean:false,west:false})
  document.body.classList.remove('clean')
  resetLook()
  tip(cruise?'自动巡航 · 踩踏或刹车接管':matchMedia('(pointer:coarse)').matches?'按住 ↑ 骑行 · 拖动环顾':'按住 W 踩踏　 S 刹车　 A / D 横移　 拖动环顾',5500)
  hud(ride)
}
function home(){
  leaveView()
  close()
  ride=initial()
  document.body.classList.remove('clean')
  Object.assign(look,{mode:0,intro:1,clean:false,west:false})
  resetLook();hud(ride)
}
function pause(){
  leaveView()
  if(ride.phase==='ready')return begin()
  if(ride.phase==='finished')return
  ride.phase=ride.phase==='paused'?'riding':'paused'
  keys.clear();hud(ride)
}
function cruise(){
  leaveView()
  if(ride.phase==='ready')return begin(true)
  if(ride.phase==='finished')return
  ride.cruise=!ride.cruise
  ride.phase='riding'
  hud(ride)
  tip(ride.cruise?'自动巡航 · 踩踏或刹车接管':'手动骑行')
}
function camera(){
  if(look.west)return toggleBank()
  leaveView()
  if(look.intro)return
  look.mode=(look.mode+1)%4;resetLook()
  tip(['骑手视角','观景视角','俯瞰视角 · 滚轮调整高度','江上跟拍 · 滚轮调整距离'][look.mode])
}
function menu(how){
  keys.clear();drag=null
  if(sheet.open)close()
  else openSheet(how,ride.distance,d=>begin(ride.cruise,d))
}
function visibility(){
  look.clean=!look.clean;document.body.classList.toggle('clean',look.clean)
}
function snap(){
  if(!world)return
  world.draw(ride,{...look,clean:true},time)
  const a=document.createElement('a')
  a.href=canvas.toDataURL('image/jpeg',.96)
  a.download='浦江骑行-'+stops.findLast(([s])=>ride.distance>=s)[1]+'-'+Math.round(ride.distance)+'m.jpg'
  a.click()
  tip('已保存照片',1700)
}
async function full(){
  if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}
const bind=(id,fn)=>$(id).onclick=e=>{e.currentTarget.blur();fn()}
bind('start',()=>begin());bind('again',()=>begin())
bind('stay',()=>{ride.phase='paused';ride.distance=total-.15;hud(ride);tip('拖动环顾 · M 选择取景点')})
bind('location',()=>menu(false));bind('route',()=>menu(false))
bind('help',()=>menu(true));bind('close',close);bind('home',home)
bind('auto',()=>begin(true));bind('cruise',cruise);bind('camera',camera)
bind('bank',toggleBank);bind('bankPrev',()=>skipBank(-1));bind('bankNext',()=>skipBank(1))
bind('eyeLevel',()=>{look.onPath=!look.onPath;resetLook()})
bind('bankZoom',()=>{look.magnify=look.magnify<1.4?1.5:look.magnify<1.9?2:1})
bind('snap',snap);bind('pause',pause);bind('full',full)
if(!document.fullscreenEnabled)$('full').hidden=true
sheet.addEventListener('click',e=>{
  const b=sheet.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()
})
const actions={KeyB:toggleBank,Space:pause,KeyM:()=>menu(false),KeyH:visibility,KeyP:snap,KeyV:camera,KeyF:full,KeyC:cruise,KeyR:()=>begin(),Slash:()=>menu(true)}
const movement={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'}
function press(code){
  if(ride.phase==='ready')begin()
  if(ride.phase==='paused')pause()
  if(movement[code]==='up'||movement[code]==='down')ride.cruise=false
  keys.add(code);hud(ride);tip('')
}
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return
  if(sheet.open){
    if(e.code==='KeyM'||e.code==='Slash')close()
    return
  }
  if(e.code==='Escape'){
    if(look.clean)visibility()
    else resetLook()
    return
  }
  if(e.target instanceof HTMLButtonElement&&e.code==='Space')return
  if(!actions[e.code]&&!movement[e.code])return
  e.preventDefault()
  if(!e.repeat)movement[e.code]?press(e.code):actions[e.code]()
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{keys.clear();drag=null})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&ride.phase==='riding')pause()
})
for(const b of document.querySelectorAll('[data-key]')){
  b.onpointerdown=e=>{
    b.setPointerCapture(e.pointerId);b.classList.add('pressed')
    press(b.dataset.key)
  }
  b.onlostpointercapture=()=>{keys.delete(b.dataset.key);b.classList.remove('pressed')}
  b.oncontextmenu=e=>e.preventDefault()
}
canvas.onpointerdown=e=>{
  if(e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,yaw:look.yaw,pitch:look.pitch}
}
canvas.onpointermove=e=>{
  if(!drag)return
  look.yaw=drag.yaw+(e.clientX-drag.x)*(look.west?.00195:.005)/(look.magnify||1)
  look.pitch=clamp(drag.pitch+(e.clientY-drag.y)*(look.west?.00165:.004)/(look.magnify||1),-1.2,1.3)
}
canvas.onlostpointercapture=()=>drag=null
canvas.ondblclick=resetLook
canvas.onwheel=e=>{
  if(look.mode>=2&&!look.west)look.zoom=clamp(look.zoom+e.deltaY*.16,22,360)
  else if(!look.intro&&!look.shot)look.magnify=clamp((look.magnify||1)*Math.exp(-e.deltaY*.0014),1,look.west?2.4:3.25)
}
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();$('loading').hidden=false
  $('loading').lastElementChild.textContent='图形设备中断，正在恢复'
})
canvas.addEventListener('webglcontextrestored',()=>{$('loading').hidden=true})

let last=performance.now()
function animate(now){
  let dt=clamp((now-last)/1000,0,.12)
  last=now
  if(!sheet.open&&ride.phase!=='paused'){
    time+=dt
    const input={pedal:keys.has('KeyW')||keys.has('ArrowUp'),brake:keys.has('KeyS')||keys.has('ArrowDown'),
      steer:Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))}
    while(dt>0){
      const delta=Math.min(dt,1/60)
      step(ride,input,delta)
      dt-=delta
    }
  }
  hud(ride)
  updateBank()
  world.draw(ride,look,time)
  requestAnimationFrame(animate)
}
async function boot(){
  world=await createWorld(canvas)
  addEventListener("hashchange",showView)
  showView()
  hud(ride)
  animate(performance.now())
  $('loading').hidden=true
}
boot().catch(err=>{
  console.error(err)
  $('loading').lastElementChild.textContent='加载失败，请使用已开启硬件加速的 Chrome 或 Edge。'+err.message
})
