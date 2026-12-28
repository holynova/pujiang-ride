from pathlib import Path
"""Generate clipped OSM / CBMF city data for the Huangpu River ride."""
import re, json, gzip
import osmium as osm
import pyproj, pyogrio
import shapely as s
from shapely.geometry import box,LineString,Polygon
from collections import Counter

base = Path(__file__).resolve().parents[1]
source = base.parent/'huamu'/'cache'
temp = base/'.city-cache'
temp.mkdir(exist_ok=True)
bbox = (121.475,31.198,121.528,31.25)
crs = '+proj=tmerc +lat_0=31.23 +lon_0=121.5 +k=1 +ellps=WGS84 +units=m'
project = pyproj.Transformer.from_crs('EPSG:4326',crs,always_xy=True).transform
def xz(g):
    def apply(x,y):
        east,north=project(x,y)
        return east,-north
    return s.transform(g,apply,interleaved=False)
region = xz(box(*bbox))
def extract():
    geom = osm.geom.WKBFactory()
    for w in osm.FileProcessor(str(source/'shanghai-latest.osm.pbf')).with_areas():
        if w.is_node() or w.is_relation(): continue
        if w.is_area():
            if not ('building' in w.tags or 'building:part' in w.tags or w.tags.get('natural')=='water'):continue
            if not w.num_rings()[0]:continue
            r = next(w.outer_rings())[0]
            if not (121.45<r.lon<121.56 and 31.17<r.lat<31.30):continue
            try:g=s.from_wkb(geom.create_multipolygon(w))
            except RuntimeError:continue
            key=('w' if w.from_way() else 'r') + str(w.orig_id())
        elif w.is_way() and w.tags.get('highway') in ('trunk','primary','secondary','tertiary','residential','unclassified','pedestrian','service'):
            r=w.nodes[0]
            if not r.location.valid() or not (121.45<r.lon<121.56 and 31.17<r.lat<31.30):continue
            try:g=s.from_wkb(geom.create_linestring(w))
            except RuntimeError:continue
            key='l'+str(w.id)
        else:continue
        p=xz(g)
        if p.intersects(region):
            yield key,dict(w.tags),s.to_wkb(p,hex=True)
    _,table=pyogrio.read_arrow(source/'Shanghai.gdb',bbox=bbox)
    for d in table.to_pylist():
        p=xz(s.from_wkb(d['SHAPE']))
        yield 'c'+str(int(d['ID'])),dict(height=d['Height'],use=d['class_pred']),s.to_wkb(p,hex=True)

def read():
    cache=temp/'gis.json.gz'
    sources=[source/'shanghai-latest.osm.pbf',source/'Shanghai.gdb',Path(__file__)]
    if not cache.exists() or any(f.stat().st_mtime>cache.stat().st_mtime for f in sources):
        data = list(extract())
        with gzip.open(cache,'wt',encoding='utf-8') as f:json.dump(data,f,ensure_ascii=False)
    with gzip.open(cache,'rt',encoding='utf-8') as f:data=json.load(f)
    for key,tag,wkb in data:
        g=s.from_wkb(wkb)
        yield key,tag,g if g.is_valid else g.buffer(0)

# Separate models cover the main landmarks and the three ferry terminals.
dedicated = set('w10691100 w40778038 w40778072 w165792123 w376075961 w803292747 w189577232 w178407318 r2380996 w178407323 w178407326 w178407328 w178407330 w178407333 w10639412 w841612871 w989307254'.split())
gold = set('w520990200 w520990198 w520990199'.split())
tomson = {'w964405391':44,'w964405392':44,'r12966760':40,'r12966761':40}
arch = {f'w142969737{i}' for i in range(4)} | {'w1429697369','r19600209','r19600210','r19600211'}
# Restrict podium shells to their lower floors when OSM includes a taller tower part.
art_heights = {'w164970992':23, 'w520990202':12, 'w520990201':33, 'w40779113':33,
               'w165166856':15,'w165166879':15,'w164971470':24,'w448242492':34,
               'w964446762':24,'r6651434':22,'w964405397':9,'w164959124':10,
               'w964405396':9,'w964405398':10,'w964405399':11,'w520214798':25,
               'w255624910':10,'w520214805':30,'w520214806':30,'w520214802':63,
               'w979459682':36,'w673517961':12,'w732026539':21,'w307448822':30,
               'w964420090':8,'w964420088':8,'w964420091':7,'w964420074':6,
               'w964420103':7,'w964420104':7,'w964420112':8,'w964420099':7,
               'w964420100':6,'w189577223':8,'w515758765':9,'w515758786':9,
               'w964420121':75,'w964420122':75,'w964420123':75,'w964420124':10,
               'w964420126':75,'w964420127':75,'w964420128':75}
def number(v):
    m=re.match(r'[0-9.]+',str(v))
    return float(m[0]) if m else 0

def flat(ring):
    return [round(v*10) for xy in ring.coords[:-1] for v in xy]

def info(k,t,g,match,water_distance):
    x,z=g.centroid.coords[0]
    kind=t.get('building','yes')
    use=match.get('use')
    n=int(k[1:])
    home=kind in ('house','apartments','residential','dormitory') or (kind=='yes' and use=='Residential')
    bund= -1570<x<-1150 and -1490<z<-490 and water_distance<200
    floor=4.5 if bund else 3.12 if home else 3.95
    lvl=number(t.get('building:levels'))
    if k in art_heights:
        h,how,lvl=art_heights[k],'model',0
    elif k in tomson:
        h,how,lvl=round(153*tomson[k]/44),'reference',tomson[k]
    elif k in arch:
        h,how,lvl=(82 if k[0]=='r' else 68),'model',0
    elif k=='c520475':
        h,how,lvl=157.5,'reference',39
    elif k[0]!='c' and number(t.get('height')):
        h,how=number(t['height']),'height'
    elif lvl:
        h,how=lvl*floor,'levels'
    elif water_distance<39 and g.area<1550 and kind not in ('apartments','residential'):
        h,how=7.8,'model'
    elif number(match.get('height')):
        h,how=number(match['height']),'CBMF'
        if g.area<160 or kind in ('industrial','warehouse','house'):
            h,how=min(h,13),'model'
    else:
        h,how=floor*(2 if g.area<250 else 5 if g.area<1000 else 7),'model'
    if k in gold:style=8
    elif k=='w164970992':style=6
    elif k=='c520475':style=1
    elif k=='w732026539':style=2
    elif k in tomson:style=9
    elif k in arch:style=10
    elif bund:style=6
    elif kind in ('industrial','warehouse') or use=='Industrial':style=7
    elif k.startswith('w96442012'):style=5
    elif home:style=3+n%3
    elif h<13:style=11 if n%3 else 7
    elif k in ('w281580982','w281583582'):style=5
    else:style=n%3
    low=23 if k in gold else number(t.get('min_height'))
    return style,round(h,1),low,int(lvl or max(1,round(h/floor))),how

def assemble(items,route,water):
    records=[]
    buildings=[(k,t,g) for k,t,g in items if k[0] in 'rw' and ('building' in t or 'building:part' in t)
               and t.get('location')!='underground' and t.get('layer','0')[0]!='-' and t.get('building') not in ('roof','tent')]
    cb=[(k,t,g) for k,t,g in items if k[0]=='c']
    cb_index=s.STRtree([g for k,t,g in cb])
    osm_index=s.STRtree([g for k,t,g in buildings])
    river=s.union_all([water]+[g for k,t,g in items if t.get('natural')=='water' and g.area>1e6])
    custom=s.union_all([g for k,t,g in buildings if k in dedicated]).buffer(0.6)
    s.prepare(custom)
    corridor=route.buffer(3.12)
    s.prepare(corridor)
    hits=[]
    for k,t,g in buildings+cb:
        if k in dedicated or g.area<22:continue
        if custom.contains(g.centroid) and ('building:part' in t or k[0]=='c'):continue
        if 'building:part' in t and not (t.get('height') or t.get('building:levels')):continue
        d=route.distance(g)
        if d>2350 or (d>1350 and g.area<360) or (d>640 and g.area<100):continue
        if corridor.intersects(g):
            hits.append((k,t.get('name',''),round(g.area)))
            continue
        if k[0]=='c' and k!='c520475':
            if g.area<55 or d<42 or river.distance(g)<42:continue
            if any(buildings[i][2].intersection(g).area > g.area*.12 for i in osm_index.query(g)):continue
            m=t
        else:
            m={}
            if 'building:part' not in t and k[0]!='c':
                score,i=max(((g.intersection(cb[i][2]).area,i) for i in cb_index.query(g)),default=(0,None))
                if score>g.area*.08:m=cb[i][1]
        style,h,low,lvl,how=info(k,t,g,m,g.distance(river))
        if h<3 or h<=low or (d>1500 and h<40) or (d>900 and h<15) or (d>450 and h<8):continue
        simplify=.16 if d<200 else .55 if d<800 else 1.25
        for p in s.get_parts(s.set_precision(g.simplify(simplify),.1)):
            if p.geom_type!='Polygon' or p.area<15:continue
            if corridor.intersects(p):continue
            p=s.orient_polygons(p)
            rings=[flat(p.exterior)]+[flat(ring) for ring in p.interiors if Polygon(ring).area>20]
            records.append([k,style,h,low,lvl,how,round(d),rings])
    roads=[]
    road_masks={}
    for k,t,g in items:
        if k[0]!='l' or t.get('location')=='underground' or t.get('layer','0')[0]=='-' or t.get('bridge') or t.get('tunnel') or t.get('area')=='yes':continue
        kind=t['highway']
        width=number(t.get('width')) or {'trunk':14,'primary':12.5,'secondary':9,'tertiary':8,'residential':6.25,'pedestrian':5}.get(kind,4.5)
        if route.distance(g)>880:continue
        if width not in road_masks:
            road_masks[width]=s.union_all([route.buffer(width/2+4.4),water.buffer(width/2+1.7)])
        for line in s.get_parts(g.difference(road_masks[width]).simplify(.45)):
            if line.geom_type=='LineString' and line.length>4:
                roads.append([round(width,1),[round(v*10) for xy in line.coords for v in xy]])
    print('Suppressed inside route buffer:',hits)
    print('Buildings',len(records),'roads',len(roads),'footprints',Counter('CBMF' if r[0][0]=='c' else 'OSM' for r in records),'height',Counter(r[5] for r in records))
    print('Tallest:',sorted([(r[0],r[2]) for r in records],key=lambda r:-r[1])[:15])
    return dict(b=records,r=roads)

if __name__=='__main__':
    course=json.loads((base/'data'/'course.json').read_text(encoding='utf-8-sig'))
    path=LineString(course['route'])
    water=s.union_all([Polygon(r).buffer(0) for r in course['water']])
    out=base/'data'/'city.json'
    city=assemble(list(read()),path,water)
    shells=[Polygon([(x/10,z/10) for x,z in zip(r[7][0][::2],r[7][0][1::2])]) for r in city['b']]
    distance=min(g.distance(path) for g in shells)
    print('Minimum distance from a city wall to the ride centreline',round(distance,2),'m')
    assert distance>3 and not any(r[0] in dedicated for r in city['b'])
    out.write_text(json.dumps(city,ensure_ascii=False,separators=(',',':')),encoding='utf8')
    print(out,out.stat().st_size)
