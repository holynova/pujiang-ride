import * as T from 'three'
import {art,random} from './mesh.js'

const turn=Math.PI*2,up=new T.Vector3(0,1,0)
const {cos,sin}=Math

function barkMap(){
  const rnd=random(828)
  const tex=art(256,512,c=>{
    c.fillStyle='#babab5';c.fillRect(0,0,256,512)
    for(let i=0;i<2500;i++){
      const x=rnd()*256,y=rnd()*512
      c.globalAlpha=rnd()*.52+.1
      c.fillStyle=rnd()>.55?'#fffde4':'#47413b'
      c.beginPath();c.ellipse(x,y,.4+3*rnd(),3+24*rnd(),.1*rnd()-.05,0,turn);c.fill()
    }
  })
  tex.wrapT=T.RepeatWrapping;tex.repeat.setY(1.8)
  return tex
}

// Several sprays overlap at a fork. Leaves grow off individual twigs, with
// brighter, sparser growth on the outer edges of the crown.
function sprayMap(){
  const rnd=random(555)
  return art(512,512,c=>{
    c.lineCap='round'
    for(let i=0;i<55;i++){
      const theta=turn*i*.382
      const r=(.35+.65*rnd()**.6)*206
      const dx=cos(theta),dy=sin(theta)
      const x=256+r*dx,y=256+r*dy
      c.lineWidth=1.5+rnd()*1.9;c.strokeStyle='#625849'
      c.beginPath();c.moveTo(256,267);c.quadraticCurveTo(256+dx*78,276+dy*78,x,y);c.stroke()
      for(let j=0;j<45;j++){
        const a=rnd()*turn,d=rnd()**.6*42
        const u=x+d*cos(a),v=y+d*sin(a)
        const l=4+rnd()*12,dir=a+rnd()*.65
        const light=Math.min(254,76+(r/215)*60+rnd()*120)
        c.fillStyle='rgb('+light+','+Math.round(light*.99)+','+Math.round(light*.9)+')'
        c.beginPath();c.ellipse(u,v,l,.43*l,dir,0,turn);c.fill()
      }
    }
  })
}
function hedgeMap(){
  const rnd=random(332)
  const tex=art(512,512,c=>{
    c.fillStyle='#565656';c.fillRect(0,0,512,512)
    for(let i=0;i<11500;i++){
      const x=rnd()*512,y=rnd()*512,theta=rnd()*turn
      const k=Math.round(87+162*rnd())
      c.fillStyle='rgb('+k+','+k+','+k+')'
      c.beginPath();c.ellipse(x,y,4+6*rnd(),2+2*rnd(),theta,0,turn);c.fill()
    }
  })
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  return tex
}

function fan(){
  // Folded, slightly concave frond with its stem at the centre.
  const g=new T.PlaneGeometry(1,1,2,2),p=g.attributes.position
  for(let i=0;i<p.count;i++)p.setZ(i,.28*(Math.abs(p.getX(i))+.6*p.getY(i)**2))
  g.computeVertexNormals()
  return g
}
function tussock(short=false){
  const rnd=random(456),pos=[],rgb=[],idx=[]
  const joints=short?2:3
  for(let i=0;i<(short?16:39);i++){
    const a=i*2.4
    const dx=cos(a),dz=sin(a),reach=.18+.43*rnd()
    const h=(.91-rnd()*.4)*(1-reach*.36)
    const w=(short?.03:.014)+rnd()*.017,base=(.05+.55*rnd())*reach
    const start=pos.length/3
    const brightness=.8+rnd()*.35
    for(let k=0;k<=joints;k++){
      const u=k/joints,r=base+reach*u*u
      const color=brightness*(.22+.7*u)
      const y=h*(1.7*u-((short?.86:.5)+reach*.66)*u*u)
      for(const side of [-1,1]){
        const off=w*(1-u)*side
        pos.push(dx*r+dz*off,y,dz*r-dx*off)
        rgb.push(color,color,color*.94)
      }
      if(k===joints)break
      const n=start+k*2
      idx.push(n,n+1,n+2)
      if(k!==joints-1)idx.push(n+1,n+3,n+2)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}

export function plantAssets(){
  const canopy=new T.MeshLambertMaterial({map:sprayMap(),side:T.DoubleSide,alphaTest:.47,emissive:0x171c0b})
  const bark=new T.MeshLambertMaterial({map:barkMap()})
  // Smooth edges around holes in leaf clusters when the browser uses MSAA.
  canopy.alphaToCoverage=true
  const hedge=new T.MeshLambertMaterial({map:hedgeMap(),side:T.DoubleSide,vertexColors:true})
  const ball=new T.SphereGeometry(1,16,9)
  const tint=[],rnd=random(632)
  const p=ball.attributes.position
  for(let i=0;i<p.count;i++){
    const c=(.74+p.getY(i)*.48)*(.9+rnd()*.15)
    tint.push(c,c,c)
  }
  ball.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  return {
    branch:[new T.CylinderGeometry(.72,1,1,7,1,false),bark,true],
    twig:[new T.CylinderGeometry(.58,1,1,3,1,true),bark,false],
    spray:[fan(),canopy,true],
    blade:[tussock(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x0e1004}),false],
    mondo:[tussock(true),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x1e2b21}),false],
    panicle:[new T.SphereGeometry(1,5,4).scale(1,.5,1),new T.MeshLambertMaterial({emissive:0x282116,map:hedge.map}),false],
    bloom:[new T.OctahedronGeometry(1),new T.MeshLambertMaterial({emissive:0x23110b,flatShading:true}),false],
    mulch:[new T.CylinderGeometry(.67,1,.092,18),new T.MeshLambertMaterial({map:hedge.map}),false],
    ball:[ball,hedge,true],hedge
  }
}

const leafColors={
  plane:[0xa1b870,0x95ae65,0xb0b968,0x93ac57],
  camphor:[0x829454,0x67864b,0x76914a,0x89a052],
  locust:[0xb1bb65,0xbac467,0x8fab62,0xb5c45e]
}

export class Planting {
  items={branch:[],twig:[],spray:[],blade:[],mondo:[],panicle:[],bloom:[],mulch:[],ball:[]}
  tmp=new T.Object3D()
  constructor(seed){
    this.rnd=random(seed)
  }
  save(type,tint){
    this.tmp.updateMatrix()
    this.items[type].push([this.tmp.matrix.clone(),tint])
  }
  limb(a,b,r,tint,type='branch'){
    const tmp=this.tmp
    const v=new T.Vector3().fromArray(b).sub(tmp.position.fromArray(a))
    const len=v.length()
    if(len<1e-4)return
    const dir=v.clone().divideScalar(len)
    const wood=type==='branch'||type==='twig'
    const back=wood?Math.min(len*.16,r*.85):0
    const fwd=wood?Math.min(len*.14,r*.65):0
    tmp.position.fromArray(a).addScaledVector(dir,(len+fwd-back)*.5)
    tmp.scale.set(r,len+back+fwd,r)
    tmp.quaternion.setFromUnitVectors(up,dir)
    this.save(type==='branch'&&r<.044?'twig':type,tint)
  }
  crown(end,r,tint,n){
    const rnd=this.rnd,m=this.tmp
    for(let j=0;j<n;j++){
      const a=j*2.399+rnd()*.45,spread=(.1+.47*rnd())*r
      const dy=r*(rnd()-.45)*.85
      m.position.set(end[0]+cos(a)*spread,end[1]+dy,end[2]+sin(a)*spread)
      m.rotation.set(rnd()*2.06-1.03,1.57-a,rnd()*turn,'YXZ')
      const size=r*(1.28+.63*rnd())
      m.scale.set(size,size*(.77+rnd()*.5),size)
      this.save('spray',new T.Color(tint).multiplyScalar((.87+rnd()*.31)*(1+dy/r*.53)))
    }
  }
  topiary(x,y,z,r,tint){
    const m=this.tmp,rnd=this.rnd
    m.position.set(x,y,z);m.rotation.set(0,rnd()*turn,0)
    m.scale.set(r,r*(.74+.12*rnd()),r*.93);this.save('ball',tint)
    for(let i=0;i<19;i++){
      const az=i*2.4,q=rnd(),arm=r*Math.sqrt(1-q*q)
      this.crown([x+cos(az)*arm,y+q*.78*r,z+sin(az)*arm],r*.19,tint,2)
    }
  }
  tree(x,z,h,type,support=false,paved=false,whitewash=false){
    const rnd=this.rnd,colors=leafColors[type]||leafColors.plane
    const tint=colors[Math.floor(rnd()*colors.length)]
    const broad=type==='plane', compact=type==='camphor', bare=type==='bare'
    const width=(broad?.43:bare?.32:compact?.38:.39)*h
    const bark=broad?0xa29983:compact?0x716756:0x928574
    const radius=h*(bare?.0125:.014+rnd()*.006)
    const lean=support?.18:.67
    const pivot=[x+(rnd()-.5)*lean,h*(.23+.09*rnd()),z+(rnd()-.5)*lean]
    const knee=[x+(pivot[0]-x)*.28,pivot[1]*.66,z+(pivot[2]-z)*.28]
    this.limb([x,-.035,z],knee,radius*1.25,bark)
    if(whitewash)this.limb([x,.005,z],knee,radius*1.32,0xf3f0df)
    this.limb(knee,pivot,radius*.96,bark)
    this.limb([x,0,z],[x,.32,z],radius*1.57,whitewash?0xf3f0df:bark)
    if(support||paved){
      this.tmp.position.set(x,paved?.153:.037,z)
      this.tmp.rotation.set(0,turn*rnd(),0)
      this.tmp.scale.set(.81,1,.77)
      this.save('mulch',0xe88853)
    }
    if(support){
      for(let i=0;i<3;i++){
        const a=turn*i/3+.4
        this.limb([x+.87*cos(a),.002,z+.87*sin(a)],[x,Math.min(1.96,h*.27),z],.046,0xb28b62)
      }
      const collar=Math.min(1.96,h*.27)
      this.limb([x,collar-.08,z],[x,collar+.06,z],radius*1.43,0x443e36)
    }
    const leaders=5
    const spin=rnd()*turn
    for(let i=0;i<leaders;i++){
      const a=spin+i*2.4
      const k=i/(leaders-1)
      const start=[pivot[0],pivot[1]+k*h*.16,pivot[2]]
      if(i===leaders-1)this.limb(pivot,start,radius*.76,bark)
      const reach=width*(.57-.45*k+.21*rnd())
      const fork=[x+reach*.7*cos(a),h*(.385+k*.26+.086*rnd()),z+reach*.7*sin(a)]
      const bend=[start[0]+reach*.32*cos(a+.41),start[1]+(fork[1]-start[1])*(.37+.37*rnd()),start[2]+reach*.32*sin(a+.41)]
      this.limb(start,bend,radius*(.64+rnd()*.16),bark)
      this.limb(bend,fork,radius*.52,bark)
      for(let j=0;j<4;j++){
        const angle=a+(j-1.5)*.82+rnd()*.35
        const rad=width*(.26+rnd()*.28)
        const end=[fork[0]+rad*cos(angle),fork[1]+h*(.105+rnd()*.16),fork[2]+rad*sin(angle)]
        const limb=[(fork[0]+end[0])*.5+.19*cos(a),(fork[1]+end[1])*.5-.1,(fork[2]+end[2])*.5+.19*sin(a)]
        this.limb(fork,limb,radius*.41,bark)
        this.limb(limb,end,radius*.235,bark)
        if(bare){
          // Spring footage shows a row of newly staked deciduous trees.
          for(let s=0;s<4;s++){
            const az=angle+2.4*s+rnd()*.5
            const base=s%2?end:limb
            const tip=[base[0]+h*.094*cos(az),base[1]+h*(.056+rnd()*.135),base[2]+h*.094*sin(az)]
            const twig=[tip[0]+.4*cos(az+.67),tip[1]+h*.076,tip[2]+.4*sin(az+.67)]
            const side=[tip[0]+.47*cos(az-1),tip[1]+h*.096,tip[2]+.47*sin(az-1)]
            this.limb(base,tip,.016,bark)
            this.limb(tip,twig,.008,bark)
            this.limb(tip,side,.007,bark)
          }
          continue
        }
        const color=new T.Color(rnd()>.72?colors[Math.floor(rnd()*colors.length)]:tint)
        color.multiplyScalar((.64+1.02*k)*(.77+.46*rnd()))
        this.crown(end,width*(.296+rnd()*.17),color,compact?8:6)
      }
    }
  }
  grass(x,z,size,tint,plumes,rise){
    const rnd=this.rnd,m=this.tmp
    m.position.set(x,rise??.04,z);m.scale.set(size*.81,size,size*.81)
    m.rotation.set(0,turn*rnd(),0);this.save(rise==null?'blade':'mondo',tint)
    for(let i=0;i<plumes;i++){
      const h=(.76+.46*rnd())*size,a=rnd()*turn
      const dx=cos(a)*size*.22,dz=sin(a)*size*.22
      const tip=[x+dx,.04+h,z+dz]
      this.limb([x,.04,z],tip,.006,0xc4ae6a)
      this.limb(tip,[tip[0]+.36*dx,tip[1]+.16*size,tip[2]+.36*dz],.013*size,0xf4dfbb,'panicle')
    }
  }
  flowers(x,z,size,tint,dense=false){
    const rnd=this.rnd,m=this.tmp
    this.crown([x,.11,z],size*.89,0x738334,dense?3:7)
    for(let i=0;i<(dense?7:9);i++){
      const angle=i*2.4,r=(.25+.72*rnd())*size
      const w=(dense?.063:.036)+.025*rnd()
      m.position.set(x+cos(angle)*r,.15+(.29+rnd()*.45)*size,z+sin(angle)*r)
      m.rotation.set(rnd()*.68-.34,angle,rnd()*.7-.35)
      m.scale.set(w,.73*w,w)
      this.save('bloom',new T.Color(tint).multiplyScalar(.7+rnd()*.7))
    }
  }
  finish(group,assets){
    for(const [key,items] of Object.entries(this.items)){
      if(!items.length)continue
      const [geo,material,cast]=assets[key]
      const mesh=new T.InstancedMesh(geo,material,items.length)
      mesh.name='绿化 · '+key
      if(['twig','blade','mondo','panicle','bloom'].includes(key))mesh.userData.near=true
      items.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
      mesh.castShadow=cast;mesh.receiveShadow=true
      group.add(mesh)
    }
  }
}
