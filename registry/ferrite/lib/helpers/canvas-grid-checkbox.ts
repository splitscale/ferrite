import { CHECKBOX_RADIUS, CHECKBOX_SIZE } from '@/registry/ferrite/lib/constants/canvas-grid';
import type { CheckboxDrawOptions } from '@/registry/ferrite/lib/types/canvas-grid-engine';

const MARK_LINE_WIDTH = 1.75;
const CHECK_START = [-3.5, 0.5] as const;
const CHECK_MIDDLE = [-1, 3] as const;
const CHECK_END = [3.5, -2.5] as const;
const DASH_HALF_WIDTH = 3.5;

function traceBox({ ctx, left, top }: { ctx: CanvasRenderingContext2D; left: number; top: number }): void {
  const right = left + CHECKBOX_SIZE;
  const bottom = top + CHECKBOX_SIZE;

  ctx.beginPath();
  ctx.moveTo(left + CHECKBOX_RADIUS, top);
  ctx.arcTo(right, top, right, bottom, CHECKBOX_RADIUS);
  ctx.arcTo(right, bottom, left, bottom, CHECKBOX_RADIUS);
  ctx.arcTo(left, bottom, left, top, CHECKBOX_RADIUS);
  ctx.arcTo(left, top, right, top, CHECKBOX_RADIUS);
  ctx.closePath();
}

function drawMark({ ctx, state, x, y }: Pick<CheckboxDrawOptions, 'ctx' | 'state' | 'x' | 'y'>): void {
  ctx.lineWidth = MARK_LINE_WIDTH;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();

  if (state === 'checked') {
    ctx.moveTo(x + CHECK_START[0], y + CHECK_START[1]);
    ctx.lineTo(x + CHECK_MIDDLE[0], y + CHECK_MIDDLE[1]);
    ctx.lineTo(x + CHECK_END[0], y + CHECK_END[1]);
  } else {
    ctx.moveTo(x - DASH_HALF_WIDTH, y);
    ctx.lineTo(x + DASH_HALF_WIDTH, y);
  }

  ctx.stroke();
}

export function drawCheckbox({ ctx, theme, x, y, state }: CheckboxDrawOptions): void {
  const left = x - CHECKBOX_SIZE / 2;
  const top = y - CHECKBOX_SIZE / 2;

  ctx.save();
  traceBox({ ctx, left, top });

  if (state === 'unchecked') {
    ctx.lineWidth = 1;
    ctx.strokeStyle = theme.borderStrong;
    ctx.stroke();
  } else {
    ctx.fillStyle = theme.intent.primary;
    ctx.fill();
    ctx.strokeStyle = theme.onIntent;
    drawMark({ ctx, state, x, y });
  }

  ctx.restore();
}
