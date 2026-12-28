"""Map detail for the opposite bank. Same local metres as course.py and city.py."""
from pathlib import Path
import json, gzip
from collections import Counter
import city
from city import s, xz, box, LineString, Polygon, number
from shapely.geometry import Point

root=Path(__file__).resolve().parents[1]
data=root/'data'
def load(f):
    return json.loads(f.read_text(encoding='utf8'))
course=load(data/'course.json')
water=Polygon(course['water'][0])
city.bbox=(121.451,31.198,121.53,31.268)
city.region=xz(box(*city.bbox))
cache=root/'cache'/'west-gis.json.gz'
if not cache.exists():
    with gzip.open(cache,'wt',encoding='utf8') as f:
        for r in city.extract(): f.write(json.dumps(r,ensure_ascii=False)+'\n')
with gzip.open(cache,'rt',encoding='utf8') as f:
    items={}
    for line in f:
        k,t,wkb=json.loads(line)
        g=s.from_wkb(wkb)
        items[k]=(t,g if g.is_valid else g.buffer(0))
print(len(items),'features')

# The landward polygon follows the two sides of Suzhou Creek, then the west
# bank of the Huangpu. Use coordinates to find breakpoints after a GIS refresh.
shore=course['water'][0]
def ix(x,z):
    return min(range(len(shore)),key=lambda i:(shore[i][0]-x)**2+(shore[i][1]-z)**2)
n=ix(-63,-2246)
start=ix(-1243,-1524)
end=ix(-83,2458)
bank=Polygon([[-4750,-4200],[900,-4200],*shore[n:-1],*shore[:end+1],[-4100,2650]]).buffer(0).difference(water)
bank=s.set_precision(bank,.05)
s.prepare(bank)
old=load(data/'city.json')['b']
used=set(r[0] for r in old)|city.dedicated
route=LineString(course['route'])
coastline=LineString(shore[n:-1]+shore[:end+1])
buildings=[(k,t,g) for k,(t,g) in items.items() if k[0] in 'rw' and ('building' in t or 'building:part' in t) and t.get('building') not in ['roof','tent'] and t.get('location')!='underground' and not t.get('layer','0').startswith('-')]
cb=[(k,t,g) for k,(t,g) in items.items() if k[0]=='c']
ci=s.STRtree([g for k,t,g in cb])
oi=s.STRtree([g for k,t,g in buildings])
records=[]
meta={}
for k,t,g in buildings+cb:
    if k in used or g.area<72 or not bank.contains(g.centroid): continue
    if 'building:part' in t and not (t.get('height') or t.get('building:levels')):continue
    dist=route.distance(g)
    if dist>4400 or g.intersection(water).area>.03*g.area: continue
    if k[0]=='c':
        if t.get('height',0)<13 or g.area<150 or g.distance(water)<38: continue
        if any(buildings[i][2].intersection(g).area>.09*g.area for i in oi.query(g)):continue
        match=t
    else:
        score,i=max(((g.intersection(cb[i][2]).area,i) for i in ci.query(g)),default=(0,None))
        match=cb[i][1] if score>g.area*.08 else {}
    gap=g.distance(coastline)
    style,h,low,lvl,how=city.info(k,t,g,match,gap)
    if h<4 or h<=low: continue
    threshold=6 if gap<145 else 15 if gap<380 else 38 if gap<700 else 63 if gap<1320 else 98 if gap<2100 else 145
    if h<threshold:continue
    if gap<58 and not t.get('name') and h>25 and how not in ('height','levels'):continue
    for p in s.get_parts(s.set_precision(g.simplify(.48 if gap<160 else 1.7),.1)):
        if not isinstance(p,Polygon) or p.area<40: continue
        p=s.orient_polygons(p)
        rings=[city.flat(p.exterior)]+[city.flat(ring) for ring in p.interiors if Polygon(ring).area>70]
        records.append([k,style,h,low,lvl,how,round(dist),rings])
        if t.get('name'):meta[k]=t['name']
print('extra',len(records),Counter(r[5] for r in records),Counter(r[0][0] for r in records))
print('tallest',[(meta.get(r[0],r[0]),r[2]) for r in sorted(records,key=lambda r:-r[2])[:26]])
# Preserve the quay/floating docks and station outlines separately.
survey=load(root/'cache'/'survey.json')
piers=[]
for k,(t,c) in survey.items():
    if t.get('man_made')!='pier': continue
    l=LineString(c)
    if l.length<18 or l.distance(coastline)>74 or l.centroid.y>2325:continue
    if -1670<l.centroid.y<-520 and l.centroid.x>-1000:continue
    piers.append([k,c])
def footprint(k):
    return [[round(x,2),round(z,2)] for x,z in max(s.get_parts(items[k][1]),key=lambda p:p.area).exterior.coords[:-1]]
sites={k:footprint(k) for k in ['w524424597','w524424600','w524424604','w160033736','w440730276']}
quay=[shore[start:ix(-1101,-542)+1],shore[ix(-1101,-542):ix(-12,584)+1],shore[ix(-12,584):end+1],shore[n:]+shore[1:ix(-1357,-1751)+1]]
print('docks',len(piers),[k for k,c in piers])
result=dict(b=records,sites=sites,piers=piers,quay=quay,names=meta)
assert not (used & {r[0] for r in records})
(data/'puxi.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')),encoding='utf8')

