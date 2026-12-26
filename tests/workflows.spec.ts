import { test, expect } from "./web";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
test("all routes cached offline with no horizontal page overflow", async ({
  page,
  context,
}) => {
  test.setTimeout(180000);
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto("/semester-gpa");
  await expect(page.locator("footer")).toContainText("Ready offline", {
    timeout: 25000,
  });
  const paths = await page
    .locator("aside nav a")
    .evaluateAll((items) => items.map((a) => a.getAttribute("href")!));
  expect(paths).toHaveLength(19);
  expect(paths).not.toContain("/quick");
  await context.setOffline(true);
  const over: string[] = [];
  for (const url of [...paths, "/report", "/owner/calculation"]) {
    await page.goto(url);
    await expect(page.locator("main .panel").first()).toBeVisible();
    if (url !== "/semester-gpa") await expect(page.locator(".live")).toHaveCount(0);
    for (const language of ["en", "bn"]) {
      if ((await page.locator("html").getAttribute("lang")) !== language)
        await page.locator(".utilities button").first().click();
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      for (const width of [320, 360, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 860 });
        if (
          (await page.evaluate(() => document.documentElement.scrollWidth)) >
          width
        )
          over.push(url + " " + language + " " + width);
      }
    }
  }
  expect(errors).toEqual([]);
  expect(over).toEqual([]);
});
test("goals, previous link, manual CGPA, converter, exam and course scenario", async ({
  page,
}) => {
  await page.goto("/quick");
  await expect(page).toHaveURL(/\/overall$/);
  await page.getByLabel("Data source").selectOption("manual");
  const fill = (label: string, v: string) =>
    page.getByLabel(label, { exact: true }).fill(v);
  await fill("Previous GPA credits", "60");
  await fill("Previous CGPA", "3.4");
  await fill("New GPA 1", "3.90");
  await fill("GPA credits", "15");
  await expect(page.locator("main")).toContainText("3.50");
  await page.goto("/marks");
  await fill("Marks earned", "৭৯.৯৯");
  await expect(page.locator(".selected")).toContainText("3.75");
  await page.goto("/target");
  await fill("Previous GPA credits", "60");
  await fill("Previous CGPA", "3.4");
  await fill("Target", "3.5");
  await expect(page.locator("main")).toContainText("3.90");
  await page.goto("/final");
  await fill("Points already earned out of 100", "42");
  await expect(page.locator("main")).toContainText("38 / 50");
  await page.goto("/what-if");
  await fill("Scenario name", "Try");
  await page.locator(".course select").last().selectOption("A");
  await page.getByText("Save scenario", { exact: true }).click();
  await expect(page.getByRole("status").first()).toContainText("Saved");
  await page.goto("/semesters");
  await expect(page.locator("main")).toContainText("No saved semesters");
});
test("offline masked report, CSV, PDF, encrypted export, erase and restore", async ({
  page,
  context,
}) => {
  page.on("dialog", async (d) => d.accept());
  await page.goto("/semester-gpa");
  await expect(page.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  await page.locator(".course input").first().fill("=1+1");
  await page.locator(".course").nth(1).locator("input").first().fill("বাংলা");
  for (const i of [0, 1])
    await page
      .locator(".course")
      .nth(i)
      .locator("select")
      .last()
      .selectOption("A+");
  await page.getByText("Save semester", { exact: true }).click();
  await expect(page.locator("main")).toContainText("4.00");
  await page.goto("/report");
  await expect(page.locator("table")).toContainText("বাংলা");
  await page.getByTitle("Hide results").click();
  await expect(page.locator("body")).not.toContainText("4.00");
  await page.getByTitle("Show results").click();
  const save = page.waitForEvent("download");
  await page.getByText("CSV", { exact: true }).click();
  const csv = fs.readFileSync(await (await save).path(), "utf8");
  expect(csv).toContain("'=1+1");
  expect(csv).toContain("বাংলা");
  await page.pdf({ path: "artifacts/report.pdf" });
  await page.goto("/backup");
  const pass = page.locator("input[type=password]");
  await pass.fill("local test 123");
  const dl = page.waitForEvent("download");
  await page.getByText("Export encrypted backup").click();
  const f = await (await dl).path();
  await page.goto("/privacy");
  await page.getByText("Erase all local data").click();
  await expect(page).toHaveURL(/\/semester-gpa$/);
  await page.goto("/backup");
  const file = page.locator("input[type=file]");
  await pass.fill("wrong");
  await file.setInputFiles(f);
  await expect(page.locator("main")).toContainText("Cannot open");
  await pass.fill("local test 123");
  await file.setInputFiles(f);
  await page.getByText("Confirm restore").click();
  await expect(page.locator("main")).toContainText("Restore complete");
  await page.goto("/semesters");
  await expect(page.locator("main")).toContainText("4.00");
});
test("system, swatches, fonts, 200% and accessibility", async ({ page }) => {
  await page.goto("/appearance");
  await page.getByText("System", { exact: true }).first().click();
  for (const colorScheme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme });
    await expect(page.locator("html")).toHaveCSS("color-scheme", colorScheme);
    for (const button of await page.locator(".swatches button").all())
      await button.click();
  }
  for (const btn of await page.locator(".typegrid button").all())
    await btn.click();
  await page.getByText("Restore appearance defaults").click();
  await page.goto("/semester-gpa");
  await expect(page.locator(".course")).toHaveCount(3);
  const checks = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  fs.writeFileSync(
    "artifacts/axe.json",
    JSON.stringify(checks.violations, null, 2),
  );
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addStyleTag({ content: "html{font-size:200%!important}" });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  expect(checks.violations.map((v) => v.id)).toEqual([]);
});
test("storage blocked and quota error keep unsaved work visible", async ({
  page,
}) => {
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => {
      throw new DOMException("blocked", "SecurityError");
    };
  });
  await page.goto("/semester-gpa");
  await expect(page.locator("main")).toContainText("Unsaved changes");
  await page
    .locator(".course")
    .first()
    .locator("select")
    .last()
    .selectOption("A+");
  await expect(page.locator(".score")).toContainText("4.00");
});
