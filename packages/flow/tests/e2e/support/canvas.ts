import { expect, type Locator, type Page } from '@playwright/test';

const DRAG_STEPS = 12;
const SETTLE_JITTER_PX = 1;
const NODE_READY_SELECTOR = '.react-flow__node';
const ANCHOR_SELECTOR = '[data-slot="flow-anchor"]';
const GHOST_PREFIX = 'ghost-';
const PANE_EDGE_INSET = 12;

export type Point = { x: number; y: number };
export type EdgeEnd = 'source' | 'target';
export type HandleQuery = { type: EdgeEnd; id?: string };

export async function centerOf(locator: Locator): Promise<Point> {
  const box = await locator.boundingBox();
  if (!box) throw new Error('element has no bounding box');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

export function edgeLabel({ from, to }: { from: string; to: string }) {
  return `Edge from ${from} to ${to}`;
}

export class Canvas {
  readonly root: Locator;

  constructor(
    readonly page: Page,
    index = 0,
  ) {
    this.root = page.locator('[data-slot="flow-canvas"]').nth(index);
  }

  static async open({ page, path, index = 0 }: { page: Page; path: string; index?: number }) {
    await page.goto(`/docs/react-flow/${path}/`, { waitUntil: 'domcontentloaded' });
    const canvas = new Canvas(page, index);
    await canvas.root.scrollIntoViewIfNeeded();
    await expect(canvas.root.locator(NODE_READY_SELECTOR).first()).toBeVisible();
    await canvas.settled();
    return canvas;
  }

  async settled() {
    await expect(this.root.locator('.react-flow__node:not([style*="visibility: visible"])')).toHaveCount(0);
  }

  get edges() {
    return this.root.locator(`.react-flow__edge:not([data-id^="${GHOST_PREFIX}"])`);
  }

  get ghosts() {
    return this.root.locator(`.react-flow__edge[data-id^="${GHOST_PREFIX}"]`);
  }

  get anchors() {
    return this.root.locator(ANCHOR_SELECTOR);
  }

  get pane() {
    return this.root.locator('.react-flow__pane');
  }

  node(id: string) {
    return this.root.locator(`.react-flow__node[data-id="${id}"]`);
  }

  handle({ node, type, id }: HandleQuery & { node: string }) {
    const byId = id ? `[data-handleid="${id}"]` : '';
    return this.node(node).locator(`.react-flow__handle.${type}${byId}`);
  }

  edge(id: string) {
    return this.root.locator(`.react-flow__edge[data-id="${id}"]`);
  }

  edgeBetween({ from, to }: { from: string; to: string }) {
    return this.root.locator(
      `.react-flow__edge[aria-label="${edgeLabel({ from, to })}"]:not([data-id^="${GHOST_PREFIX}"])`,
    );
  }

  grip({ edge, end }: { edge: string; end: EdgeEnd }) {
    return this.edge(edge).locator(`[data-slot="flow-edge-grip"][data-end="${end}"]`);
  }

  async edgeEnd({ edge, end }: { edge: string; end: EdgeEnd }) {
    const grip = this.grip({ edge, end });
    if ((await grip.count()) === 0) await this.clickEdge(this.edge(edge));
    await expect(grip).toHaveCount(1);
    return grip;
  }

  async emptyPoint(side: 'bottom' | 'right' = 'bottom'): Promise<Point> {
    const box = await this.pane.boundingBox();
    if (!box) throw new Error('pane has no bounding box');
    if (side === 'right') return { x: box.x + box.width - PANE_EDGE_INSET, y: box.y + box.height / 2 };
    return { x: box.x + box.width / 2, y: box.y + box.height - PANE_EDGE_INSET };
  }

  async hold({ from, to }: { from: Point; to: Point }) {
    const { mouse } = this.page;
    await mouse.move(from.x, from.y);
    await mouse.down();
    await mouse.move(to.x, to.y, { steps: DRAG_STEPS });
    await mouse.move(to.x + SETTLE_JITTER_PX, to.y + SETTLE_JITTER_PX);
    await mouse.move(to.x, to.y);
  }

  async release() {
    await this.page.mouse.up();
  }

  async drag({ from, to }: { from: Point; to: Point }) {
    await this.hold({ from, to });
    await this.release();
  }

  async dragLocator({ from, to }: { from: Locator; to: Locator | Point }) {
    const target = 'x' in to ? to : await centerOf(to);
    await this.drag({ from: await centerOf(from), to: target });
  }

  async holdLocator({ from, to }: { from: Locator; to: Locator | Point }) {
    const target = 'x' in to ? to : await centerOf(to);
    await this.hold({ from: await centerOf(from), to: target });
  }

  async edgeMidpoint(edge: Locator): Promise<Point> {
    return edge.locator('path[stroke-opacity="0"]').first().evaluate((path: SVGPathElement) => {
      const mid = path.getPointAtLength(path.getTotalLength() / 2);
      const matrix = path.getScreenCTM();
      if (!matrix) throw new Error('edge is not rendered');
      const point = new DOMPoint(mid.x, mid.y).matrixTransform(matrix);
      return { x: point.x, y: point.y };
    });
  }

  async edgeTip({ edge, end }: { edge: string; end: EdgeEnd }): Promise<Point> {
    return this.edge(edge)
      .locator('.react-flow__edge-path')
      .evaluate((path: SVGPathElement, atEnd) => {
        const tip = path.getPointAtLength(atEnd ? path.getTotalLength() : 0);
        const matrix = path.getScreenCTM();
        if (!matrix) throw new Error('edge is not rendered');
        const point = new DOMPoint(tip.x, tip.y).matrixTransform(matrix);
        return { x: point.x, y: point.y };
      }, end === 'target');
  }

  async clickEdge(edge: Locator) {
    const { x, y } = await this.edgeMidpoint(edge);
    await this.page.mouse.click(x, y);
  }

  async labels(): Promise<string[]> {
    return this.edges.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('aria-label') ?? '').sort());
  }
}
