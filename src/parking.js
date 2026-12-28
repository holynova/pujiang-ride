import * as T from 'three'
import {Props,random} from './mesh.js'
import {position} from './route.js'

// Short stretches of parallel parking along the service road. Coordinates are
// the ends of OSM street segments, not observations of individual vehicles.
export function addParking(scene){
  const groups=[
    [-3,-154.1,74.2,-67.2,4.5,14,102],
    [107.1,-30.1,161.4,34.2,4.5,9,77],
    [233.6,93,435.2,405.1,6.2,15,357]
  ]
  const wheel=new T.CylinderGeometry(1,1,1,16).rotateZ(Math.PI/2)
  const pos=[],idx=[]
  const profile=[[-2.18,.73,.64],[-1.88,.87,.85],[-1.28,.9,.93],[-.77,.73,1.41],[.6,.72,1.43],[1.39,.86,.91],[1.99,.84,.83],[2.2,.78,.62]]
  for(const [z,w,y] of profile){
    const k=pos.length/3
    pos.push(-w,.46,z,-w,y,z,w,y,z,w,.46,z)
    if(k)for(let i=k;i<k+3;i++)idx.push(i,i-4,i+1,i+1,i-4,i-3)
  }
  const shell=new T.BufferGeometry()
  shell.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  shell.setIndex(idx);shell.computeVertexNormals()
  const paint=[0xefefeb,0xe5e5e1,0xd7dbe0,0xa2a7ac,0x454e56,0x1a2d40,0x8c3032,0xe6e9ea,0x393e40]
  const rng=random(420)
  const sample=Array.from({length:851},(_,i)=>position(2450+i))
  for(const [ax,az,bx,bz,w,start,end] of groups){
    const group=new T.Group(),p=new Props()
    group.name='滨江支路 · 路侧泊位'
    group.rotation.y=Math.atan2(bx-ax,bz-az);group.position.set(ax,0,az)
    const x=-w/2-1.06
    for(let d=start;d<end;d+=6.26){
      const world=new T.Vector3(x,0,d).applyEuler(group.rotation).add(group.position)
      if(sample.some(([a,b])=>Math.hypot(a-world.x,b-world.z)<6.2))continue
      const box=(u,v,z,W,H,D,C)=>p.box([x+u,v,z+d],W,H,D,C)
      box(0,.04,0,2.36,.04,6.26,0x7c7e7f)
      box(0,.071,-3.08,2.32,.009,.087,0xf5eee1)
      box(-1.18,.12,0,.16,.18,6.26,0xc5c3b9)
      if(rng()<.26)continue
      const car=paint[Math.floor(rng()*paint.length)],height=.96+rng()*.16
      const dark=0x35404a
      box(0,.069,0,1.82,.015,4.19,0x373b3b)
      box(0,.598,0,1.799,.54,4.25,car)
      p.temp.rotation.set(0,0,0);p.temp.position.set(x,.066,d);p.temp.scale.set(1,height,1);p.add(shell,dark)
      box(0,.95,0,1.78,.125,3.58,car)
      box(0,1.427*height+.07,-.06,1.49,.076,1.55,car)
      for(const s of [-1,1]){
        box(.82*s,.995,-.06,.053,.61,.085,car)
        box(.94*s,1.013,.89,.19,.114,.161,car)
        box(0,.51,2.141*s,1.69,.31,.063,car)
        box(0,.55,2.18*s,.42,.147,.022,0x315798)
        box(s*.58,.733,-2.155,.494,.173,.078,0xbe3d34)
        box(s*.58,.731,2.155,.494,.157,.078,0xf6f5de)
        for(const k of [-1,1]){
          p.temp.rotation.set(0,0,0)
          p.temp.position.set(x+.85*s,.378,d+k*1.42)
          p.temp.scale.set(.192,.315,.315);p.add(wheel,0x222426)
          p.temp.position.x=x+.96*s;p.temp.scale.set(.016,.193,.193);p.add(wheel,0xc3c7ca)
        }
        p.beam([x+.702*s,1.45*height,d-.69],[x+.856*s,.93,d-1.27],.043,car)
        p.beam([x+.702*s,1.45*height,d+.61],[x+.856*s,.93,d+1.35],.041,car)
      }
    }
    p.finish(group);scene.add(group)
  }
}
