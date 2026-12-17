import { expect, test } from '@playwright/test';
import { Canvas } from '@/support/canvas';

const PATH = 'flow-edge';
const DIRECTION_CANVAS = 1;
const ANIMATION_CANVAS = 2;
const STYLED_CANVAS = 0;

test.describe('edge selection', () => {
  test('selects an edge by click and deselects it on a pane click', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: 'flow-connections' });

    await canvas.clickEdge(canvas.edge('orders-filter'));
    await expect(canvas.edge('orders-filter')).toHaveClass(/selected/);

    await canvas.pane.click({ position: { x: 10, y: 10 } });
    await expect(canvas.edge('orders-filter')).not.toHaveClass(/selected/);
  });

  test('selects several edges with a modifier click', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH, index: DIRECTION_CANVAS });

    await canvas.clickEdge(canvas.edge('forward'));
    await page.keyboard.down('Control');
    await canvas.clickEdge(canvas.edge('both'));
    await page.keyboard.up('Control');

    await expect(canvas.edge('forward')).toHaveClass(/selected/);
    await expect(canvas.edge('both')).toHaveClass(/selected/);
    await expect(canvas.edge('none')).not.toHaveClass(/selected/);
  });

  test('deletes every selected edge with Backspace', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH, index: DIRECTION_CANVAS });

    await canvas.clickEdge(canvas.edge('forward'));
    await page.keyboard.down('Control');
    await canvas.clickEdge(canvas.edge('both'));
    await page.keyboard.up('Control');
    await page.keyboard.press('Backspace');

    await expect(canvas.edges).toHaveCount(2);
    await expect(canvas.edge('forward')).toHaveCount(0);
    await expect(canvas.edge('both')).toHaveCount(0);
  });
});

test.describe('edge accessibility', () => {
  test('every edge announces its source and target', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH, index: DIRECTION_CANVAS });

    await expect(canvas.edge('forward')).toHaveAttribute('aria-label', 'Edge from forward-a to forward-b');
    await expect(canvas.edge('forward')).toHaveAttribute('role', 'group');
    await expect(canvas.edge('forward')).toHaveAttribute('aria-roledescription', 'edge');
  });

  test('edges are focusable and select on Enter', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH, index: DIRECTION_CANVAS });

    await canvas.edge('none').focus();
    await page.keyboard.press('Enter');

    await expect(canvas.edge('none')).toHaveClass(/selected/);
  });
});

test.describe('edge direction', () => {
  const MARKERS = [
    { direction: 'none', start: false, end: false },
    { direction: 'forward', start: false, end: true },
    { direction: 'backward', start: true, end: false },
    { direction: 'both', start: true, end: true },
  ] as const;

  for (const { direction, start, end } of MARKERS) {
    test(`direction ${direction} draws the right arrowheads`, async ({ page }) => {
      const canvas = await Canvas.open({ page, path: PATH, index: DIRECTION_CANVAS });
      const edge = canvas.edge(direction);

      await expect(edge.locator('[data-slot="flow-edge"]')).toHaveAttribute('data-direction', direction);
      await expect(edge.locator('path[marker-start]')).toHaveCount(start ? 1 : 0);
      await expect(edge.locator('path[marker-end]')).toHaveCount(end ? 1 : 0);
    });
  }
});

test.describe('edge animation', () => {
  test('dash animation renders a moving dash and no dot', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH, index: ANIMATION_CANVAS });
    const edge = canvas.edge('dash');

    await expect(edge.locator('[data-slot="flow-edge"]')).toHaveAttribute('data-animation', 'dash');
    await expect(edge.locator('[data-slot="flow-edge-dash"]')).toHaveCount(1);
    await expect(edge.locator('[data-slot="flow-edge-dot"]')).toHaveCount(0);
  });

  test('dot animation renders a moving dot and no dash', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH, index: ANIMATION_CANVAS });
    const edge = canvas.edge('dot');

    await expect(edge.locator('[data-slot="flow-edge"]')).toHaveAttribute('data-animation', 'dot');
    await expect(edge.locator('[data-slot="flow-edge-dot"]').first()).toBeAttached();
    await expect(edge.locator('[data-slot="flow-edge-dash"]')).toHaveCount(0);
  });

  test('no animation renders neither', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH, index: ANIMATION_CANVAS });
    const edge = canvas.edge('none');

    await expect(edge.locator('[data-slot="flow-edge"]')).toHaveAttribute('data-animation', 'none');
    await expect(edge.locator('[data-slot="flow-edge-dash"], [data-slot="flow-edge-dot"]')).toHaveCount(0);
  });
});

test.describe('edge looks', () => {
  test('each look keeps its label and arrow marker', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH, index: STYLED_CANVAS });

    await expect(canvas.edges).toHaveCount(4);
    await expect(canvas.edge('edge-curve').locator('path[marker-end]')).toHaveCount(1);
    await expect(canvas.root.locator('[data-slot="flow-edge-label"]')).toHaveText(['curve', 'straight, dotted', 'step, dashed', 'smooth']);
  });
});
