"use client";

import { useBarChartCanvas } from '@/registry/ferrite/hooks/use-bar-chart-canvas';
import {
  DEFAULT_BAR_CHART_GAP,
  DEFAULT_BAR_CHART_HEIGHT,
  DEFAULT_BAR_CHART_INTENT,
  DEFAULT_BAR_CHART_MAX,
  DEFAULT_BAR_CHART_MIN,
  DEFAULT_BAR_CHART_WIDTH,
} from '@/registry/ferrite/lib/constants/bar-chart';
import { summarizeValues } from '@/registry/ferrite/lib/helpers/bar-chart';
import type { BarChartIntent } from '@/registry/ferrite/lib/types/bar-chart';

export interface DataGridBarChartProps {
  values: readonly number[];
  max?: number;
  min?: number;
  width?: number;
  height?: number;
  barGap?: number;
  intent?: BarChartIntent;
  highlightLast?: boolean;
  ariaLabel?: string;
}

export function DataGridBarChart({
  values,
  max = DEFAULT_BAR_CHART_MAX,
  min = DEFAULT_BAR_CHART_MIN,
  width = DEFAULT_BAR_CHART_WIDTH,
  height = DEFAULT_BAR_CHART_HEIGHT,
  barGap = DEFAULT_BAR_CHART_GAP,
  intent = DEFAULT_BAR_CHART_INTENT,
  highlightLast = false,
  ariaLabel = summarizeValues(values),
}: DataGridBarChartProps) {
  const canvasRef = useBarChartCanvas({
    values,
    min,
    max,
    width,
    height,
    barGap,
    intent,
    highlightLast,
  });

  return (
    <canvas
      ref={canvasRef}
      data-slot="data-grid-bar-chart"
      role="img"
      aria-label={ariaLabel}
      style={{ width, height, display: 'block' }}
    />
  );
}
