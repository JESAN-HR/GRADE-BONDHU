import { test, expect } from "./web";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
test("a course calculation round-trips without changing history or creating duplicates", async ({
  page,
  context,
}) => {
  page.on("dialog", (d) => d.accept());
  await page.goto("/semester-gpa");
  await expect(page.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  await page.locator(".course input").first().fill("Physics পদার্থ");
  await page
    .locator(".course")
    .first()
    .locator("select")
    .last()
    .selectOption("A");
  await expect(page.locator(".score")).toHaveText("3.75");
  const download = page.waitForEvent("download");
  await page.getByText("Download JSON").click();
  const f = await (await download).path();
  await page.locator(".course input").first().fill("untitled");
  await expect(page.getByRole("status")).toContainText("Saved");
  await page.locator("input[type=file]").setInputFiles(f);
  await expect(page.locator(".course input").first()).toHaveValue(
    "Physics পদার্থ",
  );
  await page.getByText("Save semester", { exact: true }).click();
  await expect(page.locator("main")).toContainText("CGPA 3.75");
  await page.goto("/semester-gpa");
  await page.locator("input[type=file]").setInputFiles(f);
  await expect(page.locator("main")).toContainText("already saved");
  await page.goto("/overall");
  await page.getByLabel("Data source").selectOption("manual");
  await page.getByLabel("New GPA 1").fill("3.75");
  await page.getByLabel("GPA credits", { exact: true }).fill("12");
  const dl = page.waitForEvent("download");
  await page.getByText("Download JSON").click();
  const x = await (await dl).path();
  await page.reload();
  await page.getByLabel("Data source").selectOption("manual");
  await page.locator("input[type=file]").setInputFiles(x);
  await expect(page.locator("main")).toContainText("CGPA · 3.75");
  const { format, exported, calculation } = JSON.parse(readFileSync(x, "utf8"));
  calculation.kind = "quick";
  calculation.rows[0].gpa = "3.50";
  const legacy = { format, exported, calculation };
  const sha256 = createHash("sha256")
    .update(JSON.stringify(legacy))
    .digest("hex");
  await page.locator("input[type=file]").setInputFiles({
    name: "legacy.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ ...legacy, sha256 })),
  });
  await expect(page.locator("main")).toContainText("CGPA · 3.50");
});
test("only the private owner calculation is locked, even by direct offline navigation", async ({
  page,
  context,
}) => {
  await page.goto("/owner/calculation");
  await expect(page.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  await page.reload();
  await page.getByLabel("Owner password").fill("invalid");
  await page.getByRole("button", { name: "Unlock" }).click();
  await expect(
    page.getByText("Connect to the internet to open your results."),
  ).toBeVisible();
  await expect(page.locator(".owner-record")).toHaveCount(0);
  await expect(
    page.locator(".owner-profile, .profile-grid, .profile-cover img"),
  ).toHaveCount(0);
  await expect(page.getByText("MD Habibur Rahman Jesan")).toHaveCount(0);
  await expect(page.getByLabel("Owner password")).toHaveValue("");
  await page.screenshot({ path: "artifacts/owner-locked.png" });
  await page.getByRole("button", { name: "Back to profile" }).click();
  await expect(
    page.getByRole("heading", { name: "MD Habibur Rahman Jesan" }),
  ).toBeVisible();
  await expect(page.getByLabel("Owner password")).toHaveCount(0);
});
test("real old database, failed write, retry, undo", async ({ page }) => {
  await page.goto("/semester-gpa");
  await page.locator(".course input").first().fill("Migration demo");
  await expect(page.getByRole("status")).toContainText("Saved");
  await page.goto("/logo.svg");
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((ok, bad) => {
      const req = indexedDB.open("gradebondhu");
      req.onsuccess = () => ok(req.result);
      req.onerror = bad;
    });
    const current = await new Promise((ok, bad) => {
      const req = db.transaction("snap").objectStore("snap").get("current");
      req.onsuccess = () => ok(req.result.data);
      req.onerror = bad;
    });
    db.close();
    await new Promise((ok, bad) => {
      const req = indexedDB.deleteDatabase("gradebondhu");
      req.onsuccess = ok;
      req.onerror = bad;
    });
    await new Promise((ok, bad) => {
      const req = indexedDB.open("gradebondhu", 10);
      req.onupgradeneeded = () =>
        req.result
          .createObjectStore("snap", { keyPath: "key" })
          .put({ key: "current", data: current });
      req.onsuccess = () => {
        req.result.close();
        ok(true);
      };
      req.onerror = bad;
    });
  });
  await page.goto("/semester-gpa");
  await expect(page.locator(".course input").first()).toHaveValue(
    "Migration demo",
  );
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function () {
      IDBObjectStore.prototype.put = original;
      throw new DOMException("full", "QuotaExceededError");
    };
  });
  await page.getByText("Add course", { exact: true }).click();
  await expect(page.locator("main")).toContainText("Unsaved changes");
  await page.getByText("Retry", { exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  await page.getByText("Undo row change").click();
  await expect(page.locator(".course")).toHaveCount(3);
});
