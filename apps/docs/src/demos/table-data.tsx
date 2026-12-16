'use client';

import { Checkbox, Table, TableBody, TableHead, TableHeader, TableRow } from '@splitscale/ferrite';
import { SortableHead } from '@/components/table-data/sortable-head';
import { TablePager } from '@/components/table-data/table-pager';
import { TableRows } from '@/components/table-data/table-rows';
import { TableToolbar } from '@/components/table-data/table-toolbar';
import { useDataTable } from '@/hooks/use-data-table';

export function TableData() {
  const table = useDataTable();
  return (
    <div className="flex w-full min-w-0 flex-col gap-2">
      <TableToolbar table={table} />
      <div className="rounded-sm border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8">
                <Checkbox
                  className="align-middle"
                  aria-label="Select all runs on this page"
                  checked={table.pageSelection.all}
                  indeterminate={table.pageSelection.some}
                  onCheckedChange={table.togglePage}
                />
              </TableHead>
              {table.visibleColumns.map((column) => (
                <SortableHead key={column.key} column={column} sort={table.sort} onSort={table.cycleSort} />
              ))}
              <TableHead className="w-8">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRows table={table} />
          </TableBody>
        </Table>
      </div>
      <TablePager table={table} />
    </div>
  );
}
