import * as T from 'three'
import {art,lambert,Props,Surface,random,ribbon} from './mesh.js'
import {point,total,clamp} from './route.js'
import {angle,asphalt,paving,drainMaterial,span,bridge} from './trail-detail.js'

const bridges=[
  [944,1008,-1.87,3.62,'wood'],
  [1046,1169,-1.87,3.62,'glass'],
  [1545,1713,-1.82,1.82,'ramp'],
  [1965,2491,-1.82,3.61,'east'],
  [4277,4311,-4.75,3.67,'moon']
]
// The camera follows the cycleway. Only carry the adjacent running track
// through the two park junctions where its divergence is visible.
const separate=[[1544,1957],[2541,3218],[3328,3473]]
const plaza=[4174,4236]

export function walkOffset(d){
  const blend=t=>.5-.5*Math.cos(Math.PI*clamp(t,0,1))
  const split=Math.min(blend((d-2507)/27),blend((3173-d)/53))
  return split*(4.1+.9*Math.sin(d/52))
}

function ground(scene,tex){
  const road=new Surface(),red=new Surface(),bridgeRed=new Surface(),stone=new Surface(),apron=new Surface()
  const pavingMat=paving(),drain=new Surface(),stripe=new Surface(),edge=new Surface()
  const skirts=new Surface()
  const canRide=[[-15,plaza[0]],[plaza[1],total+18]]
  const sidewall=(a,b,at)=>{
    const n=Math.ceil((b-a)/1.5),pairs=[]
    for(let i=0;i<=n;i++){
      const d=a+(b-a)*i/n,k=at(d)
      pairs.push([point(d,k,-.17),point(d,k,-.008),0,d,.16])
    }
    skirts.strip(pairs)
  }
  for(const [a,b] of canRide){
    sidewall(a,b,()=>-1.672)
    span(road,a,b,-1.6,1.6,0,1,true)
    span(stripe,a,b,1.555,1.649,.002)
    span(edge,a,b,-1.69,-1.6,-.003,.74)
    span(edge,a,b,1.6,1.68,-.003,.74)
  }
  for(const [a,b,surface] of [
    [-15,1544,red],[1957,2491,bridgeRed],[2491,2541,red],
    [3218,3328,red],[3473,plaza[0],red],[plaza[1],total+18,red]
  ]){
    sidewall(a,b,d=>3.488+walkOffset(d))
    span(surface,a,b,d=>1.635+walkOffset(d),d=>3.42+walkOffset(d),0,1,true)
    span(edge,a,b,d=>3.42+walkOffset(d),d=>3.50+walkOffset(d),-.003,.74)
  }
  for(const [a,b] of [[-15,1545],[1713,1965],[2491,plaza[0]],[plaza[1],total+18]])
    span(edge,a,b,-1.79,-1.69,-.011,.74)
  span(edge,2491,2541,d=>1.56+walkOffset(d),d=>1.65+walkOffset(d),-.006,.74)
  for(const [a,b] of separate){
    span(edge,a,b,1.68,1.79,-.011,.74)
    sidewall(a,b,()=>1.765)
  }
  skirts.finish(scene,lambert(0x908c84))
  for(const [a,b] of [[1545,1713],[4276,4312]])span(stripe,a,b,-1.59,-1.51,.002)
  for(const [a,b,l,r] of bridges){
    span(edge,a,b,l,r,-.021,1)
    span(drain,a,b,l+.166,l+.252,.002,.09)
    span(drain,a,b,r-.252,r-.166,.002,.09)
  }
  span(apron,4276,4312,-4.67,-1.59,-.004,1,true)
  for(const [a,b,l,r] of [[845,1055,-4.2,3.55],[1713,1965,-8.6,-2.62],[1714,1823,1.65,8.5],
     [2539,2543,1.52,13],[2667,2669,1.6,10],[2925,2927,1.6,11],
     [3169,3218,-5.6,7.3],[4174,4236,-12,9],[4313,4318,-12,13],[4340,4343,-9,12],[197,202,-12,-1.6],
     [4526,4541,-10,7.3],[4560,total+18,-5,7.3]]){
    span(stone,a,b,l,r,-.018,3.1)
  }
  // Slender light stone borders at ground level.
  const kerb=new Surface()
  for(const [a,b] of [[-15,940],[1170,1544],[1714,1957],[2491,4173],[4236,4275],[4312,total+18]])
    span(kerb,a,b,-1.677,-1.598,.002,.85)
  span(kerb,-15,475,-1.778,-1.668,.002,.85)
  kerb.finish(scene,lambert(0xada9a5))
  const lane=new Surface()
  for(const [a,b] of [[4168,4174],[4236,4247],[4272,4277],[4311,4313]])span(stone,a,b,-4.7,4.2,-.019,3.1)
  ribbon(lane,[[750.706,1222.13],[779.294,1315.87]],.097,42,3.1)
  lane.finish(scene,pavingMat)
  // Drainage around the open forecourt turns with the path, retaining a
  // single flush guide strip through the change from asphalt to granite.
  for(const k of [-1.64,3.47]){
    span(drain,...plaza,k-.065,k+.065,-.012,.13)
    span(stripe,...plaza,k+.07,k+.126,-.011)
  }
  for(const d of [4174,4196,4224,4236]){
    const a=point(d,-10),b=point(d,8)
    ribbon(drain,[[a[0],a[2]],[b[0],b[2]]],.12,.12,.12)
  }
  stone.finish(scene,pavingMat)
  drain.finish(scene,drainMaterial())
  const bike=asphalt(tex.asphalt,0x656569,true)
  road.finish(scene,bike)
  apron.finish(scene,asphalt(tex.asphalt,0x656569))
  red.finish(scene,asphalt(tex.asphalt,0xa16864))
  bridgeRed.finish(scene,asphalt(tex.asphalt,0x907776))
  edge.finish(scene,lambert(0xdadad5,tex.stone))
  stripe.finish(scene,lambert(0xd3c9bb))
}

function stencil(){
  return art(256,464,c=>{
    c.strokeStyle=c.fillStyle='#f1e8d7';c.lineWidth=8;c.lineJoin='round';c.lineCap='round'
    c.beginPath()
    for(const [x,y] of [[128,18],[204,99],[154,89],[154,167],[102,167],[102,89],[52,99]])c.lineTo(x,y)
    c.closePath();c.fill()
    for(const x of [58,198]){
      c.beginPath();c.arc(x,344,47,0,Math.PI*2);c.stroke()
    }
    for(const line of [[[58,344],[102,275],[137,344],[58,344]],[[137,344],[173,272],[102,275],[90,249]],[[198,344],[161,235],[188,223]],[[75,249],[110,249]]]){
      c.beginPath();line.forEach(([x,y])=>c.lineTo(x,y));c.stroke()
    }
    c.font='bold 34px Microsoft YaHei';c.textAlign='center';c.fillText('骑 行 道',128,445)
  })
}

function marks(scene){
  const signs=new Surface()
  for(const d of [8,162,387,629,829,988,1220,1342,1540,1728,1953,2514,2745,2989,3176,3269,3464,3575,3830,4021,4160,4243,4322,4460,4528,4610]){
    for(const side of [1,-1]){
      const a=.76*side
      signs.strip([-1,1].map(k=>[point(d+k*side,a-.39*side,.007),point(d+k*side,a+.39*side,.007),0,(k+1)/2,1]))
    }
  }
  const mat=lambert(0xe0dcd0,stencil());mat.alphaTest=.48
  signs.finish(scene,mat)
}

function lamp(p,d,camera=false){
  const at=(k,h)=>point(d,k,h),yaw=angle(d)
  const k=d===4319?-1.96:(d>=1300&&d<1532?4.7:-2.1)
  const dark=0x434e56
  p.beam(at(k,-.15),at(k,4.34),.06,dark)
  p.beam(at(k,-.12),at(k,.22),.083,0x354044)
  if(k>0){
    p.beam(at(k,4.3),at(k-.24,4.82),.037,dark)
    p.beam(at(k-.12,4.78),at(k-.78,5.082),.34,0x9e9c8e,.08)
    p.beam(at(k-.12,4.73),at(k-.78,5.03),.314,0xd4d1bf,.025)
    return
  }
  p.beam(at(k,4.3),at(k+.46,4.56),.037,dark)
  p.box(at(k+.62,4.555),.51,.076,.177,dark,yaw)
  p.box(at(k+.62,4.51),.44,.022,.158,0xe5e3d8,yaw)
  if(camera){
    p.beam(at(k,3.35),at(k+.39,3.35),.024,0x535861)
    p.beam(at(k+.39,3.35),at(k+.39,3.21),.03,0xe3e4de)
    p.beam(at(k+.39,3.26),at(k+.39,3.105),.096,0xdbdbd8)
    p.beam(at(k+.39,3.105),at(k+.39,3.026),.083,0x28323c)
    p.beam(at(k+.39,3.04),at(k+.39,2.999),.064,0x181e20)
    p.box(at(k-.118,1.2),.24,.42,.21,0x777c7d,yaw)
  }
}

function warning(g,p,d,speed){
  const pic=art(384,384,c=>{
    c.fillStyle='#fafafa';c.fillRect(0,0,384,384)
    c.strokeStyle='#5c5655';c.lineWidth=5;c.strokeRect(7,7,370,370)
    c.fillStyle='#2b2926';c.textAlign='center'
    if(speed){
      c.strokeStyle='#bb3030';c.lineWidth=16
      c.beginPath();c.arc(192,129,99,0,Math.PI*2);c.stroke()
      c.font='bold 125px Arial';c.fillText('15',192,170)
    }else{
      c.strokeStyle='#242220';c.lineJoin='round';c.lineWidth=11
      c.beginPath();c.moveTo(192,32);c.lineTo(79,224);c.lineTo(305,224);c.closePath();c.stroke()
      c.lineWidth=20;c.beginPath();c.moveTo(197,204);c.bezierCurveTo(251,148,125,176,184,114);c.stroke()
      c.beginPath();c.moveTo(201,98);c.lineTo(199,145);c.lineTo(152,114);c.closePath();c.fill()
    }
    c.font='bold 51px Microsoft YaHei'
    c.fillText(speed?'限速骑行':'急弯减速',192,300)
    c.font='bold 21px Arial';c.fillText(speed?'SPEED LIMIT 15 km/h':'SHARP TURN   SLOW DOWN',192,349)
  })
  const plate=new T.Mesh(new T.PlaneGeometry(.59,.59),lambert(0xffffff,pic))
  const k=d===4319?-1.96:-2.1,yaw=angle(d),loc=point(d,k,2.32)
  p.box(loc,.61,.61,.043,0xafb1b0,yaw)
  plate.position.fromArray(loc);plate.rotation.y=yaw;plate.translateZ(.09)
  g.add(plate)
}

function bin(p,d,k){
  const yaw=angle(d)
  p.box(point(d,k,-.085),.73,.165,1.04,0xa09b90,yaw)
  p.box(point(d,k,.01),.48,.06,.83,0x25292b,yaw)
  p.box(point(d,k,.976),.54,.055,.92,0x353a40,yaw)
  for(const s of [-1,1]){
    p.box(point(d+.205*s,k,.44),.415,.742,.397,0x313842,yaw)
    p.box(point(d+.205*s,k-.21,.415),.024,.63,.355,s>0?0x254a85:0x445050,yaw)
    for(const h of [.39,.48,.59])p.box(point(d+.205*s,k-.223,h),.006,h>.5?.08:.016,h>.5?.081:.18,0xc4c9ba,yaw)
  }
  for(const s of [-.42,0,.42])p.box(point(d+s,k,.49),.464,.935,.031,0x262b33,yaw)
}

function bench(p,d,k,plaza=false){
  const yaw=angle(d),size=plaza?3.83:1.89,w=plaza?.77:.52
  if(!plaza)p.box(point(d,k,-.088),.82,.143,size+.27,0xaba89d,yaw)
  for(const s of [-1,1]){
    p.box(point(d+s*size*.36,k,.155),w-.076,.42,plaza?.61:.13,plaza?0xb7b5aa:0x484745,yaw)
  }
  if(plaza)p.box(point(d,k,.18),w-.024,.32,size-.048,0xd6d1c2,yaw)
  for(let s=0;s<6;s++)p.box(point(d,k+w*((s+.5)/6-.5),.398),w/6-.009,.092,size,s%2?0xb17042:0xad6d40,yaw)
}

function hydrant(p,d){
  const a=(k,h)=>point(d,k,h)
  p.beam(a(-2.31,-.13),a(-2.31,.56),.089,0xbc402e)
  for(const h of [.16,.51])p.beam(a(-2.31,h),a(-2.31,h+.047),.107,0x992b20)
  p.beam(a(-2.45,.381),a(-2.17,.381),.049,0xd4482c)
  p.beam(a(-2.31,.56),a(-2.31,.603),.062,0xd64730)
}

function bollard(p,d,k){
  const a=y=>point(d,k,y)
  p.beam(a(-.05),a(.71),.089,0xa3a5a1)
  p.beam(a(.58),a(.635),.09,0xe4b037)
  p.beam(a(.02),a(.038),.138,0x82847f)
  p.beam(a(.71),a(.737),.076,0xc9c7bd)
}

function moonTurn(g,p){
  const rng=random(39939)
  lamp(p,4319,true)
  warning(g,p,4319,false)
  bin(p,4320,3.89)
  for(const d of [4313,4316.7]){
    const k=-1.785,yaw=angle(d)
    p.box(point(d,k,-.071),.36,.152,.36,0x9e958a,yaw)
    for(let j=0;j<5;j++){
      const w=.265+.027*j
      p.box(point(d,k,.076+j*.146),w,.15,w,0xf6f4ea,yaw)
    }
    p.box(point(d,k,.716),.395,.06,.395,0xefede4,yaw)
    for(let i=0;i<70;i++){
      const a=i*2.4,t=i/70,r=.172*Math.sqrt(1-t*t)
      const x=d+r*Math.cos(a),z=k+r*Math.sin(a),h=.761+.196*t
      p.beam(point(x,z,.725),point(x,z,h),.045,rng()<.62?0x92ac35:0x6f8929)
    }
  }
  for(const k of [-8.4,-9.3,-10.2])bollard(p,4316,k)
  const k=-6.44,d=4316.18
  p.box(point(d,k,.035),.35,.063,.35,0x2c2b29,angle(d))
  for(let i=0;i<10;i++)p.beam(point(d,k,.06+.057*i),point(d,k,.118+.057*i),.15-.012*i,i===3||i===4||i===7?0xeae3d6:0xcc4229)
}

function borders(p,base){
  for(const [start,end] of [[30,146],[278,431]]){
    for(let d=Math.max(base,start);d<Math.min(base+170,end);d+=.25){
      const k=-1.832
      for(const h of [.124,.285])p.beam(point(d,k,h),point(d+.25,k,h),.012,0x243133)
      for(const j of [0,.125])p.beam(point(d+j,k,-.13),point(d+j,k,.394),.014,0x263333)
      for(let i=0;i<3;i++){
        const arc=t=>point(d+.0625-.0625*Math.cos(t*Math.PI/3),k,.394+.06*Math.sin(t*Math.PI/3))
        p.beam(arc(i),arc(i+1),.014,0x223032)
      }
    }
  }
  for(const [start,end,offset,high] of [[449,521,-1.93],[1301,1524,3.568],
    [1301,1524,-1.94,true],[3472,3548,-1.782,true],[3472,3548,3.59,true]]){
    for(let d=Math.max(base,start);d<Math.min(base+170,end);d+=1.55){
      const b=Math.min(end,d+1.54,base+169.996),h=high?.552:.183
      p.beam(point(d,offset,h*.5-.068),point(b,offset,h*.5-.068),.209,0xb3b0a5,h+.144)
      p.beam(point(d,offset,h+.021),point(b,offset,h+.021),.24,0xd5d3ce,.044)
      if(start===3472&&offset<0){
        p.beam(point(d,offset,h),point(d,offset,h+.69),.031,0x878b84)
        for(const y of [.19,.68])p.beam(point(d,offset,h+y),point(b,offset,h+y),.033,0x959994)
      }
    }
  }
}

export function trail(scene,tex){
  const groups=[]
  ground(scene,tex)
  marks(scene)
  for(let base=0;base<total;base+=170){
    const g=new T.Group(),p=new Props(),inside=d=>d>=base&&d<base+170
    borders(p,base)
    for(let d=base+17;d<base+170&&d<total;d+=34){
      if((d>930&&d<1172)||(d>1536&&d<1722)||(d>1960&&d<2500)||(d>4170&&d<4340)||(d>3470&&d<3550)||d>4530)continue
      lamp(p,d,d%4===1)
      if(d===3927||d===2635)warning(g,p,d,true)
      if(d%4===1&&(d<795||d>3270&&d<3470||d>3570&&d<4070))bench(p,d,4.36)
    }
    for(const d of [4009,4012,4024,4061,4064,4075])if(inside(d))bench(p,d,4.67)
    for(const d of [114,592,871,1218,1504,1864,2606,2890,3210,3373,3592,3703,3808,4099,4444]){
      if(inside(d))bin(p,d,d===1864||d>2541&&d<3200?2.8:3.96)
    }
    for(const d of [655,1292,1938,2684,3066,3286,3653,4090])if(inside(d))hydrant(p,d)
    for(let d=1720;d<1952;d+=1.87)if(inside(d))bollard(p,d,-4.6)
    for(const d of [3351])if(inside(d)){
      for(const k of [-1.48,1.48]){
        const at=y=>point(d,k,y)
        p.beam(at(0),at(.042),.098,0x5e5d54)
        for(let i=0;i<5;i++)p.beam(at(i*.142+.04),at((i+1)*.142+.04),.047,i%2?0xf6f3ed:0xd32420)
      }
    }
    for(const [d,k] of [[4180,-4.6],[4205,-7.4],[4142,6.18],[4148,6.24]])if(inside(d))bench(p,d,k,true)
    for(let d=3168;d<=3218;d+=1.84)if(inside(d))bollard(p,d,-2.57)
    if(inside(4319))moonTurn(g,p)
    p.finish(g);scene.add(g);groups.push([base+85,g,354])
  }
  for(const b of bridges){
    const g=new T.Group(),p=new Props()
    bridge(g,p,...b)
    p.finish(g);scene.add(g);groups.push([(b[0]+b[1])/2,g,(b[1]-b[0])/2+330])
  }
  return d=>{for(const [s,g,r] of groups)g.visible=Math.abs(s-d)<r}
}
