import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {riverside} from '../src/riverView.js'
import pu from '../data/puxi.json' with {type:'json'}
import city from '../data/city.json' with {type:'json'}
import {creekIds} from '../src/bundCreek.js'
import {northIds} from '../src/bundNorth.js'
import {southIds} from '../src/bundSouth.js'
import {sites} from '../src/west.js'
const old=new Set(city.b.map(r=>r[0]))
const custom=new Set([...creekIds,...northIds,...southIds,...sites])
const keys=[...pu.b,...city.b].map(r=>r[0])
assert(!pu.b.some(r=>old.has(r[0])))
console.log('Excluded from generic layer',keys.filter(k=>custom.has(k)).length,'of which new',pu.b.filter(b=>custom.has(b[0])).length)
console.log('Additional map records',pu.b.length,pu.piers.length,'quays',pu.quay.length)
for(let d=1;d<=4669;d++){
  const a=riverside(d-1),b=riverside(d)
  assert(a.eye.distanceTo(b.eye)<4)
  assert(Math.cos(a.yaw-b.yaw)>.999)
  assert(Number.isFinite(a.pitch)&&a.fov>5)
}
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']})
const errors=[]
try{
  for(const [width,height] of [[1580,908],[375,811]]){
    const mobile=width<500
    const p=await browser.newPage({viewport:{width,height},hasTouch:mobile})
    p.setDefaultTimeout(11000)
    p.on('pageerror',e=>errors.push(e.stack))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
    await p.goto(pathToFileURL('Pujiang.html').href)
    await p.waitForSelector('#loading',{state:'hidden',timeout:30000})
    const click=sel=>mobile?p.tap('#'+sel):p.click('#'+sel)
    const check=async (name)=>{
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
      const rects=await p.evaluate(()=>[...document.querySelectorAll('nav button,#location,#rideControls button,#bankPanel button')].filter(el=>el.offsetParent!=null).map(el=>{
        const {x,y,right,bottom}=el.getBoundingClientRect()
        return [el.id,x,y,right,bottom]
      }))
      for(const [i,[id,x,y,r,b]] of rects.entries()){
        assert(x>=0&&y>=0&&r<=width&&b<=height,id+' overflow')
        for(const [other,x2,y2,r2,b2] of rects.slice(i+1)){
          assert(x>=r2||x2>=r||y>=b2||y2>=b,id+' overlaps '+other)
        }
      }
      await p.screenshot({path:'cache/bank-'+width+'-'+name+'.jpg',quality:94})
    }
    await click('bank')
    await p.waitForFunction(()=>parseFloat(document.querySelector('#speed').textContent)>1)
    assert.match(await p.innerText('#bankTitle'),/和平饭店/)
    await check('north')
    await click('bankNext')
    await check('center')
    assert.match(await p.innerText('#bankTitle'),/江海关/)
    await click('pause')
    await click('eyeLevel')
    await p.waitForSelector('#eyeLevel[aria-pressed="true"]')
    await check('path')
    await click('eyeLevel')
    await click('bankZoom')
    await p.waitForFunction(()=>document.querySelector('#bankZoom').textContent==='1.5×')
    await click('bankPrev')
    assert.equal(await p.getAttribute('body','data-phase'),'paused')
    const d=await p.innerText('#distance')
    if(mobile)await click('bank')
    else await p.keyboard.press('b')
    await p.waitForSelector('#bankPanel',{state:'hidden'})
    assert.equal(await p.innerText('#distance'),d)
    await check('back')
    await click('pause')
    await click('bank')
    await p.waitForSelector('#bankPanel')
    await p.evaluate(()=>location.hash='#bund=2190')
    await p.waitForFunction(()=>document.querySelector('#bankTitle').textContent.includes('金融中心'))
    await p.close()
  }
  assert.deepEqual(errors,[])
  console.log('PASS: bank follow camera, jumps, zoom, mobile touch and return to ride')
}finally{await browser.close()}
