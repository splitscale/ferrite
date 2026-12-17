import { expect, test } from '@playwright/test';
import { Canvas } from '@/support/canvas';

const PATH = 'flow-handle';
const TOOLTIP_CANVAS = 3;

test.describe('handle tooltip', () => {
  test('hovering a handle shows its title, kind, type and description', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH, index: TOOLTIP_CANVAS });
    const tooltip = page.locator('[data-slot="flow-handle-tooltip-content"]');
    await expect(tooltip).toHaveCount(0);

    await canvas.handle({ node: 'join', type: 'target', id: 'orders' }).hover();

    await expect(tooltip).toBeVisible();
    await expect(tooltip.locator('[data-slot="flow-handle-tooltip-title"]')).toHaveText('orders');
    await expect(tooltip.locator('[data-slot="flow-handle-tooltip-kind"]')).toHaveAttribute('data-type', 'target');
    await expect(tooltip.locator('[data-slot="flow-handle-tooltip-type"]')).toHaveText('Table<Order>');
    await expect(tooltip.locator('[data-slot="flow-handle-tooltip-description"]')).toHaveText('Every order appears in the output.');
  });

  test('each handle shows its own content', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH, index: TOOLTIP_CANVAS });
    const title = page.locator('[data-slot="flow-handle-tooltip-title"]');

    await canvas.handle({ node: 'join', type: 'source', id: 'joined' }).hover();

    await expect(title).toHaveText('joined');
    await expect(page.locator('[data-slot="flow-handle-tooltip-kind"]')).toHaveAttribute('data-type', 'source');
  });

  test('moving the pointer away hides the tooltip', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH, index: TOOLTIP_CANVAS });
    const tooltip = page.locator('[data-slot="flow-handle-tooltip-content"]');
    await canvas.handle({ node: 'join', type: 'target', id: 'orders' }).hover();
    await expect(tooltip).toBeVisible();

    await canvas.pane.hover({ position: { x: 10, y: 10 } });

    await expect(tooltip).toHaveCount(0);
  });
});
