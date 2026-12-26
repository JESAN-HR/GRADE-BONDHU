import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("IT facts rotate, pause and dismiss, with no outgoing store link until release", async ({
  page,
  context,
}) => {
  await page.clock.install();
  await page.goto("/semester-gpa");
  const dialog = page.getByRole("dialog", { name: "Do you know?" });
  await expect(dialog).toBeVisible();
  await expect(page.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  const fact = dialog.locator(".visit-fact");
  const before = await fact.innerText();
  await page.clock.fastForward(10500);
  await expect(fact).not.toHaveText(before);
  await dialog.getByRole("button", { name: "Pause facts" }).click();
  const paused = await fact.innerText();
  await page.clock.fastForward(15000);
  await expect(fact).toHaveText(paused);
  await dialog.getByText("Next fact").click();
  await expect(fact).not.toHaveText(paused);
  await expect(dialog.getByRole("link")).toHaveCount(0);
  const store = dialog.getByRole("button", { name: /Google Play/ });
  await store.click();
  await expect(dialog.getByRole("status")).toContainText("after release");
  await store.click();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    await page.screenshot({ path: "artifacts/visit-" + width + ".png" });
  }
  const results = await new AxeBuilder({ page })
    .include(".visit-window")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
  for (const button of await dialog
    .locator(".visit-ok,.visit-controls button")
    .all()) {
    expect(
      await button.evaluate(
        (el) =>
          getComputedStyle(el).color ===
          getComputedStyle(el.closest("dialog")!).color,
      ),
    ).toBe(true);
  }
  await dialog.getByText("OK, thanks for the info").click();
  await expect(dialog).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".course")).toHaveCount(3);
  await expect(page.locator(".visit-window")).toHaveCount(0);
  await page.locator(".utilities button").first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page.locator(".utilities [role=status]")).toContainText(
    "সংরক্ষিত",
  );
  const fresh = await context.newPage();
  await fresh.goto("/dashboard");
  await expect(
    fresh.getByRole("dialog", { name: "আপনি কি জানেন?" }),
  ).toBeVisible();
  await fresh.keyboard.press("Escape");
  await expect(fresh.locator(".visit-window")).toHaveCount(0);
  await expect(fresh.locator(".welcome-start")).toBeVisible();
  await fresh.locator(".welcome-start").click();
  await expect(fresh).toHaveURL(/\/dashboard$/);
  await expect(fresh.locator(".visit-window")).toHaveCount(0);
  await fresh.reload();
  await expect(fresh.locator("main h1")).toHaveText("গ্রেডের প্রতি মায়া ?");
  await expect(fresh.locator(".visit-window")).toHaveCount(0);
});
