import { test, expect } from "./web";
import catalog from "../src/batch66.json" with { type: "json" };
const { semesters, planned } = catalog;

test("batch catalog contains only public course details and all terms start blank", async ({
  page,
}) => {
  expect(semesters).toHaveLength(8);
  expect(semesters.flatMap((x) => x.courses)).toHaveLength(45);
  expect(planned).toEqual(["Spring 2027", "Summer 2027", "Fall 2027"]);
  await page.goto("/batch-66-cse");
  const picker = page.locator(".batch-picker select");
  for (const entry of semesters) {
    expect(Object.keys(entry).sort()).toEqual(["courses", "name"]);
    await picker.selectOption(entry.name);
    await expect(page.locator(".batch-row")).toHaveCount(entry.courses.length);
    for (const c of entry.courses) {
      expect(Object.keys(c).sort()).toEqual(["code", "credits", "name"]);
      await expect(page.getByLabel(c.code + " grade")).toHaveValue("");
    }
    await expect(page.locator(".batch-totals strong")).toHaveText(["—", "—"]);
  }
  await expect(page.locator(".batch-picker")).toContainText("13.5 credits");
  await expect(page.locator(".batch-row strong")).toHaveText([
    "Operating Systems",
    "Artificial Intelligence",
    "Operating Systems Lab",
    "Introduction to Data Science",
    "Social and Professional Issues in Computing",
  ]);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "artifacts/batch66.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "artifacts/batch66-mobile.png",
    fullPage: true,
  });
});

test("batch grades resume offline, protect drafts and add each saved term once", async ({
  page,
  context,
}) => {
  await page.goto("/batch-66-cse");
  await expect(page.locator("footer")).toContainText("Ready offline", {
    timeout: 25000,
  });
  await context.setOffline(true);
  const picker = page.locator(".batch-picker select");
  const grade = page.locator(".batch-row select");
  const save = page.getByRole("button", { name: "Save semester", exact: true });
  await grade.first().selectOption("A+");
  await expect(save).toBeDisabled();
  await picker.selectOption("Fall 2026");
  const dialog = page.waitForEvent("dialog");
  page.once("dialog", (d) => d.dismiss());
  await grade.first().selectOption("B");
  expect((await dialog).message()).toContain("Replace");
  await expect(grade.first()).toHaveValue("");
  await expect(page.locator(".utilities")).toContainText(
    "Saved on this device",
  );
  await page.reload();
  await expect(picker).toHaveValue("Spring 2024");
  await expect(grade.first()).toHaveValue("A+");
  for (const row of await grade.all()) await row.selectOption("A+");
  await save.click();
  await expect(save).toHaveCount(0);
  await picker.selectOption("Fall 2026");
  await expect(grade).toHaveCount(5);
  await expect(page.getByText(/CSE499 .*graded at graduation/)).toBeVisible();
  await expect(page.getByLabel("CSE499 grade")).toHaveCount(0);
  for (const row of await grade.all()) await row.selectOption("B");
  await expect(page.locator(".batch-totals strong")).toHaveText([
    "3.00",
    "3.59",
  ]);
  await save.click();
  await expect(page.getByText("CGPA · 3.59")).toBeVisible();
  await picker.selectOption("Spring 2024");
  await expect(save).toHaveCount(0);
  await expect(page.getByText("CGPA · 3.59")).toBeVisible();
  await page.locator('aside nav a[href="/progress"]').click();
  await expect(page.locator(".term-graph li")).toHaveCount(2);
});
