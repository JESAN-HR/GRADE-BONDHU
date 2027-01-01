# Grade Bondhu build status

Local handoff updated 1 January 2027. The master specification, both private references and 50 grade examples were reviewed. The project root is now the GRADE-BONDHU folder directly on the Desktop. Recovery with only Git-selected files and the owner password was tested successfully. Subsequent owner choices below supersede the older defaults in the specification.

## Current directions

The [Google Play publishing guide](../GOOGLE_PLAY_PUBLISHING.txt) contains copy-ready English and Bangla listings, declarations to confirm, release notes, testing and signing steps. All six public guide URLs returned HTTP 200. Checked both language listings against length limits and all 43 PNGs against the image manifest. A public support email, final account decisions, device testing and a newly signed release are still outstanding. No upload or signing was performed for this guide.

Android development resumed after the web milestone. The local Android build is ready for device testing. The owner approved local signing of Android 0.1.0 (1). Upload and publication still require approval. Use the Grade Bondhu name, charcoal and pure white, black graduation cap on white, and “গ্রেডের প্রতি মায়া ?” on Dashboard. Keep internal storage identifiers stable. Hosting choice is Vercel. **Local testing only** was confirmed. This update has not been deployed or published. The upload key and recovery instructions are outside Git.

- On a fresh web visit, / and /dashboard show the IT fact dialog, then Welcome. Let’s go opens Dashboard. Direct web calculator links retain the once-per-tab prompt. Android launches into Semester GPA. The sidebar logo and name open Dashboard on desktop, tablet and mobile. Owners Info comes first in Settings, directly above Appearance, and keeps /owner and /owner/calculation. The store URL remains empty. The control explains the pending release. Update playUrl in src/VisitWindow.tsx only when a listing exists.
- Quick CGPA was removed. /quick leads to Overall CGPA. Its manual calculator accepts earlier calculation JSON files. Semester graph, Dashboard and Overall CGPA show labelled semester and cumulative bars. Per-calculation upload/download is separate from complete backups.
- Owners Info at /owner has the public introduction, portrait, three schools and logos, eight clickable profile names and preferences. The thesis update was removed. Scroll to Private portal. Only /owner/calculation prompts for a password.
- The portal uses a separate encrypted, read-only server snapshot. Scrypt and AES-256-GCM replace the client verifier. The supplied course record was processed locally with identifiers and contacts excluded. The updated vault retains the 45 published entries and a separately flagged provisional Title Defense grade. The file's manual cumulative quality-point summary differs from the sum of the course rows, so use the rows. Planned semesters do not add any credits. The Git-ready encrypted snapshot is server/owner.vault. It is excluded from browser assets and handoff archives. Unlock automatically loads the completed terms. Enter only the next courses or a new SGPA and credits to preview the semester GPA, weighted overall CGPA and graph. The next-semester and target tools are temporary. Exit, hide, mask or lock to clear the view. Other students' records stay local.

## Batch 66 Cse and private planner

The offline catalogue covers all 11 semesters. Students can choose a major in English or Bangla. The on-device preference controls the two Summer and two Fall electives. The catalogue contains all 16 options. Each major has 154.5 credits including the one-credit Title Defense. It can stay pending in Fall 2026 or be added later to an existing five-course term. FYDP phases I and II are separate courses. The 2027 terms have 15.5, 12 and 9 credits. Fees are student estimates. Electives are provisional and an unconfirmed extra Fall project is excluded.

The encrypted owner record stores the selected major and the provisional grade. The published-only switch recalculates totals, targets and the graph. Semester drafts stay in memory until lock and the planner includes completed earlier estimates. Verified local unlock, the published-only switch, each planned course list, lock and the private Markdown round-trip. Keep private exports out of Git. Check for an overriding GRADEBONDHU_OWNER_RECORD before deployment. No production signing or deployment.

The page shares the Semester GPA draft, prompts before replacing work, and sends saved results to history, graph and CGPA. Tests cover blank grades, offline recovery, cancellation, duplicate saves and weighted results. Reviewed artifacts/batch66.png and artifacts/batch66-mobile.png.

## Milestones

| Phase | Status                                 | Evidence                                                                                                                                                                             |
| ----- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A     | Implemented and browser tested         | Shared TypeScript and decimal engine, all 50 distinct QA cases in both JS runs, bilingual calculator, initial three rows, draft, mode persistence and reload.                        |
| B     | Implemented and browser tested         | 19 sidebar destinations, report and private route, rail, drawer, theme, typography, term management, IndexedDB v3 and balance. Six viewport widths and both languages.               |
| C     | Web tested, Android built              | Offline PWA, 53 precached entries, 1534.85 KiB. JDK 21, SDK 37.0 and Gradle 9.8.2. SQLite and native file picker compiled. Android runtime unverified.                               |
| D     | Implemented and browser tested in part | Weighted, goal, exam, what-if, retake and scale tools, chart filters, CSV and print. See GRADING_SOURCES.md for programme limits.                                                    |
| E     | Web and storage tests passed           | Individual JSON, plain and encrypted backups, revision conflict handling, failure recovery, masking and separate owner record. Physical device lock and transfers remain unverified. |
| F     | Local artifacts built                  | Offline ZIP, clean Vercel inputs, source ZIP, debug APK, verified signed AAB and store drafts. No external release.                                                                  |

## Welcome and navigation checks

Tested the welcome page at 320, 390, 768 and 1440 CSS pixels, both languages, offline drafts, keyboard access to the collapsed cap, mobile drawer dismissal and all 19 sidebar destinations. Screenshots are in artifacts/welcome-390.png and artifacts/welcome-1440.png. Refreshed the 12 simulated 10-inch Play Store screenshots that show the updated sidebar. All 54 archive entries matched the extracted listing. The previous signed AAB predates the current changes.

## Evidence

- npm run format, npm run typecheck, npm run lint, npm test and npm run sync. 114 Vitest tests passed. Prior npm audit reported no known advisories. Main JS 550.54 kB, gzip 176.69 kB, above Vite's 500 kB advisory. Complete downstream licence review before distribution.
- The prior full browser run passed 25 Chrome scenarios. All five Batch 66 and owner scenarios passed after the major update. Reviewed artifacts/majors.png, artifacts/major-mobile.png and artifacts/major-synthetic-owner.png. npm run owner:test passed three synthetic server tests including wrong credentials, rate limits, environment separation, response headers and tamper detection. node scripts/check-links.mjs http://localhost:4174/ confirmed 19 distinct destinations. scripts/verify-gate.mjs uses a hidden password prompt on the loopback preview and no recorded traces. The public profile passed 48 responsive tab checks. Screenshots in artifacts include visit-390.png, owner-academic.png, semester-graph-390.png and synthetic-record.png. Private record screenshots are excluded.
- The Vercel input ZIP was extracted to an isolated folder and built with local dependencies. The function denied access with no server variable configured. Hosting and firewall behaviour have not been exercised remotely.
- Android 0.1.0 (1), dev.gradebondhu.app, minimum API 26, target API 37. Built debug APK, instrumentation APK and minified unsigned release bundle. Four Gradle unit tests passed. Latest release lint reported zero errors and two warnings (Gradle update and generated Capacitor XML). Gradle flags future version 10 deprecations.
- The bundle passed bundletool, 16 KB page configuration and 64-bit SQLCipher ELF layout checks. APK v2 signature and zipalign passed. The Gradle output remains unsigned. The debug manifest has no Internet or storage permission. All 52 files in dist matched both packages by SHA-256. Neither contained the private vault, keys or instrumentation cases.
- Android has a scalable cap splash and adaptive launcher icon, safe area and system bar handling, mobile save feedback, a Back confirmation during term editing, and an offline help page for outdated WebViews. Android shows Jesan's public profile. The private portal and store promotion remain web-only.
- The Chrome Android bridge simulation used a temporary SQLite database for a bilingual draft, connection recovery after reload, Back, export, locking, unlocking and disabling the lock. See artifacts/android-simulation.png. All 50 instrumentation fixtures passed separately in a Node VM. No Android runtime test has passed yet.

## Public pages and current Android build

The public [About, Privacy Policy and Delete Data pages](../README.md#public-pages-for-google-play) have English and Bangla URLs. All six returned HTTP 200 directly on the local preview, without scripts. The portfolio contact anchor was verified. The footer and Privacy & data link to these pages. No deployment or public URL verification was performed. After deployment, copy the production /privacy-policy link for Play Console.

The rebuilt debug APK and unsigned AAB include these pages and the updated Dashboard link and Owners Info label. The earlier signed files below predate this change. Sign the new candidate before a Play upload. No signing credentials were used for this page update.

## Previous signed Android candidate

The signed copy is `%USERPROFILE%\GradeBondhu-Releases\0.1.0-1\Grade-Bondhu-0.1.0-1-portfolio-signed.aab`. Strict jarsigner verification against the backup key and bundletool validation passed. All 422 original entries matched. Only the three JAR signature files were added. The release folder also contains the upload certificate, mapping and SHA256SUMS.txt. AAB SHA-256 is `3F061CFEEB815C28F5F20C5397B3769436E9E4F4BF6543273A5444CB3FD1BBA4`.

The portfolio candidate supersedes the earlier local AAB with the same version code. Both the shortcut and Links tab use [the updated portfolio](https://jesan-hr.github.io/PORTFOLIO/). The profile and Android simulation tests passed again. Both copies of the upload key were reprotected with the owner-selected password and verified against the same certificate. Git ignores the signing backups and recovery files.

The Windows-protected key and second local copy depend on this PC. See the protected RECOVERY.txt beside the key for manual signing. Store the password separately and make a secure off-device keystore backup. Device testing and Play Console enrollment remain pending.

## Resume here

Use GRADE-BONDHU as the Git root. Run `git status --short --untracked-files=all` before the first commit. Generated test assets, local exports, private inputs, all vaults except server/owner.vault, environment files, signing keys and build outputs are ignored. Keep the public profile assets, app source, tests, docs and lockfile in version control. The Vercel build uses the web project. Avoid dragging the whole folder into a browser uploader.

1. Run npm ci if dependencies are absent, npm run build and npm run owner:preview. Keep the same origin, [localhost port 4174](http://localhost:4174/). Use Update & reload or close existing tabs and reopen. Never wipe browser data to refresh the app. Check / for Welcome, /semester-gpa for the calculator and /dashboard for the dashboard. The separate test server uses port 4173.
2. See [Private portal](PRIVATE_PORTAL.md) to refresh the test snapshot. Keep .tools/owner-local.vault private. The online handler deliberately rejects the local test snapshot. The server reads the repository snapshot directly. A strong password is recommended because public ciphertext permits offline guessing. Publication still requires approval. No cross-device access is active.
3. Next Android gate is an offline installation. Hardware acceleration was unavailable on this PC and the owner chose to proceed without a phone. Software emulation left emulator-5570 offline and was stopped. No virtualization settings changed. With an accelerated emulator or dedicated test phone, disable networking, check adb devices and run npm run sync, npm run apk and npm run test:device. See QA.md for installation, restart, Back, authentication, transfer, print, permissions and reinstall checks.
4. From the repository root on Windows run node scripts/package-source.mjs for artifacts/GradeBondhu-source.zip and artifacts/GradeBondhu-vercel.zip. Compress dist contents to artifacts/GradeBondhu-web.zip. Run node scripts/verify-gate.mjs --archives against the local preview. Android outputs are android/app/build/outputs/apk/debug/app-debug.apk and android/app/build/outputs/bundle/release/app-release.aab.
5. Confirm app ID, production origin, remaining university rules, accessibility, artwork, SDK declarations and distribution requirements in RELEASE.md before any separately approved release.

## Google Play listing kit

The current [listing ZIP](../artifacts/Grade-Bondhu-Play-Store.zip) and extracted Grade-Bondhu-Play-Store folder are local, ignored artifacts. Open START-HERE.html after extraction to preview both languages and copy the descriptions. This kit supersedes the earlier artwork drafts in artifacts/store.

- Grade Bondhu, English and Bangla short and full descriptions, alt text, one shared 512 × 512 RGBA cap icon and two 1024 × 500 RGB feature graphics.
- Each language includes eight 1080 × 1920 phone captures, six 1440 × 2560 small tablet captures and six 2560 × 1440 large tablet captures. The packaged application UI ran in Chrome with simulated Capacitor callbacks and fictional grades. No device or running emulator was connected. Compare with real Android before submission. The artwork is illustrative.
- The local capture and packaging helpers are in .tools/store-capture.mjs, .tools/store-artwork.mjs, .tools/listing-copy.json and .tools/package-play.mjs. Run them from the repository root after syncing Android. Validate all PNGs and the ZIP before releasing. Upload the assets individually by language. Nothing has been published.
