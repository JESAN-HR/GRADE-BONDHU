# Grade Bondhu build status

Local handoff updated 1 January 2027. The master specification, both private references and 50 grade examples were reviewed. The project root is now the GRADE-BONDHU folder directly on the Desktop. Recovery with only Git-selected files and the owner password was tested successfully. Subsequent owner choices below supersede the older defaults in the specification.

## Current Android work · 0.2.0 (4)

The new build opens Home and uses the Android-only charcoal layout, bottom navigation, semester graph, course grade sheet, planner dial and Appearance preferences. The web layout is unchanged. More → Settings → Owners Info → Private portal now unlocks locally. Gradle checks the encrypted asset against server/owner.vault. Update the repository vault and rebuild to refresh it. The vault can be extracted as ciphertext from the package. See [Private portal](PRIVATE_PORTAL.md).

The owner authorized local signing of 0.2.0 (4). The signed release was verified and remains outside Git. Nothing was uploaded or published. Before submission, confirm a safe reviewer workflow using sample data and test on a real phone.

## Verification for 0.2.0 (4)

TypeScript, ESLint, 114 unit tests, three owner service tests, 26 web browser tests, the Android bridge simulation and four Android asset tests passed. The simulation uses a temporary SQLite database and an encrypted fictional record. It exercises wrong and correct passwords, relocking on background, no owner API calls, grade sheets, the target dial, switching accents, restoring charcoal and narrow-screen navigation. It uses client navigation for the bundled information pages. The actual owner password was not used. No physical device was connected.

Gradle built the debug APK, instrumentation APK and unsigned release bundle. Both app packages matched all 51 dist files and one encrypted native asset. The debug APK passed signature and alignment verification. Bundletool and 16 KB checks passed. Lint found zero errors and two warnings about an available Gradle update and generated XML. No Internet or storage permission was added.

- Test APK in artifacts/Grade-Bondhu-0.2.0-4-debug.apk. SHA-256 5215B50486739FD8E7E62828640EE65AECE3A3AD12A660EA534E8DB6516C7633
- Unsigned AAB in android/app/build/outputs/bundle/release/app-release.aab. SHA-256 5B8D0C40305228ABA9D12D82665222BD544E969C7389ED2BE0B1B62B6F46CEB0
- Simulated screenshots in artifacts/android-overview.png, android-grades.png and android-target.png. Test the real portal on a phone before release, especially memory usage during scrypt, Android Back and locking.

## Current signed Android bundle

**0.2.0 (4)** · dev.gradebondhu.app · 7,019,240 bytes

Signed file `%USERPROFILE%\GradeBondhu-Releases\0.2.0-4\Grade-Bondhu-0.2.0-4-signed.aab`

SHA-256 `EACAC70DEF069B40DA4E0881D406ED68ACD6F638E0044E9A876A680B943B698F`

Strict JAR verification matched the 0.1.2 upload certificate. All 436 original entries were unchanged. Bundletool validated the signed AAB. The matching mapping.txt, upload-certificate.der and SHA256SUMS.txt are in the same folder. All three checksums passed. Confirm version code 4 is available in Play Console.

## Archived 0.1.2 bundle

The previous signed build is **0.1.2 (3)** for `dev.gradebondhu.app`. This archived build uses the external browser and lacks the redesign. Its path is `%USERPROFILE%\GradeBondhu-Releases\0.1.2-3\Grade-Bondhu-0.1.2-3-signed.aab`. The folder also holds the matching R8 mapping, public upload certificate and SHA256SUMS.txt. Keep all release files outside Git. No upload or publication was performed. Check Play Console for available codes before signing the next build.

Strict JAR verification matched the existing upload certificate and signed bundletool validation passed. All 436 original package entries matched. Only the three signature entries were added. Verified all 52 web files, all three release checksums, 16 KB alignment, 114 unit tests, four Android unit tests and nine focused browser tests including the bilingual portal handoff, Settings order and major options. Release lint reported zero errors and two warnings. The signed file is 7,005,910 bytes. SHA-256 is `2FC74AA53F17B5AE2A84C454631347F5515FE656825A459B81F9780BA3A27032`.

## Current directions

The [Google Play publishing guide](../GOOGLE_PLAY_PUBLISHING.txt) contains copy-ready English and Bangla listings, declarations to confirm, release notes, testing and signing steps. All six public guide URLs returned HTTP 200. Checked both language listings against length limits and all 51 PNGs against the image manifest. A public support email, final account decisions, and device testing are still outstanding.

Android development resumed after the web milestone. The local Android build is ready for device testing. The owner approved local signing through Android 0.2.0 (4). Upload and publication still require approval. Use the Grade Bondhu name, charcoal and pure white, black graduation cap on white, and “গ্রেডের প্রতি মায়া ?” on Dashboard. Keep internal storage identifiers stable. Hosting choice is Vercel. **Local testing only** was confirmed. This update has not been deployed or published. The upload key and recovery instructions are outside Git.

- On a fresh web visit, / and /dashboard show the IT fact dialog, then Welcome. Let’s go opens Dashboard. Direct web calculator links retain the once-per-tab prompt. Android launches into Semester GPA. The sidebar logo and name open Dashboard on desktop, tablet and mobile. Owners Info comes first in Settings, directly above Appearance, and keeps /owner and /owner/calculation. The store URL remains empty. The control explains the pending release. Update playUrl in src/VisitWindow.tsx only when a listing exists.
- Quick CGPA was removed. /quick leads to Overall CGPA. Its manual calculator accepts earlier calculation JSON files. Semester graph, Dashboard and Overall CGPA show labelled semester and cumulative bars. Per-calculation upload/download is separate from complete backups.
- Owners Info at /owner has the public introduction, portrait, three schools and logos, eight clickable profile names and preferences. The thesis update was removed. Scroll to Private portal. Only /owner/calculation prompts for a password.
- The portal uses a separate encrypted, read-only server snapshot. Scrypt and AES-256-GCM replace the client verifier. The supplied course record was processed locally with identifiers and contacts excluded. The updated vault retains the 45 published entries and a separately flagged provisional Title Defense grade. The file's manual cumulative quality-point summary differs from the sum of the course rows, so use the rows. Planned semesters do not add any credits. The Git-ready encrypted snapshot is server/owner.vault. It is excluded from browser assets and handoff archives. Unlock automatically loads the completed terms. Enter only the next courses or a new SGPA and credits to preview the semester GPA, weighted overall CGPA and graph. The next-semester and target tools are temporary. Exit, hide, mask or lock to clear the view. Other students' records stay local.

## Batch 66 Cse and private planner

The offline catalogue covers all 11 semesters. Students can choose a major in English or Bangla. The on-device preference controls the two Summer and two Fall electives. The catalogue contains all 16 options. Each major has 154.5 credits including the one-credit Title Defense. It can stay pending in Fall 2026 or be added later to an existing five-course term. FYDP phases I and II are separate courses. The 2027 terms have 15.5, 12 and 9 credits. Fees are student estimates. Electives are provisional and an unconfirmed extra Fall project is excluded.

The encrypted owner record stores the selected major and the provisional grade. The published-only switch recalculates totals, targets and the graph. Semester drafts stay in memory until lock and the planner includes completed earlier estimates. Verified local unlock, the published-only switch, each planned course list, lock and the private Markdown round-trip. Keep private exports out of Git. Check for an overriding GRADEBONDHU_OWNER_RECORD before deployment. The catalogue update was verified before signing. No deployment.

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
- Android 0.2.0 (4), dev.gradebondhu.app, minimum API 26, target API 37. Built debug APK, instrumentation APK and minified unsigned release bundle. Four Gradle unit tests passed. Latest release lint reported zero errors and two warnings (Gradle update and generated Capacitor XML). Gradle flags future version 10 deprecations.
- The bundle passed bundletool, 16 KB page configuration and 64-bit SQLCipher ELF layout checks. APK v2 signature and zipalign passed. The Gradle output remains unsigned. The debug manifest has no Internet or storage permission. Release validation compares the single encrypted native asset with the repository vault and rejects additional vaults, signing keys and test payloads.
- Android has a scalable cap splash and adaptive launcher icon, safe area and system bar handling, mobile save feedback, a Back confirmation during term editing, and an offline help page for outdated WebViews. Android shows Jesan's public profile. Settings → Owners Info → Private portal works offline. Store promotion remains web-only.
- The Chrome Android bridge simulation used a temporary SQLite database for a bilingual draft, connection recovery after reload, Back, export, locking, unlocking and disabling the lock. See artifacts/android-simulation.png. All 50 instrumentation fixtures passed separately in a Node VM. No Android runtime test has passed yet.

## Public pages and current Android build

The public [About, Privacy Policy and Delete Data pages](../README.md#public-pages-for-google-play) have English and Bangla URLs. All six returned HTTP 200 directly on the local preview, without scripts. The portfolio contact anchor was verified. The footer and Privacy & data link to these pages. No deployment or public URL verification was performed. After deployment, copy the production /privacy-policy link for Play Console.

The rebuilt debug APK and unsigned AAB include these pages and the updated Dashboard link and Owners Info label. The current signed release includes these changes. The older 0.1.0 files below are archived.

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

The current [listing ZIP](../artifacts/Grade-Bondhu-Play-Store-0.2.0-4.zip) and extracted Grade-Bondhu-Play-Store-0.2.0-4 folder are local, ignored artifacts. Open START-HERE.html after extraction to preview both languages and copy the descriptions. This kit supersedes the earlier artwork drafts in artifacts/store.

- Grade Bondhu, English and Bangla short and full descriptions, alt text, one shared 512 × 512 RGBA cap icon and two 1024 × 500 RGB feature graphics.
- Each language includes eight 1170 × 2080 phone captures, eight 1296 × 2304 small tablet captures and eight 2880 × 1620 large tablet captures. The packaged application UI ran in Chrome with simulated Capacitor callbacks and fictional grades. No device or running emulator was connected. Compare with real Android before submission. The artwork is illustrative.
- For 0.2.0 (4), all 53 capture source files matched the signed AAB. All 51 PNGs and 62 ZIP entries were checked. Both gallery tabs and copy controls passed. Local scripts in .tools run in this order from the project root after Android sync — cap4.mjs, ten4.cjs, ten4.mjs, graphic4.mjs and publish4.mjs. Archive the output folder contents after checking both languages. No upload or publication.
