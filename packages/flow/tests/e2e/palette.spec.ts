import { expect, test } from '@playwright/test';
import { Canvas, centerOf } from '@/support/canvas';

const PATH = 'flow-palette';
const DROP_POSITION = { x: 200, y: 80 };
const NODE_EDGE_MARGIN = 20;

async function dropItem({ canvas, type }: { canvas: Canvas; type: string }) {
  const item = canvas.page.locator('[data-slot="flow-palette-item"]', { hasText: type });
  await item.dragTo(canvas.pane, { targetPosition: DROP_POSITION });
}

test.describe('palette', () => {
  test('lists the draggable items', async ({ page }) => {
    await Canvas.open({ page, path: PATH });

    await expect(page.locator('[data-slot="flow-palette-item"]')).toHaveText(['Filter', 'Join', 'Export']);
    await expect(page.locator('[data-slot="flow-palette-item"]').first()).toHaveAttribute('draggable', 'true');
  });

  test('dropping an item on the canvas adds a node of that type', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await expect(canvas.root.locator('.react-flow__node')).toHaveCount(1);

    await dropItem({ canvas, type: 'Join' });

    await expect(canvas.root.locator('.react-flow__node')).toHaveCount(2);
    await expect(canvas.node('join-1')).toHaveClass(/react-flow__node-join/);
    await expect(canvas.node('join-1').locator('[data-slot="flow-node-title"]')).toHaveText('Join');
  });

  test('a dropped node connects to the existing node', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await dropItem({ canvas, type: 'Export' });
    await expect(canvas.node('export-1')).toHaveCount(1);

    await canvas.dragLocator({
      from: canvas.handle({ node: 'filter-0', type: 'source' }),
      to: canvas.handle({ node: 'export-1', type: 'target' }),
    });

    await expect(canvas.edgeBetween({ from: 'filter-0', to: 'export-1' })).toHaveCount(1);
  });

  test('the dropped node lands where it was released', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const pane = await canvas.pane.boundingBox();
    if (!pane) throw new Error('pane has no bounding box');

    await dropItem({ canvas, type: 'Filter' });

    const dropped = await centerOf(canvas.node('filter-1'));
    expect(dropped.x).toBeGreaterThan(pane.x + DROP_POSITION.x - NODE_EDGE_MARGIN);
    expect(dropped.y).toBeGreaterThan(pane.y);
  });

  test('dropping outside the canvas adds nothing', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const item = page.locator('[data-slot="flow-palette-item"]', { hasText: 'Join' });

    await item.dragTo(page.locator('h1').first());

    await expect(canvas.root.locator('.react-flow__node')).toHaveCount(1);
  });
});
