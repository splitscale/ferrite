import { expect, test, type Page } from "@playwright/test";

const PAGE = "/docs/file-viewer/";
const THEMES = ["light", "dark"] as const;

async function open({ page, theme }: { page: Page; theme: (typeof THEMES)[number] }) {
  await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
  await page.goto(PAGE);
  const viewer = page.locator("[data-slot=image-viewer]").first();
  await expect(viewer.locator("img")).toBeVisible();
  return viewer;
}

const zoomLevel = (viewer: ReturnType<Page["locator"]>) => viewer.getByRole("button", { name: "Actual size" });

test.describe("image viewer", () => {
  test("opens fitted and zooms with the buttons", async ({ page }) => {
    const viewer = await open({ page, theme: "light" });
    const fitted = await zoomLevel(viewer).innerText();
    await viewer.getByRole("button", { name: "Zoom in" }).click();
    await expect(zoomLevel(viewer)).not.toHaveText(fitted);
    await viewer.getByRole("button", { name: "Fit to view" }).click();
    await expect(zoomLevel(viewer)).toHaveText(fitted);
  });

  test("pans when dragged", async ({ page }) => {
    const viewer = await open({ page, theme: "light" });
    const image = viewer.locator("img");
    const before = await image.evaluate((element) => element.style.transform);
    const box = await viewer.locator("[data-slot=image-viewer-frame]").boundingBox();
    if (!box) throw new Error("frame has no size");
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 120, box.y + box.height / 2 + 40, { steps: 6 });
    await page.mouse.up();
    await expect.poll(() => image.evaluate((element) => element.style.transform)).not.toBe(before);
  });

  test("rotates and fits from the keyboard", async ({ page }) => {
    const viewer = await open({ page, theme: "light" });
    await viewer.getByRole("button", { name: "Zoom in" }).click();
    await viewer.locator("[data-slot=image-viewer-frame]").focus();
    await page.keyboard.press("r");
    await expect(viewer.locator("img")).toHaveAttribute("style", /rotate\(90deg\)/);
    await page.keyboard.press("0");
    await expect(zoomLevel(viewer)).not.toHaveText("156%");
  });

  test("offers a download for files it cannot show", async ({ page }) => {
    await open({ page, theme: "light" });
    const fallback = page.locator("[data-slot=file-viewer-fallback]");
    await expect(fallback).toContainText(".zip files can't be shown here");
    await expect(fallback.locator("a[data-slot=file-viewer-download]")).toHaveAttribute("download", "survey-export.zip");
  });

  test("the gallery shows each file with the right viewer", async ({ page }) => {
    await open({ page, theme: "light" });
    const files = page.getByRole("list", { name: "Files" });
    await files.getByRole("button", { name: /pump-readings\.csv/ }).click();
    await expect(page.locator("[data-slot=file-viewer-fallback]").first()).toContainText(".csv files can't be shown here");
    await files.getByRole("button", { name: /6000 px/ }).click();
    await expect(page.locator("[data-slot=image-viewer]").first()).toContainText("6000 x 4241 px");
  });

  test("large sheets open fitted and zoom in to full detail", async ({ page }) => {
    await page.goto("/docs/file-viewer/image-viewer/");
    const sheet = page.locator("[data-slot=image-viewer]").filter({ hasText: "6000 x 4241 px" });
    await expect(sheet.locator("img")).toBeVisible();
    const fitted = Number.parseInt(await zoomLevel(sheet).innerText(), 10);
    expect(fitted).toBeLessThan(20);
    await zoomLevel(sheet).click();
    await expect(zoomLevel(sheet)).toHaveText("100%");
  });

  for (const theme of THEMES) {
    test(`looks right in ${theme}`, async ({ page }, testInfo) => {
      await open({ page, theme });
      await page.locator("[data-slot=file-viewer]").first().screenshot({ path: testInfo.outputPath(`image-${theme}.png`) });
      await page.locator("[data-slot=file-viewer]").last().screenshot({ path: testInfo.outputPath(`fallback-${theme}.png`) });
    });
  }
});
