import { expect, test } from "@playwright/test";
import { WorkspacePage } from "@/support/workspace";

test.describe("emergency response", () => {
  test("an evacuation order fills the shelter and is logged", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "emergency-response" });
    const spaces = await workspace.figure("Shelter spaces").innerText();
    await workspace.submit.click();
    await expect(workspace.log).toContainText("SV-13: Evacuation Order");
    await expect(workspace.figure("Shelter spaces")).not.toHaveText(spaces);
    await expect(workspace.submit).toBeDisabled();
  });

  test("an order is blocked once there is no time to clear the zone", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "emergency-response" });
    await workspace.moveTime(12);
    await expect(workspace.failedChecks).toHaveText(/fire forecast at 15:00/);
  });

  test("water has to cover the shortfall", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "emergency-response" });
    await page.getByRole("tab", { name: "Send water" }).click();
    await workspace.fill({ label: "Liters", value: 100 });
    await expect(workspace.submit).toBeDisabled();
    await workspace.fill({ label: "Liters", value: 5000 });
    await workspace.submit.click();
    await expect(workspace.log).toContainText("5,000 L of water");
  });
});
