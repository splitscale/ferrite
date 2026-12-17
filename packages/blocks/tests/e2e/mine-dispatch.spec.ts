import { expect, test } from "@playwright/test";
import { WorkspacePage } from "@/support/workspace";

test.describe("mine dispatch", () => {
  test("moving a queued truck raises production", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "mine-dispatch" });
    await expect(workspace.figure("Production")).toHaveText("5,668 t/h");
    await workspace.submit.click();
    await expect(workspace.figure("Production")).toHaveText("6,296 t/h");
  });

  test("a blast can only be armed after trucks are told to stand off", async ({ page }) => {
    const workspace = await WorkspacePage.open({ page, block: "mine-dispatch" });
    await page.getByRole("tab", { name: "Blast" }).click();
    await expect(workspace.submit).toBeDisabled();
    await page.getByRole("button", { name: /Stand trucks off/ }).click();
    await workspace.submit.click();
    await expect(workspace.log.first()).toContainText("armed for 13:50");
  });
});
