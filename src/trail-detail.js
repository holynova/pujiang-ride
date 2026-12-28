import * as T from 'three'
import {art,lambert,random,Surface} from './mesh.js'
import {point,frame} from './route.js'

export function angle(d){
  const {dx,dz}=frame(d)
  return Math.atan2(dx,dz)
}

// UVs are measured in metres across and along the path. Keep paint in the
// asphalt shader so the dots remain coplanar and antialiased in long views.
export function asphalt(tex,color,dots=false){
  const mat=lambert(color,tex)
  mat.customProgramCacheKey=()=>dots?'cycle':'walk'
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 uv=vMapUv;
      float coarse=texture2D(map,uv*vec2(.23,.144)).g;
      float fine=texture2D(map,uv.yx*vec2(.98,1.2)).g;
      float grain=texture2D(map,uv*.061+vec2(.4,.05)).g;
      float variation=.78+clamp((coarse+grain)*.68+fine*1.75,0.,.56);
      float shade=1.-.15*exp(-abs(abs(uv.x)-1.6)*13.);
      diffuseColor.rgb*=variation*shade;
      ${dots?`
        // Sealed longitudinal repair seen north of the art museum.
        float seam=uv.x-.51-.075*sin(uv.y*.335)-.009*sin(uv.y*2.31);
        float band=smoothstep(.054,.146,abs(seam));
        diffuseColor.rgb*=1.-.245*(1.-band)*(1.-smoothstep(472.,474.,uv.y));
        float y=abs(fract(uv.y/.287+.5)-.5)*.287;
        float radius=length(vec2(uv.x,y));
        float aa=clamp(.5*length(fwidth(uv)),.001,.04);
        float mask=1.-smoothstep(.027-aa,.027+aa,radius);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.61,.58,.54)*variation,mask*.78);
      `:''}
    `)
  }
  return mat
}

function tile(w,h,draw){
  const t=art(w,h,draw)
  t.wrapS=t.wrapT=T.RepeatWrapping
  return t
}

export function paving(){
  const rng=random(284726)
  const blocks=tile(1024,1024,c=>{
    c.fillStyle='#75706c'
    c.fillRect(0,0,1024,1024)
    for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
      const x=i*256+j%2*128,y=j*128,v=175+Math.floor(rng()*16)
      c.fillStyle='rgb('+[v+5,v+2,v-3]+')'
      c.fillRect(x+1,y+1,255,127)
      c.strokeStyle='#e3ded813';c.strokeRect(x+2,y+2,253,125)
    }
    const a=c.getImageData(0,0,1024,1024)
    for(let i=0;i<a.data.length;i+=4){
      const dv=(rng()-.5)*34
      for(let j=i;j<i+3;j++)a.data[j]+=dv
    }
    c.putImageData(a,0,0)
  })
  return lambert(0xf6f5f4,blocks)
}

export function drainMaterial(){
  const map=tile(64,256,c=>{
    c.fillStyle='#323439';c.fillRect(0,0,64,256)
    c.fillStyle='#85837e';c.fillRect(3,1,58,254)
    for(let y=8;y<256;y+=16){
      c.fillStyle='#b4b1ac';c.fillRect(9,y-3,46,8)
      c.fillStyle='#2e2c2b';c.fillRect(9,y-4,46,7)
    }
  })
  map.repeat.y=.19
  return lambert(0xffffff,map)
}

export function span(surface,start,end,l,r,up=0,w=1,centered=false){
  const n=Math.ceil((end-start)*2),data=[]
  for(let i=0;i<=n;i++){
    const d=start+(end-start)*i/n
    const lo=typeof l==='function'?l(d):l,hi=typeof r==='function'?r(d):r
    data.push([point(d,lo,up),point(d,hi,up),centered?lo/w:0,d/w,centered?hi/w:(hi-lo)/w])
  }
  surface.strip(data)
}

function sweep(g,a,b,section,mat,cast=false){
  const surface=new Surface()
  const rows=[]
  const n=Math.ceil((b-a)*2)
  for(let i=0;i<=n;i++){
    const d=a+(b-a)*i/n
    rows.push(section.map(([k,h])=>point(d,k,typeof h==='function'?h(d):h)))
  }
  for(let i=1;i<section.length;i++){
    const w=Math.abs(section[i][0]-section[i-1][0])||1
    surface.strip(rows.map((row,j)=>[row[i-1],row[i],0,(b-a)*j/n,w]))
  }
  surface.finish(g,mat,cast)
}

function rail(g,a,b,k,y,w,h,mat,cast=false){
  const l=k-w/2,r=k+w/2
  const lo=typeof y==='function'?d=>y(d)-h/2:y-h/2
  const hi=typeof y==='function'?d=>y(d)+h/2:y+h/2
  sweep(g,a,b,[[l,hi],[r,hi],[r,lo],[l,lo],[l,hi]],mat,cast)
}

function moonRail(g,p,a,b,k){
  const s=Math.sign(k),bright=lambert(0xfafafa)
  // Fine perforated steel sheets and a continuous inner tube.
  const holes=tile(128,128,c=>{
    c.fillStyle='#f4f5f5';c.fillRect(0,0,128,128)
    c.fillStyle='#8b9496'
    for(let i=0;i<128;i+=4)for(let j=0;j<128;j+=4)c.fillRect(i,j,2,2)
  })
  sweep(g,a,b,[[k,0],[k,1.09]],lambert(0xffffff,holes),true)
  rail(g,a,b,k,1.125,.15,.13,bright,true)
  rail(g,a,b,k,.027,.11,.06,bright)
  for(let d=a;d<b;d+=1.6){
    const end=Math.min(d+1.6,b)
    p.beam(point(d,k-s*.122,.86),point(end,k-s*.122,.86),.024,0xedeeed)
    p.beam(point(d,k,.86),point(d,k-s*.122,.86),.016,0xc5c6c5)
    p.box(point(d,k+s*.024,.54),.06,1.09,.038,0xdce0e0,angle(d))
  }
  for(const d of [a,b])p.box(point(d,k,.576),.148,1.155,.13,0xf3f3f3,angle(d))
  const arch=d=>1.06+2.71*(1-((2*d-a-b)/(b-a-2))**2)
  rail(g,a+1,b-1,k,arch,.19,.215,bright,true)
}

function rampRail(g,p,a,b,k){
  const silver=lambert(0xb2b3ac)
  for(const h of [.08,1.015])rail(g,a,b,k,h,.055,.042,silver)
  rail(g,a,b,k,1.125,.068,.052,silver,true)
  const n=Math.ceil((b-a)/.129)
  for(let i=0;i<=n;i++){
    const d=a+(b-a)*i/n,post=i%10===0
    p.box(point(d,k,.57),post?.047:.017,post?1.14:.935,post?.049:.019,0x535856,angle(d))
  }
}

function parkRail(g,p,a,b,k,style){
  const glass=style==='glass'
  const metal=lambert(0x9ca6a7)
  rail(g,a,b,k,.054,.158,.098,metal)
  rail(g,a,b,k,1.176,.101,.061,glass?metal:lambert(0xb47942),true)
  if(glass){
    const pane=lambert(0x839d99)
    pane.transparent=true;pane.opacity=.23;pane.depthWrite=false
    sweep(g,a,b,[[k,.12],[k,1.04]],pane)
    for(const h of [.14,1.053])rail(g,a,b,k,h,.054,.025,metal)
  }else for(let i=0;i<6;i++)rail(g,a,b,k,.198+.167*i,.017,.017,metal)
  for(let d=a;d<=b;d+=1.72){
    for(const off of (glass?[-.052,.052]:[0]))p.box(point(d+off,k,.59),.101,1.16,.041,0x889190,angle(d))
  }
}

function eastPlatform(g,p,k){
  const surface=new Surface()
  span(surface,2390,2402,k,k+3.8,.012,2.7)
  surface.finish(g,lambert(0xb9b0a6),true)
  // Railings turn outwards around the landing on the ferry side.
  const sides=[[2390,k,2390,k+3.8],[2390,k+3.8,2402,k+3.8],[2402,k+3.8,2402,k]]
  for(const [a,l,b,r] of sides){
    const n=Math.ceil((Math.abs(a-b)+Math.abs(l-r))/.145)
    for(let i=0;i<n;i++){
      const d=a+(b-a)*i/n,x=l+(r-l)*i/n
      p.box(point(d,x,.66),.156,1.11,.045,0xd6e1cc,angle(d)+(a===b?Math.PI/2:0))
      if(i%2===0){
        const j=Math.min(i+2,n),e=a+(b-a)*j/n,y=l+(r-l)*j/n
        p.beam(point(d,x,1.01),point(e,y,1.01),.184,0xb05f37,.06)
        p.beam(point(d,x,-.085),point(e,y,-.085),.16,0xbabbb6,.374)
      }
    }
  }
}

export function bridge(g,p,a,b,l,r,style){
  const pale=lambert(0xd4d6d2),railBase=lambert(0x989a97),wood=lambert(0xb05f37)
  const skin=lambert(0xe3e5e3)
  // Underside and edge beams are continuous around the spiral.
  sweep(g,a,b,[[l,.012],[l,-.28],[r,-.28],[r,.012]],pale,true)
  sweep(g,a,b,[[l+.18,-.25],[l+.51,-.54],[r-.51,-.54],[r-.18,-.25]],skin,true)
  for(const k of [l+.084,r-.084]){
    if(style==='glass'||style==='wood'){
      parkRail(g,p,a,b,k,style)
      continue
    }
    if(style==='ramp'){rampRail(g,p,a,b,k);continue}
    if(style==='moon'){moonRail(g,p,a,b,k);continue}
    const sign=Math.sign(k)
    const gap=sign>0&&a<2390&&b>2402
    const sections=gap?[[a,2390],[2402,b]]:[[a,b]]
    for(const [x,y] of sections){
      rail(g,x,y,k,.053,.175,.11,railBase)
      rail(g,x,y,k-sign*.146,1.015,.135,.061,wood,true)
    }
    if(gap)eastPlatform(g,p,k)
    const n=Math.ceil((b-a)/.147)
    for(let i=0;i<=n;i++){
      const d=a+(b-a)*i/n
      if(gap&&d>2390&&d<2402)continue
      p.box(point(d,k,.66),.165,1.108,.041,0xd6e1cc,angle(d))
    }
  }
  for(const d of [a+.18,b-.18]){
    for(const [ds,w,color] of [[0,.066,0x535257],[.031,.011,0xaaa6a0],[-.031,.011,0xaaa6a0]])
      p.beam(point(d+ds,l,.006),point(d+ds,r,.006),w,color,.008)
  }
  if(style==='east'||style==='ramp')for(let d=a+8;d<b-5;d+=14){
    const h=frame(d).y
    if(h<1.3||d>2090&&d<2150)continue
    for(const k of [l+1.18,r-1.18]){
      const foot=point(d,k,-h)
      for(const t of [-2.4,2.4])p.beam(foot,point(d+t,k,-.46),.22,0x959e99)
    }
  }
}
