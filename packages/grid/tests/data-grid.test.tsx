import { render, screen, act, fireEvent } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { createCellStore } from '@/lib/cell-store';
import { DataGrid, type DataGridColumn } from '@/components/data-grid';

type Row = { name: string; value: number };

const columns: DataGridColumn<Row>[] = [
  { id: 'name', header: 'Name', sortable: true },
  { id: 'value', header: 'Value', align: 'right' },
];

beforeAll(() => {
  if (typeof window.PointerEvent === 'undefined') {
    class PointerEventPolyfill extends MouseEvent {
      pointerId: number;
      constructor(type: string, init: PointerEventInit = {}) {
        super(type, init);
        this.pointerId = init.pointerId ?? 0;
      }
    }
    Object.defineProperty(window, 'PointerEvent', { configurable: true, value: PointerEventPolyfill });
  }
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, value: 140 });
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 400 });
});

afterEach(cleanup);

const pageOf = (page: number, size: number) =>
  Array.from({ length: size }, (_, i) => ({
    id: `r${page * size + i}`,
    name: `row-${page * size + i}`,
    value: page * size + i,
  }));

describe('DataGrid', () => {
  it('renders skeleton rows then hydrates them when the page arrives', async () => {
    const store = createCellStore<Row>();
    let resolvePage: (rows: ReturnType<typeof pageOf>) => void = () => {};
    const fetchPage = vi.fn(
      () => new Promise<ReturnType<typeof pageOf>>((resolve) => { resolvePage = resolve; })
    );

    render(
      <DataGrid
        totalCount={100}
        columns={columns}
        store={store}
        fetchPage={fetchPage}
        pageSize={20}
        height={140}
        initialRect={{ width: 400, height: 140 }}
      />
    );

    await act(async () => {});
    expect(screen.getByRole('grid').getAttribute('aria-rowcount')).toBe('101');
    expect(screen.getAllByRole('row').length).toBeGreaterThan(1);
    expect(screen.queryByText('row-0')).toBeNull();

    await act(async () => {
      resolvePage(pageOf(0, 20));
    });

    expect(screen.getByText('row-0')).toBeTruthy();
  });

  it('shows the empty state when totalCount is zero', () => {
    const store = createCellStore<Row>();
    render(
      <DataGrid
        totalCount={0}
        columns={columns}
        store={store}
        fetchPage={async () => []}
        emptyState={<span>Nothing here</span>}
      />
    );
    expect(screen.getByText('Nothing here')).toBeTruthy();
  });

  it('resets scrollTop and clears the store when sorting changes', async () => {
    const store = createCellStore<Row>();
    const clearAll = vi.spyOn(store, 'clearAll');
    const onSortingChange = vi.fn();

    render(
      <DataGrid
        totalCount={100}
        columns={columns}
        store={store}
        fetchPage={async (page) => pageOf(page, 20)}
        pageSize={20}
        height={140}
        initialRect={{ width: 400, height: 140 }}
        onSortingChange={onSortingChange}
      />
    );

    const grid = screen.getByRole('grid');
    grid.scrollTop = 200;
    fireEvent.click(screen.getByRole('button', { name: /name/i }));

    expect(clearAll).toHaveBeenCalled();
    expect(grid.scrollTop).toBe(0);
    expect(onSortingChange).toHaveBeenCalledWith([{ id: 'name', desc: false }]);
    expect(screen.getByRole('columnheader', { name: /name/i }).getAttribute('aria-sort')).toBe(
      'ascending'
    );
  });

  it('toggles selection with the keyboard on the active row', async () => {
    const store = createCellStore<Row>();
    const onSelectedIdsChange = vi.fn();

    render(
      <DataGrid
        totalCount={100}
        columns={columns}
        store={store}
        fetchPage={async (page) => pageOf(page, 20)}
        pageSize={20}
        height={140}
        initialRect={{ width: 400, height: 140 }}
        onSelectedIdsChange={onSelectedIdsChange}
      />
    );

    await act(async () => {});
    const grid = screen.getByRole('grid');
    fireEvent.keyDown(grid, { key: 'ArrowDown' });
    fireEvent.keyDown(grid, { key: ' ' });

    expect(onSelectedIdsChange).toHaveBeenCalledWith(new Set(['r1']));
  });

  describe('cell interactions', () => {
    type Cell = { name: string; value: number };
    const cellColumns: DataGridColumn<Cell>[] = [
      { id: 'name', header: 'Name', editable: true },
      { id: 'value', header: 'Value', align: 'right' },
    ];

    const loadedStore = () => {
      const store = createCellStore<Cell>();
      store.hydratePage(0, 20, pageOf(0, 20));
      return store;
    };

    const renderGrid = (props: Partial<React.ComponentProps<typeof DataGrid<Cell>>> = {}) => {
      const store = loadedStore();
      render(
        <DataGrid
          totalCount={20}
          columns={cellColumns}
          store={store}
          fetchPage={async (page) => pageOf(page, 20)}
          pageSize={20}
          height={140}
          initialRect={{ width: 400, height: 140 }}
          {...props}
        />
      );
      return screen.getByRole('grid');
    };

    const activeCell = () => document.querySelector('[data-active]');

    it('moves the focused cell in two dimensions with arrow keys', async () => {
      const grid = renderGrid();
      await act(async () => {});
      fireEvent.keyDown(grid, { key: 'ArrowDown' });
      fireEvent.keyDown(grid, { key: 'ArrowRight' });
      expect(activeCell()?.getAttribute('aria-colindex')).toBe('2');
      expect(activeCell()?.parentElement?.getAttribute('aria-rowindex')).toBe('3');
      fireEvent.keyDown(grid, { key: 'Home' });
      expect(activeCell()?.getAttribute('aria-colindex')).toBe('1');
    });

    it('extends a rectangular region with shift plus arrow keys', async () => {
      const onSelection = vi.fn();
      const grid = renderGrid({ onSelection });
      await act(async () => {});
      fireEvent.keyDown(grid, { key: 'ArrowDown', shiftKey: true });
      fireEvent.keyDown(grid, { key: 'ArrowRight', shiftKey: true });
      expect(onSelection).toHaveBeenLastCalledWith([{ rows: [0, 1], cols: [0, 1] }]);
      expect(document.querySelector('[data-slot="data-grid-region"]')).not.toBeNull();
    });

    it('copies the active region as tab separated values', async () => {
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
      const grid = renderGrid();
      await act(async () => {});
      fireEvent.keyDown(grid, { key: 'ArrowDown', shiftKey: true });
      fireEvent.keyDown(grid, { key: 'ArrowRight', shiftKey: true });
      fireEvent.keyDown(grid, { key: 'c', ctrlKey: true });
      expect(writeText).toHaveBeenCalledWith('row-0\t0\nrow-1\t1');
    });

    it('calls onCellEdit when Enter commits an edit', async () => {
      const onCellEdit = vi.fn();
      const grid = renderGrid({ onCellEdit });
      await act(async () => {});
      fireEvent.keyDown(grid, { key: 'F2' });
      const input = screen.getByLabelText('Edit cell');
      fireEvent.change(input, { target: { value: 'changed' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onCellEdit).toHaveBeenCalledWith('r0', 'name', 'changed');
    });

    it('does not call onCellEdit when Escape cancels an edit', async () => {
      const onCellEdit = vi.fn();
      const grid = renderGrid({ onCellEdit });
      await act(async () => {});
      fireEvent.keyDown(grid, { key: 'x' });
      const input = screen.getByLabelText('Edit cell') as HTMLInputElement;
      expect(input.value).toBe('x');
      fireEvent.keyDown(input, { key: 'Escape' });
      expect(onCellEdit).not.toHaveBeenCalled();
      expect(screen.queryByLabelText('Edit cell')).toBeNull();
    });

    it('applies sticky positioning to frozen column cells', async () => {
      renderGrid({ numFrozenColumns: 1 });
      await act(async () => {});
      const cells = document.querySelectorAll<HTMLElement>('[data-slot="data-grid-cell"]');
      expect(cells[0]!.style.position).toBe('sticky');
      expect(cells[0]!.style.left).toBe('0px');
      expect(cells[1]!.style.position).toBe('');
    });

    it('reports the new width through onColumnWidthChanged while resizing', async () => {
      const onColumnWidthChanged = vi.fn();
      renderGrid({ onColumnWidthChanged });
      await act(async () => {});
      const handle = document.querySelector('[data-slot="data-grid-resize-handle"]') as HTMLElement;
      fireEvent.pointerDown(handle, { clientX: 100, pointerId: 1 });
      fireEvent.pointerMove(handle, { clientX: 130, pointerId: 1 });
      expect(onColumnWidthChanged).toHaveBeenLastCalledWith('name', 180);
    });
  });

  describe('flashOnChange', () => {
    const flashColumns: DataGridColumn<Row>[] = [
      { id: 'name', header: 'Name' },
      { id: 'value', header: 'Value', flashOnChange: true },
    ];
    const flashSelector = '[data-slot="data-grid-cell-flash"]';

    const renderFlashGrid = (store: ReturnType<typeof createCellStore<Row>>) =>
      render(
        <DataGrid
          totalCount={20}
          columns={flashColumns}
          store={store}
          fetchPage={async (page) => pageOf(page, 20)}
          pageSize={20}
          height={140}
          initialRect={{ width: 400, height: 140 }}
        />
      );

    it('renders a flash overlay when setCell changes a flashing column', async () => {
      const store = createCellStore<Row>();
      store.hydratePage(0, 20, pageOf(0, 20));
      renderFlashGrid(store);
      await act(async () => {});
      expect(document.querySelector(flashSelector)).toBeNull();
      await act(async () => {
        store.setCell('r0', 'value', 999);
      });
      const overlay = document.querySelector(flashSelector);
      expect(overlay?.getAttribute('aria-hidden')).toBe('true');
    });

    it('does not flash on initial hydration', async () => {
      const store = createCellStore<Row>();
      renderFlashGrid(store);
      await act(async () => {});
      expect(screen.queryByText('row-0')).not.toBeNull();
      expect(document.querySelector(flashSelector)).toBeNull();
    });

    it('does not flash a column without flashOnChange', async () => {
      const store = createCellStore<Row>();
      store.hydratePage(0, 20, pageOf(0, 20));
      renderFlashGrid(store);
      await act(async () => {});
      await act(async () => {
        store.setCell('r0', 'name', 'changed');
      });
      expect(document.querySelector(flashSelector)).toBeNull();
    });
  });

  describe('row selection', () => {
    const loadedStore = () => {
      const store = createCellStore<Row>();
      store.hydratePage(0, 20, pageOf(0, 20));
      return store;
    };

    const renderSelectable = (props: Partial<React.ComponentProps<typeof DataGrid<Row>>> = {}) => {
      render(
        <DataGrid
          totalCount={20}
          columns={columns}
          store={loadedStore()}
          fetchPage={async (page) => pageOf(page, 20)}
          pageSize={20}
          height={140}
          initialRect={{ width: 400, height: 140 }}
          enableRowSelection
          {...props}
        />
      );
    };

    const rowBoxes = () => screen.getAllByLabelText('Select row') as HTMLInputElement[];
    const headerBox = () => screen.getByLabelText('Select all rows') as HTMLInputElement;

    it('toggles a row id when its checkbox is clicked', async () => {
      const onSelectedIdsChange = vi.fn();
      renderSelectable({ onSelectedIdsChange });
      await act(async () => {});
      fireEvent.click(rowBoxes()[1]!);
      expect(onSelectedIdsChange).toHaveBeenLastCalledWith(new Set(['r1']));
      expect(rowBoxes()[1]!.checked).toBe(true);
      fireEvent.click(rowBoxes()[1]!);
      expect(onSelectedIdsChange).toHaveBeenLastCalledWith(new Set());
    });

    it('selects the inclusive range of loaded rows on shift click', async () => {
      const onSelectedIdsChange = vi.fn();
      renderSelectable({ onSelectedIdsChange });
      await act(async () => {});
      fireEvent.click(rowBoxes()[1]!);
      fireEvent.click(rowBoxes()[3]!, { shiftKey: true });
      expect(onSelectedIdsChange).toHaveBeenLastCalledWith(new Set(['r1', 'r2', 'r3']));
    });

    it('shows the header checkbox as unchecked, indeterminate and checked', async () => {
      renderSelectable();
      await act(async () => {});
      expect(headerBox().checked).toBe(false);
      expect(headerBox().indeterminate).toBe(false);
      fireEvent.click(rowBoxes()[0]!);
      expect(headerBox().indeterminate).toBe(true);
      fireEvent.click(headerBox());
      expect(headerBox().checked).toBe(true);
      expect(headerBox().indeterminate).toBe(false);
      fireEvent.click(headerBox());
      expect(headerBox().checked).toBe(false);
    });

    it('keeps data columns out of the checkbox column for focus and indexes', async () => {
      renderSelectable();
      await act(async () => {});
      const grid = screen.getByRole('grid');
      fireEvent.keyDown(grid, { key: 'ArrowRight' });
      const active = document.querySelector('[data-active]');
      expect(active?.getAttribute('aria-colindex')).toBe('3');
      expect(grid.getAttribute('aria-colcount')).toBe('3');
    });
  });

  describe('display columns and visible range', () => {
    const displayColumns: DataGridColumn<Row>[] = [
      { id: 'name', header: 'Name' },
      {
        id: 'actions',
        header: 'Actions',
        display: true,
        renderRow: (rowId) => <span>action-{rowId}</span>,
      },
    ];

    const renderWith = (props: Partial<React.ComponentProps<typeof DataGrid<Row>>> = {}) => {
      const store = createCellStore<Row>();
      store.hydratePage(0, 20, pageOf(0, 20));
      render(
        <DataGrid
          totalCount={100}
          columns={displayColumns}
          store={store}
          fetchPage={async (page) => pageOf(page, 20)}
          pageSize={20}
          height={140}
          initialRect={{ width: 400, height: 140 }}
          {...props}
        />
      );
      return screen.getByRole('grid');
    };

    it('renders renderRow output for a loaded row in a display column', async () => {
      renderWith();
      await act(async () => {});
      expect(screen.getByText('action-r0')).toBeTruthy();
    });

    it('shows a skeleton in a display column while the row is not loaded', async () => {
      renderWith({ store: createCellStore<Row>(), fetchPage: () => new Promise(() => {}) });
      await act(async () => {});
      const rows = screen.getAllByRole('row');
      const lastCell = rows[1]!.lastElementChild!;
      expect(lastCell.querySelector('.animate-pulse')).not.toBeNull();
      expect(screen.queryByText(/action-/)).toBeNull();
    });

    it('does not report sortable state for a display column', async () => {
      renderWith();
      await act(async () => {});
      expect(screen.getByRole('columnheader', { name: /actions/i }).getAttribute('aria-sort')).toBeNull();
    });

    it('reports a new visible range after a scroll', async () => {
      const onVisibleRangeChange = vi.fn();
      const grid = renderWith({ onVisibleRangeChange });
      await act(async () => {});
      const first = onVisibleRangeChange.mock.calls[0]![0];
      expect(first.start).toBe(0);
      grid.scrollTop = 280;
      await act(async () => {
        fireEvent.scroll(grid);
      });
      const last = onVisibleRangeChange.mock.calls.at(-1)![0];
      expect(last.start).toBeGreaterThan(first.start);
      expect(last.end).toBeGreaterThan(first.end);
    });

    it('does not repeat the callback when the range is unchanged', async () => {
      const onVisibleRangeChange = vi.fn();
      renderWith({ onVisibleRangeChange });
      await act(async () => {});
      expect(onVisibleRangeChange).toHaveBeenCalledTimes(1);
    });
  });
});
