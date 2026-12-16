'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  useToast,
} from '@splitscale/ferrite';
import { useSelectionCount } from '@/hooks/use-selection-count';
import { COPY_ID_CAP } from '@/lib/constants/fleet';
import { copyIdsText, deleteDrones, groundDrones, releasePayload, returnToBase } from '@/lib/helpers/fleet-actions';
import { formatCount } from '@/lib/helpers/fleet-hud';
import type { DroneStore } from '@/lib/types/fleet';

interface BulkActionBarProps {
  store: DroneStore;
}

export function BulkActionBar({ store }: BulkActionBarProps) {
  const count = useSelectionCount(store);
  const { toast } = useToast();
  const hasSelection = count > 0;

  const run = (action: typeof returnToBase, message: string) => {
    const changed = action({ store, rowIds: store.getSelectedIds() });
    toast({ title: `${message} ${formatCount(changed)} drones`, intent: 'success' });
  };
  const copyIds = async () => {
    const { text, copied, total } = copyIdsText({ store, rowIds: store.getSelectedIds() });
    await navigator.clipboard.writeText(text);
    const capNote = total > copied ? `, capped at ${formatCount(COPY_ID_CAP)} of ${formatCount(total)}` : '';
    toast({ title: `Copied ${formatCount(copied)} drone IDs${capNote}`, intent: 'success' });
  };
  const confirmDelete = () => {
    const removed = deleteDrones({ store, rowIds: store.getSelectedIds() });
    toast({ title: `Deleted ${formatCount(removed)} drones`, intent: 'danger' });
  };

  if (!hasSelection) {
    return (
      <p className="flex h-8 items-center text-body-sm text-fg-muted">
        Tick rows for bulk actions. Shift+click selects a range. Drag across cells, then press Ctrl+C to copy.
      </p>
    );
  }

  return (
    <div className="flex h-8 items-center gap-1 overflow-x-auto" role="toolbar" aria-label="Bulk actions">
      <span className="w-28 shrink-0 font-mono text-2xs tabular-nums text-fg-muted">{formatCount(count)} selected</span>
      <Button size="sm" variant="outline" onClick={() => run(returnToBase, 'Returned to base')}>
        Return to base
      </Button>
      <Button size="sm" variant="outline" onClick={() => run(groundDrones, 'Grounded')}>
        Ground
      </Button>
      <Button size="sm" variant="outline" onClick={() => run(releasePayload, 'Released payload on')}>
        Release payload
      </Button>
      <Button size="sm" variant="outline" onClick={copyIds}>
        Copy IDs
      </Button>
      <AlertDialog>
        <AlertDialogTrigger render={<Button size="sm" variant="outline" intent="danger" />}>Delete</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {formatCount(count)} drones?</AlertDialogTitle>
            <AlertDialogDescription>The selected drones are removed from the fleet. This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction intent="danger" onClick={confirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Button size="sm" variant="ghost" onClick={() => store.setSelectedIds([])}>
        Clear
      </Button>
    </div>
  );
}
