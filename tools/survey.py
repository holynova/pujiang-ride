import osmium as o,shapely as s,pyproj,json
from pathlib import Path
from shapely.geometry import LineString
import sys
tr=pyproj.Transformer.from_crs('EPSG:4326','+proj=tmerc +lat_0=31.23 +lon_0=121.5 +k=1 +ellps=WGS84 +units=m',always_xy=True)
def convert(x,y):
    e,n=tr.transform(x,y)
    return e,-n
if __name__=='__main__':
    f=Path(sys.argv[1] if len(sys.argv)>1 else '../huamu/cache/shanghai-latest.osm.pbf')
    region=s.box(121.474,31.19,121.535,31.253)
    ways={}
    for w in o.FileProcessor(f).with_locations():
        if not w.is_way() or not any(k in w.tags for k in ['highway','waterway','water','natural','man_made','leisure','landuse','barrier']):continue
        if len(w.nodes)<2:continue
        if not any(121.47<p.lon<121.54 and 31.18<p.lat<31.26 for p in (w.nodes[0],w.nodes[-1],w.nodes[len(w.nodes)//2])) and 'water' not in w.tags and 'natural' not in w.tags:continue
        g=LineString([(p.lon,p.lat) for p in w.nodes])
        if g.intersects(region):
            ways[w.id]=[dict(w.tags),[[round(x,2),round(z,2)] for x,z in s.transform(g,convert,interleaved=False).coords]]
    Path('cache').mkdir(exist_ok=True)
    Path('cache/survey.json').write_text(json.dumps(ways,ensure_ascii=False),encoding='utf8')
    print('ways',len(ways))
    for k,(t,c) in ways.items():
        if t.get('highway')=='cycleway' or t.get('bicycle')=='designated' or t.get('water')=='river' or t.get('name') in ['黄浦江','塘桥渡口']:
            print(k,c[0],c[-1],round(LineString(c).length),t.get('highway'),t.get('name'),t.get('surface'),t.get('water'))

