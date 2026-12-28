import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'

const dist='dist'
const origin='https://pujiang-ride.xiaosang.cc'
const umami='<script defer src="https://cloud.umami.is/script.js" data-website-id="e01c9f78-4607-4e60-b01c-77c8190b12b4" data-domains="pujiang-ride.xiaosang.cc"></script>'

fs.rmSync(dist,{recursive:true,force:true})
fs.mkdirSync(path.join(dist,'docs','west'),{recursive:true})

const gameMeta=`<link rel="canonical" href="${origin}/">
<meta property="og:type" content="website">
<meta property="og:title" content="浦江骑行 · 陆家嘴至塘桥">
<meta property="og:description" content="基于 Three.js 与上海 GIS 数据的黄浦江东岸滨江 3D 骑行体验，4.67 公里陆家嘴至塘桥，支持望江视角与 18 处外滩机位。">
<meta property="og:url" content="${origin}/">
<meta property="og:image" content="${origin}/docs/opening.jpg">
${umami}`

const bundMeta=`<link rel="canonical" href="${origin}/Bund.html">
<meta property="og:type" content="website">
<meta property="og:title" content="隔江看外滩 · 浦江骑行">
<meta property="og:description" content="沿黄浦江东岸向南的 18 处隔江外滩观景点图集，点击画面直接进入 3D 对应机位。">
<meta property="og:url" content="${origin}/Bund.html">
<meta property="og:image" content="${origin}/docs/bund.jpg">
${umami}`

const gameHtml=fs.readFileSync('Pujiang.html','utf8').replace('</head>',gameMeta+'\n</head>')
fs.writeFileSync(path.join(dist,'index.html'),gameHtml)
fs.writeFileSync(path.join(dist,'Pujiang.html'),gameHtml)

const bundHtml=fs.readFileSync('Bund.html','utf8').replace('<style>',bundMeta+'\n<style>')
fs.writeFileSync(path.join(dist,'Bund.html'),bundHtml)

fs.copyFileSync('assets/favicon.svg',path.join(dist,'favicon.svg'))
for(const img of ['opening.jpg','bund.jpg']){
  fs.copyFileSync(path.join('docs',img),path.join(dist,'docs',img))
}
for(const file of fs.readdirSync('docs/west')){
  if(!file.endsWith('.jpg'))continue
  fs.copyFileSync(path.join('docs','west',file),path.join(dist,'docs','west',file))
}

let totalBytes=0,fileCount=0
function verify(dir){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
    const full=path.join(dir,entry.name)
    if(entry.isDirectory())verify(full)
    else{
      const size=fs.statSync(full).size
      assert(size>0&&size<25*1024*1024,'Cloudflare 25 MiB limit exceeded: '+full)
      totalBytes+=size;fileCount++
    }
  }
}
verify(dist)
console.log('Staged dist/',fileCount,'files,',Math.round(totalBytes/1024/1024*100)/100,'MB')
