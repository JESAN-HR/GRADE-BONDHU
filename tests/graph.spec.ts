import { test, expect } from "./web";
test("semester graph follows saved grades, masking and display filters offline", async ({
  page,
  context,
}) => {
  page.on("dialog", (d) => d.accept());
  await page.goto("/semester-gpa");
  await expect(page.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  for (const grade of ["A+", "B", "A-"]) {
    await page.goto("/semester-gpa");
    await page
      .locator(".course")
      .first()
      .locator("select:has(option[value='A+'])")
      .selectOption(grade);
    await page.getByText("Save semester", { exact: true }).click();
    await expect(page).toHaveURL(/\/semesters$/);
    await expect(page.getByRole("status").first()).toContainText("Saved");
  }
  for (const route of ["/dashboard", "/overall", "/progress"]) {
    await page.goto(route);
    const graph = page.locator(".term-graph");
    await expect(graph.locator("li")).toHaveCount(3);
    await expect(graph.locator("li").nth(1)).toContainText("SGPA 3.00");
    await expect(graph.locator("li").nth(1)).toContainText("CGPA 3.50");
    await graph.getByRole("button", { name: "CGPA", exact: true }).click();
    await expect(graph.locator(".term-track .sgpa")).toHaveCount(0);
    await graph.getByRole("button", { name: "Both" }).click();
    await expect(graph.locator(".term-track i")).toHaveCount(6);
    await page.getByTitle("Hide results").click();
    await expect(graph).toHaveCount(0);
    await page.getByTitle("Show results").click();
    // A full navigation can interrupt the IndexedDB write for the mask preference.
    await expect(graph.locator("li")).toHaveCount(3);
    await expect(page.getByRole("status").first()).toContainText(
      "Saved on this device",
    );
  }
  await page.goto("/dashboard");
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 920 });
    await expect(page.locator(".term-graph")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.screenshot({
      path: "artifacts/semester-graph-" + width + ".png",
      fullPage: true,
    });
  }
});
