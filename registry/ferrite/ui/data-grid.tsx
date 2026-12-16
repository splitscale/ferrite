"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { KeyboardEvent, MouseEvent as ReactMouseEvent, PointerEvent, ReactNode } from 'react';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnSizingState,
  type SortingState,
  type Updater,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useCellValue } from '@/registry/ferrite/hooks/use-cell-value';
import { useCellFlash } from '@/registry/ferrite/hooks/use-cell-flash';
import { useVisibleRange } from '@/registry/ferrite/hooks/use-visible-range';
import { useRowIdAt } from '@/registry/ferrite/hooks/use-row-id-at';
import { useLazyWindow } from '@/registry/ferrite/hooks/use-lazy-window';
import type { CellStore } from '@/registry/ferrite/lib/cell-store';
import {
  DENSITY_ROW_HEIGHT,
  DEFAULT_COLUMN_WIDTH,
  DEFAULT_MIN_COLUMN_WIDTH,
  DEFAULT_HEIGHT,
  DEFAULT_PAGE_SIZE,
  DEFAULT_KEEP_RADIUS_PAGES,
  PRIMARY_MOUSE_BUTTON,
  HEADER_Z_INDEX,
  TAB_SEPARATOR,
  LINE_SEPARATOR,
  EMPTY_ROWS,
  SELECTION_COLUMN_WIDTH,
} from '@/registry/ferrite/lib/constants/data-grid';
import { isPrintableKey } from '@/registry/ferrite/lib/helpers/keyboard';
import { frozenStyle } from '@/registry/ferrite/lib/helpers/layout';
import { headerCheckboxState, loadedRowIdsInRange } from '@/registry/ferrite/lib/helpers/selection';
import { normalizeRegion, regionContains } from '@/registry/ferrite/lib/helpers/region';
import type { VisibleRange } from '@/registry/ferrite/lib/types/visible-range';
import type { EditState } from '@/registry/ferrite/lib/types/edit';
import type { ColumnLayout } from '@/registry/ferrite/lib/types/layout';
import type { FetchPage } from '@/registry/ferrite/lib/types/lazy-window';
import type { CellPosition, SelectionRegion } from '@/registry/ferrite/lib/types/region';

export interface CellContextMenuInfo {
  rowIndex: number;
  rowId: string | undefined;
  columnId: string;
  regions: SelectionRegion[];
}

interface DataGridColumnBase {
  header: string;
  align?: 'left' | 'right';
  width?: number;
}

export interface DataGridValueColumn<T extends Record<string, unknown>> extends DataGridColumnBase {
  id: keyof T & string;
  display?: false;
  sortable?: boolean;
  editable?: boolean;
  flashOnChange?: boolean;
  formatCopy?: (value: T[keyof T]) => string;
  renderCell?: (value: T[keyof T], rowId: string, store: CellStore<T>) => ReactNode;
}

export interface DataGridDisplayColumn<T extends Record<string, unknown>> extends DataGridColumnBase {
  id: string;
  display: true;
  sortable?: false;
  editable?: false;
  renderRow: (rowId: string, store: CellStore<T>) => ReactNode;
}

export type DataGridColumn<T extends Record<string, unknown>> =
  | DataGridValueColumn<T>
  | DataGridDisplayColumn<T>;

export interface DataGridProps<T extends Record<string, unknown>> {
  totalCount: number;
  columns: DataGridColumn<T>[];
  store: CellStore<T>;
  fetchPage: FetchPage<T>;
  rowHeight?: number;
  density?: 'compact' | 'comfortable';
  height?: number;
  pageSize?: number;
  keepRadiusPages?: number;
  sorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  selectedIds?: ReadonlySet<string>;
  onSelectedIdsChange?: (selectedIds: Set<string>) => void;
  emptyState?: ReactNode;
  errorState?: (error: unknown, retry: () => void) => ReactNode;
  initialRect?: { width: number; height: number };
  ariaLabel?: string;
  numFrozenColumns?: number;
  enableColumnResizing?: boolean;
  onColumnWidthChanged?: (columnId: string, width: number) => void;
  minColumnWidth?: number;
  selectionRegions?: SelectionRegion[];
  onSelection?: (regions: SelectionRegion[]) => void;
  onCellEdit?: (rowId: string, columnId: string, nextValue: string) => void;
  onCellContextMenu?: (event: ReactMouseEvent<HTMLElement>, info: CellContextMenuInfo) => void;
  enableRowSelection?: boolean;
  onVisibleRangeChange?: (range: VisibleRange) => void;
}

interface EditHandlers {
  onCommit: (value: string) => void;
  onBlurCommit: (value: string) => void;
  onCancel: () => void;
}

interface CellEditorProps extends EditHandlers {
  initial: string;
  isTyped: boolean;
  isRight: boolean;
}

function CellEditor({ initial, isTyped, isRight, onCommit, onBlurCommit, onCancel }: CellEditorProps) {
  const ref = useRef<HTMLInputElement>(null);
  const isDone = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.focus();
    if (isTyped) node.setSelectionRange(node.value.length, node.value.length);
    else node.select();
  }, [isTyped]);

  const finish = (action: () => void) => {
    if (isDone.current) return;
    isDone.current = true;
    action();
  };

  const currentValue = () => ref.current?.value ?? initial;

  return (
    <input
      ref={ref}
      defaultValue={initial}
      aria-label="Edit cell"
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          finish(() => onCommit(currentValue()));
        } else if (event.key === 'Escape') {
          event.preventDefault();
          finish(onCancel);
        }
      }}
      onBlur={() => finish(() => onBlurCommit(currentValue()))}
      className={`h-full w-full border border-primary bg-surface-raised px-2 text-body-sm text-fg outline-none ${
        isRight ? 'text-right font-mono tabular' : ''
      }`}
    />
  );
}

function CellSkeleton({ isRight }: { isRight: boolean }) {
  return (
    <div className={`flex h-full items-center px-2 ${isRight ? 'justify-end' : ''}`}>
      <div className="h-3 w-3/4 animate-pulse rounded-xs bg-surface-hover" />
    </div>
  );
}

interface DataGridDisplayCellContentProps<T extends Record<string, unknown>> {
  store: CellStore<T>;
  rowId: string | undefined;
  column: DataGridDisplayColumn<T>;
}

const DataGridDisplayCellContent = React.memo(function DataGridDisplayCellContent<
  T extends Record<string, unknown>,
>({ store, rowId, column }: DataGridDisplayCellContentProps<T>) {
  if (rowId === undefined) return <CellSkeleton isRight={column.align === 'right'} />;
  return (
    <div
      className={`flex h-full items-center truncate px-2 text-body-sm text-fg ${
        column.align === 'right' ? 'justify-end' : 'justify-start'
      }`}
    >
      {column.renderRow(rowId, store)}
    </div>
  );
}) as <T extends Record<string, unknown>>(
  props: DataGridDisplayCellContentProps<T>
) => React.ReactElement;

interface DataGridCellContentProps<T extends Record<string, unknown>> {
  store: CellStore<T>;
  rowId: string | undefined;
  column: DataGridValueColumn<T>;
  isEditing: boolean;
  editInitial: string | undefined;
  editHandlers: EditHandlers;
}

const DataGridCellContent = React.memo(function DataGridCellContent<
  T extends Record<string, unknown>,
>({ store, rowId, column, isEditing, editInitial, editHandlers }: DataGridCellContentProps<T>) {
  const value = useCellValue(store, rowId, column.id);
  const flashCount = useCellFlash({ rowId, value, enabled: column.flashOnChange === true });
  const isRight = column.align === 'right';

  if (rowId === undefined || value === undefined) {
    return <CellSkeleton isRight={isRight} />;
  }

  if (isEditing) {
    return (
      <CellEditor
        initial={editInitial ?? String(value)}
        isTyped={editInitial !== undefined}
        isRight={isRight}
        {...editHandlers}
      />
    );
  }

  return (
    <>
      <div
        className={`flex h-full items-center truncate px-2 text-body-sm text-fg ${
          isRight ? 'justify-end font-mono tabular' : 'justify-start'
        }`}
      >
        {column.renderCell ? column.renderCell(value as T[keyof T], rowId, store) : String(value)}
      </div>
      {flashCount > 0 && (
        <span
          key={flashCount}
          aria-hidden="true"
          data-slot="data-grid-cell-flash"
          className="pointer-events-none absolute inset-0 animate-cell-flash motion-reduce:animate-none"
        />
      )}
    </>
  );
}) as <T extends Record<string, unknown>>(props: DataGridCellContentProps<T>) => React.ReactElement;

interface RowHandlers extends EditHandlers {
  onCellMouseDown: (event: ReactMouseEvent<HTMLElement>, position: CellPosition) => void;
  onCellMouseEnter: (position: CellPosition) => void;
  onCellDoubleClick: (position: CellPosition) => void;
  onCellContextMenu: (event: ReactMouseEvent<HTMLElement>, position: CellPosition) => void;
  onRowCheckboxClick: (index: number, isRange: boolean) => void;
}

interface DataGridRowProps<T extends Record<string, unknown>> {
  store: CellStore<T>;
  columns: DataGridColumn<T>[];
  layout: ColumnLayout[];
  totalWidth: number;
  index: number;
  top: number;
  height: number;
  selectedIds: ReadonlySet<string>;
  activeCol: number;
  editingCol: number;
  editInitial: string | undefined;
  handlers: RowHandlers;
  hasSelectionColumn: boolean;
}

const DataGridRow = React.memo(function DataGridRow<T extends Record<string, unknown>>({
  store,
  columns,
  layout,
  totalWidth,
  index,
  top,
  height,
  selectedIds,
  activeCol,
  editingCol,
  editInitial,
  handlers,
  hasSelectionColumn,
}: DataGridRowProps<T>) {
  const columnOffset = hasSelectionColumn ? 1 : 0;
  const rowId = useRowIdAt(store, index);
  const isSelected = rowId !== undefined && selectedIds.has(rowId);
  const { onCommit, onBlurCommit, onCancel } = handlers;
  const editHandlers = useMemo(
    () => ({ onCommit, onBlurCommit, onCancel }),
    [onCommit, onBlurCommit, onCancel]
  );

  return (
    <div
      role="row"
      data-slot="data-grid-row"
      aria-rowindex={index + 2}
      aria-selected={isSelected}
      className={`absolute left-0 flex select-none border-b border-border ${
        isSelected ? 'bg-surface-selected' : 'hover:bg-surface-hover'
      }`}
      style={{ top, height, width: totalWidth }}
    >
      {hasSelectionColumn && (
        <div
          role="gridcell"
          data-slot="data-grid-selection-cell"
          aria-colindex={1}
          className={`flex h-full shrink-0 items-center justify-center border-r ${
            isSelected ? 'bg-surface-selected' : 'bg-surface'
          } ${layout[0]!.isLastFrozen ? 'border-border-strong' : 'border-border'}`}
          style={{ width: layout[0]!.width, ...frozenStyle(layout[0]!) }}
        >
          <input
            type="checkbox"
            readOnly
            aria-label="Select row"
            checked={isSelected}
            disabled={rowId === undefined}
            onClick={(event) => handlers.onRowCheckboxClick(index, event.shiftKey)}
            className="size-4 cursor-pointer accent-primary"
          />
        </div>
      )}
      {columns.map((column, columnIndex) => {
        const cellLayout = layout[columnIndex + columnOffset]!;
        const isActive = activeCol === columnIndex;
        const isEditing = editingCol === columnIndex;
        const position = { row: index, col: columnIndex };
        return (
          <div
            key={column.id}
            role="gridcell"
            data-slot="data-grid-cell"
            aria-colindex={columnIndex + 1 + columnOffset}
            data-active={isActive || undefined}
            onMouseDown={(event) => handlers.onCellMouseDown(event, position)}
            onMouseEnter={() => handlers.onCellMouseEnter(position)}
            onDoubleClick={() => handlers.onCellDoubleClick(position)}
            onContextMenu={(event) => handlers.onCellContextMenu(event, position)}
            className={`relative h-full shrink-0 cursor-cell border-r ${
              cellLayout.isLastFrozen ? 'border-border-strong' : 'border-border'
            } ${cellLayout.isFrozen ? 'bg-surface' : ''} ${
              isActive ? 'outline outline-2 -outline-offset-2 outline-focus' : ''
            }`}
            style={{ width: cellLayout.width, ...frozenStyle(cellLayout) }}
          >
            {column.display === true ? (
              <DataGridDisplayCellContent store={store} rowId={rowId} column={column} />
            ) : (
              <DataGridCellContent
                store={store}
                rowId={rowId}
                column={column}
                isEditing={isEditing}
                editInitial={isEditing ? editInitial : undefined}
                editHandlers={editHandlers}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}) as <T extends Record<string, unknown>>(props: DataGridRowProps<T>) => React.ReactElement;

interface SelectAllCheckboxProps<T extends Record<string, unknown>> {
  store: CellStore<T>;
  selectedIds: ReadonlySet<string>;
  onToggle: () => void;
}

const SelectAllCheckbox = React.memo(function SelectAllCheckbox<
  T extends Record<string, unknown>,
>({ store, selectedIds, onToggle }: SelectAllCheckboxProps<T>) {
  useSyncExternalStore(store.subscribeLoaded, store.getLoadedRowCount, store.getLoadedRowCount);
  const { isChecked, isIndeterminate } = headerCheckboxState(store, selectedIds);
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = isIndeterminate;
  }, [isIndeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      readOnly
      aria-label="Select all rows"
      checked={isChecked}
      onClick={onToggle}
      className="size-4 cursor-pointer accent-primary"
    />
  );
}) as <T extends Record<string, unknown>>(props: SelectAllCheckboxProps<T>) => React.ReactElement;

export function DataGrid<T extends Record<string, unknown>>({
  totalCount,
  columns,
  store,
  fetchPage,
  rowHeight,
  density = 'compact',
  height = DEFAULT_HEIGHT,
  pageSize = DEFAULT_PAGE_SIZE,
  keepRadiusPages = DEFAULT_KEEP_RADIUS_PAGES,
  sorting: controlledSorting,
  onSortingChange,
  selectedIds: controlledSelectedIds,
  onSelectedIdsChange,
  emptyState,
  errorState,
  initialRect,
  ariaLabel,
  numFrozenColumns = 0,
  enableColumnResizing = true,
  onColumnWidthChanged,
  minColumnWidth = DEFAULT_MIN_COLUMN_WIDTH,
  selectionRegions: controlledRegions,
  onSelection,
  onCellEdit,
  onCellContextMenu,
  enableRowSelection = false,
  onVisibleRangeChange,
}: DataGridProps<T>) {
  const columnOffset = enableRowSelection ? 1 : 0;
  const lastCheckedRowRef = useRef<number | null>(null);
  const resolvedRowHeight = rowHeight ?? DENSITY_ROW_HEIGHT[density];
  const scrollRef = useRef<HTMLDivElement>(null);

  const [internalSorting, setInternalSorting] = useState<SortingState>([]);
  const sorting = controlledSorting ?? internalSorting;

  const [internalSelectedIds, setInternalSelectedIds] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  const selectedIds = controlledSelectedIds ?? internalSelectedIds;

  const [active, setActive] = useState<CellPosition>({ row: 0, col: 0 });
  const anchorRef = useRef<CellPosition>({ row: 0, col: 0 });
  const isDraggingRef = useRef(false);
  const [editing, setEditing] = useState<EditState | null>(null);
  const [internalRegions, setInternalRegions] = useState<SelectionRegion[]>([]);
  const regions = controlledRegions ?? internalRegions;
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({});

  const visibleCount = Math.max(1, Math.ceil(height / resolvedRowHeight));
  const overscan = Math.ceil(visibleCount / 2);

  const virtualizer = useVirtualizer({
    count: totalCount,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => resolvedRowHeight,
    overscan,
    initialRect,
    scrollPaddingStart: resolvedRowHeight,
  });

  const virtualItems = virtualizer.getVirtualItems();
  const firstVisible = virtualItems[0]?.index ?? 0;

  useVisibleRange({ range: virtualizer.range, onChange: onVisibleRangeChange });

  const { error, retry } = useLazyWindow({
    store,
    start: firstVisible,
    visibleCount,
    totalCount,
    pageSize,
    keepRadiusPages,
    protectedIds: selectedIds,
    fetchPage,
  });

  const columnDefs = useMemo<ColumnDef<unknown>[]>(
    () =>
      columns.map((column) => ({
        id: column.id,
        accessorFn: () => undefined,
        header: column.header,
        enableSorting: column.display === true ? false : (column.sortable ?? false),
        enableResizing: enableColumnResizing,
        size: column.width ?? DEFAULT_COLUMN_WIDTH,
        minSize: minColumnWidth,
      })),
    [columns, enableColumnResizing, minColumnWidth]
  );

  const setRegions = useCallback(
    (next: SelectionRegion[]) => {
      if (controlledRegions === undefined) setInternalRegions(next);
      onSelection?.(next);
    },
    [controlledRegions, onSelection]
  );

  const handleSortingChange = useCallback(
    (updater: Updater<SortingState>) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater;
      if (controlledSorting === undefined) setInternalSorting(next);
      store.clearAll();
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
      virtualizer.scrollToOffset(0);
      setActive({ row: 0, col: 0 });
      anchorRef.current = { row: 0, col: 0 };
      setEditing(null);
      onSortingChange?.(next);
    },
    [sorting, controlledSorting, store, virtualizer, onSortingChange]
  );

  const table = useReactTable({
    data: EMPTY_ROWS,
    columns: columnDefs,
    state: { sorting, columnSizing },
    manualSorting: true,
    sortDescFirst: false,
    onSortingChange: handleSortingChange,
    onColumnSizingChange: setColumnSizing,
    getCoreRowModel: getCoreRowModel(),
  });

  const widths = table.getAllLeafColumns().map((column) => column.getSize());
  const layoutWidths = enableRowSelection ? [SELECTION_COLUMN_WIDTH, ...widths] : widths;
  const widthsKey = layoutWidths.join(',');
  const frozenCount = Math.max(0, Math.min(numFrozenColumns, columns.length));

  const frozenTotal = frozenCount + columnOffset;

  const layout = useMemo<ColumnLayout[]>(() => {
    let left = 0;
    return widthsKey.split(',').map((raw, index) => {
      const width = Number(raw);
      const entry = {
        width,
        left,
        isFrozen: index < frozenTotal,
        isLastFrozen: frozenTotal > 0 && index === frozenTotal - 1,
      };
      left += width;
      return entry;
    });
  }, [widthsKey, frozenTotal]);

  const totalWidth = layout.reduce((sum, entry) => sum + entry.width, 0);

  const toggleRowId = useCallback(
    (rowId: string | undefined) => {
      if (rowId === undefined) return;
      const next = new Set(selectedIds);
      if (next.has(rowId)) next.delete(rowId);
      else next.add(rowId);
      if (controlledSelectedIds === undefined) setInternalSelectedIds(next);
      onSelectedIdsChange?.(next);
    },
    [selectedIds, controlledSelectedIds, onSelectedIdsChange]
  );

  const commitSelection = useCallback(
    (next: Set<string>) => {
      if (controlledSelectedIds === undefined) setInternalSelectedIds(next);
      onSelectedIdsChange?.(next);
    },
    [controlledSelectedIds, onSelectedIdsChange]
  );

  const toggleAllLoaded = useCallback(() => {
    const { isChecked } = headerCheckboxState(store, selectedIds);
    commitSelection(isChecked ? new Set() : new Set([...selectedIds, ...store.getLoadedRowIds()]));
  }, [store, selectedIds, commitSelection]);

  const clickRowCheckbox = useCallback(
    (index: number, isRange: boolean) => {
      const anchor = lastCheckedRowRef.current;
      lastCheckedRowRef.current = index;
      if (isRange && anchor !== null) {
        commitSelection(new Set([...selectedIds, ...loadedRowIdsInRange(store, [anchor, index])]));
        return;
      }
      toggleRowId(store.getRowIdAt(index));
    },
    [store, selectedIds, commitSelection, toggleRowId]
  );

  const scrollColumnIntoView = useCallback(
    (col: number) => {
      const node = scrollRef.current;
      const entry = layout[col + columnOffset];
      if (!node || !entry || entry.isFrozen) return;
      const lastFrozen = layout[frozenTotal - 1];
      const frozenWidth = lastFrozen ? lastFrozen.left + lastFrozen.width : 0;
      if (entry.left < node.scrollLeft + frozenWidth) {
        node.scrollLeft = entry.left - frozenWidth;
      } else if (entry.left + entry.width > node.scrollLeft + node.clientWidth) {
        node.scrollLeft = entry.left + entry.width - node.clientWidth;
      }
    },
    [layout, frozenTotal, columnOffset]
  );

  const clampPosition = useCallback(
    ({ row, col }: CellPosition): CellPosition => ({
      row: Math.min(Math.max(0, row), totalCount - 1),
      col: Math.min(Math.max(0, col), columns.length - 1),
    }),
    [totalCount, columns.length]
  );

  const revealAndSelect = useCallback(
    (position: CellPosition) => {
      setActive(position);
      setRegions([normalizeRegion(anchorRef.current, position)]);
      virtualizer.scrollToIndex(position.row);
      scrollColumnIntoView(position.col);
    },
    [setRegions, virtualizer, scrollColumnIntoView]
  );

  const focusCell = useCallback(
    (target: CellPosition) => {
      const position = clampPosition(target);
      anchorRef.current = position;
      revealAndSelect(position);
    },
    [clampPosition, revealAndSelect]
  );

  const extendRegionTo = useCallback(
    (target: CellPosition) => revealAndSelect(clampPosition(target)),
    [clampPosition, revealAndSelect]
  );

  const copyRegion = useCallback(() => {
    const region = regions[regions.length - 1] ?? normalizeRegion(active, active);
    const rowIndices = Array.from(
      { length: region.rows[1] - region.rows[0] + 1 },
      (_, offset) => region.rows[0] + offset
    );
    const colIndices = Array.from(
      { length: region.cols[1] - region.cols[0] + 1 },
      (_, offset) => region.cols[0] + offset
    );
    const text = rowIndices
      .map((row) => {
        const rowId = store.getRowIdAt(row);
        return colIndices
          .map((col) => {
            const column = columns[col];
            if (!column || column.display === true) return '';
            const value = store.getCell(rowId, column.id);
            if (value === undefined) return '';
            return column.formatCopy ? column.formatCopy(value as T[keyof T]) : String(value);
          })
          .join(TAB_SEPARATOR);
      })
      .join(LINE_SEPARATOR);
    void navigator.clipboard?.writeText(text);
  }, [regions, active, store, columns]);

  const startEdit = useCallback(
    (position: CellPosition, initial: string | undefined) => {
      const isEditable =
        columns[position.col]?.editable === true && store.getRowIdAt(position.row) !== undefined;
      if (isEditable) setEditing({ ...position, initial });
      return isEditable;
    },
    [columns, store]
  );

  const latest = useRef({
    editing,
    regions,
    columns,
    onCellEdit,
    onCellContextMenu,
    focusCell,
    extendRegionTo,
    startEdit,
    setRegions,
    clickRowCheckbox,
  });
  latest.current = {
    editing,
    regions,
    columns,
    onCellEdit,
    onCellContextMenu,
    focusCell,
    extendRegionTo,
    startEdit,
    setRegions,
    clickRowCheckbox,
  };

  const handlers = useMemo<RowHandlers>(() => {
    const finishEdit = (value: string | null) => {
      const current = latest.current;
      const target = current.editing;
      setEditing(null);
      if (!target || value === null) return;
      const rowId = store.getRowIdAt(target.row);
      if (rowId !== undefined) {
        current.onCellEdit?.(rowId, current.columns[target.col]!.id, value);
      }
    };
    const focusGrid = () => scrollRef.current?.focus();

    return {
      onCellMouseDown: (event, position) => {
        const isInsideEditor = (event.target as HTMLElement).tagName === 'INPUT';
        if (event.button !== PRIMARY_MOUSE_BUTTON || isInsideEditor) return;
        isDraggingRef.current = true;
        if (event.shiftKey) latest.current.extendRegionTo(position);
        else latest.current.focusCell(position);
      },
      onCellMouseEnter: (position) => {
        if (isDraggingRef.current) latest.current.extendRegionTo(position);
      },
      onRowCheckboxClick: (index, isRange) => latest.current.clickRowCheckbox(index, isRange),
      onCellDoubleClick: (position) => {
        latest.current.startEdit(position, undefined);
      },
      onCellContextMenu: (event, position) => {
        const current = latest.current;
        let nextRegions = current.regions;
        if (!nextRegions.some((region) => regionContains(region, position))) {
          anchorRef.current = position;
          setActive(position);
          nextRegions = [normalizeRegion(position, position)];
          current.setRegions(nextRegions);
        }
        current.onCellContextMenu?.(event, {
          rowIndex: position.row,
          rowId: store.getRowIdAt(position.row),
          columnId: current.columns[position.col]!.id,
          regions: nextRegions,
        });
      },
      onCommit: (value) => {
        finishEdit(value);
        focusGrid();
      },
      onBlurCommit: finishEdit,
      onCancel: () => {
        finishEdit(null);
        focusGrid();
      },
    };
  }, [store]);

  useEffect(() => {
    const stopDragging = () => {
      isDraggingRef.current = false;
    };
    window.addEventListener('mouseup', stopDragging);
    return () => window.removeEventListener('mouseup', stopDragging);
  }, []);

  const moveFocus = (target: CellPosition, event: KeyboardEvent<HTMLElement>) => {
    if (event.shiftKey) extendRegionTo(target);
    else focusCell(target);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (totalCount === 0 || event.target !== event.currentTarget) return;
    const pageSizeRows = Math.max(1, visibleCount - 1);
    const hasModifier = event.ctrlKey || event.metaKey;
    const lastCol = columns.length - 1;
    const { row, col } = active;

    if (hasModifier && event.key.toLowerCase() === 'c') {
      copyRegion();
      event.preventDefault();
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        moveFocus({ row: row + 1, col }, event);
        break;
      case 'ArrowUp':
        moveFocus({ row: row - 1, col }, event);
        break;
      case 'ArrowRight':
        moveFocus({ row, col: col + 1 }, event);
        break;
      case 'ArrowLeft':
        moveFocus({ row, col: col - 1 }, event);
        break;
      case 'Home':
        moveFocus({ row: hasModifier ? 0 : row, col: 0 }, event);
        break;
      case 'End':
        moveFocus({ row: hasModifier ? totalCount - 1 : row, col: lastCol }, event);
        break;
      case 'PageDown':
        moveFocus({ row: row + pageSizeRows, col }, event);
        break;
      case 'PageUp':
        moveFocus({ row: row - pageSizeRows, col }, event);
        break;
      case ' ':
        toggleRowId(store.getRowIdAt(row));
        break;
      case 'Enter':
        if (!startEdit(active, undefined)) toggleRowId(store.getRowIdAt(row));
        break;
      case 'F2':
        startEdit(active, undefined);
        break;
      default:
        if (!isPrintableKey(event) || !startEdit(active, event.key)) return;
    }
    event.preventDefault();
  };

  const startResize = (event: PointerEvent<HTMLElement>, index: number) => {
    event.preventDefault();
    event.stopPropagation();
    const target = event.currentTarget;
    const startX = event.clientX;
    const startWidth = widths[index]!;
    const columnId = columns[index]!.id;
    target.setPointerCapture?.(event.pointerId);

    const move = (moveEvent: globalThis.PointerEvent) => {
      const next = Math.max(minColumnWidth, Math.round(startWidth + moveEvent.clientX - startX));
      setColumnSizing((previous) => ({ ...previous, [columnId]: next }));
      onColumnWidthChanged?.(columnId, next);
    };
    const end = () => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', end);
      target.removeEventListener('pointercancel', end);
    };
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', end);
    target.addEventListener('pointercancel', end);
  };

  const renderError = () =>
    errorState ? (
      errorState(error, retry)
    ) : (
      <div className="flex items-center gap-2 px-2 py-2 text-body-sm text-danger-text">
        <span>Failed to load rows.</span>
        <button
          type="button"
          onClick={retry}
          className="rounded-xs border border-border-strong px-2 text-fg hover:bg-surface-hover"
        >
          Retry
        </button>
      </div>
    );

  const region = regions[regions.length - 1];
  const regionFirst = region ? layout[region.cols[0] + columnOffset] : undefined;
  const regionLast = region ? layout[region.cols[1] + columnOffset] : undefined;
  const isMultiCellRegion =
    region !== undefined && (region.rows[0] !== region.rows[1] || region.cols[0] !== region.cols[1]);

  return (
    <div
      ref={scrollRef}
      role="grid"
      data-slot="data-grid"
      aria-label={ariaLabel}
      aria-rowcount={totalCount + 1}
      aria-colcount={columns.length + columnOffset}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="relative overflow-auto rounded-sm border border-border bg-surface text-body"
      style={{ height }}
    >
      <div
        role="row"
        data-slot="data-grid-header"
        aria-rowindex={1}
        className="sticky top-0 flex border-b border-border bg-surface-raised text-2xs font-medium uppercase tracking-wider text-fg-muted"
        style={{ height: resolvedRowHeight, width: totalWidth, zIndex: HEADER_Z_INDEX }}
      >
        {enableRowSelection && (
          <div
            role="columnheader"
            data-slot="data-grid-selection-header"
            aria-colindex={1}
            className={`flex shrink-0 items-center justify-center border-r bg-surface-raised ${
              layout[0]!.isLastFrozen ? 'border-border-strong' : 'border-border'
            }`}
            style={{ width: layout[0]!.width, ...frozenStyle(layout[0]!) }}
          >
            <SelectAllCheckbox store={store} selectedIds={selectedIds} onToggle={toggleAllLoaded} />
          </div>
        )}
        {table.getFlatHeaders().map((header, columnIndex) => {
          const column = columns[columnIndex];
          const cellLayout = layout[columnIndex + columnOffset]!;
          const sortState = header.column.getIsSorted();
          const ariaSort =
            sortState === 'asc' ? 'ascending' : sortState === 'desc' ? 'descending' : 'none';
          const isRight = column?.align === 'right';
          return (
            <div
              key={header.id}
              role="columnheader"
              data-slot="data-grid-header-cell"
              aria-colindex={columnIndex + 1 + columnOffset}
              aria-sort={column?.sortable ? ariaSort : undefined}
              className={`relative flex shrink-0 border-r ${
                cellLayout.isLastFrozen ? 'border-border-strong' : 'border-border'
              } ${cellLayout.isFrozen ? 'bg-surface-raised' : ''}`}
              style={{ width: cellLayout.width, ...frozenStyle(cellLayout) }}
            >
              {column?.sortable ? (
                <button
                  type="button"
                  onClick={header.column.getToggleSortingHandler()}
                  className={`flex w-full items-center gap-1 truncate px-2 uppercase tracking-wider hover:bg-surface-hover ${
                    isRight ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                  <span
                    aria-hidden="true"
                    className={sortState ? 'text-primary-text' : 'opacity-0'}
                  >
                    {sortState === 'desc' ? '▼' : '▲'}
                  </span>
                </button>
              ) : (
                <div
                  className={`flex w-full items-center truncate px-2 ${
                    isRight ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </div>
              )}
              {enableColumnResizing && (
                <div
                  role="separator"
                  data-slot="data-grid-resize-handle"
                  aria-orientation="vertical"
                  aria-label={`Resize ${column?.header}`}
                  onPointerDown={(event) => startResize(event, columnIndex)}
                  className="group absolute right-0 top-0 h-full w-2 cursor-col-resize touch-none"
                >
                  <span className="absolute right-0 top-0 h-full w-px bg-border-strong group-hover:bg-primary" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {error !== null && <div role="alert">{renderError()}</div>}

      {totalCount === 0 ? (
        <div className="flex items-center justify-center p-6 text-body-sm text-fg-muted">
          {emptyState ?? 'No data'}
        </div>
      ) : (
        <div className="relative" style={{ height: virtualizer.getTotalSize(), width: totalWidth }}>
          {virtualItems.map((item) => (
            <DataGridRow
              key={item.index}
              store={store}
              columns={columns}
              layout={layout}
              totalWidth={totalWidth}
              index={item.index}
              top={item.start}
              height={resolvedRowHeight}
              selectedIds={selectedIds}
              activeCol={item.index === active.row ? active.col : -1}
              editingCol={editing && item.index === editing.row ? editing.col : -1}
              editInitial={editing?.initial}
              handlers={handlers}
              hasSelectionColumn={enableRowSelection}
            />
          ))}
          {isMultiCellRegion && region && regionFirst && regionLast && (
            <div
              aria-hidden="true"
              data-slot="data-grid-region"
              className="pointer-events-none absolute border border-primary bg-primary-subtle"
              style={{
                top: region.rows[0] * resolvedRowHeight,
                height: (region.rows[1] - region.rows[0] + 1) * resolvedRowHeight,
                left: regionFirst.left,
                width: regionLast.left + regionLast.width - regionFirst.left,
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
