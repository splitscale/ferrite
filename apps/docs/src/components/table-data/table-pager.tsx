import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, NativeSelect, NativeSelectOption } from '@splitscale/ferrite';
import { FIRST_PAGE, PAGE_SIZE_OPTIONS } from '@/lib/constants/pipeline-runs';
import type { DataTableState } from '@/hooks/use-data-table';

export type TablePagerProps = { table: DataTableState };

export function TablePager({ table }: TablePagerProps) {
  return (
    <div className="flex h-[var(--frte-control-height-md)] items-center gap-4 text-body-sm text-fg-muted">
      <span className="tabular-nums">
        {table.selected.size} of {table.filteredCount} selected
      </span>
      <div className="ml-auto flex items-center gap-2">
        <span>Rows per page</span>
        <div className="w-20">
          <NativeSelect
            aria-label="Rows per page"
            value={table.pageSize}
            onChange={(event) => table.setPageSize(Number(event.target.value))}
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <NativeSelectOption key={size} value={size}>
                {size}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>
      <span className="tabular-nums">
        Page {table.page} of {table.totalPages}
      </span>
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon"
          aria-label="Previous page"
          disabled={table.page <= FIRST_PAGE}
          onClick={() => table.setPage(table.page - 1)}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Next page"
          disabled={table.page >= table.totalPages}
          onClick={() => table.setPage(table.page + 1)}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
