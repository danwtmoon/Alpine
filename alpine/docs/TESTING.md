# Stage 1 verification — 31 December 2026

Environment: Linux x86-64, Node 24.24.0, npm 11.21.3. A fresh project was created; there were no prior files or repository. The published Expo SDK 58 default template and Expo bundled native module version metadata were inspected. Actual installed versions: Expo 58.1.5, Router 58.1.2, React Native 0.88.2, React 19.3.0, TypeScript 6.0.3.

| Check | Result |
|---|---|
| Dependency install + lockfile | Passed |
| `npm ls --depth=0` | Passed (no missing or invalid direct dependencies) |
| `npm run typecheck` | Passed |
| `npm test` | 4 passed: route contract, truthful placeholder contract, sample map disclaimer, text contrast |
| `npm run check:deps` (online) | Blocked by network socket hang up; rerun on a normal network |
| `EXPO_OFFLINE=1 npm run check` | Passed with Expo's offline-validation warning; not a substitute for the online dependency check |
| `EXPO_OFFLINE=1 npm run build:web` | Passed, exported web application |
| `EXPO_OFFLINE=1 npm run build:ios` | Passed, exported Hermes iOS JS bundle and assets |
| `npm run test:web` with local Chromium | Passed at 390×844 and 320×667: all five tabs, two Map shortcuts, direct route, unknown-route recovery, minimum 44px tab targets, tab-label containment, horizontal overflow, no uncaught browser errors |
| Visual web checks | Map and Statistics reviewed at 390×844. Shortcut row layout and tab-bar label clearance were corrected, re-exported, and retested. |

Two initial TypeScript errors relating to a changed Router tab option and icon color type were resolved before the final checks. The preinstalled Chromium launcher had no browser binary and the standard Playwright download was denied by the network. For the final browser test, Chromium was provisioned from a maintained npm-distributed Linux headless Chromium package in a temporary directory, using Playwright 1.62.1 and the documented custom executable option. That temporary package is not part of Alpine's dependencies.

Non-blocking tooling messages: the environment's npm proxy configuration generated a warning, Node warned about inferring module type for the isolated TypeScript test imports, and Metro reported a terminal-color environment variable warning. No app runtime browser errors were seen.

## Outstanding checks

- Launch on an actual iPhone with matching Expo Go, or on macOS in an iOS simulator.
- Verify safe areas, VoiceOver, dynamic type, tab-bar interactions, visual contrast outdoors, and portrait layout on real iPhone hardware.
- Re-run the online dependency validation; no claim that the offline check can replace it.
- No signed .ipa was built. The iOS bundle export proves Metro/Hermes bundling, not native compilation, signing or installation.
- Offline resort data, SQLite, GPS, routing, friends, watchOS, HealthKit and exports are not implemented and have not been tested.

Stage 1 implementation is complete, subject to the above native-device and online checks. Stage 2 remains gated by owner approval.

## Stage 1 preview preparation

- SDK-compatible `expo-updates` 58.0.25 added for publishing the preview.
- TypeScript, four foundation tests, offline SDK-dependency check and iOS Hermes bundle export passed after the dependency change.
- The GitHub Actions workflow is manual only. Its YAML was parsed locally; its authenticated remote publish and physical iPhone launch are still pending.

## Stage 1 device preview follow-up

GitHub Actions completed the online dependency check and Expo Go iOS preview publish; the owner confirmed it opened successfully on iPhone.

## Stage 2 verification

- Local strict TypeScript, 7 Node tests and 5 Python importer tests passed. The missing-pack state is explicitly tested; deployment rejects it before publishing.
- Local map renderer interaction tests (temporary clearly test-only fixture, not the shipped data) passed at 390px and 320px: zoom, search, selection of three feature types, filters, reset, tab transitions/deep links and missing-route recovery with external requests blocked.
- Real OSM extract imported and checked by the Stage 2 preview workflow; refer to that workflow run for actual-source counts, timestamp, data tests, exported-app interaction checks and publishing status.
- Physical iPhone WebView map performance, pinch gestures, safe areas, legibility and airplane-mode use after preview load remain owner tests. No claim of reliable cold offline launch in Expo Go.

## Stage 3 SQLite adapter — issue #6

Environment: Linux x86-64, Node 24.24.0. `npm ci`, `npm run check` (10 tests), `python3 tests/import_resort_test.py` (7 tests), `npm run build:web`, and `npm run build:ios` passed. Expo's dependency check used its bundled local version map because its well-known versions endpoint was unreachable; the check reported dependencies up to date but is not an online validation. `npm run test:web` passed at 390px and 320px using the installed `/usr/bin/google-chrome`.

The iOS export is a JavaScript bundle, not a native build, signed app or device test. SQLite opening is explicitly limited to iOS and Android; web and other platforms reject with `UnsupportedSQLitePlatformError`. Native database open, foreign-key enforcement and restart persistence still require device verification.
