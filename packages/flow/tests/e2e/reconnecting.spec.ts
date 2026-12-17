import { expect, test } from '@playwright/test';
import { Canvas } from '@/support/canvas';

const PATH = 'flow-connections';
const ORIGINAL = 'orders-filter';
const GHOST = `ghost-${ORIGINAL}`;
const TO_ANCHOR = /^Edge from orders to flow-anchor-/;
const FROM_ANCHOR = /^Edge from flow-anchor-.* to filter$/;

async function parkTarget(canvas: Canvas) {
  await canvas.dragLocator({
    from: await canvas.edgeEnd({ edge: ORIGINAL, end: 'target' }),
    to: await canvas.emptyPoint(),
  });
  await expect(canvas.anchors).toHaveCount(1);
}

test.describe('reconnecting', () => {
  test('moves an edge end to another handle and keeps the edge id', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.dragLocator({
      from: await canvas.edgeEnd({ edge: ORIGINAL, end: 'target' }),
      to: canvas.handle({ node: 'export', type: 'target' }),
    });

    await expect(canvas.edge(ORIGINAL)).toHaveAttribute('aria-label', 'Edge from orders to export');
    await expect(canvas.edges).toHaveCount(1);
    await expect(canvas.ghosts).toHaveCount(0);
    await expect(canvas.anchors).toHaveCount(0);
  });

  test('dropping a reconnect back on its own handle changes nothing', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.dragLocator({
      from: await canvas.edgeEnd({ edge: ORIGINAL, end: 'target' }),
      to: canvas.handle({ node: 'filter', type: 'target' }),
    });

    await expect(canvas.edge(ORIGINAL)).toHaveAttribute('aria-label', 'Edge from orders to filter');
    await expect(canvas.edges).toHaveCount(1);
    await expect(canvas.anchors).toHaveCount(0);
  });

  test('pressing a connected input handle moves its connection to another handle', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.dragLocator({
      from: canvas.handle({ node: 'filter', type: 'target' }),
      to: canvas.handle({ node: 'export', type: 'target' }),
    });

    await expect(canvas.edge(ORIGINAL)).toHaveAttribute('aria-label', 'Edge from orders to export');
    await expect(canvas.edges).toHaveCount(1);
    await expect(canvas.ghosts).toHaveCount(0);
  });
});

test.describe('parking a reconnected edge', () => {
  test('releasing a target end on the pane parks it and keeps the edge id', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await parkTarget(canvas);

    await expect(canvas.edge(ORIGINAL)).toHaveAttribute('aria-label', TO_ANCHOR);
    await expect(canvas.edges).toHaveCount(1);
    await expect(canvas.ghosts).toHaveCount(0);
  });

  test('releasing a source end on the pane parks the source side', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.dragLocator({
      from: await canvas.edgeEnd({ edge: ORIGINAL, end: 'source' }),
      to: await canvas.emptyPoint(),
    });

    await expect(canvas.anchors).toHaveCount(1);
    await expect(canvas.edge(ORIGINAL)).toHaveAttribute('aria-label', FROM_ANCHOR);
    await expect(canvas.edges).toHaveCount(1);
  });

  test('releasing on an incompatible handle parks the end', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    const incompatible = canvas.handle({ node: 'filter', type: 'source' });

    await canvas.holdLocator({ from: await canvas.edgeEnd({ edge: ORIGINAL, end: 'target' }), to: incompatible });
    await expect(incompatible).toHaveAttribute('data-connect', 'incompatible');
    await canvas.release();

    await expect(canvas.anchors).toHaveCount(1);
    await expect(canvas.edge(ORIGINAL)).toHaveAttribute('aria-label', TO_ANCHOR);
    await expect(canvas.edges).toHaveCount(1);
  });

  test('picks a parked end up again and attaches it to a handle', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await parkTarget(canvas);

    await canvas.dragLocator({
      from: await canvas.edgeEnd({ edge: ORIGINAL, end: 'target' }),
      to: canvas.handle({ node: 'export', type: 'target' }),
    });

    await expect(canvas.edge(ORIGINAL)).toHaveAttribute('aria-label', 'Edge from orders to export');
    await expect(canvas.anchors).toHaveCount(0);
    await expect(canvas.edges).toHaveCount(1);
    await expect(canvas.ghosts).toHaveCount(0);
  });

  test('a parked end released on the pane again stays parked with one anchor', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await parkTarget(canvas);

    await canvas.dragLocator({
      from: await canvas.edgeEnd({ edge: ORIGINAL, end: 'target' }),
      to: await canvas.emptyPoint(),
    });

    await expect(canvas.anchors).toHaveCount(1);
    await expect(canvas.edge(ORIGINAL)).toHaveAttribute('aria-label', TO_ANCHOR);
    await expect(canvas.edges).toHaveCount(1);
  });

  test('a new parked connection can be attached later', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await canvas.dragLocator({
      from: canvas.handle({ node: 'filter', type: 'source' }),
      to: await canvas.emptyPoint(),
    });
    const parked = canvas.root.locator('.react-flow__edge[data-id^="parked-"]');
    await expect(parked).toHaveCount(1);

    await canvas.dragLocator({
      from: parked.locator('.react-flow__edgeupdater-target'),
      to: canvas.handle({ node: 'export', type: 'target' }),
    });

    await expect(canvas.edgeBetween({ from: 'filter', to: 'export' })).toHaveCount(1);
    await expect(canvas.anchors).toHaveCount(0);
    await expect(canvas.edges).toHaveCount(2);
  });
});

test.describe('ghost edge', () => {
  test('shows only while an edge end is held', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await expect(canvas.ghosts).toHaveCount(0);

    await canvas.holdLocator({
      from: await canvas.edgeEnd({ edge: ORIGINAL, end: 'target' }),
      to: canvas.handle({ node: 'export', type: 'target' }),
    });
    await expect(canvas.edge(GHOST)).toHaveCount(1);
    await expect(canvas.edge(ORIGINAL)).toHaveAttribute('aria-label', 'Edge from orders to filter');
    await canvas.release();

    await expect(canvas.ghosts).toHaveCount(0);
    await expect(canvas.edges).toHaveCount(1);
  });

  test('shows while a connected input handle is held and keeps the original connected', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.holdLocator({
      from: canvas.handle({ node: 'filter', type: 'target' }),
      to: await canvas.emptyPoint(),
    });
    await expect(canvas.edge(GHOST)).toHaveCount(1);
    await expect(canvas.edge(ORIGINAL)).toHaveCount(1);
    await expect(canvas.edges).toHaveCount(1);
    await canvas.release();

    await expect(canvas.ghosts).toHaveCount(0);
    await expect(canvas.edges).toHaveCount(1);
    await expect(canvas.anchors).toHaveCount(1);
  });

  test('leaves exactly one edge and no ghost after a release on the pane', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.dragLocator({
      from: canvas.handle({ node: 'filter', type: 'target' }),
      to: await canvas.emptyPoint(),
    });

    await expect(canvas.ghosts).toHaveCount(0);
    await expect(canvas.edges).toHaveCount(1);
  });

  test('does not show for an edge that is already parked', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });
    await parkTarget(canvas);

    await canvas.holdLocator({
      from: await canvas.edgeEnd({ edge: ORIGINAL, end: 'target' }),
      to: canvas.handle({ node: 'export', type: 'target' }),
    });

    await expect(canvas.ghosts).toHaveCount(0);
    await expect(canvas.edges).toHaveCount(1);
    await canvas.release();
    await expect(canvas.ghosts).toHaveCount(0);
  });

  test('ignores the pointer', async ({ page }) => {
    const canvas = await Canvas.open({ page, path: PATH });

    await canvas.holdLocator({
      from: await canvas.edgeEnd({ edge: ORIGINAL, end: 'target' }),
      to: await canvas.emptyPoint(),
    });

    await expect(canvas.edge(GHOST)).toHaveCSS('pointer-events', 'none');
    await canvas.release();
  });
});
