#!/usr/bin/env python3
"""Transform a dated Overpass JSON extract into Alpine's renderer-independent GeoJSON.
No network access, no invented geometry, and no operating-status inference.
"""
import argparse
import json
import math
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESORT = {
    "id": "fr-tignes-val-disere", "name": "Tignes–Val d’Isère", "country": "FR",
    "region": "Savoie, France", "difficultyConvention": "europe",
    # Viewport/coverage bounds, not the official resort boundary.
    "bounds": [6.805, 45.365, 7.115, 45.520],
    "viewBounds": [6.865, 45.405, 7.065, 45.505],
}
LIFTS = {"cable_car", "gondola", "chair_lift", "mixed_lift", "drag_lift", "t-bar", "j-bar", "platter", "rope_tow", "magic_carpet", "funicular"}
DIFFICULTIES = {"novice", "easy", "intermediate", "advanced", "expert", "freeride", "extreme"}
AMENITIES = {"restaurant", "cafe", "fast_food", "toilets", "shelter", "first_aid", "parking", "hospital", "clinic", "pharmacy"}
TOURISM = {"alpine_hut", "information", "viewpoint"}
PLACES = {"town", "village", "hamlet", "locality"}
BOUNDS = RESORT["bounds"]

def coord(obj):
    if not isinstance(obj, dict):
        return None
    lon, lat = obj.get("lon"), obj.get("lat")
    if not isinstance(lon, (int, float)) or not isinstance(lat, (int, float)) or not (math.isfinite(lon) and math.isfinite(lat)) or not (-180 <= lon <= 180 and -90 <= lat <= 90):
        return None
    return [round(lon, 6), round(lat, 6)]

def paths(geometry):
    result, current = [], []
    for obj in geometry or []:
        p = coord(obj)
        if p is None:
            if len(current) >= 2:
                result.append(current)
            current = []
        elif not current or p != current[-1]:
            current.append(p)
    if len(current) >= 2:
        result.append(current)
    return result

def in_bounds(p):
    return BOUNDS[0] <= p[0] <= BOUNDS[2] and BOUNDS[1] <= p[1] <= BOUNDS[3]

def intersects(line):
    # Keep original vertices (a way may straddle the extract boundary).
    return any(in_bounds(p) for p in line)

def line_length_m(line):
    total = 0.0
    for a, b in zip(line, line[1:]):
        lon1, lat1, lon2, lat2 = map(math.radians, (*a, *b))
        h = math.sin((lat2-lat1)/2)**2 + math.cos(lat1)*math.cos(lat2)*math.sin((lon2-lon1)/2)**2
        total += 2*6371008.8*math.asin(math.sqrt(min(1, max(0, h))))
    return round(total)

def name(t, piste=False):
    return (t.get("piste:name") or t.get("name") or t.get("piste:ref") or t.get("ref") or "") if piste else (t.get("name") or t.get("ref") or "")

def point_center(e):
    if e["type"] == "node":
        return coord(e), False
    points = [p for line in paths(e.get("geometry")) for p in line]
    if not points:
        points = [p for m in e.get("members", []) for ln in paths(m.get("geometry")) for p in ln]
    if not points:
        return None, True
    # Bounding-box centre is explicitly approximate; not a mapped entrance.
    return [round((min(p[i] for p in points)+max(p[i] for p in points))/2,6) for i in (0,1)], True

def make_pack(raw):
    if raw.get("remark"):
        raise ValueError("Overpass returned an incomplete result: " + raw["remark"])
    source = raw.get("osm3s", {})
    timestamp = source.get("timestamp_osm_base")
    if not timestamp or "ODbL" not in source.get("copyright", ""):
        raise ValueError("Source timestamp/licence missing")
    elements = raw.get("elements")
    if not isinstance(elements, list):
        raise ValueError("No elements")
    inherited = defaultdict(list)
    for e in elements:
        t = e.get("tags", {})
        if e["type"] == "relation" and "downhill" in t.get("piste:type","").split(";"):
            for m in e.get("members", []):
                if m.get("type") == "way":
                    inherited[m["ref"]].append(t)
    features = []
    seen = set()
    counts=Counter()
    def add(e, kind, subtype, geometry, t, label="", **extra):
        osm_id = f'{e["type"]}/{e["id"]}'
        key = f"{osm_id}:{kind}"
        if key in seen:
            raise ValueError("Duplicate feature " + key)
        seen.add(key)
        props = {"id":key,"osmId":osm_id,"kind":kind,"subtype":subtype,"name":label, **extra}
        features.append({"type":"Feature","id":key,"properties":props,"geometry":geometry})
        counts[kind] += 1
    for e in elements:
        t = e.get("tags", {})
        lines = paths(e.get("geometry"))
        if e["type"] == "way" and lines and any(intersects(line) for line in lines):
            rels = inherited[e["id"]]
            # Only inherit unambiguous tags from a downhill relation.
            inh = {}
            for k in ("piste:name","name","piste:difficulty","piste:ref","ref","piste:grooming"):
                vals = {r[k] for r in rels if r.get(k)}
                if len(vals) == 1:
                    inh[k] = vals.pop()
            pt = {**inh, **t}
            is_piste = "downhill" in t.get("piste:type","").split(";") or bool(rels)
            # Polygon piste areas aren't implied centerlines. Exclude from line geometry.
            length_m = sum(line_length_m(line) for line in lines)
            if length_m > 0 and is_piste and t.get("area") != "yes" and not (len(lines) == 1 and lines[0][0] == lines[0][-1]):
                difficulty = pt.get("piste:difficulty", "unknown")
                if difficulty not in DIFFICULTIES:
                    difficulty = "unknown"
                geom = {"type":"LineString","coordinates":lines[0]} if len(lines)==1 else {"type":"MultiLineString","coordinates":lines}
                add(e,"piste",difficulty,geom,pt,name(pt,True),
                    lengthM=length_m,
                    grooming=pt.get("piste:grooming",""), reference=pt.get("piste:ref",pt.get("ref","")))
            lift = t.get("aerialway") or ("funicular" if t.get("railway") == "funicular" else "")
            if lift in LIFTS and length_m > 0:
                geom = {"type":"LineString","coordinates":lines[0]} if len(lines)==1 else {"type":"MultiLineString","coordinates":lines}
                add(e,"lift",lift,geom,t,name(t),lengthM=length_m)
            natural=t.get("natural")
            if natural in {"water","wood","glacier"} or t.get("landuse") == "forest":
                subtype=natural if natural in {"water","wood","glacier"} else "wood"
                if len(lines)==1 and len(lines[0])>=4 and lines[0][0]==lines[0][-1]:
                    add(e,"area",subtype,{"type":"Polygon","coordinates":[lines[0]]},t,name(t))
            if t.get("highway") or t.get("waterway"):
                subtype="waterway" if t.get("waterway") in {"river","stream"} else "road" if t.get("highway") in {"primary","secondary","tertiary","residential","unclassified","living_street"} else ""
                if subtype:
                    geom={"type":"LineString","coordinates":lines[0]} if len(lines)==1 else {"type":"MultiLineString","coordinates":lines}
                    add(e,"context",subtype,geom,t,name(t))
        marker = ("station" if t.get("aerialway")=="station" else
                  t.get("amenity") if t.get("amenity") in AMENITIES else
                  t.get("tourism") if t.get("tourism") in TOURISM else
                  "village" if t.get("place") in PLACES else
                  "peak" if t.get("natural")=="peak" else None)
        if marker:
            p,approx = point_center(e)
            if p and in_bounds(p):
                details={}
                if approx: details["approximate"]=True
                if t.get("ele"):
                    try:
                        altitude=float(t["ele"])
                        if math.isfinite(altitude) and 0 <= altitude < 9000:
                            details["elevationM"]=round(altitude)
                    except (ValueError,TypeError): pass
                add(e,"marker",marker,{"type":"Point","coordinates":p},t,name(t),**details)
    if counts["piste"] < 30 or counts["lift"] < 15 or counts["marker"] < 20:
        raise ValueError(f"Implausibly incomplete resort extract: {dict(counts)}")
    features.sort(key=lambda f:f["properties"]["id"])
    return {"schemaVersion":1, "resort":RESORT,"source":{"name":"OpenStreetMap contributors","license":"ODbL 1.0","licenseUrl":"https://www.openstreetmap.org/copyright","timestamp":timestamp,"coverage":"Regional extract; may contain nearby features, incomplete or outdated. No live opening status.","sourceUrl":"https://overpass-api.de/api/interpreter"},
            "counts":dict(counts),"geojson":{"type":"FeatureCollection","features":features}}

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("input",type=Path)
    parser.add_argument("--output",type=Path,default=ROOT/"src/maps/data/tignes-val-disere.json")
    args=parser.parse_args()
    pack=make_pack(json.loads(args.input.read_text()))
    args.output.parent.mkdir(parents=True,exist_ok=True)
    temp=args.output.with_suffix(".tmp")
    temp.write_text(json.dumps(pack,ensure_ascii=False,separators=(",",":"))+"\n")
    temp.replace(args.output)
    print(pack["source"]["timestamp"],pack["counts"],args.output.stat().st_size,"bytes")

if __name__=="__main__":
    main()
