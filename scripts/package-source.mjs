import { execFileSync } from "node:child_process";
import fs from "node:fs";
const root = [
  ".gitignore",
  ".env.example",
  "README.md",
  "package.json",
  "package-lock.json",
  "index.html",
  "playwright.config.ts",
  "vite.config.ts",
  "capacitor.config.ts",
  "eslint.config.js",
  "tsconfig.json",
  "src",
  "api",
  "server",
  "vercel.json",
  ".vercelignore",
  "scripts",
  "tests",
  "docs",
  "public",
  "qa/grade-cases.json",
  "android/.gitignore",
  "android/gradle",
  "android/gradlew",
  "android/gradlew.bat",
  "android/gradle.properties",
  "android/build.gradle",
  "android/settings.gradle",
  "android/variables.gradle",
  "android/capacitor.settings.gradle",
  "android/app/.gitignore",
  "android/app/build.gradle",
  "android/app/capacitor.build.gradle",
  "android/app/proguard-rules.pro",
  "android/app/src",
];
const files = [];
function visit(path) {
  if (/\.vault(?:\.|$)/i.test(path)) return;
  if (
    /^(android\/app\/src\/(main\/assets|androidTest\/assets))($|\/)/.test(
      path,
    ) ||
    /\.(jks|keystore|apk|aab|zip)$|local.properties$/.test(path)
  )
    return;
  const stat = fs.lstatSync(path);
  if (stat.isDirectory())
    for (const s of fs.readdirSync(path)) visit(path + "/" + s);
  else if (stat.isFile()) files.push(path);
}
for (const path of root) visit(path);
fs.mkdirSync("artifacts", { recursive: true });
if (!files.includes("android/gradle/wrapper/gradle-wrapper.jar"))
  throw Error("Missing Gradle wrapper");
execFileSync(
  "tar",
  ["-a", "-cf", "artifacts/GradeBondhu-source.zip", "-T", "-"],
  { input: files.join("\n") + "\n" },
);
console.log(files.length, "files in source package");
const deployment = files.filter((file) =>
  /^(?:api\/owner\.js|server\/(?:vault|owner-handler)\.mjs|(?:public|src)\/.+|package(?:-lock)?\.json|index\.html|tsconfig\.json|vite\.config\.ts|vercel\.json)$/.test(
    file,
  ),
);
if (
  deployment.some((p) =>
    /\.vault|\.env|academic-record|owner-verifier/.test(p),
  ) ||
  !deployment.includes("api/owner.js")
)
  throw Error("Review deployment files");
execFileSync(
  "tar",
  ["-a", "-cf", "artifacts/GradeBondhu-vercel.zip", "-T", "-"],
  { input: deployment.join("\n") + "\n" },
);
console.log(
  deployment.length,
  "public build inputs and function files in Vercel archive",
);
