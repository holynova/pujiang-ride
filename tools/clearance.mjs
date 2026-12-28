import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

// Runs in Chromium against the actual scene, including tiles culled outside the current view.
async function clearance(T,createWorld,route){
  const {renderer,draw}=await createWorld(document.createElement('canvas'))
  let scene
  renderer.render=s=>{scene=s}
  draw(route.initial(),{mode:0,intro:0,pitch:0,yaw:0},0)
  scene.updateMatrixWorld(true)
  const {point,total}=route
  const offsets=[-1.11,-1,-.67,0,.67,1,1.11]
  const stride=.5
  const step=Math.ceil(total/stride)
  const grid=new Map(),cell=n=>Math.floor(n/4),key=(i,j)=>i*50000+j
  let probes=0,triangles=0,meshes=0
  for(const o of offsets){
    for(let i=0;i<=step;i++){
      const d=Math.min(total,i*stride)
      const p=new T.Vector3(...point(d,o))
      const next=new T.Vector3(...point(Math.min(total,d+stride),o))
      const dir=next.clone().sub(p),length=dir.length()
      const k=key(cell(p.x),cell(p.z))
      if(!grid.has(k))grid.set(k,[])
      grid.get(k).push({p,dir:dir.normalize(),length,d,o})
      probes++
    }
  }
  const contacts=new Map()
  const abc=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
  const ray=new T.Ray(),up=new T.Vector3(0,1,0),hit=new T.Vector3()
  const pixels=new Map()
  function visibleAt(mesh,face){
    const {map,alphaTest}=mesh.material
    if(!alphaTest||!map)return true
    if(!pixels.has(map)){
      const c=document.createElement('canvas')
      c.width=map.image.width;c.height=map.image.height
      const ctx=c.getContext('2d')
      ctx.drawImage(map.image,0,0)
      pixels.set(map,ctx.getImageData(0,0,c.width,c.height))
    }
    const g=mesh.geometry
    const uv=[0,1,2].map(k=>new T.Vector2().fromBufferAttribute(g.attributes.uv,g.index?g.index.getX(face+k):face+k))
    const st=T.Triangle.getInterpolation(hit,...abc,...uv,new T.Vector2())
    if(!st)return false
    map.transformUv(st)
    const {data,width,height}=pixels.get(map)
    const u=Math.min(width-1,Math.floor(st.x*width)),v=Math.min(height-1,Math.floor(st.y*height))
    return data[4*(u+v*width)+3]>=alphaTest*255
  }
  const heights=[.31,.8,1.2,1.62,1.95,2.24]
  function intersects(sample,mesh,face){
    ray.origin.copy(sample.p)
    ray.origin.y+=.3
    ray.direction.copy(up)
    if(ray.intersectTriangle(...abc,false,hit)&&hit.y<=sample.p.y+2.25&&visibleAt(mesh,face))return true
    ray.direction.copy(sample.dir)
    for(const h of heights){
      ray.origin.y=sample.p.y+h
      if(ray.intersectTriangle(...abc,false,hit)&&hit.distanceTo(ray.origin)<=sample.length&&visibleAt(mesh,face))return true
    }
    return false
  }
  function probeTriangle(mesh,instance,face){
    const [a,b,c]=abc
    const ymax=Math.max(a.y,b.y,c.y),ymin=Math.min(a.y,b.y,c.y)
    if(ymax<.43||ymin>9)return
    const xmin=Math.min(a.x,b.x,c.x),xmax=Math.max(a.x,b.x,c.x)
    const zmin=Math.min(a.z,b.z,c.z),zmax=Math.max(a.z,b.z,c.z)
    for(let i=cell(xmin-.95);i<=cell(xmax+.95);i++)for(let j=cell(zmin-.95);j<=cell(zmax+.95);j++){
      const group=grid.get(key(i,j))
      if(!group)continue
      for(const s of group){
        const {x,y,z}=s.p
        if(y+.24>ymax||y+2.31<ymin||x+s.length<xmin||x-s.length>xmax||z+s.length<zmin||z-s.length>zmax)continue
        if(!intersects(s,mesh,face))continue
        const code=mesh.id+':'+instance
        if(!contacts.has(code))contacts.set(code,{
          object:mesh.name||mesh.parent.name||mesh.geometry.type,alphaCutout:mesh.material.alphaTest>0,
          id:mesh.id,instance,start:s.d,end:s.d,at:hit.toArray().map(v=>+v.toFixed(2)),offsets:[]
        })
        const r=contacts.get(code)
        r.start=Math.min(r.start,s.d)
        r.end=Math.max(r.end,s.d)
        if(!r.offsets.includes(s.o))r.offsets.push(s.o)
      }
    }
  }
  const mat=new T.Matrix4()
  scene.traverse(mesh=>{
    if(!mesh.isMesh)return
    for(let parent=mesh;parent;parent=parent.parent)if(parent.isCamera||parent.name==='东岸骑手')return
    meshes++
    const g=mesh.geometry,pos=g.getAttribute('position'),idx=g.index
    const count=idx?idx.count:pos.count
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      if(mesh.isInstancedMesh){
        mesh.getMatrixAt(i,mat)
        mat.premultiply(mesh.matrixWorld)
      }else mat.copy(mesh.matrixWorld)
      for(let t=0;t<count;t+=3){
        for(let v=0;v<3;v++)abc[v].fromBufferAttribute(pos,idx?idx.getX(t+v):t+v).applyMatrix4(mat)
        triangles++
        probeTriangle(mesh,i,t)
      }
    }
  })
  return {offsets,stride,probes,meshes,triangles,contacts:[...contacts.values()].sort((a,b)=>a.start-b.start)}
}

const html=readFileSync('Pujiang.html','utf8')
const data=html.match(/const ASSETS=(\{.*?\});/s)
assert.ok(data,'Run npm.cmd run build first')
const source=`
  import * as T from 'three'
  import {createWorld} from './src/world.js'
  import * as route from './src/route.js'
  window.scan=(${clearance.toString()})(T,createWorld,route)
`
const bundle=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,platform:'browser',target:'es2022'})
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']})
try{
  const p=await browser.newPage()
  p.on('pageerror',e=>console.error(e))
  await p.addScriptTag({content:'const ASSETS='+data[1]+';'+bundle.outputFiles[0].text})
  const result=await p.evaluate(()=>window.scan)
  assert.ok(result.triangles>1000&&result.probes>50000)
  mkdirSync('cache',{recursive:true})
  writeFileSync('cache/clearance.json',JSON.stringify(result,null,2))
  const {contacts,...stats}=result
  const solid=contacts.filter(c=>!c.alphaCutout)
  console.log(stats,'solid meshes intersecting:',solid.length,'alpha cutouts for visual review:',contacts.length-solid.length)
  console.table(solid.slice(0,25))
  if(solid.length)process.exitCode=1
}finally{await browser.close()}
