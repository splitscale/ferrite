import { expect, test } from '@playwright/test';
import { Canvas } from '@/support/canvas';

const CONNECTIONS = 'flow-connections';
const LIMIT = 'flow-handle';
const ANCHOR_LABEL = /^Edge from filter to flow-anchor-/;

test.describe('connecting', () => {
  test('drags from a source handle to a target handle and creates an edge', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: CONNECTIONS });
    await expect(canvas.edges).toHaveCount(1);

    await canvas.dragLocator({
      from: canvas.handle({ node: 'filter', type: 'source' }),
      to: canvas.handle({ node: 'export', type: 'target' }),
    });

    await expect(canvas.edgeBetween({ from: 'filter', to: 'export' })).toHaveCount(1);
    await expect(canvas.edges).toHaveCount(2);
    await expect(canvas.anchors).toHaveCount(0);
  });

  test('connects in the reverse direction from a target handle', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: CONNECTIONS });

    await canvas.dragLocator({
      from: canvas.handle({ node: 'export', type: 'target' }),
      to: canvas.handle({ node: 'filter', type: 'source' }),
    });

    await expect(canvas.edgeBetween({ from: 'filter', to: 'export' })).toHaveCount(1);
  });

  test('marks the target handle as a candidate while a connection is held', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: CONNECTIONS });
    const exportTarget = canvas.handle({ node: 'export', type: 'target' });
    await expect(exportTarget).toHaveAttribute('data-connect', 'idle');

    await canvas.holdLocator({ from: canvas.handle({ node: 'filter', type: 'source' }), to: await canvas.emptyPoint() });
    await expect(exportTarget).toHaveAttribute('data-connect', 'candidate');
    await canvas.release();
    await expect(exportTarget).toHaveAttribute('data-connect', 'idle');
  });

  test('refuses a self-connection', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: CONNECTIONS });
    const ownTarget = canvas.handle({ node: 'filter', type: 'target' });

    await canvas.holdLocator({ from: canvas.handle({ node: 'filter', type: 'source' }), to: ownTarget });
    await expect(ownTarget).toHaveAttribute('data-connect', 'incompatible');
    await canvas.release();

    await expect(canvas.edgeBetween({ from: 'filter', to: 'filter' })).toHaveCount(0);
  });

  test('refuses a handle of the same type in strict mode', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: LIMIT, index: 1 });
    const otherSource = canvas.handle({ node: 'b', type: 'source' });

    await canvas.holdLocator({ from: canvas.handle({ node: 'a', type: 'source' }), to: otherSource });
    await expect(otherSource).toHaveAttribute('data-connect', 'incompatible');
    await canvas.release();

    await expect(canvas.edgeBetween({ from: 'a', to: 'b' })).toHaveCount(0);
    await expect(canvas.edgeBetween({ from: 'b', to: 'a' })).toHaveCount(0);
  });

  test.fixme('releasing a connection on its own start handle creates nothing (bug: parks a zero-length edge)', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: CONNECTIONS });
    const handle = canvas.handle({ node: 'filter', type: 'source' });

    await canvas.dragLocator({ from: handle, to: handle });

    await expect(canvas.edges).toHaveCount(1);
  });
});

test.describe('parking a new connection', () => {
  test('releasing on the empty pane parks the edge on an anchor', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: CONNECTIONS });

    await canvas.dragLocator({ from: canvas.handle({ node: 'filter', type: 'source' }), to: await canvas.emptyPoint() });

    await expect(canvas.edges).toHaveCount(2);
    await expect(canvas.anchors).toHaveCount(1);
    expect((await canvas.labels()).filter((label) => ANCHOR_LABEL.test(label))).toHaveLength(1);
  });
});
