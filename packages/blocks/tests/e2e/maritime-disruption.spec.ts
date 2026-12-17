import { expect, test } from "@playwright/test";
import { WorkspacePage } from "@/support/workspace";

test.describe("maritime disruption", () => {
  test("rerouting a ship covers the order and shows what it cost", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "maritime-disruption" });
    await expect(workspace.figure("Orders short")).toHaveText("4/5");
    await workspace.submit.click();
    await expect(workspace.figure("Orders short")).toHaveText("3/5");
    await expect(workspace.figure("Recovery spend")).not.toHaveText("$0");
    await expect(workspace.log).toContainText("Reroute via the Cape");
  });

  test("an option over the approval limit is blocked", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "maritime-disruption" });
    await workspace.row("Castings").click();
    await workspace.row("Air freight").click();
    await expect(workspace.failedChecks).toHaveText(/approval limit/);
    await workspace.row("Swap to Brno").click();
    await expect(workspace.submit).toBeEnabled();
  });
});
