import * as T from 'three'
const cube=new T.BoxGeometry(1,1,1), pipe=new T.CylinderGeometry(1,1,1,10),circle=new T.CylinderGeometry(1,1,1,20)
const yAxis=new T.Vector3(0,1,0),xAxis=new T.Vector3(1,0,0)
export const lambert=(color,map=null)=>new T.MeshLambertMaterial({color,map,side:T.DoubleSide})
export function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export function art(w,h,draw){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c)
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  return t
}
export async function textures(){
  const loader=new T.TextureLoader()
  const tex={}
  await Promise.all(Object.entries(ASSETS).map(async ([name,url])=>{
    const t=await loader.loadAsync(url)
    t.colorSpace=T.SRGBColorSpace
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.anisotropy=8
    tex[name]=t
  }))
  return tex
}
export class Props {
  batches=new Map()
  temp=new T.Object3D()
  add(g,color){
    if(!this.batches.has(g))this.batches.set(g,[])
    this.temp.updateMatrix()
    this.batches.get(g).push([this.temp.matrix.clone(),new T.Color(color)])
  }
  box([x,y,z],w,h,l,color,angle=0){
    const m=this.temp
    m.position.set(x,y,z);m.rotation.set(0,angle,0);m.scale.set(w,h,l)
    this.add(cube,color)
  }
  beam(a,b,r,color,height=0){
    const m=this.temp
    const vec=new T.Vector3().fromArray(b).sub(m.position.fromArray(a)),length=vec.length()
    m.position.addScaledVector(vec,.5)
    m.quaternion.setFromUnitVectors(height?xAxis:yAxis,vec.normalize())
    if(height)m.scale.set(length,height,r)
    else m.scale.set(r,length,r)
    this.add(height?cube:pipe,color)
  }
  dot([x,y,z],r,color){
    const m=this.temp
    m.position.set(x,y,z)
    m.rotation.set(0,0,0)
    m.scale.set(r,.005,r)
    this.add(circle,color)
  }
  finish(group,cast=true){
    const mat=new T.MeshLambertMaterial()
    this.batches.forEach((items,g)=>{
      const mesh=new T.InstancedMesh(g,mat,items.length)
      items.forEach(([a,c],i)=>{mesh.setMatrixAt(i,a);mesh.setColorAt(i,c)})
      mesh.castShadow=cast&&g!==circle;mesh.receiveShadow=true
      group.add(mesh)
    })
  }
}

export class Surface {
  pos=[];uv=[];idx=[]
  pair(a,b,u,v,w){
    this.pos.push(...a,...b);this.uv.push(u,v,w,v)
  }
  strip(pairs){
    const start=this.pos.length/3
    for(const [a,b,u,v,w] of pairs)this.pair(a,b,u,v,w)
    for(let i=start;i<this.pos.length/3-2;i+=2)this.idx.push(i,i+1,i+2,i+1,i+3,i+2)
  }
  finish(group,mat,cast=false){
    if(!this.idx.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setIndex(this.idx);g.computeVertexNormals()
    const mesh=new T.Mesh(g,mat)
    mesh.receiveShadow=true;mesh.castShadow=cast;group.add(mesh)
    return mesh
  }
}
export function ribbon(surface,line,y,width,tile){
  let d=0
  const data=line.map(([x,z],i)=>{
    const [a,b]=line[Math.max(i-1,0)],[c,e]=line[Math.min(i+1,line.length-1)]
    const k=width/2/(Math.hypot(c-a,e-b)||1)
    if(i)d+=Math.hypot(x-a,z-b)
    return [[x+(e-b)*k,y,z-(c-a)*k],[x-(e-b)*k,y,z+(c-a)*k],0,d/tile,width/tile]
  })
  surface.strip(data)
}

