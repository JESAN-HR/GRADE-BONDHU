# Data and recovery

The public policy is /privacy-policy. The deletion instructions are at /delete-data. Add /bn before either path for Bangla. The /privacy application route opens the actual privacy controls, including the local erase confirmation. See [public pages](../README.md#public-pages-for-google-play).

## Data boundaries

There is no account or synchronization service. Web data belongs to one browser profile and origin, including scheme and port. localhost and 127.0.0.1 do not share data. Android uses private SQLite. Removing the app, clearing data, browser eviction or device loss can remove the only copy. [Persistent storage](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist) is requested where supported and may be declined.

Dexie versions 1–3 add revisioned snapshots and the charcoal default. The old Semi Dark, Emerald, Modern combination is migrated once. Android uses Capacitor Community SQLite, no database encryption, a single parameterized snapshot row and a revision migration. Large text is read in bounded segments with revision checks. Academic rows never go in URLs or service worker caches. The central writer serializes and coalesces updates, attempts a flush on lifecycle changes and announces success after commit. A process killed before a write completes can lose the last input. Normal saves use compare-and-swap. A stale writer cannot repopulate an erased installation. The database retains an empty snapshot with a new revision after erasure.

A lock or mask reduces accidental viewing. Masking removes academic screens from the rendered tree. On Android, device confirmation can be enabled separately. It does not encrypt the database. The [optional private web portal](PRIVATE_PORTAL.md) decrypts one server snapshot when the owner enters the correct password. The browser clears the in-memory record on exit or when hidden. Local backup, erase and restore leave the server snapshot untouched. Neither device credentials nor the owner password is exported. The visit window remembers dismissal in session storage.

## File choices

- Download JSON on the semester page, an individual saved term or manual Overall CGPA creates a readable GradeBondhu/calculation/1 file. Older Quick CGPA files open in manual Overall CGPA. The file contains the inputs, policy and timestamp, plus SHA-256 for accidental damage. Upload it into the matching calculator. A semester loads as a reviewed draft. A duplicate saved ID is refused. A related retake needs its earlier attempt. Transfer complete histories using the full backup instead. Maximum input size 1 MiB.
- Backup & restore creates GradeBondhu/1 with export time, terms, attempts, policy snapshots, opening balance, draft, scenarios, settings and custom scales. Plain backups include a SHA-256 digest. This is an accidental corruption check. A deliberately rewritten plain file is untrusted.
- A nonempty passphrase selects Web Crypto PBKDF2-HMAC-SHA-256 with 600,000 iterations and a random 16-byte salt. AES-256-GCM uses a fresh random 12-byte IV, a 128-bit tag and the format identifier as additional authenticated data. Passphrases are not retained. A lost passphrase cannot be recovered. Maximum backup file 16 MiB. Application snapshot limit 3 million JSON code units, 160 semesters, 120 rows per semester, 50 custom scales and 50 scenarios.
- Review the backup preview before applying. Merge adds unseen semester, scenario and scale IDs and preserves local preferences, draft, opening balance and existing IDs. Check for overlapping aggregate credits. Replace swaps the complete snapshot after confirmation and preserves the local privacy mask and platform lock. Files with invalid versions, unsupported relationships, invalid recorded values or failed authentication are refused. Incomplete draft rows can remain incomplete. Keep your own backup before replacing.
- Printable summaries and formula-guarded UTF-8 CSV are for reading. They cannot recreate the full database. Exported files can expose academic data. Only use destinations you trust.

## If something goes wrong

1. Keep an unsaved tab open. Use Rescue export before reloading, especially if another tab wrote first. A failed update keeps pending edits in memory. Free storage or permit site storage, then Retry. A read failure never overwrites the existing database.
2. If a browser looks empty, check the exact origin and profile. Confirm your most recent successful backup date. Select the JSON file in Backup & restore, after entering the passphrase if used.
3. Check the counts and duplicate IDs. Confirm merge or, after saving a copy, replace. Check semester order, retake links and the opening balance.
4. Delete scenarios, courses and semesters only after checking linked records. Unlink dependent retakes first. Removing records clears related draft references and scenarios. Erase all resets academic data and preferences. No secure physical erasure is promised. Old external files can reintroduce deleted data only by explicit restore.
5. Verify system backup and device-transfer behaviour on target devices. The manifest opts out and excludes storage via legacy and modern rules. OEM transfer behaviour can differ. See [Android backup controls](https://developer.android.com/identity/data/autobackup).
