import { Ellipsis } from 'lucide-react';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@splitscale/ferrite';
import { canCancel, canRetry } from '@/lib/helpers/data-table';
import type { DataTableState } from '@/hooks/use-data-table';
import type { PipelineRun } from '@/lib/types/pipeline-runs';

export type RowActionsProps = {
  run: PipelineRun;
  table: Pick<DataTableState, 'retryRun' | 'cancelRun' | 'viewPipeline'>;
};

export function RowActions({ run, table }: RowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${run.id}`} />}>
        <Ellipsis aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => navigator.clipboard.writeText(run.id)}>Copy run ID</DropdownMenuItem>
        <DropdownMenuItem onClick={() => table.viewPipeline(run.pipeline)}>View pipeline</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={!canRetry(run.status)} onClick={() => table.retryRun(run.id)}>
          Retry
        </DropdownMenuItem>
        <DropdownMenuItem intent="danger" disabled={!canCancel(run.status)} onClick={() => table.cancelRun(run.id)}>
          Cancel
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
