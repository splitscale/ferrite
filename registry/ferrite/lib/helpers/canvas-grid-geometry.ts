import { CHECKBOX_COLUMN_ID, CHECKBOX_COLUMN_WIDTH, MAX_SPACER_HEIGHT } from '@/registry/ferrite/lib/constants/canvas-grid';
import type {
  GridLayout,
  GridLayoutColumn,
  LayoutOptions,
  ScrollMapOptions,
  ScrollTarget,
  ScrollTargetOptions,
  ScrollToVirtualOptions,
  VirtualToScrollOptions,
  VisibleRange,
  VisibleRangeOptions,
} from '@/registry/ferrite/lib/types/canvas-grid-engine';

export function buildLayout<Row>({
  columns,
  numFrozenColumns,
  enableRowSelection,
}: LayoutOptions<Row>): GridLayout {
  const checkbox: readonly GridLayoutColumn[] = enableRowSelection
    ? [
        {
          id: CHECKBOX_COLUMN_ID,
          header: '',
          headerLabel: '',
          x: 0,
          width: CHECKBOX_COLUMN_WIDTH,
          frozen: true,
          isCheckbox: true,
          dataIndex: -1,
          align: 'left',
        },
      ]
    : [];
  const frozenCount = Math.max(0, Math.min(numFrozenColumns, columns.length));
  const ordered = [...columns].map((column, dataIndex) => ({ column, dataIndex }));
  let cursor = checkbox.reduce((sum, column) => sum + column.width, 0);
  const dataColumns = ordered.map(({ column, dataIndex }): GridLayoutColumn => {
    const layoutColumn: GridLayoutColumn = {
      id: column.id,
      header: column.header,
      headerLabel: column.header.toUpperCase(),
      x: cursor,
      width: column.width,
      frozen: dataIndex < frozenCount,
      isCheckbox: false,
      dataIndex,
      align: column.align ?? 'left',
    };
    cursor += column.width;

    return layoutColumn;
  });
  const all = [...checkbox, ...dataColumns];
  const frozenWidth = all.filter((column) => column.frozen).reduce((sum, column) => sum + column.width, 0);

  return { columns: all, totalWidth: cursor, frozenWidth };
}

export function getContentHeight({
  rowCount,
  rowHeight,
  headerHeight,
}: {
  rowCount: number;
  rowHeight: number;
  headerHeight: number;
}): number {
  return headerHeight + rowCount * rowHeight;
}

export function getSpacerHeight(contentHeight: number): number {
  return Math.min(contentHeight, MAX_SPACER_HEIGHT);
}

function isScaled({ contentHeight }: ScrollMapOptions): boolean {
  return contentHeight > MAX_SPACER_HEIGHT;
}

export function scrollTopToVirtualTop({
  scrollTop,
  contentHeight,
  clientHeight,
}: ScrollToVirtualOptions): number {
  if (!isScaled({ contentHeight, clientHeight })) return scrollTop;

  const physicalMax = MAX_SPACER_HEIGHT - clientHeight;
  const virtualMax = contentHeight - clientHeight;

  return Math.min(virtualMax, (scrollTop / physicalMax) * virtualMax);
}

export function virtualTopToScrollTop({
  virtualTop,
  contentHeight,
  clientHeight,
}: VirtualToScrollOptions): number {
  if (!isScaled({ contentHeight, clientHeight })) return virtualTop;

  const physicalMax = MAX_SPACER_HEIGHT - clientHeight;
  const virtualMax = contentHeight - clientHeight;

  return (virtualTop / virtualMax) * physicalMax;
}

export function getVisibleRange({
  virtualTop,
  clientHeight,
  headerHeight,
  rowHeight,
  rowCount,
}: VisibleRangeOptions): VisibleRange {
  if (rowCount === 0) return { first: 0, last: -1 };

  const bodyHeight = Math.max(0, clientHeight - headerHeight);
  const first = Math.min(rowCount - 1, Math.max(0, Math.floor(virtualTop / rowHeight)));
  const last = Math.min(rowCount - 1, Math.ceil((virtualTop + bodyHeight) / rowHeight) - 1);

  return { first, last: Math.max(first, last) };
}

export function getRowY({
  rowIndex,
  virtualTop,
  headerHeight,
  rowHeight,
}: {
  rowIndex: number;
  virtualTop: number;
  headerHeight: number;
  rowHeight: number;
}): number {
  return headerHeight + rowIndex * rowHeight - virtualTop;
}

export function isColumnVisible({
  column,
  scrollLeft,
  frozenWidth,
  clientWidth,
}: {
  column: GridLayoutColumn;
  scrollLeft: number;
  frozenWidth: number;
  clientWidth: number;
}): boolean {
  if (column.frozen) return column.x < clientWidth;

  const left = column.x - scrollLeft;

  return left + column.width > frozenWidth && left < clientWidth;
}

export function getColumnScreenX({
  column,
  scrollLeft,
}: {
  column: GridLayoutColumn;
  scrollLeft: number;
}): number {
  return column.frozen ? column.x : column.x - scrollLeft;
}

export function computeScrollTarget({
  position,
  layout,
  dataColumnLayoutIndex,
  virtualTop,
  scrollLeft,
  clientWidth,
  clientHeight,
  headerHeight,
  rowHeight,
}: ScrollTargetOptions): ScrollTarget {
  const bodyHeight = Math.max(rowHeight, clientHeight - headerHeight);
  const rowTop = position.rowIndex * rowHeight;
  const rowBottom = rowTop + rowHeight;
  const nextTop =
    rowTop < virtualTop ? rowTop : rowBottom > virtualTop + bodyHeight ? rowBottom - bodyHeight : virtualTop;
  const column = layout.columns[dataColumnLayoutIndex];

  if (column === undefined || column.frozen) return { virtualTop: nextTop, scrollLeft };

  const visibleLeft = scrollLeft + layout.frozenWidth;
  const visibleRight = scrollLeft + clientWidth;
  const nextLeft =
    column.x < visibleLeft
      ? column.x - layout.frozenWidth
      : column.x + column.width > visibleRight
        ? column.x + column.width - clientWidth
        : scrollLeft;

  return { virtualTop: nextTop, scrollLeft: Math.max(0, nextLeft) };
}
