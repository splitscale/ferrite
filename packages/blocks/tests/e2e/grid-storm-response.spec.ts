import { expect, test } from "@playwright/test";
import { WorkspacePage } from "@/support/workspace";

test.describe("transmission storm readiness", () => {
  test("drawing an area selects the lines inside it", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "grid-storm-response" });
    await workspace.drawArea([[0.35, 0.3], [0.6, 0.3], [0.6, 0.7], [0.35, 0.7]]);
    await expect(workspace.selection).toContainText("transmission lines");
  });

  test("the histogram filters lines to one voltage", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "grid-storm-response" });
    await page.getByRole("tab", { name: "Histogram" }).click();
    await page.getByRole("button", { name: /^230/ }).click();
    await page.getByRole("button", { name: "Filter to" }).click();
    await page.getByRole("tab", { name: "Layers" }).click();
    await expect(page.getByText(/Showing only 230/)).toBeVisible();
  });

  test("crews cannot trim every high-risk line before the wind, but can trim one", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "grid-storm-response" });
    await page.getByRole("tab", { name: "Histogram" }).click();
    await page.getByRole("button", { name: /^High/ }).click();
    await page.getByRole("button", { name: /objects$/ }).click();
    await workspace.fill({ label: "Crews", value: 8 });
    await expect(workspace.failedChecks).toHaveText(/crews stand down/);
    await workspace.selection.locator("[data-slot=object-row]").first().click();
    await workspace.submit.click();
    await page.getByRole("tab", { name: /Work orders/ }).click();
    await expect(page.getByText(/Sent to work management/)).toBeVisible();
  });
});
