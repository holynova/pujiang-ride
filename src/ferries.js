import * as THREE from 'three'

// Local +Z faces inland. Easting, southward distance and azimuth follow the OSM station footprints.
const stations = [
  {
    id: 'w10639412', name: '东昌路渡口', english: 'DONG CHANG ROAD PIER',
    at: [-94.73, -230.98], normal: [.692, -.722], width: 43.7, depth: 12,
    entrances: [[-14, 6, 9], [11.6, 6, 9]], facade: dongchang,
    shore: 15.7, ramps: [-16.1, 14.5], berth: [-1.4, 35.5, 56.2, 9.3]
  },
  {
    id: 'w841612871', name: '杨家渡渡口', english: 'YANG JIA DU PIER',
    at: [409.66, 431.53], normal: [.869, -.495], width: 17.4, depth: 8,
    entrances: [[-3.9, 4, 7.2]], facade: yangjiadu,
    shore: 7.8, ramps: [3.65], berth: [-19.6, 29.45, 55, 8.7]
  },
  {
    id: 'w989307254', name: '塘桥渡口', english: 'TANG QIAO PIER',
    at: [708.11, 1702.8], normal: [.876, .485], width: 14.3, depth: 23.2,
    entrances: [[.1, 11.6, 10]], facade: tangqiao,
    shore: 43.7, ramps: [0], berth: [0, 64, 39, 8]
  }
]

const frame = 0xa6aeb1, cream = 0xd6d6ca, shade = 0x283943, pavement = 0x9c9e9d
const glass = [0x5b7c85, 0x75959b, 0x638891, 0x5a7f85, 0x72949e]

function signs(station) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 160
  const c = canvas.getContext('2d')
  c.fillStyle = '#055aaa'
  c.fillRect(0, 0, 1024, 160)
  c.fillStyle = '#f8f8ee'
  c.fillRect(55, 0, 160, 160)
  c.shadowColor = '#12355c'
  c.shadowBlur = 4
  c.shadowOffsetY = 3
  c.textBaseline = 'middle'
  c.font = 'bold 70px "Microsoft YaHei", sans-serif'
  c.fillText(station.name, 258, 82, 365)
  c.font = '600 33px Arial, sans-serif'
  c.fillText(station.english, 655, 82, 340)
  c.shadowColor = 'transparent'
  c.fillStyle = '#c03930'
  c.fillRect(126, 18, 18, 72)
  c.fillRect(90, 38, 90, 11)
  c.beginPath()
  c.moveTo(80, 77)
  c.lineTo(135, 60)
  c.lineTo(190, 77)
  c.lineTo(166, 111)
  c.lineTo(104, 111)
  c.fill()
  c.strokeStyle = '#178573'
  c.lineWidth = 7
  c.beginPath()
  for (let x = 81; x < 190; x++) c.lineTo(x, 124 + 5 * Math.sin((x-81) / 5.8))
  c.stroke()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return new THREE.MeshBasicMaterial({map: texture})
}

function entrance(box, group, material, x, z, width) {
  box(x, 1.69, z, width, 3.3, .15, 0x17252b)
  box(x, 3.23, z+.1, width, .4, .17, 0x201718)
  for (let i=0; i<31; i++) {
    box(x+width*(i-15)/43, 3.23, z+.19, width/59, i%3 ? .13 : .18, .03, i>24 ? 0xffb948 : 0xe33b20)
  }
  for (const side of [-1,1]) {
    box(x+side*width/2, 1.76, z+.15, .42, 3.51, .56, cream)
    box(x+side*(width/2-.75), 1.56, z+.18, .76, 1.4, .08, 0x0788ba)
    for (let i=0;i<5;i++) box(x+side*(width/2-.75), 2-i*.14, z+.24, .56, .029, .02, cream)
  }
  for (let i=-2;i<=2;i++) {
    const gate = x+i*1.05
    box(gate, .58, z+.8, .23, 1, 1.23, 0x75838a)
    box(gate, 1.09, z+.8, .25, .045, 1.24, 0xc1c9c7)
    box(gate, .92, z+1.42, .18, .15, .025, 0x194c45)
    box(gate, .92, z+1.44, .095, .04, .02, 0x64ffaa)
    if (i<2) box(gate+.51, .72, z+.83, .86, .034, .04, frame)
  }
  for (let i=-4;i<=4;i++) box(x+i*width*.134, 3.53, z+1.28, .095, .16, 2.62, frame)
  box(x, 3.61, z+1.3, width*1.11, .06, 2.64, 0x97b8bc)
  box(x, 3.56, z+2.6, width*1.11, .16, .14, frame)
  box(x, 4.25, z+2.55, width*1.1, 1.32, .22, frame)
  const label = new THREE.Mesh(new THREE.PlaneGeometry(width*1.09, 1.24), material)
  label.position.set(x, 4.25, z+2.67)
  group.add(label)
}

function curtain(box, x, y, z, width, height, bays, rows) {
  const w = width/bays, h = height/rows
  box(x,y,z,width,height,.07,shade)
  for (let i=0; i<bays; i++) for (let j=0; j<rows; j++) {
    const cx=x+(i+.5)*w-width/2, cy=y+(j+.5)*h-height/2
    box(cx,cy,z+.048,w-.055,h-.056,.05,glass[(3*i+j+Math.floor(i/4))%glass.length])
    box(cx,cy+h*.44,z+.075,w-.08,.045,.012,0xa0b9bd)
  }
}

function dongchang(box) {
  box(0,6.86,0,43.7,4.8,12,0x5c7a82)
  for (const side of [-1,1]) {
    box(0,6.86,side*6.04,43.6,4.76,.08,0x79959e)
    for (let i=-11;i<=11;i++) box(i*1.97,6.85,side*6.10,.058,4.8,.07,shade)
    for (let i=0;i<=5;i++) box(side*21.91,6.86,i*2.34-5.85,.14,4.8,.068,shade)
    for (let i=0;i<=2;i++) box(side*21.91,4.52+i*2.33,0,.14,.07,11.89,shade)
    for (let i=-9;i<=9;i++) box(i*2.32,1.77,side*6.01,.027,3.37,.02,frame)
  }
  curtain(box,0,6.86,6.105,43.45,4.7,22,3)
  curtain(box,-1,1.92,6.08,8,1.68,6,1)
  box(0,9.32,0,43.96,.15,12.23,frame)
  for (let i=-2;i<=2;i++) {
    box(i*6,9.92,-1,2.6,1.1,2.1,cream)
    for (let k=0;k<6;k++) box(i*6,9.57+k*.13,.07,2.38,.047,.04,shade)
  }
}

function yangjiadu(box) {
  box(4.58,2.21,4.93,6.6,4.38,1.86,cream)
  box(4.58,4.02,5.9,6.7,.85,.16,frame)
  curtain(box,4.58,2.1,5.9,5.2,2.06,4,1)
  box(4.58,1,6.21,5.44,.12,.74,frame)
  box(-.44,5.73,-.3,12.3,2.7,6.8,0xb5c0c1)
  curtain(box,-.44,5.83,3.11,11.9,2.02,8,1)
  for (let x=-8.3;x<8.5;x+=1.43) box(x,4.9,3.98,.05,.99,.055,frame)
  box(-.4,5.4,3.98,16.4,.054,.064,frame)
}

function tangqiao(box,group) {
  const text=(x,y,z,w,h,s,fg,bg)=>{
    const c=document.createElement('canvas')
    c.width=1024;c.height=160
    const g=c.getContext('2d')
    if(bg){g.fillStyle=bg;g.fillRect(0,0,1024,160)}
    g.fillStyle=fg;g.font='bold 116px Microsoft YaHei'
    g.textAlign='center';g.textBaseline='middle';g.fillText(s,512,81,1012)
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8
    const placard=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,alphaTest:.45}))
    placard.position.set(x,y,z);group.add(placard)
  }
  // Roof letters are freestanding on shallow steel supports.
  for(let i=-1;i<=5;i++)box(i-.15,12.51,10.78,.037,1.13,.06,shade)
  text(1.9,12.7,10.91,5.56,1.1,'上 海 轮 渡','#143557')
  text(1.9,12.11,10.91,5.56,.34,'SHANGHAI FERRY','#173957')
  text(-5.13,12.11,11.18,3.9,1.06,'上海交通','#133357')
  box(-5.17,12.03,10.06,3.72,1.2,2.3,cream)
  for(let i=-1;i<=1;i++)box(-5.08+.35*i,13.16,10.18,.22,1.1,.17,0x114f88)
  box(-5.18,8.02,11.3,3.91,7.48,.39,0xf2f3ea)
  for(let i=0;i<6;i++)box(-3.57+i*1.7,8.1,11.33,.052,7.02,.085,shade)
  for(let i=0;i<3;i++)box(-6.72+i*1.22,8.1,11.52,.018,7.32,.025,frame)
  // Southern brick frontage, window reveals, corner downpipes, fence and gate.
  box(-13.82,6.26,-1.76,8,12.5,26,0xb56b52)
  for(const y of [1.61,4.65,7.72,10.73]){
    box(-13.82,y-1.35,-1.76,8.15,.128,26.16,0xcb8872)
    for(let j=0;j<9;j++){
      const z=10-j*2.92
      box(-9.75,y,z,.17,2.16,1.61,cream)
      box(-9.64,y,z,.08,1.87,1.29,0x415962)
      box(-9.58,y,z,.041,1.87,.067,cream)
      box(-9.56,y+.51,z,.04,.063,1.23,cream)
      box(-9.64,y-1.1,z,.37,.14,1.78,cream)
      if(j%2===0){
        box(-9.51,y-.64,z-1.02,.52,.56,.77,0xe0ded8)
        for(let k=0;k<4;k++)box(-9.24,y-.84+k*.113,z-1.02,.034,.046,.54,shade)
      }
    }
    for(const x of [-16.24,-13.9,-11.56]){
      box(x,y,11.31,1.6,2.11,.25,cream)
      box(x,y,11.46,1.33,1.82,.06,shade)
      box(x,y,11.52,.06,1.82,.05,cream)
    }
  }
  box(-13.82,12.55,-1.76,8.31,.26,26.37,cream)
  box(-13.82,13,-1.76,7.86,.74,25.95,shade)
  for(let i=0;i<36;i++)box(-9.86+i*.139,1.11,12.13,.05,2.09,.055,frame)
  for(let i=0;i<3;i++)box(-7.41,.4+i*.74,12.13,4.96,.05,.05,shade)
  box(-13.9,1.05,12,6.62,2.1,.25,cream)
  // Ticket hall and vending machine behind the canopy.
  box(7.91,1.53,11.97,1.26,2.74,.65,0x172932)
  for(let i=0;i<4;i++)for(let j=0;j<6;j++)box(7.48+i*.28,.88+j*.31,12.33,.154,.222,.08,[0xe29d36,0x6ab1d1,0xb7cb85,0xc14e3f][(i+j)%4])
  text(9.29,3.3,11.94,3.43,.6,'轮 渡 服 务','#f7f7ef','#18579c')
  // Junction signal poles and zebra crossing in front of the pier.
  for(const x of [-7.25,8.13]){
    box(x,3.41,19.21,.127,6.74,.127,frame)
    box(x,5.22,19.29,.59,1.69,.29,0x1e2732)
    for(let i=0;i<3;i++)box(x,5.73-i*.52,19.45,.31,.32,.056,i===0?0xe33427:0x282b2f)
  }
  box(4.32,6.69,19.21,7.69,.146,.15,frame)
  box(.52,6.35,19.24,.68,1.82,.34,0x212428)
  text(.52,6.13,19.43,.53,.52,'18','#fc4333','#341f22')
  box(.52,6.87,19.42,.35,.36,.06,0xdd2628)
  box(0,.094,22.26,37,.022,9.71,0x88888a)
  for(let i=0;i<11;i++)box(1.4,.109,18.26+i*.81,4.76,.006,.43,0xe7e5de)
  for(let j=0;j<41;j++)box(10+j*.167,.43,15.72,.078,.82,.082,cream)
  for(const y of [.21,.56])box(13.32,y,15.72,6.65,.072,.082,cream)
  const umbrella=new THREE.Mesh(new THREE.ConeGeometry(1.72,.56,12),new THREE.MeshLambertMaterial({color:0xac2141}))
  umbrella.position.set(12.2,2.58,17.29);umbrella.castShadow=true;group.add(umbrella)
  box(12.2,1.36,17.29,.078,2.72,.077,shade)
  box(12.2,.18,17.29,.77,.36,.77,frame)
  box(-.43,8.05,2.45,12.92,7.44,17.38,0xd8d4ca)
  curtain(box,1.26,8.12,11.17,9.42,7.15,6,5)
  for (const s of [-1,1]) {
    for (let row=0;row<2;row++) for (let i=0;i<9;i++) {
      box(-.43+s*6.49,6.22+row*3.6,9.82-i*1.83,.1,1.92,1.72,glass[i%5])
    }
  }
  box(-.43,11.86,2.45,13.1,.22,17.62,cream)
  box(9.31,1.87,6.8,4.34,3.68,9.63,0xc8c6ba)
  box(9.31,3.74,6.8,4.58,.24,9.87,frame)
  box(9.35,1.51,11.65,1.33,2.7,.1,shade)
  for (let i=0;i<6;i++) box(12+i*2.2,1.6,-1,.28,3.2,.3,frame)
  box(17.47,3.23,-1,11.4,.17,1.58,cream)
  for (const [x,z] of [[54,9],[62,25]]) {
    box(x,2.49,z,2.3,4.9,2.54,0xe7e5de)
    for (let i=0;i<11;i++) box(x,3.3+i*.105,z+1.28,1.67,.055,.038,0x6b777a)
    box(x-1.37,1.07,z+.92,.21,2.07,.19,shade)
    for (let j=0;j<5;j++) box(x-1.37,.29+j*.39,z+1.03,.18,.16,.03,0xffc547)
  }
  const mirror = new THREE.Group()
  mirror.position.set(60.63,2.27,25.92)
  mirror.rotation.y=2.2
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.11,28),new THREE.MeshLambertMaterial({color:0xb8412d}))
  rim.rotation.x = Math.PI/2
  const reflector = new THREE.Mesh(new THREE.SphereGeometry(.4,24,12),new THREE.MeshPhongMaterial({color:0xd3e7f0,shininess:25}))
  reflector.scale.z=.23
  reflector.position.z=.055
  mirror.add(rim,reflector)
  group.add(mirror)
}

function pontoon(box, station) {
  const [x, offset, width, depth] = station.berth
  const z = -offset, deck=-1.38
  box(x,deck-.76,z,width,1.4,depth,0x323c40)
  box(x,deck-.04,z,width+.05,.14,depth+.03,0x935349)
  box(x,deck-.3,z-depth/2,width,.22,.12,cream)
  for (let i=-width/2+.65;i<width/2;i+=2.6) {
    box(x+i,deck-.53,z-depth/2-.1,.32,1.38,.28,0x292d2c)
    box(x+i,deck+.19,z-depth/2+.33,.22,.35,.22,0x393a36)
  }
  for (let i=-width/2+1;i<width/2;i+=3.08) {
    box(x+i,deck+1.45,z+depth/2-.66,.1,2.88,.1,cream)
    box(x+i,deck+1.45,z+.4,.1,2.88,.1,cream)
  }
  box(x,deck+2.94,z+depth*.25,width-.45,.19,depth*.52,0x477ba5)
  box(x,deck+2.84,z+depth*.5,width-.4,.16,.18,cream)
  for (let x of station.ramps) {
    const reach = offset-depth/2-station.shore+.6
    const center = -station.shore-reach/2+.52
    const tilt = -Math.atan2(.16-deck,reach)
    const length = Math.hypot(reach,.16-deck)
    box(x, .08,-station.shore/2, 4.98, .14,station.shore+.8, pavement)
    box(x, -.66, center, 4.94, .21,length,frame,tilt)
    for (const sign of [-1,1]) {
      for (let j=0;j<=8;j++) box(x+sign*2.35,.73+(.16-deck)*(j/8-1),center+(j/8-.5)*reach,.083,1.17,.083,cream)
      for (let j=0;j<3;j++) box(x+sign*2.35,-.27+j*.37,center,.083,.065,length,cream,tilt)
    }
  }
}

export function addFerries(scene) {
  const cube = new THREE.BoxGeometry()
  const material = new THREE.MeshLambertMaterial()
  for (const station of stations) {
    const group = new THREE.Group()
    group.name = station.name+' · '+station.id
    group.position.set(station.at[0],0,station.at[1])
    group.rotation.y = Math.atan2(...station.normal)
    const parts = []
    const box = (x,y,z,w,h,d,color,tilt=0) => parts.push({x,y,z,w,h,d,color,tilt})
    const {width,depth} = station
    box(0,2.26,0,width,4.38,depth,cream)
    box(0,.34,0,width+.12,.53,depth+.12,0x777f80)
    box(0,4.42,0,width+.23,.22,depth+.23,frame)
    const trim=station.facade===dongchang ? 6 : 0
    const plaza=width+1.35-trim
    box(trim/2,.063,depth/2+2.44,plaza,.13,6.55,pavement)
    for (let x=-width/2+trim+.5;x<width/2;x+=1.4) box(x,.131,depth/2+2.4,.018,.006,6.45,0x71797b)
    for (let i=0;i<6;i++) box(trim/2,.13,depth/2+.7+i*.9,plaza-.04,.006,.019,0x7a8182)
    station.facade(box,group)
    const board = signs(station)
    for (const entry of station.entrances) entrance(box,group,board,...entry)
    pontoon(box, station)
    const mesh = new THREE.InstancedMesh(cube,material,parts.length)
    const m = new THREE.Matrix4(), rgb = new THREE.Color()
    parts.forEach(({x,y,z,w,h,d,color,tilt},i)=>{
      m.makeRotationX(tilt).scale(new THREE.Vector3(w,h,d)).setPosition(x,y,z)
      mesh.setMatrixAt(i,m)
      mesh.setColorAt(i,rgb.setHex(color))
    })
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
    scene.add(group)
  }
}
