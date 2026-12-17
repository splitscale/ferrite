import { expect, test } from '@playwright/test';
import { Canvas, centerOf } from '@/support/canvas';

const PATH = 'flow-minimap';
const NODE_COUNT = 24;
const PAN_DISTANCE = 60;
const NODE_DRAG = 48;

function maskPath(canvas: Canvas) {
  return canvas.root.locator('.react-flow__minimap-mask').getAttribute('d');
}

test.describe('minimap', () => {
  test('renders the minimap with a viewport mask', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await expect(canvas.root.locator('.react-flow__minimap')).toBeVisible();
    await expect(canvas.root.locator('.react-flow__minimap-mask')).toBeAttached();
  });

  test('renders one minimap node per node', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await expect(canvas.root.locator('.react-flow__minimap-node')).toHaveCount(NODE_COUNT);
  });

  test('moves the minimap node when a node is dragged', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const mini = canvas.root.locator('.react-flow__minimap-node').first();
    const before = { x: await mini.getAttribute('x'), y: await mini.getAttribute('y') };
    const start = await centerOf(canvas.node('n0'));

    await canvas.drag({ from: start, to: { x: start.x + NODE_DRAG, y: start.y + NODE_DRAG } });

    await expect.poll(() => mini.getAttribute('x')).not.toBe(before.x);
    await expect.poll(() => mini.getAttribute('y')).not.toBe(before.y);
  });

  test('updates the viewport mask when the pane is dragged', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const before = await maskPath(canvas);
    const start = await canvas.emptyPoint();

    await canvas.drag({ from: start, to: { x: start.x - PAN_DISTANCE, y: start.y } });

    await expect.poll(() => maskPath(canvas)).not.toBe(before);
  });

  test('dragging inside the minimap pans the viewport', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const viewport = canvas.root.locator('.react-flow__viewport');
    const before = await viewport.getAttribute('style');
    const minimap = canvas.root.locator('.react-flow__minimap');
    const start = await centerOf(minimap);

    await canvas.drag({ from: start, to: { x: start.x + PAN_DISTANCE / 2, y: start.y } });

    await expect.poll(() => viewport.getAttribute('style')).not.toBe(before);
  });

  test('scrolling inside the minimap zooms the viewport', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const viewport = canvas.root.locator('.react-flow__viewport');
    const before = await viewport.getAttribute('style');
    const { x, y } = await centerOf(canvas.root.locator('.react-flow__minimap'));

    await page.mouse.move(x, y);
    await page.mouse.wheel(0, -PAN_DISTANCE * 2);

    await expect.poll(() => viewport.getAttribute('style')).not.toBe(before);
  });

  test('the zoom controls change the mask', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const before = await maskPath(canvas);

    await canvas.root.getByRole('button', { name: 'Zoom out' }).click();

    await expect.poll(() => maskPath(canvas)).not.toBe(before);
  });
});
