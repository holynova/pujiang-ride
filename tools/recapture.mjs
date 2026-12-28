import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import fs from 'node:fs'
import {angles} from './angles.mjs'
import {frame,point} from '../src/route.js'
import assert from 'node:assert/strict'

const args=process.argv.slice(2),quick=args.includes('--draft'),selected=args.map(Number).filter(Number.isFinite)
const assets=fs.readFileSync('Pujiang.html','utf8').match(/const ASSETS=(\{.*?\});/s)[1]
const js=(await build({stdin:{contents:`
import {createWorld} from './src/world.js'
import {initial} from './src/route.js'
const canvas=document.createElement('canvas')
window.ready=createWorld(canvas).then(({draw})=>{
  window.photo=shot=>{
    draw({...initial(shot.d),offset:shot.offset},{shot,mode:0,zoom:65,intro:0,yaw:0,pitch:0,clean:true},shot.sec)
    return canvas.toDataURL('image/jpeg',.966).split(',')[1]
  }
})`,resolveDir:process.cwd()},bundle:true,write:false})).outputFiles[0].text
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']})
const errors=[]
try{
 const width=quick?800:1920
 const p=await browser.newPage({viewport:{width,height:width*9/16}})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addScriptTag({content:'const ASSETS='+assets+';'+js})
 await p.evaluate(()=>window.ready)
 fs.mkdirSync('cache/game',{recursive:true})
 for(const shot of angles){
   if(selected.length&&!selected.includes(shot.sec))continue
   const jpg=Buffer.from(await p.evaluate(s=>window.photo(s),shot),'base64')
   assert(jpg.length>6500)
   fs.writeFileSync('cache/game/'+shot.sec+'.jpg',jpg)
   console.log(shot.sec,shot.d,jpg.length)
 }
 assert.deepEqual(errors,[])
 if(!selected.length&&!quick){
   const poses=angles.map(s=>{
     const {dx,dz}=frame(s.d,3)
     const azimuth=((360-Math.atan2(dx,dz)*180/Math.PI-s.yaw)%360+360)%360
     return {...s,azimuth:Number(azimuth.toFixed(2)),xyz:point(s.d,s.offset,s.eye).map(n=>Number(n.toFixed(3)))}
   })
   fs.writeFileSync('docs/comparison/cameras.json',JSON.stringify(poses,null,2))
 }
}finally{await browser.close()}
