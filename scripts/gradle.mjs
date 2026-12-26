import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
const win = process.platform === "win32";
const task = process.argv[2];
if (
  ![
    "assembleDebug",
    "bundleRelease",
    "validateReleaseBundle",
    "lintDebug",
    "testDebugUnitTest",
    "assembleDebugAndroidTest",
    "connectedDebugAndroidTest",
  ].includes(task)
)
  throw Error("Unknown task");
const env = { ...process.env };
if (fs.existsSync(".tools/sdk")) env.ANDROID_HOME = path.resolve(".tools/sdk");
if (fs.existsSync(".tools")) {
  const jdk = fs.readdirSync(".tools").find((s) => s.startsWith("jdk-"));
  if (jdk) env.JAVA_HOME = path.resolve(".tools", jdk);
}
const r = spawnSync(
  win ? "gradlew.bat" : "./gradlew",
  [task, "--max-workers=3", "--console=plain"],
  { cwd: "android", env, stdio: "inherit", shell: win },
);
process.exit(r.status ?? 1);
