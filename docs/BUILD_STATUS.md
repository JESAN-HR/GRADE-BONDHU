# Grade Bondhu build status

Local handoff updated 21 December 2026. The master specification, both private references and 50 grade examples were reviewed. The project root is now the GRADE-BONDHU folder directly on the Desktop. Recovery with only Git-selected files and the owner password was tested successfully. Subsequent owner choices below supersede the older defaults in the specification.

## Current directions

Web first. Android work is paused by request pending a later decision. Use the Grade Bondhu name, charcoal and pure white, black graduation cap on white, and “গ্রেডের প্রতি মায়া ?” on Dashboard. Keep internal storage identifiers stable. Hosting choice is Vercel. **Local testing only** was confirmed. Nothing has been deployed or published. No production signing credentials were used.

- The first web visit in a tab shows “Do you know?” with rotating bilingual facts, pause, next, dismiss and a black Google Play control. The store URL remains empty. The control explains the pending release. Update playUrl in src/VisitWindow.tsx only when a listing exists.
- Quick CGPA was removed. /quick leads to Overall CGPA. Its manual calculator accepts earlier calculation JSON files. Semester graph, Dashboard and Overall CGPA show labelled semester and cumulative bars. Per-calculation upload/download is separate from complete backups.
- Jesan's Maya at /owner has the public introduction, portrait, three schools and logos, eight clickable profile names and preferences. The thesis update was removed. Scroll to Private portal. Only /owner/calculation prompts for a password.
- The portal uses a separate encrypted, read-only server snapshot. Scrypt and AES-256-GCM replace the client verifier. The supplied course record was processed locally with identifiers and contacts excluded. All 40 course entries from seven terms were used. The file's manual cumulative quality-point summary differs from the sum of the course rows, so use the rows. Planned semesters do not add any credits. The Git-ready encrypted snapshot is server/owner.vault. It is excluded from browser assets and handoff archives. Unlock automatically loads the completed terms. Enter only the next courses or a new SGPA and credits to preview the semester GPA, weighted overall CGPA and graph. The next-semester and target tools are temporary. Exit, hide, mask or lock to clear the view. Other students' records stay local.

## Milestones

| Phase | Status                                 | Evidence                                                                                                                                                                             |
| ----- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A     | Implemented and browser tested         | Shared TypeScript and decimal engine, all 50 distinct QA cases in both JS runs, bilingual calculator, initial three rows, draft, mode persistence and reload.                        |
| B     | Implemented and browser tested         | 18 sidebar destinations, report and private route, rail, drawer, theme, typography, term management, IndexedDB v3 and balance. Six viewport widths and both languages.               |
| C     | Web tested, Android built              | Offline PWA, 38 precached entries, 1423.66 KiB. JDK 21, SDK 37.0 and Gradle 9.8.2. SQLite and native file picker compiled. Android runtime unverified.                               |
| D     | Implemented and browser tested in part | Weighted, goal, exam, what-if, retake and scale tools, chart filters, CSV and print. See GRADING_SOURCES.md for programme limits.                                                    |
| E     | Web and storage tests passed           | Individual JSON, plain and encrypted backups, revision conflict handling, failure recovery, masking and separate owner record. Physical device lock and transfers remain unverified. |
| F     | Local artifacts built                  | Offline ZIP, clean Vercel inputs, source ZIP, debug APK, unsigned release bundle and store drafts. No external release.                                                              |

## Evidence

- npm run format, npm run typecheck, npm run lint, npm test and npm run sync. 112 Vitest tests passed. Prior npm audit reported no known advisories. Main JS 545.45 kB, gzip 175.17 kB, above Vite's 500 kB advisory. Complete downstream licence review before distribution.
- npm run e2e passed 16 Chrome scenarios. npm run owner:test passed three synthetic server tests including wrong credentials, rate limits, environment separation, response headers and tamper detection. node scripts/check-links.mjs http://localhost:4174/ confirmed 18 distinct destinations. scripts/verify-gate.mjs uses a hidden password prompt on the loopback preview and no recorded traces. The public profile passed 48 responsive tab checks. Screenshots in artifacts include visit-390.png, owner-academic.png, semester-graph-390.png and synthetic-record.png. Private record screenshots are excluded.
- The Vercel input ZIP was extracted to an isolated folder and built with local dependencies. The function denied access with no server variable configured. Hosting and firewall behaviour have not been exercised remotely.
- Gradle :app:assembleDebug :app:testDebugUnitTest :app:assembleDebugAndroidTest :app:lintDebug :app:bundleRelease succeeded. Lint reported 0 errors and 28 warnings. apksigner verified the debug APK and jarsigner confirmed an unsigned AAB. Older Android checks verified min 26 and target 37. No production key used.

## Resume here

Use GRADE-BONDHU as the Git root. Run `git status --short --untracked-files=all` before the first commit. Generated test assets, local exports, private inputs, all vaults except server/owner.vault, environment files, signing keys and build outputs are ignored. Keep the public profile assets, app source, tests, docs and lockfile in version control. The Vercel build uses the web project. Avoid dragging the whole folder into a browser uploader.

1. Run npm ci if dependencies are absent, npm run build and npm run owner:preview. Keep the same origin, [localhost port 4174](http://localhost:4174/). Use Update & reload or close existing tabs and reopen. Never wipe browser data to refresh the app. A new tab session shows the visit window. The separate test server uses port 4173.
2. See [Private portal](PRIVATE_PORTAL.md) to refresh the test snapshot. Keep .tools/owner-local.vault private. The online handler deliberately rejects the local test snapshot. The server reads the repository snapshot directly. A strong password is recommended because public ciphertext permits offline guessing. Publication still requires approval. No cross-device access is active.
3. Only if Android work resumes, note that hardware acceleration was unavailable. Software emulation left emulator-5570 offline and was stopped. No virtualization settings changed. With an accelerated emulator or dedicated test phone, disable networking, check adb devices and run npm run sync, npm run apk and npm run test:device. See QA.md for installation, restart, Back, authentication, transfer, print, permissions and reinstall checks.
4. From the kit on Windows run node scripts/package-source.mjs for artifacts/GradeBondhu-source.zip and artifacts/GradeBondhu-vercel.zip. Compress dist contents to artifacts/GradeBondhu-web.zip. Run node scripts/verify-gate.mjs --archives against the local preview. Android outputs are android/app/build/outputs/apk/debug/app-debug.apk and android/app/build/outputs/bundle/release/app-release.aab.
5. Confirm app ID, production origin, remaining university rules, accessibility, artwork, SDK declarations and distribution requirements in RELEASE.md before any separately approved release.
