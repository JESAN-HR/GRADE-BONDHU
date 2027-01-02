# Owners Info

The profile at /owner is public. The picture and eight outbound links are public too. Offline copies of the [portfolio portrait](https://jesan-hr.github.io/PORTFOLIO/) and the [school logos](https://sites.google.com/view/hr-jesan/about-me/academic-qualification) are used with the owner's direction. Only the education details chosen for the public profile are shown. The university transcript is separate.

## Local testing

Run the following from the starter kit after installing dependencies. Use the same loopback hostname and port as your earlier preview to retain your own browser data.

```sh
npm run build
npm run owner:preview
```

The preview listens on 127.0.0.1 port 4174. Open [Owners Info](http://localhost:4174/owner) and scroll to Private portal. The preview prefers server/owner.vault and falls back to .tools/owner-local.vault if the repository snapshot is absent at startup. An existing encrypted copy is sufficient. If a new checkout needs a snapshot or the courses change, run the following with the actual private path.

```sh
npm run owner:prepare -- "PATH/academic-record.md" --repository
```

This command prompts for the local password without echoing it, verifies the encryption round trip and replaces the repository snapshot. Keep the original file outside the project. The importer accepts the JSON block in the supplied format. It selects the degree credit requirement, completed semester names and portal SGPAs, course codes, names, grades, grade points, credits and planned semester names. Extra student fields, IDs, text and manual cumulative summaries are discarded. Calculations use the saved course grades and credits and validate each grade point against the UGC table. No future grades are assumed. The private next-semester calculator starts with all historical credits and quality points already loaded. Enter just the new courses or a semester GPA and its GPA credits. The projected graph, estimates and target field are temporary. They clear on lock.

The server accepts same-origin JSON POSTs to /api/owner. Responses are marked private and no-store. The password travels to this server for each unlock. Do not log request or response bodies. Decrypted results stay in the open page until the app locks or unmounts it. They are excluded from local records, reports and backups. An unlocked device, browser extensions or developer tools can still see them. The site cannot retract copies made by someone viewing the data.

The offline calculators and the profile do not need this server. The plain Vite preview and static web ZIP do not contain the owner snapshot. Ordinary Grade Bondhu records stay in the user's local database. There is no account or upload service for ordinary students.

## Offline Android portal from 0.2.0

Open More → Settings → Owners Info → Private portal. Gradle packages only the encrypted server/owner.vault as a native asset outside public/. The DeviceTools bridge returns ciphertext to the app. A dedicated worker derives the key and authenticates the v1 envelope locally using the same parameters as the web server. The portal clears the unlocked view on exit, masking or backgrounding. No portal API call, private record in SQLite, or saved password is needed. Normal student calculations stay separate.

Refresh server/owner.vault using the repository command above, rebuild the Android app and distribute an approved update for each snapshot change. A Vercel deployment never refreshes installed apps. The vault is readable as ciphertext by anyone with the APK. Old copies remain usable with the old password. Use a long, unique passphrase. Test on lower-memory phones because the worker needs about 128 MiB for scrypt in addition to the app. Use a fictional record for reviewer access.

## GitHub recovery

Only server/owner.vault is eligible for Git. It holds a compressed encrypted snapshot with a random salt and nonce, scrypt and AES-256-GCM. The password and original file are excluded. Anyone with the file can try password guesses offline. Publishing an older version to a public repository makes it impossible to reliably retract every copy. A long unique password is recommended.

After cloning the repository run npm ci, npm run build and npm run owner:preview. Go to /owner/calculation and enter the original password. No original Markdown file, .tools folder or Vercel account is required. Keep the password separately. New estimates do not update the snapshot.

For future updates use the command above with the current source file, verify locally, then include the updated encrypted file in the next approved Git release. The Vercel function reads server/owner.vault unless GRADEBONDHU_OWNER_RECORD overrides it. Local testing only has been authorised. Static web files and ZIP handoffs exclude the snapshot. The server throttles attempts per instance. This cannot prevent offline guessing.
