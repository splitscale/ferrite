import { expect, test } from '@playwright/test';
import { Canvas } from '@/support/canvas';

const PATH = 'flow-connections';
const EDGE = 'orders-filter';

test.describe('deleting', () => {
  test('selecting an edge by click marks it selected', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.clickEdge(canvas.edge(EDGE));

    await expect(canvas.edge(EDGE)).toHaveClass(/selected/);
  });

  test('Backspace deletes the selected edge', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await canvas.clickEdge(canvas.edge(EDGE));

    await page.keyboard.press('Backspace');

    await expect(canvas.edges).toHaveCount(0);
    await expect(canvas.node('orders')).toHaveCount(1);
    await expect(canvas.node('filter')).toHaveCount(1);
  });

  test('Backspace deletes a selected node together with its edges', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await canvas.node('filter').locator('[data-slot="flow-node-title"]').click();
    await expect(canvas.node('filter')).toHaveClass(/selected/);

    await page.keyboard.press('Backspace');

    await expect(canvas.node('filter')).toHaveCount(0);
    await expect(canvas.edges).toHaveCount(0);
    await expect(canvas.node('orders')).toHaveCount(1);
  });

  test('deleting a parked edge removes its anchor', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await canvas.dragLocator({
      from: canvas.handle({ node: 'filter', type: 'source' }),
      to: await canvas.emptyPoint(),
    });
    const parked = canvas.root.locator('.react-flow__edge[data-id^="parked-"]');
    await expect(canvas.anchors).toHaveCount(1);

    await canvas.clickEdge(parked);
    await page.keyboard.press('Backspace');

    await expect(parked).toHaveCount(0);
    await expect(canvas.anchors).toHaveCount(0);
    await expect(canvas.edges).toHaveCount(1);
  });

  test('the edge context menu deletes the connection', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const { x, y } = await canvas.edgeMidpoint(canvas.edge(EDGE));

    await page.mouse.click(x, y, { button: 'right' });
    await page.getByRole('menuitem', { name: /Delete connection/ }).click();

    await expect(canvas.edges).toHaveCount(0);
  });

  test('the node context menu deletes the node', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.node('export').locator('[data-slot="flow-node-title"]').click({ button: 'right' });
    await page.getByRole('menuitem', { name: /Delete node/ }).click();

    await expect(canvas.node('export')).toHaveCount(0);
    await expect(canvas.edges).toHaveCount(1);
  });

  test('the node context menu disconnects without deleting the node', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.node('filter').locator('[data-slot="flow-node-title"]').click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Disconnect' }).click();

    await expect(canvas.edges).toHaveCount(0);
    await expect(canvas.node('filter')).toHaveCount(1);
  });

  test('the pane context menu clears every connection', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await canvas.dragLocator({
      from: canvas.handle({ node: 'filter', type: 'source' }),
      to: canvas.handle({ node: 'export', type: 'target' }),
    });
    await expect(canvas.edges).toHaveCount(2);

    const { x, y } = await canvas.emptyPoint();
    await page.mouse.click(x, y, { button: 'right' });
    await page.getByRole('menuitem', { name: 'Clear connections' }).click();

    await expect(canvas.edges).toHaveCount(0);
  });
});
