import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {riverside,bankStops} from '../src/riverView.js'

const draft=process.argv.includes('--draft')
const pts=process.argv.slice(2).filter(s=>/^\d+$/.test(s)).map(Number)
const shots=pts.length?pts:bankStops
const assets=fs.readFileSync('Pujiang.html','utf8').match(/const ASSETS=(\{.*?\});/s)[1]
const js=(await build({stdin:{contents:`
import {createWorld} from './src/world.js'
import {initial} from './src/route.js'
const c=document.createElement('canvas')
window.ready=createWorld(c).then(({draw,renderer})=>{
 window.shot=(d,mode=0)=>{
   const look={west:true,magnify:1,mode:0,intro:0,clean:true,yaw:0,pitch:0}
   if(mode===1)Object.assign(look,{onPath:true})
   draw(initial(d),look,d/5)
   return c.toDataURL('image/jpeg',.95).split(',')[1]
 }
})`,resolveDir:process.cwd()},bundle:true,write:false})).outputFiles[0].text
const br=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']})
const errors=[]
try{
 const width=draft?896:1920
 const p=await br.newPage({viewport:{width,height:width*9/16}})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addScriptTag({content:'const ASSETS='+assets+';'+js})
 await p.evaluate(()=>window.ready)
 const dir=draft?'cache/west':'docs/west'
 fs.mkdirSync(dir,{recursive:true})
 for(const d of shots){
   const jpg=Buffer.from(await p.evaluate(d=>window.shot(d),d),'base64')
   assert(jpg.length>11500)
   fs.writeFileSync(dir+'/'+d+'.jpg',jpg)
   console.log(d,riverside(d).name)
 }
 for(const d of [890,1000,1094,1190,1560,1890,2141]){
   const jpg=Buffer.from(await p.evaluate(d=>window.shot(d,1),d),'base64')
   fs.writeFileSync(dir+'/side'+d+'.jpg',jpg)
 }
 assert.deepEqual(errors,[])
}finally{await br.close()}
