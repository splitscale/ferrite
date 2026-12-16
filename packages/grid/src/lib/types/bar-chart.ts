export type BarChartIntent = 'primary' | 'success' | 'warning' | 'danger' | 'muted';

export interface BarGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BarLayoutOptions {
  values: readonly number[];
  min: number;
  max: number;
  width: number;
  height: number;
  barGap: number;
}

export interface BarChartColors {
  base: string;
  strong: string;
}

export interface BarChartDrawOptions {
  bars: readonly BarGeometry[];
  colors: BarChartColors;
  highlightLast: boolean;
  width: number;
  height: number;
}

export interface BarChartCanvasOptions extends BarLayoutOptions {
  intent: BarChartIntent;
  highlightLast: boolean;
}
