# Alpine

Personal skiing and snowboarding companion for iPhone; Apple Watch planned.

**0.2.0 · Stage 2: Resort maps**

The five-tab React Native app now includes a MapLibre map of Tignes–Val d’Isère using a dated, licensed OpenStreetMap regional extract. Pistes, lifts, facilities, place names and context geometry are bundled; browse, zoom, search, filter and select features. No tracked location, route suggestions, or live opening status are provided. An unimported source displays a truthful unavailable state, never fabricated map data.

## iPhone-only preview

The owner can open the iOS preview in SDK 58-compatible Expo Go, via the update link published by the manual **Stage 2 iPhone preview** GitHub Actions workflow. No local computer required. See [deployment](docs/DEPLOYMENT.md). This is not a signed standalone app.

## Development

Node.js 24 LTS, npm 11, Expo Go compatible with SDK 58 (or macOS/Xcode simulator):
 
```sh
npm ci
npm start
```

Postinstall embeds the pinned MapLibre runtime locally; no CDN or live tile service is required. Use `npm run web` for development web checks, `npm run ios` on a Mac. All package versions are locked. If Expo Go has a different SDK, see [Expo version compatibility](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/).

### Checks

```sh
npm run typecheck
npm test
python3 tests/import_resort_test.py
npm run check:deps
npm run build:web
npx playwright install chromium
npm run test:web
npm run build:ios
```

Browser tests exercise the real exported app with external requests blocked at 390px and 320px; set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` if using an existing executable. Dependency validation is less authoritative with `EXPO_OFFLINE=1`. iOS export is a JS bundle, not an IPA. See [testing](docs/TESTING.md).

## Map data and offline design

[MAPS.md](docs/MAPS.md) documents data provenance, attribution, reproduction, licence and coverage limits. The original compressed OSM extract and query are retained with the distributed pack when imported. The bundled map renders locally without remote tile downloads after the update loads. Expo Go itself may still need connectivity to retrieve or relaunch a cloud preview. Stage 3 will add durable local resort management and SQLite.

## Structure

- `src/app/`: Expo Router five sections; Map functional, other sections explicitly incomplete.
- `src/components/`, `src/theme/`: reusable minimalist UI and typography.
- `src/maps/`: typed renderer-independent resort pack, local MapLibre HTML/renderer, native WebView and development web adapter.
- `src/maps/data/`: dated GeoJSON pack.
- `data/sources/`: source query and original compressed dataset (once imported).
- `scripts/import-resort.py`: deterministic data transformation, rejects incomplete responses.
- `scripts/generate-map-runtime.mjs`: creates ignored local runtime asset from locked package.
- `tests/` / `scripts/web-smoke.mjs`: data, type, and interaction checks.
- `docs/`: stage gates, test evidence, deployment, map licence and attribution.

## Next stage

[Roadmap](docs/ROADMAP.md). Stage 1 was opened successfully on the owner's iPhone. Stage 2 adds maps; owner physical iPhone confirmation is required. Statistics, Navigation, Friends and Activity remain honest placeholders. No SQLite, GPS tracking, sharing, routing, Apple Watch or HealthKit yet. Await approval before Stage 3: local database, downloaded maps and offline state handling.
