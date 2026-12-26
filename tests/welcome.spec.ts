import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("root opens Welcome, starts the calculator in one click and preserves a draft offline", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await expect(page.locator("main h1")).toContainText("আমলনামা!");
  await expect(page.locator(".course, dialog[open]")).toHaveCount(0);
  await expect(page.locator("footer")).toContainText("Ready offline");
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: width === 320 ? 600 : 850 });
    await expect(page.locator(".welcome-start")).toBeInViewport();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.screenshot({
      path: "artifacts/welcome-" + width + ".png",
      fullPage: true,
    });
  }
  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);
  await page.getByRole("button", { name: "Do you know?" }).click();
  await expect(page.locator(".visit-window")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".visit-window")).toHaveCount(0);
  await context.setOffline(true);
  await page.getByRole("link", { name: "Let’s go" }).click();
  await expect(page).toHaveURL(/\/semester-gpa$/);
  await expect(page.locator(".course")).toHaveCount(3);
  await expect(page.locator(".visit-window")).toHaveCount(0);
  await page.setViewportSize({ width: 1280, height: 840 });
  await page.locator(".course input").first().fill("Offline demo");
  await expect(page.getByRole("status").first()).toContainText(
    "Saved on this device",
  );
  await page.goto("/");
  await page.locator(".welcome-brand").click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.getByRole("button", { name: "Calculate GPA" }).click();
  await expect(page.locator(".course input").first()).toHaveValue(
    "Offline demo",
  );
  await page.reload();
  await expect(page.locator(".course input").first()).toHaveValue(
    "Offline demo",
  );
});

test("Grade Bondhu opens Dashboard in every sidebar layout and Owners Info stays public", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Let’s go" }).click();
  await page.locator("aside .brand-link span").click();
  await expect(page.locator("main h1")).toHaveText("গ্রেডের প্রতি মায়া ?");
  await page.getByRole("link", { name: "Owners Info" }).click();
  await expect(page.locator(".profile-cover img")).toBeVisible();
  await page.getByTitle("Toggle sidebar").click();
  await page.locator("aside .brand-link").focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Calculate GPA" }).click();
  await page.getByRole("button", { name: "Menu" }).click();
  await page.locator("dialog .brand-link img").click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/\/semester-gpa$/);
});

test("welcome language control works on a fresh visit without blocking the start link", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "বাংলা" }).click();
  await expect(page.locator("main h1")).toContainText("স্বাগতম!");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "artifacts/welcome-bn.png", fullPage: true });
  await page.getByRole("link", { name: "চলুন শুরু করি" }).click();
  await expect(page.locator(".course")).toHaveCount(3);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});
