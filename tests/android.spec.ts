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
        DeviceTools: ["getLock", "setLock", "auth", "save"],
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
    await expect(page.locator(".course")).toHaveCount(3);
    await expect(page.locator(".visit-window")).toHaveCount(0);
    await page.locator(".course input").first().fill("Demo বাংলা");
    await page
      .locator(".course")
      .first()
      .locator("select")
      .last()
      .selectOption("A+");
    await expect(page.getByRole("status").first()).toContainText(
      "Saved on this device",
    );
    await page.reload();
    await expect(page.locator(".score")).toHaveText("4.00");
    await expect(page.locator(".course input").first()).toHaveValue(
      "Demo বাংলা",
    );
    expect(connections).toBe(2);
    await page.screenshot({ path: "artifacts/android-simulation.png" });
    await page.locator(".menu").click();
    await expect(page.locator("dialog")).toBeVisible();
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
    await page.goto("/privacy");
    await page.getByRole("link", { name: "Privacy Policy" }).click();
    await expect(page.locator(".gb-native h1")).toHaveText("Privacy Policy");
    await page.screenshot({ path: "artifacts/android-privacy-simulation.png" });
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
    expect(failures).toEqual([]);
  } finally {
    db?.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
