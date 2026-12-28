import * as T from 'three'
import district from '../data/puxi.json' with {type:'json'}
import {Props,lambert,random,Surface} from './mesh.js'
import {batch,shapes} from './landmarks.js'

export const sites=new Set(Object.keys(district.sites))
const stone=0xd5cbb6,white=0xf0ece0,bronze=0x61564b,iron=0x465358,sea=0x294952
const steel=0x9ba9aa
const baseMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function piece(scene,name,x,z,rotation,build){
  const g=new T.Group(),b=batch(baseMaterial)
  g.name=name;g.position.set(x,0,z);g.rotation.y=rotation
  build(shapes(b))
  b.flush(g);scene.add(g)
}
function pad(g,ring,y,h,color){
  const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)))
  const geo=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false})
  geo.rotateX(-Math.PI/2)
  const m=new T.Mesh(geo,lambert(color));m.position.y=y;g.add(m)
}
// Three separate granite blades follow the six corners of each mapped foot.
function memorial(scene){
  const [x,z]=[-1242.1,-1583.5]
  const parts=['w524424597','w524424600','w524424604'].map(id=>district.sites[id])
  piece(scene,'上海市人民英雄纪念塔',x,z,0,({cylinder,beam,face})=>{
    cylinder(-3,1.6,0,25,25,3.3,0xb7ad9e,64)
    cylinder(-3,3.47,0,25.3,25.3,.49,white,64)
    cylinder(-3,3.98,0,22,22,.67,0x9f9587,64)
    cylinder(0,4.35,0,13,13,.41,0xcabfaa,40)
    for(const part of parts){
      const dx=part.reduce((sum,[a])=>sum+a-x,0)/part.length,dz=part.reduce((sum,[,b])=>sum+b-z,0)/part.length
      const base=part.map(([a,b])=>[a-x+dx*.116,b-z+dz*.116])
      const far=base.map(([a,b])=>Math.hypot(a,b))
      const min=Math.min(...far),max=Math.max(...far)
      for(const [low,hi,scale1,scale2] of [[4.5,17,1,.94],[17,48,.94,.89],[48,64,.89,.8]]){
        const at=(i,y,sc)=>[base[i][0]*sc,y-(y===64?6.75*(far[i]-min)/(max-min):0),base[i][1]*sc]
        for(let i=0;i<base.length;i++){
          const j=(i+1)%base.length
          const color=[0xeedecd,0xd1c2b4,0xaa9989,0xbcaea1,0xf3e8d9,0xb3a495][i]
          face(at(i,low,scale1),at(j,low,scale1),at(j,hi,scale2),at(i,hi,scale2),color)
          if(hi===64){
            const mid=[dx*.9,60,dz*.9]
            face(at(i,hi,scale2),at(j,hi,scale2),mid,mid,white)
          }
        }
      }
    }
    for(let i=0;i<52;i++){
      const a=i*Math.PI/26
      beam([-3+24*Math.cos(a),3.7,24*Math.sin(a)],[-3+24*Math.cos(a),4.78,24*Math.sin(a)],.085,iron)
    }
  })
  const low=new T.Group();low.name='外滩 · 观光隧道入口平台'
  pad(low,district.sites.w160033736,.07,3.3,0xbdafa0)
  pad(low,district.sites.w160033736,3.38,.24,0xe2d9c6)
  scene.add(low)
}
function signal(scene){
  const ring=district.sites.w440730276
  const cx=ring.reduce((a,b)=>a+b[0]/4,0),cz=ring.reduce((a,b)=>a+b[1]/4,0)
  piece(scene,'外滩信号台',cx,cz,2.205,({box,ball,beam,cylinder})=>{
    const brick=0x9c4b3b
    box(0,5,0,20,10,8.1,stone)
    for(let i=0;i<7;i++)box(0,2+i*1.25,0,20.32,.4,8.35,brick)
    for(let i=-3;i<=3;i++)for(const s of [-1,1]){
      box(i*2.72,7.64,s*4.23,1.63,3.16,.21,sea)
      ball(i*2.72,9.1,s*4.23,.846,.9,sea)
      box(i*2.72+1.3,6,s*4.28,.39,9.6,.41,stone)
    }
    box(0,10.24,0,20.48,.4,8.71,white)
    cylinder(-4,22.16,0,3.46,2.19,35.6,stone,30)
    for(let i=0;i<18;i++)cylinder(-4,11+i*1.48,0,3.41-i*.058,3.38-i*.058,.46,brick,30)
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2
      for(let i=0;i<6;i++)box(-4+(3.35-i*.16)*Math.sin(a),13+4.2*i,(3.35-i*.16)*Math.cos(a),1.02,2.2,.22,iron,a)
    }
    for(const y of [34.75,39.9]){
      cylinder(-4,y,0,3.61,3.68,.47,white,28)
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8
        box(-4+3.43*Math.sin(a),y+.7,3.43*Math.cos(a),.16,1.29,.16,iron)
      }
    }
    cylinder(-4,45.08,0,.284,.148,10,iron)
    beam([-6,47,0],[-2,47,0],.102,iron);ball(-4,45,0,.74,.74,bronze)
  })
}
// Retain the component footprints of the two towers. The enclosing polygons
// describe their full sites, so extrude just the podium to avoid giant boxes.
export const podiumHeights={w51317372:36,w445161727:29}
function roofline(scene){
  piece(scene,'上海世茂广场 · 双桅杆',-2743,-700,.43,({beam,box,cylinder})=>{
    for(const side of [-1,1]){
      const x=side*12
      cylinder(x,286.5,0,1.01,.5,93,0xb9c2c2)
      for(let i=0;i<4;i++)box(x,253+i*11,0,3.6,.92,3.6,white)
      for(const k of [-1,1])beam([x,310,0],[x,240,k*10],.58,0xc7cccc)
    }
    for(let i=0;i<8;i++){
      box(0,248+i*2.8,-1,25,.74,1.06,0xafc5d3)
      box(0,249+i*2.8,0,23,2,.54,sea)
    }
  })
}

function foreshore(scene){
  const rnd=random(10122)
  const plaza=new Surface(),revet=new Surface(),green=new Surface()
  for(const [index,path] of district.quay.entries()){
    const group=new T.Group(),p=new Props()
    group.name=['中山东一路 · 外滩平台','十六铺 · 亲水平台','南外滩 · 绿岸','北外滩 · 步道'][index]
    const line=new T.CurvePath()
    for(let i=1;i<path.length;i++){
      if(Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])<.05)continue
      line.add(new T.LineCurve(new T.Vector2(...path[i-1]),new T.Vector2(...path[i])))
    }
    const length=line.getLength(),count=Math.ceil(length/4)
    const width=[19.8,8.8,5.6,8.1][index],h=[3.31,1.89,.6,1.41][index]
    const at=d=>line.getPoint(T.MathUtils.clamp(d/length,0,1))
    const frame=d=>{
      const center=at(d),t=at(d+7).sub(at(d-7)).normalize()
      return {pos:(u,y)=>[center.x+t.y*u,y,center.y-t.x*u],a:Math.atan2(t.x,t.y)}
    }
    const slices=Array.from({length:count+1},(_,i)=>frame(length*i/count))
    const slab=(sheet,u,y,v,z)=>sheet.strip(slices.map(({pos},i)=>[pos(u,y),pos(v,z),0,i,1]))
    slab(plaza,-width,h,.52,h)
    slab(revet,.5,-2.84,.5,h);slab(revet,-width,.05,-width,h)
    slab(green,-width-2.7,h+.2,-width+.36,h+.2)
    slab(revet,-width-2.7,.04,-width-2.7,h+.2)
    for(let i=1;i<slices.length;i++){
      const a=slices[i-1].pos,b=slices[i].pos
      p.beam(a(.61,h-.14),b(.61,h-.14),.18,0xe4decb)
      p.beam(a(.17,h+1.14),b(.17,h+1.14),.083,steel)
      p.beam(a(.17,h),a(.17,h+1.15),.115,iron)
      if(!index){
        p.beam(a(.6,.56),b(.6,.56),.115,bronze)
        p.beam(a(.58,-1.11),b(.58,-1.11),.21,0x686964)
        p.beam(a(.09,h+.51),b(.09,h+.51),.055,steel)
      }
    }
    for(let d=6;d<length-5;d+=index?31:23){
      const {pos,a}=frame(d)
      const u=index?-3.42:-6.15
      p.beam(pos(u,h),pos(u,h+5.35),.127,iron)
      p.beam(pos(u,h),pos(u,h+.91),.267,bronze)
      if(index){
        p.box(pos(u,h+5.42),1.26,.21,.38,iron,a)
      }else{
        p.beam(pos(u-1,h+4.61),pos(u+1,h+4.61),.12,bronze)
        for(const side of [-1,0,1]){
          const y=h+(side===0?5.87:5.04)
          p.box(pos(u+side*.86,y),.47,.91,.47,0xffefcc,a)
          p.box(pos(u+side*.86,y+.5),.61,.159,.6,bronze,a)
        }
      }
    }
    const crown=new T.IcosahedronGeometry(1,0)
    for(let d=4;d<length;d+=7.1+rnd()*3.7){
      if(!index&&d>161&&d<773&&Math.floor(d/68)%3===1)continue
      const {pos}=frame(d),u=-width-1.4
      const ht=(index?5.7:3.59)+rnd()*2.4
      p.beam(pos(u,.22),pos(u,h+ht),.238,0x625349)
      for(let i=0;i<4;i++){
        p.temp.position.fromArray(pos(u+rnd()*2.88-1.44,h+ht+rnd()*1.75-1.12))
        p.temp.position.z+=rnd()*3-1.5
        p.temp.rotation.set(.6,rnd()*2,rnd())
        const r=1.54+rnd()*.94
        p.temp.scale.set(r,.85*r,r)
        p.add(crown,[0x60743b,0x445f32,0x859046,0x607a48][Math.floor(rnd()*4)])
      }
    }
    p.finish(group,false)
    scene.add(group)
  }
  plaza.finish(scene,lambert(0xb9b2a4));revet.finish(scene,lambert(0x8e8980));green.finish(scene,lambert(0x677538))
}

function pontoons(scene){
  const g=new T.Group(),p=new Props()
  g.name='金陵东路与十六铺 · 趸船和引桥'
  for(const [id,line] of district.piers){
    const a=line[0],b=line.at(-1),closed=a[0]===b[0]&&a[1]===b[1]
    if(!closed){
      for(let i=1;i<line.length;i++){
        const [x,z]=line[i-1],[u,v]=line[i]
        const m=Math.atan2(u-x,v-z),l=Math.hypot(u-x,v-z)
        const w=id==='160033709'?2.36:3.6
        p.box([(x+u)/2,-.47,(z+v)/2],w,.52,l,0x908981,m)
        for(const s of [-1,1])p.box([(x+u)/2+s*(w/2)*Math.cos(m),.77,(z+v)/2-s*(w/2)*Math.sin(m)],.105,.166,l,steel,m)
      }
      continue
    }
    pad(g,line.slice(0,-1),-2.75,1.64,0x3e4847)
    pad(g,line.slice(0,-1),-1.11,.29,0xb3997d)
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[u,v]=line[i],l=Math.hypot(u-x,v-z)
      const m=Math.atan2(u-x,v-z),n=Math.ceil(l/5)
      p.box([(x+u)/2,.45,(z+v)/2],.14,.132,l,white,m)
      for(let j=0;j<n;j++){
        const cx=x+(u-x)*j/n,cz=z+(v-z)*j/n
        p.box([cx,-.23,cz],.15,1.4,.15,steel)
        p.box([cx,-1.86,cz],.53,1.64,.48,0x20292c,m)
      }
      if(l>28){
        for(let j=0;j<=n;j++)p.box([x+(u-x)*j/n,1.16,z+(v-z)*j/n],.156,3.88,.156,white,m)
        p.box([(x+u)/2,3.18,(z+v)/2],4.37,.38,l,0x627a81,m)
        p.box([(x+u)/2,2.92,(z+v)/2],4.44,.19,l,white,m)
      }
    }
  }
  p.finish(g,false);scene.add(g)
}

export function addWestBank(scene){
  memorial(scene);signal(scene);roofline(scene);foreshore(scene);pontoons(scene)
}
