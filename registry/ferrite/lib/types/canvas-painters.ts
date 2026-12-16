import type { CanvasGridIntent } from '@/registry/ferrite/lib/types/canvas-grid';

export interface PaintTextOptions {
  readonly text: string;
  readonly muted?: boolean;
  readonly mono?: boolean;
  readonly intent?: CanvasGridIntent;
  readonly weight?: number;
  readonly align?: 'left' | 'right';
}

export interface PaintBarsOptions {
  readonly values: readonly number[];
  readonly min?: number;
  readonly max?: number;
  readonly intent?: CanvasGridIntent;
  readonly highlightLast?: boolean;
}

export interface PaintAreaOptions {
  readonly values: readonly number[];
  readonly min?: number;
  readonly max?: number;
  readonly intent?: CanvasGridIntent;
}

export interface PaintProgressOptions {
  readonly value: number;
  readonly max?: number;
  readonly intent?: CanvasGridIntent;
  readonly label?: string;
}

export interface PaintBadgeOptions {
  readonly label: string;
  readonly intent: CanvasGridIntent;
}

export interface PaintDeltaOptions {
  readonly value: number;
  readonly delta: number;
  readonly unit?: string;
  readonly digits?: number;
}

export interface PaintStatusTextOptions {
  readonly text: string;
  readonly secondary?: string;
  readonly intent: CanvasGridIntent;
}

export interface PaintIconButtonOptions {
  readonly glyph: string;
}
