import { useLayoutEffect, useRef } from 'react';
import {
  CANVAS_CONTEXT_TYPE,
  FALLBACK_DEVICE_PIXEL_RATIO,
} from '@/registry/ferrite/lib/constants/bar-chart';
import { computeBars, drawBars } from '@/registry/ferrite/lib/helpers/bar-chart';
import { getBarChartColors, subscribeToTheme } from '@/registry/ferrite/lib/helpers/bar-chart-colors';
import type { BarChartCanvasOptions } from '@/registry/ferrite/lib/types/bar-chart';

export function useBarChartCanvas(options: BarChartCanvasOptions) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { values, min, max, width, height, barGap, intent, highlightLast } = options;

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext(CANVAS_CONTEXT_TYPE);

    if (!canvas || !ctx) return;

    const ratio = window.devicePixelRatio || FALLBACK_DEVICE_PIXEL_RATIO;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const bars = computeBars({ values, min, max, width, height, barGap });

    const paint = () => {
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawBars(ctx, {
        bars,
        colors: getBarChartColors(intent),
        highlightLast,
        width,
        height,
      });
    };

    paint();

    return subscribeToTheme(paint);
  }, [values, min, max, width, height, barGap, intent, highlightLast]);

  return canvasRef;
}
