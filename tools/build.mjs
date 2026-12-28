import fs from 'node:fs'
import {build} from 'esbuild'
const read=p=>fs.readFileSync(p,'utf8').replace(/^\ufeff/,'')
const pkg=JSON.parse(read('package.json'))
const version='v'+pkg.version
const favicon='data:image/svg+xml;base64,'+fs.readFileSync('assets/favicon.svg').toString('base64')
const sources={sky:'sky.jpg',asphalt:'asphalt_02.jpg',grass:'leafy_grass.jpg',stone:'concrete_wall_004.jpg',plaster:'grey_plaster.jpg',forest:'forest.webp'}
const assets={}
for(const [k,p] of Object.entries(sources))assets[k]='data:image/'+(p.endsWith('jpg')?'jpeg':'webp')+';base64,'+fs.readFileSync('assets/'+p).toString('base64')
const bundle=await build({entryPoints:['src/game.js'],bundle:true,write:false,platform:'browser',target:'es2022',minify:true,legalComments:'inline'})
const script=bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const html=read('src/index.html')
  .replaceAll('/*version*/',version)
  .replace('/*favicon*/',()=>favicon)
  .replace('/*style*/',()=>read('src/ui.css'))
  .replace('<!--game-->',()=>'<script>/* '+read('node_modules/three/LICENSE')+' */\nconst ASSETS='+JSON.stringify(assets)+';'+script+'</script>')
fs.writeFileSync('Pujiang.html',html)
console.log('Pujiang.html',Buffer.byteLength(html),'bytes',version)

