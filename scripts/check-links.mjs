import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const page = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(process.argv[2] || "http://127.0.0.1:4173/");
  await page.locator(".visit-ok").click();
  await page.locator(".welcome-start").click();
  await page.waitForURL((url) => url.pathname === "/dashboard");
  await page.waitForSelector("main .panel");
  const urls = await page
    .locator("aside nav a")
    .evaluateAll((items) => items.map((a) => a.pathname));
  const pages = new Set();
  for (const path of [
    ...urls.filter((p) => p !== "/dashboard"),
    "/dashboard",
  ]) {
    const previous = await page.locator("main .panel").first().elementHandle();
    await page.locator('aside nav a[href="' + path + '"]').click();
    await page.waitForURL((u) => u.pathname === path);
    await page.waitForFunction((before) => !before.isConnected, previous, {
      timeout: 8000,
    });
    await page.waitForSelector("main .panel:visible");
    const content = await page.locator("main").innerText();
    assert(
      !pages.has(content),
      "Duplicate " + path + " " + content.slice(0, 90),
    );
    pages.add(content);
    if (path === "/marks") {
      await page.getByLabel("Marks earned").fill("79.99");
      await page.getByText("A · 3.75", { exact: true }).waitFor();
    }
    console.log(path, content.split("\n")[0]);
    if (["/marks", "/overall", "/target", "/final"].includes(path))
      await page.screenshot({ path: "artifacts" + path + ".png" });
  }
  assert.equal(pages.size, 19);
} finally {
  await b.close();
}
