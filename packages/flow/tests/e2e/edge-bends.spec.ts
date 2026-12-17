import { expect, test, type Locator } from '@playwright/test';
import { Canvas, centerOf } from '@/support/canvas';

const PATH = 'flow-connections';
const EDGE = 'orders-filter';
const SAMPLE_STEP_PX = 2;
const MIN_RADIUS_PX = 12;
const STRAIGHT_BELOW = { right: 60, down: 90 } as const;
const STEEP_DROPS = [
  { right: 60, down: 90 },
  { right: 40, down: 100 },
  { right: 120, down: 90 },
] as const;

function tightestRadius(path: Locator): Promise<number> {
  return path.evaluate((element: SVGPathElement, step) => {
    const length = element.getTotalLength();
    const heading = (at: number) => {
      const before = element.getPointAtLength(at - step / 2);
      const after = element.getPointAtLength(at + step / 2);
      return Math.atan2(after.y - before.y, after.x - before.x);
    };
    let sharpest = 0;
    for (let at = step; at + 2 * step < length; at += step) {
      const turn = heading(at + step) - heading(at);
      sharpest = Math.max(sharpest, Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))));
    }
    return sharpest === 0 ? Number.POSITIVE_INFINITY : step / sharpest;
  }, SAMPLE_STEP_PX);
}

test.describe('edge bends', () => {
  for (const { right, down } of STEEP_DROPS) {
    test(`an end dropped ${right}px right and ${down}px down bends gently`, async ({ page }) => {
      const canvas = await Canvas.open({ page, path: PATH });
      const start = await centerOf(canvas.handle({ node: 'orders', type: 'source' }));

      await canvas.dragLocator({
        from: await canvas.edgeEnd({ edge: EDGE, end: 'target' }),
        to: { x: start.x + right, y: start.y + down },
      });
      await expect(canvas.anchors).toHaveCount(1);

      const radius = await tightestRadius(canvas.edge(EDGE).locator('.react-flow__edge-path'));
      expect(radius).toBeGreaterThanOrEqual(MIN_RADIUS_PX);
    });
  }
});

test.describe('cursor', () => {
  test('edge handles and the canvas use the default cursor', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    const handle = await canvas.edgeEnd({ edge: EDGE, end: 'source' });
    await expect(handle.locator('circle').first()).toHaveCSS('cursor', 'default');
    const pane = await canvas.pane.evaluate((element) => getComputedStyle(element, '::before').cursor);
    expect(pane).toBe('default');
  });
});

test.describe('edge routing', () => {
  test('an end dropped straight below its source comes in from above', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const start = await centerOf(canvas.handle({ node: 'orders', type: 'source' }));

    await canvas.dragLocator({
      from: await canvas.edgeEnd({ edge: EDGE, end: 'target' }),
      to: { x: start.x + STRAIGHT_BELOW.right, y: start.y + STRAIGHT_BELOW.down },
    });
    await expect(canvas.anchors).toHaveCount(1);

    const { dx, dy } = await canvas
      .edge(EDGE)
      .locator('.react-flow__edge-path')
      .evaluate((path: SVGPathElement) => {
        const length = path.getTotalLength();
        const [before, tip] = [path.getPointAtLength(length - 1), path.getPointAtLength(length)];
        return { dx: tip.x - before.x, dy: tip.y - before.y };
      });
    expect(dy).toBeCloseTo(1, 1);
    expect(dx).toBeCloseTo(0, 1);
  });
});
