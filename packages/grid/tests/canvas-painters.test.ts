import { describe, expect, it, vi } from 'vitest';
import { paintBadge, paintText } from '@/lib/canvas-painters';
import { clearTextCaches, getTextCacheSize } from '@/lib/helpers/canvas-grid-text';
import type { CanvasGridPaintContext, CanvasGridTheme } from '@/lib/types/canvas-grid';

const intents = { primary: '#1', success: '#2', warning: '#3', danger: '#4', muted: '#5' };
const theme: CanvasGridTheme = {
  surface: '#a', surfaceRaised: '#b', surfaceHover: '#c', surfaceSelected: '#d', border: '#e', borderStrong: '#f',
  text: '#txt', textMuted: '#mut', focusRing: '#g', onIntent: '#h',
  intent: intents, intentText: intents, intentSubtle: intents, fontSans: 'sans', fontMono: 'mono',
};

function makeContext() {
  const ctx = {
    fillStyle: '',
    measureText: (text: string) => ({ width: text.length * 6 }),
    fillText: vi.fn(),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    arcTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    arc: vi.fn(),
  };
  const context: CanvasGridPaintContext<null> = {
    ctx: ctx as unknown as CanvasRenderingContext2D,
    row: null, rowId: 0, rect: { x: 0, y: 0, width: 100, height: 28 }, theme, isHovered: false, isSelected: false,
  };

  return { ctx, context };
}

describe('canvas painters', () => {
  it('paintText truncates with an ellipsis when too wide', () => {
    const { ctx, context } = makeContext();

    paintText(context, { text: 'a very long text value here' });

    expect(ctx.fillText.mock.calls[0]?.[0]).toMatch(/…$/);
  });

  it('paintText right-aligns at the cell edge', () => {
    const { ctx, context } = makeContext();

    paintText(context, { text: 'hi', align: 'right' });

    expect(ctx.fillText.mock.calls[0]?.[1]).toBe(92);
  });

  it('paintText colors from the theme only', () => {
    const { ctx, context } = makeContext();

    paintText(context, { text: 'hi', muted: true });

    expect(ctx.fillStyle).toBe('#mut');
  });

  it('paintBadge draws a leading dot so status is not color alone', () => {
    const { ctx, context } = makeContext();

    paintBadge(context, { label: 'OK', intent: 'success' });

    expect(ctx.arc).toHaveBeenCalledTimes(1);
  });

  it('bounds the text measurement cache', () => {
    clearTextCaches();
    const { context } = makeContext();

    for (let index = 0; index < 20_000; index++) paintText(context, { text: `t${index}` });

    expect(getTextCacheSize()).toBeLessThanOrEqual(16_000);
  });
});
