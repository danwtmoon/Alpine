# Stage 2: maps and geographic data

## Renderer and format

MapLibre GL JS 6.23.1 (BSD-3-Clause, see [licence](licenses/MapLibre-GL-JS.txt)) renders the local GeoJSON in react-native-webview 14.0.1 (Expo SDK 58 compatible). MapLibre Native needs a custom native build and does not work in Expo Go; choose a WebView here to retain the owner's computer-free preview. The renderer and pack are separate so a future native build can reuse the geographic data. Only local runtime code, CSS and GeoJSON are used; no CDN, analytics, external glyph, terrain or tile service. WebGL-capable devices are required. Native WebView behaviour and performance need physical-device testing.

## Data and attribution

- Primary source: OpenStreetMap contributors, Open Database License 1.0 ([copyright and licence](https://www.openstreetmap.org/copyright)). Attribution is visible inside the map and on the screen. The source timestamp and bounded coverage are visible in the pack/app.
- Query: [regional Overpass query](../data/sources/tignes-val-disere.overpassql), bbox 45.345,6.790,45.540,7.175. The smaller display coverage is not an official resort boundary.
- Source response is preserved as `data/sources/tignes-val-disere.osm.json.gz` when the deployment importer runs; the derived GeoJSON database is also ODbL 1.0. Both can be obtained from the private repo; any recipient of the map/database may request the corresponding data under ODbL. Do not apply restrictive terms to the OSM data. MapLibre's software licence is separate.
- Import: `gzip -dc data/sources/tignes-val-disere.osm.json.gz > /tmp/tignes.osm.json`, then `python3 scripts/import-resort.py /tmp/tignes.osm.json`. Import rejects missing timestamp/licence, incomplete Overpass responses and implausibly sparse extracts. Keep the source and original query with each imported pack.
- European piste colours: green novice, blue easy, red intermediate, black advanced (white outline for dark map); purple expert/extreme, amber freeride, grey unknown. Lifts are dashed. Names and difficulty use source tags where available; unambiguous downhill relation tags can supplement ways. Approximate distance is horizontal mapped segment length, not whole piste, lift cable length, or actual ski distance. Area markers are bounding-box centres, not necessarily entrances.
- Coverage only includes mapped features and selected context lines/polygons. Adjacent areas can appear; missing or stale pistes and facilities are possible. Polygon pistes are not invented centre lines. No terrain elevation surface, official resort panorama, weather or live status. Not safe to use as a primary navigation or avalanche safety tool; check resort signage and current official information.

## Other sources checked

- [OpenSkiMap / OpenSkiData](https://openskimap.org/) ([data repository](https://github.com/russellporter/openskimap.org)): useful ODbL ski-specific curated world data, including multiple attribution sources. Review the upstream terms for data downloads and restrictions on direct tile consumption before integrating. Not used in this release: regional raw OSM extraction is smaller and maintains precise provenance. Consider for later international coverage.
- [OpenSnowMap](https://www.opensnowmap.org/): ski-specific OSM maps, potential offline source subject to the specific offline dataset/hosting licence and cost; not used now.
- [OSM tile usage policy](https://operations.osmfoundation.org/policies/tiles/): standard public raster tile service prohibits bulk/offline download. No standard OSM tiles downloaded. Bounded Overpass request is used once; respect [Overpass usage guidelines](https://dev.overpass-api.de/overpass-doc/en/preface/commons.html) for updates.

## Offline direction

Stage 2 ships a small data pack and map assets as part of the app bundle. No Internet is required for the renderer once loaded. Expo Go may need network to retrieve a preview or launch it cold. Stage 3 will implement durable SQLite/cache metadata, resort pack download/import and update integrity, saved destinations, and offline state. Future terrain/basemaps must have explicit redistribution and offline rights. No paid provider is enabled.
