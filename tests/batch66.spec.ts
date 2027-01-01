import { test, expect } from "./web";
import catalog from "../src/batch66.json" with { type: "json" };
const { semesters, plans } = catalog;

test("batch catalog contains only public course details and all terms start blank", async ({
  page,
}) => {
  expect(semesters).toHaveLength(8);
  expect(semesters.flatMap((x) => x.courses)).toHaveLength(46);
  expect(plans.map((p) => p.name)).toEqual([
    "Spring 2027",
    "Summer 2027",
    "Fall 2027",
  ]);
  await page.goto("/batch-66-cse");
  const picker = page.locator(".batch-picker select").first();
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
  await expect(page.locator(".batch-picker")).toContainText("14.5 credits");
  await expect(page.locator(".batch-row strong")).toHaveText([
    "Operating Systems",
    "Artificial Intelligence",
    "Operating Systems Lab",
    "Introduction to Data Science",
    "Social and Professional Issues in Computing",
    "FYDP (Title Defense)",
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
  const picker = page.locator(".batch-picker select").first();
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
  await expect(grade).toHaveCount(6);
  await expect(page.getByLabel("CSE499 grade")).toHaveValue("");
  for (const row of (await grade.all()).slice(0, 5))
    await row.selectOption("B");
  await expect(page.locator(".batch-totals strong")).toHaveText([
    "3.00",
    "3.59",
  ]);
  await save.click();
  await expect(page.getByText("CGPA · 3.59")).toBeVisible();
  await picker.selectOption("Spring 2024");
  await expect(save).toHaveCount(0);
  await expect(page.getByText("CGPA · 3.59")).toBeVisible();
  await picker.selectOption("Fall 2026");
  await page.getByLabel("CSE499 · FYDP (Title Defense)").selectOption("A+");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Add Title Defense grade" }).click();
  await expect(page.getByText("CGPA · 3.60")).toBeVisible();
  await page.locator('aside nav a[href="/progress"]').click();
  await expect(page.locator(".term-graph li")).toHaveCount(2);
});
test("all majors resolve offline, retain their selection and protect draft grades", async ({
  page,
  context,
}) => {
  await page.goto("/batch-66-cse");
  await expect(page.locator("footer")).toContainText("Ready offline", {
    timeout: 25000,
  });
  await context.setOffline(true);
  const picker = page.locator(".batch-picker select").first();
  const major = page.getByRole("combobox", { name: "Major", exact: true });
  await picker.selectOption("Spring 2027");
  await expect(page.locator(".batch-row")).toHaveCount(6);
  await expect(page.locator(".batch-picker")).toContainText("15.5 credits");
  await expect(page.locator(".batch-info")).toContainText("86,167 BDT");
  await picker.selectOption("Summer 2027");
  await expect(page.locator(".major-card")).toHaveCount(4);
  await page.screenshot({ path: "artifacts/majors.png", fullPage: true });
  await page.locator(".major-card").first().click();
  for (const m of catalog.majors) {
    await major.selectOption(m.id);
    await picker.selectOption("Summer 2027");
    await expect(page.locator(".batch-row strong")).toHaveText([
      "Computer Architecture and Organization",
      m.courses[0].name,
      m.courses[1].name,
      "FYDP (Phase II)",
    ]);
    await expect(page.locator(".batch-info")).toContainText("70,167 BDT");
    await picker.selectOption("Fall 2027");
    await expect(page.locator(".batch-row strong")).toHaveText([
      "Engineering Economics",
      m.courses[2].name,
      m.courses[3].name,
    ]);
    await expect(page.locator(".batch-info")).toContainText("55,767 BDT");
  }
  await page.setViewportSize({ width: 360, height: 800 });
  await major.selectOption("ai");
  await page.getByLabel("CSE437 grade").selectOption("A");
  await major.selectOption("network");
  await expect(page.getByLabel("CSE451 grade")).toHaveValue("");
  await major.selectOption("ai");
  await expect(page.getByLabel("CSE437 grade")).toHaveValue("A");
  await page.locator(".batch-info summary").click();
  await page.screenshot({ path: "artifacts/major-mobile.png", fullPage: true });
  await expect(page.locator(".utilities")).toContainText(
    "Saved on this device",
  );
  await page.reload();
  await expect(major).toHaveValue("ai");
  await expect(page.getByLabel("CSE437 grade")).toHaveValue("A");
  for (const lang of ["en", "bn"]) {
    if (lang === "bn") await page.locator(".utilities button").first().click();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 820 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
  }
});
