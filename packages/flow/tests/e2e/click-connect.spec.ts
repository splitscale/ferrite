import { expect, test } from '@playwright/test';
import { Canvas } from '@/support/canvas';

const PATH = 'flow-connections';

test.describe('click to connect', () => {
  test('clicking a source and then a target handle creates an edge', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.handle({ node: 'filter', type: 'source' }).click();
    await canvas.handle({ node: 'export', type: 'target' }).click();

    await expect(canvas.edgeBetween({ from: 'filter', to: 'export' })).toHaveCount(1);
    await expect(canvas.edges).toHaveCount(2);
  });

  test('a pending click connection marks its start handle', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const start = canvas.handle({ node: 'filter', type: 'source' });
    await expect(start).not.toHaveClass(/clickconnecting/);

    await start.click();

    await expect(start).toHaveClass(/clickconnecting/);
  });

  test.fixme('a pending click connection marks compatible handles as candidates (bug: data-connect stays idle)', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.handle({ node: 'filter', type: 'source' }).click();

    await expect(canvas.handle({ node: 'export', type: 'target' })).toHaveAttribute('data-connect', 'candidate');
    await expect(canvas.handle({ node: 'orders', type: 'source' })).toHaveAttribute('data-connect', 'incompatible');
  });

  test('a pane click cancels the pending connection', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const start = canvas.handle({ node: 'filter', type: 'source' });
    await start.click();
    await expect(start).toHaveClass(/clickconnecting/);

    await canvas.pane.click({ position: { x: 10, y: 10 } });

    await expect(start).not.toHaveClass(/clickconnecting/);
    await canvas.handle({ node: 'export', type: 'target' }).click();
    await expect(canvas.edges).toHaveCount(1);
  });

  test('clicking a handle that refuses the connection creates nothing', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.handle({ node: 'filter', type: 'source' }).click();
    await canvas.handle({ node: 'orders', type: 'source' }).click();

    await expect(canvas.edges).toHaveCount(1);
    await expect(canvas.edgeBetween({ from: 'filter', to: 'orders' })).toHaveCount(0);
  });
});
