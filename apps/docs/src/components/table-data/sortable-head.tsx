import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { Button, TableHead, cn } from '@splitscale/ferrite';
import { ariaSortFor } from '@/lib/helpers/data-table';
import type { RunColumn, RunSort } from '@/lib/types/pipeline-runs';

export type SortableHeadProps = {
  column: RunColumn;
  sort: RunSort;
  onSort: (key: RunColumn['key']) => void;
};

function SortIcon({ column, sort }: Pick<SortableHeadProps, 'column' | 'sort'>) {
  const direction = ariaSortFor({ column, sort });
  if (direction === 'ascending') return <ArrowUp aria-hidden="true" />;
  if (direction === 'descending') return <ArrowDown aria-hidden="true" />;
  return <ChevronsUpDown aria-hidden="true" className="text-fg-muted" />;
}

export function SortableHead({ column, sort, onSort }: SortableHeadProps) {
  return (
    <TableHead aria-sort={ariaSortFor({ column, sort })} className={cn(column.numeric && 'text-right')}>
      <Button variant="ghost" size="sm" className="-mx-2 font-medium" onClick={() => onSort(column.key)}>
        {column.label}
        <SortIcon column={column} sort={sort} />
      </Button>
    </TableHead>
  );
}
