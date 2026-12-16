import { SearchX } from 'lucide-react';
import {
  Button,
  Checkbox,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  TableCell,
  TableRow,
  cn,
} from '@splitscale/ferrite';
import { EMPTY_VALUE, FIXED_COLUMN_COUNT, ROW_BORDER_PX, ROW_HEIGHT_REM } from '@/lib/constants/pipeline-runs';
import { formatDuration, formatRows, formatStartedAt } from '@/lib/helpers/pipeline-runs';
import { RowActions } from '@/components/table-data/row-actions';
import { StatusBadge } from '@/components/table-data/status-badge';
import type { DataTableState } from '@/hooks/use-data-table';
import type { PipelineRun, RunColumn } from '@/lib/types/pipeline-runs';

export type TableRowsProps = { table: DataTableState };

function CellValue({ run, column }: { run: PipelineRun; column: RunColumn }) {
  if (column.key === 'status') return <StatusBadge status={run.status} />;
  if (column.key === 'rows') return <>{formatRows(run.rows)}</>;
  if (column.key === 'durationSeconds') return <>{formatDuration(run.durationSeconds)}</>;
  if (column.key === 'startedAt') return <>{formatStartedAt(run.startedAt)}</>;
  return <>{run[column.key] ?? EMPTY_VALUE}</>;
}

function RunRow({ run, table }: { run: PipelineRun; table: DataTableState }) {
  const isSelected = table.selected.has(run.id);
  return (
    <TableRow style={{ height: `${ROW_HEIGHT_REM}rem` }} data-state={isSelected ? 'selected' : undefined}>
      <TableCell className="w-8">
        <Checkbox
          className="align-middle"
          aria-label={`Select ${run.id}`}
          checked={isSelected}
          onCheckedChange={() => table.toggleRow(run.id)}
        />
      </TableCell>
      {table.visibleColumns.map((column) => (
        <TableCell
          key={column.key}
          className={cn('whitespace-nowrap', column.numeric && 'text-right tabular-nums', column.mono && 'font-mono text-body-sm')}
        >
          <CellValue run={run} column={column} />
        </TableCell>
      ))}
      <TableCell className="w-8">
        <RowActions run={run} table={table} />
      </TableCell>
    </TableRow>
  );
}

function FillerRows({ count, columnCount }: { count: number; columnCount: number }) {
  return Array.from({ length: count }, (_, index) => (
    <TableRow key={index} aria-hidden="true" className="hover:bg-transparent" style={{ height: `${ROW_HEIGHT_REM}rem` }}>
      <TableCell colSpan={columnCount} />
    </TableRow>
  ));
}

function EmptyRow({ table, columnCount }: { table: DataTableState; columnCount: number }) {
  return (
    <TableRow className="hover:bg-transparent" style={{ height: `calc(${ROW_HEIGHT_REM * table.pageSize}rem + ${ROW_BORDER_PX * table.pageSize}px)` }}>
      <TableCell colSpan={columnCount}>
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>No runs found</EmptyTitle>
            <EmptyDescription>No pipeline runs match the current search and status filter.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={table.clearFilters}>
              Clear filters
            </Button>
          </EmptyContent>
        </Empty>
      </TableCell>
    </TableRow>
  );
}

export function TableRows({ table }: TableRowsProps) {
  const columnCount = table.visibleColumns.length + FIXED_COLUMN_COUNT;
  if (table.pageRuns.length === 0) return <EmptyRow table={table} columnCount={columnCount} />;
  return (
    <>
      {table.pageRuns.map((run) => (
        <RunRow key={run.id} run={run} table={table} />
      ))}
      <FillerRows count={table.pageSize - table.pageRuns.length} columnCount={columnCount} />
    </>
  );
}
