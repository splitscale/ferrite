import type { CanvasGridIntent } from '@/registry/ferrite/lib/types/canvas-grid';

export const DEFAULT_GRID_HEIGHT = 480;
export const DEFAULT_ROW_HEIGHT = 28;
export const DEFAULT_FROZEN_COLUMNS = 0;
export const CHECKBOX_COLUMN_ID = '__canvas_grid_checkbox__';
export const CHECKBOX_COLUMN_WIDTH = 32;
export const CHECKBOX_SIZE = 14;
export const CHECKBOX_RADIUS = 3;
export const MAX_SPACER_HEIGHT = 15_000_000;
export const DEFAULT_FILTER_SCAN_LIMIT = 10_000;
export const MIN_STORE_CAPACITY = 16;
export const STORE_GROWTH_FACTOR = 2;
export const GLOW_DURATION_MS = 450;
export const GLOW_MAX_ALPHA = 0.9;
export const GLOW_REDUCED_MOTION_ALPHA = 0.6;
export const FRAME_SAMPLE_COUNT = 120;
export const FRAME_PERCENTILE = 0.95;
export const DRAW_MS_SMOOTHING = 0.9;
export const MS_PER_SECOND = 1000;
export const DRAG_THRESHOLD_PX = 3;
export const HEADER_FONT_SIZE = 11;
export const HEADER_FONT_WEIGHT = 500;
export const CELL_PADDING_X = 8;
export const CELL_FONT_SIZE = 12;
export const ELLIPSIS = '…';
export const TEXT_CACHE_LIMIT = 8000;
export const STRONG_BORDER_WIDTH = 1;
export const ACTIVE_OUTLINE_WIDTH = 2;
export const REGION_FILL_ALPHA = 0.5;
export const HIDDEN_PROBE_STYLE = 'position:absolute;visibility:hidden;pointer-events:none;width:0;height:0';
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
export const FALLBACK_FONT_SANS = 'sans-serif';
export const FALLBACK_FONT_MONO = 'monospace';
export const FONT_SANS_VARIABLE = '--font-sans';
export const FONT_MONO_VARIABLE = '--font-mono';
export const COPY_COLUMN_SEPARATOR = '\t';
export const COPY_ROW_SEPARATOR = '\n';
export const CELL_TEXT_WHITESPACE = /[\t\r\n]+/g;
export const PAGE_KEYS_OVERSCAN_ROWS = 1;

export const THEME_VARIABLES = {
  surface: '--frte-surface',
  surfaceRaised: '--frte-surface-raised',
  surfaceHover: '--frte-surface-hover',
  surfaceSelected: '--frte-surface-selected',
  border: '--frte-border',
  borderStrong: '--frte-border-strong',
  text: '--frte-text',
  textMuted: '--frte-text-muted',
  focusRing: '--frte-focus-ring',
  onIntent: '--frte-on-intent',
} as const;

export const INTENT_NAMES: readonly CanvasGridIntent[] = [
  'primary',
  'success',
  'warning',
  'danger',
  'muted',
];

export const INTENT_VARIABLES: Readonly<
  Record<CanvasGridIntent, { base: string; text: string; subtle: string }>
> = {
  primary: {
    base: '--frte-intent-primary',
    text: '--frte-intent-primary-text',
    subtle: '--frte-intent-primary-subtle',
  },
  success: {
    base: '--frte-intent-success',
    text: '--frte-intent-success-text',
    subtle: '--frte-intent-success-subtle',
  },
  warning: {
    base: '--frte-intent-warning',
    text: '--frte-intent-warning-text',
    subtle: '--frte-intent-warning-subtle',
  },
  danger: {
    base: '--frte-intent-danger',
    text: '--frte-intent-danger-text',
    subtle: '--frte-intent-danger-subtle',
  },
  muted: {
    base: '--frte-text-muted',
    text: '--frte-text-muted',
    subtle: '--frte-surface-active',
  },
};

export const PAINTER_DEFAULT_INTENT: CanvasGridIntent = 'primary';
export const PAINTER_DEFAULT_MIN = 0;
export const PAINTER_DEFAULT_MAX = 100;
export const PAINTER_DEFAULT_DIGITS = 1;
export const PAINTER_DEFAULT_WEIGHT = 400;
export const BARS_HEIGHT = 16;
export const BARS_PITCH_MAX = 6;
export const BARS_GAP = 1;
export const BARS_MIN_HEIGHT = 2;
export const BARS_DIMMED_ALPHA = 0.55;
export const AREA_HEIGHT = 16;
export const AREA_LINE_WIDTH = 1.5;
export const PROGRESS_TRACK_HEIGHT = 4;
export const PROGRESS_LABEL_WIDTH = 38;
export const PROGRESS_LABEL_GAP = 6;
export const BADGE_HEIGHT = 18;
export const BADGE_PADDING_X = 6;
export const BADGE_DOT_RADIUS = 2.5;
export const BADGE_DOT_GAP = 5;
export const BADGE_RADIUS = 4;
export const BADGE_FONT_SIZE = 11;
export const BADGE_FONT_WEIGHT = 500;
export const DELTA_ARROW_SIZE = 5;
export const DELTA_ARROW_GAP = 4;
export const STATUS_DOT_RADIUS = 3;
export const STATUS_DOT_GAP = 6;
export const STATUS_SECONDARY_GAP = 6;
export const ICON_BUTTON_FONT_SIZE = 15;
export const ICON_BUTTON_IDLE_ALPHA = 0.7;
export const MONO_FONT_SIZE = 11;
