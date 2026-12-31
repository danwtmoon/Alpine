# Alpine contributor instructions

Follow the owner's ten-stage plan in `docs/ROADMAP.md`. Stages 1 and 2 and infrastructure-only Stage 2.5 are authorized. Follow `docs/AUTONOMOUS-DEVELOPMENT.md` for delegated engineering authority. Do not start Stage 3 or any later stage until the owner explicitly approves Stage 3.

Before each stage, review README, existing source, test results, environment, dependencies, licenses and hardware/service constraints. Explain major architectural changes and obtain approval before making them. Keep the app runnable and the lockfile current. Add tests for calculations and data persistence; run available checks and fix failures before proposing the next stage. Record deferred physical-device checks honestly.

No invented GPS, workout, map, piste/lift status, or friend data may be represented as real. All permission-requiring capabilities are opt-in. No user locations or credentials in source, logs, tests or exports used as fixtures. Never add paid services or download geographic data without checking license and cost. Preserve custom native targets before regenerating an Expo native project.

Run `npm run check`, `npm run build:web`, `npm run build:ios`, and `npm run test:web` when practical. Document any failures, environment restrictions and pending real-device validation in `docs/TESTING.md`. Do not claim a bundle export is a signed or installed native app.
