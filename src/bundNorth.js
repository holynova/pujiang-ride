import * as T from 'three'
import city from '../data/city.json' with { type: 'json' }
import { batch, shapes } from './landmarks.js'

// Street number, footprint ID, eave height, courses, bay pitch, stone, opening style.
// Tags and measured heights are distinguished from modelling estimates in docs/bund-north.md.
const addresses=[
 ['14','w178405872',30,6,3.5,0xb2977d,'deco'],
 ['15甲','w178405874',21,5,3.6,0xcac0ad,'bank'],
 ['15','w178405875',21,4,4.6,0xaba294,'rustic'],
 ['16','w1196704496',25,6,3.5,0xc1b198,'bank'],
 ['17','w1196704497',37.3,9,3.4,0xcdbba0,'news'],
 ['18','w1196704498',27.4,6,3.7,0xd5c8b0,'bank'],
 ['19','w177998982',27.8,6,3.46,0xe0dacb,'palace'],
 ['20','r2376366',39.8,9,3.12,0xb4a189,'sassoon'],
 ['23裙楼','w177998983',34.1,8,3.45,0xb7aa98,'deco'],
 ['23','w177995050',63.5,15,3,0xc3b59c,'boc'],
 ['24','w177993356',32.2,7,3.26,0xcac0ac,'bank'],
 ['26','w177931019',31.8,7,3.5,0xb99b82,'rustic'],
 ['27','w177930855',29.4,6,4.3,0xd5c8ac,'bank'],
 ['28','w177930858',31.5,7,3.36,0xbba588,'rustic'],
 ['29','w177930859',25.2,6,3.72,0xd0c5af,'bank'],
 ['32东','w177929888',38,10,3.9,0xdfd1b5,'hotel'],
 ['32中','w177929849',46,12,3.9,0xd0c0a2,'hotel'],
 ['32塔','w446944635',56,15,3.9,0xd9ccb3,'hotel'],
 ['32西','w177929846',52,14,3.9,0xd6c8af,'hotel'],
 ['33','w160152535',10.4,2,4.2,0xb88065,'consulate']
]
// CBMF infill between the mapped historic structures, not a second tower.
export const northIds=new Set([...addresses.map(a=>a[1]),'c472300'])

const trim=0xe5dbc7, dark=0x514b41, ledge=0x928270, cream=0xd1c1a6
const glass=[0x384346,0x454c4e,0x526062,0x444844,0x696862,0x40474c,0x394344]
const bronze=0x485e56, copper=0x2b7562, brick=0x984b38
const {cos,sin,PI}=Math

// Local X follows the wall towards the observer's right, Z is the outward normal.
function plane(a,b,parts){
  const dir=b.clone().sub(a),len=dir.length()
  dir.normalize()
  const dx=dir.x,dz=dir.y,mid=a.clone().lerp(b,.5),yaw=Math.atan2(-dz,dx)
  function point(x,y,z){return [mid.x+x*dx-z*dz,y,mid.y+x*dz+z*dx]}
  function rect(x,y,z,w,h,c){
    parts.face(point(x-w*.5,y-h*.5,z),point(x+w*.5,y-h*.5,z),
      point(x+w*.5,y+h*.5,z),point(x-w*.5,y+h*.5,z),c)
  }
  function box(x,y,z,w,h,d,c){parts.box(...point(x,y,z),w,h,d,c,yaw)}
  function beam(a,b,r,c){parts.beam(point(...a),point(...b),r,c)}
  function cylinder(x,y,z,r,t,h,c){parts.cylinder(...point(x,y,z),r,t,h,c,12)}
  return {point,rect,box,beam,cylinder,len,parts}
}

function hip(f,x,z,w,d,y,h,top,colors,ribs=0){
  const {point,beam,parts}=f
  const corners=(s,r)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>[x+w*s*u/2,y+h*r,z+d*s*v/2])
  const b=corners(1,0),t=corners(top,1)
  for(let i=0;i<4;i++){
    const n=(i+1)%4
    parts.face(...[b[i],b[n],t[n],t[i]].map(p=>point(...p)),colors[i%colors.length])
    beam(b[i],t[i],.19,colors.at(-1))
    for(let j=1;j<=ribs;j++){
      const at=ps=>ps[i].map((v,k)=>v+(ps[n][k]-v)*j/(ribs+1))
      beam(at(b),at(t),.061,colors.at(-1))
    }
  }
  parts.face(...t.map(p=>point(...p)),colors[0])
}
function flag(f,x,y,z,h){
  f.cylinder(x,y+h*.5,z,.092,.052,h,0xa69d89)
  const w=Math.min(2.74,h*.4)
  f.box(x+w/2,y+h-.39*w,z,w,w*.64,.056,0xd52b25)
  f.rect(x+.5,y+h-.22*w,z+.04,.31,.26,0xffcd39)
}

function arch(f,x,b,z,w,h,c){
  const r=w*.5, spring=b+h-r
  f.rect(x,b+(h-r)*.5,z,w,h-r,c)
  for(let i=0;i<8;i++){
    const pt=(a,d)=>f.point(x+d*cos(a),spring+d*sin(a),z)
    const a=i*PI/8,v=(i+1)*PI/8
    f.parts.face(pt(a,r),pt(v,r),f.point(x,spring,z),f.point(x,spring,z),c)
    f.parts.face(pt(a,r+.28),pt(v,r+.28),pt(v,r),pt(a,r),trim)
  }
  f.rect(x,spring,z+.018,w,.13,cream)
  f.rect(x,b+.47*h,z+.024,.12,h*.87,cream)
}
function order(f,x,b,h,w,n,r){
  f.box(x,b-.04,.78,w+2.62,.76,1.64,cream)
  f.box(x,b+h+.31,.82,w+2.4,.93,1.71,trim)
  f.box(x,b+h+1,.86,w+2.81,.34,1.93,cream)
  for(let j=0;j<n;j++){
    const u=x+(j/(n-1)-.5)*w
    f.cylinder(u,b+h*.5,.75,r,r*.85,h,trim)
    for(const [y,d,s] of [[.37,.59,1.43],[.86,.23,1.14],[h-.84,.21,1.12],[h-.43,.45,1.32]])
      f.cylinder(u,b+y,.75,r*s,r*s,d,cream)
    f.box(u,b+h-.11,.75,r*2.92,.34,1.65,trim)
  }
}

function elevation(f,height,levels,pitch,stone,style,front,number,back){
  const {len,rect,box}=f
  // At 500–1500 m a window reveal can be thinner than one unit of the
  // depth buffer. Bias only the backing walls, leaving relief at true depth.
  const baseWall=(y,h,color)=>back.quad(
    f.point(-len/2,y-h*.5,0),f.point(len/2,y-h*.5,0),
    f.point(len/2,y+h*.5,0),f.point(-len/2,y+h*.5,0),color)
  if(style==='palace'){
    baseWall(height*.33,height*.66,stone)
    baseWall(height*.83,height*.34,brick)
  }else baseWall(height*.5,height,stone)
  if(len<1)return
  const base=height*1.24/(levels+.24),floor=(height-base)/(levels-1)
  const bays=Math.max(1,Math.floor(len/pitch+.22)),step=len/bays
  const vertical=style==='deco'||style==='boc'||style==='sassoon'
  const bold=style==='bank'||style==='rustic'
  const paired=style==='hotel'||style==='news'
  rect(0,.53,.021,len,1.06,ledge)
  if(bold)for(let k=0;k<11;k++)rect(0,base*(k+1)/6,.025,len,.074,ledge)
  for(let i=0;i<bays;i++){
    const x=step*(i+.5)-len/2
    for(let j=0;j<levels;j++){
      const y=j?base+(j-.5)*floor:base*.54
      const c=glass[(i*23+j*17+levels+Math.floor(i*j/4))%glass.length]
      const w=step*(paired?.69:vertical?.54:.55),h=j?floor*(vertical?.72:.61):base*.75
      if(!j&&front&&bold){
        arch(f,x,.62,.105,w+.39,h,dark)
        continue
      }
      if(style==='palace')for(const s of [-1,1])
        rect(x+s*(w/2+.15),y,.064,.28,h+.4,j>=levels-2?trim:brick)
      rect(x,y,.096,w,h,c)
      if(front||style==='palace'||paired){
        rect(x,y+h*.43,.115,w,h*.14,0x333735)
        if(paired||!j||style==='palace')rect(x,y,.12,.14,h,cream)
        rect(x,y-h*.5,.13,w+.24,.17,trim)
      }
    }
    if(i<bays-1&&(vertical||paired||front)){
      const u=x+step/2
      const pier=style==='boc'?.61:.35
      if(front||vertical)box(u,(height+base)/2,.19,pier,height-base-.41,.46,stone)
    }
  }
  for(const [y,h,out] of [[base,.4,.26],[height-floor,.32,.27],[height-.55,.29,.4],[height,.52,.64]]){
    rect(0,y-h*.55-.11,.14,len,.29,ledge)
    box(0,y,out*.46,len+.16,h,out+.14,y===height?trim:stone)
  }
  if(style==='palace'||style==='rustic'){
    for(let j=1;j<levels-1;j++)box(0,base+floor*j,.25,len,.23,.71,style==='palace'?brick:cream)
  }
}

// High-contrast roof contours and sunlit colonnades remain legible across the river.
function crown(f,number,h,stone){
  const {box,rect,len,cylinder}=f
  if(number==='20'){
    box(0,43,-14.5,27,7.2,26,stone)
    box(0,46.18,-14.5,28,.75,27,cream)
    for(let i=-3;i<=3;i++){
      box(3.18*i,43,-1.31,1.86,3.6,.42,0x464a47)
      for(const s of [-1,1])box(13.61*s,43,-14.5+3.13*i,.3,3.6,1.88,0x474d4e)
    }
    box(0,52,-14.5,23.34,11.8,22.5,stone)
    for(let j=0;j<3;j++){
      const y=48.33+3.61*j
      for(let i=-3;i<=3;i++){
        rect(i*2.93,y,-3.18,1.65,2.3,0x313f40)
        for(const s of [-1,1])box(s*11.72,y,-14.5+i*2.8,.15,2.35,1.63,0x384548)
      }
    }
    for(const s of [-1,1])for(const k of [-1,1]){
      box(10.91*s,52.48,-14.5+k*10.5,2.48,12.34,2.45,cream)
      box(10.91*s,58.7,-14.5+k*10.5,1.59,1.4,1.68,trim)
    }
    box(0,57.65,-14.5,24.3,.76,23.71,trim)
    hip(f,0,-14.5,23.86,23.1,58,19,.027,[copper,0x325f55,0x336450,0x52947e],10)
    box(0,77.15,-14.5,.95,.42,.95,0x52947e)
    cylinder(0,77.95,-14.5,.15,.04,1.2,bronze)
    for(let i=-3;i<=3;i++){
      box(i*2.56,22,.48,.73,36.7,.86,cream)
      box(i*2.56,40.2,.3,.86,1.29,1.01,cream)
    }
    box(0,5,.55,6.6,1,2.4,bronze)
    return
  }
  if(number==='23'){
    const z=-10
    for(let i=-4;i<=4;i++)box(i*2.95,31.5,.58,.78,61.4,1.27,cream)
    for(const s of [-1,1]){
      box(s*12.9,32,.59,2.13,63,1.27,stone)
      for(let i=0;i<6;i++)box(s*14.15,31.5,-1.8-i*3.22,.99,62,.57,stone)
      box(s*12.9,63.65,.51,2.32,1.65,1.46,cream)
    }
    box(0,60.11,1.02,26,1.65,.58,cream)
    for(let i=-16;i<=16;i++)rect(i*.75,60.01,1.35,.39,.78,bronze)
    box(0,63.64,z,29.97,.93,23,bronze)
    hip(f,0,z,30.05,22.9,64.08,3.61,.33,[0x416458,0x304e49,0x496459,0x648b78],7)
    box(0,67.83,z,10.1,.46,7.81,bronze)
    for(const s of [-1,1])for(const k of [-1,1]){
      f.beam([s*10,64.26,z+k*10],[s*15.38,64.95,z+k*11.7],.24,bronze)
    }
    flag(f,0,68,z,6.5)
    return
  }
  if(number==='33'){
    hip(f,0,-26,44,46,h,6,.13,[0x625b55,0x756856,0x5b5d58],1)
    for(let i=-2;i<=2;i++){
      for(let k=0;k<2;k++)arch(f,i*3.44,.42+5*k,.33,2.81,4.1,0x4e4740)
    }
    for(const s of [-1,1])box(10*s,14,-22,1.58,5.6,1.88,brick)
    return
  }
  if(number==='32塔'||number==='32西'){
    const w=number==='32塔'?22:18
    box(0,h+1.62,-13,w,3.62,21,stone)
    box(0,h+4.4,-13,w*.73,2.39,15,0x726757)
    for(const s of [-1,1])box((w/2)*s,h+1,-11,1.43,3.89,4.75,cream)
    return
  }
  if(number==='32东'){
    for(let i=0;i<3;i++)box(-9+i*3.06,h+1.45,-14,2.3,3.1,2.61,bronze)
    return
  }
  if(number==='32中'||number==='23裙楼')return
  if(number==='19'){
    for(let i=0;i<4;i++)box(-3.24+i*2.79,h+1.98,-11-i*14,3.15,4.3,3.84,0xb39778)
    for(const s of [-1,1]){
      const x=s*(len/2-1.06)
      box(x,h+.2,-1.4,2.35,3.92,2.71,brick)
      box(x,h+2.32,-1.4,2.64,.42,2.88,trim)
      hip(f,x,-1.4,2.64,2.86,h+2.6,1.22,.22,[bronze,0x567566])
    }
    return
  }
  if(number==='14'){
    for(let i=-3;i<=3;i++)box(i*2.82,15.68,.51,.69,30.6,.94,cream)
    box(0,h+.68,-8,len*.63,2.13,10,stone)
    box(0,h+3,-8,len*.44,2.77,7.2,stone)
  }
  if(number==='15'){
    order(f,0,5.2,10.3,15.74,4,.48)
    for(const s of [-1,1]){
      const x=s*(len*.5-3.62)
      box(x,12.9,.17,6.14,14.81,.46,stone)
      for(let i=0;i<3;i++)arch(f,x,6.73+4.27*i,.55,3.16,3.32,0x424649)
      box(x,h+.87,-2.7,7.32,1.53,6.72,stone)
      hip(f,x,-2.7,7.48,7.15,h+1.72,2.14,.38,[0x676057,0x4e524a])
    }
  }
  if(number==='16')order(f,0,5.42,14.4,12.3,4,.61)
  if(number==='17'){
    for(let i=-3;i<=3;i++){
      box(i*2.36,29,.6,.71,5.79,.85,cream)
      cylinder(i*2.36,32.41,.56,.55,.3,1.28,trim)
    }
    box(0,h+1,-6,13.55,2.29,10.27,stone)
    // Symmetrical twin Baroque rooftop corner cupolas on Bund No. 17.
    const span=Math.max(6.2,len*.36)
    for(const s of [-1,1]){
      const x=s*span
      box(x,h+1.9,-4.2,4.3,3.8,4.3,stone)
      box(x,h+3.9,-4.2,4.8,.44,4.8,trim)
      arch(f,x,h+.45,-2.01,1.95,2.7,dark)
      box(x+s*2.18,h+1.9,-4.2,.18,2.4,1.7,dark)
      hip(f,x,-4.2,4.2,4.2,h+4.12,3.6,.16,[bronze,0x3b4e47,0x4f685f],1)
      cylinder(x,h+8.35,-4.2,.16,.04,1.4,bronze)
    }
    flag(f,0,h+2.2,-1.6,6)
  }
  if(number==='18'){
    order(f,0,5.74,15.64,len*.71,6,.61)
    hip(f,0,-10,len*.94,19,h+.42,4.74,.53,[0x655f59,0x76695d])
    for(let i=-2;i<=2;i++)box(i*4.24,h+1.04,-1.87,1.93,1.8,2,cream)
  }
  if(number==='24'){
    order(f,0,5.38,19.34,20,6,.76)
    box(0,30,.41,12.3,6.53,1.69,stone)
    for(let i=-1;i<=1;i++)arch(f,i*3.54,27.5,1.55,2.68,4.24,dark)
    box(0,h+1,-6,13.8,2.53,14,cream)
  }
  if(number==='26'){
    order(f,0,5.03,17,12,4,.57)
    for(const s of [-1,1])box(s*7.81,h+.26,-3.16,2.23,1.98,7.66,trim)
  }
  if(number==='27'){
    order(f,0,9.45,14.25,15.08,4,.68)
    order(f,len*.5-4.64,9.45,14.25,5.41,2,.68)
    for(let i=-5;i<=5;i++)arch(f,i*len/11,.87,.16,len/11-.92,7.44,0x394343)
    flag(f,0,h+.27,-.82,6.9)
  }
  if(number==='28'){
    box(0,h+1,-5,9.34,2.49,8.54,cream)
    box(0,h+3.52,-5,5.6,3.22,5.15,stone)
    arch(f,0,h+2.4,-2.36,2.21,2.38,dark)
    hip(f,0,-5,6.08,5.72,h+5.1,2.93,.22,[0x645b52,0x54594e])
  }
  if(number==='29'){
    order(f,0,5.67,14.24,15.42,4,.64)
    for(const s of [-1,1]){
      box(8.86*s,h+.3,-4,3.89,1.25,8.5,cream)
      cylinder(8.86*s,h+1.74,-.7,.48,.72,1.8,trim)
    }
  }
}

export function addBundNorth(scene){
  const g=new T.Group()
  g.name='外滩北段 · 中山东一路14至33号'
  const faces=batch(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  const back=batch(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetUnits:1}))
  const parts=shapes(faces)
  const index=new Map(city.b.filter(s=>northIds.has(s[0])).map(s=>[s[0],s[7]]))
  for(const [number,id,h,levels,pitch,stone,style] of addresses){
    const rings=index.get(id).map((xy,ri)=>{
      const ring=[]
      for(let j=0;j<xy.length;j+=2)ring.push(new T.Vector2(xy[j]/10,xy[j+1]/10))
      if(T.ShapeUtils.isClockWise(ring)!==(ri===0))ring.reverse()
      return ring
    })
    const roof=rings.flat().map(p=>[p.x,h,p.y])
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(rings[0],rings.slice(1))){
      parts.face(roof[a],roof[b],roof[c],roof[c],0x867d71)
    }
    // Prefer the actual east-facing boundary with the longest north/south projection.
    const outer=rings[0]
    let front=null,score=-Infinity
    for(let i=0;i<outer.length;i++){
      const p=outer[i],q=outer[(i+1)%outer.length]
      const s=(p.x+q.x)*.5+(p.y-q.y)*(number==='33'?2:.46)-Math.abs(p.x-q.x)*.6
      if(p.y>q.y&&s>score){score=s;front=i}
    }
    for(const [ri,ring] of rings.entries()){
      for(let i=0;i<ring.length;i++){
        const f=plane(ring[i],ring[(i+1)%ring.length],parts),isFront=!ri&&i===front
        if(ri){f.rect(0,h/2,0,f.len,h,ledge);continue}
        elevation(f,h,levels,pitch,stone,style,isFront,number,back)
        if(isFront)crown(f,number,h,stone)
      }
    }
  }
  back.flush(g)
  faces.flush(g)
  scene.add(g)
}
