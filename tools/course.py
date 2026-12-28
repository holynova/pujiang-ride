import json, math
from pathlib import Path
from shapely.geometry import LineString, Polygon, Point, box
from survey import tr
import shapely as s

ways=json.loads(Path("cache/survey.json").read_text(encoding="utf8"))
ids=[-495006329,-495006332,-495006340,160074091,-964420098,-495006336,1168223631,964420075,964420076,1167918418,495006337,1167918417,837010391,837010390,627591422]
coords=[]
breaks=[]
for i in ids:
    t,c=ways[str(abs(i))]
    assert t['name']=='东岸绿道' and t['highway']=='cycleway'
    if i<0:c=c[::-1]
    if i==160074091:c=c[1:]
    if i==627591422:c=c[:12]
    if coords:assert c[0]==coords[-1]
    breaks.append((i,len(coords)-1 if coords else 0,c[0]))
    coords.extend(c[1:] if coords else c)
raw=LineString(coords)
def rounded(line):
    out=[line[0]]
    for a,b,c in zip(line,line[1:],line[2:]):
        r=min(math.dist(a,b)*.42,math.dist(b,c)*.42,6.5)
        def towards(p):return tuple(x+(y-x)*r/math.dist(p,b) for x,y in zip(b,p))
        p,q=towards(a),towards(c)
        for i in range(7):
            t=i/6
            out.append(tuple(x*(1-t)**2+2*y*t*(1-t)+z*t**2 for x,y,z in zip(p,b,q)))
    return LineString([*out,line[-1]]).simplify(.015)
line=rounded(coords)
def dist(pos):return round(line.project(Point(pos)),2)
def xy(c):return [[round(x,3),round(z,3)] for x,z in c]
starts={str(abs(i)):dist(c) for i,j,c in breaks}
print('Raw, smoothed, max separation (m)',raw.length,line.length,line.hausdorff_distance(raw))
print(starts)
river=s.union_all([Polygon(ways[str(k)][1]) for k in [71118583,71118319,8002009]]).intersection(box(-3200,-2300,2900,4250))
canal=LineString(ways['12607007'][1]).buffer(13)
print('water',river.geom_type,river.area, 'canal',line.intersection(canal).bounds)
for d in range(0,int(line.length),100):
    p=line.interpolate(d)
    print(d, round(p.x),round(p.y),'water dist',round(p.distance(river)))
def contours(g):
    return [xy(poly.exterior.coords) for poly in s.get_parts(g.simplify(.25)) if poly.geom_type=='Polygon' and poly.area>10]
water=s.union_all([river,canal])
course=dict(ways=ids, route=xy(line.coords),starts=starts, water=contours(water), raw=coords,km=round(line.length/1000,5))
Path('data/course.json').write_text(json.dumps(course,separators=(',',':')),encoding='utf8')
features=[]
for name,g in [('OSM 原始拼接',raw),('游戏骑行中心线',line)]:
    ll=[list(map(lambda n:round(n,8),tr.transform(x,-z,direction='INVERSE'))) for x,z in g.coords]
    features.append({'type':'Feature','properties':{'name':name,'length_m':round(g.length,2),'source':'© OpenStreetMap contributors, ODbL'},'geometry':{'type':'LineString','coordinates':ll}})
Path('data/route.geojson').write_text(json.dumps({'type':'FeatureCollection','features':features},ensure_ascii=False),encoding='utf8')

