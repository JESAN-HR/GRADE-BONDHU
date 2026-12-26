# Grade Bondhu

A bilingual, offline university GPA calculator for Bangladesh. The same React and TypeScript application runs in the browser and a Capacitor Android shell. Students calculate and store grades locally without signing in. A separate, optional server handles the owner's private web record.

**[Architecture](#architecture) · [Run locally](#run-locally) · [Workflows](#workflows) · [Testing](#check-changes) · [Public pages](#public-pages-for-google-play) · [Android setup](#android) · [Update web and Android](#update-web-and-android)**

## Architecture

**Web starts at the repository root (`./`). Android Studio opens [`android/`](android/).** Both platforms run the React interface and grading engine in [`src/`](src/). A change to the GPA formula belongs in one place, [`src/engine.ts`](src/engine.ts).

| Target             | Start here                                                  | Build from the repository root              | Output                                                     |
| ------------------ | ----------------------------------------------------------- | ------------------------------------------- | ---------------------------------------------------------- |
| Web · PWA          | [`index.html`](index.html) → [`src/main.tsx`](src/main.tsx) | `npm run build`                             | `dist/`                                                    |
| Android · debug    | [`android/app/`](android/app/)                              | `npm run sync` then `npm run apk`           | `android/app/build/outputs/apk/debug/app-debug.apk`        |
| Android · release  | [`android/app/`](android/app/)                              | `npm run sync` then `npm run bundle`        | `android/app/build/outputs/bundle/release/app-release.aab` |
| Private web portal | [`api/owner.js`](api/owner.js) → [`server/`](server/)       | `npm run owner:preview` after the web build | Node function at `POST /api/owner`                         |

### One interface, two build paths

```mermaid
flowchart TD
    UI["src/ · React + TypeScript"] --> Build["Vite production build"]
    Assets["public/ · Icons and images"] --> Build
    Build --> Dist["dist/ · Generated web app"]
    Dist --> Web["Web · Browser or installed PWA"]
    Dist --> Sync["Capacitor sync"]
    Sync --> Native["android/app/ · WebView + native bridge"]
    Native --> Gradle["Gradle · APK or AAB"]
    Web -. "Private portal only" .-> API["api/owner.js · Vercel Function"]
    API --> Vault["server/owner.vault · Encrypted snapshot"]

    classDef shared fill:#f2f4f7,stroke:#667085,color:#101828
    classDef target fill:#181818,stroke:#555,color:#fff
    classDef privateNode fill:#fff4d6,stroke:#aa7618,color:#513300
    class UI,Assets,Build,Dist,Sync shared
    class Web,Native,Gradle target
    class API,Vault privateNode
```

**Web deployment.** Set Vercel’s Root Directory to `./` when this README is at the repository root. [`vercel.json`](vercel.json) configures Vite, the build output, client routes and the private function. [`vite.config.ts`](vite.config.ts) configures the service worker. After the first successful load, students can reopen the calculator offline.

**Android packaging.** [`capacitor.config.ts`](capacitor.config.ts) points Capacitor at `dist/`. The sync command rebuilds the web app and copies it into `android/app/src/main/assets/public/`. Edit the original files under `src/` and `public/`, then sync again. Gradle bundles those assets into the app so the calculator can launch offline.

### Where to make a change

| Area                    | Source                                                                                                                                                                                                     | Responsibility                                                                                                                                |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Navigation and language | [main.tsx](src/main.tsx) · [ui.tsx](src/ui.tsx)                                                                                                                                                            | Routes, application state, English and Bangla labels, shared controls                                                                         |
| Grade rules             | [model.ts](src/model.ts) · [engine.ts](src/engine.ts) · [Scales.tsx](src/Scales.tsx)                                                                                                                       | Data schemas, grading scales, decimal arithmetic and repeat policies                                                                          |
| Calculators             | [Courses.tsx](src/Courses.tsx) · [Calculators.tsx](src/Calculators.tsx) · [Scenarios.tsx](src/Scenarios.tsx)                                                                                               | Course entry, weighted CGPA, targets, exams and what-if plans                                                                                 |
| Academic history        | [Records.tsx](src/Records.tsx) · [SemesterGraph.tsx](src/SemesterGraph.tsx) · [Insights.tsx](src/Insights.tsx)                                                                                             | Saved semesters, progress charts, reports and CSV                                                                                             |
| Storage and transfers   | [storage.ts](src/storage.ts) · [CalculationFile.tsx](src/CalculationFile.tsx) · [backup.ts](src/backup.ts)                                                                                                 | Revision checks, individual JSON files and full backups                                                                                       |
| Native features         | [platform.ts](src/platform.ts) · [MainActivity.java](android/app/src/main/java/dev/gradebondhu/app/MainActivity.java) · [DeviceTools.java](android/app/src/main/java/dev/gradebondhu/app/DeviceTools.java) | Android bridge registration, file export, printing and device authentication                                                                  |
| Batch 66 Cse            | [Batch66.tsx](src/Batch66.tsx) · [batchCatalog.ts](src/batchCatalog.ts) · [batch66.json](src/batch66.json)                                                                                                 | Grade-free course lists shared with the private next-semester preview. Add new semesters here using only course code, name and credit weight. |
| Owners Info             | [OwnerProfile.tsx](src/OwnerProfile.tsx) · [Owner.tsx](src/Owner.tsx) · [OwnerRecord.tsx](src/OwnerRecord.tsx)                                                                                             | Public profile, private unlock and next-semester projections                                                                                  |
| Verification            | [qa/grade-cases.json](qa/grade-cases.json) · [tests/](tests/) · [scripts/](scripts/)                                                                                                                       | 50 reference cases, unit tests, browser workflows and build helpers                                                                           |

### How a grade becomes a result

```mermaid
flowchart LR
    A["Course rows"] --> B["Evaluate each grade"]
    B --> C["Semester totals"]
    C --> D["SGPA"]
    B --> E["History + repeat rules"]
    F["Opening balance"] --> E
    E --> G["Overall CGPA"]
```

The engine keeps full precision until display. For example, a 3-credit A (3.75) and a 1.5-credit B (3.00) earn 15.75 quality points. Dividing by 4.5 counted credits gives **3.50**. The cumulative calculation uses eligible course attempts and the opening balance, so a larger semester carries more weight.

### Where data lives

| Data                                      | Web                                                           | Android                        |
| ----------------------------------------- | ------------------------------------------------------------- | ------------------------------ |
| Calculator files                          | Service worker cache after setup                              | Bundled WebView assets         |
| Student drafts, preferences and semesters | IndexedDB through Dexie                                       | Local SQLite through Capacitor |
| Owner’s university record                 | Password-protected web request, held in memory while unlocked | Excluded from the app          |

The [storage layer](src/storage.ts) selects a repository at runtime. Its writer checks revisions to prevent an older tab from overwriting a newer save. To move student data between browsers or devices, use [Backup & restore](docs/DATA_AND_RECOVERY.md).

The public profile works offline. Unlocking the separate owner record calls the [request handler](server/owner-handler.mjs), which uses [scrypt and AES-256-GCM](server/vault.mjs). Only the encrypted snapshot is versioned. Anyone with repository access can try password guesses offline. See [portal recovery](docs/PRIVATE_PORTAL.md) for the security and recovery details.

## Run locally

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
- On a fresh web visit, / and /dashboard show **Do you know?** first. Dismiss it to see Welcome. **Let’s go** opens Dashboard. Select the cap or Grade Bondhu name to return there. The direct calculator link is /semester-gpa. Android opens the calculator directly.
- Open **Do you know?** on the welcome page for rotating IT facts. Direct calculator visits can also show the facts once per tab. Pause, advance, dismiss or press Escape. The Google Play button explains the pending release while playUrl is blank in src/VisitWindow.tsx.
- Dashboard, Overall CGPA and Semester graph compare semester and cumulative GPAs. Toggle one or both series. Save semesters in chronological order.
- **My academics → Batch 66 Cse** opens /batch-66-cse. Choose one of eight DIU semesters, enter grades and save each semester before moving on. Course names and credits are prefilled. The draft is shared with Semester GPA. Saved results feed the graph and CGPA. Use **Edit courses or enter marks** for individual changes.
- **Settings → Owners Info** opens a public profile with education and links. On the web, scroll to Private portal to unlock the separate encrypted web record. See [private portal instructions](docs/PRIVATE_PORTAL.md). The static site and Android app contain no private records.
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

## Public pages for Google Play

Open the website footer or **Settings → Privacy & data**, follow the link and copy its full address from the deployed site. Use the production HTTPS address in Play Console. The local preview is for testing only.

| Page               | English           | Bangla               |
| ------------------ | ----------------- | -------------------- |
| About Grade Bondhu | `/about`          | `/bn/about`          |
| Privacy Policy     | `/privacy-policy` | `/bn/privacy-policy` |
| Delete Data        | `/delete-data`    | `/bn/delete-data`    |

The policy URL is **`/privacy-policy`**. The separate `/privacy` screen controls local storage and includes the erase confirmation. There are no student accounts. Students can remove data on each device and delete exported files separately.

Edit [the bilingual text](src/infoContent.ts) and [the shared layout](src/InfoArticle.tsx) in one place. Vite generates six standalone HTML documents during the normal build. They open without JavaScript, sign-in or the welcome dialog. Android also includes the text offline. After changing the policy, update its date and [refresh both releases](#update-web-and-android).

## Update web and Android

**Edit shared features once, then release each platform separately.** A Vercel deployment updates the website. Installed Android apps keep their bundled copy until users receive a Google Play update. Changes confined to the web server (`api/` or `server/`) only need a web deployment.

### 1. Test and deploy the website

Edit [`src/`](src/) or [`public/`](public/) and run these commands from the repository root. On a fresh checkout or after a lockfile change, run `npm ci` first.

```sh
npm run lint
npm test
npm run build
npm run e2e
```

Commit the changes and push or merge them into the [production branch connected to Vercel](https://vercel.com/docs/git). Check the deployment and try the changed feature on the live site. If the site is already live, start the Android steps from the same commit.

### 2. Set the Android version

In [`android/app/build.gradle`](android/app/build.gradle), edit the two lines inside `defaultConfig`. For example, if the highest version code uploaded to Play is `1`, a patch release could use these values.

```gradle
versionCode 2
versionName "0.1.1"
```

Use a [higher version code](https://developer.android.com/studio/publish/versioning) for every new upload, including test releases. `versionName` is the label users see. Keep `applicationId` set to `dev.gradebondhu.app`. Commit the Gradle change so the next release starts from the right version.

### 3. Sync and test Android

```sh
npm run sync
npm run apk
npm run bundle
npx cap open android
```

`npm run sync` rebuilds the web app and copies it into Android. **Repeat the sync after any further shared edits** or the next bundle will contain the previous interface. The APK is for [device testing](#android). Check the updated feature, an offline restart and saved grades. The bundle command validates an **unsigned** AAB.

### 4. Sign and release on Google Play

1. In Android Studio, choose **Build → Generate Signed Bundle / APK → Android App Bundle** and select the `app` module.
2. Select the existing `grade-bondhu-upload.p12` keystore and alias `grade-bondhu-upload`. Enter the saved passwords. Keep the keystore and credentials outside Git.
3. Choose **release**, select an output folder and finish [signing the bundle](https://developer.android.com/studio/publish/app-signing).
4. Upload the **signed `.aab`** from that folder to Google Play Console’s internal testing track. Install it over the previous Play build when available and confirm saved semesters survive the update. Follow the [release checklist](docs/RELEASE.md) before promoting the tested release to production.

## Android

Use JDK 21, Android SDK platform 37.0, build tools 36.0.0 and 37.0.0, platform-tools and the included Gradle 9.8.2 wrapper. Configure JAVA_HOME and ANDROID_HOME. The local build helper detects a private .tools JDK and SDK when present. Install the required tools in Android Studio's SDK Manager if needed.

```sh
npm run sync
npm run apk
npm run bundle
npx cap open android
```

The bundle command builds the unsigned release AAB and runs bundletool validation. Gradle also checks 16 KB alignment for the bundled 64-bit native libraries and rejects private vault and test files. The debug APK is for local installation. See [release steps](docs/RELEASE.md) for upload signing and Play testing.

In Device Manager create a hardware-accelerated API 35 or newer virtual device with a current system WebView. Select it in Android Studio or connect a dedicated USB-debug test phone. Turn off networking before first launch. With exactly one disposable test target connected, run the following.

```sh
adb devices
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n dev.gradebondhu.app/.MainActivity
npm run test:device
```

Instrumentation changes test data and may uninstall the test app. Keep it off a real academic installation. Back up before changing signing keys, clearing data, reinstalling or moving origins. See [QA](docs/QA.md), [source register](docs/GRADING_SOURCES.md), [recovery](docs/DATA_AND_RECOVERY.md), [status](docs/BUILD_STATUS.md) and [release checklist](docs/RELEASE.md).
