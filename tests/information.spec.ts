import { test, expect } from "@playwright/test";
const guides = [
  ["/about", "About Grade Bondhu", "গ্রেড বন্ধু পরিচিতি"],
  ["/privacy-policy", "Privacy Policy", "গোপনীয়তা নীতি"],
  ["/delete-data", "Delete Data", "তথ্য মুছুন"],
] as const;

test.describe("Public store pages", () => {
  test.use({ javaScriptEnabled: false });
  test("work directly without app boot, storage or JavaScript", async ({
    page,
  }) => {
    const external: string[] = [];
    page.on("request", (r) => {
      if (!r.url().startsWith("http://127.0.0.1:4173/")) external.push(r.url());
    });
    for (const [path, en, bn] of guides)
      for (const lang of ["en", "bn"]) {
        const url = (lang === "bn" ? "/bn" : "") + path;
        const response = await page.goto(url);
        expect(response?.status()).toBe(200);
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.locator("h1")).toHaveText(lang === "en" ? en : bn);
        await expect(page.locator("script,dialog,form")).toHaveCount(0);
        await expect(page.locator("#contact a")).toHaveAttribute(
          "href",
          "https://jesan-hr.github.io/PORTFOLIO/#contact",
        );
        await expect(page.locator("nav [aria-current]")).toHaveAttribute(
          "href",
          url,
        );
        await expect(page.locator(".gb-language")).toHaveAttribute(
          "href",
          (lang === "en" ? "/bn" : "") + path,
        );
        for (const width of [320, 390, 1280]) {
          await page.setViewportSize({ width, height: 840 });
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
          ).toBeLessThanOrEqual(width);
          if (width === 390 || (lang === "en" && width === 1280))
            await page.screenshot({
              path: "artifacts" + path + "-" + lang + "-" + width + ".png",
            });
        }
      }
    expect(external).toEqual([]);
  });
});
test("offline guidance links to local controls, with confirmation before erase", async ({
  page,
  context,
}) => {
  await page.goto("/privacy");
  await expect(page.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  await page.getByRole("link", { name: "Privacy Policy" }).click();
  await expect(page.locator("h1")).toHaveText("Privacy Policy");
  await page.locator(".gb-language").click();
  await expect(page.locator("h1")).toHaveText("গোপনীয়তা নীতি");
  await page.locator(".gb-language").click();
  await page.locator(".gb-action").click();
  await expect(page.locator("h1")).toHaveText("Delete Data");
  await page.locator(".gb-action").click();
  await expect(page.locator(".visit-window")).toHaveCount(0);
  const prompt = page.waitForEvent("dialog");
  const erase = page
    .getByRole("button", { name: "Erase all local data" })
    .click();
  const dialog = await prompt;
  expect(dialog.message()).toContain("cannot be undone");
  await dialog.dismiss();
  await erase;
  await expect(page).toHaveURL(/\/privacy$/);
});
