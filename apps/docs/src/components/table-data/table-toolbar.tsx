import { Columns3, Search } from 'lucide-react';
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  NativeSelect,
  NativeSelectOption,
} from '@splitscale/ferrite';
import { RUN_COLUMNS, RUN_STATUSES, STATUS_FILTER_ALL, STATUS_META } from '@/lib/constants/pipeline-runs';
import { canCancel, canRetry } from '@/lib/helpers/data-table';
import type { DataTableState } from '@/hooks/use-data-table';
import type { StatusFilter } from '@/lib/types/pipeline-runs';

export type TableToolbarProps = { table: DataTableState };

function ColumnsMenu({ table }: TableToolbarProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        <Columns3 aria-hidden="true" />
        Columns
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
        {RUN_COLUMNS.filter((column) => column.hideable).map((column) => (
          <DropdownMenuCheckboxItem
            key={column.key}
            checked={!table.hidden.has(column.key)}
            onCheckedChange={() => table.toggleColumn(column.key)}
          >
            {column.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function FilterToolbar({ table }: TableToolbarProps) {
  return (
    <>
      <InputGroup className="max-w-72">
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          aria-label="Search runs"
          placeholder="Search pipeline, owner or ID"
          value={table.query}
          onChange={(event) => table.setQuery(event.target.value)}
        />
      </InputGroup>
      <div className="w-36">
        <NativeSelect
          aria-label="Filter by status"
          value={table.status}
          onChange={(event) => table.setStatus(event.target.value as StatusFilter)}
        >
          <NativeSelectOption value={STATUS_FILTER_ALL}>All statuses</NativeSelectOption>
          {RUN_STATUSES.map((status) => (
            <NativeSelectOption key={status} value={status}>
              {STATUS_META[status].label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <div className="ml-auto">
        <ColumnsMenu table={table} />
      </div>
    </>
  );
}

function SelectionToolbar({ table }: TableToolbarProps) {
  const chosen = table.runs.filter((run) => table.selected.has(run.id));
  return (
    <>
      <span className="px-1 font-medium tabular-nums">{table.selected.size} selected</span>
      <Button variant="outline" disabled={!chosen.some((run) => canRetry(run.status))} onClick={table.retrySelected}>
        Retry
      </Button>
      <Button
        variant="outline"
        intent="danger"
        disabled={!chosen.some((run) => canCancel(run.status))}
        onClick={table.cancelSelected}
      >
        Cancel
      </Button>
      <Button variant="ghost" onClick={table.clearSelection}>
        Clear
      </Button>
    </>
  );
}

export function TableToolbar({ table }: TableToolbarProps) {
  return (
    <div className="flex h-[var(--frte-control-height-md)] items-center gap-2">
      {table.selected.size > 0 ? <SelectionToolbar table={table} /> : <FilterToolbar table={table} />}
    </div>
  );
}
