from pathlib import Path
import numpy as np, shapely as s, rasterio, json, pyproj
from scipy.ndimage import maximum_filter
from shapely.geometry import Polygon,LineString,Point
from survey import tr
def read(name):return json.loads(Path(name+'.json').read_text(encoding='utf8'))
course=read('data/course')
line=LineString(course['route'])
water=Polygon(course['water'][0])
assert water.is_valid
route=line.simplify(.4)
t=pyproj.Transformer.from_crs(3857,tr.target_crs,always_xy=True)
r=rasterio.open('cache/canopy.tif')
h=r.read(1)
gen=np.random.default_rng(271)
jitter=gen.random(h.shape,dtype=np.float32)*.3
iy,ix=np.nonzero((maximum_filter(h+jitter,size=7)==h+jitter)&(h>3))
x,z=t.transform(*rasterio.transform.xy(r.transform,iy,ix))
points=s.points(x,-z)
near=route.buffer(300).union(water.boundary.buffer(89))
s.prepare(near)
mask=s.contains(near,points)&~s.contains(water.buffer(1),points)
g=points[mask]
houses=[]
for rec in read('data/city')['b']:
    houses.append(Polygon(np.reshape(rec[7][0],(-1,2))*.1).buffer(.3))
tree=s.STRtree(houses)
ok=np.ones(len(g),bool)
ok[tree.query(g,predicate='within')[0]]=False
running=[]
for k,(tags,c) in read('cache/survey').items():
    if tags.get('highway') not in ('path','pedestrian','footway','steps') or tags.get('tunnel')=='yes' or tags.get('area')=='yes':continue
    part=LineString(c)
    if part.distance(route)>145:continue
    for p in s.get_parts(part.intersection(route.buffer(150)).difference(route.buffer(3.1))):
        if p.length>4 and p.geom_type=='LineString':running.append([[round(a,1),round(b,1)] for a,b in p.simplify(.3).coords])
ok&=~s.contains(route.buffer(13),g)
ok&=~s.contains(water.buffer(4),g)
ok&=~s.contains(s.union_all([LineString(p).buffer(1.35) for p in running]),g)
piers=[Point(-94.73,-230.98),Point(409.66,431.53),Point(708.11,1702.8)]
ok&=~s.contains(s.union_all([p.buffer(29) for p in piers]),g)
shore=[]
for part in s.get_parts(water.buffer(2,join_style='mitre').boundary.intersection(route.buffer(125))):
    if part.length>10:shore.append([[round(a,1),round(b,1)] for a,b in part.simplify(.15).coords])
heights=h[iy[mask],ix[mask]]
trees=[]
for i,p in enumerate(g):
    if not ok[i]:continue
    trees.append([round(p.x,1),round(p.y,1),int(heights[i])])
print(len(trees),len(running))
result=dict(trees=trees,paths=running,shore=shore)
Path('data/land.json').write_text(json.dumps(result,separators=(',',':')))

