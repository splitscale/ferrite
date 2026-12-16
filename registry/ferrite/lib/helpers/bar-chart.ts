import { BAR_CORNER_RADIUS, MIN_BAR_HEIGHT, MIN_BAR_WIDTH } from '@/registry/ferrite/lib/constants/bar-chart';
import type {
  BarChartDrawOptions,
  BarGeometry,
  BarLayoutOptions,
} from '@/registry/ferrite/lib/types/bar-chart';

function clamp(value: number, { low, high }: { low: number; high: number }): number {
  return Math.min(high, Math.max(low, value));
}

function computeBarWidth({
  count,
  width,
  barGap,
}: {
  count: number;
  width: number;
  barGap: number;
}): number {
  const gaps = barGap * (count - 1);
  return Math.max(MIN_BAR_WIDTH, (width - gaps) / count);
}

function computeBarHeight({
  value,
  min,
  max,
  height,
}: {
  value: number;
  min: number;
  max: number;
  height: number;
}): number {
  const range = max - min;

  if (range <= 0) return MIN_BAR_HEIGHT;

  const ratio = (clamp(value, { low: min, high: max }) - min) / range;

  return Math.max(MIN_BAR_HEIGHT, ratio * height);
}

export function computeBars({
  values,
  min,
  max,
  width,
  height,
  barGap,
}: BarLayoutOptions): BarGeometry[] {
  if (values.length === 0) return [];

  const barWidth = computeBarWidth({ count: values.length, width, barGap });

  return values.map((value, index) => {
    const barHeight = computeBarHeight({ value, min, max, height });

    return {
      x: index * (barWidth + barGap),
      y: height - barHeight,
      width: barWidth,
      height: barHeight,
    };
  });
}

export function summarizeValues(values: readonly number[]): string {
  if (values.length === 0) return 'no data';

  const latest = values[values.length - 1];

  return `latest ${latest}, min ${Math.min(...values)}, max ${Math.max(...values)}`;
}

function supportsRoundRect(ctx: CanvasRenderingContext2D): boolean {
  return typeof ctx.roundRect === 'function';
}

function fillBar(ctx: CanvasRenderingContext2D, bar: BarGeometry): void {
  if (supportsRoundRect(ctx)) {
    ctx.beginPath();
    ctx.roundRect(bar.x, bar.y, bar.width, bar.height, BAR_CORNER_RADIUS);
    ctx.fill();
    return;
  }

  ctx.fillRect(bar.x, bar.y, bar.width, bar.height);
}

export function drawBars(
  ctx: CanvasRenderingContext2D,
  { bars, colors, highlightLast, width, height }: BarChartDrawOptions,
): void {
  ctx.clearRect(0, 0, width, height);
  const lastIndex = bars.length - 1;

  bars.forEach((bar, index) => {
    const isHighlighted = highlightLast && index === lastIndex;
    ctx.fillStyle = isHighlighted ? colors.strong : colors.base;

    fillBar(ctx, bar);
  });
}
