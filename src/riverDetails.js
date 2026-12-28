import * as T from 'three'
import {reflectiveGlass} from './facades.js'
import {addParking} from './parking.js'
import {Props,Surface,lambert,art,random} from './mesh.js'
import {frame,point} from './route.js'

const sand=0xe3d9c5,stone=0xc1baac,brown=0x624232,black=0x333737
function local(scene,name,x,z,yaw){
  const g=new T.Group(),p=new Props()
  g.position.set(x,0,z);g.rotation.y=yaw;g.name=name;scene.add(g)
  return {g,p,box:(x,y,z,w,h,l,c,r)=>p.box([x,y,z],w,h,l,c,r)}
}
function board(g,x,y,z,w,h,text,foreground,background,size=66){
  const map=art(1024,128,c=>{
    c.fillStyle=background;c.fillRect(0,0,1024,128)
    c.fillStyle=foreground;c.textAlign='center';c.textBaseline='middle'
    c.font='bold '+size+'px Microsoft YaHei, sans-serif'
    c.fillText(text,512,64,986)
  })
  const s=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  s.position.set(x,y,z);g.add(s)
}
function tiles(){
  const map=art(512,512,c=>{
    const rand=random(558)
    c.fillStyle='#67372b';c.fillRect(0,0,512,512)
    for(let i=0;i<16;i++)for(let j=0;j<16;j++){
      const x=i*32,y=j*32
      c.fillStyle=['#bf6040','#ad5031','#bf5737','#ba593b','#bf6046'][Math.floor(rand()*5)]
      c.fillRect(x,y,32,29)
      c.fillStyle='#fff2';c.fillRect(x+2,y,5,29)
      c.fillStyle='#3213';c.fillRect(x+22,y,8,29)
      c.fillStyle='#f7b075';c.fillRect(x+2,y+28,29,1.5)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  return map
}
function house(scene,tile,east){
  const {p,g,box}=east?local(scene,'东昌 · 烟囱红瓦屋',-277.1,-405.9,-.781):local(scene,'张家浜 · 红瓦旧楼',834,1381,.35)
  const roof=new Surface(),stonework=new Surface()
  const wall=east?0x7c7169:0xb09886
  function wing(x,z,w,l,h,rise,hip){
    const a=w/2,b=l/2,A=a+.52,B=b+.52,top=h+rise
    box(x,h/2,z,w,h,l,wall)
    for(const [y,t,r,c] of [[.56,1.05,.16,0x71695f],[1.2,.1,.24,sand],[h/2,.16,.16,stone],[h-.22,.13,.12,sand],[h,.17,.54,brown]]){
      box(x,y,z,w+r,t,l+r,c)
    }
    for(const s of [-1,1]){
      roof.strip([[[x-A,h,z+s*B],[x+A,h,z+s*B],0,0,2*A/4],[[x-A+hip,top,z],[x+A-hip,top,z],hip/4,-rise*.43,(2*A-hip)/4]])
      const px=x+s*A,rx=x+s*(A-hip)
      if(hip){
        roof.strip([[[px,h,z-B],[px,h,z+B],0,0,B/2],[[rx,top,z],[rx,top,z],B/4,-rise*.43,B/4]])
      }else{
        const ex=x+s*a
        stonework.strip([[[ex,h-.03,z-b],[ex,h-.03,z+b],0,0,1],[[ex,top,z],[ex,top,z],.5,1,.5]])
      }
      for(const k of [-1,1]){
        p.beam([px,h,z+k*B],[rx,top,z],.114,0xad5134)
        if(!hip)p.beam([px,h-.13,z+k*B],[rx,top-.13,z],.18,sand,.18)
        box(x+s*(a-.22),h/2,z+k*(b-.22),.56,h,.56,stone)
      }
      p.beam([x+s*(a-.22),.1,z+b+.15],[x+s*(a-.22),h,z+b+.15],.074,brown)
      for(let row=0;row<2;row++){
        const y=h*(row+.54)/2
        for(const face of [0,1]){
          const half=face?b:a,n=Math.floor(half*.59)
          for(let i=0;i<n;i++){
            const offset=half*((i+.5)*2/n-1)
            const detail=(u,v,e,W,H,L,c)=>face?
              box(x+s*(a+e),y+v,z+offset+u,L,H,W,c):
              box(x+offset+u,y+v,z+s*(b+e),W,H,L,c)
            detail(0,0,.05,1.52,2.39,.105,sand)
            detail(0,0,.117,1.24,2.13,.036,black)
            detail(0,0,.143,1.05,1.94,.012,0x566267)
            detail(0,-1.23,.13,1.74,.13,.38,stone)
            detail(0,1.22,.13,1.66,.16,.28,sand)
            for(const u of [-.22,.22])detail(u,0,.165,.048,2,.036,sand)
            detail(0,.42,.169,1.19,.076,.048,sand)
          }
        }
      }
    }
    p.beam([x-A+hip,top,z],[x+A-hip,top,z],.147,0xa2452c)
  }
  if(east){
    wing(0,-.6,32.8,11.2,9.55,4.1,5.4)
    wing(8.7,1.3,13.1,14,10.22,5.36,6.3)
    box(8.5,15.4,1.5,1.09,4.5,1.18,0x91533e)
    for(const y of [16.3,17.4,17.63])box(8.5,y,1.5,1.52,.19,1.55,0x79544a)
    for(const x of [8.2,8.77])p.beam([x,17.6,1.5],[x,18.29,1.5],.22,brown)
    for(let i=-2;i<=1;i++){
      const x=i*4.5-2.2
      box(x,10.71,-5.22,2.65,2.33,1.52,stone)
      box(x,10.87,-6.04,2.21,1.43,.1,black)
      box(x,11.9,-5.4,3.01,.159,1.93,brown)
      box(x,10.84,-6.12,.1,1.49,.12,sand)
    }
  }else{
    wing(0,0,20.1,10.56,8.56,3.42,0)
    wing(5.67,-5.19,8.15,11.9,9.38,3.14,0)
    for(const x of [-4.2,0,4.2]){
      box(x,9.29,2.82,2.5,1.52,1.85,wall)
      box(x,9.49,3.78,1.67,1.03,.12,0x3f5859)
      box(x,10.13,2.64,2.9,.15,2.87,0x9b482f)
      for(let j=-1;j<2;j++)box(x+j*.49,9.47,3.87,.06,1.1,.06,sand)
    }
    for(let i=0;i<17;i++){
      box(-13,1.1,i*1.97-22,.16,2.2,1.96,i%4===1?0xcce6eb:0x90c9d4)
      box(-13,1.13,i*1.97-23,.21,2.26,.128,sand)
    }
  }
  stonework.finish(g,lambert(wall),true)
  roof.finish(g,lambert(east?0xb9a4a2:0xffffff,tile),true)
  p.finish(g)
}

// The metal frame runs along the bank. Local +Z faces the riding lane.
function pavilion(scene,id,x,z,yaw){
  const {g,p,box}=local(scene,id+' 号望江驿',x,z,yaw)
  const windows=new Props()
  const wood=0xa05c42,light=0xd3ad7c,metal=0x9c9fa3
  box(0,.44,0,16.65,.92,6.4,0x656057)
  box(0,.95,0,17.24,.2,6.69,stone)
  box(0,2.62,0,16.15,3.4,5.99,0x394746)
  for(const s of [-1,1]){
    for(let j=0;j<13;j++){
      const x=(j-6)*1.22
      windows.box([x,2.57,s*3.03],1.19,3,.044,[0x658686,0x536777,0x768589,0x566c77][j%4])
      box(x,1.3,s*3.06,1.18,.37,.02,0x57666b)
      box(x+.59,2.62,s*3.09,.061,3.23,.072,metal)
      if(j===2||j===3||j===8||j===9){
        box(x,2.16,s*3.12,1.16,2.13,.06,sand)
        box(x,2.67,s*3.16,1.01,.56,.028,0x3b7fa8)
        for(let k=0;k<5;k++)box(x,2.22-k*.096,s*3.16,.91,.027,.04,0x767577)
      }
    }
    for(const y of [1.14,3.65,4.1])box(0,y,s*3.09,16.1,.066,.066,metal)
    for(let i=0;i<23;i++)box(8.12*s,2.62,i*.27-3,.24,3.26,.243,i%3===0?light:0xc18b5b)
    box(s*7.98,2.58,0,.42,3.5,8.59,wood)
    box(s*6.05,2.7,3.75,.255,3.7,.33,wood)
  }
  box(0,4.32,0,18,.29,8.97,wood)
  for(let j=0;j<22;j++)box(0,4.52,j*.413-4.33,17.97,.11,.088,brown)
  for(let i=-8;i<=8;i++)box(i,4.08,0,.14,.22,8.77,brown)
  box(0,4.67,4.31,17.96,.46,.27,wood)
  board(g,0,4.665,4.46,5.92,.44,'望 江 驿     '+String(id).padStart(2,'0')+'     WANGJIANG POST','#fff5db','#98543c',86)
  for(let i=0;i<6;i++)box(-4.32,.98-i*.163,3.5+i*.325,7.75,.164,.332,stone)
  const ramp=new T.Mesh(new T.BoxGeometry(11.25,.19,1.65),lambert(stone))
  ramp.position.set(4.99,.49,4.28);ramp.rotation.z=.067
  ramp.receiveShadow=ramp.castShadow=true;g.add(ramp)
  windows.finish(g,false)
  reflectiveGlass(g.children.at(-1).material,scene)
  if(id===8){
    const rand=random(934),tuft=new T.DodecahedronGeometry(1,0)
    for(let i=0;i<85;i++){
      p.temp.position.set(rand()*11,.217,rand()*1.25+5.34)
      p.temp.rotation.set(.3,rand()*3,.1)
      p.temp.scale.set(.33,.24+rand()*.19,.32)
      p.add(tuft,[0x748943,0x7b914f,0x849951][i%3])
    }
    const hoop=new T.TorusGeometry(.325,.027,6,22)
    for(let i=0;i<5;i++){
      const x=11.83+i*.68
      const c=[0x299fa7,0x338f97,0xe7b338,0xba2625,0x4da2b8][i]
      for(const k of [-1,1]){
        p.temp.position.set(x,.361,4+k*.55);p.temp.rotation.set(0,Math.PI/2,0)
        p.temp.scale.set(1,1,1);p.add(hoop,0x333431)
        p.beam([x,.37,4+k*.55],[x,1,4+k*.31],.031,c)
        p.beam([x,.37,4+k*.55],[x,.39,4],.03,c)
        p.beam([x,.39,4],[x,.86,4+k*.31],.034,c)
      }
      p.beam([x-.24,1,4.31],[x+.24,1,4.31],.022,black)
      box(x,1,3.69,.16,.096,.28,black)
      box(x,.85,4.68,.43,.27,.36,black)
    }
  }
  p.finish(g)
}
function plaza(scene){
  const {dx,dz}=frame(4176),{g,p,box}=local(scene,'艺仓 · 广场装置与售票亭',0,0,Math.atan2(dx,dz))
  g.position.fromArray(point(4176))
  const green=0x2b3e3e
  for(const [x,z] of [[-6.9,1],[8.6,21],[14.6,15.5]]){
    box(x,.4,z,4.54,.85,1.93,green)
    box(x,.86,z,4.8,.07,2.15,0x667775)
    for(let i=0;i<6;i++)box(x,.18+i*.117,z,4.65,.055,2,0x86988d)
  }
  box(-7.76,1.49,-5.8,4.48,3.21,2.49,0xb91e25)
  box(-7.76,3.02,-5.8,4.93,.2,2.97,0xe2dbce)
  box(-7.76,1.99,-5.8,4.49,1.48,2.51,0x4b514f)
  for(const s of [-1,0,1])box(-7.76+2.16*s,1.95,-4.52,.15,1.52,.14,0xaf2021)
  board(g,-7.76,2.78,-4.512,4.15,.35,'艺 仓 美 术 馆    M A M    S H A N G H A I','#fff6db','#be2527',81)
  const plinth=0x3e4140
  box(17,.27,7,4.25,.66,3.66,plinth)
  const chrome=new T.MeshStandardMaterial({color:0xe6eae8,roughness:.27,metalness:.86,envMap:scene.background,envMapIntensity:1.25})
  const ring=new T.Mesh(new T.TorusGeometry(1.87,.245,12,64),chrome)
  ring.scale.y=1.21;ring.position.set(17,3.04,7);ring.rotation.set(.16,-.65,.18)
  const rock=new T.Mesh(new T.DodecahedronGeometry(1.24),new T.MeshStandardMaterial({color:0xa38151,roughness:.47,metalness:.65,envMap:scene.background}))
  rock.position.set(17,1.92,7);rock.rotation.set(.6,.9,-.31)
  rock.castShadow=ring.castShadow=true;g.add(rock,ring)
  box(17,-.104,6,17,.09,24,0xbdb9aa)
  p.finish(g)
  // Reflection pool seen across the path on the north side of the gallery.
  const axis=frame(4109)
  const yard=local(scene,'艺仓北侧 · 水景',axis.x,axis.z,Math.atan2(axis.dx,axis.dz))
  yard.box(15,.043,0,16,.126,32,0xbfbeba)
  yard.box(15,.147,0,10.35,.24,26.37,0x41464a)
  const pool=new T.Mesh(new T.PlaneGeometry(10,26),new T.MeshStandardMaterial({color:0x465058,roughness:.17,metalness:.6,envMap:scene.background,envMapIntensity:.53}))
  pool.position.set(15,.274,0);pool.rotation.x=-Math.PI/2
  yard.g.add(pool)
  for(const s of [-1,1]){
    yard.box(15,.305,13.15*s,10.68,.128,.31,0x545657)
    yard.box(15+5.17*s,.305,0,.31,.128,26.34,0x545657)
    for(let k=0;k<6;k++){
      const x=9.1+2.28*k,z=s*14.25
      yard.box(x,.18,z,.35,.14,.35,black)
      yard.p.beam([x,.19,z],[x,.75,z],.092,black)
      yard.box(x,.78,z,.27,.075,.27,black)
    }
  }
  yard.p.finish(yard.g)
}
function parterre(scene){
  const g=new T.Group(),p=new Props(),rand=random(107)
  g.name='陆家嘴 · 缓坡花坛'
  // Shallow embankments separated by cross paths, with alternating planting bands.
  const mat=lambert(0x68862b),plots=new Surface()
  const bloom=new T.DodecahedronGeometry(1)
  for(const [a,b] of [[584,602],[604,619],[621,642],[644,659]]){
    const height=k=>(k-4)*.131
    for(let i=0;i<4;i++){
      const near=3.98+i*2,far=near+2
      plots.strip([a,b].map(d=>[point(d,near,height(near)),point(d,far,height(far)),0,d,1]))
      for(let j=0;j<5;j++){
        for(let d=a+.12;d<b-.06;d+=.32){
          const k=near+j*.4+rand()*.25+.05
          p.temp.position.fromArray(point(d+rand()*.097,k,height(k)+.076))
          p.temp.scale.set(.31,.14+rand()*.15,.31)
          p.temp.rotation.set(rand()*.25,rand()*4,.2)
          const band=Math.floor((k-4+.8*Math.cos((d-a)*.23))/2)
          p.add(bloom,band===2||band===3?[0xffba12,0xe9a70c,0xffd531][Math.floor(rand()*3)]:[0xbb2929,0xcd3324,0x972225][Math.floor(rand()*3)])
        }
      }
      for(const d of [a,b])p.beam(point(d,near,height(near)),point(d,far,height(far)),.076,0xcabfb3)
    }
    const {dx,dz}=frame((a+b)/2)
    p.box(point((a+b)/2,12,.45),.35,1.16,b-a,0xbcb6a8,Math.atan2(dx,dz))
    p.beam(point(a,3.74),point(b,3.74),.11,0xe0dad0)
  }
  plots.finish(g,mat)
  p.finish(g,false);scene.add(g)
}
export function addRiverDetails(scene){
  const t=tiles()
  house(scene,t,false);house(scene,t,true)
  pavilion(scene,6,-587.1,-1496.9,Math.atan2(.4464,.8948))
  pavilion(scene,7,190,122,Math.atan2(.707,-.707))
  pavilion(scene,8,548.15,635,Math.atan2(.893,-.451))
  // Tangqiao's vine-covered boundary sits behind the staked trees.
  const screen=new Props(),rand=random(142)
  for(let d=4419;d<=4495;d+=2){
    const {dx,dz}=frame(d),yaw=Math.atan2(dx,dz)
    screen.box(point(d,-5.1,1.72),.13,3.58,2.02,0x928e7a,yaw)
    for(let j=0;j<=5;j++)screen.box(point(d,-5, .5+j*.56),.04,.028,2.02,0x555548,yaw)
    for(let j=0;j<9;j++)screen.box(point(d-1+j*.23,-4.97,1.71),.022,3.54,.022,0x615f51,yaw)
    for(let j=0;j<12;j++){
      const a=point(d+rand()*.9,-4.92,rand()*3.32)
      screen.beam(a,[a[0]-.18*rand(),a[1]+.6*rand(),a[2]+rand()-.5],.018,0x617042)
    }
  }
  const fence=new T.Group();screen.finish(fence);scene.add(fence)
  parterre(scene);plaza(scene);addParking(scene)
}
