import { expect, test } from '@playwright/test';
import { Canvas, centerOf, type EdgeEnd } from '@/support/canvas';

const PATH = 'flow-connections';
const EDGE = 'orders-filter';
const HELD_LINE = '[data-slot="flow-connection-line"]';
const GRIP = '[data-slot="flow-edge-grip"][data-visible]';
const TIP_TOLERANCE_PX = 1;
const CANVAS_CORNER = { x: 40, y: 40 };
const ENDS: readonly EdgeEnd[] = ['source', 'target'];

function grips(canvas: Canvas) {
  return canvas.edge(EDGE).locator(GRIP);
}

test.describe('edge grips', () => {
  test('show on click, not on hover, and hide when the canvas is clicked', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await expect(grips(canvas)).toHaveCount(0);

    const { x, y } = await canvas.edgeMidpoint(canvas.edge(EDGE));
    await page.mouse.move(x, y);
    await expect(grips(canvas)).toHaveCount(0);

    await page.mouse.click(x, y);
    await expect(grips(canvas)).toHaveCount(ENDS.length);

    await canvas.pane.click({ position: CANVAS_CORNER });
    await expect(grips(canvas)).toHaveCount(0);
  });

  for (const end of ENDS) {
    test(`the ${end} grip of a clicked edge is centered on the tip and moves that end`, async ({ page }) => {
      const canvas = await Canvas.open({ page, path: PATH });
      await canvas.clickEdge(canvas.edge(EDGE));
      const center = await centerOf(canvas.grip({ edge: EDGE, end }));
      const tip = await canvas.edgeTip({ edge: EDGE, end });

      expect(Math.hypot(center.x - tip.x, center.y - tip.y)).toBeLessThanOrEqual(TIP_TOLERANCE_PX);

      await canvas.drag({ from: center, to: await canvas.emptyPoint() });
      await expect(canvas.edges).toHaveCount(1);
      await expect(canvas.anchors).toHaveCount(1);
      await expect(grips(canvas)).toHaveCount(ENDS.length);
    });
  }

  test('the held line already shows its grips', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.holdLocator({ from: await canvas.edgeEnd({ edge: EDGE, end: 'target' }), to: await canvas.emptyPoint() });

    await expect(canvas.root.locator(HELD_LINE).locator(GRIP)).toHaveCount(ENDS.length);
    await canvas.release();
  });

  test('a loose line hides its grips once the canvas is clicked', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await canvas.dragLocator({ from: await canvas.edgeEnd({ edge: EDGE, end: 'target' }), to: await canvas.emptyPoint() });
    await expect(grips(canvas)).toHaveCount(ENDS.length);

    await canvas.pane.click({ position: CANVAS_CORNER });

    await expect(grips(canvas)).toHaveCount(0);
    await expect(canvas.anchors).toHaveCount(1);
  });

  test('a loose end can be picked up without clicking the line first', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await canvas.dragLocator({ from: await canvas.edgeEnd({ edge: EDGE, end: 'target' }), to: await canvas.emptyPoint() });
    await canvas.pane.click({ position: CANVAS_CORNER });
    await expect(grips(canvas)).toHaveCount(0);

    await canvas.drag({
      from: await canvas.edgeTip({ edge: EDGE, end: 'target' }),
      to: await centerOf(canvas.handle({ node: 'export', type: 'target' })),
    });

    await expect(canvas.edge(EDGE)).toHaveAttribute('aria-label', 'Edge from orders to export');
  });
});
