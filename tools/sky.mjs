import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { FloatType } from 'three'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const buf=fs.readFileSync('../shanghai-museum-east/skies/kloofendal_38d_partly_cloudy_puresky.hdr')
const {width,height,data}=new HDRLoader().setDataType(FloatType).parse(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length))
const output=Buffer.alloc(3*width*height)
let peak=0
for(let i=0;i<width*height;i++){
  if(data[i*4]>data[peak*4]) peak=i
  for(let j=0;j<3;j++){
    const x=data[i*4+j]*1.3
    output[3*i+j]=Math.min(255,Math.round(255*((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14))**(1/2.2)))
  }
}
console.log(width,height,peak%width, Math.floor(peak/width), data.slice(peak*4,peak*4+4))
execFileSync('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size',width+'x'+height,'-i','pipe:0','-q:v','2','assets/sky.jpg'],{input:output})

