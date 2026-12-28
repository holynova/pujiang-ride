import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const errors=[]
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']})
const out=process.env.SHOTS||'docs'
fs.mkdirSync(out,{recursive:true})
async function page(width,height,touch=false){
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,acceptDownloads:true})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.on('pageerror',e=>errors.push(e.stack))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  await p.goto(pathToFileURL(resolve('Pujiang.html')).href)
  await p.waitForSelector('#loading',{state:'hidden',timeout:30000})
  console.log(width,await p.evaluate(()=>{const gl=document.querySelector('canvas').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}))
  return p
}
const snap=async (p,n)=>{
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(null)))))
  await p.screenshot({path:out+'/'+n+'.jpg',quality:94,timeout:30000})
}
async function check(){
  if(!process.env.MOBILE){
  const p=await page(1600,960)
  const key=k=>p.keyboard.press(k),get=s=>p.locator('#'+s).textContent(),click=s=>p.locator('#'+s).click()
  const at=async i=>{
    await key('m')
    await p.locator('#list button').nth(i).click()
    await p.waitForFunction(n=>Number(document.querySelector('#kmMark').textContent)===n,i+1)
  }
  await snap(p,'opening')
  await click('start')
  await p.keyboard.down('w')
  await p.waitForFunction(()=>parseFloat(document.querySelector('#speed').textContent)>5)
  await p.keyboard.down('d');await p.waitForTimeout(350);await p.keyboard.up('d')
  await p.keyboard.up('w');await key('Space')
  const speed=await get('speed')
  await p.waitForTimeout(280)
  assert.equal(await get('speed'),speed)
  await key('Space')
  await p.keyboard.down('s')
  await p.waitForFunction(()=>parseFloat(document.querySelector('#speed').textContent)===0)
  await p.keyboard.up('s')
  await click('cruise')
  await p.waitForFunction(()=>parseFloat(document.querySelector('#speed').textContent)>9)
  await snap(p,'ride')
  await click('location');await snap(p,'route')
  assert.equal(await p.locator('#list a[href^="https://www.youtube.com/watch"]').count(),10)
  await key('Escape')
  await key('c')
  for(const [i,n] of [[1,'museum'],[2,'cafes'],[3,'ramp'],[4,'park'],[5,'yangjia'],[6,'laobaidu'],[7,'modern'],[8,'moon'],[9,'tangqiao']]){
    await at(i)
    await key('a')
    await snap(p,n)
  }
  await key('v');await key('v');await key('h')
  await snap(p,'overlook')
  await key('h')
  const file=p.waitForEvent('download')
  await key('p')
  const photo=await file
  assert.match(photo.suggestedFilename(),/塘桥.*jpg/)
  assert.ok(fs.statSync(await photo.path()).size>30000)
  await key('v');await snap(p,'waterfront');await key('v')
  await p.mouse.move(870,460);await p.mouse.down();await p.mouse.move(610,475);await p.mouse.up()
  await p.mouse.dblclick(860,460)
  await click('help');await snap(p,'guide');await click('close')
  await key('c')
  await p.waitForSelector('#end',{state:'visible',timeout:70000})
  await snap(p,'finish')
  console.log('arrival',await get('score'))
  await click('again')
  assert.match(await get('distance'),/^0.00/)
  await click('help');await click('home')
  assert.equal(await p.getAttribute('body','data-phase'),'ready')
  await p.close()
  }
  for(const width of [375,430]){
    const q=await page(width,width===375?812:932,true)
    await snap(q,'mobile'+width)
    await q.tap('#auto')
    await q.waitForFunction(()=>parseFloat(document.querySelector('#speed').textContent)>2)
    await q.tap('#camera')
    await q.tap('#camera')
    await q.tap('#camera')
    await q.tap('#camera')
    await q.tap('[data-key=KeyS]')
    assert.equal(await q.getAttribute('#cruise','aria-pressed'),'false')
    await snap(q,'touch'+width)
    await q.tap('#route')
    assert.ok(await q.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth))
    await q.locator('#list button').nth(8).tap()
    assert.equal(await q.textContent('#place'),'张家浜')
    await q.close()
  }
  assert.deepEqual(errors,[])
  console.log(process.env.MOBILE?'PASS: touch':'PASS: offline Chrome manual ride, cruise, viewpoints, photo, finish, restart and touch')
}
try{await check()}finally{console.log(errors);await browser.close()}
