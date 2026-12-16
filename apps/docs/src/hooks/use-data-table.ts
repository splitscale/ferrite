import { useMemo, useState } from 'react';
import { DEFAULT_HIDDEN_COLUMNS, DEFAULT_PAGE_SIZE, FIRST_PAGE, RUN_COLUMNS, STATUS_FILTER_ALL } from '@/lib/constants/pipeline-runs';
import {
  cancelRuns,
  filterRuns,
  nextSort,
  pageCount,
  paginateRuns,
  retryRuns,
  sortRuns,
  toggleColumn,
  toggleId,
  togglePageSelection,
} from '@/lib/helpers/data-table';
import { createPipelineRuns } from '@/lib/helpers/pipeline-runs';
import type { PipelineRun, RunSort, RunSortKey, StatusFilter } from '@/lib/types/pipeline-runs';

const NO_IDS: ReadonlySet<string> = new Set();

export function useDataTable() {
  const [runs, setRuns] = useState<ReadonlyArray<PipelineRun>>(createPipelineRuns);
  const [query, setQueryState] = useState('');
  const [status, setStatusState] = useState<StatusFilter>(STATUS_FILTER_ALL);
  const [sort, setSort] = useState<RunSort>(null);
  const [page, setPage] = useState(FIRST_PAGE);
  const [pageSize, setPageSizeState] = useState<number>(DEFAULT_PAGE_SIZE);
  const [selected, setSelected] = useState<ReadonlySet<string>>(NO_IDS);
  const [hidden, setHidden] = useState<ReadonlySet<RunSortKey>>(DEFAULT_HIDDEN_COLUMNS);

  const filtered = useMemo(() => filterRuns({ runs, query, status }), [runs, query, status]);
  const sorted = useMemo(() => sortRuns({ runs: filtered, sort }), [filtered, sort]);
  const totalPages = pageCount({ total: sorted.length, pageSize });
  const currentPage = Math.min(page, totalPages);
  const pageRuns = useMemo(
    () => paginateRuns({ runs: sorted, page: currentPage, pageSize }),
    [sorted, currentPage, pageSize],
  );
  const visibleColumns = RUN_COLUMNS.filter((column) => !hidden.has(column.key));
  const pageIds = pageRuns.map((run) => run.id);
  const selectedOnPage = pageIds.filter((id) => selected.has(id)).length;

  function resetView() {
    setPage(FIRST_PAGE);
    setSelected(NO_IDS);
  }

  function setQuery(value: string) {
    setQueryState(value);
    resetView();
  }

  function setStatus(value: StatusFilter) {
    setStatusState(value);
    resetView();
  }

  function clearFilters() {
    setQueryState('');
    setStatusState(STATUS_FILTER_ALL);
    resetView();
  }

  function setPageSize(value: number) {
    setPageSizeState(value);
    setPage(FIRST_PAGE);
  }

  function cycleSort(key: RunSortKey) {
    setSort((current) => nextSort({ current, key }));
  }

  function retrySelected() {
    setRuns((current) => retryRuns({ runs: current, ids: selected }));
  }

  function cancelSelected() {
    setRuns((current) => cancelRuns({ runs: current, ids: selected }));
  }

  function retryRun(id: string) {
    setRuns((current) => retryRuns({ runs: current, ids: new Set([id]) }));
  }

  function cancelRun(id: string) {
    setRuns((current) => cancelRuns({ runs: current, ids: new Set([id]) }));
  }

  return {
    runs,
    query,
    status,
    sort,
    pageSize,
    hidden,
    selected,
    filteredCount: sorted.length,
    page: currentPage,
    totalPages,
    pageRuns,
    visibleColumns,
    isFiltered: query !== '' || status !== STATUS_FILTER_ALL,
    pageSelection: {
      all: pageIds.length > 0 && selectedOnPage === pageIds.length,
      some: selectedOnPage > 0 && selectedOnPage < pageIds.length,
    },
    setQuery,
    setStatus,
    clearFilters,
    setPageSize,
    cycleSort,
    setPage,
    retrySelected,
    cancelSelected,
    retryRun,
    cancelRun,
    viewPipeline: setQuery,
    toggleColumn: (key: RunSortKey) => setHidden((current) => toggleColumn({ hidden: current, key })),
    toggleRow: (id: string) => setSelected((current) => toggleId({ selected: current, id })),
    togglePage: () => setSelected((current) => togglePageSelection({ selected: current, pageIds })),
    clearSelection: () => setSelected(NO_IDS),
  };
}

export type DataTableState = ReturnType<typeof useDataTable>;
