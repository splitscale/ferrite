import { expect, test } from '@playwright/test';
import { Canvas } from '@/support/canvas';

const PATH = 'flow-toolbar';

async function boxOf(locator: ReturnType<Canvas['node']>) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('element has no bounding box');
  return box;
}

test.describe('node toolbar', () => {
  test('is shown above the selected node', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const toolbar = canvas.root.locator('[data-slot="flow-node-toolbar"]');

    await expect(toolbar).toHaveCount(1);
    const toolbarBox = await boxOf(toolbar);
    const nodeBox = await boxOf(canvas.node('clean'));
    expect(toolbarBox.y + toolbarBox.height).toBeLessThanOrEqual(nodeBox.y + 1);
    await expect(toolbar.getByRole('button')).toHaveCount(3);
  });

  test('follows the selection from node to node', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const toolbar = canvas.root.locator('[data-slot="flow-node-toolbar"]');

    await canvas.node('raw').locator('[data-slot="flow-node-title"]').click();

    await expect(toolbar).toHaveCount(1);
    const toolbarBox = await boxOf(toolbar);
    const rawBox = await boxOf(canvas.node('raw'));
    expect(Math.abs(toolbarBox.x + toolbarBox.width / 2 - (rawBox.x + rawBox.width / 2))).toBeLessThan(rawBox.width);
  });

  test('hides when the pane is clicked', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const toolbar = canvas.root.locator('[data-slot="flow-node-toolbar"]');
    await expect(toolbar).toHaveCount(1);

    const { x, y } = await canvas.emptyPoint();
    await page.mouse.click(x, y);

    await expect(toolbar).toHaveCount(0);
  });

  test('clicking a toolbar button does not deselect the node', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.root.getByRole('button', { name: 'Rename' }).click();

    await expect(canvas.node('clean')).toHaveClass(/selected/);
  });
});

test.describe('canvas toolbar', () => {
  test('groups the tools and marks the active one', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const toolbar = canvas.root.locator('[data-slot="flow-toolbar"]');

    await expect(toolbar).toHaveAttribute('aria-label', 'Canvas tools');
    await expect(toolbar.locator('[data-slot="flow-toolbar-group"]')).toHaveCount(2);
    await expect(toolbar.getByRole('button', { name: 'Move' })).toHaveAttribute('aria-pressed', 'true');
    await expect(toolbar.getByRole('button', { name: 'Select' })).toHaveAttribute('aria-pressed', 'false');
  });

  test('switches the active tool on click', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const toolbar = canvas.root.locator('[data-slot="flow-toolbar"]');

    await toolbar.getByRole('button', { name: 'Select' }).click();

    await expect(toolbar.getByRole('button', { name: 'Select' })).toHaveAttribute('aria-pressed', 'true');
    await expect(toolbar.getByRole('button', { name: 'Move' })).toHaveAttribute('aria-pressed', 'false');
  });

  test('a disabled button does not respond', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await expect(canvas.root.locator('[data-slot="flow-toolbar"]').getByRole('button', { name: 'Redo' })).toBeDisabled();
  });
});
