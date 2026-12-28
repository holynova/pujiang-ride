import * as T from 'three'
import {batch,shapes} from './landmarks.js'
import {art,random} from './mesh.js'
import {reflectiveGlass} from './facades.js'

// OSM plans in the ride's X-east, Z-south metre grid. The map way for the
// bridge is a centreline, rather than a building to remove from the base layer.
const broadway='w488961017',consulate='w24476069',astor='w293504494'
const magnolia='w442978949',hotel='w442978944'
const plans={
  [magnolia]:[319.5,66,[-594.4,-2317.9,-587.4,-2351.1,-575.2,-2385.1,-597.8,-2390.9,-617.9,-2400.2,-628.6,-2362.8,-641.1,-2331.6,-615.9,-2326.6]],
  [hotel]:[172,39,[-751,-2344.4,-743.5,-2337.9,-740.9,-2328.7,-741.5,-2319.6,-745.8,-2311.8,-761.1,-2299.6,-775.4,-2299.2,-781.6,-2301.7,-786.2,-2310.3,-764.7,-2325.6,-759.2,-2334.1,-756.3,-2344.8]],
  w1318376930:[35,7,[-632.8,-2352.3,-641.7,-2352.4,-650.8,-2336.9,-646,-2302.8,-651.8,-2300,-659.2,-2302.6,-663.9,-2312.4,-677.7,-2306,-674.7,-2295.5,-656.8,-2274.2,-639.1,-2264.1,-640.2,-2249.3,-647.5,-2243.5,-699.5,-2215.8,-719.6,-2213,-728,-2221.2,-750.9,-2273.1,-752.6,-2287.1,-738.1,-2313.9,-718.1,-2323.4,-701,-2321.2,-692.2,-2328.5,-703.2,-2335.6,-719.4,-2339.7,-729.1,-2349.1,-731,-2357.9,-716.5,-2364.6,-686.1,-2370.2,-673.8,-2370.6,-664.8,-2393.8,-632.8,-2409.2,-627.2,-2407.5,-625.1,-2397,-620,-2393.1]],
  w1318376929:[35,7,[-590.9,-2334.4,-568.6,-2329.6,-557.1,-2321.4,-558,-2313.1,-550.7,-2306.6,-480.3,-2356.2,-480.5,-2364.2,-523.5,-2452.2,-570.9,-2440.6,-577.4,-2428.6,-573.1,-2416.5,-576.1,-2408.4,-609.5,-2396.3,-597.8,-2390.9,-575.2,-2385.1,-587.4,-2351.1]],
  w534041306:[79,18,[-497.9,-2248,-484.3,-2248.5,-450.2,-2260.9,-443.7,-2268.1,-444.9,-2277.5,-458.5,-2281.3,-492.9,-2270.2,-501.7,-2263.9,-502.9,-2253.7]],
  w534041358:[39.5,9,[-457.9,-2215.2,-452,-2228.4,-421.1,-2248.7,-417.5,-2248,-396.3,-2214.4,-403,-2207.5,-434.1,-2200.4,-456.9,-2204.2]],
  w534041361:[35.2,8,[-392.1,-2248,-386,-2271.9,-368.3,-2282.8,-364.5,-2281.8,-344.7,-2247.2,-345.6,-2243.6,-372.9,-2224.3,-376.3,-2224.6]],
  w534041354:[35.2,8,[-315.8,-2307.5,-297.2,-2270.3,-265.5,-2280.3,-264,-2285,-269.9,-2306.4,-274.4,-2310.5,-299.2,-2317.6,-314.8,-2311.3]],
  w534041351:[35.2,8,[-257.8,-2315.6,-238.4,-2337.2,-222.6,-2340,-217.6,-2336.2,-215.2,-2294.2,-244.8,-2287.6,-248.6,-2288.1,-250.9,-2290.7]],
  w534041348:[35.2,8,[-200.5,-2334.1,-195,-2300,-192.8,-2297.3,-159.1,-2301.2,-157.9,-2304,-158.2,-2327.3,-160.7,-2330.3,-179.8,-2342.9,-197.7,-2341.4,-200.4,-2339]],
  w534041345:[35.2,8,[-148.6,-2343.4,-148.1,-2332.2,-141.9,-2300.3,-120.5,-2301.2,-105.7,-2308.3,-104.7,-2310.5,-122.2,-2349.1,-124.6,-2351.3,-145.7,-2346]]
}
export const creekIds=new Set([broadway,consulate,astor,'w534041326','w534041320','w534041323',...Object.keys(plans)])

const bronze=0x766451,stone=0xe6d7bb,edge=0xcdc5ac,dark=0x404749,steel=0x767e7f
const pane=0x38434b, brick=0xb78561, jade=0x567572

function gardenBridge({box,beam,face}){
  const h=4.8,span=52.12
  box(0,h-.6,0,21.2,1.2,2*span,steel)
  box(0,h-.015,0,13.96,.1,2*span,0x67666a)
  for(const x of [-2.1,2.1])for(let z=-51;z<51;z+=6)box(x,h+.05,z,.16,.02,3.1,stone)
  for(const s of [-1,1]){
    const x=7.03*s
    box(8.91*s,h+.06,0,3.45,.22,2*span,0xaf9077)
    for(let j=0;j<=44;j++)box(10.48*s,h+.7,span*(j/22-1),.105,1.25,.13,dark)
    for(const dy of [.43,.82,1.24])box(s*10.48,h+dy,0,.11,.1,2*span,dark)
    for(const side of [-1,1]){
      const z0=side*.46,z1=side*span
      const pt=(j,top)=>[x,h+(top?6.42+2.04*Math.sin(Math.PI*j/10):.02),z0+(z1-z0)*j/10]
      for(let j=0;j<=10;j++){
        const a=pt(j,0),b=pt(j,1)
        beam(a,b,j%5===0?.59:.36,steel,true)
        box(x,b[1],b[2],.64,.72,.81,steel)
        if(j%2===0){
          const sx=10.19*s
          beam([sx,h,b[2]],[sx,h+4.8,b[2]],.106,dark)
          box(sx,h+4.87,b[2],.51,.71,.51,stone)
          box(sx,h+5.28,b[2],.61,.135,.61,dark)
        }
        if(j===10)break
        const c=pt(j+1,1),d=pt(j+1,0)
        beam(b,c,.55,steel,true)
        beam(j<5?b:a,j<5?d:c,.42,steel,true)
        if(s===1){
          beam(b,[-x,b[1],b[2]],.42,steel,true)
          beam(b,[-x,c[1],c[2]],.24,steel,true)
          beam(c,[-x,b[1],b[2]],.24,steel,true)
        }
      }
    }
    const begin=s*span,end=s*(span+34)
    for(const x of [-10.6,10.6])face([x,h,begin],[x,0,begin],[x,0,end],[x,.17,end],0xa09b90)
    face([-10.6,h,begin],[10.6,h,begin],[10.6,.17,end],[-10.6,.17,end],0x666868)
    box(0,.38,s*(span-.8),21.19,6.5,2.75,0x928c7f)
  }
  box(0,.26,0,21.76,6.35,3.05,0x918c82)
  box(0,3.27,0,22,.56,3.54,0xb8b1a2)
}

// Box ranges describe setbacks. Rows of recessed panes and ledges are real
// geometry so they survive a low grazing angle from the Pudong shoreline.
function masonry({box,face},x,z,w,d,base,top,levels,color){
  const pitch=(top-base)/levels
  box(x,(top+base)/2,z,w,top-base,d,color)
  box(x,top-.32,z,w+1.1,.66,d+1.1,stone)
  box(x,top-1.01,z,w+.6,.3,d+.6,bronze)
  for(const sign of [-1,1]){
    for(const axis of [0,1]){
      const count=Math.floor((axis?d:w)/3.26)
      const step=(axis?d:w)/count
      const pt=(u,v)=>axis?[x+sign*(w/2+.13),v,z+u]:[x+u,v,z+sign*(d/2+.13)]
      for(let j=0;j<count;j++){
        const mid=(j+.5-count/2)*step
        const l=mid-step*.31,r=mid+step*.31
        for(let k=0;k<levels;k++){
          const y=base+(k+.22)*pitch
          face(pt(l,y),pt(r,y),pt(r,y+.56*pitch),pt(l,y+.56*pitch),(k+j)%5===1?0x52606a:pane)
          face(pt(l-.08,y-.18),pt(r+.08,y-.18),pt(r+.08,y),pt(l-.08,y),edge)
        }
      }
    }
  }
}
function broadwayHotel(s){
  const {box,beam}=s
  masonry(s,0,0,69.8,30,0,8.4,2,0x774e42)
  masonry(s,0,0,65.5,24,8.4,42,10,brick)
  masonry(s,0,0,44,23.5,42,53,3,brick)
  masonry(s,0,0,30,22.3,53,63.2,3,brick)
  masonry(s,0,0,19.7,19.8,63.2,70,2,brick)
  masonry(s,0,0,11,12,70,76.7,2,brick)
  for(const a of [-1,1]){
    masonry(s,a*25,0,14.8,29.9,8.4,45.3,11,0xaf7855)
    for(const k of [-1,1])box(a*25+k*5.79,26.8,0,.64,36.9,30.5,0xd4a073)
    for(let j=-4;j<=4;j++)box(j*3.35,30,a*12.25,.45,44,.54,0xdba877)
    for(let j=-2;j<=2;j++)box(j*3.35,58,a*11.42,.38,10,.56,0xdba877)
    for(let j=-3;j<=3;j++)box(j*5,54,a*10.14,.35,1.92,.34,edge)
    beam([a*2,76,0],[a*2,82,0],.14,steel)
  }
  box(0,4.25,16.5,15,.65,4.9,bronze)
}
function oldPort(s,russian){
  const {box,cylinder,beam,ball,face}=s
  const w=russian?40.2:57.5,d=russian?20.5:16.4,h=russian?16.9:22
  masonry(s,0,0,w,d,0,h,russian?4:5,russian?0xb77051:0xb88060)
  const roof=russian?jade:0x745048
  for(const k of [-1,1]){
    const a=w/2+1,b=d/2+1
    face([-a,h,b*k],[a,h,b*k],[a-4,h+5,0],[-a+4,h+5,0],roof)
    face([a*k,h,-b],[a*k,h,b],[(a-4)*k,h+5,0],[(a-4)*k,h+5,0],roof)
    for(let j=-2;j<=2;j++){
      box(j*6,h+1.15,k*(b-2.24),2.62,2.92,3.25,stone)
      box(j*6,h+1.36,k*(b-.57),1.53,1.81,.13,pane)
      box(j*6,h+2.72,k*(b-1.83),3,.36,3.35,roof)
    }
    for(let j=-5;j<=5;j++)box(j*w/12,h*.49,k*d/2,.47,h*.98,.75,edge)
    for(const y of [4.1,h-1.2])box(0,y,0,w+1,.66,d+.79,stone)
  }
  if(russian){
    cylinder(13,10,8,5,4.72,20,0xb57056,12)
    const radial=(a,y,r)=>[13+Math.sin(a)*r,y,8+Math.cos(a)*r]
    for(let j=-1;j<4;j++){
      const angle=j*Math.PI/6
      for(const y of [1.6,5.8,10,14.2,17.2]){
        face(radial(angle-.15,y,5.03),radial(angle+.15,y,5.03),radial(angle+.15,y+1.96,5.03),radial(angle-.15,y+1.96,5.03),pane)
        beam(radial(angle-.19,y,5.14),radial(angle+.19,y,5.14),.18,stone,true)
      }
      beam(radial(angle+.24,.4,5),radial(angle+.24,19.95,4.86),.135,edge)
    }
    for(const y of [4.08,12.92,16.5])cylinder(13,y,8,5.2,5.19,.38,stone,12)
    cylinder(13,20,8,5.1,5.1,.84,stone,12)
    ball(13,20.2,8,5,4.72,jade)
    cylinder(13,25.6,8,1.14,.15,3.7,jade)
    beam([13,25,8],[13,31,8],.095,bronze)
  }else{
    masonry(s,18.26,-28,20.86,39,0,22,5,0xb88060)
    box(18.26,22.48,-28,21.8,1.22,39.7,roof)
    for(const x of [-24,-21,17,22])box(x,25,0,1.65,4,1.25,bronze)
  }
}

// Use the survey polygon as the ground ring. Gradually inset the upper
// curtain wall and terminate the tower in seven curved steel petals.
function tower(s,id,[height,floors,xy]){
  const {wall,face,beam}=s
  const n=xy.length/2,flower=id===magnolia,wHotel=id===hotel
  let cx=0,cz=0
  for(let i=0;i<n;i++){cx+=xy[i*2]/n;cz+=xy[i*2+1]/n}
  const ring=(f,i)=>{
    const q=flower?Math.max(0,(f-35)/31):wHotel?f/floors:0
    const k=flower?1-.12*q*q:1-.042*q
    return [cx+(xy[i*2]-cx)*k,height*f/floors*(flower?.932:1),cz+(xy[i*2+1]-cz)*k]
  }
  const tone=flower?0x698997:wHotel?0x455f6d:id.startsWith('w131')?0x87796d:0x51838d
  const stages=flower?[0,13,26,35,41,46,51,56,60,63,66]:[0,floors]
  const top=[]
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    for(let step=1;step<stages.length;step++){
      const lo=stages[step-1],hi=stages[step]
      const a=ring(lo,i),b=ring(lo,j),c=ring(hi,j),d=ring(hi,i)
      const len=Math.hypot(a[0]-b[0],a[2]-b[2])
      wall(a,b,c,d,tone,0,lo/8,len/19,hi/8)
      beam(d,c,flower?.46:1.12,flower?0x92a9ad:0xc0c8c4,true)
      const strips=flower?Math.ceil(len/2.83):wHotel?Math.ceil(len/4.71):1
      for(let k=0;k<strips;k++){
        const t=k/strips
        const mix=(u,v)=>u.map((x,m)=>x+(v[m]-x)*t)
        beam(mix(a,b),mix(d,c),k?.21:.51,k?0x91a9ae:0xc2ccca,true)
      }
    }
    const a=ring(floors,i)
    top.push(new T.Vector2(a[0],a[2]))
  }
  const at=i=>ring(floors,i)
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(top,[]))face(at(a),at(b),at(c),at(c),0x839398)
  if(!flower)return
  const base=ring(floors,0)[1]
  const point=(k,u,t)=>{
    const v=(k+u)*2*Math.PI/7
    const r=1-.21*t*t+.07*Math.sin(Math.PI*t)
    const x=Math.cos(v)*r*19,z=Math.sin(v)*r*31
    return [cx+.95*x-.31*z,base+(height-base)*t*(.68+.32*Math.sin(Math.PI*u)),cz+.31*x+.95*z]
  }
  for(let k=0;k<7;k++)for(let i=0;i<7;i++){
    const u=i/7,v=(i+1)/7
    for(let j=0;j<3;j++){
      const a=point(k,u,j/3),b=point(k,v,j/3),c=point(k,v,(j+1)/3),d=point(k,u,(j+1)/3)
      wall(a,b,c,d,0x9eb7c0,0,0,.11,.13)
      beam(a,d,.48,0xe4e8de,true)
      if(j===2)beam(d,c,.8,0xf4f5f0,true)
    }
  }
  s.box(cx,base+5,cz,19,10,25,0x627681,-.32)
}
function cruiseTerminal(s){
  // Music Gate spans w534041326 between two slender OSM service cores.
  const {box,beam,ball}=s, white=0xe5e5db
  for(const k of [-1,1]){
    box(k*21.81,19,0,5.04,38,32.5,0x548697)
    for(let i=0;i<9;i++)box(21.81*k,.5+i*4.33,0,5.28,.45,32.9,white)
  }
  box(0,38.45,0,49.3,3.91,33.1,0x707a7b)
  for(let j=0;j<4;j++)box(0,36.55+j*1.16,0,49.7,.32,33.58,white)
  for(const [x,y,z,r,h,co] of [[-11.9,19.1,11,7.05,6.8,0x146f99],[.5,25.5,4.6,6,7.7,0x65a3af],[11.76,15.93,10,6.4,6.6,0xdfded5]]){
    ball(x,y,z,r,h,co)
    for(const k of [-1,1])beam([x+k*r*.61,y,z],[x+k*r*.92,36.47,z],.24,white)
    for(const j of [-1,0,1])s.cylinder(x,y+j*.29*h,z,r*Math.sqrt(1-(j*.29)**2)+.05,r*Math.sqrt(1-(j*.29)**2)+.05,.35,0x34616c)
  }
}
function windowMap(){
  const rng=random(2107)
  const tex=art(512,512,g=>{
    g.fillStyle='#546167';g.fillRect(0,0,512,512)
    for(let k=0;k<8;k++)for(let j=0;j<8;j++){
      const x=k*64,y=j*64,v=152+Math.floor(rng()*78)
      g.fillStyle='rgb('+v+','+(v+11)+','+(v+22)+')'
      g.fillRect(x+1,y+2,61,53)
      g.fillStyle='#dfe0dc';g.fillRect(x,y,4,64);g.fillRect(x,y+62,64,2)
      g.fillStyle='#344752';g.fillRect(x+9,y+54,55,6)
    }
  })
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  return tex
}
export function addBundCreek(scene){
  const matte=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const panes=reflectiveGlass(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:windowMap(),emissive:0x132126}),scene)
  function place(name,x,z,angle,model){
    const root=new T.Group(),solid=batch(matte),glass=batch(panes)
    root.name=name;root.position.set(x,0,z);root.rotation.y=angle
    model(shapes(solid,glass))
    solid.flush(root);glass.flush(root)
    scene.add(root)
  }
  place('外白渡桥 · w27498117',-1358.75,-1697.95,-.26805,gardenBridge)
  place('上海大厦 · '+broadway,-1381.94,-1809.65,-.174,broadwayHotel)
  place('原礼查饭店 · '+astor,-1297.15,-1788.76,-.178,s=>oldPort(s,false))
  place('俄罗斯领事馆 · '+consulate,-1293.02,-1748.4,-.101,s=>oldPort(s,true))
  place('北外滩 · 白玉兰与国客中心',0,0,0,s=>{
    for(const [id,plan] of Object.entries(plans))tower(s,id,plan)
  })
  place('国客中心音乐之门 · w534041326',-335.16,-2283.16,.49,cruiseTerminal)
}

