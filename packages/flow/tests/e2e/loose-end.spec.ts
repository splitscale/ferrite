import { expect, test } from '@playwright/test';
import { Canvas, centerOf, type EdgeEnd, type Point } from '@/support/canvas';

const PATH = 'flow-connections';
const EDGE = 'orders-filter';
const HIDDEN = 'rgba(0, 0, 0, 0)';
const DOT = '[data-slot="flow-loose-dot"]';
const HELD_LINE = '[data-slot="flow-connection-line"]';
const DOT_BEHIND_ARROW_PX = 13;
const LOOSE_ATTRIBUTE: Record<EdgeEnd, string> = { source: 'data-loose-start', target: 'data-loose-end' };
const LOOK: Record<EdgeEnd, string> = { source: 'dot', target: 'arrow' };
const ENDS: readonly EdgeEnd[] = ['source', 'target'];

async function parkEnd({ canvas, end }: { canvas: Canvas; end: EdgeEnd }): Promise<Point> {
  const drop = await canvas.emptyPoint();
  const to = { x: drop.x, y: drop.y - DOT_BEHIND_ARROW_PX };
  await canvas.dragLocator({ from: canvas.updater({ edge: EDGE, end }), to });
  await expect(canvas.anchors).toHaveCount(1);
  await canvas.page.mouse.move(0, 0);
  return centerOf(canvas.anchors.first());
}

function grabbedEnd({ canvas, point }: { canvas: Canvas; point: Point }) {
  return canvas.page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.getAttribute('class') ?? '', point);
}

test.describe('loose ends', () => {
  test('a connected edge shows nothing at its ends, even on hover', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const { x, y } = await canvas.edgeMidpoint(canvas.edge(EDGE));

    await page.mouse.move(x, y);

    await expect(canvas.edge(EDGE).locator(DOT)).toHaveCount(0);
    for (const end of ENDS) await expect(canvas.updater({ edge: EDGE, end })).toHaveCSS('stroke', HIDDEN);
  });

  for (const end of ENDS) {
    test(`a loose ${end} end shows one dot`, async ({ page }) => {
      const canvas = await Canvas.open({ page, path: PATH });

      await parkEnd({ canvas, end });

      await expect(canvas.edge(EDGE).locator(DOT)).toHaveCount(1);
      await expect(canvas.edge(EDGE).locator('[data-slot="flow-edge"]')).toHaveAttribute(LOOSE_ATTRIBUTE[end], LOOK[end]);
    });
  }

  test('a dot without an arrow is grabbed at the tip', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const tip = await parkEnd({ canvas, end: 'source' });

    expect(await grabbedEnd({ canvas, point: tip })).toContain('edgeupdater-source');
  });

  test('a dot behind an arrow is grabbed behind the tip', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const tip = await parkEnd({ canvas, end: 'target' });

    expect(await grabbedEnd({ canvas, point: { x: tip.x - DOT_BEHIND_ARROW_PX, y: tip.y } })).toContain('edgeupdater-target');
  });

  test('the held line already shows the dot', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.holdLocator({ from: canvas.updater({ edge: EDGE, end: 'target' }), to: await canvas.emptyPoint() });

    await expect(canvas.root.locator(HELD_LINE).locator(DOT)).toHaveCount(1);
    await canvas.release();
  });

  test('attaching a loose end removes its dot', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await parkEnd({ canvas, end: 'target' });

    await canvas.dragLocator({
      from: canvas.updater({ edge: EDGE, end: 'target' }),
      to: canvas.handle({ node: 'export', type: 'target' }),
    });

    await expect(canvas.anchors).toHaveCount(0);
    await expect(canvas.edge(EDGE).locator(DOT)).toHaveCount(0);
  });
});
