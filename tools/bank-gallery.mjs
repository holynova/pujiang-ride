import {bankStops,riverside} from '../src/riverView.js'
import fs from 'node:fs'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const pkg=JSON.parse(fs.readFileSync('package.json','utf8'))
const version='v'+pkg.version
const favicon='data:image/svg+xml;base64,'+fs.readFileSync('assets/favicon.svg').toString('base64')
const special={2190:'外滩金融中心 · 双子塔',2460:'外滩金融中心 · 南侧',3730:'南外滩 · 老码头北侧',4070:'南外滩 · 老码头南侧'}
const cards=bankStops.map(d=>{
 const name=special[d]||riverside(d).name
 const link='Pujiang.html#bund='+d
 const photo='docs/west/'+d+'.jpg'
 return `<article id="d${d}">
 <a class="photo" href="${link}"><img alt="${name}" width="1920" height="1080" src="${photo}"><span>从这里看江 ↗</span></a>
 <div><a href="${link}"><b>${(d/1000).toFixed(3)} km</b>${name}</a><a class="full" href="${photo}">原图</a></div>
 </article>`
})
fs.writeFileSync('Bund.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>隔江看外滩 · 浦江骑行</title>
<meta name="description" content="浦江骑行沿黄浦江东岸向南的 18 处隔江外滩观景点图集，点击任意机位直接进入 3D 场景。">
<link rel="icon" type="image/svg+xml" href="${favicon}">
<style>
*{box-sizing:border-box}body{margin:auto;padding:42px 4vw;max-width:1800px;background:#101e24;color:#f6f8f6;font:16px/1.55 "Microsoft YaHei",sans-serif}
a{text-decoration:none;color:inherit}header,article div,footer{display:flex;align-items:center;justify-content:space-between;gap:10px}
header{flex-wrap:wrap}
h1{margin:0;font-size:clamp(30px,4vw,56px);letter-spacing:.04em}small,footer,.full,p{color:#acc3c9;font-size:14px}
small,b{font:bold 14px/1.5 Consolas,monospace;color:#daff5a;white-space:nowrap}b{margin-right:14px}
nav{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
nav a{padding:12px 20px;background:#daff5a;color:#122327;font-weight:bold;border-radius:24px;font-size:15px;white-space:nowrap}
nav a.ghost{background:#183038;color:#eaf2f3;border:1px solid #ffffff30;font-weight:600}
nav a.ghost:hover{border-color:#daff5a;color:#daff5a}
main{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin:28px auto 34px}img{width:100%;height:auto;display:block}
.photo{display:block;position:relative;isolation:isolate}.photo span{position:absolute;bottom:12px;right:12px;color:white;border-radius:22px;background:#11272dd9;padding:8px 15px;font-size:13px}
.photo:is(:hover,:focus-visible) span{color:#13282c;background:#daff5a}article div{padding:14px 0;border-bottom:1px solid #34474c}
article div a:hover,footer a:hover{color:#daff5a}.full{white-space:nowrap}
@media(max-width:920px){main{grid-template-columns:1fr}body{padding-top:20px}footer{flex-wrap:wrap}}
@media(max-width:510px){article div{font-size:14px}b{margin-right:8px;font-size:12px}p,.full{font-size:12px}nav a{padding:9px 12px;font-size:13px}small{font-size:12px}}
.proof{padding:16px;background:#112127}.proof main{gap:16px;margin:0}.proof :is(header,p,footer,span,.full){display:none}.proof article div{border:0;font-size:20px;padding:12px 6px 4px}.proof b{font-size:18px}
</style>
<header><div><small>浦江骑行　/　陆家嘴 → 塘桥　·　${version}</small><h1>隔江看外滩</h1></div><nav><a class="ghost" href="https://github.com/holynova/pujiang-ride" target="_blank" rel="noopener">GitHub ↗</a><a href="Pujiang.html">开始骑行 ↗</a></nav></header>
<p>沿东岸向南的 18 个观景点　·　点画面进入游戏，按空格巡航。选「车上看」切换到骑行道，按 B 回到车道正前方。</p>
<main>${cards.join('\n')}</main>
<footer><span>游戏实时渲染　/　里程从陆家嘴起点算起　·　${version}</span><span><a href="https://github.com/holynova/pujiang-ride" target="_blank" rel="noopener">GitHub</a>　·　© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>　·　<a href="https://doi.org/10.5281/zenodo.18595960">CBMF</a></span></footer></html>`)
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']})
try{
 const p=await browser.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL('Bund.html').href)
 assert.equal(await p.locator('.photo').count(),18)
 assert(await p.evaluate(()=>Array.from(document.images).every(i=>i.naturalWidth===1920&&i.naturalHeight===1080)))
 for(const width of [320,390,920,960,1600]){
   await p.setViewportSize({width,height:1100})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
 }
 await p.evaluate(()=>{
   document.body.className='proof'
   document.querySelectorAll('article').forEach(e=>{if(!['d112','d910','d1094','d2190'].includes(e.id))e.remove()})
 })
 await p.locator('body').screenshot({path:'docs/bund.jpg',quality:95})
 await p.click('#d1094 .photo')
 await p.waitForSelector('#bankPanel',{timeout:30000})
 assert.match(await p.innerText('#bankTitle'),/江海关/)
 assert.deepEqual(errors,[])
 console.log('PASS: 18 river views, 5 widths, game opens at customs house')
}finally{await browser.close()}
