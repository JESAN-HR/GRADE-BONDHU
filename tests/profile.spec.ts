import { test, expect } from "./web";
test("Owners Info is public offline, with a separate private portal below the profile", async ({
  page,
  context,
}) => {
  await page.goto("/semester-gpa");
  await expect(page.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  await page.getByRole("link", { name: "Owners Info" }).click();
  await expect(page).toHaveURL(/\/owner$/);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "MD Habibur Rahman Jesan" }),
  ).toBeVisible();
  await expect(page.getByLabel("Owner password")).toHaveCount(0);
  await expect(page.locator(".profile-cover img")).toHaveJSProperty(
    "complete",
    true,
  );
  expect(
    await page
      .locator(".profile-cover img")
      .evaluate((img) => (img as HTMLImageElement).naturalWidth),
  ).toBeGreaterThan(0);
  const portfolio = "https://jesan-hr.github.io/PORTFOLIO/";
  await expect(page.locator(".profile-shortcuts a").first()).toHaveAttribute(
    "href",
    portfolio,
  );
  const portal = page.getByRole("button", { name: "Private portal" });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(portal).not.toBeInViewport();
  }
  await page.getByRole("tab", { name: "Academic" }).click();
  await expect(page.locator(".profile-school")).toHaveCount(3);
  await expect(page.getByText("Science · GPA 5.00 out of 5.00")).toHaveCount(2);
  await expect(page.getByText(/thesis/i)).toHaveCount(0);
  await page
    .locator(".profile-school img")
    .evaluateAll((images) =>
      Promise.all(images.map((img) => (img as HTMLImageElement).decode())),
    );
  await page.getByRole("tab", { name: "Links" }).click();
  await expect(page.locator(".profile-grid a")).toHaveCount(8);
  await expect(page.locator(".profile-grid a").first()).toHaveAttribute(
    "href",
    portfolio,
  );
  await expect(page.locator(".profile-grid")).not.toContainText(
    /www\.|\.com|\.io\/|https?:/,
  );
  await expect(page.getByLabel("Owner password")).toHaveCount(0);
  await portal.scrollIntoViewIfNeeded();
  await expect(portal).toBeInViewport();
  await portal.click();
  await expect(page.getByLabel("Owner password")).toBeVisible();
  await expect(page.locator(".owner-record")).toHaveCount(0);
  await page.goBack();
  await expect(page.locator(".profile-cover img")).toBeVisible();
  await expect(page.getByLabel("Owner password")).toHaveCount(0);
});
