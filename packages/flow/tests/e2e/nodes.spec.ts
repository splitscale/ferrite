import { expect, test, type Locator } from '@playwright/test';
import { Canvas, centerOf } from '@/support/canvas';

const PATH = 'flow-connections';
const DRAG_DISTANCE = 64;
const SELECTION_MARGIN = 24;
const MOVE_TOLERANCE = 4;

function title(canvas: Canvas, id: string) {
  return canvas.node(id).locator('[data-slot="flow-node-title"]');
}

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('element has no bounding box');
  return box;
}

test.describe('node selection', () => {
  test('selects a node by click and marks the flow node', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await title(canvas, 'orders').click();

    await expect(canvas.node('orders')).toHaveClass(/selected/);
    await expect(canvas.node('orders').locator('[data-slot="flow-node"]')).toHaveAttribute('data-selected', 'true');
    await expect(canvas.node('filter')).not.toHaveClass(/selected/);
  });

  test('clicking the pane clears the selection', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await title(canvas, 'orders').click();

    const { x, y } = await canvas.emptyPoint();
    await page.mouse.click(x, y);

    await expect(canvas.node('orders')).not.toHaveClass(/selected/);
  });

  test('selects several nodes with a modifier click', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await title(canvas, 'orders').click();
    await page.keyboard.down('Control');
    await title(canvas, 'export').click();
    await page.keyboard.up('Control');

    await expect(canvas.node('orders')).toHaveClass(/selected/);
    await expect(canvas.node('export')).toHaveClass(/selected/);
    await expect(canvas.node('filter')).not.toHaveClass(/selected/);
  });

  test('selects the nodes inside a shift-drag rectangle', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const orders = await boxOf(canvas.node('orders'));
    const filter = await boxOf(canvas.node('filter'));
    const pane = await boxOf(canvas.pane);
    const left = Math.max(pane.x + SELECTION_MARGIN / 2, orders.x - SELECTION_MARGIN);
    const bottom = Math.min(pane.y + pane.height - SELECTION_MARGIN / 2, orders.y + orders.height + SELECTION_MARGIN);
    const top = Math.max(pane.y + SELECTION_MARGIN / 2, filter.y - SELECTION_MARGIN);

    await page.keyboard.down('Shift');
    await canvas.drag({ from: { x: left, y: bottom }, to: { x: filter.x + filter.width + SELECTION_MARGIN, y: top } });
    await page.keyboard.up('Shift');

    await expect(canvas.node('orders')).toHaveClass(/selected/);
    await expect(canvas.node('filter')).toHaveClass(/selected/);
    await expect(canvas.node('export')).not.toHaveClass(/selected/);
  });
});

test.describe('node dragging', () => {
  test('drags a node and moves its edge', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const before = await centerOf(canvas.node('filter'));
    const pathBefore = await canvas.edge('orders-filter').locator('path').nth(1).getAttribute('d');

    await canvas.drag({ from: before, to: { x: before.x, y: before.y + DRAG_DISTANCE } });

    const after = await centerOf(canvas.node('filter'));
    expect(after.y - before.y).toBeGreaterThan(DRAG_DISTANCE / 2);
    await expect.poll(() => canvas.edge('orders-filter').locator('path').nth(1).getAttribute('d')).not.toBe(pathBefore);
  });

  test('dragging one node of a selection moves the whole selection', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await title(canvas, 'orders').click();
    await page.keyboard.down('Control');
    await title(canvas, 'export').click();
    await page.keyboard.up('Control');
    const ordersBefore = await centerOf(canvas.node('orders'));
    const exportBefore = await centerOf(canvas.node('export'));
    const filterBefore = await centerOf(canvas.node('filter'));

    await canvas.drag({ from: ordersBefore, to: { x: ordersBefore.x, y: ordersBefore.y + DRAG_DISTANCE } });

    const exportAfter = await centerOf(canvas.node('export'));
    const filterAfter = await centerOf(canvas.node('filter'));
    expect(exportAfter.y - exportBefore.y).toBeGreaterThan(DRAG_DISTANCE / 2);
    expect(Math.abs(filterAfter.y - filterBefore.y)).toBeLessThan(MOVE_TOLERANCE);
  });

  test('dragging the pane pans the viewport', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const viewport = canvas.root.locator('.react-flow__viewport');
    const before = await viewport.getAttribute('style');
    const start = await canvas.emptyPoint();

    await canvas.drag({ from: start, to: { x: start.x + DRAG_DISTANCE, y: start.y } });

    await expect.poll(() => viewport.getAttribute('style')).not.toBe(before);
  });
});

test.describe('node keyboard', () => {
  test('nodes are focusable and announce themselves', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const node = canvas.node('orders');

    await expect(node).toHaveAttribute('tabindex', '0');
    await expect(node).toHaveAttribute('role', 'group');
    await expect(node).toHaveAttribute('aria-roledescription', 'node');
  });

  test('Enter selects a focused node', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.node('orders').focus();
    await page.keyboard.press('Enter');

    await expect(canvas.node('orders')).toHaveClass(/selected/);
  });

  test('arrow keys move the selected node and announce the new position', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const node = canvas.node('orders');
    await node.focus();
    await page.keyboard.press('Enter');
    const before = await centerOf(node);

    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');

    await expect.poll(async () => (await centerOf(node)).x).toBeGreaterThan(before.x);
    await expect.poll(async () => (await centerOf(node)).y).toBeGreaterThan(before.y);
    await expect(page.locator('[id^="react-flow__aria-live"]')).toContainText(/Moved selected node down\. New position, x: \d+, y: \d+/);
  });

  test('Tab moves focus from one node to the next', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.node('orders').focus();
    await page.keyboard.press('Tab');

    await expect(canvas.node('filter')).toBeFocused();
  });
});
