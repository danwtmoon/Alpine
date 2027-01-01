# Alpine development roadmap

## Stage 1 decisions

- Empty Linux workspace; no repository or prior app was overwritten. Node 24.24.0 and npm 11.21.3 were available; no macOS, Xcode or connected Apple devices.
- Use stable Expo SDK 58, React Native 0.88.2, React 19.3 and Expo Router 58.1.2. Versions were checked against the published `expo-template-default@sdk-58` package, installed peer dependencies and Expo's bundled native module versions. The lockfile pins the actual resolution.
- Use JavaScript tabs from Expo Router, with no direct external React Navigation imports, so labels and dark styling are predictable. Native iPhone navigation and accessibility remain device-test gates.
- Use system typography, safe-area-context, and a set of reusable high-contrast design tokens. No continuous animations or sensors.
- Keep the Stage 1 fixture outside UI components; it contains no inferred geographic geometry or conditions. Tignes is the initial example because it is a relevant Alps resort, not an endorsed navigation dataset.
- Use Expo Go for the Stage 1 preview if its SDK matches. Native libraries will eventually require development builds and explicit device tests.
- Keep source and dependency lockfile. Do not commit generated bundles, dependency directories, signing material or .env files. Native directories are ignored only while they contain no manually maintained targets. Before Swift work, commit the generated/custom iOS project or establish a tested reproducible config-plugin workflow; never regenerate blindly.

References checked:
- https://docs.expo.dev/versions/latest/sdk/router/
- https://docs.expo.dev/router/advanced/tabs/
- https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/
- https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/

## Stages and acceptance gates

| Stage | Status | Acceptance gate |
|---|---|---|
| 1 Foundation | Complete; owner confirmed iPhone launch | Five functional routes; type checks; honest sample/unavailable states; bundle and interaction checks |
| 2 Maps | Implemented; actual data integration and iPhone preview verification | Maintained MapLibre integration; actual test resort geometry, interactions, attribution, legal offline map strategy; no fictitious live status |
| 3 SQLite and offline | Authorized; implementation in progress | Schema/migrations, local resort and session repositories, atomic writes, offline/restart checks; before Stage 3 release, verify SQLite open, foreign keys and persistence across restart on a physical iPhone |
| 4 GPS tracking | Not started | Permissions, start/pause/resume/finish, noise filters, local point persistence, crash recovery, locked-screen real-device test |
| 5 Statistics | Not started | Tested run/lift/stationary classification and corrections; estimates and history |
| 6 Navigation | Not started | Directed piste/lift graph, difficulty constraints, safe no-route result, data freshness and graph tests |
| 7 Friends | Not started | Authentication, approved invites, RLS-protected sharing, active session only, stale/offline behaviour and privacy tests |
| 8 Apple Watch | Not started | SwiftUI target; WatchConnectivity state transfer/reconnect; independent essentials and physical Watch testing |
| 9 Health and exports | Not started | Optional HealthKit, downhill workout and route, duplicate handling; validated GPX/TCX; FIT only after parser validation |
| 10 Test/optimise | Not started | Real ski-day GPS, battery, offline, health, Watch, privacy and resilience test matrix |

### Design constraints for later stages (not implemented yet)

- Stage 2: research OSM and ski datasets' licenses, provenance, attribution, coverage, and requirements to redistribute an offline extract. Do not bulk-download tiles from the standard OSM tile server. Separate map style and licensed data sources from display components. No open/closed claims without reliable live information. Review MapLibre Expo/React Native compatibility before installing.
- Stage 3: SQLite is the active-session source of truth, not Supabase. Use stable session IDs and transactional writes with versioned migrations, eventually an idempotent outbox for sync. Keep tests independent of internet connectivity.
- Stages 4–6: pure tracking/filter and routing logic behind repositories; preserve raw observations separately from derived metrics and accuracy/quality metadata. Do not start tracking without user permission and explicit control. No routing off mapped connected terrain. Manual corrections retain auditability.
- Stage 7: client publishable credentials only, never service-role secrets; enforce authorization at PostgreSQL/RLS, not just UI. Location revocation, expiry, deletion and stale/offline tests are mandatory. Plan for network loss when sharing is stopped, including server-visible expiry rather than relying only on an immediate client request.
- Stages 8–9: keep native Swift/SwiftUI code separate; bridge only the necessary data. Define persisted versioned watch messages and reconnect semantics before implementation. Track provenance and a workout association ID when deduplicating HealthKit records; no guarantee of safely detecting all third-party duplicates without authorized data and device checks.
- Stage 10: preserve a repeatable test plan and verify accuracy, battery and recovery with realistic field conditions.

## Hardware and cost gates

Stage 1 uses free packages and no service account. Linux can compile JS bundles but cannot sign or run iOS/watchOS native apps. A Mac with supported Xcode, an iPhone and an Apple Watch are needed for the native targets, permissions, locked-screen tracking, HealthKit/WatchConnectivity integration and real Watch navigation tests. Stage 2 uses MapLibre GL JS within an SDK-compatible WebView to keep the Expo Go workflow. Expo Go cannot load arbitrary custom native code; native modules in later stages will require a development build.

A free Apple developer account supports some personal Xcode device testing subject to limitations. Sharing with friends via TestFlight or signed cloud device builds will likely require an Apple Developer Program membership (Apple lists US $99 annually; confirm UK price and eligibility). Expo cloud builds have a limited free allowance, with paid plans for additional usage. No account or billing feature has been enabled.

Supabase has a free tier; check current quotas, inactivity pausing, Realtime and egress limits against the friend's group usage before Stage 7. An offline tile/map hosting provider or your own data hosting could incur charges for downloads, storage and bandwidth; choose only data sources/services with explicit offline rights. Do not enable a paid service without approval.

References:
- https://developer.apple.com/get-started/
- https://docs.expo.dev/tutorial/eas/ios-development-build-for-devices/
- https://docs.expo.dev/billing/plans/
- https://supabase.com/pricing
- https://supabase.com/docs/guides/realtime/limits

## Next approval

Stage 2 is approved and scoped to real resort maps and interactions. **Stage 3 approved:** versioned SQLite schema, local resort/session repositories, offline state and restart tests. See MAPS.md for Stage 2 architecture and licence decisions.
