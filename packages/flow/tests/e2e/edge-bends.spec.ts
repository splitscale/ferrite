import { expect, test, type Locator } from '@playwright/test';
import { Canvas, centerOf } from '@/support/canvas';

const PATH = 'flow-connections';
const EDGE = 'orders-filter';
const SAMPLE_STEP_PX = 2;
const MIN_RADIUS_PX = 12;
const STEEP_DROPS = [
  { right: 10, down: 60 },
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
        from: canvas.updater({ edge: EDGE, end: 'target' }),
        to: { x: start.x + right, y: start.y + down },
      });
      await expect(canvas.anchors).toHaveCount(1);

      const radius = await tightestRadius(canvas.edge(EDGE).locator('.react-flow__edge-path'));
      expect(radius).toBeGreaterThanOrEqual(MIN_RADIUS_PX);
    });
  }
});

test.describe('cursor', () => {
  test('line ends and the canvas use the default cursor', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await expect(canvas.updater({ edge: EDGE, end: 'source' })).toHaveCSS('cursor', 'default');
    const pane = await canvas.pane.evaluate((element) => getComputedStyle(element, '::before').cursor);
    expect(pane).toBe('default');
  });
});
