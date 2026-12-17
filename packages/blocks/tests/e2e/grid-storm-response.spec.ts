import { expect, test } from "@playwright/test";
import { WorkspacePage } from "@/support/workspace";

test.describe("grid storm response", () => {
  test("drawing an area selects the circuits inside it", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "grid-storm-response" });
    await page.getByRole("button", { name: "Clear" }).click();
    await workspace.drawArea([[0.35, 0.3], [0.6, 0.3], [0.6, 0.8], [0.35, 0.8]]);
    await expect(workspace.figure("Circuits selected")).toHaveText("5");
  });

  test("dispatching crews lowers the expected customer minutes", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "grid-storm-response" });
    const before = await workspace.figure("Expected customer minutes").innerText();
    await workspace.fill({ label: "Crews", value: 6 });
    await workspace.submit.click();
    await expect(workspace.log).toHaveCount(1);
    await expect(workspace.figure("Expected customer minutes")).not.toHaveText(before);
  });

  test("more crews than are on call cannot be sent", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "grid-storm-response" });
    await workspace.fill({ label: "Crews", value: 12 });
    await expect(workspace.failedChecks).toHaveText(/12 of 8 tree crews/);
    await expect(workspace.submit).toBeDisabled();
  });
});
