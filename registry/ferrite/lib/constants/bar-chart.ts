import type { BarChartIntent } from '@/registry/ferrite/lib/types/bar-chart';

export const DEFAULT_BAR_CHART_MAX = 100;
export const DEFAULT_BAR_CHART_MIN = 0;
export const DEFAULT_BAR_CHART_WIDTH = 108;
export const DEFAULT_BAR_CHART_HEIGHT = 18;
export const DEFAULT_BAR_CHART_GAP = 1;
export const DEFAULT_BAR_CHART_INTENT: BarChartIntent = 'primary';
export const MIN_BAR_HEIGHT = 1;
export const MIN_BAR_WIDTH = 1;
export const BAR_CORNER_RADIUS = 1;
export const CANVAS_CONTEXT_TYPE = '2d';
export const FALLBACK_DEVICE_PIXEL_RATIO = 1;
export const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';
export const THEME_ATTRIBUTES = ['class', 'data-density'];
export const FALLBACK_BAR_COLOR = '#888888';

export const BAR_COLOR_VARIABLES: Record<
  BarChartIntent,
  { base: string; strong: string }
> = {
  primary: { base: '--frte-intent-primary', strong: '--frte-intent-primary-hover' },
  success: { base: '--frte-intent-success', strong: '--frte-intent-success-hover' },
  warning: { base: '--frte-intent-warning', strong: '--frte-intent-warning-hover' },
  danger: { base: '--frte-intent-danger', strong: '--frte-intent-danger-hover' },
  muted: { base: '--frte-text-muted', strong: '--frte-text-muted' },
};
