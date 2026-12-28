import * as T from 'three'
import city from '../data/city.json' with {type:'json'}
import {batch,shapes} from './landmarks.js'
import {reflectiveGlass} from './facades.js'
import {art,random} from './mesh.js'

// Front edges are indexed from the same OSM rings as the context mesh. Each
// entry stores the street number, edge start, parapet height, floors and piers.
const historic=[
  ['w178410323',1,2,33.5,7,4,0xd5c6ad],
  ['w178410325',2,2,23.2,4,6,0xede4d0],
  ['w178408816',3,3,32.8,7,4,0xc7b6a2],
  ['w178408821',5,10,29.5,6,4,0xb7977e],
  ['w178408827',6,2,20,4,0,0xab7758],
  ['w178408810',7,2,25.5,5,4,0xebe4d2],
  ['w178408820',9,4,15.3,3,0,0x974e3a]
]
const towers=['w447024809','w447024817']
const offices=['w447024801','w447024802','w447024813','w447024814','w447024815','w447024808']
const retail=['w520214805','w520214806']
const warehouses=Array.from({length:8},(_,i)=>'w85948882'+i)
const footprints=[...historic.map(h=>h[0]),...towers,...offices,...retail,...warehouses,
  'w10726438','w142741996','w206160228','w206159773','w447126698','w520214798']
export const southIds=new Set([...footprints,'c492478','c492483'])
const records=new Map(city.b.filter(r=>southIds.has(r[0])).map(r=>[r[0],r]))
// w520214798 is tagged layer=-1. The museum itself has four occupied storeys
// above grade. This projected exterior comes from the source polygon, in dm.
const museum=[-6378,1280,-6374,1310,-6186,1500,-6170,1503,-6145,1501,-5904,1354,
  -5890,1341,-5883,1223,-5887,1202,-6069,1012,-6090,1010,-6117,1009,-6368,1257]
function ring(id){
  const xy=id==='w520214798'?museum:records.get(id)[7][0]
  const pts=[]
  for(let i=0;i<xy.length;i+=2)pts.push(new T.Vector2(xy[i]/10,xy[i+1]/10))
  if(T.ShapeUtils.isClockWise(pts))pts.reverse()
  return pts
}
const trim=0xe5dbc7,base=0x7b7064,shadow=0x5a534c,slate=0x4e565d,window=0x354651
const pi=Math.PI,tau=2*pi

function glazing(scene){
  const map=art(512,512,c=>{
    const rand=random(108)
    c.fillStyle='#839599';c.fillRect(0,0,512,512)
    for(let x=0;x<512;x+=32)for(let y=0;y<512;y+=32){
      const v=175+Math.floor(rand()*65)
      c.fillStyle='rgb('+v+','+(v+7)+','+(v+9)+')';c.fillRect(x+1,y+2,29,24)
      c.fillStyle='#faf5df';c.fillRect(x,y,2,30)
      c.fillStyle='#476579';c.fillRect(x,y+27,32,2)
    }
  })
  map.wrapT=map.wrapS=T.RepeatWrapping;map.anisotropy=4
  return reflectiveGlass(new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true}),scene)
}

function segment(p,a,b){
  const dx=b.x-a.x,dz=b.y-a.y,w=Math.hypot(dx,dz)
  const u=dx/w,v=dz/w,yaw=Math.atan2(-v,u)
  const at=(x,y,z=0)=>[a.x+u*x-v*z,y,a.y+v*x+u*z]
  const box=(x,y,z,width,height,depth,c)=>p.box(...at(x,y,z),width,height,depth,c,yaw)
  const line=(x1,y1,x2,y2,z,r,c)=>p.beam(at(x1,y1,z),at(x2,y2,z),r,c,true)
  return {w,box,at,line}
}
function body(p,pts,h,color,roof,glass=false,pitch=4){
  const sides=[]
  for(let i=0;i<pts.length;i++){
    const side=segment(p,pts[(i+1)%pts.length],pts[i])
    const {at,w}=side
    const quad=[at(0,0),at(w,0),at(w,h),at(0,h)]
    if(glass)p.wall(...quad,color,0,0,Math.max(1,Math.round(w/1.8))/16,Math.round(h/pitch)/16)
    else p.face(...quad,color)
    sides.push(side)
  }
  const top=pts.map(v=>[v.x,h,v.y])
  for(const [i,j,k] of T.ShapeUtils.triangulateShape(pts,[]))p.face(top[i],top[k],top[j],top[j],roof)
  return sides
}
function arch(side,x,y,w,h,stone){
  const {at,line,box}=side
  const r=w*.5,cy=y+h-r
  box(x,(cy+y)/2,.11,w,cy-y,.23,window)
  for(let i=0;i<8;i++){
    const a=i*pi/8,b=(i+1)*pi/8
    const x1=x+r*Math.cos(a),x2=x+r*Math.cos(b)
    const y1=cy+r*Math.sin(a),y2=cy+r*Math.sin(b)
    side.p.face(at(x,cy,.22),at(x1,y1,.22),at(x2,y2,.22),at(x2,y2,.22),window)
    line(x1,y1,x2,y2,.34,.31,stone)
  }
  for(const k of [-1,1])box(x+k*r,(cy+y)/2,.28,.32,cy-y,.4,stone)
  box(x,cy,.32,w,.15,.24,stone)
}

function classical(p,[id,num,front,h,floors,columns,tone]){
  const pts=ring(id),sides=body(p,pts,h,tone,0xa39986)
  const pitch=(h-1.4)/floors
  for(const [index,s] of sides.entries()){
    const {w,box}=s
    if(w<2)continue
    box(w/2,.62,0,w,1.21,.48,base)
    for(const [y,thick,d,c] of [[pitch+.9,.65,.9,trim],[h-3.9,.32,1,trim],[h-1,.4,1.18,shadow],[h-.57,.61,1.79,trim],[h,.42,1.02,tone]]){
      box(w/2,y,0,w+.45,thick,d,c)
    }
    if(w<5)continue
    const main=index===front
    const count=main&&columns?columns+3:Math.max(1,Math.round(w/3.65)),bay=w/count
    for(let j=0;j<count;j++){
      const x=(j+.5)*bay
      for(let row=0;row<floors;row++){
        const y=.85+pitch*row,ww=bay*(row===0?.63:.55)
        if(main&&(row===0||num===9||(num===7&&row===floors-2))){
          arch({...s,p},x,y,ww,pitch*.79,trim)
        }else{
          box(x,y+pitch*.42,.1,ww,pitch*.63,.245,row%3?window:0x48565c)
          if(main){
            box(x,y+pitch*.42,.23,.112,pitch*.64,.118,trim)
            box(x,y+pitch*.69,.27,ww+.58,.23,.37,trim)
            box(x,y+pitch*.11,.27,ww+.43,.18,.43,trim)
          }
        }
      }
    }
    if(!main)continue
    for(const x of [.71,w-.71])box(x,h*.49,.15,1.35,h*.97,.81,trim)
    const low=1.04+pitch,high=num===2?h-3.86:h-4.25
    for(let j=0;j<columns;j++){
      const x=(2+j)*bay,rad=num===2?.53:.46
      p.cylinder(...s.at(x,(high+low)/2,.54),rad,rad*.89,high-low,trim,10)
      for(const y of [low,high])box(x,y,.52,1.38,.73,1.23,trim)
      box(x,high-.55,.53,1.11,.29,1.12,tone)
    }
    if(num===1||num===5){
      box(w/2,h+.74,-1,w*.58,1.9,2.6,tone)
      box(w/2,h+1.7,-1,w*.61,.27,3.2,trim)
      for(const x of [w*.21,w*.79])p.ball(...s.at(x,h+2.2,-.5),.55,.77,trim)
    }
    if(num===2||num===7||num===3){
      const extra=num===3?1.32:1
      for(const x of num===3?[w-3.96]:[3.72,w-3.72]){
        box(x,h+.56,-3.64,7.12,1.37,7.01,tone)
        if(num!==7){
          p.cylinder(...s.at(x,h+2.95*extra,-3.64),2.69,2.69,4.47*extra,slate,12)
          for(let j=0;j<8;j++){
            const a=tau*j/8
            p.cylinder(...s.at(x+2.72*Math.cos(a),h+2.96*extra,-3.64+2.72*Math.sin(a)),.32,.31,4.5*extra,trim,8)
          }
        }
        const y=h+(num===7?1.34:5.02*extra),cap=num===2?0x8a8273:slate
        p.cylinder(...s.at(x,y,-3.64),3.54,3.45,.58,trim,16)
        p.ball(...s.at(x,y+.57,-3.64),3.25,3.7,cap)
        p.cylinder(...s.at(x,y+4.52,-3.64),.49,.08,2.8,cap,10)
      }
    }
    if(num===6){
      for(const x of [w*.18,w*.5,w*.82]){
        const rise=x===w*.5?5.54:3.78
        const a=s.at(x-w*.146,h,.19),b=s.at(x+w*.146,h,.19),c=s.at(x,h+rise,.19)
        p.face(a,b,c,c,tone);p.beam(a,c,.31,trim,true);p.beam(b,c,.31,trim,true)
        box(x,h+1,.3,1.42,1.72,.24,window)
      }
    }
    if(num===9){
      const a=s.at(-.49,h,.57),b=s.at(w+.49,h,.57),c=s.at(w/2,h+3.04,.56)
      p.face(a,b,c,c,trim);p.beam(a,c,.42,slate,true);p.beam(b,c,.42,slate,true)
    }
  }
}

function bundCentre(p){
  const pts=ring('w10726438')
  const [x,z]=pts.reduce((v,c)=>v.add(c),new T.Vector2()).multiplyScalar(.25).toArray()
  const sides=body(p,pts,169,0x6a8799,0x8f8574,true,3.82)
  for(const {box,w} of sides){
    for(let j=0;j<=12;j++)box(w*j/12,84,.3,j%4?.57:1.18,168,.97,0xc1aa82)
    for(const y of [10,42,80,117,153,166,169])box(w/2,y,.32,w+.87,1.14,1.93,0xcfb98b)
  }
  p.cylinder(x,171,z,24.7,24.7,6,0x968468,32)
  p.cylinder(x,177,z,21.35,21.35,7,0x746953,32)
  const polar=(a,r,y)=>[x+Math.sin(a)*r,y,z+Math.cos(a)*r]
  for(let j=0;j<16;j++){
    const a=j*tau/16
    const top=polar(a,27.6,j%2?194.2:198.9),foot=polar(a,19.9,174)
    for(const sign of [1,-1]){
      const edge=polar(a+sign*tau/32,24,182.5)
      p.face(foot,edge,top,top,sign===1?0xcba458:0x997337)
      p.beam(edge,top,.54,0xe8c878,true)
    }
    p.beam(foot,top,.48,0xf1d388,true)
  }
}

function bfc(p){
  for(const id of [...towers,...offices,...retail]){
    const high=towers.includes(id),mall=retail.includes(id)
    const h=high?180:records.get(id)[2],pts=ring(id)
    const sides=body(p,pts,h,high?0x465f6d:0x637785,0x837a6b,true)
    for(const {box,w} of sides){
      const n=Math.max(2,Math.round(w/(mall?6:3.6)))
      for(let j=0;j<=n;j++){
        const tip=(j===0||j===n)?1.42:.42
        box(j*w/n,h*.5,.32,tip,h,.98,0x977554)
        box(j*w/n,h*.5,.87,tip*.55,h,.16,0xd3b48b)
      }
      for(let y=6;y<h-2;y+=mall?5.96:11.9)box(w/2,y,.39,w,.53,1.4,0xad8e71)
      box(w/2,h-.6,.41,w+1,1.34,1.95,0xcfb38a)
      if(high){
        box(w/2,h-4.3,.24,w,4.3,.6,0x5d5146)
        for(let j=0;j<4;j++)box(w/2,h-2.5-j,.63,w,.21,1.3,0xbea27b)
      }
    }
  }
  const contour=ring('w520214798')
  body(p,contour,22.5,0x45616c,0x64635f,true,5.4)
  // Offset each fringe from the actual outline to avoid clipping the glazing.
  const x=-611.74,z=126.37
  const outline=new T.CurvePath()
  for(let j=0;j<contour.length;j++)outline.add(new T.LineCurve(contour[j],contour[(j+1)%contour.length]))
  for(let layer=0;layer<3;layer++){
    let prev
    for(let j=0;j<=116;j++){
      const a=tau*j/116+layer*.021
      const t=outline.getPoint((j+layer*.29)%116/116)
      const X=x+(t.x-x)*(1.05+layer*.038),Z=z+(t.y-z)*(1.05+layer*.038)
      const y0=7.8+3.93*Math.sin(2*a+layer*1.2)+layer*1.64
      const y1=24.67+layer*.61
      if(prev)p.beam(prev,[X,y1,Z],.24,0x95703e)
      prev=[X,y1,Z]
      if(j!==116)p.cylinder(X,(y1+y0)/2,Z,.33,.33,y1-y0,[0xa2773f,0xc89a53,0xdfb065][layer],6)
    }
  }
}

function riverfront(p){
  for(const [id,h,c] of [['w206160228',168,0x537e8a],['w142741996',138.2,0x6b8895],['w447126698',47.4,0x667e8b]]){
    for(const {w,box} of body(p,ring(id),h,c,slate,true)){
      for(let y=4;y<h-2;y+=4)box(w/2,y,.12,w,.3,.4,0xb5bdbc)
      if(id==='w206160228'){
        for(const [a,b] of [[56,68],[100,112],[140,160]]){
          box(w/2,(a+b)/2,.31,w,b-a,.39,0x415e62)
          for(const y of [a,b])box(w/2,y,.41,w,.87,.7,0xb3c5c5)
        }
      }else{
        for(const t of [.025,.075,.925,.975])box(w*t,h/2,.28,.96,h,.84,trim)
      }
      box(w/2,h-1,.22,w,2,.78,0xbbc2c3)
    }
  }
  for(const [i,id] of warehouses.entries()){
    const h=records.get(id)[2],warm=i%3!==1,brick=warm?0xa96851:0xc9af8b
    for(const {box,w} of body(p,ring(id),h,brick,0x63534c)){
      const count=Math.max(1,Math.round(w/5.3)),levels=Math.max(2,Math.round(h/4.82))
      for(let j=0;j<levels;j++){
        const pitch=h/levels
        box(w/2,pitch*j+.11,.14,w,.33,.68,trim)
        for(let k=0;k<count;k++)box(w*(k+.5)/count,(.5+j)*pitch,.1,w/count*.63,pitch*.53,.34,window)
      }
      box(w/2,h,.21,w+.33,.66,.83,trim)
      for(let k=0;k<=count;k+=2)box(w*k/count,h/2,.22,.69,h,.52,0x875340)
    }
  }
  const sides=body(p,ring('w206159773'),13.36,trim,0x795548)
  const {w,box,at,line}=sides[0]
  for(let j=0;j<5;j++)arch({...sides[0],p},(j+.5)*w/5,1.14,3.28,7,base)
  for(const y of [8.7,12.2])box(w/2,y,.16,w,.7,.92,base)
  for(const s of [-1,1]){
    const x=w/2+s*11.7
    box(x,15,-3.38,6.3,5.4,6.76,trim)
    box(x,15.6,.1,2.24,3.46,.4,window)
    p.cylinder(...at(x,18.96,-3.38),4.04,.7,3.5,0x725d54,6)
    line(x,17.37,w/2,21,.29,.68,base)
  }
  const apex=at(w/2,21,.04)
  p.face(at(0,13.3),at(w,13.3),apex,apex,trim)
  p.ball(...at(w/2,16,.27),1.56,1.56,shadow)
  box(w/2,22,.08,.41,3.6,.41,shadow)
  box(w/2,22.54,.08,2.52,.36,.41,shadow)
}

export function addBundSouth(scene){
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const glass=glazing(scene)
  for(const [name,build] of [
    ['外滩一至九号及外滩中心',p=>{for(const spec of historic)classical(p,spec);bundCentre(p)}],
    ['外滩金融中心与复星艺术中心',bfc],
    ['久事、老码头与董家渡',riverfront]
  ]){
    const group=new T.Group(),solid=batch(mat),wall=batch(glass)
    group.name=name
    build(shapes(solid,wall));solid.flush(group);wall.flush(group);scene.add(group)
  }
}
