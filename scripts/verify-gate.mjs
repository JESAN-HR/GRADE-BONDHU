import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { hiddenInput } from "./owner-input.mjs";
import { execFileSync } from "node:child_process";
import { unseal } from "../server/vault.mjs";
let password = await hiddenInput();
const local = fs.readFileSync(".tools/owner-local.vault", "utf8").trim();
const data = await unseal(local, password, true);
const courses = data.completedSemesters.flatMap((term) => term.courses);
const credits = courses.reduce((n, row) => n + row.credits, 0);
const quality = courses.reduce((n, row) => n + row.credits * row.gradePoint, 0);
if (process.argv.includes("--archives")) {
  for (const path of [
    "artifacts/GradeBondhu-source.zip",
    "artifacts/GradeBondhu-vercel.zip",
    "artifacts/GradeBondhu-web.zip",
    "android/app/build/outputs/apk/debug/app-debug.apk",
    "android/app/build/outputs/bundle/release/app-release.aab",
  ]) {
    const files = execFileSync("tar", ["-tf", path], { encoding: "utf8" });
    assert(
      !/\.vault|academic-record\.md|owner-verifier|(?:^|\/)(?:\.tools|references)\//im.test(
        files,
      ),
      "Unexpected archive member",
    );
    const bytes = execFileSync("tar", ["-xOf", path], {
      maxBuffer: 128 * 1024 * 1024,
    });
    for (const marker of [
      password,
      local,
      JSON.stringify(data),
      ...courses.map((c) => JSON.stringify(c)),
    ])
      assert(!bytes.includes(marker), "Unexpected private data in " + path);
  }
  console.log(
    "Verified three ZIPs and two Android outputs exclude the test password, private record and encrypted snapshot.",
  );
}
const browser = await chromium.launch({ channel: "chrome" });
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  const requests = new Set();
  context.on("request", (r) => requests.add(new URL(r.url()).origin));
  await page.goto("http://127.0.0.1:4174/owner");
  await page.locator(".visit-ok").click();
  await page.locator("footer").filter({ hasText: "Ready offline" }).waitFor();
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("region", { name: "Owner profile" }).waitFor();
  assert.equal(await page.getByLabel("Owner password").count(), 0);
  for (const f of fs
    .readdirSync("dist/assets")
    .filter((x) => x.endsWith(".js")))
    assert(!fs.readFileSync("dist/assets/" + f, "utf8").includes(password));
  const photo = page.locator(".profile-cover img");
  assert.equal(
    await photo.evaluate(async (img) => {
      await img.decode();
      return img.naturalWidth;
    }),
    1254,
  );
  assert.equal(
    await page
      .getByRole("heading", { name: "MD Habibur Rahman Jesan" })
      .count(),
    1,
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "artifacts/owner-home.png", fullPage: true });
  await page.getByRole("tab", { name: "Academic" }).click();
  await page.getByText(/Govt. Science College/).waitFor();
  await page
    .locator(".profile-school img")
    .evaluateAll((els) => Promise.all(els.map((img) => img.decode())));
  await page.screenshot({
    path: "artifacts/owner-academic.png",
    fullPage: true,
  });
  await page.keyboard.press("ArrowRight");
  const links = page.locator(".profile-grid a");
  await links.first().waitFor();
  assert.deepEqual(
    await links.evaluateAll((items) => items.map((a) => a.href)),
    [
      "https://jesan-hr.github.io/PORTFOLIO/",
      "https://github.com/JESAN-HR",
      "https://www.linkedin.com/in/jesan123/",
      "https://www.facebook.com/JesanHR",
      "https://www.kaggle.com/hrjesan545",
      "https://leetcode.com/u/hr545/",
      "https://codeforces.com/profile/alpha545",
      "https://scholar.google.com/citations?user=LiG-uCYAAAAJ&hl=en",
    ],
  );
  assert(
    await links.evaluateAll((items) =>
      items.every((a) => a.target === "_blank" && a.rel.includes("noreferrer")),
    ),
  );
  await page.screenshot({ path: "artifacts/owner-links.png", fullPage: true });
  for (const lang of ["en", "bn"]) {
    if (lang === "bn") await page.locator(".utilities button").first().click();
    for (const width of [320, 360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const i of [0, 1, 2, 3]) {
        await page.getByRole("tab").nth(i).click();
        const w = await page.evaluate(
          () => document.documentElement.scrollWidth,
        );
        assert(
          w <= width,
          "Owner page overflow " + [lang, width, i, w].join(" "),
        );
        assert(
          !/(?:\+880|\b01\d{9}\b|@|\b\d{3}-\d{2}-\d{3}\b|mailto:|tel:)/i.test(
            await page.locator(".owner-profile").innerHTML,
          ),
        );
        if (
          ((width === 320 && lang === "bn") ||
            (width === 390 && lang === "en")) &&
          (i === 0 || i === 2)
        )
          await page.screenshot({
            path: "artifacts/owner-" + lang + "-" + width + "-" + i + ".png",
            fullPage: true,
          });
      }
    }
  }
  await page.getByRole("tab").nth(3).click();
  await page.locator(".profile-content select").first().selectOption("en");
  await page.locator(".profile-content select").nth(1).selectOption("Dark");
  await page.getByRole("tab", { name: "Personal" }).click();
  await page.screenshot({ path: "artifacts/owner-dark.png", fullPage: true });
  const issues = await new AxeBuilder({ page })
    .include(".owner-profile")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  console.log(
    "Profile accessibility findings",
    issues.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  );
  assert.equal(issues.violations.length, 0);
  assert.deepEqual(
    [...requests].filter((x) => x !== "null"),
    ["http://127.0.0.1:4174"],
  );
  console.log(
    "Verified offline portrait, eight destinations, profile privacy and 48 tab layouts.",
  );
  await page.getByRole("button", { name: "Private portal" }).click();
  await context.setOffline(false);
  await page.getByLabel("Owner password").fill("deliberately incorrect");
  await page.getByText("Unlock", { exact: true }).click();
  await page
    .getByText("Incorrect password. Try again.")
    .waitFor({ timeout: 6000 });
  await page.getByLabel("Owner password").fill(password);
  password = "";
  await page.getByText("Unlock", { exact: true }).click();
  await page
    .getByRole("heading", { name: "My academic record" })
    .waitFor({ timeout: 8000 });
  assert.equal(await page.locator(".owner-term li").count(), 40);
  assert.equal(await page.locator(".owner-term").count(), 7);
  assert.equal(await page.locator(".owner-record .term-graph li").count(), 7);
  const overview = await page
    .locator(".owner-overview strong")
    .allTextContents();
  assert(
    overview[0] === (quality / credits).toFixed(2) &&
      overview[3] === String(quality),
    "Course totals differ",
  );
  const checks = await page.locator(".owner-term p").allTextContents();
  assert(
    checks.every(
      (p, i) =>
        p.includes(
          "University SGPA " + data.completedSemesters[i].portalSgpa.toFixed(2),
        ) &&
        p.includes(
          "Calculated SGPA " + data.completedSemesters[i].portalSgpa.toFixed(2),
        ),
    ),
    "SGPA differs",
  );
  console.log(
    "Verified agreement with all recorded SGPAs and course-weighted cumulative totals.",
  );
  await page.locator(".owner-term summary").first().click();
  const calc = page.locator(".owner-calc");
  assert(
    (await calc.getByLabel("Semester name").inputValue()) ===
      data.plannedSemesters[0],
  );
  await calc
    .locator(".course select:has(option[value='A+'])")
    .selectOption("A+");
  const simulated = await calc
    .locator(".owner-preview strong")
    .allTextContents();
  assert(
    simulated[0] === "4.00" &&
      simulated[1] === ((quality + 12) / (credits + 3)).toFixed(2),
    "New term calculation disagrees with course sums",
  );
  await calc.getByText("Clear estimate").click();
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Private layout overflow",
    );
  }
  assert(await page.evaluate(async () => !(await caches.match("/api/owner"))));
  await page.getByRole("textbox", { name: "Target CGPA" }).fill("3.20");
  await page.getByText(/Required average GPA/).waitFor();
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent("pagehide")),
  );
  await page.getByLabel("Owner password").waitFor();
  assert.equal(await page.locator(".owner-term").count(), 0);
  await page.locator('aside nav a[href="/semester-gpa"]').click();
  await page.waitForSelector(".course");
  await page.locator('aside a[href="/owner"]').click();
  await page.getByRole("button", { name: "Private portal" }).click();
  await page.getByLabel("Owner password").waitFor();
  assert.equal(await page.locator(".profile-cover").count(), 0);
  console.log(
    "Verified unlock, relock after navigation and no plaintext in JS.",
  );
} finally {
  await browser.close();
}
