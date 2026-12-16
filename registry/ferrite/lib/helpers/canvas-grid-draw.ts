import {
  ACTIVE_OUTLINE_WIDTH,
  CELL_PADDING_X,
  GLOW_DURATION_MS,
  GLOW_MAX_ALPHA,
  GLOW_REDUCED_MOTION_ALPHA,
  HEADER_FONT_SIZE,
  HEADER_FONT_WEIGHT,
  REGION_FILL_ALPHA,
  STRONG_BORDER_WIDTH,
} from '@/registry/ferrite/lib/constants/canvas-grid';
import { drawCheckbox } from '@/registry/ferrite/lib/helpers/canvas-grid-checkbox';
import { getColumnScreenX, getRowY, isColumnVisible } from '@/registry/ferrite/lib/helpers/canvas-grid-geometry';
import { getRegionBounds, isSingleCellRegion } from '@/registry/ferrite/lib/helpers/canvas-grid-region';
import { fitText } from '@/registry/ferrite/lib/helpers/canvas-grid-text';
import type {
  CellRectOptions,
  GridLayoutColumn,
  PaintFrameOptions,
  RegionBounds,
} from '@/registry/ferrite/lib/types/canvas-grid-engine';

interface RowSnapshot<Row> {
  readonly index: number;
  readonly rowId: number;
  readonly row: Row;
  readonly y: number;
  readonly isSelected: boolean;
  readonly isHovered: boolean;
}

interface GroupOptions<Row> {
  readonly options: PaintFrameOptions<Row>;
  readonly group: readonly GridLayoutColumn[];
  readonly rows: readonly RowSnapshot<Row>[];
  readonly clipLeft: number;
  readonly clipRight: number;
}

function clipRect({ ctx, x, y, width, height }: CellRectOptions): void {
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
}

function snapshotRows<Row>(options: PaintFrameOptions<Row>): RowSnapshot<Row>[] {
  const { store, state, range, rowHeight, headerHeight } = options;
  const selection = store.getSelectedIds();
  const snapshots: RowSnapshot<Row>[] = [];

  for (let index = range.first; index <= range.last; index++) {
    const rowId = store.getRowIdAt(index);
    snapshots.push({
      index,
      rowId,
      row: store.getRow(rowId),
      y: getRowY({ rowIndex: index, virtualTop: state.virtualTop, headerHeight, rowHeight }),
      isSelected: selection.has(rowId),
      isHovered: index === state.hoverRow,
    });
  }

  return snapshots;
}

function paintBackdrop<Row>({ options, group, rows, clipLeft, clipRight }: GroupOptions<Row>): void {
  const { ctx, theme, state, rowHeight } = options;
  const width = clipRight - clipLeft;

  rows.forEach((snapshot) => {
    if (!snapshot.isSelected && !snapshot.isHovered) return;

    ctx.fillStyle = snapshot.isSelected ? theme.surfaceSelected : theme.surfaceHover;
    ctx.fillRect(clipLeft, snapshot.y, width, rowHeight);
  });

  ctx.beginPath();
  rows.forEach((snapshot) => {
    const lineY = snapshot.y + rowHeight - 0.5;
    ctx.moveTo(clipLeft, lineY);
    ctx.lineTo(clipRight, lineY);
  });
  group.forEach((column) => {
    const lineX = getColumnScreenX({ column, scrollLeft: state.scrollLeft }) + column.width - 0.5;
    ctx.moveTo(lineX, options.headerHeight);
    ctx.lineTo(lineX, state.height);
  });
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function paintGlow<Row>({
  options,
  rowId,
  columnId,
  rect,
}: {
  options: PaintFrameOptions<Row>;
  rowId: number;
  columnId: string;
  rect: { x: number; y: number; width: number; height: number };
}): void {
  const { ctx, store, theme, state } = options;
  const touchedAt = store.getTouchedAt(rowId, columnId);

  if (touchedAt === 0) return;

  const age = Math.max(0, state.now - touchedAt);

  if (age >= GLOW_DURATION_MS) return;

  ctx.globalAlpha = state.reducedMotion
    ? GLOW_REDUCED_MOTION_ALPHA
    : (1 - age / GLOW_DURATION_MS) * GLOW_MAX_ALPHA;
  ctx.fillStyle = theme.intentSubtle.primary;
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.globalAlpha = 1;
}

function paintCell<Row>({
  options,
  column,
  snapshot,
}: {
  options: PaintFrameOptions<Row>;
  column: GridLayoutColumn;
  snapshot: RowSnapshot<Row>;
}): boolean {
  const { ctx, theme, state, rowHeight, columns } = options;
  const x = getColumnScreenX({ column, scrollLeft: state.scrollLeft });
  const rect = { x, y: snapshot.y, width: column.width, height: rowHeight };

  if (column.isCheckbox) {
    drawCheckbox({
      ctx,
      theme,
      x: x + column.width / 2,
      y: snapshot.y + rowHeight / 2,
      state: snapshot.isSelected ? 'checked' : 'unchecked',
    });

    return false;
  }

  const dataColumn = columns[column.dataIndex];

  if (dataColumn === undefined) return false;

  ctx.save();
  paintGlow({ options, rowId: snapshot.rowId, columnId: column.id, rect });
  dataColumn.paint({
    ctx,
    row: snapshot.row,
    rowId: snapshot.rowId,
    rect,
    theme,
    isHovered: snapshot.isHovered,
    isSelected: snapshot.isSelected,
  });
  ctx.restore();

  return true;
}

function paintRegion<Row>({
  options,
  group,
  rows,
  bounds,
}: {
  options: PaintFrameOptions<Row>;
  group: readonly GridLayoutColumn[];
  rows: readonly RowSnapshot<Row>[];
  bounds: RegionBounds;
}): void {
  const { ctx, theme, state, rowHeight } = options;
  const inRegion = group.filter(
    (column) => column.dataIndex >= bounds.firstColumn && column.dataIndex <= bounds.lastColumn,
  );
  const visibleRows = rows.filter((snapshot) => snapshot.index >= bounds.firstRow && snapshot.index <= bounds.lastRow);
  const firstRow = visibleRows[0];
  const lastRow = visibleRows[visibleRows.length - 1];
  const firstColumn = inRegion[0];
  const lastColumn = inRegion[inRegion.length - 1];

  if (!firstRow || !lastRow || !firstColumn || !lastColumn) return;

  const left = getColumnScreenX({ column: firstColumn, scrollLeft: state.scrollLeft });
  const right = getColumnScreenX({ column: lastColumn, scrollLeft: state.scrollLeft }) + lastColumn.width;
  const top = firstRow.y;
  const height = lastRow.y + rowHeight - top;

  ctx.globalAlpha = REGION_FILL_ALPHA;
  ctx.fillStyle = theme.intentSubtle.primary;
  ctx.fillRect(left, top, right - left, height);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = theme.intent.primary;
  ctx.lineWidth = 1;
  ctx.strokeRect(left + 0.5, top + 0.5, right - left - 1, height - 1);
}

function paintActiveOutline<Row>({
  options,
  group,
  rows,
}: {
  options: PaintFrameOptions<Row>;
  group: readonly GridLayoutColumn[];
  rows: readonly RowSnapshot<Row>[];
}): void {
  const { ctx, theme, state, rowHeight } = options;
  const { active } = state;

  if (active === null) return;

  const column = group.find((candidate) => candidate.dataIndex === active.dataIndex);
  const snapshot = rows.find((candidate) => candidate.index === active.rowIndex);

  if (!column || !snapshot) return;

  const x = getColumnScreenX({ column, scrollLeft: state.scrollLeft });

  ctx.strokeStyle = theme.focusRing;
  ctx.lineWidth = ACTIVE_OUTLINE_WIDTH;
  ctx.strokeRect(
    x + ACTIVE_OUTLINE_WIDTH / 2,
    snapshot.y + ACTIVE_OUTLINE_WIDTH / 2,
    column.width - ACTIVE_OUTLINE_WIDTH,
    rowHeight - ACTIVE_OUTLINE_WIDTH,
  );
}

function paintGroup<Row>(groupOptions: GroupOptions<Row>): number {
  const { options, group, rows, clipLeft, clipRight } = groupOptions;
  const { ctx, state, headerHeight } = options;
  let painted = 0;

  ctx.save();
  clipRect({ ctx, x: clipLeft, y: headerHeight, width: clipRight - clipLeft, height: state.height - headerHeight });
  paintBackdrop(groupOptions);
  group.forEach((column) => {
    const x = getColumnScreenX({ column, scrollLeft: state.scrollLeft });

    ctx.save();
    clipRect({ ctx, x, y: headerHeight, width: column.width, height: state.height - headerHeight });
    rows.forEach((snapshot) => {
      if (paintCell({ options, column, snapshot })) painted += 1;
    });
    ctx.restore();
  });

  if (state.region !== null && !isSingleCellRegion(state.region)) {
    paintRegion({ options, group, rows, bounds: getRegionBounds(state.region) });
  }

  paintActiveOutline({ options, group, rows });
  ctx.restore();

  return painted;
}

function paintHeaderGroup<Row>({ options, group, clipLeft, clipRight }: Omit<GroupOptions<Row>, 'rows'>): void {
  const { ctx, theme, state, headerHeight, checkboxState } = options;
  const font = `${HEADER_FONT_WEIGHT} ${HEADER_FONT_SIZE}px ${theme.fontSans}`;

  ctx.save();
  clipRect({ ctx, x: clipLeft, y: 0, width: clipRight - clipLeft, height: headerHeight });
  ctx.fillStyle = theme.surface;
  ctx.fillRect(clipLeft, 0, clipRight - clipLeft, headerHeight);

  group.forEach((column) => {
    const x = getColumnScreenX({ column, scrollLeft: state.scrollLeft });

    if (column.isCheckbox) {
      drawCheckbox({ ctx, theme, x: x + column.width / 2, y: headerHeight / 2, state: checkboxState });
      return;
    }

    const label = fitText({ ctx, text: column.headerLabel, font, maxWidth: Math.max(0, column.width - CELL_PADDING_X * 2) });
    const isRight = column.align === 'right';

    ctx.font = font;
    ctx.fillStyle = theme.textMuted;
    ctx.textAlign = isRight ? 'right' : 'left';
    ctx.fillText(label, isRight ? x + column.width - CELL_PADDING_X : x + CELL_PADDING_X, headerHeight / 2);
  });

  ctx.beginPath();
  group.forEach((column) => {
    const lineX = getColumnScreenX({ column, scrollLeft: state.scrollLeft }) + column.width - 0.5;
    ctx.moveTo(lineX, 0);
    ctx.lineTo(lineX, headerHeight);
  });
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function paintStrongBorders<Row>(options: PaintFrameOptions<Row>): void {
  const { ctx, theme, layout, state, headerHeight } = options;

  ctx.save();
  ctx.strokeStyle = theme.borderStrong;
  ctx.lineWidth = STRONG_BORDER_WIDTH;
  ctx.beginPath();
  ctx.moveTo(0, headerHeight - 0.5);
  ctx.lineTo(state.width, headerHeight - 0.5);

  if (layout.frozenWidth > 0) {
    ctx.moveTo(layout.frozenWidth - 0.5, 0);
    ctx.lineTo(layout.frozenWidth - 0.5, state.height);
  }

  ctx.stroke();
  ctx.restore();
}

export function paintCanvasGrid<Row>(options: PaintFrameOptions<Row>): number {
  const { ctx, layout, theme, state } = options;
  const rows = snapshotRows(options);
  const visible = layout.columns.filter((column) =>
    isColumnVisible({
      column,
      scrollLeft: state.scrollLeft,
      frozenWidth: layout.frozenWidth,
      clientWidth: state.width,
    }),
  );
  const scrolled = visible.filter((column) => !column.frozen);
  const frozen = visible.filter((column) => column.frozen);
  const scrolledArea = { clipLeft: layout.frozenWidth, clipRight: state.width };
  const frozenArea = { clipLeft: 0, clipRight: layout.frozenWidth };

  ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  ctx.textBaseline = 'middle';
  ctx.clearRect(0, 0, state.width, state.height);
  ctx.fillStyle = theme.surfaceRaised;
  ctx.fillRect(0, 0, state.width, state.height);

  const scrolledPainted = paintGroup({ options, group: scrolled, rows, ...scrolledArea });
  const frozenPainted = frozen.length === 0 ? 0 : paintFrozen({ options, group: frozen, rows, ...frozenArea });

  paintHeaderGroup({ options, group: scrolled, ...scrolledArea });
  paintHeaderGroup({ options, group: frozen, ...frozenArea });
  paintStrongBorders(options);

  return scrolledPainted + frozenPainted;
}

function paintFrozen<Row>(groupOptions: GroupOptions<Row>): number {
  const { options, clipLeft, clipRight } = groupOptions;
  const { ctx, theme, state, headerHeight } = options;

  ctx.fillStyle = theme.surfaceRaised;
  ctx.fillRect(clipLeft, headerHeight, clipRight - clipLeft, state.height - headerHeight);

  return paintGroup(groupOptions);
}
