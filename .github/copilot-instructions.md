# Alpine Copilot instructions

Read `alpine/AGENTS.md` and `alpine/docs/ROADMAP.md` before changing code. Only Stages 1 and 2 and infrastructure-only Stage 2.5 are authorized; do not start Stage 3 or later. Follow `alpine/docs/AUTONOMOUS-DEVELOPMENT.md`. Work in a separate branch and submit a pull request for review. Routine reviewed changes may merge under the documented CI gate; publishing requires explicit release authorization. Never enable paid services, change credentials or alter project identity without explicit owner approval.

The application lives in `alpine/`. Preserve the existing Expo SDK and lockfile, iOS bundle ID, and EAS project ID `0d7f1652-be8e-4f09-bb75-e9745ebc654c`; the intended Expo owner is `lunar-development-84`. Preserve the dated Tignes–Val d’Isère OSM pack and attribution. Never invent live piste or lift status, GPS or personal data. Do not bulk-download standard OSM tiles.

Use Node 24, `npm ci`, `npm run check`, `python3 tests/import_resort_test.py`, `npm run build:web`, `npm run build:ios`, and `npm run test:web` as applicable from `alpine/`. Report actual results and physical-device limitations. Keep secrets out of code and logs. No direct commits to main. Follow existing architecture and document changes.
