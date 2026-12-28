import * as T from 'three'
import {Water} from 'three/addons/objects/Water.js'
import course from '../data/course.json' with {type:'json'}
import land from '../data/land.json' with {type:'json'}
import {art,random,Surface,Props,lambert,ribbon} from './mesh.js'

function waves(){
  const n=256,data=new Uint8Array(n*n*4),rand=random(13)
  const f=new Float32Array(n*n)
  for(let k=0;k<45;k++){
    const a=Math.round(rand()*20)+1,b=Math.round(rand()*48)-8
    const q=2*Math.PI/n,s=rand()*6
    for(let j=0;j<n;j++)for(let i=0;i<n;i++)f[i+n*j]+=Math.sin((a*i+b*j)*q+s)*.25
  }
  for(let i=0;i<n*n;i++){
    data[4*i]=128+30*(f[i]-f[(i+1)%f.length])
    data[4*i+1]=128+32*(f[i]-f[(i+n)%f.length])
    data[4*i+2]=250;data[4*i+3]=255
  }
  const normal=new T.DataTexture(data,n,n)
  normal.wrapS=normal.wrapT=T.RepeatWrapping
  normal.generateMipmaps=true
  normal.magFilter=T.LinearFilter; normal.minFilter=T.LinearMipmapLinearFilter
  normal.needsUpdate=true
  return normal
}
function quay(scene,tex){
  const shape=new T.Shape([[-5100,-5200],[-5100,5700],[5300,5700],[5300,-5200]].map(([x,z])=>new T.Vector2(x,-z)))
  const edges=new Surface(),cap=new Surface(),rail=new Props(),walks=new Surface()
  for(const coast of course.water){
    shape.holes.push(new T.Path(coast.map(([x,z])=>new T.Vector2(x,-z))))
    // Split the two long canal banks at the bridge approaches so their railings
    // terminate at the deck. Keep the retaining wall below the riding surface.
    let s=0
    const underBridge=(a,b)=>Math.abs(b[0]-a[0])>180 && a[1]>1380 && a[1]<1440 && Math.min(a[0],b[0])>720 && Math.min(a[0],b[0])<735
    const pieces=(a,b)=>{
      if(!underBridge(a,b))return [[a,b]]
      const center=Math.min(a[1],b[1])<1400?796:802
      const at=x=>[x,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])]
      const side=Math.sign(b[0]-a[0])
      return [[a,at(center-side*5.5)],[at(center+side*5.5),b]]
    }
    edges.strip(coast.map(([x,z],i)=>{
      if(i)s+=Math.hypot(x-coast[i-1][0],z-coast[i-1][1])
      return [[x,-3.3,z],[x,z>1380&&z<1440&&x>720&&x<930?.07:.175,z],0,s/3,1]
    }))
    for(let i=1;i<coast.length;i++)for(const [[x,z],[u,v]] of pieces(coast[i-1],coast[i])){
      ribbon(cap,[[x,z],[u,v]],.185,.63,1)
      const len=Math.hypot(u-x,v-z)
      if(z>2300||z< -2150||Math.abs(x)>1700||len>250)continue
      const at=(t,y)=>[x+(u-x)*t,y,z+(v-z)*t]
      if([[-94.2,-208.3],[-115,-229],[401,432],[670,1682]].some(([px,pz])=>{
        const t=T.MathUtils.clamp(((px-x)*(u-x)+(pz-z)*(v-z))/(len*len),0,1)
        return Math.hypot(at(t,0)[0]-px,at(t,0)[2]-pz)<4
      }))continue
      const count=Math.ceil(len/2.6)
      for(let j=0;j<count;j++)rail.beam(at(j/count,.18),at(j/count,1.23),.054,0x6c7475)
      for(const h of [.41,.66,.9,1.22])rail.beam(at(0,h),at(1,h),h>1?.065:.024,h>1?0xbdc4c1:0x919b9c)
    }
  }
  const shore=new Surface(),stone=art(1024,1024,c=>{
    const rand=random(332)
    c.fillStyle='#9f9b8e';c.fillRect(0,0,1024,1024)
    for(let i=0;i<12;i++)for(let j=-1;j<6;j++){
      const x=(j+(i%2)*.5)*1024/6,y=i*1024/12
      const k=204+Math.floor(rand()*24)
      c.fillStyle='rgb('+k+','+k+','+(k-4)+')'
      c.fillRect(x+1,y+1,169,84)
      c.fillStyle='#f5f4eb';c.fillRect(x+1,y+1,168,1.3)
    }
    for(let i=0;i<120000;i++){
      c.fillStyle=rand()>.5?'#fff4':'#61595333'
      c.fillRect(rand()*1024,rand()*1024,1.4,1.4)
    }
  })
  stone.wrapS=stone.wrapT=T.RepeatWrapping
  for(const ls of land.shore)ribbon(shore,ls,.076,4,5)
  for(const [x,z,w,h,angle] of [[-835,-1133,55,102,0],[-859,-1134,17,69,0],[410,430,45,27,-.54],[710,1705,46,44,.5],[-100,-246,68,45,-.81],[-626,-780,10,258,.79]]){
    const dx=Math.sin(angle)*h*.5,dz=Math.cos(angle)*h*.5
    ribbon(shore,[[x-dx,z-dz],[x+dx,z+dz]],.075,w,5)
  }
  shore.finish(scene,lambert(0xfaf9f6,stone))
  const base=new T.ShapeGeometry(shape)
  base.rotateX(-Math.PI/2)
  const pos=base.attributes.position
  for(let i=0;i<pos.count;i++)base.attributes.uv.setXY(i,pos.getX(i)/8,pos.getZ(i)/8)
  const ground=new T.Mesh(base,lambert(0xa0d38f,tex.grass))
  ground.receiveShadow=true
  scene.add(ground)
  for(const ls of land.paths)ribbon(walks,ls,.054,2.7,3)
  walks.finish(scene,lambert(0xe8deca,tex.stone))
  edges.finish(scene,lambert(0xb2aaa1,tex.stone))
  cap.finish(scene,lambert(0xe2ded0,tex.stone))
  rail.finish(scene,false)
}
export function terrain(scene,tex){
  tex.sky.mapping=T.EquirectangularReflectionMapping
  scene.background=tex.sky
  scene.backgroundRotation.y=1.71
  scene.backgroundIntensity=1.12
  scene.fog=new T.FogExp2(0xc7d9e2,.000505)
  quay(scene,tex)
  const river=new Water(new T.PlaneGeometry(9200,8900),{
    textureWidth:896,textureHeight:504,waterNormals:waves(),sunDirection:new T.Vector3(.7,.82,.34).normalize(),
    sunColor:0xffedcb,waterColor:0x446863,distortionScale:7.5,fog:true
  })
  river.material.fragmentShader=river.material.fragmentShader.replace('vec3( 0.1 ) + reflectionSample * 0.9','vec3(0.018,0.076,0.081) + reflectionSample * vec3(.51,.63,.71)')
  river.material.uniforms.size.value=2.75
  river.rotation.x=-Math.PI/2
  river.position.y=-2.7
  river.name='黄浦江'
  scene.add(river)
  return t=>{river.material.uniforms.time.value=t*.6}
}
