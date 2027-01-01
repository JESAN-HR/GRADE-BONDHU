import { test, expect } from "./web";
test("private results stay separate from saved records, close on exit and clear on hiding", async ({
  page,
}) => {
  const fixture = {
    degreeCredits: 120,
    completedSemesters: [
      {
        name: "Spring",
        portalSgpa: 3.75,
        courses: [
          {
            name: "Studio Lab",
            code: "LAB-1",
            grade: "A",
            gradePoint: 3.75,
            credits: 1.5,
          },
        ],
      },
      {
        name: "Fall",
        portalSgpa: 3,
        courses: [
          {
            name: "Design",
            code: "DES-1",
            grade: "B",
            gradePoint: 3,
            credits: 3,
          },
        ],
      },
    ],
    plannedSemesters: ["Winter"],
  };
  await page.route("**/api/owner", async (route) => {
    expect(route.request().method()).toBe("POST");
    expect(route.request().postDataJSON()).toEqual({ password: "example" });
    await route.fulfill({ status: 200, json: fixture });
  });
  const unlock = async () => {
    await page.getByLabel("Owner password").fill("example");
    await page.getByRole("button", { name: "Unlock", exact: true }).click();
    await expect(page.locator(".owner-overview")).toContainText("3.25");
  };
  await page.goto("/owner/calculation");
  await unlock();
  const calc = page.locator(".owner-calc");
  await expect(calc.getByLabel("Semester name")).toHaveValue("Winter");
  await calc
    .locator(".course select:has(option[value='A+'])")
    .selectOption("A+");
  await expect(calc.locator(".owner-preview strong")).toHaveText([
    "4.00",
    "3.55",
  ]);
  await expect(page.locator(".term-graph li")).toHaveCount(3);
  await calc.getByLabel("Calculate using").selectOption("summary");
  await calc.getByLabel("New semester GPA").fill("4");
  await calc.getByLabel("New GPA credits").fill("3");
  await expect(calc.locator(".owner-preview strong")).toHaveText([
    "4.00",
    "3.55",
  ]);
  await calc.getByLabel("Calculate using").selectOption("courses");
  await page.locator(".owner-term summary").first().click();
  await expect(page.locator(".owner-term strong").first()).toHaveText(
    "Studio Lab",
  );
  await page.screenshot({
    path: "artifacts/synthetic-record.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Lock", exact: true }).click();
  await expect(page).toHaveURL(/\/owner$/);
  await page.goBack();
  await unlock();
  await expect(calc.locator(".owner-preview strong")).toHaveText(["—", "—"]);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    Reflect.deleteProperty(document, "hidden");
  });
  await expect(page.getByLabel("Owner password")).toBeVisible();
  await expect(page.locator(".owner-record")).toHaveCount(0);
  fixture.plannedSemesters = ["Fall 2026"];
  await unlock();
  await expect(calc.getByLabel("Semester name")).toHaveValue("Fall 2026");
  const rows = calc.locator(".course select:has(option[value='A+'])");
  await expect(rows).toHaveCount(6);
  await expect(calc.locator(".owner-preview strong")).toHaveText(["—", "—"]);
  for (const row of await rows.all()) await row.selectOption("A+");
  await expect(calc.locator(".owner-preview strong")).toHaveText([
    "4.00",
    "3.82",
  ]);
  await page.locator('aside nav a[href="/dashboard"]').click();
  await expect(page.locator("main")).toContainText("Save your first semester");
  await page.goBack();
  await expect(page.getByLabel("Owner password")).toBeVisible();
  expect(
    await page.evaluate(() => JSON.stringify([sessionStorage, localStorage])),
  ).not.toContain("Studio Lab");
});

test("private plan distinguishes provisional and published grades and keeps estimates by semester", async ({
  page,
}) => {
  const json = {
    degreeCredits: 154.5,
    major: "ai",
    completedSemesters: [
      {
        name: "Fall 2026",
        portalSgpa: 3,
        courses: [
          {
            name: "Example",
            code: "EX1",
            credits: 3,
            grade: "B",
            gradePoint: 3,
          },
          {
            name: "FYDP (Title Defense)",
            code: "CSE499",
            credits: 1,
            grade: "A+",
            gradePoint: 4,
            provisional: true,
          },
        ],
      },
    ],
    plannedSemesters: ["Spring 2027", "Summer 2027", "Fall 2027"],
  };
  await page.route("**/api/owner", (route) => route.fulfill({ json }));
  await page.goto("/owner/calculation");
  await page.getByLabel("Owner password").fill("example");
  await page.getByRole("button", { name: "Unlock", exact: true }).click();
  const cgpa = page.locator(".owner-overview strong").first();
  await expect(cgpa).toHaveText("3.25");
  await page
    .getByRole("checkbox", { name: /provisional Title Defense/ })
    .uncheck();
  await expect(cgpa).toHaveText("3.00");
  const calc = page.locator(".owner-calc"),
    select = calc.getByLabel("Planned semester"),
    rows = calc.getByLabel("Course name or code");
  await expect(rows).toHaveCount(6);
  await select.selectOption("Summer 2027");
  await expect(rows.nth(1)).toHaveValue(/CSE431/);
  await expect(rows.nth(2)).toHaveValue(/CSE432/);
  for (const row of await calc
    .locator(".course select:has(option[value='A+'])")
    .all())
    await row.selectOption("A+");
  await expect(calc.locator(".owner-preview strong")).toHaveText([
    "4.00",
    "3.80",
  ]);
  await select.selectOption("Fall 2027");
  await expect(rows.nth(1)).toHaveValue(/CSE437/);
  await expect(rows.nth(2)).toHaveValue(/CSE438/);
  for (const row of await calc
    .locator(".course select:has(option[value='A+'])")
    .all())
    await row.selectOption("B");
  await expect(calc.locator(".owner-preview strong")).toHaveText([
    "3.00",
    "3.50",
  ]);
  await select.selectOption("Summer 2027");
  await expect(calc.locator(".owner-preview strong")).toHaveText([
    "4.00",
    "3.80",
  ]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .locator(".owner-record > .panel")
    .first()
    .screenshot({ path: "artifacts/major-synthetic-owner.png" });
});
