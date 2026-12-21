import { test as browserTest } from "@playwright/test";
export { expect, type Page } from "@playwright/test";
// Other suites exercise the normal flow after the visit window has been dismissed.
export const test = browserTest.extend({
  context: async ({ context }, use) => {
    await context.addInitScript(() =>
      sessionStorage.setItem("gradebondhu:visit-seen", "1"),
    );
    await use(context);
  },
});
