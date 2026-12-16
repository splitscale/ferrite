import type { CanvasGridCellInfo, CanvasGridColumn, CanvasGridIntent, CanvasGridStore, CanvasGridTheme } from '@/registry/ferrite/lib/types/canvas-grid';

export interface GridLayoutColumn {
  readonly id: string;
  readonly header: string;
  readonly headerLabel: string;
  readonly x: number;
  readonly width: number;
  readonly frozen: boolean;
  readonly isCheckbox: boolean;
  readonly dataIndex: number;
  readonly align: 'left' | 'right';
}

export interface GridLayout {
  readonly columns: readonly GridLayoutColumn[];
  readonly totalWidth: number;
  readonly frozenWidth: number;
}

export interface LayoutOptions<Row> {
  readonly columns: readonly CanvasGridColumn<Row>[];
  readonly numFrozenColumns: number;
  readonly enableRowSelection: boolean;
}

export interface CellPosition {
  readonly rowIndex: number;
  readonly dataIndex: number;
}

export interface GridRegion {
  readonly anchor: CellPosition;
  readonly focus: CellPosition;
}

export interface RegionBounds {
  readonly firstRow: number;
  readonly lastRow: number;
  readonly firstColumn: number;
  readonly lastColumn: number;
}

export interface VisibleRange {
  readonly first: number;
  readonly last: number;
}

export type HitZone = 'none' | 'header' | 'cell';

export interface HitResult {
  readonly zone: HitZone;
  readonly rowIndex: number;
  readonly column: GridLayoutColumn | null;
}

export interface HitTestOptions {
  readonly x: number;
  readonly y: number;
  readonly layout: GridLayout;
  readonly scrollLeft: number;
  readonly virtualTop: number;
  readonly headerHeight: number;
  readonly rowHeight: number;
  readonly rowCount: number;
}

export interface ScrollMapOptions {
  readonly contentHeight: number;
  readonly clientHeight: number;
}

export interface ScrollToVirtualOptions extends ScrollMapOptions {
  readonly scrollTop: number;
}

export interface VirtualToScrollOptions extends ScrollMapOptions {
  readonly virtualTop: number;
}

export interface VisibleRangeOptions {
  readonly virtualTop: number;
  readonly clientHeight: number;
  readonly headerHeight: number;
  readonly rowHeight: number;
  readonly rowCount: number;
}

export interface ScrollTargetOptions {
  readonly position: CellPosition;
  readonly layout: GridLayout;
  readonly dataColumnLayoutIndex: number;
  readonly virtualTop: number;
  readonly scrollLeft: number;
  readonly clientWidth: number;
  readonly clientHeight: number;
  readonly headerHeight: number;
  readonly rowHeight: number;
}

export interface ScrollTarget {
  readonly virtualTop: number;
  readonly scrollLeft: number;
}

export interface MoveOptions {
  readonly key: string;
  readonly isModified: boolean;
  readonly position: CellPosition | null;
  readonly rowCount: number;
  readonly columnCount: number;
  readonly pageRows: number;
}

export interface TsvOptions<Row> {
  readonly store: CanvasGridStore<Row>;
  readonly columns: readonly CanvasGridColumn<Row>[];
  readonly bounds: RegionBounds;
}

export type CheckboxState = 'checked' | 'indeterminate' | 'unchecked';

export interface FrameState {
  readonly width: number;
  readonly height: number;
  readonly dpr: number;
  readonly scrollLeft: number;
  readonly virtualTop: number;
  readonly hoverRow: number;
  readonly active: CellPosition | null;
  readonly region: GridRegion | null;
  readonly reducedMotion: boolean;
  readonly now: number;
}

export interface PaintFrameOptions<Row> {
  readonly ctx: CanvasRenderingContext2D;
  readonly store: CanvasGridStore<Row>;
  readonly layout: GridLayout;
  readonly columns: readonly CanvasGridColumn<Row>[];
  readonly theme: CanvasGridTheme;
  readonly state: FrameState;
  readonly rowHeight: number;
  readonly headerHeight: number;
  readonly range: VisibleRange;
  readonly checkboxState: CheckboxState;
}

export interface CheckboxDrawOptions {
  readonly ctx: CanvasRenderingContext2D;
  readonly theme: CanvasGridTheme;
  readonly x: number;
  readonly y: number;
  readonly state: CheckboxState;
}

export interface CellRectOptions {
  readonly ctx: CanvasRenderingContext2D;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface FitTextOptions {
  readonly ctx: CanvasRenderingContext2D;
  readonly text: string;
  readonly font: string;
  readonly maxWidth: number;
}

export interface ThemeResolveOptions {
  readonly host: HTMLElement;
}

export interface FrameStatsSnapshot {
  readonly fps: number;
  readonly frameP95Ms: number;
}

export type CellInfoFactory<Row> = (options: {
  readonly rowIndex: number;
  readonly column: GridLayoutColumn;
}) => CanvasGridCellInfo<Row>;

export type IntentColors = Readonly<Record<CanvasGridIntent, string>>;
