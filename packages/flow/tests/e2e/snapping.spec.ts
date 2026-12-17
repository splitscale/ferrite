import { expect, test } from '@playwright/test';
import { Canvas, centerOf, type Point } from '@/support/canvas';

const PATH = 'flow-connections';
const EDGE = 'orders-filter';
const HELD_LINE = '[data-slot="flow-connection-line"]';
const SNAPPED = `${HELD_LINE} [data-slot="flow-edge-grip"][data-snapped]`;
const SAME_PLACE_PX = 1;
const FAR_CORNER_RATIO = 0.85;

async function bodyPoint({ canvas, id }: { canvas: Canvas; id: string }): Promise<Point> {
  const box = await canvas.node(id).boundingBox();
  if (!box) throw new Error('node has no bounding box');
  return { x: box.x + box.width * FAR_CORNER_RATIO, y: box.y + box.height * FAR_CORNER_RATIO };
}

test.describe('snapping', () => {
  test('an end dropped on a node body connects to its handle', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.dragLocator({ from: await canvas.edgeEnd({ edge: EDGE, end: 'target' }), to: await bodyPoint({ canvas, id: 'export' }) });

    await expect(canvas.edge(EDGE)).toHaveAttribute('aria-label', 'Edge from orders to export');
    await expect(canvas.anchors).toHaveCount(0);
  });

  test('a new connection dropped on a node body connects to its handle', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.dragLocator({ from: canvas.handle({ node: 'orders', type: 'source' }), to: await bodyPoint({ canvas, id: 'export' }) });

    await expect(canvas.edgeBetween({ from: 'orders', to: 'export' })).toHaveCount(1);
  });

  test('the held tip snaps to where it lands after release', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.holdLocator({ from: await canvas.edgeEnd({ edge: EDGE, end: 'target' }), to: await bodyPoint({ canvas, id: 'export' }) });
    await expect(canvas.root.locator(SNAPPED)).toHaveCount(1);
    const held = await centerOf(canvas.root.locator(SNAPPED));
    await canvas.release();
    await expect(canvas.edge(EDGE)).toHaveAttribute('aria-label', 'Edge from orders to export');
    const landed = await canvas.edgeTip({ edge: EDGE, end: 'target' });

    expect(Math.hypot(held.x - landed.x, held.y - landed.y)).toBeLessThanOrEqual(SAME_PLACE_PX);
  });

  test('the held tip is not snapped over the canvas', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.holdLocator({ from: await canvas.edgeEnd({ edge: EDGE, end: 'target' }), to: await canvas.emptyPoint() });

    await expect(canvas.root.locator(HELD_LINE)).toHaveCount(1);
    await expect(canvas.root.locator(SNAPPED)).toHaveCount(0);
    await canvas.release();
  });
});
