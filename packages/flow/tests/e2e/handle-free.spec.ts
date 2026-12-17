import { expect, test } from '@playwright/test';
import { Canvas, centerOf } from '@/support/canvas';

const PATH = 'flow-edge';
const LINEAGE_CANVAS = 4;
const SOURCE = 'raw/orders';
const TARGET = 'clean orders';
const OTHER = 'clean customers';
const EDGE = `${SOURCE}-${TARGET}`;
const DRAG_DISTANCE = 40;
const BODY_QUARTER = 0.25;
const BODY_THREE_QUARTERS = 0.75;
const RECT_TOLERANCE_PX = 2;
const ZONE_SELECTOR = '[data-slot="flow-node-handle"].target';
const TO_ANCHOR = /^Edge from raw\/orders to flow-anchor-/;

async function bodyPoint({ canvas, id, fraction }: { canvas: Canvas; id: string; fraction: number }) {
  const box = await canvas.node(id).boundingBox();
  if (!box) throw new Error('node has no bounding box');
  return { x: box.x + box.width * fraction, y: box.y + box.height * fraction };
}

async function open(page: Parameters<typeof Canvas.open>[0]['page']) {
  return Canvas.open({ page, path: PATH, index: LINEAGE_CANVAS });
}

test.describe('handle-free nodes', () => {
  test('renders the floating edges between the nodes', async ({ page }) => {
    const canvas = await open(page);

    await expect(canvas.edgeBetween({ from: SOURCE, to: TARGET })).toHaveCount(1);
    await expect(canvas.edgeBetween({ from: 'join orders', to: 'orders/enriched' })).toHaveCount(1);
    await expect(canvas.edges).toHaveCount(9);
  });

  test('parks an edge end on the pane', async ({ page }) => {
    const canvas = await open(page);

    await canvas.dragLocator({
      from: await canvas.edgeEnd({ edge: EDGE, end: 'target' }),
      to: await canvas.emptyPoint('right'),
    });

    await expect(canvas.anchors).toHaveCount(1);
    await expect(canvas.edge(EDGE)).toHaveAttribute('aria-label', TO_ANCHOR);
    await expect(canvas.edges).toHaveCount(9);
  });

  test('attaches a parked end by dropping it on the node body', async ({ page }) => {
    const canvas = await open(page);
    await canvas.dragLocator({
      from: await canvas.edgeEnd({ edge: EDGE, end: 'target' }),
      to: await canvas.emptyPoint('right'),
    });
    await expect(canvas.anchors).toHaveCount(1);

    await canvas.dragLocator({
      from: await canvas.edgeEnd({ edge: EDGE, end: 'target' }),
      to: await bodyPoint({ canvas, id: OTHER, fraction: BODY_QUARTER }),
    });

    await expect(canvas.edge(EDGE)).toHaveAttribute('aria-label', `Edge from ${SOURCE} to ${OTHER}`);
    await expect(canvas.anchors).toHaveCount(0);
    await expect(canvas.ghosts).toHaveCount(0);
    await expect(canvas.edges).toHaveCount(9);
  });

  test('reconnects an end directly onto another node body', async ({ page }) => {
    const canvas = await open(page);

    await canvas.dragLocator({
      from: await canvas.edgeEnd({ edge: EDGE, end: 'target' }),
      to: await bodyPoint({ canvas, id: OTHER, fraction: BODY_QUARTER }),
    });

    await expect(canvas.edge(EDGE)).toHaveAttribute('aria-label', `Edge from ${SOURCE} to ${OTHER}`);
    await expect(canvas.anchors).toHaveCount(0);
  });

  test('marks the node bodies as drop targets only while connecting', async ({ page }) => {
    const canvas = await open(page);
    const body = canvas.node(OTHER).locator('[data-slot="flow-node-handle"].target');
    await expect(body).not.toHaveAttribute('data-connecting', '');

    await canvas.holdLocator({
      from: await canvas.edgeEnd({ edge: EDGE, end: 'target' }),
      to: await canvas.emptyPoint('right'),
    });
    await expect(body).toHaveAttribute('data-connecting', '');
    await canvas.release();

    await expect(body).not.toHaveAttribute('data-connecting', '');
  });

  test('nodes still drag and their edges follow', async ({ page }) => {
    const canvas = await open(page);
    const node = canvas.node(TARGET);
    const before = await centerOf(node);
    const pathBefore = await canvas.edge(EDGE).locator('path').nth(1).getAttribute('d');

    await canvas.drag({ from: before, to: { x: before.x + DRAG_DISTANCE, y: before.y } });

    const after = await centerOf(node);
    expect(after.x - before.x).toBeGreaterThan(DRAG_DISTANCE / 2);
    await expect.poll(() => canvas.edge(EDGE).locator('path').nth(1).getAttribute('d')).not.toBe(pathBefore);
  });

  test('has no visible handles on the node', async ({ page }) => {
    const canvas = await open(page);

    await expect(canvas.node(SOURCE).locator('[data-slot="flow-node-handle"]')).toHaveCount(2);
    await expect(canvas.node(SOURCE).locator('[data-slot="flow-handle"]')).toHaveCount(0);
  });

  test('the drop zone covers the whole node body', async ({ page }) => {
    const canvas = await open(page);
    await canvas.holdLocator({
      from: await canvas.edgeEnd({ edge: EDGE, end: 'target' }),
      to: await canvas.emptyPoint('right'),
    });
    const offset = await canvas.node(OTHER).evaluate((node, selector) => {
      const zone = node.querySelector(selector)?.getBoundingClientRect();
      const box = node.getBoundingClientRect();
      return { x: Math.abs((zone?.x ?? Number.NaN) - box.x), y: Math.abs((zone?.y ?? Number.NaN) - box.y) };
    }, ZONE_SELECTOR);
    await canvas.release();

    expect(offset.x).toBeLessThanOrEqual(RECT_TOLERANCE_PX);
    expect(offset.y).toBeLessThanOrEqual(RECT_TOLERANCE_PX);
  });

  test('dropping on the far side of a node body attaches', async ({ page }) => {
    const canvas = await open(page);

    await canvas.dragLocator({
      from: await canvas.edgeEnd({ edge: EDGE, end: 'target' }),
      to: await bodyPoint({ canvas, id: OTHER, fraction: BODY_THREE_QUARTERS }),
    });

    await expect(canvas.edge(EDGE)).toHaveAttribute('aria-label', `Edge from ${SOURCE} to ${OTHER}`);
  });
});
