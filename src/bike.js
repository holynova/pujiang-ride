import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const point=(x,y,z)=>new THREE.Vector3(x,y,z)
function texture(width,height,paint){
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  paint(canvas.getContext('2d'))
  const tex=new THREE.CanvasTexture(canvas)
  tex.colorSpace=THREE.SRGBColorSpace
  tex.anisotropy=4
  return tex
}

function wrapTexture(){
  const tex=texture(128,512,c=>{
    c.fillStyle='#25292d'
    c.fillRect(0,0,128,512)
    for(let x=-4;x<8;x++)for(let y=0;y<32;y++){
      const u=x*16+((y%2)*8),v=y*16
      c.fillStyle='#41464c'
      c.beginPath();c.ellipse(u,v+1,3,4,0,0,Math.PI*2);c.fill()
      c.fillStyle='#101217'
      c.beginPath();c.ellipse(u,v,3,4,0,0,Math.PI*2);c.fill()
    }
    c.transform(1,0,.25,1,0,0)
    for(const x of [-128,0]){
      const g=c.createLinearGradient(x,0,x+18,0)
      g.addColorStop(0,'#0b0c0e')
      g.addColorStop(.2,'#16181b')
      g.addColorStop(.26,'#52565d')
      g.addColorStop(.45,'#3b3f45')
      g.addColorStop(1,'#23272c00')
      c.fillStyle=g
      c.fillRect(x,0,18,512)
    }
  })
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping
  return tex
}

function display(){
  const map=texture(384,544,()=>{})
  const c=map.image.getContext('2d')
  let previous=''
  const update=(speed,distance)=>{
    const kmh=(3.6*speed).toFixed(1)
    const km=(distance/1000).toFixed(2)
    if(previous===kmh+' '+km)return
    previous=kmh+' '+km
    const lcd=c.createLinearGradient(0,0,160,544)
    lcd.addColorStop(0,'#edf4e7')
    lcd.addColorStop(.4,'#d4e1d6')
    lcd.addColorStop(1,'#b8c9bf')
    c.fillStyle=lcd
    c.fillRect(0,0,384,544)
    c.fillStyle='#1d2926'
    c.fillRect(0,0,384,69)
    c.fillStyle='#deef6d'
    c.fillRect(23,23,8,25)
    c.fillRect(38,17,8,31)
    c.fillRect(53,11,8,37)
    c.fillRect(298,22,44,22)
    c.fillRect(346,28,5,10)
    c.fillStyle='#eef4eb'
    c.font='bold 32px Arial'
    c.textAlign='center'
    c.fillText('RIDE',192,46)
    c.fillStyle='#132321'
    c.font='bold 188px Arial'
    c.fillText(kmh,192,266,355)
    c.font='bold 49px Arial'
    c.fillText('km/h',192,327)
    c.fillRect(18,352,348,5)
    c.font='bold 92px Arial'
    c.textAlign='right'
    c.fillText(km,276,468,252)
    c.font='bold 44px Arial'
    c.fillText('km',363,466)
    c.fillStyle='#89988d'
    c.fillRect(19,501,346,12)
    c.fillStyle='#213831'
    c.fillRect(19,501,346*Math.min(1,speed/12),12)
    c.fillStyle='#c1d0c6'
    for(let i=1;i<12;i++)c.fillRect(19+i*346/12,501,3,12)
    map.needsUpdate=true
  }
  update(0,0)
  return {map,update}
}

// A hood is a tapered rubber shell with a thumb rest. Each yz section controls
// the cross-section centre, half-width and half-height along the curved bar.
function hoodShape(side){
  const rings=[
    [-.533,-.308,.008,.009],[-.541,-.307,.016,.015],[-.547,-.306,.018,.019],
    [-.575,-.303,.019,.019],[-.608,-.298,.019,.022],
    [-.628,-.291,.020,.031],[-.639,-.28,.021,.043],
    [-.648,-.274,.0215,.052],[-.662,-.273,.021,.051],
    [-.672,-.278,.019,.044],[-.676,-.284,.014,.034],
    [-.678,-.283,.004,.012],[-.679,-.283,.0001,.0001],
  ]
  const positions=[],uv=[],indices=[]
  const bend=x=>Math.sign(x)*Math.pow(Math.abs(x),.68)
  for(let j=0;j<rings.length;j++){
    const [z,y,w,h]=rings[j]
    for(let i=0;i<=24;i++){
      const a=i/24*2*Math.PI
      const cx=(.216+.095*(z+.54))*side
      positions.push(cx+w*bend(Math.cos(a)),y+h*bend(Math.sin(a)),z)
      uv.push(i/24,j/(rings.length-1))
      if(j&&i){
        const at=j*25+i
        indices.push(at-26,at-1,at,at-26,at,at-25)
      }
    }
  }
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

export function addBike(camera){
  const rig=new THREE.Group()
  rig.name='公路车'
  camera.add(rig)
  const cockpit=new THREE.Group()
  rig.add(cockpit)
  const batches=new Map()
  const surface=(color,roughness,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness})
  const carbon=surface(0x23272c,.36,.36)
  const trim=surface(0x454a50,.38,.55)
  const rubber=surface(0x222429,.65)
  const ebony=surface(0x101316,.48)
  const alloy=surface(0xc7ced1,.26,.56)
  const citron=surface(0xdce54d,.51,.08)
  const tape=wrapTexture()
  const wrapped=new THREE.MeshStandardMaterial({map:tape,bumpMap:tape,bumpScale:.00038,roughness:.74})
  // A soft strip of reflected sky keeps the profile legible when riding away from the sun.
  for(const mat of [carbon,trim,rubber,ebony,alloy,wrapped]){
    mat.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 V=normalize(vViewPosition);
        vec3 R=reflect(-V,normal);
        float edge=pow(1.0-clamp(dot(V,normal),0.0,1.0),3.0);
        float highLight=pow(max(0.0,dot(R,normalize(vec3(-0.45,0.8,0.42)))),9.0);
        float strength=0.015+metalnessFactor*.1;
        outgoingLight+=vec3(.75,.88,1.)*(strength*(highLight+1.45*edge)+.007*smoothstep(.25,.85,R.y));
        #include <opaque_fragment>
      `)
    }
  }
  function add(material,g,q,center){
    if(q)g.applyQuaternion(q)
    if(center)g.translate(center.x,center.y,center.z)
    if(!batches.has(material))batches.set(material,[])
    batches.get(material).push(g.index?g.toNonIndexed():g)
  }
  function tube(material,points,r,count=24,segments=12){
    const path=new THREE.CatmullRomCurve3(points)
    const geom=new THREE.TubeGeometry(path,count,r,segments)
    if(material===wrapped){
      const uv=geom.attributes.uv
      const turns=path.getLength()/.019
      for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*turns)
    }
    add(material,geom)
  }
  function cylinder(material,r,a,b,segments=24,rTop=r){
    const d=b.clone().sub(a)
    const q=new THREE.Quaternion().setFromUnitVectors(point(0,1,0),d.clone().normalize())
    add(material,new THREE.CylinderGeometry(rTop,r,d.length(),segments),q,a.clone().lerp(b,.5))
  }
  function box(material,w,h,d,r,x,y,z,pitch=0){
    const q=new THREE.Quaternion().setFromAxisAngle(point(1,0,0),pitch)
    add(material,new RoundedBoxGeometry(w,h,d,2,r),q,point(x,y,z))
  }
  function bolt(origin,direction,size){
    const offset=d=>origin.clone().addScaledVector(direction,d)
    cylinder(ebony,size*1.25,offset(-.0004),offset(.0004))
    cylinder(alloy,size,offset(.0004),offset(.0014),16)
    cylinder(ebony,size*.55,offset(.0014),offset(.0015),6)
  }
  const bar=(x,y=-.307,z=-.524)=>point(x,y,z)
  cylinder(carbon,.016,bar(-.076),bar(.076),28)
  cylinder(carbon,.0145,bar(0,-.36,-.403),bar(0),24,.018)
  box(trim,.05,.038,.036,.009,0,-.307,-.524)
  box(carbon,.045,.035,.033,.007,0,-.306,-.523)
  const computer=display()
  const screen=new THREE.MeshBasicMaterial({map:computer.map,toneMapped:false,fog:false})
  const pitch=-.76,y=-.293,z=-.622
  const normal=point(0,-Math.sin(pitch),Math.cos(pitch))
  const mount=d=>point(0,y,z).addScaledVector(normal,d)
  tube(carbon,[point(0,-.317,-.532),point(0,-.356,-.563),
    point(0,-.361,-.59),point(0,-.34,-.634),mount(-.024)],.0075,24,10)
  cylinder(trim,.021,mount(-.019),mount(-.009))
  box(ebony,.076,.111,.022,.009,0,y,z,pitch)
  const bezel=mount(.008)
  box(carbon,.073,.108,.011,.005,0,bezel.y,bezel.z,pitch)
  add(screen,new THREE.PlaneGeometry(.061,.085),new THREE.Quaternion().setFromAxisAngle(point(1,0,0),pitch),mount(.0138))
  const down=point(0,-Math.cos(pitch),-Math.sin(pitch))
  const stripe=mount(.0137).addScaledVector(down,.0475)
  box(citron,.016,.0016,.0007,.0003,0,stripe.y,stripe.z,pitch)

  for(const side of [-1,1]){
    const p=(x,y=-.307,z=-.524)=>point(x*side,y,z)
    cylinder(carbon,.015,p(.055),p(.13),24,.012)
    cylinder(ebony,.0168,p(.069),p(.082))
    cylinder(citron,.01695,p(.073),p(.075))
    cylinder(trim,.01695,p(.077),p(.0778))
    cylinder(alloy,.0161,p(.035),p(.036))
    for(const x of [.044,.049,.054])cylinder(trim,.0161,p(x),p(x+.001))
    const axis=point(0,.78,.626).normalize()
    const washer=p(.016,-.288,-.511)
    cylinder(carbon,.0066,washer.clone().addScaledVector(axis,-.012),washer,24)
    bolt(washer,axis,.0047)
    box(ebony,.004,.015,.006,.0015,side*.038,y+.016,z-.018,pitch)
    box(trim,.003,.011,.006,.001,side*.039,y+.017,z-.017,pitch)
    tube(wrapped,[p(.081),p(.127),p(.176,-.309,-.516),p(.2,-.309,-.521),p(.215,-.309,-.548),
      p(.212,-.317,-.601),p(.211,-.33,-.626),p(.215,-.373,-.637),p(.22,-.419,-.615),
      p(.223,-.439,-.577),p(.227,-.445,-.492)],.0166,76,20)
    add(rubber,hoodShape(side))
    tube(ebony,[p(.199,-.302,-.55),p(.195,-.292,-.584),p(.19,-.28,-.617),
      p(.187,-.263,-.633),p(.189,-.231,-.647),p(.193,-.225,-.652)],.00115,24,8)
    tube(trim,[p(.222,-.291,-.59),p(.22,-.276,-.624),p(.216,-.239,-.643),
      p(.212,-.224,-.654),p(.21,-.228,-.666)],.0012,16,8)
    for(let j=0;j<7;j++){
      const pos=-.561-j*.0065
      const h=-.286+j*.0015
      tube(ebony,[p(.201-j*.0005,h-.004,pos),p(.207-j*.0005,h,pos),
        p(.22-j*.0005,h,pos),p(.225-j*.0005,h-.004,pos)],.0011,6,6)
    }
    tube(carbon,[p(.203,-.293,-.669),p(.198,-.326,-.684),p(.197,-.353,-.69),
      p(.197,-.396,-.678),p(.197,-.407,-.668)],.006,15)
    tube(alloy,[p(.196,-.315,-.673),p(.192,-.343,-.682),p(.191,-.381,-.677)],.0017,9)
    box(trim,.011,.038,.012,.004,side*.196,-.338,-.658,-.3)
    bolt(p(.184,-.289,-.652),point(-side,0,0),.0042)
    cylinder(citron,.0019,p(.185,-.27,-.652),p(.185,-.258,-.652),8)
    // The two independent cable loops cross before reaching the head tube.
    tube(ebony,[p(.208,-.318,-.597),p(.187,-.321,-.659),p(.127,-.32,-.714),
      p(.029,-.336,-.689),p(-.022,-.35,-.604),p(-.016,-.42,-.46)],.0025,30,8)
    tube(rubber,[p(.165,-.307,-.532),p(.132,-.304,-.563),p(.094,-.313,-.617),
      p(.011,-.324,-.641),p(-.022,-.362,-.55),p(-.024,-.399,-.454)],.00185,28,8)
    cylinder(trim,.0031,p(.187,-.321,-.659),p(.181,-.321,-.667),10)
    cylinder(alloy,.0032,p(.181,-.321,-.667),p(.18,-.321,-.668),10)
  }
  for(const [mat,parts] of batches){
    const geo=mergeGeometries(parts)
    geo.translate(0,.307,.524)
    const mesh=new THREE.Mesh(geo,mat)
    mesh.renderOrder=10
    cockpit.add(mesh)
  }
  cockpit.position.set(0,-.307,-.524)
  return ({speed,distance,steer,time})=>{
    const fov=Math.tan(camera.fov*Math.PI/360)
    const reach=Math.max(.51,.282/(fov*camera.aspect))
    const move=Math.min(1,speed*.3)
    const sway=Math.sin(time*5.2)*move
    cockpit.position.z=-reach
    cockpit.position.x=.003*sway-.008*steer
    cockpit.position.y=-reach*fov*.934+.0014*Math.sin(time*10.4)*move
    cockpit.rotation.set(.003*sway,-.068*steer,-.012*sway-.019*steer)
    computer.update(speed,distance)
  }
}
