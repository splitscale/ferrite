import { expect, test } from "@playwright/test";
import { WorkspacePage } from "@/support/workspace";

test.describe("telecom dispatch", () => {
  test("a technician without the parts cannot be assigned", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "telecom-dispatch" });
    await workspace.row("M. Osei").click();
    await expect(workspace.failedChecks).toHaveText("Missing 1 x CLS-144");
    await expect(workspace.submit).toBeDisabled();
  });

  test("an assigned technician is no longer free for the next job", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "telecom-dispatch" });
    await workspace.row("J. Lindqvist").click();
    await workspace.submit.click();
    await expect(workspace.figure("Technicians free")).toHaveText("3");
    await workspace.row("Rectifier failure").click();
    await expect(workspace.row("J. Lindqvist")).toContainText("En route");
  });
});
