import course from '../data/course.json' with { type: 'json' }

export const clamp = (x,a,b)=>Math.max(a,Math.min(x,b))
const path=course.route
const stations=[0]
for(let i=1;i<path.length;i++){
  stations.push(stations[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]))
}
export const total=stations.at(-1)
export const stops=[
  [0,'陆家嘴','东方明珠'],[818,'浦东美术馆','外滩建筑群'],[1300,'滨江大道','滨江露台'],
  [1998,'东昌路','东昌栈桥'],[2510,'东昌滨江绿地','沿江林荫'],[3170,'杨家渡','轮渡码头'],
  [3580,'老白渡','滨江绿廊'],[4040,'艺仓美术馆','老码头'],[4257,'张家浜','月亮桥'],[4520,'塘桥','塘桥渡口']
]
export function position(d){
  let l=0,h=path.length-1
  while(h-l>1){
    const k=(l+h)>>1
    if(d<stations[k])h=k
    else l=k
  }
  const a=path[l],b=path[h],u=(d-stations[l])/(stations[h]-stations[l])
  return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]
}
const ramp=(d,a,b)=>clamp((d-a)/(b-a),0,1)
export function elevation(d){
  const east=Math.min(ramp(d,2020,2120),ramp(d,2491,2420))
  const moon=Math.sin(Math.PI*ramp(d,4274,4315))**2
  const small=Math.min(ramp(d,1545,1588),ramp(d,1713,1669))
  return .13+east*(5.06+.56*Math.sin(Math.PI*ramp(d,2120,2420)))+.27*moon+1.85*small
}
export function frame(d,span=1.65){
  const [x,z]=position(d),[a,b]=position(d-span),[c,e]=position(d+span)
  const len=Math.hypot(c-a,e-b)
  return {x,z,y:elevation(d),dx:(c-a)/len,dz:(e-b)/len}
}
export function point(d,offset=0,up=0){
  const {x,z,y,dx,dz}=frame(d)
  return [x-offset*dz,y+up,z+offset*dx]
}
export function curvature(d,k=4){
  const a=frame(d-k,2),b=frame(d+k,2)
  return Math.atan2(a.dx*b.dz-a.dz*b.dx, a.dx*b.dx+a.dz*b.dz)/(2*k)
}

export function initial(distance=0){
  return {distance,speed:0,phase:'ready',offset:.67,steer:0,seconds:0,cruise:false,skipped:distance>0}
}
export function step(ride,input,dt){
  if(ride.phase!=='riding')return
  const d=ride.distance,v=ride.speed
  const slope=(elevation(d+2)-elevation(d-2))*.25
  const curve=Math.max(Math.abs(curvature(d)),Math.abs(curvature(d+v)),Math.abs(curvature(d+v*1.8)))
  const limit=Math.min(10.8,Math.sqrt(2.9/(.0001+curve)))
  const accel=ride.cruise?clamp((Math.min(5.65,limit)-v)*1.75,-3.8,1.32)
    :input.brake?-4.5: (input.pedal?1.52:0)-.062-.012*v*v-slope*9.81
  ride.speed=clamp(v+(v>limit?Math.min(-2.9,accel):accel)*dt,0,10.8)
  ride.steer+=(input.steer-ride.steer)*(1-Math.exp(-dt*7.5))
  ride.offset=clamp(ride.offset+ride.steer*Math.min(ride.speed*.42,1.7)*dt,-1.11,1.11)
  ride.distance=Math.min(total,d+(v+ride.speed)*dt/2)
  if(v>0||ride.speed>0)ride.seconds+=dt
  if(ride.distance===total){
    ride.speed=0
    ride.phase='finished'
  }
}

