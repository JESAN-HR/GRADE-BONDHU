import { test, expect, type Page } from "./web";
async function calculate(page: Page) {
  const rows = page.locator(".course");
  await expect(rows).toHaveCount(3);
  for (const [i, v] of ["A", "A-", "A+"].entries()) {
    const r = rows.nth(i);
    await r.locator("input").first().fill(["CSE 101", "বাংলা", "Math"][i]);
    await r.locator("select").last().selectOption(v);
  }
  await rows.last().locator("input").last().fill("১.৫");
  await expect(page.locator(".score")).toHaveText("3.70");
  await expect(page.getByRole("status")).toContainText("Saved on this device");
}
test("fresh, offline reopening, edit and delete", async ({ page, context }) => {
  const requests = new Set<string>();
  context.on("request", (r) => requests.add(new URL(r.url()).origin));
  await page.goto("/semester-gpa");
  await expect(page.locator("footer")).toContainText("Ready offline", {
    timeout: 25000,
  });
  await page.screenshot({ path: "artifacts/fresh.png" });
  await calculate(page);
  await page.screenshot({ path: "artifacts/calculated.png" });
  await page.reload();
  await expect(page.locator(".score")).toHaveText("3.70");
  await page.getByText("Save semester", { exact: true }).click();
  await expect(page.locator("main")).toContainText("CGPA 3.70");
  await expect(page.getByRole("status")).toContainText("Saved on this device");
  await page.close();
  await context.setOffline(true);
  const tab = await context.newPage();
  tab.on("dialog", (d) => d.accept());
  await tab.goto("/semesters");
  await tab.getByTitle("Edit", { exact: true }).click();
  await tab
    .locator(".course")
    .first()
    .locator("select")
    .last()
    .selectOption("A+");
  await tab.getByText("Save changes", { exact: true }).click();
  await expect(tab.locator("main")).toContainText("CGPA 3.80");
  await tab.getByTitle("Delete semester").click();
  await expect(tab.locator("main")).toContainText("No saved semesters");
  await expect(tab.getByRole("status")).toContainText("Saved on this device");
  await tab.reload();
  await expect(tab.locator("main")).toContainText("No saved semesters");
  await tab.goto("/appearance");
  await tab.getByText("Newsreader", { exact: true }).click();
  await tab.getByTitle("Gold").click();
  await tab.screenshot({ path: "artifacts/appearance.png", fullPage: true });
  expect(
    [...requests].filter((x) => !["http://127.0.0.1:4173", "null"].includes(x)),
  ).toEqual([]);
});
test("stale writer cannot replace newer data", async ({ page, context }) => {
  await page.goto("/semester-gpa");
  await expect(page.locator(".course")).toHaveCount(3);
  const tab = await context.newPage();
  await tab.goto("/semester-gpa");
  await expect(tab.locator(".course")).toHaveCount(3);
  await calculate(page);
  await tab.locator(".course input").first().fill("other");
  await expect(tab.locator("main")).toContainText("Newer data exists");
  await page.reload();
  await expect(page.locator(".score")).toHaveText("3.70");
});
test("drawer keyboard and small layouts", async ({ page }) => {
  await page.goto("/semester-gpa");
  await calculate(page);
  for (const language of ["en", "bn"]) {
    if (language === "bn")
      await page.getByText("বাংলা", { exact: true }).first().click();
    for (const width of [320, 360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await page.screenshot({
        path: "artifacts/" + language + "-" + width + ".png",
        fullPage: true,
      });
    }
  }
  await page.setViewportSize({ width: 360, height: 740 });
  await page.locator(".menu").click();
  await expect(page.locator("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".menu")).toBeFocused();
});
