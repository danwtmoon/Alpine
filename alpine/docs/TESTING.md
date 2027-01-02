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

### Dependency advisory assessment

`npm audit --omit=dev` reports three moderate package findings in the existing Expo dependency chain: `expo@58.1.5` → `@expo/fingerprint@0.22.0` → `minimatch@10.2.6`. The lockfile baseline already contained this chain; adding `expo-sqlite` did not introduce it. The three npm entries represent two underlying advisories:

- GHSA-g3hv-75wg-m249 affects minimatch versions before 11.0.1. The described resource-exhaustion path needs attacker-controlled glob input and `optimizationLevel >= 2`; the fingerprint package defaults to level 1. Its use is build tooling, and no attacker-controlled pattern path was identified in Alpine's shipped app.
- GHSA-c859-jr93-m5j4 affects minimatch through 11.0.7. It requires security-sensitive use of `minimatch.escape()` on untrusted text. No such call was found in the locked fingerprint package or Alpine runtime.

No safe SDK 58-compatible upstream fix is currently available: Expo 58.1.5 permits fingerprint 0.22.x, whose dependency range is `minimatch ^10.2.6`; the registry has no newer minimatch 10.x release, while the advisory fixes are in minimatch 11.x. Fingerprint 0.23.x is outside Expo 58's declared range and still depends on the affected minimatch 10 range. No override or forced upgrade was applied. Residual risk is limited to Expo's build tooling under the advisory-specific preconditions; revisit when Expo publishes a compatible update.

## Stage 3 atomic migrations — issue #7

Environment: Linux x86-64, Node 24.24.0. After `npm ci`, `npm run check` passed (14 tests), `python3 tests/import_resort_test.py` passed (7 tests), web and iOS exports passed, and `npm run test:web` passed at 390px and 320px. Expo dependency validation used its local bundled version map because the versions endpoint was unreachable; it is not an online check.

Migration tests cover exclusive transactional application, repeated and concurrent initialization, rollback after a partially applied migration, rejection of a newer schema without modification, and persistence after database reopen. Physical iPhone Expo Go/native SQLite open and restart checks remain mandatory at the Stage 3 acceptance milestone before release.

## Stage 3 resort repository — issue #8

The dated Tignes–Val d’Isère pack validates schema, resort identity, dated source provenance and a non-empty GeoJSON FeatureCollection before any write. Replacement uses an exclusive transaction and SQL upsert semantics; a validation or transaction failure leaves the previous row intact. Retrieval rejects malformed JSON or invalid stored payloads instead of returning fabricated map data.

### Stage 3E offline recovery (#10)

The native app opens SQLite at startup. A matching cached map is read without a write.
Missing, outdated or damaged cache content is replaced from the bundle. A storage
failure leaves the bundle available and offers retry on Map. Activity reports the
unfinished session without starting tracking. Web uses a bundled preview only.

Automated coverage includes file-backed SQLite reopen, active and paused session
recovery, read-only cache reuse, damaged cache repair and browser interactions
with non-local HTTP requests blocked. Local dependency validation used Expo offline
mode. Web and iOS exports are bundles only.

Physical iPhone checks remain open under #11. Open the app and wait for OFFLINE MAP.
Turn on Airplane Mode, fully close and reopen the app, zoom and search the map,
then check Activity. Restore connectivity afterwards. Record any storage warning
without sharing personal data. A cached map can be rebuilt, so seeing it alone
does not prove persistence. Engineering must independently verify native foreign
keys and unchanged stored data across restart with synthetic test data. If Expo Go
cannot reload its development bundle offline, record this separately.

### Stage 3F acceptance (#11)

Use the reviewed development build in compatible Expo Go on a physical iPhone.
The check is available on native development builds only. Do not publish an update
or use real session data for this test.

1. Open Map and wait for OFFLINE MAP. Open Activity and tap **Check local storage**.
   Expect **Storage checks passed**. Note the map code privately.
2. Turn on Airplane Mode with Wi-Fi off. Close Alpine completely, then open it
   again. Try zoom, map search, filters and feature details.
3. Repeat the Activity check. The same map code must appear. If Expo Go needs
   its development server, mark the offline restart blocked. Restore connectivity
   and repeat a full restart separately for persistence.
4. Restore normal connectivity. Report the build revision, iOS and Expo Go versions,
   pass/fail for each check and whether the code matched. Omit the code, device
   identifiers, personal details and locations. Report errors without screenshots
   containing private information.

The code represents the persisted resort import timestamp. Seeding the same bundle
again produces a different code. The check reads the foreign key setting on both
connections and requires a valid insert followed by rejection of a missing parent
on the private writer. Temporary tables disappear when the connection closes.
It never creates a session or collects a location. A failed check or missing
physical evidence blocks release.

#### Review at integration base 6a87eed

- The #19 tree matches the independently reviewed head 6365ad4. #19 and the
  acceptance changes preserve the lockfile, app permissions, workflows, dataset
  and attribution. Expo and expo-sqlite declare MIT, MapLibre GL BSD-3-Clause.
  The dependency advisory assessment above still applies.
- No completed hosted audit was verified on the historical audit branch. Its
  workflow is private-only. A bounded local scan of locally reachable history at
  the integration base used the script from 2b10e55 with doubled regex and archive
  escapes corrected in a temporary copy. It inspected 58 commits, 119 blobs and
  68 archive members. No token, private key, credential assignment or preview link
  pattern matched. Email-like matches remain unclassified. This is a limited
  pattern check, not clearance for publication or an audit of every remote ref.
- Native acceptance remains pending. Browser and SQLite tests cannot certify
  physical hardware, iOS process restart or Expo Go offline bundle availability.
