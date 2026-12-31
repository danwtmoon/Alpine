# Alpine

Personal ski and snowboard companion for iPhone, with a planned Apple Watch app.

**Version 0.1.0 · Stage 1: Foundation**

This is an actual Expo / React Native application, not a design export. It has five working navigation destinations and an original dark UI. The only sample is the example resort name and region, Tignes, Savoie, France; no map, live resort information, workout, GPS point or friend location is simulated.

## Quick start

Prerequisites:

- Node.js 24 LTS (this project was built with Node 24.24.0), npm 11.
- An iPhone with an Expo Go version compatible with SDK 58, or a supported iOS simulator on macOS.
- Internet access for dependency installation; a common local network for development on a phone.

Extract the source archive, open a terminal in its `alpine/` directory and run:

```sh
npm ci
npm start
```

Open the Expo QR code using the iPhone Camera and launch in Expo Go. If the SDK does not match, consult [Expo Go version compatibility](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/) rather than changing package versions individually. If your phone cannot connect to Metro, confirm both devices are on the same network and the firewall allows the development server. A supported tunnel is an alternative when available.

On a Mac with Xcode and an iOS simulator, run `npm run ios` (or press i in the running Expo CLI). For the development browser preview on any supported machine, use `npm run web`. The web build is for development checks, not the production skiing platform.

The bundle identifier `com.danmoon.alpine` is provisional; choose a unique identifier available to your Apple developer team before signing. No signing setup, API keys, account or paid service is needed to explore Stage 1 in Expo Go. A custom app icon / launch artwork is not included yet.

## iPhone-only cloud preview

See [Stage 1 device preview](docs/DEPLOYMENT.md) for the GitHub Actions and Expo Go workflow. No computer is needed for the owner to open a published preview. A matching Expo Go SDK is required.

## Checks

```sh
npm run typecheck        # strict TypeScript
npm test                 # foundational unit/contract tests
npm run check:deps       # SDK-aware Expo dependency validation (requires network)
npm run check            # all three checks
npm run build:web        # exported web bundle in dist/web
npm run build:ios        # iOS JS/Hermes bundle in dist/ios (not an .ipa)
npx playwright install chromium
npm run test:web         # actual browser interaction against the exported web app
```

The browser test uses a temporary loopback-only server. It checks all five tabs, both Map shortcuts, direct routes, unknown-route recovery and horizontal overflow at 390px and 320px. For a custom Chromium installation, supply `PLAYWRIGHT_CHROMIUM_EXECUTABLE` with the path to its executable.

In a restricted shell, `EXPO_OFFLINE=1 npm run check` checks the locally bundled versions; this is less authoritative than the online validation, so rerun the latter on a normal network.

See [test results](docs/TESTING.md) for the recorded Stage 1 execution and remaining physical-device checks.

## Project structure

```text
alpine/
  AGENTS.md                       contributor and stage-gate instructions
  app.json                        Expo application configuration
  package.json / package-lock.json SDK-compatible dependency set, reproducible install
  tsconfig.json                   strict TypeScript configuration
  .nvmrc / .gitignore             Node version, generated/secrets exclusions
  src/
    app/
      _layout.tsx                 root stack, theme, error boundary
      +not-found.tsx              safe unknown-route screen
      (tabs)/
        _layout.tsx               bottom tabs
        index.tsx                 Map/home
        statistics.tsx            statistics placeholder
        navigation.tsx            navigation placeholder
        friends.tsx               friends placeholder
        activity.tsx              activity placeholder
    components/
      Screen.tsx                  safe area, typography, scrolling, header
      Panel.tsx                   panels, empty states, icons, status notes
      PlaceholderScreen.tsx       common placeholder layout
    domain/
      sections.ts                 five-section route contract and copy
      sampleResort.ts             clearly marked display-only example
    theme/
      tokens.ts                   colors, spacing, radii and type scale
  tests/
    foundation.test.mjs           unit/contract and color contrast checks
  scripts/
    web-smoke.mjs                 real exported-app interaction test
  docs/
    ROADMAP.md                    technical decisions, stage gates, hardware/costs
    TESTING.md                    test evidence and remaining checks
```

## What works now

- Expo Router file-based navigation with Map, Statistics, Navigation, Friends and Activity.
- A dark, safe-area-aware layout with readable colors, scrollable content and reusable components.
- Map landing screen with an explicitly labelled example resort and functional shortcuts.
- Honest unavailable states, unknown-route handling and a root screen error boundary.
- No location, health, friend, authentication or remote resort-data services are accessed.

The remaining screens are placeholders by design. There are no inert tracking or location-sharing controls and no invented session totals.

## Architecture and next step

See [ROADMAP.md](docs/ROADMAP.md) for the complete stage order, decisions and constraints. **Do not begin Stage 2 without approval.** Once approved, the next task is to validate maintained MapLibre versions against Expo SDK 58 / React Native 0.88 and select legally redistributable Tignes data or another suitable test resort before integrating a map. No offline tile server or dataset has been selected and no geographic data downloaded.

For future work, keep screens thin, isolate UI and domain logic, keep data provenance explicit, and add domain tests before introducing calculations or persisted data. All native changes must be preserved in version control before adding Watch or HealthKit targets; don't regenerate over custom Xcode changes.
