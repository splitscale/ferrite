import { expect, test, type Locator } from '@playwright/test';
import { Canvas, type EdgeEnd } from '@/support/canvas';

const PATH = 'flow-connections';
const EDGE = 'orders-filter';
const HIDDEN = 'rgba(0, 0, 0, 0)';
const ENDS: readonly EdgeEnd[] = ['source', 'target'];
const OPPOSITE: Record<EdgeEnd, EdgeEnd> = { source: 'target', target: 'source' };

async function expectRing({ ring, visible }: { ring: Locator; visible: boolean }) {
  const assertion = visible ? expect(ring).not : expect(ring);
  await assertion.toHaveCSS('stroke', HIDDEN);
}

async function parkEnd({ canvas, end }: { canvas: Canvas; end: EdgeEnd }) {
  await canvas.dragLocator({ from: canvas.updater({ edge: EDGE, end }), to: await canvas.emptyPoint() });
  await expect(canvas.anchors).toHaveCount(1);
  await canvas.page.mouse.move(0, 0);
}

test.describe('grab rings', () => {
  test('connected ends show rings only while the edge is hovered', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    for (const end of ENDS) await expectRing({ ring: canvas.updater({ edge: EDGE, end }), visible: false });

    const { x, y } = await canvas.edgeMidpoint(canvas.edge(EDGE));
    await page.mouse.move(x, y);

    for (const end of ENDS) await expectRing({ ring: canvas.updater({ edge: EDGE, end }), visible: true });
  });

  for (const end of ENDS) {
    test(`a loose ${end} end shows its ring without hovering`, async ({ page }) => {
      const canvas = await Canvas.open({ page, path: PATH });

      await parkEnd({ canvas, end });

      await expectRing({ ring: canvas.updater({ edge: EDGE, end }), visible: true });
      await expectRing({ ring: canvas.updater({ edge: EDGE, end: OPPOSITE[end] }), visible: false });
    });
  }

  test('attaching a loose end hides its ring again', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await parkEnd({ canvas, end: 'target' });

    await canvas.dragLocator({
      from: canvas.updater({ edge: EDGE, end: 'target' }),
      to: canvas.handle({ node: 'export', type: 'target' }),
    });
    await expect(canvas.anchors).toHaveCount(0);
    await page.mouse.move(0, 0);

    await expectRing({ ring: canvas.updater({ edge: EDGE, end: 'target' }), visible: false });
  });
});
