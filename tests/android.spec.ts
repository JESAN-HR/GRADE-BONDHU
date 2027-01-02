import { test, expect } from "@playwright/test";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

// Chromium test double for the Capacitor transport. The SQLite statements,
// React screens, persistence adapter and native-only branches are production code.
test("Android bridge simulation: SQLite reload, Back, file export and device lock", async ({
  page,
}) => {
  const dir = mkdtempSync(join(tmpdir(), "gradebondhu-test-"));
  let db: DatabaseSync | undefined,
    locked = false,
    file = "",
    connections = 0;
  const failures: string[] = [];
  const opened: string[] = [];
  const { seal } = await import("../server/vault.mjs" as string);
  const snapshot = await seal(
    {
      degreeCredits: 140,
      completedSemesters: [
        {
          name: "Sample",
          portalSgpa: 4,
          courses: [
            {
              code: "TEST01",
              name: "Offline fixture",
              credits: 3,
              grade: "A+",
              gradePoint: 4,
            },
          ],
        },
      ],
      plannedSemesters: [],
    },
    "fixture only password",
    false,
  );
  page.on("pageerror", (err) => failures.push(err.message));
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.exposeFunction(
      "callAndroid",
      async (
        name: string,
        method: string,
        args: {
          statement: string;
          values?: string[];
          enabled: boolean;
          text: string;
          url: string;
        },
      ) => {
        if (name === "CapacitorSQLite") {
          switch (method) {
            case "checkConnectionsConsistency":
              db?.close();
              db = undefined;
              return { result: false };
            case "createConnection":
              if (db) throw Error("Connection already exists");
              db = new DatabaseSync(join(dir, "student.sqlite"));
              connections++;
              return;
            case "open":
              return;
            case "run":
              return {
                changes: {
                  changes: Number(
                    db!.prepare(args.statement).run(...(args.values ?? []))
                      .changes,
                  ),
                },
              };
            case "query":
              return {
                values: db!.prepare(args.statement).all(...(args.values ?? [])),
              };
          }
        }
        if (name === "SystemBars" && method === "setStyle") return;
        if (name === "DeviceTools") {
          if (method === "ownerSnapshot") return { snapshot };
          if (method === "open") {
            opened.push(args.url);
            return;
          }
          if (method === "getLock") return { enabled: locked };
          if (method === "setLock") {
            locked = args.enabled;
            return;
          }
          if (method === "auth") return;
          if (method === "save") {
            file = args.text;
            return;
          }
        }
        failures.push(name + "." + method);
        throw Error("Unexpected bridge call");
      },
    );
    await page.addInitScript(() => {
      type Callback = (args: unknown) => void;
      const listeners = new Map<string, Map<string, Callback>>();
      let next = 0;
      const methods = {
        CapacitorSQLite: [
          "createConnection",
          "checkConnectionsConsistency",
          "open",
          "run",
          "query",
        ],
        SystemBars: ["setStyle"],
        DeviceTools: [
          "getLock",
          "setLock",
          "auth",
          "save",
          "open",
          "ownerSnapshot",
        ],
        App: ["addListener", "removeListener"],
      };
      Object.assign(window, {
        androidBridge: {},
        Capacitor: {
          PluginHeaders: Object.entries(methods).map(([name, list]) => ({
            name,
            methods: list.map((m) => ({
              name: m,
              rtype: m === "addListener" ? "callback" : "promise",
            })),
          })),
          nativePromise: (
            plugin: string,
            method: string,
            args: { eventName: string; callbackId: string },
          ) => {
            if (method === "removeListener")
              return Promise.resolve(
                listeners.get(args.eventName)?.delete(args.callbackId),
              );
            return (
              window as unknown as {
                callAndroid: (
                  p: string,
                  m: string,
                  a: unknown,
                ) => Promise<unknown>;
              }
            ).callAndroid(plugin, method, args);
          },
          nativeCallback: (
            _p: string,
            _m: string,
            { eventName }: { eventName: string },
            cb: Callback,
          ) => {
            const id = String(++next);
            if (!listeners.has(eventName)) listeners.set(eventName, new Map());
            listeners.get(eventName)!.set(id, cb);
            return id;
          },
        },
      });
      window.addEventListener("test-back", () =>
        listeners.get("backButton")?.forEach((cb) => cb({ canGoBack: true })),
      );
      window.addEventListener("test-hide", () =>
        listeners
          .get("appStateChange")
          ?.forEach((cb) => cb({ isActive: false })),
      );
    });
    await page.goto("/");
    await expect(page.locator(".phone-home")).toBeVisible();
    await page.screenshot({
      animations: "disabled",
      path: "artifacts/android-empty.png",
    });
    await page.locator(".dock-new").click();
    await expect(page.locator(".course")).toHaveCount(3);
    await expect(page.locator(".visit-window")).toHaveCount(0);
    await page.locator(".edit-row").first().click();
    await page.locator(".course input").first().fill("Demo বাংলা");
    await page.locator(".edit-row").first().click();
    await page.locator(".grade-pill").first().click();
    await page.locator(".grade-grid button").first().click();
    await page.screenshot({
      animations: "disabled",
      path: "artifacts/android-grades.png",
    });
    await page.getByRole("button", { name: "Apply grade" }).click();
    await expect(page.getByRole("status").first()).toContainText(
      "Saved on this device",
    );
    await page.reload();
    await expect(page.locator(".score")).toHaveText("4.00");
    await expect(page.locator(".edit-row").first()).toContainText("Demo বাংলা");
    expect(connections).toBe(2);
    await page.screenshot({
      animations: "disabled",
      path: "artifacts/android-simulation.png",
    });
    await page.locator(".menu").click();
    await expect(page.locator("dialog")).toBeVisible();
    await page.screenshot({
      animations: "disabled",
      path: "artifacts/android-more.png",
    });
    await page.evaluate(() => window.dispatchEvent(new Event("test-back")));
    await expect(page.locator("dialog")).not.toBeVisible();
    page.on("dialog", (dialog) =>
      dialog.message().includes("Discard unsaved semester edits")
        ? dialog.dismiss()
        : dialog.accept(),
    );
    await page.getByText("Download JSON").click();
    await expect.poll(() => file).toContain("Demo বাংলা");
    await page.getByText("Save semester", { exact: true }).click();
    await expect(page.locator("main")).toContainText("CGPA 4.00");
    await expect(page.getByRole("status").first()).toContainText(
      "Saved on this device",
    );
    await page.getByTitle("Edit", { exact: true }).click();
    await page.evaluate(() => window.dispatchEvent(new Event("test-back")));
    await expect(page.locator(".semester-edit")).toBeVisible();
    await page.goto("/dashboard");
    await expect(page.locator(".black-card")).toContainText("4.00");
    await page.screenshot({
      animations: "disabled",
      path: "artifacts/android-home.png",
    });
    await page.locator(".dock").getByText("Plan").click();
    await page.locator(".target-dial input").fill("3.70");
    await expect(page.locator(".ring")).toContainText("3.64");
    await page.screenshot({
      animations: "disabled",
      path: "artifacts/android-target.png",
    });
    await page.goto("/privacy");
    await page.getByRole("link", { name: "Privacy Policy" }).click();
    await expect(page.locator(".gb-native h1")).toHaveText("Privacy Policy");
    await page.screenshot({
      animations: "disabled",
      path: "artifacts/android-privacy-simulation.png",
    });
    await page.locator(".gb-action").click();
    await expect(page.locator(".gb-native h1")).toHaveText("Delete Data");
    await page.locator(".gb-action").click();
    await expect(page).toHaveURL(/\/privacy$/);
    await page.getByRole("button", { name: "Enable device lock" }).click();
    await expect(
      page.getByRole("button", { name: "Disable device lock" }),
    ).toBeVisible();
    await page.evaluate(() => window.dispatchEvent(new Event("test-hide")));
    await expect(page.getByRole("button", { name: "Unlock" })).toBeVisible();
    await page.reload();
    await page.getByRole("button", { name: "Unlock" }).click();
    await expect(
      page.getByRole("button", { name: "Disable device lock" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Disable device lock" }).click();
    await expect(
      page.getByRole("button", { name: "Enable device lock" }),
    ).toBeVisible();
    await page.evaluate(() => window.dispatchEvent(new Event("test-hide")));
    await expect(page.getByRole("button", { name: "Unlock" })).toHaveCount(0);
    await page.goto("/owner");
    const portal = page.getByRole("button", {
      name: "Private portal",
      exact: true,
    });
    await portal.scrollIntoViewIfNeeded();
    await expect(
      page.getByText("Encrypted on this device · Works offline"),
    ).toBeVisible();
    await page.screenshot({
      animations: "disabled",
      path: "artifacts/android-portal.png",
    });
    const requests: string[] = [];
    page.on("request", (r) => {
      if (r.url().includes("/api/")) requests.push(r.url());
    });
    await page.evaluate(() =>
      Object.defineProperty(navigator, "onLine", {
        value: false,
        configurable: true,
      }),
    );
    await portal.click();
    await expect(page).toHaveURL(/owner\/calculation$/);
    const pass = page.locator("input[type=password]");
    await pass.fill("wrong");
    await page.getByRole("button", { name: "Unlock" }).click();
    await expect(page.getByRole("alert")).toContainText("Incorrect password");
    await pass.fill("fixture only password");
    await page.getByRole("button", { name: "Unlock" }).click();
    await expect(page.locator(".owner-record")).toContainText("Sample", {
      timeout: 18000,
    });
    await page.screenshot({
      animations: "disabled",
      path: "artifacts/android-owner-demo.png",
    });
    await page.evaluate(() => window.dispatchEvent(new Event("test-hide")));
    await expect(pass).toHaveValue("");
    await expect(page.locator(".owner-record")).toHaveCount(0);
    await page.getByText("Back to profile").click();
    await page.locator(".utilities button").first().click();
    await page.getByRole("button", { name: "ব্যক্তিগত পোর্টাল" }).click();
    await expect(pass).toBeVisible();
    expect(opened).toEqual([]);
    expect(requests).toEqual([]);
    expect(file).not.toContain("Offline fixture");
    const payload = JSON.parse(
      (
        db!.prepare("SELECT payload FROM snapshots WHERE id=1").get() as {
          payload: string;
        }
      ).payload,
    );
    expect(JSON.stringify(payload)).not.toContain("Offline fixture");
    payload.prefs.lang = "en";
    payload.terms = ["B", "A-", "B+", "A", "B", "A+"].map((letter, i) => {
      const source = payload.terms[0];
      return {
        ...source,
        id: "term" + i,
        name: [
          "Spring 2024",
          "Summer 2024",
          "Fall 2024",
          "Spring 2025",
          "Summer 2025",
          "Fall 2025",
        ][i],
        rows: [
          {
            ...source.rows[0],
            id: "course" + i,
            name: "Sample",
            letter,
            credits: "10",
          },
        ],
      };
    });
    db!
      .prepare("UPDATE snapshots SET payload=?,rev=rev+1 WHERE id=1")
      .run(JSON.stringify(payload));
    await page.goto("/dashboard");
    await expect(page.locator(".bar-scroll button")).toHaveCount(6);
    await page.locator(".bar-scroll button").nth(3).click();
    await expect(page.locator(".bar-caption")).toContainText("Spring 2025");
    await page.screenshot({
      animations: "disabled",
      path: "artifacts/android-overview.png",
    });
    await page.locator(".utilities button").last().click();
    await page.getByTitle("Blue", { exact: true }).click();
    await page.getByRole("button", { name: "Dark", exact: true }).click();
    await page.locator(".dock").getByText("Home").click();
    await expect(page.locator(".dock-new")).toHaveCSS(
      "background-color",
      "rgb(167, 204, 255)",
    );
    await page.screenshot({
      animations: "disabled",
      path: "artifacts/android-dark.png",
    });
    await page.goto("/appearance");
    await page.getByText("Restore appearance defaults").click();
    await expect(page.locator(".dock-new")).toHaveCSS(
      "background-color",
      "rgb(22, 22, 22)",
    );
    await page.setViewportSize({ width: 360, height: 800 });
    const routes = await page
      .locator(".shell>dialog nav a")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    for (const route of [
      ...routes,
      "/report",
      "/about",
      "/privacy-policy",
      "/delete-data",
    ]) {
      await page.evaluate((path) => {
        window.history.pushState({}, "", path);
        window.dispatchEvent(new PopStateEvent("popstate"));
      }, route!);
      await page.waitForSelector(`.android-page[data-page="${route}"] > *`, {
        timeout: 5000,
      });
      const overflow = await page.evaluate(() => {
        const main = document.querySelector("main")!;
        return Math.max(
          main.scrollWidth - main.clientWidth,
          document.documentElement.scrollWidth - window.innerWidth,
        );
      });
      expect.soft(overflow, route!).toBeLessThanOrEqual(1);
      if (route === "/batch-66-cse") {
        await page
          .locator(".batch-picker select")
          .first()
          .selectOption("Fall 2026");
        await page.locator(".batch-row .grade-pill").first().click();
        await page.locator(".grade-grid button").first().click();
        await page.getByText("Apply grade").click();
        await expect(
          page.locator(".batch-row .grade-pill").first(),
        ).toContainText("A+");
      }
    }
    expect(failures).toEqual([]);
  } finally {
    db?.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
