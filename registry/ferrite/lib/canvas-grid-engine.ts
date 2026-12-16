import type { MouseEvent as ReactMouseEvent, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import {
  DEFAULT_FROZEN_COLUMNS,
  DEFAULT_ROW_HEIGHT,
  DRAG_THRESHOLD_PX,
  DRAW_MS_SMOOTHING,
  FRAME_SAMPLE_COUNT,
  GLOW_DURATION_MS,
  PAGE_KEYS_OVERSCAN_ROWS,
  REDUCED_MOTION_QUERY,
} from '@/registry/ferrite/lib/constants/canvas-grid';
import { subscribeToTheme } from '@/registry/ferrite/lib/helpers/bar-chart-colors';
import { buildTsv } from '@/registry/ferrite/lib/helpers/canvas-grid-copy';
import { paintCanvasGrid } from '@/registry/ferrite/lib/helpers/canvas-grid-draw';
import {
  buildLayout,
  computeScrollTarget,
  getContentHeight,
  getSpacerHeight,
  getVisibleRange,
  scrollTopToVirtualTop,
  virtualTopToScrollTop,
} from '@/registry/ferrite/lib/helpers/canvas-grid-geometry';
import { hitTestGrid } from '@/registry/ferrite/lib/helpers/canvas-grid-hit-test';
import { computeNextPosition, isMoveKey } from '@/registry/ferrite/lib/helpers/canvas-grid-keyboard';
import {
  collapseRegion,
  extendRegion,
  getRegionBounds,
  isInsideRegion,
} from '@/registry/ferrite/lib/helpers/canvas-grid-region';
import {
  addRowIds,
  collectRowIds,
  getCheckboxState,
  selectAllRows,
  toggleRowId,
} from '@/registry/ferrite/lib/helpers/canvas-grid-selection';
import { computeFrameStats } from '@/registry/ferrite/lib/helpers/canvas-grid-stats';
import { resolveCanvasGridTheme } from '@/registry/ferrite/lib/helpers/canvas-grid-theme';
import type {
  CanvasGridCellInfo,
  CanvasGridColumn,
  CanvasGridHandle,
  CanvasGridProps,
  CanvasGridStats,
  CanvasGridStore,
  CanvasGridTheme,
} from '@/registry/ferrite/lib/types/canvas-grid';
import type {
  CellPosition,
  GridLayout,
  GridLayoutColumn,
  GridRegion,
  HitResult,
  RegionBounds,
} from '@/registry/ferrite/lib/types/canvas-grid-engine';

export interface CanvasGridElements {
  readonly wrapper: HTMLElement;
  readonly viewport: HTMLElement;
  readonly spacer: HTMLElement;
  readonly canvas: HTMLCanvasElement;
  readonly liveRegion: HTMLElement;
}

export interface CanvasGridEngineOptions<Row> {
  readonly getElements: () => CanvasGridElements;
  readonly getProps: () => CanvasGridProps<Row>;
  readonly getHostRenders: () => number;
}

export interface CanvasGridHandlers {
  readonly onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
  readonly onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void;
  readonly onPointerUp: (event: ReactPointerEvent<HTMLElement>) => void;
  readonly onPointerLeave: () => void;
  readonly onClick: (event: ReactMouseEvent<HTMLElement>) => void;
  readonly onContextMenu: (event: ReactMouseEvent<HTMLElement>) => void;
  readonly onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void;
}

export interface CanvasGridEngine {
  readonly handlers: CanvasGridHandlers;
  readonly handle: CanvasGridHandle;
  readonly refreshProps: () => void;
  readonly mount: () => () => void;
}

export function createCanvasGridEngine<Row>({
  getElements,
  getProps,
  getHostRenders,
}: CanvasGridEngineOptions<Row>): CanvasGridEngine {
  let wrapper!: HTMLElement;
  let viewport!: HTMLElement;
  let spacer!: HTMLElement;
  let canvas!: HTMLCanvasElement;
  let liveRegion!: HTMLElement;
  const intervals: number[] = [];

  let width = 0;
  let height = 0;
  let dpr = 1;
  let scrollTop = 0;
  let scrollLeft = 0;
  let hoverRow = -1;
  let active: CellPosition | null = null;
  let region: GridRegion | null = null;
  let reducedMotion = false;
  let isDirty = true;
  let isSpacerStale = true;
  let lastVersion = -1;
  let glowUntil = 0;
  let isDragging = false;
  let didDrag = false;
  let downX = 0;
  let downY = 0;
  let lastClickedRow = -1;
  let isInView = true;
  let rafId: number | null = null;
  let lastFrameAt = 0;
  let drawMs = 0;
  let visibleRows = 0;
  let cellsPainted = 0;
  let theme: CanvasGridTheme | null = null;
  let layout: GridLayout = { columns: [], totalWidth: 0, frozenWidth: 0 };
  let layoutSource: readonly [readonly CanvasGridColumn<Row>[], number, boolean, number] | null = null;
  let boundStore: CanvasGridStore<Row> | null = null;
  let unsubscribeRowCount: (() => void) | null = null;
  let context: CanvasRenderingContext2D | null = null;

  const getRowHeight = (): number => getProps().rowHeight ?? DEFAULT_ROW_HEIGHT;
  const getStore = (): CanvasGridStore<Row> => getProps().store;
  const markDirty = (): void => {
    isDirty = true;
  };
  const markSpacerStale = (): void => {
    isSpacerStale = true;
    isDirty = true;
  };

  function getContentHeightNow(): number {
    return getContentHeight({
      rowCount: getStore().getRowCount(),
      rowHeight: getRowHeight(),
      headerHeight: getRowHeight(),
    });
  }

  function getVirtualTop(): number {
    return scrollTopToVirtualTop({
      scrollTop,
      contentHeight: getContentHeightNow(),
      clientHeight: height,
    });
  }

  function syncSpacer(): void {
    spacer.style.height = `${getSpacerHeight(getContentHeightNow())}px`;
    spacer.style.width = `${layout.totalWidth}px`;
    isSpacerStale = false;
  }

  function rebuildLayoutIfNeeded(): void {
    const props = getProps();
    const source = [
      props.columns,
      props.numFrozenColumns ?? DEFAULT_FROZEN_COLUMNS,
      props.enableRowSelection ?? false,
      getRowHeight(),
    ] as const;
    const previous = layoutSource;
    const isSame =
      previous !== null &&
      previous[0] === source[0] &&
      previous[1] === source[1] &&
      previous[2] === source[2] &&
      previous[3] === source[3];

    if (isSame) return;

    layoutSource = source;
    layout = buildLayout({
      columns: props.columns,
      numFrozenColumns: source[1],
      enableRowSelection: source[2],
    });
    markSpacerStale();
  }

  function bindStoreIfNeeded(): void {
    const store = getStore();

    if (store === boundStore) return;

    unsubscribeRowCount?.();
    boundStore = store;
    unsubscribeRowCount = store.subscribeRowCount(markSpacerStale);
    lastVersion = -1;
    active = null;
    region = null;
    markSpacerStale();
  }

  function applyCanvasSize(): void {
    dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    markDirty();
  }

  function measure(): void {
    width = viewport.clientWidth;
    height = viewport.clientHeight;
    applyCanvasSize();
  }

  function handleScroll(): void {
    scrollTop = viewport.scrollTop;
    scrollLeft = viewport.scrollLeft;
    markDirty();
  }

  function recordInterval(interval: number): void {
    intervals.push(interval);
    if (intervals.length > FRAME_SAMPLE_COUNT) intervals.shift();
  }

  function dropOutOfRangeSelection(): void {
    const rowCount = getStore().getRowCount();

    if (active !== null && active.rowIndex >= rowCount) active = null;
    if (region !== null && (region.anchor.rowIndex >= rowCount || region.focus.rowIndex >= rowCount)) region = null;
    if (hoverRow >= rowCount) hoverRow = -1;
  }

  function paint(now: number): void {
    if (context === null || theme === null) return;

    const store = getStore();
    const rowHeight = getRowHeight();
    const startedAt = performance.now();
    const range = getVisibleRange({
      virtualTop: getVirtualTop(),
      clientHeight: height,
      headerHeight: rowHeight,
      rowHeight,
      rowCount: store.getRowCount(),
    });
    const painted = paintCanvasGrid({
      ctx: context,
      store,
      layout,
      columns: getProps().columns,
      theme,
      rowHeight,
      headerHeight: rowHeight,
      range,
      checkboxState: getCheckboxState(store),
      state: {
        width,
        height,
        dpr,
        scrollLeft,
        virtualTop: getVirtualTop(),
        hoverRow,
        active,
        region,
        reducedMotion,
        now,
      },
    });
    const elapsed = performance.now() - startedAt;

    drawMs = drawMs === 0 ? elapsed : drawMs * DRAW_MS_SMOOTHING + elapsed * (1 - DRAW_MS_SMOOTHING);
    cellsPainted += painted;
    visibleRows = Math.max(0, range.last - range.first + 1);
    isDirty = false;
  }

  function frame(): void {
    rafId = requestAnimationFrame(frame);

    const now = performance.now();
    const store = getStore();
    const rowHeight = getRowHeight();

    if (lastFrameAt > 0) recordInterval(now - lastFrameAt);
    lastFrameAt = now;

    const before = getVisibleRange({
      virtualTop: getVirtualTop(),
      clientHeight: height,
      headerHeight: rowHeight,
      rowHeight,
      rowCount: store.getRowCount(),
    });

    getProps().onBeforePaint?.({ now, firstVisibleRow: before.first, lastVisibleRow: before.last });

    const version = store.getVersion();

    if (version !== lastVersion) {
      lastVersion = version;
      glowUntil = now + GLOW_DURATION_MS;
      dropOutOfRangeSelection();
      isDirty = true;
    }

    if (isSpacerStale) syncSpacer();
    if (now < glowUntil) isDirty = true;
    if (isDirty) paint(now);
  }

  function refreshLoop(): void {
    const shouldRun = isInView && !document.hidden;

    if (shouldRun && rafId === null) {
      lastFrameAt = 0;
      isDirty = true;
      rafId = requestAnimationFrame(frame);
    } else if (!shouldRun && rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function refreshProps(): void {
    rebuildLayoutIfNeeded();
    bindStoreIfNeeded();
    markDirty();
  }

  function getLocalPoint(event: { clientX: number; clientY: number }): { x: number; y: number } {
    const rect = viewport.getBoundingClientRect();

    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function isInsideClientArea(point: { x: number; y: number }): boolean {
    return point.x >= 0 && point.y >= 0 && point.x < width && point.y < height;
  }

  function hitTest(point: { x: number; y: number }): HitResult {
    return hitTestGrid({
      x: point.x,
      y: point.y,
      layout,
      scrollLeft,
      virtualTop: getVirtualTop(),
      headerHeight: getRowHeight(),
      rowHeight: getRowHeight(),
      rowCount: getStore().getRowCount(),
    });
  }

  function toPosition(hit: HitResult): CellPosition | null {
    if (hit.zone !== 'cell' || hit.column === null || hit.column.isCheckbox) return null;

    return { rowIndex: hit.rowIndex, dataIndex: hit.column.dataIndex };
  }

  function buildCellInfo({
    rowIndex,
    column,
  }: {
    rowIndex: number;
    column: GridLayoutColumn;
  }): CanvasGridCellInfo<Row> {
    const store = getStore();
    const rowId = store.getRowIdAt(rowIndex);

    return { rowIndex, rowId, row: store.getRow(rowId), columnId: column.id };
  }

  function scrollPositionIntoView(position: CellPosition): void {
    const rowHeight = getRowHeight();
    const contentHeight = getContentHeightNow();
    const target = computeScrollTarget({
      position,
      layout,
      dataColumnLayoutIndex: layout.columns.findIndex((column) => column.dataIndex === position.dataIndex),
      virtualTop: getVirtualTop(),
      scrollLeft,
      clientWidth: width,
      clientHeight: height,
      headerHeight: rowHeight,
      rowHeight,
    });

    scrollTop = virtualTopToScrollTop({ virtualTop: target.virtualTop, contentHeight, clientHeight: height });
    scrollLeft = target.scrollLeft;
    viewport.scrollTop = scrollTop;
    viewport.scrollLeft = scrollLeft;
    markDirty();
  }

  function announce(position: CellPosition): void {
    const column = getProps().columns[position.dataIndex];

    if (column === undefined) return;

    const store = getStore();
    const row = store.getRow(store.getRowIdAt(position.rowIndex));
    const text = column.getText?.(row) ?? '';
    const prefix = `Row ${position.rowIndex + 1}, ${column.header}`;

    liveRegion.textContent = text === '' ? prefix : `${prefix}, ${text}`;
  }

  function getCopyBounds(): RegionBounds | null {
    if (region !== null) return getRegionBounds(region);
    if (active === null) return null;

    return getRegionBounds(collapseRegion(active));
  }

  async function copySelection(): Promise<void> {
    const bounds = getCopyBounds();

    if (bounds === null) return;

    await navigator.clipboard.writeText(buildTsv({ store: getStore(), columns: getProps().columns, bounds }));
  }

  function handleSelectionClick({ hit, shiftKey }: { hit: HitResult; shiftKey: boolean }): void {
    const store = getStore();

    if (hit.zone === 'header') {
      if (store.getSelectedIds().size === 0) selectAllRows(store);
      else store.setSelectedIds([]);

      return;
    }

    const rowId = store.getRowIdAt(hit.rowIndex);

    if (shiftKey && lastClickedRow >= 0) {
      addRowIds({ store, rowIds: collectRowIds({ store, from: lastClickedRow, to: hit.rowIndex }) });
    } else {
      toggleRowId({ store, rowId });
    }

    lastClickedRow = hit.rowIndex;
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLElement>): void {
    const point = getLocalPoint(event);

    if (event.button !== 0 || !isInsideClientArea(point)) return;

    const position = toPosition(hitTest(point));

    didDrag = false;

    if (position === null) return;

    if (event.shiftKey) {
      region = extendRegion({ region: region ?? (active ? collapseRegion(active) : null), focus: position });
      active = active ?? position;
    } else {
      active = position;
      region = collapseRegion(position);
    }

    isDragging = true;
    downX = point.x;
    downY = point.y;

    if (typeof viewport.setPointerCapture === 'function') viewport.setPointerCapture(event.pointerId);

    markDirty();
  }

  function updateDrag(point: { x: number; y: number }): void {
    const position = toPosition(hitTest(point));

    if (position === null || region === null) return;

    const moved = Math.hypot(point.x - downX, point.y - downY) > DRAG_THRESHOLD_PX;

    if (moved) didDrag = true;

    region = { anchor: region.anchor, focus: position };
    markDirty();
  }

  function updateHover(point: { x: number; y: number }): void {
    const hit = isInsideClientArea(point) ? hitTest(point) : null;
    const next = hit !== null && hit.zone === 'cell' ? hit.rowIndex : -1;

    if (next === hoverRow) return;

    hoverRow = next;
    markDirty();
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLElement>): void {
    const point = getLocalPoint(event);

    if (isDragging) updateDrag(point);

    updateHover(point);
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLElement>): void {
    if (!isDragging) return;

    isDragging = false;

    if (typeof viewport.releasePointerCapture === 'function' && viewport.hasPointerCapture?.(event.pointerId)) {
      viewport.releasePointerCapture(event.pointerId);
    }
  }

  function handlePointerLeave(): void {
    if (hoverRow === -1) return;

    hoverRow = -1;
    markDirty();
  }

  function handleClick(event: ReactMouseEvent<HTMLElement>): void {
    const point = getLocalPoint(event);

    if (!isInsideClientArea(point)) return;

    const hit = hitTest(point);
    const wasDrag = didDrag;

    didDrag = false;

    if (hit.column?.isCheckbox && hit.zone !== 'none') {
      handleSelectionClick({ hit, shiftKey: event.shiftKey });
      return;
    }

    if (wasDrag || hit.zone !== 'cell' || hit.column === null) return;

    getProps().onCellClick?.(buildCellInfo({ rowIndex: hit.rowIndex, column: hit.column }), event);
  }

  function handleContextMenu(event: ReactMouseEvent<HTMLElement>): void {
    const { onCellContextMenu } = getProps();
    const point = getLocalPoint(event);
    const hit = isInsideClientArea(point) ? hitTest(point) : null;
    const position = hit === null ? null : toPosition(hit);

    if (hit === null || position === null || hit.column === null) {
      onCellContextMenu?.(null, event);
      return;
    }

    if (!isInsideRegion({ region, position })) {
      active = position;
      region = collapseRegion(position);
      markDirty();
    }

    onCellContextMenu?.(buildCellInfo({ rowIndex: hit.rowIndex, column: hit.column }), event);
  }

  function moveWithKey({ event }: { event: ReactKeyboardEvent<HTMLElement> }): void {
    const store = getStore();
    const rowHeight = getRowHeight();
    const origin = event.shiftKey ? (region?.focus ?? active) : active;
    const next = computeNextPosition({
      key: event.key,
      isModified: event.ctrlKey || event.metaKey,
      position: origin,
      rowCount: store.getRowCount(),
      columnCount: getProps().columns.length,
      pageRows: Math.max(1, Math.floor((height - rowHeight) / rowHeight) - PAGE_KEYS_OVERSCAN_ROWS),
    });

    if (event.shiftKey) {
      const anchor = region?.anchor ?? active ?? next;
      region = { anchor, focus: next };
      active = active ?? anchor;
    } else {
      active = next;
      region = collapseRegion(next);
    }

    scrollPositionIntoView(next);
    announce(next);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLElement>): void {
    const store = getStore();
    const isModified = event.ctrlKey || event.metaKey;

    if (getProps().columns.length === 0 || store.getRowCount() === 0) return;

    if (isModified && event.key.toLowerCase() === 'c') {
      event.preventDefault();
      void copySelection();
      return;
    }

    if (event.key === ' ' && active !== null) {
      event.preventDefault();
      toggleRowId({ store, rowId: store.getRowIdAt(active.rowIndex) });
      lastClickedRow = active.rowIndex;
      return;
    }

    if (!isMoveKey(event.key)) return;

    event.preventDefault();
    moveWithKey({ event });
  }

  function scrollToRow(rowIndex: number): void {
    const rowHeight = getRowHeight();
    const target = computeScrollTarget({
      position: { rowIndex, dataIndex: 0 },
      layout,
      dataColumnLayoutIndex: -1,
      virtualTop: getVirtualTop(),
      scrollLeft,
      clientWidth: width,
      clientHeight: height,
      headerHeight: rowHeight,
      rowHeight,
    });

    scrollTop = virtualTopToScrollTop({
      virtualTop: target.virtualTop,
      contentHeight: getContentHeightNow(),
      clientHeight: height,
    });
    viewport.scrollTop = scrollTop;
    markDirty();
  }

  function getStats(): CanvasGridStats {
    const { fps, frameP95Ms } = computeFrameStats(intervals);

    return { fps, frameP95Ms, drawMs, visibleRows, cellsPainted, hostRenders: getHostRenders() };
  }

  function mount(): () => void {
    ({ wrapper, viewport, spacer, canvas, liveRegion } = getElements());
    context = canvas.getContext('2d', { alpha: false });
    reducedMotion = typeof window.matchMedia === 'function' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
    theme = resolveCanvasGridTheme({ host: wrapper });
    refreshProps();
    measure();
    syncSpacer();

    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    const intersectionObserver =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver((entries) => {
            isInView = entries.some((entry) => entry.isIntersecting);
            refreshLoop();
          });
    const unsubscribeTheme = subscribeToTheme(() => {
      theme = resolveCanvasGridTheme({ host: wrapper });
      markDirty();
    });

    resizeObserver?.observe(viewport);
    intersectionObserver?.observe(wrapper);
    viewport.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', measure);
    document.addEventListener('visibilitychange', refreshLoop);
    refreshLoop();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      unsubscribeTheme();
      unsubscribeRowCount?.();
      unsubscribeRowCount = null;
      boundStore = null;
      viewport.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', measure);
      document.removeEventListener('visibilitychange', refreshLoop);
    };
  }

  return {
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerLeave: handlePointerLeave,
      onClick: handleClick,
      onContextMenu: handleContextMenu,
      onKeyDown: handleKeyDown,
    },
    handle: { getStats, scrollToRow, copySelection },
    refreshProps,
    mount,
  };
}
