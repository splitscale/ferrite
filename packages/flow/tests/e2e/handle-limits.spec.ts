import { expect, test, type Locator } from '@playwright/test';
import { Canvas } from '@/support/canvas';

const PATH = 'flow-handle';
const LIMIT_CANVAS = 1;
const DASH_PRECISION = 5;

async function meterFraction(handle: Locator): Promise<number> {
  const dash = await handle.locator('[data-slot="flow-handle-meter"] > :first-child').evaluate((shape) => (shape as SVGElement).style.strokeDasharray);
  return Number.parseFloat(dash.split(/[ ,]+/)[0] ?? '');
}

async function open(page: Parameters<typeof Canvas.open>[0]['page']) {
  return Canvas.open({ page, path: PATH, index: LIMIT_CANVAS });
}

test.describe('handle limits', () => {
  test('a handle at its maximum is marked full and single', async ({ page }) => {
    const canvas = await open(page);
    const one = canvas.handle({ node: 'limit', type: 'target', id: 'one' });

    await expect(one).toHaveAttribute('data-full', '');
    await expect(one).toHaveAttribute('data-single', '');
    await expect(canvas.handle({ node: 'limit', type: 'target', id: 'three' })).not.toHaveAttribute('data-full', '');
  });

  test('the meter fills in proportion to the connections', async ({ page }) => {
    const canvas = await open(page);

    expect(await meterFraction(canvas.handle({ node: 'limit', type: 'target', id: 'one' }))).toBeCloseTo(1, DASH_PRECISION);
    expect(await meterFraction(canvas.handle({ node: 'limit', type: 'target', id: 'three' }))).toBeCloseTo(2 / 3, DASH_PRECISION);
  });

  test('a free handle accepts a connection and its meter fills', async ({ page }) => {
    const canvas = await open(page);
    const three = canvas.handle({ node: 'limit', type: 'target', id: 'three' });
    await expect(canvas.edges).toHaveCount(3);

    await canvas.dragLocator({ from: canvas.handle({ node: 'a', type: 'source' }), to: three });

    await expect(canvas.edges).toHaveCount(4);
    await expect(canvas.edgeBetween({ from: 'a', to: 'limit' })).toHaveCount(2);
    await expect(three).toHaveAttribute('data-full', '');
    expect(await meterFraction(three)).toBeCloseTo(1, DASH_PRECISION);
  });

  test('the full handle is incompatible while a connection is held', async ({ page }) => {
    const canvas = await open(page);
    const one = canvas.handle({ node: 'limit', type: 'target', id: 'one' });
    const three = canvas.handle({ node: 'limit', type: 'target', id: 'three' });

    await canvas.holdLocator({ from: canvas.handle({ node: 'a', type: 'source' }), to: await canvas.emptyPoint() });

    await expect(one).toHaveAttribute('data-connect', 'incompatible');
    await expect(three).toHaveAttribute('data-connect', 'candidate');
    await canvas.release();
    await expect(one).toHaveAttribute('data-connect', 'idle');
  });

  test('releasing on the full handle does not add a connection to it', async ({ page }) => {
    const canvas = await open(page);
    const one = canvas.handle({ node: 'limit', type: 'target', id: 'one' });

    await canvas.dragLocator({ from: canvas.handle({ node: 'b', type: 'source' }), to: one });

    await expect(canvas.edgeBetween({ from: 'b', to: 'limit' })).toHaveCount(1);
    expect(await meterFraction(one)).toBeCloseTo(1, DASH_PRECISION);
  });

  test('a source handle is incompatible with another source handle', async ({ page }) => {
    const canvas = await open(page);
    const other = canvas.handle({ node: 'b', type: 'source' });

    await canvas.holdLocator({ from: canvas.handle({ node: 'a', type: 'source' }), to: await canvas.emptyPoint() });

    await expect(other).toHaveAttribute('data-connect', 'incompatible');
    await canvas.release();
  });

  test('the handle under the pointer reports over', async ({ page }) => {
    const canvas = await open(page);
    const three = canvas.handle({ node: 'limit', type: 'target', id: 'three' });

    await canvas.holdLocator({ from: canvas.handle({ node: 'a', type: 'source' }), to: three });

    await expect(three).toHaveAttribute('data-connect', 'over');
    await canvas.release();
  });

  test('deleting a connection frees the handle', async ({ page }) => {
    const canvas = await open(page);
    const one = canvas.handle({ node: 'limit', type: 'target', id: 'one' });

    await canvas.clickEdge(canvas.edge('a-one'));
    await page.keyboard.press('Backspace');

    await expect(one).not.toHaveAttribute('data-full', '');
    expect(await meterFraction(one)).toBeCloseTo(0, DASH_PRECISION);
  });
});
