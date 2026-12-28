import * as THREE from 'three'
import {reflectiveGlass} from './facades.js'

const { PI, sin, cos } = Math
const tau = 2 * PI
const steel = 0xc7cacc, pale = 0xe9e8e0, stone = 0xd1c6b3, shadow = 0x424b50

function curtainWall() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const c = canvas.getContext('2d')
  let seed=4211
  function sample() {
    seed=seed*16807%2147483647
    return seed/2147483647
  }
  for (let j = 0; j < 16; j++) {
    const base=177+sample()*13
    for (let i = 0; i < 16; i++) {
      const x = 32 * i, y = 32 * j
      const g = Math.round(base+sample()*25)
      c.fillStyle = `rgb(${g}, ${g+9}, ${g+16})`
      c.fillRect(x, y, 32, 32)
      c.fillStyle = '#ffffff50'
      c.fillRect(x, y, 2, 32)
      c.fillRect(x, y, 32, 1)
      c.fillStyle = '#11283957'
      c.fillRect(x+30, y, 2, 32)
      c.fillRect(x, y+27, 32, 5)
      if (sample()<.13) {
        c.fillStyle = '#fff2d22a'
        c.fillRect(x+2, y+1, 28, 15)
      }
    }
  }
  const t = new THREE.CanvasTexture(canvas)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

export function batch(material) {
  const xyz = [], normals = [], rgb = [], uv = [], index = []
  const tint = new THREE.Color()
  function add(g, color, mat) {
    const {position, normal} = g.attributes
    const offset = xyz.length / 3
    const p = new THREE.Vector3()
    const n = new THREE.Matrix3().getNormalMatrix(mat)
    tint.set(color)
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(mat)
      xyz.push(p.x, p.y, p.z)
      p.fromBufferAttribute(normal, i).applyNormalMatrix(n)
      normals.push(p.x, p.y, p.z)
      rgb.push(tint.r, tint.g, tint.b)
    }
    for (const k of g.index.array) index.push(k + offset)
  }
  function quad(a,b,c,d,color, u0=0,v0=0,u1=1,v1=1) {
    const offset = xyz.length / 3
    const v = new THREE.Vector3().fromArray(a)
    const n = new THREE.Vector3().fromArray(b).sub(v)
      .cross(new THREE.Vector3().fromArray(d).sub(v)).normalize()
    tint.set(color)
    for (const p of [a,b,c,d]) {
      xyz.push(...p)
      normals.push(n.x,n.y,n.z)
      rgb.push(tint.r,tint.g,tint.b)
    }
    uv.push(u0,v0,u1,v0,u1,v1,u0,v1)
    for (const k of [0,1,2,0,2,3]) index.push(k+offset)
  }
  function flush(group) {
    if (index.length === 0) return
    const g = new THREE.BufferGeometry()
    g.setIndex(index)
    g.setAttribute('position', new THREE.Float32BufferAttribute(xyz,3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(normals,3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(rgb,3))
    if (material.map) g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    const m = new THREE.Mesh(g,material)
    m.name = group.name + (material.map ? ' · 幕墙' : ' · 主体')
    m.receiveShadow = true
    group.add(m)
  }
  return { add, quad, flush }
}

const cube = new THREE.BoxGeometry()
const unitBall = new THREE.SphereGeometry(1,32,20)
const shaft = new THREE.CylinderGeometry(1,1,1,8)
const up = new THREE.Vector3(0,1,0)
export function shapes(solid, wall) {
  const mat = new THREE.Matrix4(), q = new THREE.Quaternion()
  const position = new THREE.Vector3(), scale = new THREE.Vector3()
  function box(x,y,z,w,h,d,color,yaw=0) {
    mat.makeRotationY(yaw).scale(scale.set(w,h,d)).setPosition(x,y,z)
    solid.add(cube,color,mat)
  }
  function ball(x,y,z,r,h,color) {
    mat.makeScale(r,h,r).setPosition(x,y,z)
    solid.add(unitBall,color,mat)
  }
  function cylinder(x,y,z,r0,r1,h,color,sides=24) {
    const g = new THREE.CylinderGeometry(r1,r0,h,sides)
    solid.add(g,color,mat.makeTranslation(x,y,z))
  }
  function beam(a,b,r,color,square=false,d=r) {
    const dir = new THREE.Vector3().fromArray(b).sub(position.fromArray(a))
    position.addScaledVector(dir,0.5)
    scale.set(r,dir.length(),d)
    mat.compose(position,q.setFromUnitVectors(up,dir.normalize()),scale)
    solid.add(square ? cube : shaft,color,mat)
  }
  function windows(x,y,z,w,h,color,spacing=2.1,pitch=4) {
    wall.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],color,0,0,w/spacing/16,h/pitch/16)
  }
  return {box,ball,cylinder,beam,windows,wall:wall?.quad,face:solid.quad}
}

function pearl({cylinder,ball,beam}) {
  cylinder(0,4,0,29,25,8,0xcac7bd,40)
  cylinder(0,8.7,0,24,24,1.5,shadow)
  cylinder(0,11,0,24,13,3.4,pale)
  for (let i=0;i<3;i++) {
    const a = i*tau/3+0.932
    const x = cos(a), z = sin(a)
    cylinder(x*9.2,146,z*9.2,4.5,4.5,292,0xd9d9d4)
    beam([58*x,0,58*z],[7*x,81,7*z],3.5,0xd1d1c9)
    ball(47*x,17,47*z,5.7,5.7,0x933447)
    cylinder(x*9.2,102,z*9.2,4.63,4.63,15,0xbcbeb6)
  }
  for (let i=0;i<5;i++) {
    const y = 141+i*23.2
    cylinder(0,y,0,13,13,1.8,0xb2b3ad)
    ball(0,y,0,7,7,0xb95463)
  }
  for (const [cy,r] of [[68,25],[286,22.5],[350,7]]) {
    ball(0,cy,0,r,r,0xc04b64)
    for (let i=-8;i<9;i++) {
      const t=i/9, band=r*Math.sqrt(1-t*t)
      const stripe=i===0 || i===-3
      cylinder(0,cy+t*r,0,band+.1,band+.1,stripe?r*.103:r*.021,stripe?0x422b43:0xe6b1ac,40)
    }
    if (r>10) {
      for (let i=0;i<32;i++) {
        const angle=i*tau/32
        const at = a=>[cos(angle)*cos(a)*r,cy+r*sin(a),sin(angle)*cos(a)*r]
        for (let j=-3;j<3;j++) beam(at(j*.38),at((j+1)*.38),.14,0xdba6a2,true)
      }
      cylinder(0,cy-r*.79,0,r*.69,r*.76,1.5,0xbdc2c0,40)
      cylinder(0,cy-r*.86,0,r*.60,r*.68,2,shadow,40)
      cylinder(0,cy+r*.83,0,r*.63,r*.61,1,pale,40)
    }
  }
  cylinder(0,322,0,6.4,4.6,46,steel)
  for(let i=0;i<5;i++) cylinder(0,308+i*5,0,8.4-i*.49,8-i*.49,1.4,0xaeafa8)
  for(let i=0;i<12;i++) {
    const r = 3.8-i*.282
    cylinder(0,356+(i+.5)*112/12,0,r,r-.282,112/12,i%2?pale:0xbf4340)
  }
}

function shanghaiTower({wall,beam,cylinder,face}) {
  const point = (i,j) => {
    const t = j/32, a = i*tau/48, turn = a-t*tau/3
    const r = 51*(1-.45*t)*(1+.084*sin(3*a)+.019*sin(6*a))
    const y = 632*t - Math.max(0,(t-.90)/.1)*(1+sin(a+.24))*9
    return [r*cos(turn),y,r*sin(turn)]
  }
  for(let i=0;i<48;i++) {
    for(let j=0;j<32;j++) {
      const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1)
      const tint = new THREE.Color(0x94bbcd)
      const shine = 0.81+.32*cos(i*.3927-.92)+.07*sin(i*1.8)+.19*j/32
      tint.multiplyScalar(shine)
      wall(a,b,c,d,tint,i*.17,j*.256,(i+1)*.17,(j+1)*.256)
      if (i%16===11 || i%16===12) beam(a,d,i%16===11?1.04:.44,steel)
      if (j>0 && j%4===0) beam(a,b,.54,0x718996,true)
      if (j===31) {
        beam(c,d,.62,pale)
        face(c,d,[d[0]*.825,589,d[2]*.825],[c[0]*.825,589,c[2]*.825],0x80949b)
      }
    }
  }
  cylinder(0,589,0,25,25,1,0x6e7b82,40)
}

function swfc({wall, beam, box, face}) {
  const outline = h=>{
    const w=42-9*(h/492)**2
    const d=3+(w-3)*(1-(h/492)**.87)
    const x=w-d
    return [[-w,h,0],[-x,h,d],[x,h,d],[w,h,0],[x,h,-d],[-x,h,-d]]
  }
  const cuts = [0.01,42,92,146,200,250,300,350,400,438,473,492]
  for(let i=1;i<cuts.length;i++) {
    const y=cuts[i-1], h=cuts[i], a=outline(y), b=outline(h)
    for(let j=0;j<6;j++) {
      const k=(j+1)%6, side = j===1 || j===4
      const col = side?0x6f9dc1:0x8ab0c6
      const f = (h-y)/4.8/16
      if (y===438 && side) {
        const s = j===1?1:-1
        const p=[-15*s,y,a[j][2]], q=[15*s,y,a[j][2]], r=[23*s,h,b[j][2]], t=[-23*s,h,b[j][2]]
        wall(a[j],p,t,b[j],col,0,0,.32,f)
        wall(q,a[k],b[k],r,col,0,0,.32,f)
        for(const pt of [p,q]) {
          const upper=pt===p?t:r
          const across = ([x,y,z])=>[x,y,-z]
          beam(pt,upper,.95,steel,true)
          if(s>0) face(pt,upper,across(upper),across(pt),0x677d8c)
        }
        face(p,q,[q[0],y,-q[2]],[p[0],y,-p[2]],steel)
        face(t,r,[r[0],h,-r[2]],[t[0],h,-t[2]],shadow)
      } else {
        const w=Math.hypot(b[j][0]-b[k][0],b[j][2]-b[k][2])
        wall(a[j],a[k],b[k],b[j],col,0,0,w/2.1/16,f)
      }
      beam(a[j],b[j],1.25,pale,true)
      if (i===10 || i===11) beam(b[j],b[k],1.1,steel,true)
    }
  }
  box(0,491,0,60,2,7,0x94afbf)
}

function jinMao({wall,beam,cylinder,box}) {
  let y=0
  const levels = [16,14,12,10,8,7,6,5,4,3,2,1]
  for(const [i,floors] of levels.entries()) {
    const w=32-1.75*i, h=floors*4.18
    const corners=[]
    for(let k=0;k<4;k++) {
      const a=k*PI/2
      for(const [x,z] of [[w*.84,-w*.84],[w*.84,-w*.28],[w*1.34,-w*.28],[w*1.34,w*.28],[w*.84,w*.28]]) {
        corners.push([x*cos(a)-z*sin(a),x*sin(a)+z*cos(a)])
      }
    }
    for(const [j,[x,z]] of corners.entries()) {
      const [bx,bz]=corners[(j+1)%corners.length]
      const a=[x,y,z], b=[bx,y,bz], c=[bx,y+h,bz], d=[x,y+h,z]
      wall(a,b,c,d,j%5===2?0x7892a3:0x8e9ba1,0,0,Math.hypot(x-bx,z-bz)/26,floors/16)
      beam(a,d,1.43,steel,true)
      if (j%5===2) beam([(x+bx)/2,y,(z+bz)/2],[(x+bx)/2,y+h,(z+bz)/2],1.35,pale,true)
      beam(c,d,1.17,pale,true)
    }
    box(0,y+h,0,w*1.69,1.1,w*1.69,0xa6aaa6)
    for (const angle of [0,PI/2]) box(0,y+h,0,w*2.68,1.1,w*.56,0xb3b9b7,angle)
    y+=h
  }
  cylinder(0,378,0,13.4,6,22,0x6b7f89,8)
  for(let i=0;i<8;i++) {
    const a=tau*i/8
    beam([cos(a)*14,363,sin(a)*14],[cos(a)*3.1,396,sin(a)*3.1],1.22,steel,true)
  }
  cylinder(0,396,0,5.5,3.4,16,pale,8)
  cylinder(0,412,0,2.1,.75,17,steel,8)
}

function convention({ball,cylinder,box,beam,windows}) {
  for(let i=0;i<6;i++) {
    const x=-51+i*20, z=5-((x+2)/13)**2
    box(x,19,z-22,20.5,38,44,0xdcded9)
    for(let j=0;j<8;j++) {
      box(x,7.5+j*4,z+.12,20,2.9,.5,0x455f6c)
      windows(x,6+j*4,z+.42,20,3,0x7997a1,1.9,3)
      box(x,5.82+j*4,z+.7,20.5,.69,2.4,pale)
    }
    for(let j=-4;j<=4;j++) box(x+j*2.3,21,z+.8,.24,32,.65,pale)
    box(x,38,z-22,21,1.2,46,pale)
    box(x,40,z-23,18,4,38,0x9eadae)
  }
  for(const [x,z,r] of [[-61,1,25.25],[63,1,19.55]]) {
    cylinder(x,6,z,r*.83,r*.83,12,0xd3d2c8,32)
    ball(x,29,z,r,r,0x629698)
    for (let j=-8;j<=8;j++) {
      const a = j*PI/18
      cylinder(x,29+r*sin(a),z,r*cos(a)+.18,r*cos(a)+.18,.26,steel,32)
    }
    for (let i=0;i<40;i++) {
      const a=tau*i/40
      const point=t=>[x+cos(a)*r*cos(t),29+r*sin(t),z+sin(a)*r*cos(t)]
      for(let j=-6;j<9;j++) {
        const t=j*PI/18
        beam(point(t),point(t+PI/18),.16,steel,true)
      }
    }
  }
}

function mapMuseum({box,beam,face,label,wall}) {
  const perimeter = [[-807,-1163.1],[-806.7,-1108.7],[-798.7,-1108.8],[-798.8,-1106.1],[-791,-1106],
    [-790,-1102.1],[-802.1,-1096.2],[-795.4,-1083.1],[-779.9,-1091.3],[-777.5,-1087.5],
    [-750.1,-1103.1],[-748.7,-1100.7],[-710.8,-1123],[-744.8,-1180.6],[-754.3,-1175.7],[-761.2,-1187.5]]
  const top = 27.5
  for (const [i,[x,z]] of perimeter.entries()) {
    const [u,v]=perimeter[(i+1)%perimeter.length]
    const w=Math.hypot(x-u,z-v)
    face([x,0,z],[u,0,v],[u,top,v],[x,top,z],0xebeae3)
    const nx=(v-z)/w*.04, nz=(x-u)/w*.04
    for(let j=0;j<w/3;j++) {
      const px=x+(u-x)*j*3/w-nx, pz=z+(v-z)*j*3/w-nz
      box(px,top/2,pz,.04,top,.04,0xa7a7a0)
    }
    for(let j=1;j<14;j++) beam([x-nx,2*j,z-nz],[u-nx,2*j,v-nz],.035,0xb8b8b2,true)
    beam([x,top,z],[u,top,v],.46,steel,true)
    const [cx,cz] = [-766,-1136]
    const m=[(cx+x)/2,top,(cz+z)/2]
    face([x,top,z],[u,top,v],[cx,top,cz],m,0xc9c9c0)
  }
  // Street-side glazed foyer and the return beside the two long mirrors.
  // Keeping the mullions separate makes the intermediate decks legible.
  for(const i of [6,7,9]){
    const [x,z]=perimeter[i],[u,v]=perimeter[i+1],w=Math.hypot(x-u,z-v)
    const at=(t,y,d)=>[x+(u-x)*t-(v-z)*d/w,y,z+(v-z)*t+(u-x)*d/w]
    const bays=Math.round(w/1.66),height=i===9?18.4:27.15
    wall(at(0,.19,.19),at(1,.19,.19),at(1,height,.19),at(0,height,.19),0xc0dde1,0,0,bays/16,5/16)
    for(let j=0;j<=bays;j++)beam(at(j/bays,.15,.32),at(j/bays,height,.32),.095,steel,true,.15)
    for(let j=1;j<6;j++){
      const y=j*height/5
      beam(at(0,y,.23),at(1,y,.23),.18,pale,true,.29)
      beam(at(0,y-.3,.23),at(1,y-.3,.23),.038,steel,true)
    }
    if(i===7){
      for(const side of [.28,.41,.54,.67])beam(at(side,.2,.66),at(side,4.67,.66),.135,steel,true)
      beam(at(.22,4.6,.8),at(.74,4.6,.8),.28,pale,true,1.38)
    }
  }
  for(const [base,h] of [[7,6],[14,11]]) {
    const mirror=(x,y,z,w,h,col,count)=>wall([x,y,z],[x,y,z+w],[x,y+h,z+w],[x,y+h,z],col,0,0,count/16,1/16)
    box(-807.22,base+h/2,-1136,.55,h+.48,53.5,0x323c43)
    for(let j=0;j<24;j++) {
      const z=-1162.5+(j+.5)*53/24
      mirror(-807.61,base,z-1.08,2.16,h,j%6===1?0x839ca4:0x9ab0ba,1)
      box(-807.67,base+h/2,z-1.08,.15,h,.067,0x42535a)
      box(-807.71,base+h-.27,z,.14,.043,2.19,steel)
    }
    box(-807.8,base+h,-1136,.3,.16,53,pale)
    box(-807.8,base,-1136,.3,.16,53,pale)
  }
  box(-807,3,-1136,.9,5,47,0x4e5959)
  wall([-807.51,.35,-1159.5],[-807.51,.35,-1112.5],[-807.51,5.5,-1112.5],[-807.51,5.5,-1159.5],0x647c81,0,0,20/16,1/16)
  for(let j=0;j<=20;j++){
    box(-807.58,3,-1159.5+j*2.35,.28,5,.14,steel)
    if(j>0)box(-807.68,3.51,-1160.675+j*2.35,.16,.08,2.27,shadow)
  }
  box(-765,28.4,-1136,41,1.8,33,0x9fa9a6,.525)
  box(-765,29.63,-1136,42,.74,34,pale,.525)
  label('MAP',-798.4,22.82,-1167.91,12.6,6.3,-2.655)

  const z=-1130
  box(-833.5,5.61,z,53,.77,5.1,0xb4b3ab)
  box(-833.5,5.99,z,53,.27,5.1,0xeeeae2)
  for(const side of [-1,1]) {
    box(-833.5,6.73,z+side*2.43,53,1.53,.28,0xe8e5dc)
    box(-833.5,7.51,z+side*2.43,53,.08,.35,0xe0ded6)
    box(-833.5,5.21,z+side*2.02,53,.09,.074,0x656560)
    box(-833.5,6.12,z+side*2.585,53,.04,.03,0x8f918d)
    for (let i=0;i<26;i++) box(-809-i*2,6.41,z+side*2.581,.027,2.17,.031,0xbbbab1)
    box(-833.5,5.19,z+side*2.41,53,.071,.175,0xc7c7c4)
    box(-833.5,5.2,z+side*.68,53,.067,.089,0x60676a)
    for(let i=0;i<13;i++)box(-809-i*4,5.169,z+side*.68,1.3,.026,.084,0xfffbee)
  }
  for(let i=1;i<53;i++)box(-807-i,5.222,z,.022,.018,4.82,0x757677)
  for(const x of [-848,-820]){
    box(x,2.62,z,.88,5.24,3.9,0xddd9ce)
    box(x,.32,z,.91,.43,3.95,0x918f88)
    for(let j=0;j<4;j++)box(x,.53+j*1.2,z,.893,.025,3.92,0x9a9b93)
    box(x,5.13,z,.92,.16,3.94,0x858886)
  }
  box(-864.4,2.95,z,9,5.9,12,0xd3d0c8)
  box(-864.4,6,z,9,.22,12,0xe6e6df)
  for(const side of [-1,1]) {
    box(-860.25,6.64,z+side*4.28,.42,1.32,3.45,0xe4e1d7)
    for(const x of [-863.19,-867.94]){
      beam([x,7.02,z+side*6.03],[x,1.13,z+side*17.22],.041,steel)
      for(let i=0;i<36;i+=4)box(x,6.56-i*.168,z+side*(6.15+i*.32),.061,.96,.061,steel)
    }
    for(let i=0;i<36;i++) {
      const y=6.09-i*.168
      box(-865.6,y/2,z+side*(6.15+i*.32),5.6,y,.34,0xc9c9c0)
    }
    beam([-862.35,6.61,z+side*5.72],[-862.35,.63,z+side*17.53],.76,0xe4e1da,true,1.28)
  }
  box(-868.74,6.77,z,.37,1.39,12,0xe4e1d7)
}

function yicang({box,beam,windows,wall,label}) {
  const pearl=0xf7f8fa, soffit=0x787e81, metal=0x39444b, curtain=0x5b8997
  // Local +X is the end facing Zhangjiabang. Keep the exposed steel frame
  // on the river side, the smooth suspended galleries face the cycleway.
  box(-1.7,11.6,-2.6,48.5,19.8,14.5,0x8a8981)
  for(let i=0;i<9;i++){
    const x=-27+i*6.75
    box(i===8?x-4.5:x,10,5,.87,20,.94,0xaaa8a0)
    box(x,13.98,12.22,.14,17.92,.16,metal)
    box(x,22.83,0,.35,.41,24.8,metal)
    if(i===8)break
    for(const side of [-1,1]){
      beam([x+3.375+side*3.35,5.28,12.25],[x+3.375-side*3.35,22.89,12.25],.106,metal,true)
    }
    for(let j=0;j<4;j++){
      beam([x,19.9,-12+j*6],[x,22.95,-6+j*6],.29,metal,true)
      beam([x,22.95,-12+j*6],[x,19.9,-6+j*6],.29,metal,true)
      windows(x+3.375,.44+j*4.94,6.94,6.58,4.5,0x698187,1.32,4.56)
      for(let k=0;k<5;k++)box(x+.64+k*1.34,2.7+j*4.94,7,.1,4.7,.14,metal)
    }
  }
  for(let j=0;j<5;j++){
    const y=.24+j*4.94
    box(0,y,9.18,55,.35,6.3,soffit)
    if(j>0){
      for(const h of [.5,.77,1.09])box(0,y+h,12.05,55,.062,.062,metal)
      for(let k=-25;k<=25;k++)box(k*1.08,y+.61,12.05,.055,1,.065,metal)
    }
  }

  // Each gallery has its own overhang. The thin chevrons stand clear of
  // the glazing and continue behind the translucent-looking terrace fronts.
  const endPane=(x,y,z,w,h,col,bays)=>{
    wall([x,y,z],[x,y,z+w],[x,y+h,z+w],[x,y+h,z],col,0,0,bays/16,1/16)
  }
  for(const [y,h,x,z] of [[3.95,.87,26,13.7],[7.5,4.88,28.35,13.5],[12.65,1.39,26.6,12],[16.9,1.79,27.2,12.3],[21.1,2.95,28.7,13.35]]){
    box((x-27.5)/2,y+h/2,(12.4-z)/2,x+27.5,h,z+12.4,pearl)
    box((x-27.5)/2,y-.08,(12.4-z)/2,x+27.49,.16,z+12.39,soffit)
    for(let i=0;i<16;i++)box(x-.02,y+h/2,12.1-i*1.58,.05,h,.019,0xd1d2d3)
    for(let i=-15;i<=15;i++)box(i*1.72,y+h/2,-z,.019,h,.012,0xcbd1d3)
  }
  for(const [y,h,x,z] of [[.26,3.58,23.92,11.35],[4.82,2.58,23.62,10.68],[12.38,.27,24.1,11.4],[14.04,2.78,24.9,10.61],[18.69,2.34,26.04,11.9]]){
    windows((x-27)/2,y,-z,x+27,h,curtain,1.56,h)
    endPane(x,y,-z,z+12,h,y>12?0x416372:0x31595b,16)
    if(h<2)continue
    for(let i=0;i<16;i++) box(x+.014,y+h/2,-z+i*(z+12)/16,.076,h,.05,metal)
    for(let i=0;i<34;i++) box(-27+(x+27)*i/34,y+h/2,-z-.014,.047,h,.076,metal)
    if(y<4)continue
    const bx=x+.48,bz=-z-.57
    for(let i=0;i<8;i++){
      const start=bz+i*2.94
      for(const k of [0,1])beam([bx,y,start+k*2.94],[bx,y+h,start+1.47],.092,pearl,true)
    }
    for(let i=-9;i<9;i++){
      for(const k of [0,1])beam([(i+k)*2.92,y,bz],[(i+.5)*2.92,y+h,bz],.067,pearl,true)
    }
    if(y<18){
      windows(0,y,-12.09,53,1.06,0x8ca2a5,1.48,1.06)
      endPane(bx+.23,y,-12,24,1.04,0x729798,16)
      box(0,y+1.09,-12.11,53,.069,.068,steel)
      box(bx+.23,y+1.09,0,.068,.069,24,steel)
    }
  }
  // South entrance, threshold, ramp rails and recessed double doors.
  box(0,.08,0,55,.38,25.88,0x929796)
  box(24.56,3.79,.1,3.93,.14,23.44,0xbb452c)
  for(let i=0;i<4;i++)box(27.76+i*.37,.11-.052*i,1.6,.39,.31,10.2,0xbdbdbb)
  for(const z of [-3.51,6.72]){
    for(let j=0;j<=3;j++)box(24+j*1.74,.71-.04*j,z,.052,1,.052,steel)
    for(const h of [.6,.86,1.18])beam([24,h,z],[29.22,h-.14,z],.03,steel)
  }
  for(let j=-1;j<3;j++){
    box(24.03,3.17,1.4*j, .11,.14,1.38,metal)
    box(24.17,1.37,1.4*j+.5,.073,.85,.031,steel)
  }
  box(-17.4,24.85,0,12.8,1.66,10,0xaaa9a3)
  for(let j=0;j<5;j++)box(-17.4,24.27+j*.26,-5.07,12.5,.14,.23,steel)
  label('艺仓美术馆',-18.1,9.8,-13.54,10.5,2.12,PI)
  label('展览',-5,2.07,-11.54,11,3.45,PI)

  // Low black pavilion opposite the museum, seen at 02:37 and 02:45.
  const dark=0x29292a
  box(-3,4.17,-46.94,37.35,8.1,13.32,dark)
  for(let i=0;i<2;i++){
    windows(-3,.43+i*4.06,-40.24,37.3,3.5,0x656870,1.63,3.5)
    endPane(15.73,.43+i*4.06,-53.55,13.31,3.5,0x565960,8)
  }
  for(const y of [4.06,8.25])box(-2.87,y,-46.4,40.8,.32,15.46,y<5?dark:pearl)
  for(let i=-4;i<=4;i++)box(-2.8+i*4.96,4.22,-39.25,.56,8.39,.78,pearl)
  for(const z of [-44.09,-48.85,-53.42])box(16.99,4.22,z,.61,8.39,.76,pearl)
  for(const y of [4.34,8.55]){
    box(17.36,y+.86,-46.3,.06,.06,15.36,dark)
    for(let i=0;i<17;i++)box(17.36,y+.44,-38.72-i*.94,.04,.86,.04,dark)
  }
  for(let i=0;i<51;i++)box(-21+i*.72,2.1,-40.05,.085,3.59,.34,dark)
}

function customs({box, cylinder, beam, ball, label, face}) {
  box(0,19,0,36.2,38,23.2,stone)
  // Layer reveals in front of the curtain wall and the banded stone wings.
  for(const s of [-1,1]){
    for(let i=0;i<14;i++)box(14.5*s,1.36+i*.77,11.99,7.79,.091,.35,0xa39a8b)
    for(const k of [-1,1]){
      box(14.58*s+k*1.62,7,12.18,1.74,6.36,.29,shadow)
      box(14.58*s+k*1.62,3.46,12.26,2.15,.36,.54,0xb8ad9b)
      for(let j=0;j<6;j++){
        const y=14.8+4.62*j
        box(14.58*s+k*1.62,y-1.55,12.17,2.21,.29,.61,pale)
        box(14.58*s+k*1.62,y+.33,12.09,1.84,.15,.22,0xbcb096)
      }
    }
    box(14.58*s,41.1,11.96,6.06,1.68,.28,0x988a77)
    for(let i=-4;i<=4;i++)box(14.58*s+i*.64,41.1,12.15,.28,1.88,.5,pale)
  }
  for(let i=-3;i<=3;i++)box(3*i,6.73,11.87,2.41,8.46,.38,0x3c403d)
  for(const x of [-6,-2,2,6]){
    cylinder(x,1.66,12.82,1.19,1.17,.79,pale)
    cylinder(x,11.04,12.82,1.16,1.16,.69,pale)
    box(x,11.39,12.82,2.44,.4,2.34,stone)
  }
  for(const y of [46.25,48.45,57.53,59.11,69.7,74.84]) {
    const w=y<49?16.63:y<60?12.6:y<70?11.7:10.32
    box(0,y,5,w,.237,w,0xafa18e)
  }
  for (const x of [-14.6,14.6]) for(const z of [-8,8]) {
    box(x,22,z,7.7,44,7.7,0xc5bca8)
    box(x,43.3,z,8.2,1.54,8.2,0xbbb6a8)
    for(let i=0;i<6;i++) for (const a of [-1.6,1.6]) {
      box(x+a,14.8+i*4.62,z+3.94,1.85,2.7,.19,shadow)
      box(x+Math.sign(x)*3.92,14.8+i*4.62,z+a,.18,2.7,1.85,shadow)
    }
  }
  for(let i=-3;i<=3;i++) {
    box(i*3,24,11.65,2.12,23,.2,0x3f4c50)
    for(let j=0;j<5;j++) box(i*3,14+j*4.6,11.8,2.24,1.43,.35,0x697677)
  }
  for(let i=-1.5;i<2;i++) cylinder(i*4,6.7,12.82,.83,.72,11.6,stone)
  box(0,12,12.1,21.7,1.2,4.8,0xe0d6c3)
  for(const y of [2,11.2,36.3,39.15]) box(0,y,0,38,1.04,25.3,0xd8d1be)
  for (const [h,y,w] of [[11.4,43.5,15.8],[11,54,12.3],[10.7,64.85,10.7],[4.7,72.35,9.65]]) {
    box(0,y,5,w,h,w,stone)
    box(0,y+h/2,5,w+1.1,.63,w+1.1,pale)
  }
  // Articulated stone pilasters on the transition plinth below the bell chamber.
  for (const s of [-1,1]) for (let j=-2;j<=2;j++) {
    box(2.55*j,43.4,5+7.95*s,1.15,6.8,.28,0xb8ae9a)
    box(7.95*s,43.4,5+2.55*j,.28,6.8,1.15,0xb8ae9a)
    if (Math.abs(j)<2) {
      box(2.55*j+1.275,43.4,5+7.95*s,.92,5.6,.18,0x7d7669)
      box(7.95*s,43.4,5+2.55*j+1.275,.18,5.6,.92,0x7d7669)
    }
  }
  for (const s of [-1,1]) for(let j=-2;j<=2;j++) {
    box(2*j,53.7,5+6.24*s,.87,6.96,.22,shadow)
    box(6.24*s,53.7,5+2*j,.22,6.96,.87,shadow)
    box(1.57*j,72.35,5+4.89*s,.76,3.3,.16,shadow)
    box(4.89*s,72.35,5+1.57*j,.16,3.3,.76,shadow)
  }
  for(let i=0;i<4;i++) {
    const a = PI/2*i
    label('clock',5.45*sin(a),64.5,5+5.45*cos(a),6.05,6.05,a)
  }
  // Stepped pyramidal stone crown above the belfry cornice (profile ~76–79 m + mast).
  box(0,74.9,5,10.9,.55,10.9,pale)
  box(0,75.45,5,9.3,.65,9.3,stone)
  box(0,76.1,5,7.4,.65,7.4,0xc5bca8)
  const cap=[[-1,1],[1,1],[1,-1],[-1,-1]]
  for (let i=0;i<4;i++) {
    const [ax,az]=cap[i],[bx,bz]=cap[(i+1)%4]
    const b0=[ax*3.9,76.1,5+az*3.9],b1=[bx*3.9,76.1,5+bz*3.9]
    const t0=[ax*.95,78.85,5+az*.95],t1=[bx*.95,78.85,5+bz*.95]
    face(b0,b1,t1,t0,i%2?0xbab09d:0xcbc2b0)
    beam(b0,t0,.16,pale,true)
  }
  box(0,78.95,5,2.05,.38,2.05,pale)
  cylinder(0,79.55,5,.88,.22,.92,0x5a6a64,8)
  beam([0,79.9,5],[0,89.6,5],.153,steel)
  ball(0,89.7,5,.23,.25,steel)
}

function hsbc({box,ball,cylinder,beam,face}) {
  box(0,12.7,0,83,25.4,51.7,stone)
  for(let i=-11;i<=11;i++){
    const x=i*3.47
    for(let j=1;j<5;j++){
      const y=3.75+j*4.85
      box(x,y+.55,26.68,1.88,.134,.19,0xb6aea0)
      box(x,y+1.59,26.43,2.31,.23,.76,pale)
      box(x,y,26.56,.103,2.52,.21,0xb8a891)
    }
    if (Math.abs(i)>2) {
      box(x,2.87,26.8,1.98,.14,.24,0xada393)
      for(const s of [-1,1])box(x+s*1.12,3.79,26.43,.34,4.72,.85,0xd5c8b1)
    }
    if(Math.abs(i)>4){
      box(x,21.72,26.81,2.77,.22,1.31,pale)
      for(let j=-2;j<=2;j++)box(x+.49*j,21.23,27.19,.18,.88,.26,stone)
    }
  }
  // Three grand central semicircular arched entrances beneath the Corinthian portico.
  for (const ax of [-5.2,0,5.2]) {
    const r=1.55, spring=3.85
    box(ax,spring*.5+.35,26.26,r*2,spring-.7,.66,0x2e3538)
    for (let k=0;k<8;k++) {
      const a0=k*PI/8, a1=(k+1)*PI/8
      const p0=[ax+r*cos(a0),spring+r*sin(a0),26.58], p1=[ax+r*cos(a1),spring+r*sin(a1),26.58]
      const q0=[ax+(r+.38)*cos(a0),spring+(r+.38)*sin(a0),26.64], q1=[ax+(r+.38)*cos(a1),spring+(r+.38)*sin(a1),26.64]
      face([ax,spring,26.56],p0,p1,p1,0x2e3538)
      face(p0,p1,q1,q0,pale)
    }
    box(ax,spring+r+.22,26.74,.52,.62,.28,0xe6decc)
    for (const s of [-1,1]) box(ax+s*(r+.32),spring*.5+.3,26.52,.62,spring-.4,.78,0xd9ceb8)
  }
  for(const y of [5.86,19.86,24.34,25.47])box(0,y,26.46,83.8,.22,1.54,0xb4a490)
  for(const s of [-1,1])for(let i=0;i<9;i++){
    box(s*(23.24+2.12*i),30.59,25.29,.92,.93,1.28,0xe4dbca)
  }
  for (let i=-11;i<=11;i++) for (let j=0;j<5;j++) {
    if (j===0 && Math.abs(i)<=2) continue
    box(i*3.47,3.75+j*4.85,26.18,1.76,j===0?4.6:2.65,.7,shadow)
    box(i*3.47,2.23+j*4.85,26.62,2.28,.33,.73,pale)
  }
  for (const s of [-1,1]) {
    for (let i=-6;i<=6;i++) for (let j=0;j<5;j++) {
      box(s*41.55,3.7+j*4.85,i*3.65,.36,2.71,1.8,shadow)
    }
    for (const j of [-1,1]) {
      const x=32*s, z=21*j
      box(x,27.6,z,18.4,4.4,9.6,stone)
      box(x,29.92,z,18.9,.77,10.2,pale)
      for(let i=-2;i<=2;i++) box(x+3.25*i,27.72,z+4.89,1.92,2.4,.27,shadow)
    }
  }
  for (const y of [1,6.5,20.8,24.8]) box(0,y,0,84.8,.91,53.3,0xe2d8c3)
  for(let i=-2.5;i<=2.5;i++) {
    const x=i*5
    cylinder(x,13.65,27.38,.86,.71,14.25,0xe4dbcb)
    cylinder(x,6.81,27.38,1.26,1.18,.69,pale)
    cylinder(x,19.67,27.38,.76,1.16,.96,0xdfd4c2)
    box(x,20.37,27.38,2.13,.83,2.19,pale)
  }
  box(0,22.68,27.2,30.9,4.56,3.7,stone)
  box(0,24.58,29.1,32.6,.34,.9,0x8c7f6c)
  box(0,25.06,29.18,33.4,.62,1.15,pale)
  face([-16,25,29.15],[16,25,29.15],[0,30,29.15],[-8,27.5,29.15],0xc4b59d)
  face([-14.3,25.42,29.22],[14.3,25.42,29.22],[0,29.42,29.22],[0,29.42,29.22],0x9c8e78)
  ball(0,27.1,29.32,1.35,1.02,pale)
  for(const s of [-1,1]){
    box(s*2.35,26.75,29.3,1.85,.5,.26,0xd9ceba)
    beam([s*16.5,25,29.4],[0,30,29.4],.83,pale,true)
    beam([s*14.6,25.42,29.35],[0,29.45,29.35],.34,0xd6cbb6,true)
  }
  box(0,29.11,2,33,8.3,32,0xb9ad97)
  cylinder(0,35.8,2,14.23,14.23,7.3,stone,40)
  for(let i=0;i<24;i++) {
    const a=tau*i/24
    box(14.3*sin(a),35.62,2+14.3*cos(a),1.84,4.93,.42,shadow,a)
  }
  for(let i=0;i<24;i++){
    const a=tau*(i+.5)/24
    box(14.36*sin(a),35.51,2+14.36*cos(a),.66,6.02,.82,pale,a)
  }
  cylinder(0,38,2,14.92,14.92,.32,0x978871,40)
  cylinder(0,39,2,15,15,1.46,pale,40)
  ball(0,38.92,2,14,12.5,0x667573)
  for(let i=0;i<16;i++) {
    const a=i*PI/8
    const at = t=>[14.1*cos(t)*sin(a),39+12.5*sin(t),2+14.1*cos(t)*cos(a)]
    for(let j=0;j<6;j++) beam(at(j*PI/12),at((j+1)*PI/12),.2,0xa5ad9f)
  }
  cylinder(0,52.5,2,2.7,2.7,3.1,stone,16)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    box(2.74*sin(a),52.45,2+2.74*cos(a),.88,2.1,.24,shadow,a)
    box(2.82*sin(a+PI/8),52.5,2+2.82*cos(a+PI/8),.36,2.8,.36,pale,a+PI/8)
  }
  cylinder(0,54.08,2,3.05,3.05,.34,pale,16)
  ball(0,54.15,2,2.7,1.9,0x53645e)
  beam([0,55,2],[0,63,2],.14,steel)
}

function nanpu({box,beam,label,face}) {
  const deck = 48.9, concrete = 0xccc9bb, edge = 0xb8744c
  box(0,deck-.53,0,846,1.06,30.35,0x585962)
  for (const side of [-1,1]) {
    box(0,deck-2.37,side*11.78,846,2.68,.75,0x6b6460)
    box(0,deck-3.73,side*11.78,846,.26,1.58,0x777168)
    box(0,deck-.67,side*15,846,1.4,.47,edge)
    box(0,deck+.25,side*14,846,.52,2.26,concrete)
    box(0,deck+1.38,side*15.1,846,.12,.12,pale)
    box(0,deck+.69,side*12.49,846,1.38,.28,steel)
    for(let i=-70;i<=70;i++) box(6*i,deck+.88,side*15.08,.18,1.38,.15,steel)
    for(let i=-13;i<=13;i++) {
      const x=i*31.5
      box(x,deck+5.3,side*12, .19,10.6,.19,0x636d72)
      beam([x,deck+10.55,side*12],[x,deck+11.4,side*9.4],.13,steel)
      box(x,deck+11.34,side*9.1,.56,.22,1.66,shadow)
    }
  }
  for(let i=-70;i<=70;i++) box(6*i,deck-1.9,0,.5,1.76,27,0x77726a)
  for(const sign of [-1,1]) {
    const x=211.5*sign
    for (const s of [-1,1]) {
      const z=18*s
      box(x,4,z,14,8,12.5,concrete)
      box(x,25,z,9.2,39,7.25,concrete)
      box(x,99,z,6.6,110,5.1,0xdeddd2)
      box(x,99,z+2.54*s,4.12,108,.17,0xb8b8ad)
      box(x,153.53,z,6.95,1,5.37,pale)
      beam([x,100,z],[x,deck,12.84*s],.185,steel)
      for (let j=1;j<=22;j++) {
        for (const k of [-1,1]) {
          const start=[x+2.72*k,97+j*2.38,z-s]
          const end=[x+(5.5+j*9)*k,deck,12.84*s]
          beam(start,end,.164,0xa3a7a2)
          beam(end,end.map((v,i)=>v+(start[i]-v)*.027),.255,0x777875)
        }
      }
    }
    box(x,42.5,0,9.1,5.65,34,concrete)
    box(x,89.4,0,6.38,7.27,33.5,0xdbd9ce)
    for (const side of [-1,1]) label('南 浦 大 桥',x+3.34*side,89.4,0,19.8,4.5,side*PI/2)
    for(const d of [310,379]) {
      box(sign*d,21.46,0,4.6,42.92,18,concrete)
      box(sign*d,43.8,0,6.2,2.48,26,concrete)
    }
  }
  for(const spiral of [false,true]) {
    const spans = spiral?110:36
    const path = (t,d) => {
      const a=t*tau*2.37
      const y=deck*(1-t)
      if (spiral) return [-423-(124+d)*sin(a),y,(124+d)*cos(a)-124]
      return [423+1540*t,y,d-174*t*t]
    }
    const drop = ([x,y,z])=>[x,y-2.55,z]
    for(let i=0;i<spans;i++) {
      const t=i/spans,u=(i+1)/spans
      const a=path(t,-15),b=path(t,15),c=path(u,15),d=path(u,-15)
      face(a,b,c,d,0x5c6060)
      face(drop(a),drop(b),drop(c),drop(d),0x7f7e75)
      for(const [from,to] of [[a,d],[b,c]]) {
        face(from,to,drop(to),drop(from),0xb4afa4)
        beam(from,to,1.23,edge,true)
      }
      if(!spiral || i%3===0) {
        const [x,y,z]=path(t,0)
        if(y>2) box(x,y*.5-1,z,5.34,y-1,13.75,concrete,spiral?-t*tau*2.37:0)
      }
    }
  }
}

function sign(text) {
  const canvas=document.createElement('canvas')
  canvas.height=256
  canvas.width=text==='clock'?256:text==='MAP'?512:1024
  const c=canvas.getContext('2d')
  if (text==='clock') {
    c.translate(128,128)
    for (const [r,color] of [[125,'#1d2a30'],[111,'#ede6ca']]) {
      c.fillStyle=color
      c.beginPath()
      c.arc(0,0,r,0,tau)
      c.fill()
    }
    c.fillStyle='#2d302d'
    for(let i=0;i<12;i++) {
      c.fillRect(-4,-105,8,19)
      c.rotate(PI/6)
    }
    c.rotate(-PI*.32)
    c.fillRect(-6,-78,12,89)
    c.rotate(PI*.64)
    c.fillRect(-4,-99,8,117)
  } else if (text==='展览') {
    c.fillStyle='#edc347'
    c.beginPath()
    c.moveTo(0,0);c.lineTo(659,0);c.lineTo(768,116);c.lineTo(0,142)
    c.fill()
    c.fillRect(748,193,276,62)
    c.fillStyle='#224792'
    c.fillRect(0,148,591,74)
    c.fillStyle='#252728'
    c.font='bold 48px "Microsoft YaHei"'
    c.fillText('新黄金时代',39,56)
    c.font='bold 61px Georgia'
    c.fillText('NEO GOLDEN AGE',35,111)
    c.font='bold 26px Arial'
    c.fillText('2020.11 – 2021.03',768,235)
    c.fillStyle='#f6f4eb'
    c.fillText('MAM  ·  MODERN ART MUSEUM',33,193)
  } else if (text==='MAP') {
    c.fillStyle='#192022'
    c.font='bold 162px Arial'
    c.fillText('M',34,144)
    c.fillText('A',167,224)
    c.fillText('P',290,144)
  } else {
    c.fillStyle=text.startsWith('南')?'#733830':'#212a2b'
    c.font='bold 183px KaiTi, "Microsoft YaHei", sans-serif'
    c.textAlign='center'
    c.fillText(text,512,192,988)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace=THREE.SRGBColorSpace
  tex.anisotropy=4
  return new THREE.MeshBasicMaterial({map:tex,alphaTest:.39})
}

export function addLandmarks(scene) {
  const solidMaterial = new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})
  const glassMaterial = reflectiveGlass(new THREE.MeshLambertMaterial({
    map:curtainWall(),vertexColors:true,side:THREE.DoubleSide,emissive:0x15252c
  }),scene)
  const signs = new Map()
  for(const [name, model, x, z, rotation] of [
    ['东方明珠广播电视塔',pearl,-451.34,-1318.70,0],
    ['上海中心大厦',shanghaiTower,121.04,-615.87,0],
    ['上海环球金融中心',swfc,289.67,-729.20,PI/4+.088],
    ['金茂大厦',jinMao,133.95,-803.92,0],
    ['上海国际会议中心',convention,-744.6,-1271,-2.21],
    ['浦东美术馆',mapMuseum,0,0,0],
    ['上海艺仓美术馆',yicang,765.57,1277.94,-1.278],
    ['江海关大楼',customs,-1387.5,-955.27,1.682],
    ['原汇丰银行大楼',hsbc,-1395.29,-883.13,1.695],
    ['南浦大桥',nanpu,88.2,2491.47,-.4028]
  ]) {
    const group = new THREE.Group()
    group.position.set(x,0,z)
    group.rotation.y=rotation
    group.name=name
    const solid=batch(solidMaterial), wall=batch(glassMaterial)
    function label(text,x,y,z,w,h,yaw) {
      if(!signs.has(text)) signs.set(text,sign(text))
      const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),signs.get(text))
      m.position.set(x,y,z)
      m.rotation.y=yaw
      group.add(m)
    }
    model({...shapes(solid,wall),label})
    solid.flush(group)
    wall.flush(group)
    scene.add(group)
  }
}
