import * as T from 'three'
import {art, lambert, Props, Surface, random} from './mesh.js'
import {frame, point} from './route.js'
import {reflectiveGlass} from './facades.js'

// Distance, facade span and setback from the OSM riverside frontages.
const terraces = [
  [1366.5, 15.4, 13.65, '滨江咖啡', 'RIVERSIDE COFFEE', 0x294d43],
  [1531.6, 12.4, 14.18, '滨江茶室', 'RIVERSIDE TEA', 0x584236]
]

const iron = 0x3c3834, timber = 0xa77248, ivory = 0xe6deca

function parasol(props, fabric, x, z, folded) {
  const pole = [x, 3.01, z]
  props.beam([x,.08,z], pole, .031, iron)
  props.box([x, .15, z],.47,.09,.47,0x57514b)
  props.beam(pole, [x, 3.12, z],.043,0x6b4331)
  function edge(i, radius, y) {
    const theta = i*Math.PI/4
    return [x+radius*Math.cos(theta),y,z+radius*Math.sin(theta)]
  }
  for (let i=0;i<8;i++) {
    const h = folded ? 1.06 : 2.48, r = folded ? .23 : 1.43
    const p = edge(i, r, h), q = edge(i+1,r,h)
    if(folded){
      const pleat=j=>[
        edge(j,.049,3.02),edge(j,.156,2.78),edge(j,.12,2.09),edge(j,.19,1.4),
        edge(j,j%2?.247:.18,h+(j%2)*.077)
      ]
      const a=pleat(i),b=pleat(i+1)
      fabric.strip(a.map((pt,k)=>[pt,b[k],0,k*.25,1]))
      continue
    }
    fabric.strip([[pole,p,0,0,1],[pole,q,0,1,1]])
    fabric.strip([[p,edge(i,r,h-.12),0,0,1],[q,edge(i+1,r,h-.12),0,1,1]])
    props.beam([x,2.935,z],p,.014,0x99403c)
    props.beam([x,2.29,z],edge(i,.74,2.69),.015,iron)
  }
  if (folded) props.beam([x,2.06,z],[x,2.14,z],.132,0x67242a)
}

function seating(p,x,z,angle) {
  p.beam([x,.15,z],[x,.93,z],.049,iron)
  p.box([x,.2,z],.38,.07,.38,iron)
  p.box([x,.94,z],.83,.069,.84,timber,angle)
  for (const side of [-1,1]) {
    const place = (u,y,v)=>[x+u*Math.cos(angle)+v*Math.sin(angle),y,z-u*Math.sin(angle)+v*Math.cos(angle)]
    for (const k of [-1,1]) for (const j of [-1,1]) {
      p.beam(place(side*(.81+j*.21),.128,k*.21),place(side*(.81+j*.175),.56,k*.18),.02,iron)
      if (j===1) p.beam(place(side*.985,.56,k*.18),place(side*1.06,1.03,k*.18),.021,iron)
    }
    p.box(place(side*.81,.58,0),.42,.056,.47,0xbd8154,angle)
    for (let j=0;j<3;j++) p.box(place(side*(1.033+j*.017),.81+j*.085,0),.035,.061,.45,0xae7146,angle)
  }
}

// Cut-out stems in crossing strips give the planters depth at cycling height.
function flowers(){
  const rand=random(734)
  const tex=art(512,256,(c,w,h)=>{
    for(let i=0;i<126;i++){
      const ax=24+rand()*(w-48),top=32+rand()*142
      const bx=26+rand()*(w-52),ink=['#456129','#708630','#779a43','#34531e','#63823b'][i%5]
      c.strokeStyle=ink;c.lineWidth=2
      c.beginPath();c.moveTo(bx,h);c.lineTo(ax,top);c.stroke()
      for(let j=0;j<6;j++){
        const u=rand()
        c.fillStyle=ink
        c.beginPath()
        c.ellipse(ax+(bx-ax)*u,top+(h-top)*u,6+rand()*9,3+rand()*3,rand()*3,0,Math.PI*2)
        c.fill()
      }
      if(i%3===0){
        c.fillStyle=['#f4b937','#ce3a26','#f5e8be'][i%8%3]
        for(let j=0;j<5;j++){
          c.beginPath()
          c.arc(ax+Math.cos(j*1.257)*6,top+Math.sin(j*1.257)*6,4.8,0,Math.PI*2)
          c.fill()
        }
      }
    }
  })
  const mat=lambert(0xffffff,tex)
  mat.alphaTest=.39
  return mat
}
function planter(p,x,z,rand,bloom) {
  const small=!!bloom
  const wide=small?.94:1.84
  for(let i=0;i<4;i++)p.box([x,.29+i*.095,z],wide,.089,.49,0xf0efeb)
  for(const s of [-1,1])p.box([x+s*wide*.32,.196,z],.085,.106,.38,iron)
  p.box([x,.594,z],wide-.052,.04,.45,0x49382e)
  if(bloom){
    for(const side of [-1,0,1]){
      const delta=side===0?.23:0, back=side*.18
      const level=.98+rand()*.26
      bloom.strip([[[x-.57,.566,z+back+delta],[x+.57,.566,z+back-delta],0,0,1],
                   [[x-.57,level,z+back+delta],[x+.57,level,z+back-delta],0,1,1]])
    }
    return
  }
  const tone=rand()>.5?0xe4b631:0xac4440
  for(let i=0;i<22;i++){
    const a=x+(rand()-.5)*wide*.93,b=z+(rand()-.5)*.38,h=.64+rand()*.25
    const tip=[a+(rand()-.5)*.29,h,b+(rand()-.5)*.25]
    p.beam([a,.58,b],tip,.16,rand()>.5?0x577538:0x3e542e,.104)
    if(rand()>.36)p.box(tip,.066,.041,.075,rand()>.27?tone:0xf2e1c4,rand()*2)
  }
}

function facadePanel(group,map,x,y,z,w,h){
  const mat=new T.MeshBasicMaterial({map,alphaTest:.2})
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  panel.rotation.y=Math.PI
  panel.position.set(x,y,z)
  group.add(panel)
  return panel
}

function windowStrip(group,scene,w,h,y,z) {
  const map=art(1024,256,(c,width,height)=>{
    const gradient=c.createLinearGradient(0,0,0,256)
    gradient.addColorStop(0,'#151e23')
    gradient.addColorStop(.43,'#46585b')
    gradient.addColorStop(1,'#25343b')
    c.fillStyle=gradient
    c.fillRect(0,0,width,height)
    for(let i=0;i<8;i++){
      const x=128*i
      c.fillStyle=i%3?'#a2bac01d':'#2020236a'
      c.fillRect(x,0,126,256)
      c.fillStyle='#e5d7bb3d'
      c.fillRect(x+4,1,4,248)
      c.fillStyle='#0c1c21'
      c.fillRect(x,0,4,256)
      if(i%3){
        c.fillStyle='#f8c07986'
        c.fillRect(x+24,27,61,2)
        c.fillRect(x+27,31,55,1)
      }else{
        c.fillStyle='#dfd4b833'
        for(let j=0;j<8;j++)c.fillRect(x+8+j*5,5,2,224)
      }
    }
    c.fillStyle='#243039'
    c.fillRect(0,215,1024,14)
    c.fillRect(0,47,1024,5)
  })
  map.wrapS=T.RepeatWrapping
  map.repeat.x=Math.max(1,Math.round(w/10.6))
  const mat=reflectiveGlass(lambert(0xffffff,map),scene)
  const pane=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  pane.position.set(0,y,z)
  pane.rotation.y=Math.PI
  pane.receiveShadow=true
  group.add(pane)
}

// Ochre gables on the riverside, after the short ramp in the northbound video.
function gables(scene){
  const group=new T.Group(),p=new Props(),roof=new Surface()
  const {dx,dz}=frame(1406)
  group.position.fromArray(point(1406))
  group.rotation.y=Math.atan2(-dz,dx)
  group.name='滨江大道 · 黄墙山花'
  const ochre=0xdca14e, width=6.4, front=5.7
  p.box([0,2.23,16.91],32,4.46,22.3,ochre)
  p.box([0,.19,front],32,.4,.32,0xc2b9a7)
  // Finish both side returns so riders looking toward the river near d=1441 see articulated masonry instead of a blank wall.
  for(const s of [-1,1]){
    const sx=s*16
    p.box([sx,.19,16.91],.34,.4,22.4,0xc2b9a7)
    p.box([sx,4.16,16.91],.22,.12,22.42,ivory)
    p.box([sx,4.38,16.91],.28,.16,22.48,0xb4afa2)
    for(let k=0;k<4;k++){
      const sz=9.15+k*5.15
      p.box([sx+s*.06,2.2,sz],.12,2.45,3.15,0x27363d)
      p.box([sx+s*.09,2.2,sz],.08,2.45,.09,iron)
      p.box([sx+s*.09,2.92,sz],.08,.09,3.15,iron)
      p.box([sx+s*.11,.94,sz],.2,.12,3.4,ivory)
      p.box([sx+s*.11,3.47,sz],.2,.12,3.36,ivory)
    }
    for(let k=0;k<=4;k++)p.box([sx+s*.05,2.23,6.57+k*5.15],.22,4.42,.38,0xd09545)
  }
  windowStrip(group,scene,31.7,3.48,2.07,front)
  const face=new Surface()
  for(let i=-2;i<=2;i++){
    const x=i*width
    const upper=[x,6.3,front]
    const left=[x-3.2,4.42,front],right=[x+3.2,4.42,front]
    face.strip([[left,right,0,0,1],[upper,upper,0,1,1]])
    for(const k of [-1,1]){
      const e=x+k*3.2
      p.box([e,2.27,front],.37,4.5,.37,ochre)
      p.beam([e,4.45,front-.36],[x,6.34,front-.36],.23,ivory,.21)
      p.beam([e,4.29,front-.28],[x,6.18,front-.28],.17,0xb4afa2,.05)
      roof.strip([[[e,4.44,front-.32],[x,6.34,front-.32],0,0,1],
                  [[e,4.44,28.4],[x,6.34,28.4],0,1,1]])
    }
    p.beam([x,5.05,front],[x,5.05,front-.09],.34,0x383d40)
    for(let k=-2;k<=2;k++)p.box([x,5.05+k*.096,front-.102],.6-Math.abs(k)*.055,.025,.046,0x676f70)
    p.box([x,4.1,front-.1],6.4,.058,.072,ivory)
    p.box([x,3.81,front-.07],6.07,.1,.082,iron)
    for(let k=-1;k<=1;k++)p.box([x+k*1.51,2.09,front-.06],.05,3.38,.083,iron)
  }
  const tile=art(256,1024,c=>{
    c.fillStyle='#a15839';c.fillRect(0,0,256,1024)
    for(let i=0;i<16;i++){
      c.fillStyle='#50282191';c.fillRect(i*16,0,4,1024)
      c.fillStyle='#e2a57c';c.fillRect(i*16+4,0,2,1024)
    }
    c.fillStyle='#733417'
    for(let j=0;j<80;j++)c.fillRect(0,j*12.8,256,1.4)
  })
  face.finish(group,lambert(ochre),true)
  roof.finish(group,lambert(0xffffff,tile),true)
  p.finish(group)
  scene.add(group)
}

function menu(group,p,x,index){
  const label=art(224,304,(c,w,h)=>{
    c.fillStyle=['#245953','#965742','#caa143'][index]
    c.fillRect(0,0,w,h)
    c.fillStyle='#fff4d7'
    c.font='bold 26px "Microsoft YaHei"'
    c.fillText(['午间套餐','咖啡 · 甜点','今日推荐'][index],23,42)
    c.font='italic 18px Georgia'
    c.fillText('Riverside Kitchen',24,68)
    c.beginPath();c.arc(110,163,75,0,Math.PI*2);c.fill()
    for(let i=0;i<48;i++){
      c.fillStyle=['#b35725','#6b792d','#dbab5b','#993822'][i%4]
      c.beginPath();c.arc(110+Math.cos(i)*i,163+Math.sin(i)*i,13,0,Math.PI*2);c.fill()
    }
    c.fillStyle='#fef5e5'
    for(let i=0;i<3;i++)c.fillRect(20,254+i*9,172-i*16,2)
  })
  const z=2.87
  for(const side of [-1,1]){
    for(const dir of [-1,1])p.beam([x+side*.34,.15,z+dir*.26],[x+side*.34,1.13,z],.024,iron,.031)
  }
  const m=facadePanel(group,label,x,.684,z-.159,.66,.9)
  m.rotateX(-.255)
}

function restaurant(scene,rand,potFlowers,d,w,title,sub,style){
  const group=new T.Group(),p=new Props(),fabric=new Surface(),fence=new Surface()
  const bloom=new Surface()
  const {dx,dz}=frame(d)
  group.position.fromArray(point(d))
  group.rotation.y=Math.atan2(-dz,dx)
  group.name='滨江露台 · '+title
  const z=6.42, color=[0x754032,0x9a4936,0x413434,0x303232][style]
  p.box([0,2.13,z+7],w,4.26,13.96,0x473e37)
  p.box([0,4.21,z+6.75],w+.075,.17,14.58,0x372923)
  p.box([0,3.83,z-.46],w,.67,.21,color)
  p.box([0,3.48,z-.44],w,.063,.25,0x262c2a)
  p.box([0,3.44,z-.58],w,.027,.02,0xf1d9aa)
  p.box([0,.06,4.67],w,.182,3.71,0x614331)
  for(let i=0;i<22;i++)p.box([0,.156,z-i*.169],w,.039,.16,i%3?0x836046:0x73513c)
  windowStrip(group,scene,w-.18,3.28,1.82,z-.06)
  const count=Math.round(w/1.48)
  for(let i=0;i<=count;i++){
    const t=(i/count-.5)*w
    p.box([t,1.82,z-.11],.105,3.37,.16,iron)
    if(i===Math.floor(count/2))for(const j of [-1,1])p.box([t+.19*j,1.46,z-.23],.032,.72,.05,ivory)
  }
  const sign=art(1536,135,(c,a,b)=>{
    c.fillStyle='#f3ead6'
    c.textAlign='center'
    c.font='bold 90px "Microsoft YaHei"'
    c.fillText(title,a*.5,92)
    c.font='43px Georgia'
    c.fillText(sub,a*.78,86)
  })
  facadePanel(group,sign,0,3.83,z-.57,Math.min(w,7.9),.62)
  if(style===1){
    const plaid=art(512,128,c=>{
      c.fillStyle='#ffdbaf';c.fillRect(0,0,512,128)
      c.fillStyle='#aa2a1eac'
      for(let j=0;j<32;j++)c.fillRect(16*j,0,8,128)
      for(let j=0;j<8;j++)c.fillRect(0,16*j,512,8)
    })
    facadePanel(group,plaid,0,3.03,z-.51,w,.84)
  }else if(style===2){
    const strips=art(1152,320,c=>{
      const words=['海鲜','烧烤','日料','拉面','锅物','冷饮','和食','刺身','煎物','寿司','串烧','甜点']
      c.font='bold 74px KaiTi, "Microsoft YaHei"'
      for(let i=0;i<12;i++){
        c.fillStyle='#f5e6d2'
        c.fillRect(i*96+3,0,90,320)
        c.fillStyle=i%3?'#594531':'#b32a20'
        for(let j=0;j<2;j++)c.fillText(words[i][j],i*96+12,127+j*115)
      }
    })
    facadePanel(group,strips,0,3,z-.57,w-.3,1.03)
  }else{
    p.box([0,3.21,z-.42],w,.52,.17,style===3?0x935127:0x312926)
  }
  const n=Math.round(w/3.7),spacing=w/n
  for(let i=0;i<n;i++){
    const x=-w/2+(i+.5)*spacing
    const opening=style===2||i===Math.floor(n/2)
    if(!opening){
      parasol(p,fabric,x+.89,3.57,true)
      const left=x-spacing/2+.05,right=x+spacing/2-.05
      p.box([x,.265,3.04],spacing-.06,.21,.11,iron)
      p.box([x,1.18,3.04],spacing-.06,.062,.086,0x51483d)
      for(const q of [left,right])p.box([q,.686,3.04],.075,1.04,.09,0x55585b)
      fence.strip([[[left,.34,3.04],[right,.34,3.04],0,0,1],[[left,1.15,3.04],[right,1.15,3.04],0,1,1]])
      for(const side of [-1,1])planter(p,x+side*spacing*.25,2.54,rand,bloom)
    }
    seating(p,x,4.54,(rand()-.5)*.41)
  }
  if(style===2)for(let i=0;i<3;i++)menu(group,p,1.14+i*.75,i)
  const mat=new T.MeshPhongMaterial({color:0x497078,specular:0xbbbbaa,transparent:true,opacity:.46,depthWrite:false,side:T.DoubleSide})
  fence.finish(group,mat)
  bloom.finish(group,potFlowers)
  fabric.finish(group,lambert(0x8c263f),true)
  p.finish(group)
  scene.add(group)
}

function storefront(p,group,w,z,name,subtitle,color) {
  p.box([0,1.99,z],w,3.83,.34,iron)
  const count = Math.round(w/1.32), unit=w/count
  for (let i=0;i<count;i++) {
    const x = (i+.5)*unit-w/2
    p.box([x,1.56,z-.18],unit-.066,2.77,.05,i%3 ? 0x335157 : 0x46636a)
    p.box([x,2.61,z-.222],unit-.05,.055,.053,iron)
    p.box([x,.36,z-.218],unit-.05,.26,.055,timber)
    p.box([x+.17,1.99,z-.216],unit*.36,1.09,.014,0x4b6868)
  }
  p.box([0,3.945,z-.22],w,.97,.23,color)
  const sign = art(1024,160,(c)=>{
    c.fillStyle='#'+color.toString(16).padStart(6,'0')
    c.fillRect(0,0,1024,160)
    c.fillStyle='#fff2d6'
    c.textAlign='center'
    c.font='600 76px "Microsoft YaHei", sans-serif'
    c.fillText(Array.from(name).join(' '),512,86)
    c.font='28px Georgia, serif'
    c.fillText(Array.from(subtitle).join(' '),512,134)
    c.fillRect(50,74,192,2)
    c.fillRect(782,74,192,2)
  })
  const label=new T.Mesh(new T.PlaneGeometry(6,.94),new T.MeshBasicMaterial({map:sign}))
  label.rotation.y=Math.PI
  label.position.set(0,3.945,z-.346)
  group.add(label)
  const strips=Math.round(w/.28), canopy=new Surface()
  for(let i=0;i<strips;i++){
    const x=(i+.5)*w/strips-w/2, cloth=i%2 ? ivory : color
    p.box([x,2.86,z-1.924],w/strips,.22,.048,cloth)
  }
  const awning=art(strips*8,8,c=>{
    for(let i=0;i<strips;i++) {
      c.fillStyle=i%2 ? '#e6deca' : '#'+color.toString(16).padStart(6,'0')
      c.fillRect(i*8,0,8,8)
    }
  })
  canopy.strip([
    [[-w/2,3.45,z-.14],[w/2,3.45,z-.14],0,0,1],
    [[-w/2,2.96,z-1.92],[w/2,2.96,z-1.92],0,1,1]
  ])
  canopy.finish(group,lambert(0xffffff,awning),true)
  for (const s of [-1,1]) {
    p.beam([s*(w/2-.18),2.34,z-.2],[s*(w/2-.18),2.96,z-1.9],.028,iron)
  }
}

export function addCafe(scene) {
  const rand=random(462)
  const red=lambert(0xa92f3a)
  gables(scene)
  const potFlowers=flowers()
  for(const row of [
    [1727.5,22.8,'滨江餐厅','TERRACE',0],
    [1767,19.95,'江畔西餐','BISTRO',1],
    [1781,7.95,'居酒屋','DINING',2],
    [1796.5,22.95,'滨江咖啡','CAFE & BAR',3]
  ])restaurant(scene,rand,potFlowers,...row)
  for (const [d,width,wall,name,subtitle,color] of terraces) {
    const group = new T.Group(), p = new Props(), fabric = new Surface()
    const {dx,dz} = frame(d)
    group.name=name
    group.position.fromArray(point(d))
    group.rotation.y=Math.atan2(-dz,dx)
    const depth=wall-6.49
    p.box([0,-.03,wall-depth/2],width,.16,depth,0x674931)
    for (let i=0;i<depth/.18-1;i++) p.box([0,.076,wall-.14-i*.18],width,.055,.171,rand()>.53?0x876248:0x916e4f)
    storefront(p,group,width,wall,name,subtitle,color)
    const count=Math.floor(width/3.5)
    for (let i=0;i<count;i++) {
      const x=(i+.5)*width/count-width/2
      const z=wall-3.29
      parasol(p,fabric,x,z,(i+count)%3===0)
      seating(p,x,z,(rand()-.5)*.54)
      if(i!==Math.floor(count/2)) planter(p,x,6.97,rand)
    }
    fabric.finish(group,red,true)
    p.finish(group)
    scene.add(group)
  }
}
