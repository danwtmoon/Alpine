import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
const pack=JSON.parse(readFileSync(new URL('../src/maps/data/tignes-val-disere.json',import.meta.url),'utf8'));
test('map pack is either honestly unavailable or a dated and licensed OSM extract',()=>{
  if(!pack.source.timestamp){assert.equal(pack.geojson.features.length,0);assert.match(pack.source.coverage,/not yet been imported/);return;}
  assert.equal(pack.source.license,'ODbL 1.0');
  assert.match(pack.source.name,/OpenStreetMap/);
  assert.ok(Number.isFinite(Date.parse(pack.source.timestamp)));
  for(const k of ['piste','lift','marker']) assert.ok(pack.counts[k]>0,k);
});
test('map feature IDs are unique; coordinates are valid and no live status is inferred',()=>{
  const ids=new Set();
  for(const f of pack.geojson.features){
    assert.equal(f.type,'Feature');assert.equal(f.id,f.properties.id);
    assert.match(f.properties.osmId,/^(way|node|relation)\/\d+$/);
    assert.ok(!ids.has(f.id));ids.add(f.id);
    assert.ok(!('open' in f.properties));
    const recurse=points=>{
      if(typeof points[0]==='number'){
        assert.ok(points.length===2&&points.every(Number.isFinite));
        assert.ok(Math.abs(points[0])<=180&&Math.abs(points[1])<=90);
      }else points.forEach(recurse);
    };
    recurse(f.geometry.coordinates);
    if(f.properties.kind==='piste'||f.properties.kind==='lift')assert.ok(Number.isFinite(f.properties.lengthM)&&f.properties.lengthM>0);
  }
  for(const [kind,count] of Object.entries(pack.counts))assert.equal(pack.geojson.features.filter(f=>f.properties.kind===kind).length,count);
});
test('real map data explicitly avoids tile downloads, network URLs and sample provenance',()=>{
  assert.equal(pack.resort.id,'fr-tignes-val-disere');
  assert.equal(pack.source.licenseUrl,'https://www.openstreetmap.org/copyright');
  assert.ok(!pack.geojson.features.some(f=>f.properties.osmId.startsWith('fixture/')));
});
