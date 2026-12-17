import { expect, test } from '@playwright/test';
import { Canvas, centerOf } from '@/support/canvas';

const PATH = 'flow-group';
const GROW = 60;
const SHRINK = 400;
const MIN_WIDTH = 160;
const MIN_HEIGHT = 96;
const SIZE_TOLERANCE = 2;

async function select(canvas: Canvas, id: string) {
  await canvas.node(id).locator('[data-slot="flow-group-header"]').click();
  await expect(canvas.node(id)).toHaveClass(/selected/);
}

function control(canvas: Canvas, { id, corner }: { id: string; corner: string }) {
  return canvas.node(id).locator(`.react-flow__resize-control.handle.${corner}`);
}

async function size(canvas: Canvas, id: string) {
  const box = await canvas.node(id).boundingBox();
  if (!box) throw new Error('node has no bounding box');
  return box;
}

test.describe('node resizer', () => {
  test('shows its controls only for the selected group', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await expect(control(canvas, { id: 'floor-1', corner: 'bottom.right' })).toHaveCount(0);

    await select(canvas, 'floor-1');

    await expect(control(canvas, { id: 'floor-1', corner: 'bottom.right' })).toBeVisible();
    await expect(control(canvas, { id: 'floor-2', corner: 'bottom.right' })).toHaveCount(0);
  });

  test('dragging the bottom right corner grows the group', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await select(canvas, 'floor-1');
    const before = await size(canvas, 'floor-1');
    const start = await centerOf(control(canvas, { id: 'floor-1', corner: 'bottom.right' }));

    await canvas.drag({ from: start, to: { x: start.x + GROW, y: start.y + GROW / 2 } });

    const after = await size(canvas, 'floor-1');
    expect(after.width).toBeGreaterThan(before.width + GROW / 2);
    expect(after.height).toBeGreaterThan(before.height);
    expect(after.x).toBeCloseTo(before.x, SIZE_TOLERANCE);
  });

  test('dragging the top left corner keeps the opposite corner fixed', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await select(canvas, 'floor-2');
    const before = await size(canvas, 'floor-2');
    const start = await centerOf(control(canvas, { id: 'floor-2', corner: 'top.left' }));

    await canvas.drag({ from: start, to: { x: start.x - GROW / 2, y: start.y } });

    const after = await size(canvas, 'floor-2');
    expect(after.x).toBeLessThan(before.x);
    expect(after.x + after.width).toBeCloseTo(before.x + before.width, SIZE_TOLERANCE);
  });

  test('never shrinks below the minimum size', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await select(canvas, 'floor-1');
    const start = await centerOf(control(canvas, { id: 'floor-1', corner: 'bottom.right' }));
    const zoom = await canvas.root.locator('.react-flow__viewport').evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).a);

    await canvas.drag({ from: start, to: { x: start.x - SHRINK, y: start.y - SHRINK } });

    const after = await size(canvas, 'floor-1');
    expect(after.width).toBeGreaterThanOrEqual(MIN_WIDTH * zoom - SIZE_TOLERANCE);
    expect(after.height).toBeGreaterThanOrEqual(MIN_HEIGHT * zoom - SIZE_TOLERANCE);
  });

  test('resizing keeps the nested rooms and their edge', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await select(canvas, 'floor-1');
    const start = await centerOf(control(canvas, { id: 'floor-1', corner: 'bottom.right' }));

    await canvas.drag({ from: start, to: { x: start.x + GROW / 2, y: start.y } });

    await expect(canvas.node('lobby')).toHaveCount(1);
    await expect(canvas.edgeBetween({ from: 'lobby', to: 'lab' })).toHaveCount(1);
  });
});
