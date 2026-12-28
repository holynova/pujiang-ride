import {chromium} from 'playwright-core'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {statSync} from 'node:fs'
import assert from 'node:assert/strict'
import {angles} from './angles.mjs'
const shots=angles.toSorted((a,b)=>a.d-b.d)
const br=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-gpu','--use-angle=d3d11']})
const errors=[]
try{
 const page=await br.newPage({viewport:{width:1560,height:940}})
 const watch=p=>{
   p.on('pageerror',err=>errors.push(err.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))})
 }
 watch(page)
 await page.goto(pathToFileURL('Compare.html').href+'#17')
 await page.locator('#b').evaluate(img=>img.decode())
 await page.screenshot({path:'docs/comparison-preview.jpg',quality:94,fullPage:true})
 const [play]=await Promise.all([page.waitForEvent('popup'),page.click('#ride')])
 watch(play)
 await play.waitForSelector('body[data-phase="paused"]',{state:'attached',timeout:20000})
 await play.waitForSelector('#loading',{state:'hidden'})
 assert.match(await play.textContent('#distance'),/^4.30/)
 await play.keyboard.press('h')
 await play.waitForTimeout(320)
 await play.screenshot({path:'cache/replay.jpg'})
 await play.keyboard.press('h')
 await play.keyboard.press('w')
 await play.waitForSelector('body[data-phase="riding"]',{state:'attached',timeout:5000})
 assert(!play.url().includes('shot='))
 await page.bringToFront()
 for(const [i,s] of shots.entries()){
   await page.locator('#track button').nth(i).click()
   const info=await page.evaluate(async()=>{
     const q=id=>document.querySelector('#'+id)
     await Promise.all([q('a').decode(),q('b').decode()])
     return {file:q('jpg').href,orig:q('source').href,game:q('ride').href,real:q('a').naturalWidth,cg:q('b').naturalWidth}
   })
   assert(info.real>1100&&info.cg===1920)
   assert(statSync(fileURLToPath(info.file)).size>120000)
   assert(info.orig.endsWith('&t='+s.sec+'s'))
   assert(info.game.endsWith('#shot='+s.sec))
   await play.evaluate(h=>{location.hash=h},'shot='+s.sec)
   await play.waitForFunction(k=>document.body.dataset.phase==='paused'&&document.querySelector('#distance').textContent.startsWith(k),(s.d/1000).toFixed(2),{timeout:8000})
 }
 await play.close()
 await page.click('#next')
 assert(page.url().endsWith('#01'))
 await page.click('#prev')
 assert(page.url().endsWith('#20'))
 await page.click('#wipe')
 await page.locator('#slider').press('ArrowRight')
 assert.equal(await page.locator('#stage').evaluate(el=>el.style.getPropertyValue('--cut')),'51%')
 await page.selectOption('#select','7')
 await page.screenshot({path:'cache/compare-wipe.jpg',quality:90,fullPage:true})
 await page.click('#both')
 for(const w of [375,430,740,820,1055,1280]){
   await page.setViewportSize({width:w,height:860})
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
   assert(overflow<=0,w+' overflow '+overflow)
   if(w===375)await page.screenshot({path:'cache/atlas-mobile.jpg',quality:92,fullPage:true})
 }
 assert.deepEqual(errors,[])
 console.log('PASS',shots.length,'pairs + game bookmarks, local links, gallery controls, six viewport widths, resume cycling')
}finally{console.log(errors);await br.close()}
