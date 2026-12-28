import test from 'node:test'
import assert from 'node:assert/strict'
import {frame,total,step,initial,elevation,stops} from '../src/route.js'
import course from '../data/course.json' with {type:'json'}
const none={pedal:false,brake:false,steer:0}
test('Mapped endpoints and continuous path to Tangqiao',()=>{
  assert.equal(course.ways.length,15)
  assert.deepEqual(course.route[0],course.raw[0])
  assert.deepEqual(course.route.at(-1),course.raw.at(-1))
  assert.ok(total>4665&&total<4675)
  for(let d=0;d<total;d+=.25){
    const a=frame(d),b=frame(d+.25)
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<=.251)
    assert.ok(Math.abs(a.y-b.y)<.019)
    assert.ok(Number.isFinite(a.dx+a.dz))
  }
  assert.ok(elevation(2026)<elevation(2090)&&elevation(2090)<elevation(2150))
  assert.ok(elevation(4295)>elevation(4250))
})
test('manual start, steer, coast, stop and pause',()=>{
  const s=initial()
  s.phase='riding'
  for(let i=0;i<360;i++)step(s,{pedal:true,steer:-1},1/60)
  assert.ok(s.distance>10&&s.offset>=-1.11&&s.offset<0)
  const v=s.speed
  step(s,none,1/60)
  assert.ok(s.speed<v)
  for(let i=0;i<180;i++)step(s,{brake:true,steer:0},1/60)
  assert.equal(s.speed,0)
  s.phase='paused'
  const copy={...s}
  step(s,{pedal:true,steer:1},1)
  assert.deepEqual(s,copy)
})
test('cruise completes every stop in order, including ramps and the terminal',()=>{
  const s={...initial(),phase:'riding',cruise:true}
  let count=0
  for(let i=0;i<1200*60&&s.phase==='riding';i++){
    const d=s.distance
    step(s,none,1/60)
    assert.ok(s.distance>=d&&s.distance-d<.11)
    if(count<stops.length&&s.distance>=stops[count][0])count++
  }
  assert.equal(count,stops.length)
  assert.equal(s.phase,'finished')
  assert.equal(s.distance,total)
  assert.equal(s.speed,0)
})

