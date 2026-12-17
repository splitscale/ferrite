import { expect, test } from '@playwright/test';
import { Canvas } from '@/support/canvas';

const UNDO = 'Control+z';
const REDO = 'Control+Shift+z';
const PATH = 'flow-connections';

async function connectFilterToExport(canvas: Canvas) {
  await canvas.dragLocator({
    from: canvas.handle({ node: 'filter', type: 'source' }),
    to: canvas.handle({ node: 'export', type: 'target' }),
  });
  await expect(canvas.edgeBetween({ from: 'filter', to: 'export' })).toHaveCount(1);
}

test.describe('undo and redo', () => {
  test('undoes and redoes a connection', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await connectFilterToExport(canvas);

    await page.keyboard.press(UNDO);
    await expect(canvas.edges).toHaveCount(1);
    await expect(canvas.edgeBetween({ from: 'filter', to: 'export' })).toHaveCount(0);

    await page.keyboard.press(REDO);
    await expect(canvas.edgeBetween({ from: 'filter', to: 'export' })).toHaveCount(1);
    await expect(canvas.edges).toHaveCount(2);
  });

  test('redoes with Ctrl+Y', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await connectFilterToExport(canvas);

    await page.keyboard.press(UNDO);
    await expect(canvas.edges).toHaveCount(1);
    await page.keyboard.press('Control+y');

    await expect(canvas.edges).toHaveCount(2);
  });

  test('undoes parking and removes the anchor', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await canvas.dragLocator({
      from: canvas.handle({ node: 'filter', type: 'source' }),
      to: await canvas.emptyPoint(),
    });
    await expect(canvas.anchors).toHaveCount(1);

    await page.keyboard.press(UNDO);

    await expect(canvas.anchors).toHaveCount(0);
    await expect(canvas.edges).toHaveCount(1);
  });

  test('undoes a reconnect and restores the original end', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await canvas.dragLocator({
      from: await canvas.edgeEnd({ edge: 'orders-filter', end: 'target' }),
      to: canvas.handle({ node: 'export', type: 'target' }),
    });
    await expect(canvas.edge('orders-filter')).toHaveAttribute('aria-label', 'Edge from orders to export');

    await page.keyboard.press(UNDO);

    await expect(canvas.edge('orders-filter')).toHaveAttribute('aria-label', 'Edge from orders to filter');
  });

  test('undoes a deletion', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await canvas.clickEdge(canvas.edge('orders-filter'));
    await page.keyboard.press('Backspace');
    await expect(canvas.edges).toHaveCount(0);

    await page.keyboard.press(UNDO);

    await expect(canvas.edges).toHaveCount(1);
  });

  test('ignores the keys after clicking outside the canvas', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await connectFilterToExport(canvas);

    await page.locator('h1').first().click();
    await page.keyboard.press(UNDO);

    await expect(canvas.edges).toHaveCount(2);
  });

  test('is scoped to the canvas that was clicked last', async ({ page }) => {
    const limits = await Canvas.open({ page, path: 'flow-handle', index: 1 });
    const others = new Canvas(page, 0);
    await limits.clickEdge(limits.edge('c-three'));
    await page.keyboard.press('Backspace');
    await expect(limits.edges).toHaveCount(2);

    await others.root.scrollIntoViewIfNeeded();
    await others.pane.click({ position: { x: 10, y: 10 } });
    await page.keyboard.press(UNDO);

    await expect(limits.edges).toHaveCount(2);
  });
});
