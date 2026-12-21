import fs from "node:fs";
import { seal, unseal } from "../server/vault.mjs";
import { hiddenInput } from "./owner-input.mjs";
import { readRecord } from "./record-input.mjs";

const [path, mode] = process.argv.slice(2);
if (!path || (mode && !["--online", "--repository"].includes(mode)))
  throw Error(
    "Pass the private record path and optionally --repository or --online.",
  );
const local = !mode;
let record;
try {
  record = readRecord(fs.readFileSync(path, "utf8"));
} catch {
  throw Error(
    "Cannot read the academic record. Check the path and JSON schema.",
  );
}
const password = await hiddenInput();
if (!local && password !== (await hiddenInput("Confirm password (hidden): ")))
  throw Error("Passwords differ.");
const vault = await seal(
  record,
  password,
  local,
  mode === "--repository" ? "repository" : "standard",
);
if (
  JSON.stringify(await unseal(vault, password, local)) !==
  JSON.stringify(record)
)
  throw Error("Verification failed");
fs.mkdirSync(".tools", { recursive: true });
const dest =
  mode === "--repository"
    ? "server/owner.vault"
    : local
      ? ".tools/owner-local.vault"
      : ".tools/owner-online.vault";
fs.writeFileSync(dest + ".tmp", vault, { mode: 0o600 });
fs.renameSync(dest + ".tmp", dest);
console.log(
  "Verified encrypted record in",
  dest,
  "·",
  record.completedSemesters.length,
  "semesters ·",
  record.completedSemesters.flatMap((s) => s.courses).length,
  "courses. No upload.",
);
