import * as T from 'three'
import {textures} from './mesh.js'
import {addWestBank} from './west.js'
import {addBundCreek} from './bundCreek.js'
import {addBundNorth} from './bundNorth.js'
import {addBundSouth} from './bundSouth.js'
import {riverside} from './riverView.js'
import {addCity} from './city.js'
import {addLandmarks} from './landmarks.js'
import {addBike} from './bike.js'
import {addRiverDetails} from './riverDetails.js'
import {addFerries} from './ferries.js'
import {addBoats} from './boats.js'
import {addCafe} from './cafe.js'
import {addRiders} from './riders.js'
import {terrain} from './terrain.js'
import {trail} from './trail.js'
import {grove} from './grove.js'
import {frame,point,curvature,clamp} from './route.js'

export async function createWorld(canvas){
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(65,1,.055,7000)
  scene.add(camera)
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false})
  const compact=matchMedia('(pointer:coarse)').matches
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const resize=()=>{
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,compact?1.3:1.65,Math.sqrt(3400000/(innerWidth*innerHeight))))
    renderer.setSize(innerWidth,innerHeight,false)
    camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?76:65
    camera.updateProjectionMatrix()
  }
  resize();addEventListener('resize',resize)
  const tex=await textures()
  const sun=new T.DirectionalLight(0xfff2df,2.93)
  sun.castShadow=true
  sun.shadow.mapSize.setScalar(compact?1024:2048)
  Object.assign(sun.shadow.camera,{top:39,bottom:-39,left:-39,right:39,near:3,far:410})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.023;sun.shadow.bias=-.00013
  scene.add(sun,sun.target,new T.HemisphereLight(0xfffcff,0xc8c2ba,2.05))
  const water=terrain(scene,tex)
  addLandmarks(scene)
  addWestBank(scene);addBundCreek(scene);addBundNorth(scene);addBundSouth(scene)
  scene.traverse(o=>{if(o.receiveShadow&&o.name.includes(' · '))o.castShadow=true})
  addCity(scene);addFerries(scene);addCafe(scene);addRiverDetails(scene)
  const riders=addRiders(scene),boats=addBoats(scene),plants=grove(scene,tex),road=trail(scene,tex)
  const computer=addBike(camera),bike=camera.getObjectByName('公路车')
  const v=new T.Vector3()
  let prev=-999
  function draw(ride,look,time){
    const d=ride.distance,top=look.mode===2
    const [x,y,z]=point(d,ride.offset),f=frame(d+1.1,3.15)
    const swing=reduced?0:Math.min(ride.speed/5,1)
    const bank=clamp(curvature(d)*ride.speed*ride.speed*.035,-.088,.088)
    camera.position.set(x,y+1.62+.009*Math.sin(9*time)*swing,z)
    let yaw=Math.atan2(-f.dx,-f.dz),pitch=-.046+Math.atan((frame(d+6).y-frame(d).y)/6)
    if(top){
      camera.position.set(x-f.dx*29,look.zoom,z-f.dz*29)
      pitch=-.62
    }else if(look.mode===3){
      const {dx,dz}=frame(d,146)
      const reach=look.zoom*2.25
      camera.position.set(x-dz*reach-dx*32,look.zoom*.76,z+dx*reach-dz*32)
      yaw=Math.atan2(-dz*reach-dx*52,dx*reach-dz*52)
      pitch=-.163
    }else if(look.mode===1){
      camera.position.y+=1.5
      pitch=-.12
    }
    const tall=camera.aspect<1
    const shot=look.shot
    const west=look.west&&!shot&&!look.intro?riverside(d,look.magnify):null
    let fov=shot?shot.fov:look.intro?(tall?76:53):(tall?76:65)
    if(look.intro){
      const cx=-1110+Math.sin(time*.045)*9,cz=-1630
      camera.position.set(cx,67,cz)
      yaw=Math.atan2(cx+210,cz+(tall?1230:1430))
      pitch=tall?-.02:.127
    }
    if(shot){
      const axis=frame(d,shot.span??3)
      yaw=Math.atan2(axis.dx,axis.dz)+T.MathUtils.degToRad(shot.yaw)
      pitch=T.MathUtils.degToRad(shot.pitch)
      camera.position.set(x,y+shot.eye,z)
    }
    if(!west&&!shot&&!look.intro&&look.mode<2)fov/=look.magnify||1
    if(west){
      camera.position.copy(west.eye)
      yaw=west.yaw;pitch=west.pitch
      fov=west.fov*(tall?Math.min(1.86,1/camera.aspect):1)
      if(look.onPath){
        camera.position.set(x,y+1.62,z)
        yaw=Math.atan2(x-west.target.x,z-west.target.z)
        pitch=Math.atan2(west.target.y-y-1.62,Math.hypot(x-west.target.x,z-west.target.z))
        fov=(tall?61:39)/(look.magnify||1)
      }
    }
    const near=((west&&!look.onPath)||look.intro||look.mode>=2)?1.6:shot?.32:.14
    if(camera.fov!==fov||near!==camera.near){camera.fov=fov;camera.near=near;camera.updateProjectionMatrix()}
    camera.rotation.set(clamp(pitch+look.pitch,-1.5,1.51),yaw+look.yaw,west?0:shot?T.MathUtils.degToRad(shot.roll||0):look.mode>=2?0:-bank*swing-.016*ride.steer,'YXZ')
    bike.visible=!west&&!shot&&look.mode===0&&!look.clean&&Math.abs(look.yaw)<.45&&Math.abs(look.pitch)<.25&&look.intro<.15
    if(bike.visible)computer({speed:ride.speed,distance:d,steer:ride.steer+bank*2,time})
    if((shot?prev!==d:Math.abs(prev-d)>5)){
      v.fromArray(point(d+14))
      sun.target.position.copy(v);sun.position.set(137,165,62).add(v)
      plants(d);road(d);prev=d
    }
    riders(time,shot?-1000:d,ride.offset);boats(time);water(time)
    renderer.render(scene,camera)
  }
  return {draw,renderer}
}
