import * as T from 'three'
import {clamp} from './route.js'

// Stations in metres on the ride. The first pair is the Pudong bank at the
// station (course.water). The second is the map position to look towards.
export const bankStops=[112,408,664,765,848,910,1094,1265,1441,1670,1955,2190,2460,2880,3280,3730,4070,4525]
const stations=[
 [0,-191,-1714,-594,-2346,127,42,'北外滩 · 白玉兰广场'],
 [206,-364,-1609,-638,-2290,128,40,'北外滩 · 白玉兰广场'],
 [406,-549,-1533,-831,-1972,56,26,'北外滩 · 国际客运中心'],
 [566,-692,-1442,-1195,-1788,45,22,'苏州河口 · 俄罗斯领事馆'],
 [660,-762,-1393,-1352,-1706,30,14.6,'苏州河口 · 外白渡桥'],
 [738,-814,-1328,-1264,-1575,33,19,'黄浦公园 · 人民英雄纪念塔'],
 [848,-869,-1225,-1388,-1365,38,21,'外滩源 · 中山东一路'],
 [929,-884,-1138,-1394,-1252,38,18,'外滩 · 和平饭店与中国银行'],
 [1004,-858,-1037,-1389,-1093,42,21,'外滩 · 南京东路口'],
 [1094,-835,-970,-1391,-920,35,17,'外滩 · 江海关与原汇丰银行'],
 [1160,-807,-916,-1390,-888,39,19,'外滩 · 江海关与原汇丰银行'],
 [1290,-754,-805,-1356,-760,42,23,'外滩 · 中山东一路南段'],
 [1441,-644,-711,-1231,-597,53,23,'外滩 · 信号台'],
 [1644,-523,-607,-1042,-373,52,24,'金陵东路 · 轮渡码头'],
 [1920,-330,-435,-792,-104,65,25,'南外滩 · 十六铺'],
 [2170,-231,-328,-592,30,65,27,'外滩金融中心 · 复星艺术中心'],
 [2420,-63,-177,-463,187,60,27,'外滩金融中心 · 复星艺术中心'],
 [2600,59,-54,-315,306,50,24,'南外滩 · 十六铺南段'],
 [2870,217,180,-238,402,48,25,'南外滩 · 复兴东路'],
 [3190,388,424,-124,612,59,27,'南外滩 · 董家渡'],
 [3480,497,661,42,850,56,24,'董家渡 · 黄浦江岸'],
 [3680,591,851,195,1081,39,24,'南外滩 · 老码头'],
 [3975,695,1114,267,1274,34,24,'南外滩 · 老码头'],
 [4200,761,1333,230,1670,41,26,'南外滩 · 黄浦江岸'],
 [4420,713,1514,110,2212,58,24,'黄浦江 · 南浦大桥'],
 [4670,654,1712,91,2490,58,24,'黄浦江 · 南浦大桥']
]
const track=new T.CatmullRomCurve3(stations.map(([,x,z])=>new T.Vector3(x,0,z)))
const focus=new T.CatmullRomCurve3(stations.map(([,,,x,z,y])=>new T.Vector3(x,y,z)))
export function riverside(d,zoom=1){
  const i=clamp(stations.findLastIndex(s=>s[0]<=d),0,stations.length-2)
  const a=stations[i],b=stations[i+1]
  const t=clamp((d-a[0])/(b[0]-a[0]),0,1),u=(i+t)/(stations.length-1)
  const target=focus.getPoint(u),eye=track.getPoint(u)
  const v=target.clone().sub(eye);v.y=0
  eye.addScaledVector(v.normalize(),36)
  eye.y=12.5+4*Math.cos(d*.0042)
  const vec=eye.clone().sub(target)
  return {eye,target,yaw:Math.atan2(vec.x,vec.z),pitch:-Math.atan2(vec.y,Math.hypot(vec.x,vec.z)),
    fov:clamp(T.MathUtils.lerp(a[6],b[6],t)/zoom,7,62),name:(t<.5?a:b)[7]}
}
