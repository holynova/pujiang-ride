import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { point,frame,curvature,total,clamp } from './route.js'

const palettes=[
  [0xf35324,0xf3ead9,0x193447,0xd59b74],
  [0x149291,0xb6f544,0xcbd9dc,0xcd8b64],
  [0x295798,0xe5eeff,0xebb03b,0xb77553],
  [0xf4eed9,0xca2a4a,0xad2134,0xe0a785]
]
const v=(...xyz)=>new T.Vector3(...xyz)
const black=0x181c22, rubber=0x131619, silver=0xa5afb7, shorts=0x22273a
const up=v(0,1,0),tau=2*Math.PI
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.63})

function contactShadow(){
  const grid=64,pixels=new Uint8Array(grid*grid*4)
  for(let j=0;j<grid;j++)for(let i=0;i<grid;i++){
    const x=(i+0.5)/grid*2.24-1.12,z=(j+0.5)/grid*1.12-.56
    const body=.24*Math.exp(-x*x*3.4-z*z*18)
    const wheels=.53*Math.exp(-((Math.abs(x)-.506)**2)*68-z*z*220)
    pixels[4*(j*grid+i)+3]=255*(body+wheels)
  }
  const map=new T.DataTexture(pixels,grid,grid)
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
}

function parts(){
  const list=[]
  function append(g,color,p,q){
    if(q)g.applyQuaternion(q)
    g.translate(...p)
    const rgb=new T.Color(color),values=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<values.length;i+=3)rgb.toArray(values,i)
    g.setAttribute('color',new T.BufferAttribute(values,3))
    list.push(g)
  }
  function tube(a,b,r,color,r2=r,sides=8){
    const dir=v(...b).sub(v(...a))
    const g=new T.CylinderGeometry(r2,r,dir.length(),sides)
    append(g,color,v(...a).addScaledVector(dir,.5),new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
  }
  function oval(p,x,y,z,color,tilt=0){
    append(new T.SphereGeometry(1,14,10).scale(x,y,z).rotateZ(tilt),color,p)
  }
  function ring(p,r,width,color,steps=48){
    append(new T.TorusGeometry(r,width,8,steps),color,p)
  }
  function make(parent){
    const mesh=new T.Mesh(mergeGeometries(list),material)
    mesh.castShadow=true
    mesh.receiveShadow=true
    parent.add(mesh)
    return mesh
  }
  return {tube,oval,ring,make}
}

// The local bike faces +X, with the crank axle at (0, .304, 0).
function wheel(parent,x,trim){
  const m=parts()
  m.ring([0,0,0],.327,.014,rubber)
  m.ring([0,0,0],.306,.014,0x303741)
  m.ring([0,0,0],.319,.003,0xa49573)
  m.tube([0,0,-.05],[0,0,.05],.018,black)
  m.ring([0,0,-.042],.074,.005,silver,24)
  for(let i=0;i<20;i++){
    const a=i*tau/20
    m.tube([0,0,i%2?.032:-.032],[.3*Math.cos(a),.3*Math.sin(a),0],.00155,0x676f76,.00155,4)
    if(i%10===0)m.tube([0,0,0],[.071*Math.cos(a),.071*Math.sin(a),-.042],.006,silver)
  }
  for(const side of [-1,1])m.oval([.307,0,side*.014],.006,.035,.002,trim)
  const body=m.make(parent)
  body.position.set(x,.341,0)
  return body
}

function chassis(m,paint,trim){
  const bb=[0,.304,0],head=[.435,.743,0],fork=[.474,.587,0],seat=[-.147,.785,0]
  m.tube(bb,seat,.023,paint,.016)
  m.tube(seat,head,.017,paint,.022)
  m.tube(bb,fork,.03,paint,.024)
  m.tube(fork,head,.025,paint,.022)
  m.tube(seat,[-.187,.93,0],.014,black)
  m.oval([-.155,.924,0],.127,.022,.065,black)
  m.tube(head,[.406,.865,0],.016,black)
  m.tube([.406,.865,0],[.5,.889,0],.016,black)
  m.tube([.5,.889,-.195],[.5,.889,.195],.014,rubber)
  m.tube([-.014,.479,0],[.143,.568,0],.035,0xe8e9e2)
  m.tube([.143,.568,0],[.163,.58,0],.029,trim,.016)
  m.ring([0,.304,.062],.093,.007,silver,28)
  m.ring([-.411,.341,.052],.038,.009,black,18)
  for(const s of [-1,1]){
    m.tube([-.411,.341,s*.049],[0,.304,s*.038],.011,paint,.018)
    m.tube([-.411,.341,s*.049],[-.12,.72,s*.014],.009,paint,.012)
    m.tube([.601,.341,s*.052],fork,.011,paint,.02)
    m.tube([-.41,.341+s*.038,.055],[0,.304+s*.093,.062],.003,0x806f58)
    let prev=[.437,.744,s*.196]
    for(const [x,y] of [[.529,.742],[.564,.768],[.572,.812],[.566,.859],[.55,.887],[.5,.889]]){
      const p=[x,y,.196*s]
      m.tube(prev,p,.015,rubber)
      m.oval(p,.015,.015,.015,rubber)
      prev=p
    }
    m.oval([.558,.89,.196*s],.03,.044,.018,black,-.27)
    m.tube([.581,.884,s*.196],[.595,.795,s*.196],.006,silver)
  }
}

function upperBody(m,jersey,accent,skin){
  m.oval([-.148,.998,0],.127,.097,.157,shorts)
  m.oval([.027,1.164,0],.277,.11,.156,jersey,.748)
  m.oval([.164,1.29,0],.186,.128,.191,jersey,.67)
  m.oval([.211,1.234,-.079],.052,.072,.038,jersey,-.22)
  m.oval([.284,1.289,.074],.007,.019,.029,accent,-.22)
  m.tube([.211,1.335,0],[.304,1.452,0],.065,skin)
  m.tube([.211,1.335,0],[.25,1.382,0],.073,accent)
  m.oval([.328,1.491,0],.103,.131,.088,skin,-.31)
  m.oval([.365,1.435,0],.063,.074,.069,skin)
  m.oval([.427,1.465,0],.022,.029,.015,skin,.3)
  m.oval([.427,1.432,0],.004,.003,.019,0x934e3e)
  m.oval([.317,1.548,0],.141,.09,.108,black,-.22)
  m.oval([.316,1.563,0],.143,.088,.108,accent,-.22)
  m.oval([.419,1.492,0],.027,.031,.081,0x0e2e3e,-.26)
  m.oval([.428,1.506,0],.02,.008,.072,0x5295a5,-.23)
  for(const s of [-1,1]){
    const arm=[.206,1.314,s*.161],elbow=[.303,1.064,s*.208],hand=[.539,.918,s*.197]
    m.oval(arm,.081,.082,.075,jersey)
    m.tube(arm,elbow,.057,skin,.041,12)
    m.tube(arm,[.267,1.155,s*.192],.071,jersey,.058,14)
    m.tube([.266,1.159,s*.191],[.274,1.139,s*.195],.059,accent,.058,14)
    m.oval(elbow,.042,.045,.042,skin)
    m.tube(elbow,hand,.048,skin,.029,12)
    m.tube([.481,.954,s*.2],hand,.038,black,.038)
    m.oval(hand,.053,.035,.036,black,-.24)
    m.oval([.573,.899,s*.191],.025,.027,.028,skin)
    m.oval([.308,1.465,s*.086],.018,.027,.011,skin)
    m.tube([.427,1.5,s*.065],[.321,1.492,s*.093],.006,black)
    m.tube([.366,1.534,s*.09],[.361,1.387,s*.054],.005,black)
    for(const i of [1,2])
      m.oval([.329,1.639-i*i*.009,s*.033*i],.079,.013,.011,black,-.19)
  }
}

function leg(parent,s,skin,accent){
  const thigh=parts(),calf=parts(),shoe=parts(),crank=parts()
  thigh.tube([0,0,0],[0,.41,0],.078,skin,.046,14)
  thigh.tube([0,0,0],[0,.271,0],.091,shorts,.067,14)
  thigh.tube([0,.265,0],[0,.289,0],.068,accent,.066,14)
  thigh.oval([0,.41,0],.052,.056,.051,skin)
  calf.tube([0,0,0],[0,.11,0],.044,skin,.056,14)
  calf.tube([0,.11,0],[0,.4,0],.056,skin,.027,14)
  calf.tube([0,.251,0],[0,.404,0],.043,0xf4f4ed,.032,14)
  calf.tube([0,.254,0],[0,.269,0],.044,accent)
  shoe.oval([-.071,.052,0],.127,.048,.048,0xe9e8df,-.16)
  shoe.oval([-.072,.026,0],.125,.014,.049,black,-.16)
  shoe.oval([-.025,.086,0],.016,.006,.047,black,-.18)
  crank.tube([0,0,0],[.167,0,0],.012,black,.014)
  crank.tube([.167,0,0],[.167,0,s*.059],.009,black)
  if(s>0)for(let i=0;i<5;i++)
    crank.tube([0,0,-.012],[.092*Math.sin(i*tau/5),.092*Math.cos(i*tau/5),-.012],.013,black,.006)
  const a=thigh.make(parent),b=calf.make(parent),foot=shoe.make(parent),arm=crank.make(parent)
  arm.position.set(0,.304,s*.074)
  a.position.set(-.165,1.002,s*.088)
  const ankle=v(),dir=v(),side=v()
  return angle=>{
    arm.rotation.z=angle
    foot.position.set(.167*Math.cos(angle),.304+.167*Math.sin(angle),s*.113)
    ankle.copy(foot.position)
    ankle.x-=.125;ankle.y+=.09
    dir.subVectors(ankle,a.position)
    const length=dir.length()
    dir.normalize()
    const along=(.41**2-.4**2+length**2)/(2*length)
    side.set(-dir.y,dir.x,0).normalize()
    b.position.copy(a.position).addScaledVector(dir,along).addScaledVector(side,Math.sqrt(Math.max(0,.41**2-along**2)))
    a.quaternion.setFromUnitVectors(up,dir.subVectors(b.position,a.position).normalize())
    b.quaternion.setFromUnitVectors(up,dir.subVectors(ankle,b.position).normalize())
  }
}

function cyclist(scene,scheme,shadow){
  const [jersey,accent,paint,skin]=scheme,group=new T.Group(),body=parts()
  chassis(body,paint,accent)
  upperBody(body,jersey,accent,skin)
  body.make(group)
  const rear=wheel(group,-.411,accent),front=wheel(group,.601,accent)
  const right=leg(group,1,skin,accent),left=leg(group,-1,skin,accent)
  const footprint=new T.Mesh(new T.PlaneGeometry(2.24,1.12).rotateX(-Math.PI/2),shadow)
  footprint.position.x=.095
  group.add(footprint)
  group.name='东岸骑手'
  scene.add(group)
  return {group,pose(d,offset){
    const {dx,dz}=frame(d,.76)
    const slope=point(d-.5,offset)[1]-point(d+.5,offset)[1]
    const lean=clamp(-curvature(d,2)*1.6,-.24,.24)
    group.position.fromArray(point(d,offset,.006))
    group.rotation.set(lean,Math.atan2(dz,-dx),Math.atan(slope),'YZX')
    footprint.rotation.x=-lean
    front.rotation.z=rear.rotation.z=d/.341
    right(d*1.48);left(d*1.48+Math.PI)
  }}
}

export function addRiders(scene){
  const shadow=contactShadow()
  const models=palettes.map(p=>cyclist(scene,p,shadow))
  const spacing=[0,261,643,963,1284,1567,1925,2171,2570,2886,3178,3474,3858,4112,4463]
  const traffic=spacing.map((start,i)=>({start:start+63,model:models[i%4],passing:false,change:0,gap:Infinity,offset:0}))
  const loop=total+80
  return (time,d,offset)=>{
    for(const {group} of models)group.visible=false
    for(const rider of traffic){
      const at=T.MathUtils.euclideanModulo(rider.start+40-time*4.8,loop)-40
      const gap=at-d
      if(Math.abs(gap)>160||at< -12||at>total+12)continue
      const delta=Math.abs(offset-rider.offset)>1?Infinity:Math.abs(rider.gap-gap)
      rider.gap=gap
      rider.offset=offset
      if(gap>16||gap< -12)rider.passing=false
      else if(delta>4)rider.passing=offset<0
      else if(gap>1.6&&offset<-.08)rider.passing=true
      else if(gap>1.6&&offset>.14)rider.passing=false
      const target=rider.passing?1.72*T.MathUtils.smoothstep(gap,-12,-3)*(1-T.MathUtils.smoothstep(gap,4,16)):0
      const response=1/Math.max(.34,(gap-1)*.18)
      rider.change+=(target-rider.change)*(1-Math.exp(-delta*response))
      rider.model.group.visible=true
      rider.model.pose(at,-.82+.04*Math.sin(.07*at)+rider.change)
    }
  }
}
