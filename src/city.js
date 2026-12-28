import * as THREE from 'three'
import city from '../data/city.json' with { type: 'json' }
import pu from '../data/puxi.json' with { type:'json' }
import {sites,podiumHeights} from './west.js'
import {northIds} from './bundNorth.js'
import {southIds} from './bundSouth.js'
import {creekIds} from './bundCreek.js'
import {reflectSky} from './facades.js'

// Eight bays by eight floors per atlas tile. The last row is for plain details,
// streets, display windows and the cornice above a building entrance.
const widths = [3.4, 3.8, 3.4, 3.6, 3.5, 3.3, 3.35, 4.2, 3.2, 4.3, 4.05, 3.5, 1, 1, 3.6, 2]
const stone = [
  '#71919d','#aac1ca','#668396','#e0d3bf','#c49a80','#ded9d1','#e3d5bd','#a9a9a5',
  '#ce9754','#d8cec0','#9b7857','#c7c4ba','#ffffff','#777e81','#566b70','#aca89f',
]
function facadeAtlas(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=2048
  const ctx=canvas.getContext('2d')
  let state=8876
  function rand(){state=state*16807%2147483647;return state/2147483647}
  function panel(x,y,w,h,color){
    ctx.fillStyle=color
    ctx.fillRect(x,y,w,h)
  }
  function pane(x,y,w,h,glass){
    panel(x-1,y-1,w+2,h+2,'#27303b')
    const shade=ctx.createLinearGradient(x,y,x,y+h)
    shade.addColorStop(0,glass)
    shade.addColorStop(1,'#3b5260')
    panel(x,y,w,h,shade)
    panel(x,y,w,h,rand()>.52?'rgba(238,242,245,'+rand()*.32+')':'rgba(7,20,29,'+rand()*.39+')')
    if(rand()>.6) panel(x,y,w,h*(.16+rand()*.75),rand()>.34?'#fff4dc50':'#23334370')
    panel(x,y,w,2,'#15263366')
    panel(x+w-1,y,1,h,'#f4e8ce66')
  }
  for(let s=0;s<16;s++){
    const left=(s%4)*512,top=Math.floor(s/4)*512
    panel(left,top,512,512,stone[s])
    for(let y=0;y<8;y++) for(let x=0;x<8;x++){
      ctx.save()
      ctx.translate(left+x*64,top+y*64)
      if(s===0||s===1||s===2||s===8){
        const glass=['#a7c4d9','#9ab7bd','#628699'][s]
        if(s===8){
          for(let i=0;i<3;i++){
            panel(i*21+1,4,20,56,rand()>.5?'#da9844':'#c48538')
            panel(i*21+1,5,20,rand()*47,'#ffeeb847')
            panel(i*21+1,42,20,16,'#71360c70')
          }
          panel(0,1,64,2,'#ffdda3')
        }else{
          const margin=s===1?6:2
          pane(margin,4,31-margin,s===2?41:54,glass)
          pane(33,4,31-margin,s===2?41:54,glass)
          if(s===1) panel(1,0,3,64,'#f3f1e7')
          if(s===2) panel(0,48,64,11,'#c3ced4')
        }
        panel(0,60,64,3,'#15344770')
        panel(0,63,64,1,'#ffffff80')
      }else if([3,4,5,9,10].includes(s)){
        const big=s===9||s===10||s===5
        const edge=big?5:11
        panel(0,0,64,6,'#39241735')
        panel(0,0,3,64,'#fff5d661')
        panel(3,0,2,64,'#150f153d')
        panel(edge-2,8,68-2*edge,43,'#3c4146')
        pane(edge,10,31-edge,big?43:35,'#8da4ac')
        pane(33,10,31-edge,big?43:35,'#90a6b3')
        panel(edge,21,64-2*edge,1.8,'#232c35')
        panel(edge-3,48,70-2*edge,4,'#c1b8ac')
        if(s===9){
          panel(2,47,60,9,'#1b2d3d6a')
          panel(1,54,62,2,'#d2d4d2')
          panel(0,59,64,5,'#6e675e')
        }else if(big || x%3===0){
          panel(3,39,58,19,'#4458619c')
          panel(2,38,60,2,'#343b42')
          for(let i=0;i<5;i++) panel(3+i*14,39,1.6,21,'#afad9a')
          panel(0,57,64,4,s===10?'#c39a65':'#e7d9c5')
          panel(0,61,64,3,'#55473f')
        }else{
          panel(45,50,16,10,'#b7bbb2')
          panel(46,52,13,6,'#7e898b')
        }
      }else if(s===6){
        for(let i=0;i<4;i++)panel(0,i*16,64,1,'#7f735f50')
        panel(9,4,46,47,'#b7a790')
        panel(10,4,44,46,'#efe5d3')
        pane(15,8,16,40,'#596066')
        pane(33,8,16,40,'#596066')
        panel(14,19,36,2,'#cbbda6')
        panel(6,49,52,4,'#f5edd9')
        panel(8,53,48,4,'#958979')
        panel(0,0,6,64,'#f5eddf')
        panel(6,0,3,64,'#7d6c5940')
        panel(0,60,64,4,'#59462a45')
      }else if(s===7||s===11){
        for(let i=0;i<8;i++)panel(0,i*8,64,1,'#131e2330')
        for(let i=0;i<4;i++)pane(2+i*15,13,13,s===7?23:40,'#829da3')
        panel(0,54,64,3,'#ffffff51')
        panel(0,57,64,3,'#2033395c')
      }else if(s===14){
        panel(0,0,64,10,'#333837')
        panel(0,9,64,1,'#e1dbcb')
        pane(3,11,28,50,'#567782')
        pane(33,11,28,50,'#6e8893')
        for(let j=0;j<2;j++){
          if(rand()>.62)panel(4+j*30,14,26,43,'#9894855e')
          panel(5+j*30,14,24,1,'#e4c47c87')
          panel(5+j*30,16,20,1,'#261f1680')
          if(rand()>.7)panel(5+j*30,32,23,25,'#46372e38')
        }
        panel(0,22,64,2,'#202731')
        panel(0,59,64,5,'#a9a697')
      }else if(s===15){
        panel(0,0,64,64,'#e3dbc9')
        panel(0,0,31,64,'#983b2d')
        panel(0,0,64,6,'#46352b4d')
        panel(0,56,64,4,'#2519184a')
      }
      ctx.restore()
    }
  }
  const tex=new THREE.CanvasTexture(canvas)
  tex.flipY=false
  tex.colorSpace=THREE.SRGBColorSpace
  tex.anisotropy=4
  return tex
}

function material(scene){
  const result=new THREE.MeshLambertMaterial({map:facadeAtlas(),vertexColors:true})
  result.onBeforeCompile=shader=>{
    reflectSky(shader,scene)
    shader.vertexShader='attribute float facing; varying vec4 vWall;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vWall=vec4(mod(facing,4.0),floor(facing/4.0),position.y,facing);
    `)
    shader.fragmentShader='varying vec4 vWall;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 tiled = (vWall.xy + mix(vec2(0.014),vec2(0.986),fract(vMapUv))) * 0.25;
      vec2 gradX=dFdx(vMapUv)*0.25, gradY=dFdy(vMapUv)*0.25;
      vec3 wallColor=textureGrad(map,tiled,gradX,gradY).rgb;
      bool gold = abs(vWall.w-8.)<.5;
      if(vWall.w<2.5 || gold || abs(vWall.w-14.)<.5) {
        vec3 skyColor = gold ? vec3(1.,.61,.26) : vec3(.72,.88,1.);
        float farCity=smoothstep(420.,970.,length(vViewPosition));
        totalEmissiveRadiance += glazing(skyColor)*min(1.,dot(wallColor,vec3(1.7))) * (1.-.53*farCity);
        if(vWall.w<2.5){
          wallColor=mix(wallColor,vec3(.28,.35,.40),.32*farCity);
          wallColor*=1.-.15*farCity*step(.86,fract(vWall.z/21.));
        }
      }
      diffuseColor.rgb *= wallColor;
      if(vWall.w<11.5) diffuseColor.rgb*=.78+.22*smoothstep(1.,18.,vWall.z);
    `)
  }
  return result
}

function block(){
  const xyz=[],normal=[],index=[],uv=[],tint=[],facing=[]
  function vertex(x,h,z,nx,ny,nz,u,v,s,c){
    xyz.push(x,h,z)
    normal.push(nx,ny,nz)
    uv.push(u,v)
    tint.push(c.r,c.g,c.b)
    facing.push(s)
  }
  function strip(a,b,lo,hi,s,levels,c,offset=0,rightLo=lo){
    const x=b.x-a.x,z=b.y-a.y,len=Math.hypot(x,z)
    if(len<.01)return
    const nx=z/len,nz=-x/len,n=xyz.length/3,u=Math.max(1,Math.round(len/widths[s]))/8
    vertex(a.x+nx*offset,lo,a.y+nz*offset,nx,0,nz,0,0,s,c)
    vertex(a.x+nx*offset,hi,a.y+nz*offset,nx,0,nz,0,-levels/8,s,c)
    vertex(b.x+nx*offset,hi,b.y+nz*offset,nx,0,nz,u,-levels/8,s,c)
    vertex(b.x+nx*offset,rightLo,b.y+nz*offset,nx,0,nz,u,0,s,c)
    index.push(n,n+1,n+2,n,n+2,n+3)
  }
  function plane(a,b,h,side1,side2,c){
    const dx=b.x-a.x,dz=b.y-a.y,len=Math.hypot(dx,dz)
    if(len<.01)return
    const nx=dz/len,nz=-dx/len,n=xyz.length/3
    const ny=side2<side1?-1:1
    vertex(a.x+nx*side1,h,a.y+nz*side1,0,ny,0,.05,.05,12,c)
    vertex(b.x+nx*side1,h,b.y+nz*side1,0,ny,0,.15,.05,12,c)
    vertex(b.x+nx*side2,h,b.y+nz*side2,0,ny,0,.15,.15,12,c)
    vertex(a.x+nx*side2,h,a.y+nz*side2,0,ny,0,.05,.15,12,c)
    index.push(n,n+1,n+2,n,n+2,n+3)
  }
  function cap(rings,h,c){
    const n=xyz.length/3
    const triangles=THREE.ShapeUtils.triangulateShape(rings[0],rings.slice(1))
    for(const ring of rings) for(const p of ring) vertex(p.x,h,p.y,0,1,0,.5,.5,12,c)
    for(const [a,b,d] of triangles)index.push(n+a,n+d,n+b)
  }
  function slope(a,b,lo,hi,apex,c){
    const n=xyz.length/3
    const u=new THREE.Vector3(apex.x-a.x,hi-lo,apex.y-a.y)
    const norm=u.cross(new THREE.Vector3(b.x-a.x,0,b.y-a.y)).normalize()
    for(const [p,h] of [[a,lo],[apex,hi],[b,lo]])vertex(p.x,h,p.y,norm.x,norm.y,norm.z,.5,.5,12,c)
    index.push(n,n+1,n+2)
  }
  function bake(){
    const geo=new THREE.BufferGeometry()
    for(const [name,data,size] of [['position',xyz,3],['normal',normal,3],['color',tint,3],['uv',uv,2],['facing',facing,1]])
      geo.setAttribute(name,new THREE.Float32BufferAttribute(data,size))
    geo.setIndex(index)
    geo.computeBoundingSphere()
    return geo
  }
  return {strip,plane,cap,slope,bake}
}

const white=new THREE.Color(0xffffff), top=new THREE.Color(0xaba99f), light=new THREE.Color(0xd3cfc4)
const bronze=new THREE.Color(0xe4b66d), charcoal=new THREE.Color(0x45505a)
const asphalt=new THREE.Color(0x777d80), paving=new THREE.Color(0xafaead)
const shopfronts=new Set(['w160074088','w964420099','w964420103','w964420088'])
// Bespoke buildings supplied by the trail, ferry and café layers.
const bespoke=new Set(['w189577224','w964420074','w1467947086','w964420090','w964420091','w160074079'])
const wood=new THREE.Color(0x684333), iron=new THREE.Color(0x283035),awning=new THREE.Color(0x305045)
const cream=new THREE.Color(0xe7e3d9),grey=new THREE.Color(0x8e918f), smoked=new THREE.Color(0x536f77)
const tileRed=new THREE.Color(0xbb6550)
const blue=new THREE.Color(0x617c93), glass=new THREE.Color(0x92abae)
const offices=new Map([
  ['w1429697392','slats'],['r19600212','fins'],['w732026539','hotel'],['c520475','hotel']
])
function office(group,a,b,base,h,levels,type){
  const length=a.distanceTo(b),rows=Math.max(1,levels-1)
  const hotel=type==='hotel',louvers=type==='slats'
  const tint=hotel?new THREE.Color(.87,.93,.94):louvers?blue:glass
  group.strip(a,b,base,h,0,rows,tint)
  if(hotel||louvers){
    const divisions=hotel?rows:rows*4, thickness=hotel?.93:.235
    for(let k=1;k<=divisions;k++){
      const y=base+(h-base)*k/divisions
      group.strip(a,b,y-thickness,y,12,1,hotel?white:grey,.31)
      group.plane(a,b,y-thickness,.31,0,hotel?light:charcoal)
    }
  }
  if(!hotel){
    const count=Math.max(1,Math.round(length/(louvers?4.5:1.8)))
    for(let k=0;k<count;k++){
      const p=a.clone().lerp(b,k/count),q=a.clone().lerp(b,(k+.083)/count)
      group.strip(p,q,base,h,12,1,louvers?blue:light,louvers?.12:.36)
    }
  }
}
// The transfer level above the museum is set back on three sides. Build the
// slot in section rather than painting a single stripe across the office.
function officeWing(group,ring,base,h){
  const front=ring[0],back=ring[1]
  const y1=h*.57,y2=h*.63
  const insetFront=front.clone().lerp(ring[5],.32),insetBack=back.clone().lerp(ring[2],.192)
  const throat=[insetFront,insetBack,...ring.slice(2)]
  for(const [outline,lo,hi] of [[ring,base,y1],[throat,y1,y2],[ring,y2,h]]){
    for(let j=0;j<outline.length;j++){
      office(group,outline[j],outline[(j+1)%outline.length],lo,hi,1+Math.round((hi-lo)/4),'slats')
    }
  }
  group.cap([[front,back,insetBack,insetFront]],y1,grey)
  group.plane(front,back,y2,-19,0,charcoal)
  group.plane(front,back,y2,0,-19,charcoal)
}
function balconies(group,a,b,base,h,rows,trim){
  const span=a.distanceTo(b)
  const bays=Math.max(1,Math.round(span/9))
  const normal=new THREE.Vector2(b.y-a.y,a.x-b.x).normalize()
  for(let j=0;j<bays;j++){
    const p=a.clone().lerp(b,(j+.075)/bays),q=a.clone().lerp(b,(j+.61)/bays)
    const u=p.clone().addScaledVector(normal,1.23),v=q.clone().addScaledVector(normal,1.23)
    group.strip(p,u,base,h,12,1,grey)
    group.strip(v,q,base,h,12,1,grey)
    group.strip(p,q,base,h,14,rows,smoked,.056)
    for(let k=0;k<rows;k++){
      const y=base+(h-base)*k/rows
      group.plane(p,q,y-.2,1.23,0,grey)
      group.plane(p,q,y+.1,0,1.23,light)
      group.strip(u,v,y-.2,y+.1,12,1,trim)
      group.strip(u,v,y+.1,y+.85,12,1,smoked,-.05)
      group.strip(u,v,y+.85,y+.93,12,1,cream)
      group.strip(u,u.clone().lerp(v,.035),y+.1,y+.93,12,1,light)
    }
  }
}
// White arcade visible on the inland side of Dongchang bridge.
function arcade(group,ring,h){
  const apex=new THREE.Vector2()
  for(const p of ring)apex.add(p)
  apex.multiplyScalar(1/ring.length)
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],span=a.distanceTo(b)
    const bays=Math.max(1,Math.round(span/5.8))
    const offset=new THREE.Vector2(b.y-a.y,a.x-b.x).normalize().multiplyScalar(.86)
    group.strip(a,b,0,h,14,2,smoked)
    group.strip(a,b,h-.52,h+.05,12,1,white,.84)
    group.strip(a,b,h-3.28,h-2.94,12,1,white,.84)
    group.plane(a,b,h-2.94,0,.86,light)
    group.plane(a,b,h+.05,0,.93,white)
    group.slope(a,b,h+.05,h+1.65,apex,tileRed)
    for(let j=0;j<bays;j++){
      const at=t=>a.clone().lerp(b,(j+t)/bays)
      const p=at(.14),q=at(.86)
      group.strip(at(.01),at(.14),0,h-3,12,1,white,.86)
      group.strip(at(.86),at(1.01),0,h-3,12,1,white,.86)
      group.strip(p.clone().add(offset),p,0,2.64,12,1,light)
      group.strip(q,q.clone().add(offset),0,2.64,12,1,light)
      group.strip(at(.44),at(.56),h-3,h,12,1,cream,.66)
      const arch=t=>[at(.5-.36*Math.cos(t)),2.55+Math.sin(t)*1.92]
      for(let k=0;k<12;k++){
        const [left,lo]=arch(k*Math.PI/12),[right,to]=arch((k+1)*Math.PI/12)
        group.strip(left,right,lo,h-3.15,12,1,white,.86,to)
        group.strip(left,right,lo-.11,lo+.65,12,1,light,.82,to-.11)
      }
    }
  }
}
function storefront(group,a,b,h,span,seed){
  const bays=Math.max(1,Math.round(span/3.8))
  const rise=Math.min(h-.3,3.15)
  const beam=seed%2?wood:iron
  const projection=.83
  group.strip(a,b,.02,.16,12,1,light,.13)
  group.strip(a,b,rise-.12,rise+.33,12,1,beam,.09)
  group.strip(a,b,rise+.26,rise+.32,12,1,light,.15)
  group.plane(a,b,.061,-.2,.52,paving)
  for(let i=0;i<bays;i++){
    const at=t=>a.clone().lerp(b,(i+t)/bays)
    const p=at(.04),q=at(.96)
    group.strip(at(0),at(.053),.1,rise+.31,12,1,beam,.15)
    group.strip(at(.053),at(.066),.1,rise+.31,12,1,light,.15)
    group.strip(at(.482),at(.518),.12,rise-.1,12,1,iron,.045)
    group.strip(p,q,.95,1.02,12,1,beam,.045)
    group.strip(p,q,2.25,2.32,12,1,iron,.045)
    if(i%4===1){
      for(const u of [.46,.54])group.strip(at(u),at(u+.01),.82,1.45,12,1,light,.12)
      group.strip(p,q,.15,.2,12,1,iron,.12)
    }else{
      group.plane(p,q,2.97,projection,.05,beam)
      group.plane(p,q,2.99,.05,projection,seed%2?awning:light)
      group.strip(p,q,2.75,3,seed%2?12:15,1,seed%2?awning:white,projection)
      group.strip(p,q,2.72,2.75,12,1,light,projection)
    }
  }
}
function vectors(flat){
  const points=[]
  for(let i=0;i<flat.length;i+=2)points.push(new THREE.Vector2(flat[i]/10,flat[i+1]/10))
  return points
}
function rim(group,ring,lo,hi,color,s=12,levels=1){
  for(let i=0;i<ring.length;i++)group.strip(ring[i],ring[(i+1)%ring.length],lo,hi,s,levels,color)
  group.cap([ring],hi,color)
}
function building(group,[id,s,h,lo,levels,,distance,outlines]){
  const rings=outlines.map(vectors)
  if(id==='w964405396'||id==='w964405397')return arcade(group,rings[0],h)
  const officeType=offices.get(id)
  if(id==='c520475'){
    // Recessed, folded glazing of the JW Marriott, following the tower footprint.
    const corners=rings[0]
    const facets=[]
    for(let i=0;i<corners.length;i++){
      const a=corners[i],b=corners[(i+1)%corners.length],d=a.distanceTo(b)
      const bays=Math.max(1,Math.round(d/4.2))
      for(let j=0;j<bays;j++){
        facets.push(a.clone().lerp(b,j/bays))
        const fold=a.clone().lerp(b,(j+.52)/bays)
        fold.x-=(b.y-a.y)*.62/d
        fold.y+=(b.x-a.x)*.62/d
        facets.push(fold)
      }
    }
    rings[0]=facets
  }
  const seed=Number(id.slice(1))
  const shade=.78+(seed%29)*.012
  const paint=new THREE.Color(shade,shade*.99,shade*(.93+(seed%11)*.015))
  if(distance>290&&s<3){
    // Mixed curtain wall and precast cladding. Vary towers by footprint,
    // without randomising adjacent triangles on the same facade.
    const tint=[0xc2cdd0,0x688795,0x809194,0xadadb1,0x627482,0x6e887e,0xb5a397,0xa49587,0x838a98,0x9b9e9c]
    paint.multiply(new THREE.Color(tint[seed%tint.length]))
    if(lo>0&&h>lo+30)levels=Math.max(4,Math.round((h-lo)/4.12))
  }
  const trim=s===8||s===10?bronze:light
  const near=distance<175
  const ledges=s===5||s===9||s===10
  const historic=s===6&&distance<920
  const ground=near&&h>6&&lo===0
  const base=ground?Math.min(5,h/levels*1.2):lo
  if(officeType==='slats')officeWing(group,rings[0],base,h)
  for(const ring of rings){
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length]
      const span=a.distanceTo(b)
      const curved=s===9&&span<3.5
      if(!officeType)group.strip(a,b,base,h,curved?0:s,Math.max(1,levels-(ground?1:0)),curved?glass:paint)
      else if(officeType!=='slats')office(group,a,b,base,h,levels,officeType)
      if(ground){
        group.strip(a,b,-.2,base,14,1,paint)
        group.strip(a,b,base-.17,base+.25,12,1,trim,.5)
        group.plane(a,b,base+.25,0,.51,top)
        if(shopfronts.has(id)&&span>3.2)storefront(group,a,b,base,span,seed)
      }
      if(near||historic){
        group.strip(a,b,h-.7,h+.3,12,1,trim,.18)
        group.plane(a,b,h+.3,-.3,.22,trim)
        if(historic){
          for(const y of [h*.22,h*.8,h-.8]){
            group.strip(a,b,y-.44,y+.18,12,1,light,.55)
            group.plane(a,b,y+.18,0,.6,light)
          }
        }
        if(officeType)continue
        if(near&&ledges&&(span>5||curved)){
          const rows=Math.max(1,levels-1)
          if(distance<100&&h>22&&span>6){
            balconies(group,a,b,base,h,rows,trim)
          }
          for(let j=1;j<rows;j++){
            const y=base+(h-base)*j/rows
            const depth=curved?.11:.42
            group.strip(a,b,y-(curved?.44:.26),y+.03,12,1,trim,depth)
            group.plane(a,b,y+.04,0,depth,trim)
            if(curved)group.strip(a,b,y-.68,y-.59,12,1,cream,.09)
          }
        }else if(near&&span>8&&h>18&&s!==8){
          const count=Math.round(span/4.5)
          for(let j=0;j<count;j++){
            const p=a.clone().lerp(b,j/count),q=a.clone().lerp(b,(j+.035)/count)
            group.strip(p,q,base,h,12,1,light,.2)
          }
        }
      }
    }
  }
  group.cap(rings,h,top)
  if(id==='r2376366'){
    const tower=s=>[[-s,-s],[s,-s],[s,s],[-s,s]].map(([a,b])=>new THREE.Vector2(-1418+a,-1234+b))
    rim(group,tower(14.3),h,54,white,6,2)
    rim(group,tower(14.6),54,55,light)
    const base=tower(13),apex=new THREE.Vector2(-1418,-1234)
    for(let j=0;j<4;j++)group.slope(base[j],base[(j+1)%4],55,74,apex,new THREE.Color(0x48796b))
  }else if((near||h>72&&distance<2550)&&h>12&&rings.length===1){
    const ring=rings[0]
    const center=new THREE.Vector2()
    for(const p of ring)center.add(p)
    center.multiplyScalar(1/ring.length)
    const crown=ring.map(p=>p.clone().lerp(center,.49+(seed%9)*.035))
    const rise=Math.min(4.2,h*.043)
    rim(group,crown,h,h+rise,seed%3?top:charcoal)
    if(s===10||s===9){
      const frame=ring.map(p=>p.clone().lerp(center,.13))
      for(let i=0;i<frame.length;i++){
        const a=frame[i],b=frame[(i+1)%frame.length]
        group.strip(a,b,h+rise+2,h+rise+3,12,1,bronze)
        group.strip(a,a.clone().lerp(b,.16),h,h+rise+2,12,1,bronze)
      }
    }
  }
}

export function addCity(scene){
  const tiles=new Map()
  const mat=material(scene)
  function tile(x,z){
    const key=Math.floor(x/610)+':'+Math.floor(z/610)
    if(!tiles.has(key))tiles.set(key,block())
    return tiles.get(key)
  }
  const custom=new Set([...bespoke,...sites,...northIds,...southIds,...creekIds])
  for(let item of [...city.b,...pu.b]){
    if(custom.has(item[0]))continue
    const podium=podiumHeights[item[0]]
    if(podium){
      item=item.slice()
      item[2]=podium;item[4]=Math.round(podium/4)
    }
    const [x,z]=item[7][0]
    building(tile(x/10,z/10),item)
  }
  for(const [w,xy] of city.r){
    const points=vectors(xy)
    const roads=tile(points[0].x,points[0].y)
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i]
      roads.plane(a,b,.015,-w/2-1.1,w/2+1.1,paving)
      roads.plane(a,b,.026,-w/2,w/2,asphalt)
      if(w>8)roads.plane(a,b,.033,-.08,.08,light)
    }
  }
  const layer=new THREE.Group()
  layer.name='黄浦江两岸 · OSM / CBMF'
  for(const [key,batch] of tiles){
    const mesh=new THREE.Mesh(batch.bake(),mat)
    mesh.name='街区 '+key
    mesh.receiveShadow=true
    mesh.castShadow=true
    layer.add(mesh)
  }
  scene.add(layer)
  return layer
}
