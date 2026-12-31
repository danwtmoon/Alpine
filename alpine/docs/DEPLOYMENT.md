# Stage 1 device preview

The existing Stage 1 app can be tested in Expo Go on iPhone using Expo Update. This is not a standalone signed iOS app and is not a substitute for real-device validation.

The private GitHub repository will keep the source in `alpine/`. The repository-level `.github/workflows/stage1-preview.yml` workflow is manually triggered on main, first imports the Stage 1 source archive if the source is not present, then performs checks and publishes an iOS-only preview. It does not start Stage 2, enable location permissions, publish to the App Store, or create a paid build. A valid Expo account and the free Expo Go app with the matching SDK are required.

## Initial setup

1. In your Expo account create a token at https://expo.dev/settings/access-tokens.
2. In the private GitHub repository's Actions secrets settings, save the token under `EXPO_TOKEN`. Never put it in source, a chat message, or the workflow itself.
3. Run the Stage 1 preview workflow, supplying the exact Expo account username. The workflow uses the Expo account specified by the operator and the existing app slug; it links or creates the project only in that account.
4. The workflow summary provides the published update dashboard link and a direct Expo Go preview URL. Treat the preview link as unlisted; don't share it publicly. Only Stage 1 app code is published; there is no personal ski or location data.
5. Open the preview on your iPhone with Expo Go signed into your own Expo account. Check all five tabs and confirm the app runs natively.

The SDK-version runtime policy is for this Expo Go-compatible Stage 1 preview. When the project introduces custom native code, use a new native runtime and development builds instead. The workflow's temporary project-link and runtime configuration is not committed to the app source by the publishing job; the published link and project identity are reported in GitHub Actions. Free tier quotas apply; do not upgrade or enable paid billing without the owner's approval.

References: https://docs.expo.dev/eas-update/getting-started/ ; https://docs.expo.dev/eas-update/github-actions/ ; https://docs.expo.dev/more/qr-codes/

## Stage 2 iPhone preview

Manually run `Stage 2 iPhone preview` with the owner Expo username. Import the versioned Stage 2 code once, retrieve the validated Tignes–Val d’Isère OSM extract from the specified same-repository Stage 2 data workflow run, transform it, preserve the raw gzip and query in version control, and then check actual data, TypeScript, dependencies, and exported UI. Publish on the separate `stage2-preview` branch only after checks pass. The workflow summary provides the iOS update ID / Expo Go QR. The original Stage 1 update is unchanged. Open `exp://u.expo.dev/update/<iOS update ID>` in Safari on the iPhone (Expo Go installed). No sign-in credentials in source or chat. Stage 3 is not authorized.
