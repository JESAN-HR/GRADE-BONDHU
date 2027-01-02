# Grade Bondhu release checklist

Local preparation only. The owner approved signing a local Android App Bundle. Nothing was uploaded or published. Confirm a permanent application ID, brand and production origin with the owner before the first public release.

## Static website

Deploy only the contents of dist at the root of a stable HTTPS origin. Use a 200 fallback to /index.html for non-file routes including /privacy, /dashboard and /owner. Missing JS, fonts and icons must return 404. Serve the manifest as application/manifest+json, SW and modules with JavaScript MIME types and WOFF2 as font/woff2. Revalidate index.html, manifest.webmanifest and sw.js with Cache-Control no-cache. Use one-year public immutable caching for content-hashed assets. Stage assets first and keep old hashed files through the update window. Avoid third-party scripts and analytics.

A service worker claims the page after precaching, queues later versions, and exposes an update action. Finish edits before activating. The app stores data in IndexedDB independently of the shell. Test offline reload after one successful load. Use the same protocol, host and port for all future versions. GradeBondhu-web.zip contains static files only.

## Vercel

Vercel is the intended host. The local GradeBondhu-vercel.zip contains only selected Vite inputs and the Node function. It excludes the private data, secrets, Android and test assets. Follow the [private portal checklist](PRIVATE_PORTAL.md) before any authorised deployment. Do not redirect API paths to index.html. After a confirmed Play release, add the actual HTTPS Play Store listing to playUrl in src/VisitWindow.tsx and check the installation link. Until then the web button explains the pending release.

## Android

- Working identifier dev.gradebondhu.app. Version 0.2.0, versionCode 4. The previous signed 0.1.2 bundle lacks the redesign and offline portal. See the [signed release handoff](BUILD_STATUS.md#current-signed-android-bundle). Change namespace, activity package, config, resources and test assertions consistently before changing the application ID. Increment versionCode for every upload.
- Capacitor 9 packages the web assets, starts locally with no remote URL, and skips service worker registration on Android. JDK 21, API 37, minimum 26. See [Capacitor Android](https://capacitorjs.com/docs/android) and the [version 9 migration guide](https://capacitorjs.com/docs/updating/9-0).
- Run npm ci, npm run sync, npm run apk and npm run bundle. APK output is android/app/build/outputs/apk/debug/app-debug.apk. AAB output is android/app/build/outputs/bundle/release/app-release.aab. The bundle command also checks the bundletool format, 16 KB native library layout and excluded files. Save android/app/build/outputs/mapping/release/mapping.txt with each release to interpret minified stack traces. The debug key is generated locally by the Android toolchain. The unsigned release AAB is for inspection and cannot be installed as an APK.
- For approved releases, reuse the existing upload key in Android Studio's signed bundle wizard. Local recovery instructions are in `%LOCALAPPDATA%\GradeBondhu\Signing\RECOVERY.txt`. The Windows-protected backup on the same PC still needs a separate off-device copy and password manager entry. Keep passwords and keys out of source and logs. Enrol in Play App Signing, protect the upload key backup and test the Play-generated splits on an internal track after approval. Verify the signed AAB with `jarsigner -verify -verbose -certs` and compare the signer fingerprint with the upload certificate before any approved upload. Review [app signing](https://developer.android.com/studio/publish/app-signing) and [Android App Bundles](https://developer.android.com/guide/app-bundle). Do not distribute the debug build as a production app.
- Validate install, airplane-mode cold start, native SQLite, Back, lock recovery, export picker, print/PDF, both directions of JSON transfer, update-in-place and uninstall/reinstall on actual Android. Confirm the device lock prompts again on changes, the app relocks after backgrounding and cancelling a change keeps the previous setting. Check network permissions, exported components, supported ABIs, the bundled native SQLite libraries and 16 KB page-size compatibility. No device certification is implied by compilation.

## Public store links

After deploying, open /about, /privacy-policy and /delete-data on the production HTTPS domain in a signed-out browser. Check the Bangla switch and contact link. The Vercel rewrites serve static documents directly. On another static host, map the English and /bn paths to the matching .html files before applying the SPA fallback.

Use /privacy-policy for the [Google Play privacy policy](https://support.google.com/googleplay/android-developer/answer/10144311). The /privacy route opens calculator controls. Grade Bondhu has no student account creation. The /delete-data page explains local removal, including exported copies. If the app adds account creation, implement [account deletion](https://support.google.com/googleplay/android-developer/answer/13327111) and update the declaration and policy.

## Play review

Checked 21 December 2026 against the linked pages. Recheck immediately before submission. The [target API page](https://support.google.com/googleplay/android-developer/answer/11926878) lists API 36 or higher for new ordinary phone apps and updates. This project targets 37. [Testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465) include a closed test of at least 12 opted-in testers for 14 consecutive days for applicable personal accounts created after 13 November 2023. Account type and eligibility are unknown.

Supply the actual developer identity, support contact, publicly reachable privacy URL, app access instructions for restricted areas, target audience, content rating, ads declaration and [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469) answers. The offline Android build contains the public profile and an offline, restricted Private portal. Confirm a separate review path with fictional data before submitting. Never supply a private owner password as a reviewer login. Verify keyboard, scaling, TalkBack, contrast and Bangla rendering. Inspect [store artwork requirements](https://support.google.com/googleplay/android-developer/answer/9866151) before final screenshots. Local art in artifacts/store includes a 512×512 icon and a 1024×500 feature graphic. Capture native screenshots with fictional records after device verification. Never submit the private references.

### Data safety working draft

The final manifest requests no internet or broad storage permission. AndroidX contributes a package-specific receiver permission. The app has no account, ads, analytics or cloud SDK. Calculations and storage are local. The working declaration is no developer collection or sharing during ordinary Android use, subject to the final SDK, hosting and distribution review. File exports, print destinations and external links are initiated by the user. The browser host may receive request metadata. Confirm the actual host's retention, logging and third-party practices. Describe deletion through Privacy & data and caution that exported copies remain. Do not claim all stored data is encrypted. Confirm the Play forms against final behaviour.

## Store copy for review

**Grade Bondhu**

Calculate GPA, track semesters and plan your next grades offline.

Enter marks or grades and see how credits affect your result. Keep semester history on your device, compare what-if plans, estimate final marks and carry a backup between installations. English and Bangla work offline. Calculations are unofficial. Check your programme's current rules.

**Grade Bondhu**

অফলাইনে জিপিএ হিসাব করুন, সেমিস্টারের ফল রাখুন ও পরের লক্ষ্য ঠিক করুন।

নম্বর বা গ্রেড দিয়ে দেখুন ক্রেডিট কীভাবে ফল বদলায়। নিজের ডিভাইসে সেমিস্টারের হিসাব রাখুন, সম্ভাব্য ফল মিলিয়ে দেখুন, ফাইনালে কত নম্বর দরকার জানুন এবং ব্যাকআপ নিন। বাংলা ও ইংরেজিতে অফলাইনেও ব্যবহার করা যায়। হিসাবটি অনানুষ্ঠানিক। নিজের প্রোগ্রামের বর্তমান নিয়ম যাচাই করুন।
