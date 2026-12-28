import * as THREE from 'three'
import { batch, shapes } from './landmarks.js'

const white = 0xf3f1e7, blue = 0x1c5987, red = 0xb73625
const iron = 0x343638, glass = 0x294452, brass = 0xc69858

function ship(kind) {
  const cargo = kind === 'barge' || kind === 'containers'
  const cruise = kind === 'cruise'
  const length = cargo ? 68 : cruise ? 53 : 34
  const half = length / 2, w = cargo ? 6.4 : cruise ? 7.5 : 5.4
  const deck = cargo ? 1.6 : 1.75
  const paint = cargo ? 0x344b4b : cruise ? white : blue
  const group = new THREE.Group()
  group.name = {barge:'散货船',containers:'集装箱驳船',cruise:'浦江游船',ferry:'客渡船'}[kind]
  const solid = batch(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}))
  const {box,beam,cylinder,ball,face} = shapes(solid)
  const stations = [[-1,.64,0],[-.91,.91,0],[-.77,1,0],[.67,1,0],[.82,.95,.23],[.93,.68,.69],[1,.12,1.17]]
  const outline=(i,side,h) => {
    const [x,width,rise]=stations[i]
    const s=Math.max(0,h/deck)
    return [x*half-(x>.7?1-s:0),h+s*rise,w*side*width*(.9+.1*s)]
  }
  for(const side of [-1,1]) {
    for(let i=0;i<stations.length-1;i++) {
      for(const [bottom,top,color] of [[-.7,.32,red],[.32,deck-.27,paint],[deck-.27,deck,iron]]) {
        face(outline(i,side,bottom),outline(i+1,side,bottom),outline(i+1,side,top),outline(i,side,top),color)
      }
      if (side===1) {
        face(outline(i,1,deck),outline(i,-1,deck),outline(i+1,-1,deck),outline(i+1,1,deck),cargo?0x7b7460:0xadb4af)
      }
      if(i>=3 || i===0) {
        for(const h of [.29,.94]) {
          const rail=j=>outline(j,side,deck).map((v,k)=>k===1?v+h:v)
          beam(rail(i),rail(i+1),.062,white)
        }
        const [x,y,z] = outline(i,side,deck)
        cylinder(x,y+.48,z,.055,.055,.96,white,6)
      }
    }
    for(let j=-3;j<=3;j++) {
      const x=j*length*.106, z=side*(w+.04)
      box(x,1,z,.62,.88,.22,iron)
      beam([x-.22,1.04,z],[x+.17,deck+.08,z],.047,0x94806b)
    }
  }
  for (const i of [0,stations.length-1]) {
    for (const [bottom,top,color] of [[-.7,.32,red],[.32,deck-.27,paint],[deck-.27,deck,iron]]) {
      face(outline(i,-1,bottom),outline(i,1,bottom),outline(i,1,top),outline(i,-1,top),color)
    }
  }
  function cabin(x,y,l,b,h,trim) {
    box(x,y+h*.5,0,l,h,b,white)
    box(x,y+h*.62,0,l+.08,h*.47,b+.1,glass)
    box(x,y+h*.23,0,l+.11,.23,b+.16,trim)
    box(x,y+h,0,l+.89,.27,b+.84,white)
    box(x,y+h+.155,0,l+.88,.085,b+.83,trim)
    for(const s of [-1,1]) {
      const n=Math.max(2,Math.round(l/1.83))
      for(let i=0;i<=n;i++) {
        box(x+l*(i/n-.5),y+h*.62,s*(b/2+.085),.134,h*.48,.13,white)
      }
      for(let i=-2;i<=2;i++) box(x+s*(l+.14)/2,y+h*.62,i*b/5,.16,h*.48,.12,white)
    }
  }
  function mast(x,y) {
    cylinder(x,y+1.85,0,.146,.072,3.7,white,8)
    box(x,y+2.61,0,.16,.17,2.7,white)
    cylinder(x,y+.34,1.53,.43,.42,.67,white,12)
    ball(x,y+.69,1.53,.42,.47,white)
    face([x,y+3.64,0],[x-1.43,y+3.53,.31],[x-1.27,y+2.62,.25],[x,y+2.75,0],red)
  }
  if (cargo) {
    cabin(-26.45,deck,9.1,9.8,2.65,blue)
    cabin(-24.65,deck+2.8,5.5,8.68,2.53,blue)
    mast(-24.7,deck+5.55)
    for(const s of [-1,1]) {
      box(-29.48,deck+3.2,s*4.5,.93,5.64,.89,iron)
      box(-29.48,deck+4.85,s*4.5,1,.74,.95,red)
      box(2,deck+.54,s*5.38,46.5,1.1,.31,0x88513e)
    }
    if(kind==='containers') {
      const colors=[0xad4837,0x526f7a,0x557c81,0x8d938c,0x1d556c,0xba5e30]
      for(let i=0;i<7;i++) for(let j=0;j<4;j++) {
        const layers=(j*3+i)%4===1?1:2
        for(let h=0;h<layers;h++) {
          const x=-16.48+i*6.18,y=deck+1.33+h*2.61,z=(j-1.5)*2.48
          box(x,y,z,6.09,2.56,2.42,colors[(i*13+j*3+h*5)%colors.length])
          if(j===0||j===3) {
            for(let k=-6;k<=6;k++) box(x+k*.422,y,z+Math.sign(z)*1.22,.073,2.33,.049,0x4c4640)
          }
        }
      }
    } else {
      box(2,deck+1,0,46,1.14,10.34,0x434138)
      for(let j=-2;j<=2;j++) ball(j*8.95+1.65,deck+1.24,0,5.11,1.32+.4*Math.sin(j*9),0x625849)
      for(let j=-12;j<=12;j++) for(const s of [-1,1]) box(2+j*1.87,deck+.56,s*5.62,.1,1.15,.19,0xb09069)
    }
  } else {
    const trim = cruise?red:blue
    for(let j=0;j<2;j++) {
      const y=deck+j*3.24,l=length*(j===0?.79:.67)
      cabin(-1.4,y,l,2*w-2.36-j*.3,3.07,trim)
      box(-1.4,y+3.1,0,l+3.5,.27,2*w-.35,white)
      for(const s of [-1,1]) {
        const z=s*(w-.28)
        for(const dh of [.52,1.01]) box(-1.4,y+dh,z,l+2.92,.065,.08,white)
        for(let k=0;k<=14;k++) box(-1.4+(k/14-.5)*(l+2.98),y+.55,z,.067,1.1,.067,white)
      }
    }
    const top = deck+6.48
    cabin(half*.4,top,6.41,2*w-4.2,2.58,trim)
    mast(half*.43,top+2.76)
    for(const s of [-1,1]) {
      cylinder(-half*.29,top+1.26,2.14*s,cruise?1.1:.69,cruise?1:.58,2.47,trim,12)
      cylinder(-half*.29,top+2.59,2.14*s,cruise?1:.58,cruise?1:.58,.32,iron,12)
      if(cruise) {
        for(let i=0;i<9;i++) box(-16+i*2.42,top+1.26,5.2*s,.19,2.52,.2,brass)
        for(let i=0;i<7;i++) box(-15+i*3,top+.48,6.2*s,2.3,.92,.72,0xe1e3dc)
      }
    }
    if(cruise) {
      box(-6.32,top+2.53,0,20.95,.28,11.53,red)
      box(-6.32,top+2.33,0,21.05,.19,11.66,white)
    }
  }
  solid.flush(group)
  return {group,length,w}
}

function sprayTexture() {
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=256
  const c=canvas.getContext('2d')
  let state=731
  function rand() {
    state=state*16807%2147483647
    return state/2147483647
  }
  for(let i=0;i<8300;i++) {
    const t=rand(), side=rand()<.5?-1:1
    const a=rand()
    const width=a<.46 ? .08+.94*t : a<.72 ? .08+.22*rand()+.44*t : .08*rand()
    const y=128+side*(width*109+rand()*8)
    c.fillStyle=`rgba(238,247,238,${(.22+rand()*.43)*Math.sin(Math.PI*t)**.48*(1-t)})`
    c.fillRect(510-509*t,y,1+rand()*9,1+rand()*2.4)
  }
  const texture=new THREE.CanvasTexture(canvas)
  texture.colorSpace=THREE.SRGBColorSpace
  return texture
}

function shippingLane() {
  const center = [
    [645,-2110],[160,-2060],[-270,-1924],[-710,-1710],[-983,-1492],
    [-1091,-1210],[-1068,-945],[-918,-706],[-561,-370],[-218,-35],
    [68,320],[310,681],[502,1110],[549,1387],[507,1665],[333,2059],
    [-58,2772],[-354,3290],[-610,3660]
  ]
  function offset(x,z,dx,dz,side) {
    const scale=side*77/Math.hypot(dx,dz)
    return new THREE.Vector3(x-dz*scale,0,z+dx*scale)
  }
  const lanes = [-1,1].map(side=>center.map(([x,z],i)=>{
    const [x0,z0]=center[Math.max(i-1,0)]
    const [x1,z1]=center[Math.min(i+1,center.length-1)]
    return offset(x,z,x1-x0,z1-z0,side)
  }))
  const path=new THREE.CatmullRomCurve3([...lanes[0],...lanes[1].reverse()],true)
  path.arcLengthDivisions=1024
  return path
}

export function addBoats(scene) {
  const path=shippingLane(), distance=path.getLength()
  const wakeMaterial = new THREE.MeshBasicMaterial({
    map:sprayTexture(),transparent:true,depthWrite:false,opacity:.79
  })
  const fleet=[
    ['cruise',.059],['barge',.174],['ferry',.273],['containers',.385],
    ['barge',.502],['ferry',.627],['barge',.738],['containers',.853],['ferry',.956]
  ].map(([kind,start])=>{
    const {group,length,w}=ship(kind)
    const wake=new THREE.Mesh(new THREE.PlaneGeometry(length*2.74,6.6*w),wakeMaterial)
    wake.rotation.x=-Math.PI/2
    wake.position.set(-length*.92,.087,0)
    group.add(wake)
    scene.add(group)
    return {group,start}
  })
  const p = new THREE.Vector3(), v = new THREE.Vector3()
  function update(seconds) {
    for(const {group,start} of fleet) {
      const t=(seconds*4.67/distance+start)%1
      path.getPointAt(t,p)
      path.getTangentAt(t,v)
      group.position.set(p.x,-2.7+.034*Math.sin(seconds*1.29+start*20),p.z)
      group.rotation.y=-Math.atan2(v.z,v.x)
    }
  }
  update(0)
  return update
}

