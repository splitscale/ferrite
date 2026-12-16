import type { MouseEvent as ReactMouseEvent, Ref } from 'react';

export type CanvasGridIntent = 'primary' | 'success' | 'warning' | 'danger' | 'muted';

export interface CanvasGridTheme {
  readonly surface: string;
  readonly surfaceRaised: string;
  readonly surfaceHover: string;
  readonly surfaceSelected: string;
  readonly border: string;
  readonly borderStrong: string;
  readonly text: string;
  readonly textMuted: string;
  readonly focusRing: string;
  readonly onIntent: string;
  readonly intent: Readonly<Record<CanvasGridIntent, string>>;
  readonly intentText: Readonly<Record<CanvasGridIntent, string>>;
  readonly intentSubtle: Readonly<Record<CanvasGridIntent, string>>;
  readonly fontSans: string;
  readonly fontMono: string;
}

export interface CanvasGridRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface CanvasGridPaintContext<Row> {
  readonly ctx: CanvasRenderingContext2D;
  readonly row: Row;
  readonly rowId: number;
  readonly rect: CanvasGridRect;
  readonly theme: CanvasGridTheme;
  readonly isHovered: boolean;
  readonly isSelected: boolean;
}

export interface CanvasGridColumn<Row> {
  readonly id: string;
  readonly header: string;
  readonly width: number;
  readonly align?: 'left' | 'right';
  readonly paint: (context: CanvasGridPaintContext<Row>) => void;
  readonly getText?: (row: Row) => string;
}

export interface CanvasGridStoreOptions<Row> {
  readonly rowCount: number;
  readonly createRow: (rowId: number) => Row;
}

export interface CanvasGridStore<Row> {
  readonly getRowCount: () => number;
  readonly getTotalRowCount: () => number;
  readonly getRowIdAt: (index: number) => number;
  readonly getRow: (rowId: number) => Row;
  readonly getHydratedRowCount: () => number;
  readonly touch: (rowId: number, columnIds: readonly string[]) => void;
  readonly getTouchedAt: (rowId: number, columnId: string) => number;
  readonly getUpdateCount: () => number;
  readonly getVersion: () => number;
  readonly prependRow: () => number;
  readonly appendRows: (count: number) => void;
  readonly removeRows: (rowIds: ReadonlySet<number>) => void;
  readonly removeLastRows: (count: number) => void;
  readonly setFilter: (predicate: ((row: Row, rowId: number) => boolean) | null, scanLimit?: number) => void;
  readonly getSelectedIds: () => ReadonlySet<number>;
  readonly setSelectedIds: (rowIds: Iterable<number>) => void;
  readonly subscribeSelection: (listener: () => void) => () => void;
  readonly subscribeRowCount: (listener: () => void) => () => void;
}

export interface CanvasGridCellInfo<Row> {
  readonly rowIndex: number;
  readonly rowId: number;
  readonly row: Row;
  readonly columnId: string;
}

export interface CanvasGridFrame {
  readonly now: number;
  readonly firstVisibleRow: number;
  readonly lastVisibleRow: number;
}

export interface CanvasGridStats {
  readonly fps: number;
  readonly frameP95Ms: number;
  readonly drawMs: number;
  readonly visibleRows: number;
  readonly cellsPainted: number;
  readonly hostRenders: number;
}

export interface CanvasGridHandle {
  readonly getStats: () => CanvasGridStats;
  readonly scrollToRow: (rowIndex: number) => void;
  readonly copySelection: () => Promise<void>;
}

export interface CanvasGridProps<Row> {
  readonly store: CanvasGridStore<Row>;
  readonly columns: readonly CanvasGridColumn<Row>[];
  readonly ariaLabel: string;
  readonly height?: number | string;
  readonly rowHeight?: number;
  readonly numFrozenColumns?: number;
  readonly enableRowSelection?: boolean;
  readonly onBeforePaint?: (frame: CanvasGridFrame) => void;
  readonly onCellClick?: (info: CanvasGridCellInfo<Row>, event: ReactMouseEvent<HTMLElement>) => void;
  readonly onCellContextMenu?: (info: CanvasGridCellInfo<Row> | null, event: ReactMouseEvent<HTMLElement>) => void;
  readonly handleRef?: Ref<CanvasGridHandle>;
}
