<h1 align="center">
  <a href="https://grade-bondhu.vercel.app/">
    <img src="docs/images/grade-bondhu.png" width="100%" alt="Grade Bondhu — গ্রেডের প্রতি মায়া ? GPA and CGPA planner for offline web and Android">
  </a>
</h1>

<p align="center">
  <strong>Calculate your GPA, see what changed and plan your next semester.</strong><br>
  Built for university students in Bangladesh. Works offline in English and বাংলা.
</p>

<p align="center">
  <a href="https://grade-bondhu.vercel.app/"><strong>Open Grade Bondhu ↗</strong></a>
  &nbsp; · &nbsp; <a href="https://grade-bondhu.vercel.app/semester-gpa">Calculate GPA</a>
  &nbsp; · &nbsp; <a href="#batch-66-cse">Batch 66 CSE</a>
  &nbsp; · &nbsp; <a href="#architecture">Architecture</a>
  &nbsp; · &nbsp; <a href="#run-locally">Run locally</a>
</p>

## Can I get from 3.40 to 3.50 this semester?

With **60 credits at 3.40** and **15 credits left**, you need a **3.90** this semester. For five equally weighted courses on the Bangladesh UGC scale, two A grades and three A+ grades get you there.

<p align="center">
  <a href="https://grade-bondhu.vercel.app/progress"><img src="docs/images/en-phone-progress.png" width="32%" alt="Four semesters of GPA and CGPA bars ending at a 3.40 CGPA"></a>
  <a href="https://grade-bondhu.vercel.app/target"><img src="docs/images/en-phone-target.png" width="32%" alt="Target CGPA in dark mode showing a 3.90 average and one possible mix of grades"></a>
  <a href="https://grade-bondhu.vercel.app/marks"><img src="docs/images/bn-phone-marks.png" width="32%" alt="বাংলায় নম্বর রূপান্তর। ১০০-তে ৭৮ পেলে গ্রেড A ও গ্রেড পয়েন্ট ৩.৭৫"></a>
</p>

<p align="center"><sub>Semester graph &nbsp; · &nbsp; Target CGPA &nbsp; · &nbsp; নম্বর রূপান্তর<br>Mobile previews use fictional student records.</sub></p>

**[Try the same calculation](https://grade-bondhu.vercel.app/target)** · Enable **Enter current totals manually**, enter your previous credits and CGPA, then set the target and list the five course credits as `3 3 3 3 3`.

> **বাংলায় শুরু করুন**
>
> উপরে **বাংলা** চাপুন। সেমিস্টার জিপিএতে প্রতিটি কোর্সের ক্রেডিট ও গ্রেড দিন। সেমিস্টার সংরক্ষণ করলে গ্রাফে দেখতে পাবেন আপনার জিপিএ ও সিজিপিএ কীভাবে বদলেছে।

## Workflows

| I want to… | Open | What to do |
| --- | --- | --- |
| Calculate this semester | **Semester GPA** | Enter credits and a grade, mark, grade point or course status. Save the semester when it’s complete. |
| Start halfway through a degree | **Overall CGPA** | Enter your previous CGPA and credits, then add the new semester. Count each semester once. |
| Compare results over time | **Semester graph** | Save semesters in order. Switch between SGPA, cumulative GPA and both series. |
| Plan a retake | **Retake & improve** or **What-if** | Link the original attempt and compare scenarios while keeping your saved history intact. |
| Work out a final exam score | **Final exam marks** | Set the course target and see how many marks you still need. |
| Take a copy with me | **Backup & restore** | Transfer a full history with an optional password. For a single calculation, use **Download JSON** and **Upload JSON**. |

**No student account is required.** The web app works offline after the first successful load. Android includes the calculator in the installation. Each device keeps its own records, so [make a backup](docs/DATA_AND_RECOVERY.md) before changing phones, browsers or storage settings.

<details>
<summary><strong>Navigation, reports and appearance</strong></summary>

- A fresh web visit starts with **Do you know?**. Dismiss it, then choose **Let’s go** on Welcome to reach Dashboard. Android starts in Semester GPA. Select the graduation cap to return to Dashboard.
- **My semesters** lets you edit saved results. Uploading a semester JSON file replaces the draft after confirmation. Older Quick CGPA files open in manual Overall CGPA.
- **Dashboard → Preview unofficial report** offers CSV and printing, including PDF where the print service supports it. You can also select a saved projection.
- **Appearance** controls light, dark and semi-dark themes, accent colours, fonts and text size. Both languages are available offline.

</details>

## Batch 66 CSE

**Daffodil International University · 11 semesters · 4 majors**

Open **My academics → Batch 66 Cse**. Choose a semester to load the course codes, names and credits. Choose a major once to fill in the proposed 2027 electives. Changing majors leaves saved semesters intact.

| Major | Summer 2027 | Fall 2027 |
| --- | --- | --- |
| **Artificial Intelligence** | Machine Learning · Natural Language Processing | Computer Vision · Business Intelligence |
| **Software Development** | UI and UX Design · Software Quality Assurance | Web Computing · Software Architecture and Design Pattern |
| **Network and Communication** | Wireless Sensor Network · Cyber Security and Forensics | Cloud Computing and Services · Optical Fiber Communication |
| **Embedded Systems and Robotics** | Introduction to Embedded Systems · Internet of Things | Robotics · VLSI Design |

The Fall 2026 **Title Defense** can stay pending. The five published courses count for **13.5 credits**. Adding the title grade brings the total to **14.5**. You can add it later to a saved term.

Spring 2027 is common to all majors. The [course catalogue](src/batch66.json) includes **15.5**, **12** and **9** credits for Spring, Summer and Fall. The elective list follows an earlier cohort and may change. An additional Fall project is unconfirmed. Use **Edit courses or enter marks** to match your registration.

> Grade Bondhu is an independent planning tool. Confirm course offerings, fees, grading scales, rounding and retake rules with your university. See the [grading sources](docs/GRADING_SOURCES.md).

## Architecture

**Start the web project at the repository root. Open [`android/`](android/) in Android Studio.** Both use the React interface in [`src/`](src/) and the same [TypeScript grading engine](src/engine.ts).

```mermaid
flowchart TD
    UI["React + TypeScript · src/"] --> Vite["Vite build · dist/"]
    Assets["Icons and artwork · public/"] --> Vite
    Vite --> Web["Web app · PWA"]
    Vite --> Sync["Capacitor sync"]
    Sync --> Android["Android WebView · android/app/"]
    Web --> BrowserDB[("IndexedDB · Dexie")]
    Android --> LocalDB[("SQLite")]
    Vault -->|Gradle copies encrypted file| Offline["Android assets · owner.vault"]
    Android -->|Offline unlock in worker| Offline
    Web -. "Owner unlock only" .-> API["Vercel function · api/owner.js"]
    API --> Vault["Encrypted owner record"]

    classDef platform fill:#171717,stroke:#777,color:#fff
    classDef shared fill:#fff4d4,stroke:#b7871f,color:#352400
    classDef local fill:#f1f4f7,stroke:#8d98a2,color:#18222c
    class Web,Android platform
    class UI,Assets,Vite,Sync shared
    class BrowserDB,LocalDB,API,Vault local
```

| Working on | Start here |
| --- | --- |
| Web entry, navigation and languages | [index.html](index.html) → [main.tsx](src/main.tsx) · [ui.tsx](src/ui.tsx) |
| Grading scales, precision and retakes | [model.ts](src/model.ts) · [engine.ts](src/engine.ts) · [Scales.tsx](src/Scales.tsx) |
| Course entry and planning | [Courses.tsx](src/Courses.tsx) · [Calculators.tsx](src/Calculators.tsx) · [Scenarios.tsx](src/Scenarios.tsx) |
| Batch 66 courses, majors and fees | [batch66.json](src/batch66.json) · [batchCatalog.ts](src/batchCatalog.ts) · [Batch66.tsx](src/Batch66.tsx) · [BatchPlan.tsx](src/BatchPlan.tsx) |
| History, charts and reports | [Records.tsx](src/Records.tsx) · [SemesterGraph.tsx](src/SemesterGraph.tsx) · [Insights.tsx](src/Insights.tsx) |
| Local storage and file transfers | [storage.ts](src/storage.ts) · [CalculationFile.tsx](src/CalculationFile.tsx) · [backup.ts](src/backup.ts) |
| Android bridge, file picker and device lock | [platform.ts](src/platform.ts) · [MainActivity.java](android/app/src/main/java/dev/gradebondhu/app/MainActivity.java) · [DeviceTools.java](android/app/src/main/java/dev/gradebondhu/app/DeviceTools.java) |
| Public profile and private planner | [OwnerProfile.tsx](src/OwnerProfile.tsx) · [Owner.tsx](src/Owner.tsx) · [OwnerRecord.tsx](src/OwnerRecord.tsx) |

<details>
<summary><strong>How the grading engine gets 3.90</strong></summary>

Each eligible course contributes `credits × grade points`. The engine adds the opening balance, applies the selected repeat policy and divides by counted credits. It uses decimal arithmetic and rounds for display.

| Step | Calculation | Result |
| --- | --- | ---: |
| Previous quality points | 60 × 3.40 | 204.00 |
| Quality points needed at graduation | 75 × 3.50 | 262.50 |
| Points needed from the last 15 credits | 262.50 − 204.00 | 58.50 |
| Required GPA | 58.50 ÷ 15 | **3.90** |

For five 3-credit courses, `(2 × 3.75 + 3 × 4.00) ÷ 5 = 3.90`. The [50 reference cases](qa/grade-cases.json) cover the engine beyond this example.

</details>

<details>
<summary><strong>Where student data and the owner record live</strong></summary>

The [storage layer](src/storage.ts) chooses IndexedDB on the web and SQLite on Android. Revision checks protect a newer save from a stale tab. Students move records between devices using backups. Plain JSON, CSV and PDF exports can expose grades to anyone who opens them.

**Settings → Owners Info** opens the public profile. On Android, open **More → Settings → Owners Info**, scroll down and tap **Private portal**. Unlock with the owner password offline. Each app build contains its own encrypted copy of the repository snapshot. Updating Vercel alone cannot change an installed copy. The web portal calls [`POST /api/owner`](api/owner.js). The [handler](server/owner-handler.mjs) opens an [encrypted snapshot](server/vault.mjs) using scrypt and AES-256-GCM. Decrypted results stay in memory while unlocked. The static web bundle excludes the snapshot. Android reads its packaged copy outside the public web assets.

The encrypted file is versioned. Someone with a copy can try password guesses offline. Keep a strong unique password outside Git and follow the [private portal and recovery guide](docs/PRIVATE_PORTAL.md).

</details>

## Run locally

The project was tested with Node.js 24.22.0 and npm 11.19.1. Run commands from the repository root.

```sh
git clone https://github.com/JESAN-HR/GRADE-BONDHU.git
cd GRADE-BONDHU
npm ci
npm run dev
```

Open the local URL Vite prints. The student calculators run without a server account or API key. If PowerShell blocks script execution, use `npm.cmd` and `npx.cmd`.

<details>
<summary><strong>Test the offline web app and optional owner portal</strong></summary>

```sh
npm run build
npm run owner:preview
```

Open [the local preview](http://127.0.0.1:4174/), wait for **Ready offline**, then disconnect and reload. The service worker runs in the production build over HTTPS or loopback. Opening `index.html` directly skips that setup.

Keep using the same protocol, host and port. Each origin has its own storage. To apply a new build, finish editing and use **Update & reload** or close every tab for that origin, then reopen. Clearing site data also erases local records.

</details>

## Check changes

```sh
npm run lint
npm run typecheck
npm test
npm run owner:test
npm run build
npm run e2e
```

[Playwright](playwright.config.ts) runs the browser suite against the production build on port `4173`. It uses locally installed Chrome by default. For bundled Chromium, run `npx playwright install chromium` and set `PW_CHANNEL=chromium`.

<details>
<summary><strong>Additional checks and utilities</strong></summary>

- Keep `npm run preview` running on port `4173` in a separate terminal for `npm run links`. For the owner preview use `node scripts/check-links.mjs http://127.0.0.1:4174/`.
- `npm run format` rewrites the formatted sources. Review the diff before committing. `npm audit` checks dependencies against the registry.
- After updating [the cap logo](public/logo.svg), run `node scripts/assets.mjs` and `node scripts/artwork.mjs`.
- [QA notes](docs/QA.md) describe the browser, storage and device checks. [Build status](docs/BUILD_STATUS.md) records the latest local verification and outstanding release work.

</details>

## Android

The Android app supports **Android 8.0+** (minimum API 26) and targets API 37. Open [`android/`](android/) in Android Studio. Use JDK 21, SDK Platform 37.0, build tools 36.0.0 and 37.0.0, platform-tools and the bundled Gradle wrapper. Configure `JAVA_HOME` and `ANDROID_HOME`. The [Gradle helper](scripts/gradle.mjs) also detects a local JDK and SDK in `.tools/`.

```sh
npm run sync
npm run apk
npm run bundle
npx cap open android
```

| Build | Output |
| --- | --- |
| Web app | `dist/` |
| Android debug APK | `android/app/build/outputs/apk/debug/app-debug.apk` |
| Android unsigned release bundle | `android/app/build/outputs/bundle/release/app-release.aab` |

[`capacitor.config.ts`](capacitor.config.ts) points at `dist/`. Sync builds the web app and copies it into `android/app/src/main/assets/public/`. Make shared edits in `src/` and `public/`. Gradle validates the AAB, checks 16 KB alignment of native libraries and verifies that the only vault is an exact copy of server/owner.vault. The build rejects extra vaults, signing keys and test payloads.

<details>
<summary><strong>Test a fresh Android installation offline</strong></summary>

Use one disposable test device or an accelerated API 35+ emulator with a recent WebView. Disable networking before the first launch. Instrumentation can change test data or uninstall the app. Back up any records first.

```sh
adb devices
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n dev.gradebondhu.app/.MainActivity
npm run test:device
```

Verify offline startup, saved grades after restarting, JSON import and export, device lock and printing. See [the release checklist](docs/RELEASE.md) for the remaining device checks.

</details>

## Update web and Android

**A Vercel deployment updates the website. Installed Android apps keep their bundled copy until the next Play release.** This includes the Batch 66 course catalogue. Changes confined to `api/` or `server/` only need a web deployment.

### 1. Release the website

Run the [checks](#check-changes) from the repository root. Run `npm ci` first on a fresh checkout or after a lockfile change. Vercel uses root directory `./`, build command `npm run build` and output directory `dist/`. [vercel.json](vercel.json) defines routing and the private function. [vite.config.ts](vite.config.ts) configures the service worker.

When ready to publish, push or merge into the production branch connected to Vercel. Verify the deployed feature, then use the same revision for the Android build.

### 2. Set the Android version

Android layout changes live in [AndroidUI.tsx](src/AndroidUI.tsx) and [android.css](src/android.css). Android starts on Home. Use **+** for semester entry, **Results** for history, **Plan** for targets and **More** for other tools. Charcoal is the default. Appearance controls the accent, mode and typography.

Edit `defaultConfig` in [android/app/build.gradle](android/app/build.gradle). If the highest uploaded version code is `1`, a patch release could use these values.

```gradle
versionCode 2
versionName "0.1.1"
```

Use a higher [version code](https://developer.android.com/studio/publish/versioning) for each new binary, including test uploads. Keep `applicationId` set to `dev.gradebondhu.app`. Commit the version change.

### 3. Sync, sign and test

1. Repeat the [Android commands](#android) after the last shared edit. Check the updated feature in the debug APK and restart offline.
2. In Android Studio select **Build → Generate Signed Bundle / APK → Android App Bundle**, then select the `app` module and **release** variant.
3. Use the existing upload keystore and alias. Keep the keystore, passwords and [signed output](https://developer.android.com/studio/publish/app-signing) outside the repository.
4. Upload the **signed AAB** to the internal testing track. Where possible, install over the previous Play build and check that saved semesters survive. Follow [the release checklist](docs/RELEASE.md) before production.

## Public pages for Google Play

| Page | English | বাংলা |
| --- | --- | --- |
| About | [About Grade Bondhu](https://grade-bondhu.vercel.app/about) | [পরিচিতি](https://grade-bondhu.vercel.app/bn/about) |
| Privacy | [Privacy Policy](https://grade-bondhu.vercel.app/privacy-policy) | [গোপনীয়তা নীতি](https://grade-bondhu.vercel.app/bn/privacy-policy) |
| Deletion | [Delete Data](https://grade-bondhu.vercel.app/delete-data) | [তথ্য মুছুন](https://grade-bondhu.vercel.app/bn/delete-data) |

These six pages work without JavaScript or sign-in. Android includes the text offline. Update the [bilingual copy](src/infoContent.ts) and [shared layout](src/InfoArticle.tsx), then [refresh both builds](#update-web-and-android). Use the public `/privacy-policy` URL in Play Console. The app’s `/privacy` route opens local controls.

See the [Google Play publishing guide](GOOGLE_PLAY_PUBLISHING.txt) for English and Bangla listing text, asset locations and review steps. When a public listing is available, set `playUrl` in [VisitWindow.tsx](src/VisitWindow.tsx).

---

<p align="center">
  Built by <a href="https://github.com/JESAN-HR"><strong>MD Habibur Rahman Jesan</strong></a><br>
  <a href="https://jesan-hr.github.io/PORTFOLIO/">Portfolio</a> &nbsp; · &nbsp; <a href="https://github.com/JESAN-HR/GRADE-BONDHU/issues">Report an issue</a> &nbsp; · &nbsp; <a href="https://grade-bondhu.vercel.app/">Open Grade Bondhu</a>
</p>
