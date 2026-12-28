import * as T from 'three'
import {art,Props,Surface,random} from './mesh.js'
import land from '../data/land.json' with {type:'json'}
import {frame,point,total} from './route.js'

import {plantAssets,Planting} from './plants.js'
import {walkOffset} from './trail.js'

// d from Lujiazui, signed offset from bike centre, pitch, approximate height.
// Positive offsets are riverside. Keep forecourts and bridge decks clear.
const rows=[
  [11,115,-6.3,11.3,8.1,'camphor'],
  [9,112,10.3,11,8.8,'plane'],
  [94,215,5.49,8.13,8.42,'bare'],[28,135,-3.21,8.52,7.53,'bare'],
  [138,362,-4.28,8.4,9.8,'camphor'],
  [213,438,5.35,13.7,7.9,'bare'],
  [277,438,7.78,18.6,8.4,'camphor'],
  [390,601,-4.8,9.6,9.4,'locust'],
  [604,822,-4.4,10.8,9.3,'plane'],
  [825,882,-5.2,8.6,7.4,'camphor'],
  [978,1040,-5.3,9.2,8.1,'camphor'],
  [1062,1256,-4.2,8.1,7.6,'plane'],
  [1828,1933,3.65,7.5,9.7,'camphor'],
  [1729,1917,-3.36,8.5,7.6,'bare',false,true],
  [1928,1956,-4.3,9.4,10,'plane'],
  [2094,2121,-9.05,6.7,9.34,'camphor'],
  [2101,2123,-14.72,9.24,8.68,'plane'],
  [2160,2435,-10.5,9.7,11.3,'camphor'],
  [2502,2604,-4.56,8.5,9.3,'locust'],
  [2511,3128,5.5,8.2,10.4,'camphor'],
  [2610,2922,-4.1,12.5,9.1,'plane'],
  [2953,3152,-4.2,10.3,8.7,'plane'],
  [3256,3477,-4.05,8.4,9.6,'locust'],
  [3277,3444,7.2,10.6,9.6,'camphor'],
  [3480,3542,6.2,8.8,7.4,'bare'],
  [3550,3854,7.1,8.2,10.9,'plane'],
  [3594,3731,-4.26,14.8,8.9,'camphor'],
  [3887,3963,7.25,8.4,10.8,'camphor'],
  [3924,4002,-3.41,9.7,7.7,'bare',true],
  [3966,4096,7.31,7.96,10.22,'camphor'],
  [3974,4072,16.71,12.21,9.75,'bare'],
  [3965,4130,-4.86,6.63,7.95,'bare'],
  [3967,4082,-11.25,10.35,10.6,'locust'],
  [4176,4189,-6.4,11.7,7.8,'bare',true,true],
  [4176,4188,6.67,10.5,7.9,'bare',true,true],
  [4245,4275,6.28,6.4,9.9,'camphor'],
  [4245,4278,13.57,8.8,11.6,'plane'],
  [4249,4277,-8.64,7.33,7.36,'camphor'],
  [4252,4279,-13.52,8.19,9.1,'locust'],
  [4331,4339,5.52,6.1,8.15,'camphor',true],
  [4359,4393,-4.63,7.56,8.02,'camphor',true],
  [4361,4389,7.12,9.74,8.04,'bare'],
  [4393,4515,-3.01,6.45,7.7,'camphor',true],
  [4389,4509,6.25,7.1,7.5,'bare',true],
  [4403,4490,12.85,12.9,8.62,'bare'],
  [4517,4525,6.47,6.6,7.9,'camphor']
]

const lime=0xb6c638, red=0xb55036, tea=0x628338, laurel=0x507037
// Nearest edge, width, clipped height and upper leaf colour.
// Deep, woody hedge at Laobaidu is set back behind a lawn strip.
const beds=[
  [0,116,-2,1.65,.83,0x884c39],[119,174,-2.48,1.55,.58,lime],[178,250,-2.06,1.55,.59,red],[251,295,-2.06,1.55,.59,tea],
  [296,340,-2.06,1.53,.74,lime],[341,390,-2.06,1.31,.79,lime],
  [12,107,6.56,1.43,.73,0x693739],[183,215,4.07,1.27,.73,lime],
  [392,492,-2.06,1.37,.72,red],[494,593,-2.06,1.21,.69,tea],
  [435,448,3.84,1.72,.76,lime],[465,475,3.82,1.68,.63,0xaab940],
  [475,492,3.91,1.47,.68,tea],
  [609,702,-1.97,1.28,.8,red],[705,772,-2.05,1.59,.81,lime],[974,1040,-2.09,1.47,.83,lime],
  [1102,1243,3.87,.75,.73,tea],[1301,1524,-2.09,1.27,1.06,0x996549],[1388,1424,3.91,.96,.85,laurel],
  [1720,1922,-1.9,.65,.72,red],[1825,1915,1.91,2.02,.86,laurel],
  [1926,1960,-1.99,.66,.63,tea],[1926,1959,3.82,1.9,1.16,laurel],
  [2496,2597,-1.99,1.48,.9,red],[2598,2692,-2.02,1.31,.86,tea],
  [3270,3326,4.29,1.2,.89,red],[3359,3447,-2.77,1.2,.97,tea],
  [3472,3548,3.71,1.59,1.03,red],
  [3575,3694,-2.88,1.74,1.85,laurel],[3699,3782,-2.93,1.78,1.93,laurel],
  [3785,3836,-2.95,1.78,1.85,laurel],[3853,3873,-2.97,1.68,1.59,tea],
  [3904,3962,-7.63,1.59,.82,lime],
  [3987,4004,4.01,1.66,.92,red],[4037,4051,-7.1,1.32,.72,laurel],
  [4091,4103,-6.82,1.22,.58,lime],[4352,4385,4.68,1.38,.68,tea],
  [4192,4207,-10.01,1.03,.69,lime],
  [4331,4339,9.26,1.04,.88,lime],
  [4390,4434,4.61,2.39,.7,lime],[4438,4484,4.6,1.83,.72,lime],
  [4487,4515,4.58,1.58,.76,lime],[4521,4526,4.27,1.9,1.35,tea]
]

class Hedgerows {
  pos=[];uv=[];colors=[];idx=[]
  add(a,b,off,w,h,tint,rnd){
    const edge=Math.sign(off)
    const length=Math.ceil((b-a)/.38)
    const profile=[[0,0,.24],[0,h-.115,.64],[.095,h,.99],[w-.095,h,1.07],[w,h-.115,.73],[w,0,.27]]
    const start=this.pos.length/3
    const summer=new T.Color(tint),old=tint===red?new T.Color(0x57723a):summer
    for(let j=0;j<=length;j++){
      const d=a+(b-a)*j/length
      const rise=Math.sin(d*.49)*.024+rnd()*.036
      const offset=off+(rnd()-.5)*.086
      const base=this.pos.length/3
      for(let i=0;i<profile.length;i++){
        const [u,v,light]=profile[i]
        const [x,,z]=point(d,offset+edge*u)
        const tone=(v<h*.4?old:summer).clone().multiplyScalar(light*(.89+.25*rnd()))
        this.pos.push(x,v+rise*(v/h),z)
        this.uv.push(d/1.68,(u+.6*v)/1.68)
        this.colors.push(tone.r,tone.g,tone.b)
        if(!i||!j)continue
        const k=base+i
        this.idx.push(k-7,k-6,k-1,k-1,k-6,k)
      }
    }
    for(const k of [start,start+length*6]){
      // Give the clipped end a separate UV projection and face normal.
      const n=this.pos.length/3
      profile.forEach(([u,v],i)=>{
        const j=3*(k+i)
        this.pos.push(...this.pos.slice(j,j+3))
        this.colors.push(...this.colors.slice(j,j+3))
        this.uv.push(u/1.55,v/1.55)
      })
      this.idx.push(n,n+1,n+2,n,n+2,n+3,n,n+3,n+5,n+5,n+3,n+4)
    }
  }
  finish(g,material){
    if(!this.idx.length)return
    const geo=new T.BufferGeometry()
    for(const [key,arr,n] of [['position',this.pos,3],['uv',this.uv,2],['color',this.colors,3]]){
      geo.setAttribute(key,new T.Float32BufferAttribute(arr,n))
    }
    geo.setIndex(this.idx);geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,material)
    mesh.receiveShadow=mesh.castShadow=true
    mesh.name='修剪绿篱'
    g.add(mesh)
  }
}

function shadowPatches(list,group,material){
  const geo=new T.PlaneGeometry().rotateX(-Math.PI/2)
  const mesh=new T.InstancedMesh(geo,material,list.length),tmp=new T.Object3D()
  list.forEach(([x,z,w,l,y=.014],i)=>{
    tmp.position.set(x,y,z);tmp.scale.set(w,1,l)
    tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix)
  })
  group.add(mesh)
}
function farTrees(scene,tex,rnd){
  const s=new Surface()
  const river=frame(4475)
  for(const [x,z,h] of land.trees){
    const t=Math.floor(16*rnd()),u=t%8*.125+.002,v=1-(1+(t>>3))*.125+.002
    const w=h*(.7+rnd()*.18),spin=rnd()*2
    // Replace the riverbank evergreens beside Tangqiao with sparse trees.
    const along=(x-river.x)*river.dx+(z-river.z)*river.dz
    const off=(z-river.z)*river.dx-(x-river.x)*river.dz
    if(along>-78&&along<13&&off>7&&off<23)continue
    for(let a=spin,j=0;j<2;j++,a+=Math.PI/2){
      const ax=Math.cos(a)*w,bz=Math.sin(a)*w
      const y=-h*.33
      s.strip([[[x-ax,y,z-bz],[x+ax,y,z+bz],u,v,u+.121],
               [[x-ax,y+h*1.78,z-bz],[x+ax,y+h*1.78,z+bz],u,v+.121,u+.121]])
    }
  }
  const m=new T.MeshLambertMaterial({map:tex.forest,side:T.DoubleSide,alphaTest:.43,color:0xe8ffe9,emissive:0x172318})
  s.finish(scene,m,true)
}
// The cycleway here meanders through planted banks, with short breaks
// at the two access paths and waste bins. Distances are route metres.
function riversideBeds(base,end,veg,hedges,shadows,bank){
  const rnd=random(16389+base)
  const colors=[0x78976e,0x8ea38a,0x879b74,0x72946e]
  const swath=(a,b,off,width,height,tufts)=>{
    if(a>=end||b<=base)return
    const lo=Math.max(a,base),hi=Math.min(b,end)
    const sign=Math.sign(off)
    const rise=(d,u)=>Math.min(1,(d-a)*.55,(b-d)*.55)*Math.sin(u*Math.PI)*height*(.79+.21*Math.cos(d*.63))
    const edge=d=>off+sign*(.075*Math.sin(d*.34)+.071*Math.cos(d*.65))
    const mound=(d,u)=>point(d,edge(d)+sign*u*width,rise(d,u)-.134)
    for(let j=0;j<6;j++){
      const pairs=[]
      for(let d=lo;d<=hi;d+=.5){
        pairs.push([mound(d,j/6),mound(d,(j+1)/6),width*j/18,d/3,width*(j+1)/18])
      }
      bank.strip(pairs)
    }
    for(let d=lo+.1;d<hi;d+=.32){
      for(let k=0;k<tufts;k++){
        const u=(k+.075+.85*rnd())/tufts
        const [x,y,z]=mound(d+.18*rnd(),u)
        veg.grass(x,z,.49+.29*rnd(),colors[Math.floor(4*rnd())],0,y-.015)
      }
    }
  }
  for(const [a,b] of [[2608,2666],[2671,2726],[2730,2809],[2814,2888],[2892,2924],[2928,2998],[3009,3062]]){
    swath(a,b,2.06,2.85,a<2670?.32:.48,7)
  }
  for(const [a,b] of [[2712,2754],[2773,2816],[2853,2892],[2908,2932],[2944,2982],[2994,3034]]){
    swath(a,b,-2.1,1.67,.18,4)
  }
  for(const [a,b,off,w,h,tint] of [
    [2742,2760,-3.38,1.34,.6,lime],[2856,2878,-3.71,1.52,.69,tea],
    [2945,2974,-3.66,1.47,.73,red],[2974,2998,-3.68,1.26,.65,lime],
    [3010,3033,-3.47,1.17,.65,tea]
  ]){
    if(a>=end||b<=base)continue
    hedges.add(Math.max(a,base),Math.min(b,end),off,w,h,tint,rnd)
  }
  // Rows become looser approaching the ferry, with isolated
  // burgundy flowering shrubs on open grass.
  for(const [a,b,off,spacing,radius] of [
    [2625,2657,4.27,6.4,.68],[2708,2811,4.01,8.2,.72],
    [2820,2888,4.32,9.8,.73],[2933,2982,4.29,6.55,.7],
    [3011,3058,4.69,5.9,.81],[3072,3165,4.14,4.1,1.02],
    [3090,3154,5.13,2.6,.65],
    [2694,2734,-4.66,7.2,.68],[2801,2818,-4.42,5.3,.72],
    [2896,2921,-4.3,7.2,.75],[2950,2985,-4.63,6.4,.78]
  ]){
    for(let d=a;d<b;d+=spacing){
      if(d<base||d>=end)continue
      const r=radius*(.76+.43*rnd()),flower=(d>3070&&radius>1&&rnd()>.27)||rnd()<.18
      const [x,,z]=point(d,off+(rnd()-.5)*(d>3070?1.17:.57))
      const c=flower?(rnd()<.5?0x855441:0x74604a):(rnd()>.5?0x7c903b:0x598046)
      const y=.72*r+(off>0&&d<3062?.18:0)
      veg.topiary(x,y,z,r,c)
      if(flower){
        for(let j=0;j<18;j++){
          const a=j*2.4,v=rnd()*.87,arm=r*Math.sqrt(1-v*v)
          veg.crown([x+arm*Math.cos(a),y+v*r*.82,z+arm*Math.sin(a)],.13,0xcd7756,2)
        }
      }
      shadows.push([x,z,3.33*r,3.33*r])
    }
  }
}

export function grove(scene,tex){
  const rnd=random(514)
  farTrees(scene,tex,rnd)
  const shade=new T.MeshBasicMaterial({map:art(128,128,c=>{
    const grad=c.createRadialGradient(64,64,0,64,64,64)
    grad.addColorStop(0,'#091006cc');grad.addColorStop(.2,'#0d140c87')
    grad.addColorStop(.6,'#141a102e');grad.addColorStop(1,'#171d1200')
    c.fillStyle=grad;c.fillRect(0,0,128,128)
  }),transparent:true,depthWrite:false})
  shadowPatches(land.trees.map(([x,z,h])=>[x,z,h*1.1,h*1.1]),scene,shade)
  const assets=plantAssets()
  const meadow=new T.MeshLambertMaterial({map:tex.grass,color:0xadd688,side:T.DoubleSide})
  const undergrowth=new T.MeshLambertMaterial({map:tex.grass,color:0x73967f,side:T.DoubleSide})
  const areas=[]
  for(let base=0;base<total;base+=120){
    const end=Math.min(total,base+120)
    const rnd=random(912+base)
    const g=new T.Group(),props=new Props(),veg=new Planting(537+base)
    const hedges=new Hedgerows(),shadows=[],mounds=new Surface()
    const here=d=>d>=base&&d<end
    const tree=(d,off,h,type,stake=false,paved=false)=>{
      if(!here(d))return
      const [x,,z]=point(d,off)
      veg.tree(x,z,h,type,stake,paved,d>3925&&d<4132)
      shadows.push([x,z,h,h*.94,paved?.117:.013],[x,z,2.7,2.7,paved?.12:.015])
      if(!paved)return
      const f=frame(d),a=Math.atan2(-f.dz,f.dx)
      const rect=(u,v,y,w,l,color)=>props.box([x+u*f.dx-v*f.dz,y,z+u*f.dz+v*f.dx],w,.041,l,color,a)
      rect(0,0,.122,1.76,1.76,0x5f483b)
      for(const side of [-.92,.92]){
        rect(0,side,.143,1.92,.092,0xb5b2a7)
        rect(side,0,.143,.095,1.76,0xb5b2a7)
      }
    }
    for(const [a,b,off,spacing,height,type,stake,paved] of rows){
      if(b<base||a>=end)continue
      for(let d=a;d<b;d+=spacing){
        if(!here(d))continue
        if(off>0&&off<6.5&&Math.abs((d+17)%68-34)<1.8&&d<4170)continue
        const shift=d>=2491&&d<3180&&off>0?walkOffset(d):0
        const k=(rnd()-.5)*(paved?.06:stake?.17:.8)
        tree(d,off+k+shift,height*(.91+rnd()*.21),type,stake,paved)
      }
    }
    for(const args of [
      [2538,3.06,8.7,'camphor'],[2616,3.1,9.5,'locust'],[2764,3.14,9.4,'plane'],
      [2836,3.16,8.85,'camphor'],[2910,3.17,9.4,'plane'],[2958,3.1,9.3,'camphor']
    ])if(walkOffset(args[0])>2.45)tree(...args)
    for(const args of [
      [446.5,8.72,7.8,'camphor'],[449,6.83,6.6,'locust'],
      // This ramp nearly folds onto itself. Hand-pick points in the
      // inner loop rather than running a parallel row across the deck.
      [2082,10.55,9.5,'camphor'],[2094,10.17,7.14,'camphor'],
      [2101,11.21,5.11,'plane'],[2124,12.58,3.74,'camphor'],
      [2081,16.24,11.61,'camphor'],[2095,16.1,4.1,'locust'],
      [4148,-6.66,8.71,'camphor'],[4163,-4.99,7.86,'bare',true],
      [4121,5.6,7.9,'bare',true],[4133,5.65,8.1,'bare',true],
      [4147,5.56,7.7,'bare',true],[4153,5.55,7.5,'bare',true],
      [4197,-4.67,7.4,'bare',true,true],[4208,-12.7,8.5,'camphor',false,true],
      [4310,-12.1,9.4,'camphor'],[4322,-8.12,7.34,'camphor'],
      [4325,4.65,7.94,'camphor',true],[4335,-6.52,8.95,'camphor',true],
      [4347,5.79,8.23,'camphor',true],[4352,-5.1,7.1,'bare',true],[4364,6.2,7.6,'bare',true],
      [4375,-4.8,7.3,'camphor',true]
    ])tree(...args)

    for(const [a,b,off,w,h,tint] of beds){
      if(a>=end||b<=base)continue
      const begin=Math.max(a,base),last=Math.min(b,end)
      hedges.add(begin,last,off,w,h,tint,rnd)
      const dir=Math.sign(off)
      for(let d=begin+.05;d<last;d+=.23+rnd()*.08){
        const [x,,z]=point(d,off+dir*.086)
        veg.crown([x,h-.032+rnd()*.037,z],.154+rnd()*.092,tint,3)
        if(h>1.45){
          veg.crown([x,.44+rnd()*(h-.61),z],.37+rnd()*.16,tint,6)
        }
        if(rnd()<.42){
          const [u,,v]=point(d,off+dir*w*.53)
          shadows.push([u,v,w*2.3,w*2.3])
        }
      }
    }
    // In the 11:50 reverse view, cream planters form a broken second
    // line beyond the bollards and the deciduous trees.
    for(let d=1728;d<1914;d+=2.05){
      if(!here(d)||(d-1728)%28>24)continue
      const [x,,z]=point(d,-7.65),{dx,dz}=frame(d)
      const a=Math.atan2(-dz,dx)
      props.box([x,.187,z],1.55,.149,.53,0x695e4c,a)
      props.box([x,.451,z],1.75,.47,.72,0xecebe1,a)
      props.box([x,.684,z],1.81,.06,.78,0xf5f3eb,a)
      for(const t of [-.56,0,.56]){
        veg.crown([x+t*dx,.83,z+t*dz],.386,0x92a449,11)
      }
      shadows.push([x,z,2.9,2.9,.115])
    }
    for(const [a,b,off,spacing] of [
      [15,98,-3.01,24.8],[206,331,-5.52,19.7],[426,562,-6.02,20.1],
      [1058,1213,-3.62,8.4],[1829,1915,3.35,7.26],[2504,2582,-3.36,6.3],
      [3252,3409,-4.8,5.35],[3258,3377,5.73,7.3],[3411,3460,-3.72,6.1],
      [4144,4174,-5.42,2.21],[4167,4174,-7.91,2.56],
      [4254,4271,4.86,4.7],[4257,4276,-5.12,3.61],
      [3593,3742,6.22,10.7],[4193,4204,-11.37,3.8],[4326,4339,6.92,6.2]
    ]){
      if(b<base||a>=end)continue
      for(let d=a;d<b;d+=spacing){
        if(!here(d))continue
        const [x,,z]=point(d,off+rnd()*.59-.2)
        const r=.71+rnd()*.53
        const boxwood=d<600
        veg.topiary(x,(boxwood?.83:.61)*r,z,r,boxwood?0x99b73f:[tea,red,0x7e543d,lime,0x869837][Math.floor(rnd()*5)])
        shadows.push([x,z,3*r,3*r])
      }
    }
    for(const [a,b,off,step,size,plumes] of [
      [24,93,5.22,.83,.52,0],[1074,1126,4.99,.63,.67,0],
      [2517,2626,-3.92,.71,.68,0],
      [3266,3402,-3.7,.79,.55,0],[3565,3855,4.78,.55,.68,0],
      [3605,3850,5.41,.62,.59,0],[3581,3834,-2.54,.65,.36,0],
      [4508,4526,-2.56,.29,1.27,2],[4511,4526,-3.29,.32,1.49,2],
      [4542,4560,-2.62,.28,1.26,2],[4542,4560,-3.22,.31,1.56,2],
      [4542,4560,4.28,.33,1.29,2]
    ]){
      if(a>=end||b<=base)continue
      for(let d=Math.max(a,base);d<Math.min(end,b);d+=step){
        if(off>3.5&&off<5.5&&d<4100&&Math.abs((d+17)%68-34)<1.84)continue
        const [x,,z]=point(d,off+.43*rnd()-.21)
        const tint=plumes?(rnd()>.5?0xc9bb77:0xac9e59):(rnd()>.5?0x96a34a:0x788943)
        veg.grass(x,z,size*(.8+.44*rnd()),tint,plumes)
        shadows.push([x,z,size*1.73,size*1.78])
      }
    }
    // Repeating bands in the bend south of the Lujiazui river walk.
    for(const [a,b] of [[218,285],[289,362],[366,434],[494,516]]){
      if(a>=end||b<=base)continue
      hedges.add(Math.max(base,a),Math.min(b,end),3.64,1.32,.224,0x7b682b,rnd)
      for(let d=a;d<=b;d+=.3){
        if(!here(d)||Math.abs((d+17)%68-34)<1.39)continue
        for(let j=0;j<4;j++){
          const [x,,z]=point(d+.076*rnd(),3.8+j*.325+.046*rnd())
          const q=(d+j*.64)%23
          const tint=q<7?0xffba18:q<12?0xc22120:q<16?0x7656b4:0xb61b22
          veg.flowers(x,z,.223+.054*rnd(),tint,true)
        }
      }
    }
    // A thin strip of orange flowers wraps around dark red bedding plants
    // beside the turn onto Zhangjiabang Bridge (northbound video at 02:08).
    for(let d=4343.7;d<=4350.6;d+=.33){
      if(!here(d))continue
      const width=Math.sin(Math.PI*(d-4343.5)/7.3)*1.62
      for(let t=0;t<=width;t+=.31){
        const [x,,z]=point(d+.1*rnd(),-2.15-t-.06*rnd())
        const edge=t<.32||t>width-.31
        veg.flowers(x,z,edge?.23:.31,edge?0xffb313:0xb7221a)
        shadows.push([x,z,.85,.85])
      }
    }
    // Gently raised turf flanking the running track at Laobaidu.
    const begin=Math.max(3558,base),last=Math.min(3854,end)
    if(begin<last)for(let i=0;i<7;i++){
      const samples=[]
      const slope=(d,j)=>{
        const y=(.31+.19*Math.sin(d*.141))*Math.sin(j*Math.PI/7)
        return point(d,5.89+j*.81,y-.137)
      }
      for(let d=begin;d<=last;d++){
        const p=slope(d,i),q=slope(d,i+1)
        samples.push([p,q,i*.1,d/8,(i+1)*.1])
      }
      mounds.strip(samples)
    }

    if(end>2600&&base<3170){
      const bank=new Surface()
      riversideBeds(base,end,veg,hedges,shadows,bank)
      bank.finish(g,undergrowth)
    }
    if(!shadows.length&&!hedges.idx.length)continue
    g.name='滨江植栽 '+base
    mounds.finish(g,meadow)
    shadowPatches(shadows,g,shade)
    hedges.finish(g,assets.hedge)
    veg.finish(g,assets)
    props.finish(g)
    areas.push({base,g,detail:g.children.filter(m=>m.userData.near)});scene.add(g)
  }
  return d=>{
    for(const {base,g,detail} of areas){
      const distance=Math.abs(base+60-d)
      g.visible=distance<305
      for(const m of detail)m.visible=distance<165
    }
  }
}
