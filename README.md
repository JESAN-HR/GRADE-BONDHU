# Grade Bondhu

A bilingual, offline university GPA calculator for Bangladesh. The same React and TypeScript application runs in the browser and a Capacitor Android shell. Students calculate and store grades locally without signing in. A separate, optional server handles the owner's private web record.

## Run on Windows, macOS or Linux

Use Node 24.22.0 with npm 11.19.1. In PowerShell or a Unix shell, open the directory containing this README. For Windows script execution restrictions use npm.cmd and npx.cmd in place of npm and npx.

```sh
npm ci
npm run dev
```

For offline use, build once and serve the production files. Use one consistent address. A local preview on a different port has separate browser data.

```sh
npm run build
npm run owner:preview
```

Open [the preview](http://127.0.0.1:4174/), wait for Ready offline and use the browser's install command. The service worker runs only in web production builds. Use HTTPS or loopback. Opening index.html as a file does not work. After an update, finish editing and use Update & reload or close all tabs for this origin, then reopen. If an early preview shows the semester screen on other pages, close those tabs and reopen after the worker updates. Do not clear site data to refresh the interface.

## Workflows

- Select grades or choose marks, points or status in each row. Use Save semester to promote a draft. My semesters edits saved terms. Overall CGPA separates recorded data from manual summaries.
- Download JSON in Semester GPA, My semesters or manual Overall CGPA. Use Upload JSON in the matching calculator. Older Quick CGPA files also open in manual Overall CGPA. An imported semester replaces only the draft after confirmation. Use Backup & restore for a complete transfer including linked retakes and preferences.
- Use Dashboard → Preview unofficial report to print, save a PDF with the local print service or download CSV. The report selector also offers saved projections.
- The web visit window shows a rotating IT fact once per tab session. Pause, advance, dismiss or press Escape. The Google Play button explains the pending release while playUrl is blank in src/VisitWindow.tsx.
- Dashboard, Overall CGPA and Semester graph compare semester and cumulative GPAs. Toggle one or both series. Save semesters in chronological order.
- Jesan's Maya opens a public profile with education and links. Scroll to Private portal to unlock the separate encrypted web record. See [private portal instructions](docs/PRIVATE_PORTAL.md). The static site and Android app contain no private records.
- English and Bangla work offline. The owner-selected default is Semi Dark, Charcoal and Modern. Appearance allows additional accents, fonts and text scaling.

## Check changes

```sh
npm run format
npm run lint
npm run typecheck
npm test
npm run owner:test
npm run build
npm run e2e
npm run links
npm audit
```

Playwright uses locally installed Chrome. For a bundled Chromium install, use npx playwright install chromium, then set PW_CHANNEL to chromium. Run the link check with the production preview on port 4173 or pass the origin to node scripts/check-links.mjs. The test server uses port 4173. Use disposable test profiles. The browser test suite runs against dist. Use node scripts/assets.mjs and node scripts/artwork.mjs after changing public/logo.svg.

## Android

Use JDK 21, Android SDK platform 37.0, build tools 36.0.0 and 37.0.0, platform-tools and the included Gradle 9.8.2 wrapper. Configure JAVA_HOME and ANDROID_HOME. The local build helper detects a private .tools JDK and SDK when present. Install the required tools in Android Studio's SDK Manager if needed.

```sh
npm run sync
npm run apk
npx cap open android
```

In Device Manager create a hardware-accelerated API 35 or newer virtual device with a current system WebView. Select it in Android Studio or connect a dedicated USB-debug test phone. Turn off networking before first launch. With exactly one disposable test target connected, run the following.

```sh
adb devices
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n dev.gradebondhu.app/.MainActivity
npm run test:device
```

Instrumentation changes test data and may uninstall the test app. Keep it off a real academic installation. Back up before changing signing keys, clearing data, reinstalling or moving origins. See [QA](docs/QA.md), [source register](docs/GRADING_SOURCES.md), [recovery](docs/DATA_AND_RECOVERY.md), [status](docs/BUILD_STATUS.md) and [release checklist](docs/RELEASE.md).
