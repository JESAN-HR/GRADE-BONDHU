import { test, expect } from "./web";
test("dashboard keeps the requested Bangla heading in both languages", async ({
  page,
}) => {
  await page.goto("/dashboard");
  const title = page.locator("main h1");
  await expect(title).toHaveText("গ্রেডের প্রতি মায়া ?");
  await expect(title).toHaveAttribute("lang", "bn");
  await page.screenshot({ path: "artifacts/dashboard.png" });
  await page.locator(".utilities button").first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(title).toHaveText("গ্রেডের প্রতি মায়া ?");
  await page.setViewportSize({ width: 320, height: 800 });
  await page.screenshot({ path: "artifacts/dashboard-bn.png" });
});
