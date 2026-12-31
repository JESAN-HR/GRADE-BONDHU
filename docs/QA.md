# Grade Bondhu verification

Windows x64, Node 24.22.0, npm 11.19.1, JDK 21.0.13.1, Android SDK 37.0 with build tools 36.0.0 and 37.0.0, Gradle 9.8.2, Capacitor 9.2.0, SQLite plugin 9.0.0. Chrome tested in fresh isolated Playwright contexts. All automated browser fixtures are synthetic. A separate interactive loopback check exercises the encrypted owner record without traces or private screenshots.

## Reproducible checks

| Command                                             | Evidence                                                                                                                                                                                                                                             |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| npm ci                                              | Clean checkout instruction. Dependencies here were installed using npm install with exact versions and a lockfile.                                                                                                                                   |
| npm run format                                      | Prettier applied.                                                                                                                                                                                                                                    |
| npm run lint and npm run typecheck                  | ESLint and strict TypeScript.                                                                                                                                                                                                                        |
| npm test                                            | 113 passing Vitest checks. Two runs of the same 50 unique fixture IDs using the shared engine, plus case count, arithmetic, invariant, component and storage tests. This is JS execution. Android execution is still required.                       |
| npm run build or npm run sync                       | Production build. Workbox 51 entries, 1520.64 KiB. Main chunk exceeds Vite's 500 kB advisory. Charts, planner, reports, profiles and settings are separate chunks.                                                                                   |
| npm run e2e                                         | 25 of 25 passed against production. All sidebar destinations plus report loaded offline with no horizontal document overflow at 320, 360, 390, 768, 1024 and 1440 CSS pixels in both languages.                                                      |
| node scripts/check-links.mjs http://localhost:4174/ | Sidebar click regression for 19 distinct destinations. Waits for each previous view to unmount.                                                                                                                                                      |
| node scripts/verify-gate.mjs                        | Interactive hidden password input for local testing. Successful unlock, JS plaintext absence check, and relock after navigation. Checks the wrong password, 48 profile layouts and cumulative and term arithmetic. Add --archives to check packages. |
| npm audit                                           | Zero known advisories after scoped workbox-build glob override. Recheck on every dependency update.                                                                                                                                                  |
| node scripts/device-cases.mjs                       | Builds an instrumentation-only IIFE. Same 50 cases passed in a standalone Node VM.                                                                                                                                                                   |
| Android Gradle tasks                                | :app:assembleDebug :app:testDebugUnitTest :app:assembleDebugAndroidTest :app:lintDebug :app:lintRelease :validateReleaseBundle with --console=plain --max-workers=3. Device instrumentation compiled but could not execute here.                     |

The browser suite covers draft reload, offline save, close/reopen, term edits, CGPA, deletion, stale writes, live OS mode, all swatches, fonts, 200% scaling, drawer Escape and focus return, storage denial, upgrade from an IndexedDB v1 fixture, failed writes and retries, undo, projection isolation, masking, local PDF print emulation, guarded CSV, single calculation files, duplicate import, encrypted export, erase, wrong password and restore. No off-origin requests in the measured lifecycle. Axe checks on the first English calculator found no violations under the configured WCAG A/AA tags. These automated checks do not certify WCAG conformance. Review zoom, screen-reader flow, touch, full contrast, keyboard and PDF shaping on deployment devices.

Storage contracts were exercised with fake-indexeddb and Node's SQLite plus a real Chrome IndexedDB lifecycle. Cross-adapter JSON tests are local simulations. They cannot certify Android system pickers or SQLCipher. The separately approved Android candidate passed strict signature verification against the backup upload key and bundletool validation. No upload occurred.

The Android bridge scenario in tests/android.spec.ts exercises UI and SQL logic in Chrome with mocked native callbacks. The screenshot in artifacts/android-simulation.png uses synthetic data. Native system prompts, WebView rendering and SQLite plugin behavior still need a device. Four Gradle tests check the six offline public documents, the entry point, offline configuration, plugin registrations and excluded files. Run `node scripts/device-cases.mjs` before building the instrumentation APK. Run `npm run bundle` to verify the bundle format, native page layout and excluded file names.

The public-page tests open six URLs directly with JavaScript disabled, check titles, language links, contact destination, network isolation and horizontal overflow at 320, 390 and 1280 pixels. They also follow the offline policy links to settings and cancel the deletion confirmation. The existing erase and restore test uses synthetic records. The Android bridge scenario exercises the native reader and its route back to privacy settings.

## Issues found during development

- Offline graph testing once navigated before IndexedDB committed the unmask preference. The test now waits for the graph to reappear and the save status to confirm persistence before reloading.
- Android reconnection now checks for stale plugin connections before opening SQLite. Small screens show save status. Back prompts on open semester edits. Each lock-setting change uses its own system authentication result.

- First native setup ran before the web bundle existed. Capacitor could not find dist and Gradle could not find capacitor.settings.gradle. Building then syncing resolved both.
- SDK manager returned Failed to find package 'platforms;android-37'. The installed package is platforms;android-37.0.
- The first cached partial preview reused the semester route. Current navigation has distinct pages and the worker now offers an update. Do not remove IndexedDB to change versions.
- A fresh offline lazy route failed before service worker control. Workbox clientsClaim and a controller check fixed the failing test. The full suite subsequently passed.
- Android lint report rendering failed with Index 24 out of bounds for length 20. SARIF output is disabled. The same lint analysis runs with HTML, text and XML reports. Review android/app/build/reports/lint-results-debug.html and the Gradle deprecation report before upgrading.
- Emulator acceleration check reported Android Emulator hypervisor driver is not installed on this machine. CPU-only launches either failed or left the test AVD offline in adb. Stopped that headless emulator. No hardware security or virtualization settings changed.

The server tests run with npm run owner:test. The Vercel ZIP builds from clean inputs with local dependencies. See PRIVATE_PORTAL.md for deployment boundaries.

## Device and release gates

1. Enable hardware acceleration in a supported environment or connect a disposable Android device with up-to-date WebView. Verify adb devices reports device. Turn airplane mode on and Wi-Fi off first. Run npm run sync, npm run apk, then npm run test:device against a fresh test installation. The instrumentation runner requires English defaults and writes synthetic data.
2. Install the debug APK again if needed. Cold-launch offline, save a Bangla grade, force-stop and reopen. Check actual SQLite persistence, failed writes and upgrade. Confirm Back handling, phone keyboard, accessibility, print service, system lock/recovery and chooser cancellation.
3. Import a browser backup on Android and an Android backup on web. Test both encrypted and plain files and a repeat restore. Delete a term, reinstall and verify no unexpected cloud or device-transfer restoration. Inspect active permissions, network traffic and native startup time. Capture real phone screenshots only with synthetic records.
4. Re-check remaining open issues in BUILD_STATUS.md before production review.

## Short demo

In a new web session, open / or /dashboard, dismiss the fact dialog, and select Let’s go on Welcome to reach Dashboard. Check Owners Info under Settings. Open Batch 66 Cse under My academics. Fall 2026 should have five blank grade selectors and 13.5 credits. Check that CSE499 is deferred until graduation and has no grade selector. Test partial grades, a canceled draft replacement, offline reload and a saved semester in the graph. In a separate fresh session open /semester-gpa. Android opens directly in the calculator. Enter A at 3, A- at 3 and A+ at 1.5 for GPA 3.70. Download JSON and import it for review. Save once. Open Dashboard, check the Bangla heading, switch languages and show the report. Change a what-if result and verify history has not changed. On Android also demonstrate an airplane-mode restart and the system file chooser. The Android sequence remains to be verified.
