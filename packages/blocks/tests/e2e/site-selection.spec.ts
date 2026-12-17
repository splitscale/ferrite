import { expect, test } from "@playwright/test";
import { WorkspacePage } from "@/support/workspace";

test.describe("site selection", () => {
  test("a lower rent brings a site inside policy", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "site-selection" });
    await workspace.row("Bee Cave").click();
    await expect(workspace.failedChecks).toHaveText(/Payback/);
    await workspace.fill({ label: "Rent, $ per sq ft a year", value: 25 });
    await workspace.submit.click();
    await expect(workspace.log).toContainText("Bee Cave Galleria, 10 years at $25");
  });

  test("hiding the stores layer removes their pins", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "site-selection" });
    const pins = workspace.map.locator("[data-slot=map-pin]");
    const before = await pins.count();
    await page.getByRole("button", { name: "Hide Our stores" }).click();
    await expect(pins).toHaveCount(before - 3);
  });
});
