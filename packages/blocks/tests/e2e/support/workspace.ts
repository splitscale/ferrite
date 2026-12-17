import { expect, type Locator, type Page } from "@playwright/test";

const MAP_READY_TIMEOUT_MS = 40_000;

export class WorkspacePage {
  readonly submit: Locator;
  readonly log: Locator;
  readonly failedChecks: Locator;
  readonly map: Locator;
  readonly selection: Locator;

  private constructor(readonly page: Page) {
    this.submit = page.locator("[data-slot=action-form] button[type=submit]");
    this.log = page.locator("[data-slot=activity-log] li");
    this.failedChecks = page.locator("[data-slot=action-form] li", { has: page.getByLabel("Not met") });
    this.map = page.locator("[data-slot=map]");
    this.selection = page.getByRole("region", { name: "Selection" }).or(page.getByRole("complementary", { name: "Selection" }));
  }

  static async open({ page, block }: { page: Page; block: string }): Promise<WorkspacePage> {
    await page.goto(`/view/${block}/`);
    const workspace = new WorkspacePage(page);
    await expect(workspace.map).toBeVisible({ timeout: MAP_READY_TIMEOUT_MS });
    await expect(page.locator("[data-slot=map-loader]")).toHaveCount(0, { timeout: MAP_READY_TIMEOUT_MS });
    return workspace;
  }

  figure(label: string): Locator {
    return this.page.locator("[data-slot=workspace-figures] [data-slot=stat]", { hasText: label }).locator("dd");
  }

  row(text: string): Locator {
    return this.page.locator("[data-slot=object-row]", { hasText: text }).first();
  }

  async fill({ label, value }: { label: string; value: number }): Promise<void> {
    const input = this.page.getByLabel(label);
    await input.fill(String(value));
    await input.blur();
  }

  async moveTime(steps: number): Promise<void> {
    await this.page.locator("[data-slot=map-timeline] input[type=range]").focus();
    for (let step = 0; step < steps; step += 1) await this.page.keyboard.press("ArrowRight");
  }

  async drawArea(corners: readonly (readonly [x: number, y: number])[]): Promise<void> {
    await this.page.getByRole("button", { name: /^Draw( area)?$/ }).click();
    const box = await this.map.boundingBox();
    if (!box) throw new Error("map has no size");
    for (const [x, y] of corners) await this.page.mouse.click(box.x + box.width * x, box.y + box.height * y);
    await this.page.keyboard.press("Enter");
  }
}
